import { Injectable } from '@angular/core';
import * as THREE from 'three';
import { SceneService } from './scene';
import { AssetLoaderService } from './asset-loader';
import { FloorManagerService } from './floor-manager';
import { WallSegmentDTO, BlockModificationDTO, FloorMetadataDTO, MaterialsResponse } from '../features/model/DTO/dto';

const LARGO = 3.0;
const ANCHO = 0.4;
const HENDIDURA = 0.17;
const DIST_COL = 1.7;
let COLUMNATRASERA = false;

const DOOR_DIMENSIONS = { width: 3, height: 6 };
const WINDOW_DIMENSIONS = { width: 3, height: 3 };

@Injectable({ providedIn: 'root' })
export class BlockBuilderService {

  private moldeBloque: THREE.Object3D | null = null;
  private alturaBloque = 1;
  private opacity = 1.0;

  // Contadores públicos
  private numBlocks = 0;
  private numColumns = 0;

  // Seguimiento del segmento recto activo
  // Un segmento es una serie de bloques en la misma dirección sin giros
  private segmento: {
    origen: THREE.Object3D;   // primer bloque desde donde se partió
    dirX: number;             // dirección normalizada (-1, 0, +1)
    dirZ: number;
    contador: number;         // cuántos bloques se han puesto en este segmento
  } | null = null;

  constructor(
    private sceneService: SceneService,
    private assetLoader: AssetLoaderService,
    private floorManager: FloorManagerService
  ) { }

  // ─── Carga del modelo ──────────────────────────────────────────────────────

  loadBlockModel(onSuccess: () => void): void {
    this.assetLoader.loadBlockModel(
      (gltf) => {
        const modelo = gltf;
        const box = new THREE.Box3().setFromObject(modelo);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const escalaGral = LARGO / Math.max(size.x, size.z);
        const escalaY = 0.6 / size.y;

        const contenedor = new THREE.Group();
        contenedor.name = 'muro';
        modelo.scale.set(escalaGral, escalaY, escalaGral);
        modelo.position.set(-center.x * escalaGral, -box.min.y * escalaY, -center.z * escalaGral);
        contenedor.add(modelo);

        this.moldeBloque = contenedor;
        this.alturaBloque = (box.max.y - box.min.y) * escalaGral;

        const mat = this.sceneService.getConcreteMaterial(this.opacity);
        this.moldeBloque.traverse(h => {
          if (h instanceof THREE.Mesh) {
            h.material = mat;
            h.castShadow = h.receiveShadow = true;
            h.userData['isMuro'] = true;
          }
        });

        this.syncFloorHeight();

        onSuccess();
      },
      (err: any) => console.error('Error al cargar modelo:', err)
    );

    // Calcular alturaEntrepiso: altura del muro * 17 filas (muro 2.5m real) + 0.3 losa
    // Se delega al FloorManager para que lo tenga disponible.
  }

  /** Llamado internamente tras cargar el modelo para sincronizar la altura con FloorManager */
  private syncFloorHeight(): void {
    // alturaEntrepiso = 17 filas de bloque + gap de 0.2 entre cada fila + losa 0.3
    // = (alturaBloque + 0.2) * 17 + 0.3  → pero usamos el valor aproximado fijo de 10.4
    // para no crear dependencia circular; puede ajustarse aquí si cambia la geometría.
    const h = (this.alturaBloque + 0.2) * 17 + 0.3;
    this.floorManager.setFloorHeight(h);
  }

  // ─── API pública ───────────────────────────────────────────────────────────

  /** Primer bloque — colocado en coordenadas absolutas */
  buildCube(x: number, z: number, blockSize: 'full' | 'half' = 'full', floorLevel?: number, isStarter: boolean = false): void {
    if (!this.moldeBloque) return;
    const level = floorLevel ?? this.floorManager.getActiveFloorLevel();
    const baseY = this.floorManager.getActiveFloorBaseY();
    const cube = this.cloneWall(blockSize);
    cube.position.set(x, baseY, z);
    // Información para guardado y cargado de modelo
    cube.userData['isModelElement'] = true;
    cube.userData['typeMaterial'] = blockSize === 'half' ? 'block-half' : 'block-full';
    cube.userData['assetPath'] = 'buildBlock';
    cube.userData['floorLevel'] = level;
    cube.userData['isStarterBlock'] = isStarter;
    this.sceneService.add(cube);
    this.numBlocks++;
  }

  getSecuenceBlocks(): number {
    return this.segmento?.contador ?? 0;
  }

  /**
   * Construye el siguiente bloque a partir del seleccionado.
   *
   * Los offsets llegan desde OverlayService ya calculados:
   *
   *  label                | offsetX | offsetZ | rotateY
   *  ---------------------|---------|---------|--------
   *  adelante / atras     |    0    |   ±3    |  false
   *  derecha / izquierda  |   ±3    |    0    |  true
   *  esquina-*            |  ±1.7   |  ±1.3   |  true
   *  frontal-* / trasera-*|  ±1.3   |  ±1.7   |  false
   */
  createBlockFromSelection(
    selectedCube: THREE.Object3D,
    offsetX: number,
    offsetZ: number,
    rotateY: boolean,
    label: string,
    newBlockSize: 'full' | 'half' = 'full'
  ): THREE.Object3D | null {
    if (!this.moldeBloque) return null;

    const esGiro = label.startsWith('esquina') || label.startsWith('frontal') || label.startsWith('trasera');

    if (esGiro) {
      return this.colocarBloqueEsquina(selectedCube, offsetX, offsetZ, rotateY, label, newBlockSize);
    } else {
      return this.colocarBloqueRecto(selectedCube, offsetX, offsetZ, rotateY, label, newBlockSize);
    }
  }

  // ─── Bloque recto ──────────────────────────────────────────────────────────

  private colocarBloqueRecto(
    ref: THREE.Object3D,
    offsetX: number,
    offsetZ: number,
    rotateY: boolean,
    label: string,
    newBlockSize: 'full' | 'half'
  ): THREE.Object3D | null {
    // Dirección normalizada de este movimiento
    const dirX = Math.sign(offsetX);
    const dirZ = Math.sign(offsetZ);

    // ¿Continúa el mismo segmento o empieza uno nuevo?
    const mismaDireccion = this.segmento
      && this.segmento.dirX === dirX
      && this.segmento.dirZ === dirZ;

    const addedLength = newBlockSize === 'half' ? 0.5 : 1.0;
    const currentContador = mismaDireccion ? this.segmento!.contador : 0;
    const refForLength = mismaDireccion ? this.segmento!.origen : ref;

    const lengthOrigen = refForLength.userData['blockSize'] === 'half' ? 0.5 : 1.0;

    if (lengthOrigen + currentContador + addedLength > 6.0) {
      window.alert('No se puede crear este bloque porque el tramo recto superaría el límite de 6 bloques. Por favor, realiza un giro o inserta un medio bloque.');
      return null;
    }

    if (!mismaDireccion) {
      // Nueva dirección → nuevo segmento, el origen es el bloque actual
      this.segmento = { origen: ref, dirX, dirZ, contador: 0 };
    }

    const refSize = ref.userData['blockSize'] === 'half' ? 'half' : 'full';
    const L1 = refSize === 'half' ? 1.5 : 3.0;
    const L2 = newBlockSize === 'half' ? 1.5 : 3.0;
    const distCentroACentro = (L1 / 2) + (L2 / 2) - HENDIDURA;

    const pasoX = dirX * distCentroACentro;
    const pasoZ = dirZ * distCentroACentro;

    const newCube = this.cloneWall(newBlockSize);

    // Rotación: si el bloque viene de un bloque girado (eje X), mantiene PI/2
    newCube.rotation.y = rotateY ? Math.PI / 2 : 0;

    newCube.position.set(
      ref.position.x + pasoX,
      ref.position.y,
      ref.position.z + pasoZ
    );
    newCube.userData['isModelElement'] = true;
    newCube.userData['typeMaterial'] = newBlockSize === 'half' ? 'block-half' : 'block-full';
    newCube.userData['assetPath'] = 'buildBlock';
    newCube.userData['floorLevel'] = ref.userData['floorLevel'] ?? this.floorManager.getActiveFloorLevel();
    this.sceneService.add(newCube);
    this.numBlocks++;
    this.segmento!.contador += addedLength;

    console.log(`Bloque recto "${label}" longitud total:${lengthOrigen + this.segmento!.contador} → X:${newCube.position.x} Z:${newCube.position.z}`);

    // Cada 6 bloques consecutivos → columna en ambos extremos
    if (lengthOrigen + this.segmento!.contador === 6.0) {
      // Extremo delantero: junto al bloque recién colocado
      this.colocarColumna(newCube, dirX, dirZ, +1);
      // Extremo trasero: junto al bloque origen del segmento
      if (!COLUMNATRASERA) {
        this.colocarColumna(this.segmento!.origen, dirX, dirZ, -1);
        COLUMNATRASERA = true;
      }

      // El siguiente segmento parte desde el bloque recién colocado
      this.segmento = { origen: newCube, dirX, dirZ, contador: 0 };
    }

    return newCube;
  }

  // ─── Bloque de esquina / giro ──────────────────────────────────────────────

  private colocarBloqueEsquina(
    ref: THREE.Object3D,
    offsetX: number,
    offsetZ: number,
    rotateY: boolean,
    label: string,
    newBlockSize: 'full' | 'half'
  ): THREE.Object3D | null {
    const isRefRotated = Math.abs(ref.rotation.y) > 0.1;

    const refSize = ref.userData['blockSize'] === 'half' ? 'half' : 'full';
    const L1 = refSize === 'half' ? 1.5 : 3.0;
    const L2 = newBlockSize === 'half' ? 1.5 : 3.0;
    const distCol1 = L1 / 2 + 0.2;
    const distCol2 = L2 / 2 + 0.2;

    // Si el bloque REF está girado (largo en X) → columna va en extremo X
    // Si el bloque REF está recto (largo en Z) → columna va en extremo Z
    let colX: number;
    let colZ: number;

    if (isRefRotated) {
      // Bloque girado: largo en X → columna en extremo X
      colX = ref.position.x + Math.sign(offsetX) * distCol1;
      colZ = ref.position.z;
    } else {
      // Bloque recto: largo en Z → columna en extremo Z
      colX = ref.position.x;
      colZ = ref.position.z + Math.sign(offsetZ) * distCol1;
    }

    // Insertar columna (2.5 metros de altura real = 10 unidades del modelo)
    const geo = new THREE.BoxGeometry(ANCHO, 10, ANCHO);
    const mat = this.sceneService.getColumnMaterial();
    const col = new THREE.Mesh(geo, mat);
    col.name = 'columna';
    // El offset 4.7 centra la columna respecto a su base (-0.3 del bloque).
    // Se suma ref.position.y para posicionarla correctamente en cualquier piso.
    col.position.set(colX, ref.position.y + 4.7, colZ);
    col.userData['isModelElement'] = true;
    col.userData['typeMaterial'] = 'column';
    col.userData['assetPath'] = 'column';
    col.userData['floorLevel'] = ref.userData['floorLevel'] ?? this.floorManager.getActiveFloorLevel();
    this.sceneService.add(col);
    this.numColumns++;
    console.log(`Columna giro en X:${colX} Z:${colZ}`);

    // Bloque nuevo se posiciona desde la columna
    let newX: number;
    let newZ: number;

    if (isRefRotated) {
      // Venía en X → bloque nuevo se aleja en Z desde la columna
      newX = colX;
      newZ = colZ + Math.sign(offsetZ) * distCol2;
    } else {
      // Venía en Z → bloque nuevo se aleja en X desde la columna
      newX = colX + Math.sign(offsetX) * distCol2;
      newZ = colZ;
    }

    this.segmento = null;

    const newCube = this.cloneWall(newBlockSize);
    newCube.rotation.y = rotateY ? Math.PI / 2 : 0;
    newCube.position.set(newX, ref.position.y, newZ);

    newCube.userData['isModelElement'] = true;
    newCube.userData['typeMaterial'] = newBlockSize === 'half' ? 'block-half' : 'block-full';
    newCube.userData['assetPath'] = 'buildBlock';
    newCube.userData['floorLevel'] = ref.userData['floorLevel'] ?? this.floorManager.getActiveFloorLevel();
    this.sceneService.add(newCube);
    this.numBlocks++;

    console.log(`Bloque esquina "${label}" → X:${newX} Z:${newZ} rotY:${newCube.rotation.y.toFixed(2)}`);
    return newCube;
  }

  // ─── Columnas ──────────────────────────────────────────────────────────────

  /**
   * Coloca una columna en el borde del bloque de referencia.
   *
   * La columna va perpendicular a la dirección de avance, al extremo del largo.
   *
   *  Avance en Z → columna desplazada ±DIST_COL en Z (al final del largo)
   *  Avance en X → columna desplazada ±DIST_COL en X (al final del largo)
   *
   * @param lado  +1 = extremo de avance (delantero), -1 = extremo de origen (trasero)
   */
  private colocarColumna(
    refBloque: THREE.Object3D,
    dirX: number,
    dirZ: number,
    lado: number
  ): void {
    const geo = new THREE.BoxGeometry(ANCHO, 10, ANCHO);
    const mat = this.sceneService.getColumnMaterial();
    const col = new THREE.Mesh(geo, mat);
    col.name = 'columna';

    const refSize = refBloque.userData['blockSize'] === 'half' ? 'half' : 'full';
    const L = refSize === 'half' ? 1.5 : 3.0;
    const distCol = L / 2 + 0.2;

    // La columna se pone al extremo del largo del bloque (distCol desde su centro)
    // en la misma dirección de avance del segmento.
    // refBloque.position.y sitúa la columna en el piso correcto.
    col.position.set(
      refBloque.position.x + dirX * distCol * lado,
      refBloque.position.y + 4.7,
      refBloque.position.z + dirZ * distCol * lado
    );

    col.userData['isModelElement'] = true;
    col.userData['typeMaterial'] = 'column';
    col.userData['assetPath'] = 'column';
    col.userData['floorLevel'] = refBloque.userData['floorLevel'] ?? this.floorManager.getActiveFloorLevel();
    this.sceneService.add(col);
    this.numColumns++;

    console.log(`Columna en X:${col.position.x} Z:${col.position.z}`);
  }

  // ─── Pisos ─────────────────────────────────────────────────────────────────

  buildFloors(niveles: number): void {
    for (let i = 0; i < niveles; i++) this.buildFloor();
  }

  private buildFloor(): void {
    if (!this.moldeBloque) return;
    // Construye filas verticales solo sobre los muros del piso activo
    const activeLevel = this.floorManager.getActiveFloorLevel();
    const actuales = this.sceneService.getWalls(activeLevel);
    const nuevos: THREE.Object3D[] = [];

    actuales.forEach(bloque => {
      const yaExiste = actuales.some(b =>
        Math.abs(b.position.x - bloque.position.x) < 0.1 &&
        Math.abs(b.position.z - bloque.position.z) < 0.1 &&
        Math.abs(b.position.y - (bloque.position.y + this.alturaBloque + 0.2)) < 0.1
      );
      if (!yaExiste) {
        const blockSize = bloque.userData['blockSize'] === 'half' ? 'half' : 'full';
        const muro = this.cloneWall(blockSize);
        muro.position.copy(bloque.position);
        muro.rotation.copy(bloque.rotation);
        muro.position.y += this.alturaBloque + 0.2;
        muro.userData['floorLevel'] = activeLevel;
        muro.userData['isModelElement'] = true;
        muro.userData['typeMaterial'] = blockSize === 'half' ? 'block-half' : 'block-full';
        muro.userData['assetPath'] = 'buildBlock';
        nuevos.push(muro);
      }
    });

    nuevos.forEach(m => {
      
      this.sceneService.add(m)
  });
    this.numBlocks += nuevos.length;
  }

  /** Genera la losa del suelo interior para el piso activo */
  buildGroundFloor(): number {
    const activeLevel = this.floorManager.getActiveFloorLevel();
    const walls = this.sceneService.getWalls(activeLevel);
    if (walls.length < 3) {
      console.warn('Se necesitan al menos 3 muros para crear un piso cerrado.');
      return 0;
    }

    const nodes: THREE.Vector2[] = [];
    const edges = new Map<number, number[]>();

    const addNode = (x: number, z: number): number => {
      // Buscar nodo cercano (umbral de 0.5 unidades de distancia cuadrática para absorber esquinas y uniones)
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const distSq = (n.x - x) * (n.x - x) + (n.y - z) * (n.y - z);
        if (distSq < 0.3) {
          // Promediar las coordenadas para que el punto central quede perfectamente simétrico
          n.x = (n.x + x) / 2;
          n.y = (n.y + z) / 2;
          return i;
        }
      }
      nodes.push(new THREE.Vector2(x, z));
      edges.set(nodes.length - 1, []);
      return nodes.length - 1;
    };

    const addEdge = (idx1: number, idx2: number) => {
      if (idx1 !== idx2) {
        if (!edges.get(idx1)!.includes(idx2)) edges.get(idx1)!.push(idx2);
        if (!edges.get(idx2)!.includes(idx1)) edges.get(idx2)!.push(idx1);
      }
    };

    // Construcción de grafo matemático con las paredes.
    // En lugar de conectar los muros por orden de creación (lo cual genera cruces con divisiones internas),
    // se trata cada muro como una arista que conecta dos nodos.
    walls.forEach(w => {
      const isRotated = Math.abs(w.rotation.y) > 0.1;
      const refSize = w.userData['blockSize'] === 'half' ? 'half' : 'full';
      const L = refSize === 'half' ? 1.5 : 3.0;
      const dist = L / 2;

      const dx = isRotated ? dist : 0;
      const dz = isRotated ? 0 : dist;

      const p1 = addNode(w.position.x - dx, w.position.z - dz);
      const p2 = addNode(w.position.x + dx, w.position.z + dz);
      addEdge(p1, p2);
    });

    if (nodes.length < 3) return 0;

    // Para asegurar que el trazado del polígono se inicie en el exterior de la estructura,
    // se busca el nodo con la menor coordenada X.
    let startIdx = -1;
    let minX = Infinity;
    let minZ = Infinity;

    for (let i = 0; i < nodes.length; i++) {
      const v = nodes[i];
      if (v.x < minX || (Math.abs(v.x - minX) < 0.01 && v.y < minZ)) {
        minX = v.x;
        minZ = v.y; // usando 'y' de Vector2 para Z
        startIdx = i;
      }
    }

    // Algoritmo de "Wall-follower" (Regla de la mano derecha).
    // A partir del nodo más externo, se recorre el grafo obligando en cada intersección
    // a tomar el giro más a la derecha posible. Esto garantiza que el polígono resultante
    // rodee exclusivamente el contorno exterior, ignorando muros internos.
    const perimeterPoints: THREE.Vector2[] = [];
    let currIdx = startIdx;

    // Se inicia con dirección hacia +Z para que el primer giro a la derecha apunte hacia la estructura.
    let inDir = new THREE.Vector2(0, 1);
    let maxSteps = edges.size * 2; // Prevención de bucles infinitos

    do {
      perimeterPoints.push(nodes[currIdx]);
      const neighbors = edges.get(currIdx)!;
      let bestNeighbor = -1;
      let minAngle = Infinity;

      for (const n of neighbors) {
        const outDir = new THREE.Vector2().subVectors(nodes[n], nodes[currIdx]).normalize();

        // El ángulo de giro se calcula mediante producto punto y producto cruz en 2D.
        const cross = inDir.x * outDir.y - inDir.y * outDir.x;
        const dot = inDir.x * outDir.x + inDir.y * outDir.y;
        let angle = Math.atan2(cross, dot);

        // Los callejones sin salida obligan a un retorno por el mismo camino (giro de 180 grados).
        if (Math.abs(angle - Math.PI) < 0.01 || Math.abs(angle + Math.PI) < 0.01) {
          angle = Math.PI;
        }

        // Se selecciona el giro más cerrado a la derecha (ángulo menor).
        if (angle < minAngle) {
          minAngle = angle;
          bestNeighbor = n;
        }
      }

      if (bestNeighbor === -1) break;

      // El ciclo concluye al regresar al nodo de origen.
      if (bestNeighbor === startIdx && perimeterPoints.length > 1) {
        break;
      }

      inDir.subVectors(nodes[bestNeighbor], nodes[currIdx]).normalize();
      currIdx = bestNeighbor;
      maxSteps--;

    } while (maxSteps > 0);

    if (perimeterPoints.length < 3) return 0;

    // Cálculo base del área del polígono.
    let areaModel = Math.abs(THREE.ShapeUtils.area(perimeterPoints));

    // Calcular el perímetro para hacer el "inset" (descuento del grosor de la pared)
    let perimeterLen = 0;
    for (let i = 0; i < perimeterPoints.length; i++) {
      const p1 = perimeterPoints[i];
      const p2 = perimeterPoints[(i + 1) % perimeterPoints.length];
      perimeterLen += p1.distanceTo(p2);
    }

    // Ajuste matemático de área libre ("inset").
    // El trazado del polígono se adentra 0.1 unidades en el muro por razones visuales (para evitar huecos en el renderizado).
    // Para obtener el área libre neta interior, se descuenta este margen del área total utilizando una fórmula
    // geométrica para polígonos ortogonales.
    const d = 0.1;
    areaModel = areaModel - (perimeterLen * d) + (4 * d * d);

    // Conversión de unidades del motor 3D a metros cuadrados reales.
    // Los bloques representan 75 cm reales, pero miden 3.0 unidades en el modelo.
    // Factor de conversión lineal = 0.25; Factor de conversión de área = 0.0625.
    const area = areaModel * 0.0625;

    const shape = new THREE.Shape(perimeterPoints);
    const geometry = new THREE.ShapeGeometry(shape);
    geometry.rotateX(Math.PI / 2);

    const material = new THREE.MeshStandardMaterial({
      color: 0x4a90e2,
      side: THREE.DoubleSide
    });

    const slabName = `suelo_piso_${activeLevel}`;
    const floorMesh = new THREE.Mesh(geometry, material);
    const baseY = this.floorManager.getActiveFloorBaseY();
    floorMesh.position.y = baseY + 0.2;
    floorMesh.name = slabName;
    floorMesh.receiveShadow = true;

    const existingFloor = this.sceneService.getScene().getObjectByName(slabName);
    if (existingFloor) {
      this.sceneService.remove(existingFloor);
      if (existingFloor instanceof THREE.Mesh) {
        existingFloor.geometry.dispose();
        if (existingFloor.material instanceof THREE.Material) {
          existingFloor.material.dispose();
        }
      }
    }

    floorMesh.userData['isModelElement'] = true;
    floorMesh.userData['typeMaterial'] = 'floor';
    floorMesh.userData['assetPath'] = 'floor';
    floorMesh.userData['floorLevel'] = activeLevel;
    this.sceneService.add(floorMesh);

    return area;
  }

  // ─── Utilidades ────────────────────────────────────────────────────────────

  private cloneWall(blockSize: 'full' | 'half' = 'full'): THREE.Object3D {
    const clone = this.moldeBloque!.clone();
    clone.name = 'muro';
    clone.userData['blockSize'] = blockSize;

    if (blockSize === 'half') {
      clone.scale.z = 0.5;
    }

    clone.traverse(h => {
      if (h instanceof THREE.Mesh) {
        const mat = (h.material as THREE.MeshStandardMaterial).clone();
        mat.transparent = true;
        mat.opacity = this.opacity;
        mat.needsUpdate = true;
        h.material = mat;
        h.castShadow = h.receiveShadow = true;
        h.userData['isMuro'] = true;
      }
    });
    return clone;
  }

  setOpacity(v: number): void {
    this.opacity = v;
    this.sceneService.updateWallsOpacity(v);
  }

  getBlockCount(): number { return this.numBlocks; }
  getColumnCount(): number { return this.numColumns; }
  getBlockHeight(): number { return this.alturaBloque; }
  getBlockMold(): THREE.Object3D | null { return this.moldeBloque; }
  decrementBlockCount(): void { this.numBlocks--; }
  incrementBlockCount(): void { this.numBlocks++; }

  public shouldKeepInMaterials(obj: THREE.Object3D): boolean {
    const t = obj.userData['typeMaterial'] as string;

    if (t === 'door' || t === 'window' || t === 'column') return true;

    const level = obj.userData['floorLevel'] || 0;
    if (level <= 0) return false;

    if (t?.includes('block')) {
      const baseY = (level - 1) * this.floorManager.getFloorHeight();
      const raised = Math.abs(obj.position.y - baseY) >= 0.1;
      if (raised) {
        const hasBase = this.sceneService.getWalls(level).some(w =>
          Math.abs(w.position.x - obj.position.x) < 0.1 &&
          Math.abs(w.position.z - obj.position.z) < 0.1 &&
          Math.abs(w.position.y - baseY) < 0.1
        );
        return !hasBase;
      }
      return false;
    }
    return false;
  }



  // ─── Reconstrucción desde datos guardados ─────────────────────────────────

  rebuildBlockFromData(data: any): THREE.Object3D | null {
    if (!this.moldeBloque) return null;
    const blockSize = data.blockSize || 'full';
    const cube = this.cloneWall(blockSize);
    cube.position.set(data.positionX, data.positionY, data.positionZ);
    cube.rotation.set(data.rotationX, data.rotationY, data.rotationZ);
    cube.scale.set(data.scaleX || 1, data.scaleY || 1, data.scaleZ || 1);
    cube.userData['isModelElement'] = true;
    cube.userData['typeMaterial'] = data.typeMaterial;
    cube.userData['assetPath'] = data.assetPath || 'buildBlock';
    cube.userData['blockSize'] = blockSize;
    const alturaEntrepiso = this.floorManager.getFloorHeight();
    const inferredFloorLevel = (data.floorLevel && data.floorLevel > 0)
      ? data.floorLevel
      : Math.floor(data.positionY / alturaEntrepiso) + 1;
    cube.userData['floorLevel'] = inferredFloorLevel;
    cube.userData['isStarterBlock'] = data.isStarterBlock || false;
    return cube;
  }

  rebuildColumnFromData(data: any): THREE.Object3D | null {
    const geo = new THREE.BoxGeometry(ANCHO, 10, ANCHO);
    const mat = this.sceneService.getColumnMaterial();
    const col = new THREE.Mesh(geo, mat);
    col.name = 'columna';
    col.position.set(data.positionX, data.positionY, data.positionZ);
    col.rotation.set(data.rotationX, data.rotationY, data.rotationZ);
    col.scale.set(data.scaleX || 1, data.scaleY || 1, data.scaleZ || 1);
    col.userData['isModelElement'] = true;
    col.userData['typeMaterial'] = data.typeMaterial;
    col.userData['assetPath'] = data.assetPath || 'column';
    col.userData['floorLevel'] = data.floorLevel || this.inferFloorLevel(data.positionY);
    return col;
  }

  private inferFloorLevel(positionY: number): number {
    const alturaEntrepiso = 10.4;
    if (positionY <= alturaEntrepiso / 2) return 1;
    return Math.floor(positionY / alturaEntrepiso) + 1;
  }

  rebuildDecorationFromData(data: any): void {
    const modelType = data.typeMaterial as 'door' | 'window';
    const modelPath = this.assetLoader.getDecorationPath(modelType);
    this.assetLoader.loadDecorationModel(
      modelType,
      (decoration) => {
        const dimensions = modelType === 'door' ? DOOR_DIMENSIONS : WINDOW_DIMENSIONS;
        const box = new THREE.Box3().setFromObject(decoration);
        const size = box.getSize(new THREE.Vector3());
        decoration.scale.set(dimensions.width / size.x, dimensions.height / size.y, 1);
        decoration.updateMatrixWorld(true);
        const scaledBox = new THREE.Box3().setFromObject(decoration);
        const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
        decoration.position.sub(scaledCenter);
        decoration.position.set(data.positionX, data.positionY, data.positionZ);
        decoration.rotation.set(data.rotationX, data.rotationY, data.rotationZ);
        decoration.userData['isModelElement'] = true;
        decoration.userData['typeMaterial'] = data.typeMaterial;
        decoration.userData['assetPath'] = data.assetPath;
        decoration.userData['floorLevel'] = data.floorLevel || this.inferFloorLevel(data.positionY);
        this.sceneService.add(decoration);
      },
      (error) => console.error('Error cargando decoración:', error)
    );
  }

  loadModelFromData(materialsData: any[]): void {
    this.numBlocks = 0;
    this.numColumns = 0;
    if (!materialsData || materialsData.length === 0) return;
    materialsData.forEach(data => {
      let object: THREE.Object3D | null = null;
      if (data.typeMaterial === 'column') {
        object = this.rebuildColumnFromData(data);
      } else if (data.typeMaterial?.includes('block')) {
        object = this.rebuildBlockFromData(data);
      } else if (data.typeMaterial === 'door' || data.typeMaterial === 'window') {
        this.rebuildDecorationFromData(data);
        return;
      }
      if (object) {
        this.sceneService.add(object);
        if (data.typeMaterial === 'column') {
          this.numColumns++;
        } else {
          this.numBlocks++;
        }
      }
    });
  }


    // ─── Eliminación de bloques ────────────────────────────────────────────────

  /**
   * Elimina un bloque de la escena y ajusta los contadores y el segmento activo.
   *
   * - Decrementa `numBlocks`.
   * - Si el bloque eliminado era el origen del segmento activo → resetea el segmento.
   * - Si era parte del segmento → resta su longitud del contador.
   * - Limpia los slots "ocupados" de los bloques vecinos (radio ≤ 5 u) para que
   *   los botones de construcción reaparezcan en esas posiciones.
   * - Elimina y libera los recursos Three.js del bloque.
   */
  deleteBlock(block: THREE.Object3D): void {
    // 1. Ajustar segmento activo
    if (this.segmento) {
      if (this.segmento.origen === block) {
        // El origen desaparece → invalidar todo el segmento
        this.segmento = null;
      } else {
        // Restar la longitud del bloque eliminado al contador del segmento
        const blockSize = block.userData['blockSize'] === 'half' ? 'half' : 'full';
        const addedLength = blockSize === 'half' ? 0.5 : 1.0;
        this.segmento.contador = Math.max(0, this.segmento.contador - addedLength);
        if (this.segmento.contador <= 0) {
          this.segmento = null;
        }
      }
    }

    // 2. Decrementar contador total
    this.numBlocks--;

    // 3. Limpiar slots "ocupados" en bloques vecinos cercanos
    //    (radio de 5 unidades cubre el bloque más largo posible = 3 u + margen)
    const allWalls = this.sceneService.getWalls();
    allWalls.forEach(wall => {
      if (wall === block) return;
      const dist = wall.position.distanceTo(block.position);
      if (dist < 5) {
        // Limpiar todos los slots de ese vecino; los botones volverán a aparecer
        wall.userData['ocupados'] = [];
      }
    });

    // 4. Eliminar de la escena y liberar recursos
    this.sceneService.remove(block);
    block.traverse(child => {
      if (child instanceof THREE.Mesh) {
        child.geometry?.dispose();
        const mat = child.material;
        if (Array.isArray(mat)) {
          mat.forEach(m => m.dispose());
        } else {
          (mat as THREE.Material)?.dispose();
        }
      }
    });
  }

    resetBlockCount(): void {
    this.numBlocks = 0;
    this.numColumns = 0;
    COLUMNATRASERA = false;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // NUEVO SISTEMA DE GUARDADO: EXTRACCIÓN DE SEGMENTOS DE PARED
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Extrae todos los datos de la escena en el nuevo formato compacto.
   * Devuelve { wallSegments, modifications, floors } para enviar al backend.
   */
  extractAllFloorsData(): {
    wallSegments: WallSegmentDTO[];
    modifications: BlockModificationDTO[];
    floors: FloorMetadataDTO[];
  } {
    const wallSegments: WallSegmentDTO[] = [];
    const modifications: BlockModificationDTO[] = [];
    const floors: FloorMetadataDTO[] = [];

    const alturaEntrepiso = this.floorManager.getFloorHeight();

    // Detectar pisos desde bloques en escena además del floorManager
    const levelsFromBlocks = new Set(
      this.sceneService.getWalls().map(w => w.userData['floorLevel']).filter((l): l is number => l != null)
    );
    const maxLevel = Math.max(
      this.floorManager.getFloorCount(),
      ...Array.from(levelsFromBlocks),
      1
    );

    console.log(`[extractAllFloorsData] floorManager floors: ${this.floorManager.getFloorCount()}, levels from blocks: ${Array.from(levelsFromBlocks)}, maxLevel: ${maxLevel}`);

    for (let level = 1; level <= maxLevel; level++) {
      const baseY = (level - 1) * alturaEntrepiso;
      const result = this.extractSegmentsForFloor(level, baseY);
      wallSegments.push(...result.segments);
      modifications.push(...result.addedBlocks);

      const sueloExists = !!this.sceneService.getScene().getObjectByName(`suelo_piso_${level}`);
      const techoExists = !!this.sceneService.getScene().getObjectByName(`techo_piso_${level}`);

      floors.push({
        level,
        wallsBuilt: result.wallsBuilt,
        hasFloorSlab: sueloExists,
        hasCeilingSlab: techoExists,
        opacity: this.floorManager.getFloorOpacity(level),
        area: this.floorManager.getFloors().find(f => f.level === level)?.area || 0,
      });

      console.log(`[extractAllFloorsData] Floor ${level}: ${result.segments.length} segments, ${result.addedBlocks.length} added, wallsBuilt=${result.wallsBuilt}, suelo=${sueloExists}, techo=${techoExists}`);
    }

    // Detectar bloques raised eliminados por el usuario
    for (let level = 1; level <= maxLevel; level++) {
      const floorMeta = floors.find(f => f.level === level);
      if (floorMeta && floorMeta.wallsBuilt) {
        const baseY = (level - 1) * alturaEntrepiso;
        const deletedBlocks = this.findDeletedRaisedBlocks(level, baseY, wallSegments, modifications);
        modifications.push(...deletedBlocks);
      }
    }

    console.log(`[extractAllFloorsData] TOTAL: ${wallSegments.length} segments, ${modifications.length} modifications, ${floors.length} floors`);
    return { wallSegments, modifications, floors };
  }

  private extractSegmentsForFloor(level: number, baseY: number): {
    segments: WallSegmentDTO[];
    addedBlocks: BlockModificationDTO[];
    wallsBuilt: boolean;
  } {
    const walls = this.sceneService.getWalls(level);
    console.log(`[extractSegmentsForFloor] Level ${level}: ${walls.length} total walls, baseY=${baseY}`);

    // Separar bloques base (en el suelo del piso) vs levantados
    let baseBlocks = walls.filter(w => Math.abs(w.position.y - baseY) < 0.1);
    const raisedBlocks = walls.filter(w => Math.abs(w.position.y - baseY) >= 0.1);
    const wallsBuilt = raisedBlocks.length >= 16;

    // Deduplicar bloques base por posición (misma X,Z)
    const seen = new Set<string>();
    baseBlocks = baseBlocks.filter(b => {
      const key = `${Math.round(b.position.x * 100)},${Math.round(b.position.z * 100)}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    console.log(`[extractSegmentsForFloor] Level ${level}: ${baseBlocks.length} unique base, ${raisedBlocks.length} raised → wallsBuilt=${wallsBuilt}`);

    // Agrupar bloques base en segmentos
    const { segments, usedBlocks } = this.groupIntoWallSegments(baseBlocks, level);
    console.log(`[extractSegmentsForFloor] Level ${level}: ${segments.length} segments from ${usedBlocks.length}/${baseBlocks.length} base blocks`);

    // Bloques base que NO forman parte de ningún segmento → 'added'
    const usedSet = new Set(usedBlocks);
    const addedBlocks: BlockModificationDTO[] = baseBlocks
      .filter(b => !usedSet.has(b))
      .map(b => ({
        type: 'added',
        positionX: b.position.x,
        positionY: b.position.y,
        positionZ: b.position.z,
        blockSize: b.userData['blockSize'] || 'full',
        rotationY: b.rotation.y,
        floorLevel: level,
      }));

    return { segments, addedBlocks, wallsBuilt };
  }

  private groupIntoWallSegments(
    baseBlocks: THREE.Object3D[],
    level: number
  ): { segments: WallSegmentDTO[]; usedBlocks: THREE.Object3D[] } {
    const segments: WallSegmentDTO[] = [];
    const usedBlocks: THREE.Object3D[] = [];

    // Separar por rotación
    const notRotated = baseBlocks.filter(b => Math.abs(b.rotation.y) < 0.1);
    const rotated = baseBlocks.filter(b => Math.abs(b.rotation.y) > 0.1);

    const step = 3.0 - HENDIDURA; // ~2.83

    // Procesar no-rotados (eje Z)
    this.buildSegmentsFromBlocks(notRotated, 'z', step, level, segments, usedBlocks);

    // Procesar rotados (eje X)
    this.buildSegmentsFromBlocks(rotated, 'x', step, level, segments, usedBlocks);

    return { segments, usedBlocks };
  }

  private buildSegmentsFromBlocks(
    blocks: THREE.Object3D[],
    axis: 'x' | 'z',
    step: number,
    level: number,
    segments: WallSegmentDTO[],
    usedBlocks: THREE.Object3D[]
  ): void {
    if (blocks.length === 0) return;

    // Ordenar: primero por coordenada perpendicular, luego por la del eje
    const sorted = [...blocks].sort((a, b) => {
      if (axis === 'z') {
        const cmp = a.position.x - b.position.x;
        return cmp !== 0 ? cmp : a.position.z - b.position.z;
      } else {
        const cmp = a.position.z - b.position.z;
        return cmp !== 0 ? cmp : a.position.x - b.position.x;
      }
    });

    let i = 0;
    while (i < sorted.length) {
      const start = sorted[i];
      const perpCoord = axis === 'z' ? start.position.x : start.position.z;
      const startCoord = axis === 'z' ? start.position.z : start.position.x;

      // Avanzar mientras estén en la misma línea perpendicular y sean contiguos
      let j = i + 1;
      while (j < sorted.length) {
        const current = sorted[j];
        const cPerp = axis === 'z' ? current.position.x : current.position.z;
        const cCoord = axis === 'z' ? current.position.z : current.position.x;

        if (Math.abs(cPerp - perpCoord) > 0.1) break; // diferente línea

        const expectedCoord = axis === 'z'
          ? start.position.z + (j - i) * step
          : start.position.x + (j - i) * step;

        if (Math.abs(cCoord - expectedCoord) > 0.2) break; // hueco
        j++;
      }

      const count = j - i;
      const dir = axis === 'z'
        ? (startCoord <= sorted[j - 1].position.z ? '+z' : '-z')
        : (startCoord <= sorted[j - 1].position.x ? '+x' : '-x');

      const blockSize = sorted[i].userData['blockSize'] || 'full';

      segments.push({
        startX: start.position.x,
        startZ: start.position.z,
        direction: dir,
        blockCount: count,
        blockSize,
        floorLevel: level,
      });

      for (let k = i; k < j; k++) usedBlocks.push(sorted[k]);
      i = j;
    }
  }

  /**
   * Simula los bloques que GENERARÍA un segmento + buildFloors(16).
   * Devuelve array de { x, y, z } para comparar con la escena real.
   */
  private simulateSegmentBlocks(segment: WallSegmentDTO): { x: number; y: number; z: number }[] {
    const result: { x: number; y: number; z: number }[] = [];
    const alturaEntrepiso = this.floorManager.getFloorHeight();
    const baseY = (segment.floorLevel - 1) * alturaEntrepiso;
    const L = segment.blockSize === 'half' ? 1.5 : 3.0;
    const step = L - HENDIDURA;

    let dx = 0, dz = 0;
    if (segment.direction === '+x') dx = step;
    else if (segment.direction === '-x') dx = -step;
    else if (segment.direction === '+z') dz = step;
    else if (segment.direction === '-z') dz = -step;

    for (let i = 0; i < segment.blockCount; i++) {
      const gx = segment.startX + i * dx;
      const gz = segment.startZ + i * dz;
      result.push({ x: gx, y: baseY, z: gz });
    }

    return result;
  }

  private findDeletedRaisedBlocks(
    level: number,
    baseY: number,
    allSegments: WallSegmentDTO[],
    allModifications: BlockModificationDTO[]
  ): BlockModificationDTO[] {
    const deleted: BlockModificationDTO[] = [];
    const blockStep = this.alturaBloque + 0.2;
    const raisedCount = 16;
    const levelSegments = allSegments.filter(s => s.floorLevel === level);
    const levelMods = allModifications.filter(m => m.floorLevel === level && m.type === 'added');

    // Obtener paredes reales del piso
    const walls = this.sceneService.getWalls(level);
    const wallSet = new Set<string>();
    for (const w of walls) {
      wallSet.add(`${Math.round(w.position.x * 100)},${Math.round(w.position.y * 100)},${Math.round(w.position.z * 100)}`);
    }

    // Obtener posiciones base desde segmentos
    const basePositions: { x: number; z: number }[] = [];
    for (const seg of levelSegments) {
      const simBlocks = this.simulateSegmentBlocks(seg);
      for (const b of simBlocks) {
        basePositions.push({ x: b.x, z: b.z });
      }
    }

    // También desde modificaciones 'added' que están a nivel del suelo
    for (const mod of levelMods) {
      if (Math.abs(mod.positionY - baseY) < 0.1) {
        basePositions.push({ x: mod.positionX, z: mod.positionZ });
      }
    }

    // Obtener decoraciones del piso para excluir huecos
    const decorations = this.sceneService.getScene().children.filter(obj =>
      obj.userData['floorLevel'] === level &&
      (obj.userData['typeMaterial'] === 'door' || obj.userData['typeMaterial'] === 'window')
    );

    // Por cada posición base, verificar raised blocks esperados
    for (const bp of basePositions) {
      for (let i = 1; i <= raisedCount; i++) {
        const ry = baseY + i * blockStep;
        const key = `${Math.round(bp.x * 100)},${Math.round(ry * 100)},${Math.round(bp.z * 100)}`;

        if (!wallSet.has(key)) {
          // Verificar si es un hueco de decoración
          const isDecorationHole = decorations.some(deco => {
            const sameX = Math.abs(bp.x - deco.position.x) < 0.75;
            const sameZ = Math.abs(bp.z - deco.position.z) < 0.75;
            const decoHeight = deco.userData['typeMaterial'] === 'door' ? 6 : 3;
            const startY = deco.userData['typeMaterial'] === 'window'
              ? deco.position.y + 2
              : deco.position.y;
            return ry >= startY && ry < startY + decoHeight;
          });

          if (!isDecorationHole) {
            deleted.push({
              type: 'deleted',
              positionX: bp.x,
              positionY: Math.round(ry * 100) / 100,
              positionZ: bp.z,
              blockSize: 'full',
              rotationY: 0,
              floorLevel: level,
            });
          }
        }
      }
    }

    if (deleted.length > 0) {
      console.log(`[findDeletedRaisedBlocks] Floor ${level}: ${deleted.length} deleted raised blocks`);
    }
    return deleted;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // NUEVO SISTEMA DE CARGA: RECONSTRUCCIÓN DESDE SEGMENTOS
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Reconstruye la escena completa desde el nuevo formato de segmentos.
   */
  loadFromSegments(
    wallSegments: WallSegmentDTO[],
    modifications: BlockModificationDTO[],
    floors: FloorMetadataDTO[],
    materialsData: MaterialsResponse[]
  ): void {
    if (!this.moldeBloque) return;

    this.numBlocks = 0;
    this.numColumns = 0;

    const alturaEntrepiso = this.floorManager.getFloorHeight();

    console.log(`[loadFromSegments] Starting: ${wallSegments.length} segments, ${modifications.length} modifications, ${floors.length} floors, ${materialsData?.length || 0} materials`);

    // 1. Reconstruir floors metadata
    for (const fm of floors) {
      console.log(`[loadFromSegments] Floor meta: level=${fm.level}, wallsBuilt=${fm.wallsBuilt}, hasSlab=${fm.hasFloorSlab}, hasCeiling=${fm.hasCeilingSlab}`);
      if (fm.level > 1) {
        const baseY = (fm.level - 1) * alturaEntrepiso;
        (this.floorManager as any).floors.push({
          level: fm.level,
          baseY,
          opacity: fm.opacity,
          slab: null,
          area: fm.area,
        });
      } else {
        const floorData = this.floorManager.getFloors().find(f => f.level === 1);
        if (floorData) {
          floorData.opacity = fm.opacity;
          floorData.area = fm.area;
        }
      }
    }
    this.floorManager['floorsUpdated$'].next([...this.floorManager.getFloors()]);
    console.log(`[loadFromSegments] Floors after init: ${this.floorManager.getFloorCount()}`);

    // 2. Reconstruir segmentos: colocar bloques base
    for (const seg of wallSegments) {
      this.rebuildSegment(seg);
    }

    // 3. Aplicar modificaciones 'added' (bloques sueltos no pertenecientes a segmentos)
    for (const mod of modifications) {
      if (mod.type === 'added') {
        console.log(`[loadFromSegments] Added block at (${mod.positionX}, ${mod.positionY}, ${mod.positionZ}) floor=${mod.floorLevel}`);
        this.buildCube(mod.positionX, mod.positionZ, mod.blockSize as 'full' | 'half', mod.floorLevel, false);
      }
    }

    // 4. Si wallsBuilt, levantar muros por piso
    for (const fm of floors) {
      if (fm.wallsBuilt) {
        console.log(`[loadFromSegments] Building walls for floor ${fm.level}`);
        this.setActiveFloor(fm.level);
        this.buildFloors(16);
        console.log(`[loadFromSegments] After buildFloors floor ${fm.level}: ${this.sceneService.getWalls(fm.level).length} walls`);
      } else {
        console.log(`[loadFromSegments] Skipping buildFloors for floor ${fm.level} (wallsBuilt=false)`);
      }
    }

    // 4b. Aplicar modificaciones 'deleted' (bloques que el usuario eliminó)
    let deletedCount = 0;
    for (const mod of modifications) {
      if (mod.type === 'deleted') {
        const removed = this.removeSingleBlock(mod.positionX, mod.positionY, mod.positionZ, mod.floorLevel);
        if (removed) deletedCount++;
      }
    }
    if (deletedCount > 0) console.log(`[loadFromSegments] Removed ${deletedCount} deleted blocks`);

    // 5. Reconstruir columnas, bloques sueltos y decoraciones desde materials legacy
    if (materialsData) {
      console.log(`[loadFromSegments] Processing ${materialsData.length} legacy materials`);

      // 5a. Columnas primero
      for (const data of materialsData) {
        if (data.typeMaterial === 'column') {
          const col = this.rebuildColumnFromData(data);
          if (col) {
            this.sceneService.add(col);
            this.numColumns++;
          }
        }
      }
      console.log(`[loadFromSegments] Rebuilt ${this.numColumns} columns`);

      // 5b. Bloques raised que no generó buildFloors (ej: encima de puertas)
      let raisedRestored = 0;
      for (const data of materialsData) {
        if (data.typeMaterial?.includes('block')) {
          const baseY = ((data.floorLevel || 1) - 1) * alturaEntrepiso;
          if (Math.abs(data.positionY - baseY) > 0.1) {
            const existing = this.sceneService.getWalls(data.floorLevel).some(w =>
              Math.abs(w.position.x - data.positionX) < 0.1 &&
              Math.abs(w.position.z - data.positionZ) < 0.1 &&
              Math.abs(w.position.y - data.positionY) < 0.1
            );
            if (!existing) {
              const block = this.rebuildBlockFromData(data);
              if (block) {
                this.sceneService.add(block);
                this.numBlocks++;
                raisedRestored++;
              }
            }
          }
        }
      }
      if (raisedRestored > 0) console.log(`[loadFromSegments] Restored ${raisedRestored} raised blocks from legacy materials`);

      // 5c. Decoraciones (puertas/ventanas) y eliminar bloques solapados
      for (const data of materialsData) {
        if (data.typeMaterial === 'door' || data.typeMaterial === 'window') {
          console.log(`[loadFromSegments] Placing ${data.typeMaterial} at (${data.positionX}, ${data.positionY}, ${data.positionZ})`);
          this.rebuildDecorationFromData(data);
          const removed = this.removeBlocksOverlappingDecoration(data);
          console.log(`[loadFromSegments] Removed ${removed} overlapping blocks for ${data.typeMaterial}`);
        }
      }
    }

    // 6. Generar losas de piso donde corresponda
    for (const fm of floors) {
      if (fm.hasFloorSlab) {
        console.log(`[loadFromSegments] Generating floor slab for level ${fm.level}`);
        this.setActiveFloor(fm.level);
        this.buildGroundFloor();
      }
    }

    // 6b. Generar losas entre pisos automáticamente si hay paredes debajo
    for (let idx = 0; idx < floors.length - 1; idx++) {
      const currentLevel = floors[idx].level;
      const nextLevel = floors[idx + 1].level;
      const wallsBelow = this.sceneService.getWalls(currentLevel);
      if (wallsBelow.length >= 2) {
        const slabName = `techo_piso_${currentLevel}`;
        if (!this.sceneService.getScene().getObjectByName(slabName)) {
          console.log(`[loadFromSegments] Auto-generating ceiling slab between floor ${currentLevel} and ${nextLevel}`);
          const baseY = (nextLevel - 1) * alturaEntrepiso;
          this.floorManager['buildSlab'](wallsBelow, baseY);
        }
      }
    }

    // 7. Aplicar opacidades
    for (const fm of floors) {
      this.sceneService.updateFloorOpacity(fm.level, fm.opacity);
    }

    console.log(`[loadFromSegments] Done. Total: ${this.numBlocks} blocks, ${this.numColumns} columns`);
  }

  private removeBlocksOverlappingDecoration(data: any): number {
    const level = data.floorLevel || 1;
    const decorationHeight = data.typeMaterial === 'door' ? 6 : 3;
    const walls = this.sceneService.getWalls(level);

    // Las ventanas tienen un offset de -2 en Y durante addDecorationToScene()
    const startY = data.typeMaterial === 'window' ? data.positionY + 2 : data.positionY;

    const toRemove = walls.filter(w => {
      const sameX = Math.abs(w.position.x - data.positionX) < 0.75;
      const sameZ = Math.abs(w.position.z - data.positionZ) < 0.75;
      const isAbove = w.position.y >= startY;
      const isWithin = w.position.y < startY + decorationHeight;
      return sameX && sameZ && isAbove && isWithin;
    });

    toRemove.forEach(w => {
      this.sceneService.remove(w);
      this.numBlocks = Math.max(0, this.numBlocks - 1);
    });

    return toRemove.length;
  }

  private setActiveFloor(level: number): void {
    // Forzar el piso activo sin emitir eventos (uso interno)
    (this.floorManager as any).currentFloor = level;
  }

  private rebuildSegment(seg: WallSegmentDTO): void {
    const alturaEntrepiso = this.floorManager.getFloorHeight();
    const baseY = (seg.floorLevel - 1) * alturaEntrepiso;
    const L = seg.blockSize === 'half' ? 1.5 : 3.0;
    const step = L - HENDIDURA;

    let dx = 0, dz = 0;
    if (seg.direction === '+x') dx = step;
    else if (seg.direction === '-x') dx = -step;
    else if (seg.direction === '+z') dz = step;
    else if (seg.direction === '-z') dz = -step;

    const isRotated = seg.direction === '+x' || seg.direction === '-x';
    const isStarter = true;

    console.log(`[rebuildSegment] Floor ${seg.floorLevel}: start(${seg.startX},${seg.startZ}) dir=${seg.direction} count=${seg.blockCount} baseY=${baseY} step=${step}`);

    let placed = 0;
    for (let i = 0; i < seg.blockCount; i++) {
      const x = seg.startX + i * dx;
      const z = seg.startZ + i * dz;

      // Verificar si ya existe un bloque en esta posición
      const existing = this.sceneService.getWalls(seg.floorLevel).some(w =>
        Math.abs(w.position.x - x) < 0.1 && Math.abs(w.position.z - z) < 0.1 &&
        Math.abs(w.position.y - baseY) < 0.1
      );
      if (existing) {
        console.log(`[rebuildSegment] Skipping duplicate at (${x}, ${baseY}, ${z})`);
        continue;
      }

      const cube = this.cloneWall(seg.blockSize as 'full' | 'half');
      cube.position.set(x, baseY, z);
      cube.rotation.y = isRotated ? Math.PI / 2 : 0;
      cube.userData['isModelElement'] = true;
      cube.userData['typeMaterial'] = seg.blockSize === 'half' ? 'block-half' : 'block-full';
      cube.userData['assetPath'] = 'buildBlock';
      cube.userData['floorLevel'] = seg.floorLevel;
      cube.userData['blockSize'] = seg.blockSize;
      cube.userData['isStarterBlock'] = i === 0;
      this.sceneService.add(cube);
      this.numBlocks++;
      placed++;
    }
    console.log(`[rebuildSegment] Placed ${placed}/${seg.blockCount} blocks`);
  }

  private removeSingleBlock(x: number, y: number, z: number, level: number): boolean {
    const walls = this.sceneService.getWalls(level);
    const block = walls.find(w =>
      Math.abs(w.position.x - x) < 0.1 &&
      Math.abs(w.position.y - y) < 0.1 &&
      Math.abs(w.position.z - z) < 0.1
    );
    if (block) {
      this.sceneService.remove(block);
      this.numBlocks = Math.max(0, this.numBlocks - 1);
      return true;
    }
    return false;
  }

}
