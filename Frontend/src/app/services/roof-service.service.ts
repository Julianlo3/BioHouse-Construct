import { Injectable } from '@angular/core';
import * as THREE from 'three';
import { SceneService } from './scene';

/** Datos del techo creado. */
export interface RoofData {
  /** Tipo de techo. */
  type: 'dos-aguas';
  /** Nivel del piso al que pertenece el techo. */
  floorLevel: number;
  /** Paneles mesh que componen el techo. */
  panels: THREE.Mesh[];
}

/** Tipos de textura disponibles en /assets/textures/. */
export type RoofTexture =
  | 'tejas_rojas'
  | string; // Permite cualquier nombre de archivo adicional

@Injectable({
  providedIn: 'root',
})
export class RoofServiceService {

  /** Grosor de cada panel del techo en unidades del motor. */
  private readonly PANEL_THICKNESS = 0.3;

  /** Ángulo de inclinación de cada panel (45° = techo pronunciado). */
  private readonly PITCH_ANGLE = Math.PI / 4; // 45 grados

  /** Caché de texturas ya cargadas para no recargar desde disco. */
  private textureCache = new Map<string, THREE.Texture>();

  private textureLoader = new THREE.TextureLoader();

  constructor(private sceneService: SceneService) {}

  // ─── Carga de texturas ────────────────────────────────────────────────────

  /**
   * Carga y devuelve una textura desde /assets/textures/.
   * Usa caché interno para evitar cargas duplicadas.
   *
   * @param textureName Nombre del archivo de textura (ej: 'tejas_rojas.jpg').
   * @returns THREE.Texture lista para asignar a un material.
   */
loadTexture(textureName: string): THREE.Texture {
  if (this.textureCache.has(textureName)) {
    return this.textureCache.get(textureName)!;
  }

  const path = `/assets/textures/${textureName}`;
  const texture = this.textureLoader.load(
    path,
    (loadedTexture) => {
      // Configurar DENTRO del callback, cuando la imagen ya está disponible
      loadedTexture.wrapS = THREE.RepeatWrapping;
      loadedTexture.wrapT = THREE.RepeatWrapping;
      loadedTexture.repeat.set(2, 2);
      loadedTexture.needsUpdate = true;
      console.log(`[RoofService] Textura cargada: ${path}`);
    },
    undefined,
    (err) => console.error(`[RoofService] Error al cargar textura: ${path}`, err)
  );

  this.textureCache.set(textureName, texture);
  return texture;
}

  /**
   * Aplica una textura (por nombre de archivo) a un array de meshes.
   * Útil para retexturizar un techo ya creado.
   *
   * @param panels  Array de meshes del techo.
   * @param textureName Nombre del archivo en /assets/textures/.
   */
  applyTextureToRoof(panels: THREE.Mesh[], textureName: string): void {
    const texture = this.loadTexture(textureName);
    panels.forEach(panel => {
      const mat = panel.material as THREE.MeshStandardMaterial;
      mat.map = texture;
      mat.needsUpdate = true;
    });
  }

  // ─── Tipos de techo ───────────────────────────────────────────────────────

  /**
   * Crea un techo a dos aguas sobre la losa indicada.
   *
   * Geometría:
   *  - Dos paneles rectangulares con largo = largo de la losa y ancho = mitad del ancho de la losa.
   *  - Cada panel se inclina ±45° en X (rotación en Z en el sistema local) y se desplaza
   *    lateralmente para que sus bordes inferiores coincidan con los bordes de la losa
   *    y sus bordes superiores se unan en la cumbrera central.
   *
   * @param slab          Mesh de la losa base (creada por buildSlab en FloorManagerService).
   * @param floorLevel    Nivel del piso (para nombrar los objetos).
   * @param textureName   (Opcional) Nombre de archivo de textura en /assets/textures/.
   * @returns             RoofData con los dos paneles creados, o null si la losa es inválida.
   */
  dosAguas(
    slab: THREE.Mesh,
    floorLevel: number,
    textureName?: string
  ): RoofData | null {
    // ── 1. Extraer dimensiones de la losa ──────────────────────────────────
    slab.geometry.computeBoundingBox();
    const bbox = slab.geometry.boundingBox!;

    // Dimensiones reales del bounding box de la geometría (espacio local)
    let slabW = bbox.max.x - bbox.min.x;
    let slabL = bbox.max.z - bbox.min.z;

    const needsRotation = slabW > slabL;
    if (needsRotation) {
      [slabW, slabL] = [slabL, slabW];
  }

    if (slabW < 0.1 || slabL < 0.1) {
      console.warn('[RoofService] La losa no tiene dimensiones válidas para crear el techo.');
      return null;
    }

    // Cara superior de la losa en coordenadas de escena
    const slabTopY = slab.position.y + bbox.max.y;

    // Centro de la losa en XZ
    const centerX = slab.position.x;
    const centerZ = slab.position.z;

    // ── 2. Calcular geometría del panel ────────────────────────────────────
    //
    //  Cada panel cubre la mitad del ancho (slabW/2) con inclinación de 45°.
    //  La longitud inclinada del panel = (slabW/2) / cos(45°) para que la
    //  proyección horizontal sea exactamente slabW/2.
    //
    const halfW = slabW / 2;
    const panelWidth = halfW / Math.cos(this.PITCH_ANGLE); // longitud real del panel inclinado
    const panelLength = slabL;                             // mismo largo que la losa
    const panelThickness = this.PANEL_THICKNESS;

    // Altura de la cumbrera sobre la losa: proyección vertical del panel
    const ridgeHeight = halfW * Math.tan(this.PITCH_ANGLE); // = halfW para 45°

    // ── 3. Material ────────────────────────────────────────────────────────
const makeMaterial = (): THREE.MeshStandardMaterial => {
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff, // Blanco neutro para no teñir la textura
    roughness: 0.8,
    side: THREE.DoubleSide,
  });

  if (textureName) {
    const path = `/assets/textures/${textureName}`;
    this.textureLoader.load(
      path,
      (loadedTexture) => {
        loadedTexture.wrapS = THREE.RepeatWrapping;
        loadedTexture.wrapT = THREE.RepeatWrapping;
        loadedTexture.repeat.set(2, 2);
        loadedTexture.needsUpdate = true;
        mat.map = loadedTexture;
        mat.color.set(0xffffff);
        mat.needsUpdate = true;
      },
      undefined,
      (err) => console.error(`[RoofService] Error cargando textura: ${path}`, err)
    );
  }

  return mat;
};

    // ── 4. Crear los dos paneles ───────────────────────────────────────────
    const panels: THREE.Mesh[] = [];

    // Panel izquierdo: se inclina +45° y se desplaza hacia -X
    const panelLeft = this.buildRoofPanel(
      panelWidth,
      panelLength,
      panelThickness,
      makeMaterial(),
      `techo_dos_aguas_izq_piso_${floorLevel}`
    );

    // El panel gira +PITCH_ANGLE alrededor del eje Z (se abre hacia la izquierda)
    panelLeft.rotation.z = this.PITCH_ANGLE;

    // Desplazar para que el borde inferior quede en el borde izquierdo de la losa
    // y el borde superior (cumbrera) quede en el centro.
    //   Centro del panel en X = centerX - halfW/2
    //   Centro del panel en Y = slabTopY + ridgeHeight/2
    panelLeft.position.set(
      centerX - halfW / 2,
      slabTopY + ridgeHeight / 2,
      centerZ
    );

    // Panel derecho: se inclina -45° y se desplaza hacia +X
    const panelRight = this.buildRoofPanel(
      panelWidth,
      panelLength,
      panelThickness,
      makeMaterial(),
      `techo_dos_aguas_der_piso_${floorLevel}`
    );

    panelRight.rotation.z = -this.PITCH_ANGLE;

    panelRight.position.set(
      centerX + halfW / 2,
      slabTopY + ridgeHeight / 2,
      centerZ
    );

    // ── Tímpanos: tapan los extremos abiertos del techo ───────────────────
    // Geometría: ancho = slabW (base del triángulo), alto = ridgeHeight (cumbrera)
    // Se posicionan en los extremos Z de la losa, rotados 90° en X para quedar parados
    const timpanosGeometry = new THREE.BufferGeometry();

    // Triángulo isósceles: base = slabW, altura = ridgeHeight
    const halfSlabW = slabW / 2;
    const vertices = new Float32Array([
      -halfSlabW, 0,           0,  // vértice inferior izquierdo
      halfSlabW, 0,           0,  // vértice inferior derecho
      0,          ridgeHeight, 0,  // vértice superior (cumbrera)
    ]);
    timpanosGeometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    timpanosGeometry.setIndex([0, 1, 2]);
    timpanosGeometry.computeVertexNormals();

    const timpanoMat = new THREE.MeshStandardMaterial({
      color: 0x8899aa,
      roughness: 0.7,
      side: THREE.DoubleSide,
    });

    const halfL = slabL / 2;

    // Tímpano frontal (extremo +Z)
    const timpanoFront = new THREE.Mesh(timpanosGeometry, timpanoMat);
    timpanoFront.name = `techo_timpano_front_piso_${floorLevel}`;

    // Tímpano trasero (extremo -Z), rotado 180° en Y para que la normal mire hacia afuera
    const timpanoBack = new THREE.Mesh(timpanosGeometry, timpanoMat);
    timpanoBack.name = `techo_timpano_back_piso_${floorLevel}`;

    if (needsRotation) {
  // Paneles: inclinación en X, desplazamiento en Z
panelLeft.rotation.set(-(Math.PI / 2 - this.PITCH_ANGLE), Math.PI / 2, 0);
panelLeft.position.set(centerX, slabTopY + ridgeHeight / 2, centerZ - halfW / 2);

panelRight.rotation.set(Math.PI / 2 - this.PITCH_ANGLE, Math.PI / 2, 0);
panelRight.position.set(centerX, slabTopY + ridgeHeight / 2, centerZ + halfW / 2);

  // Tímpanos: extremos en X
  timpanoFront.rotation.y = Math.PI / 2;
  timpanoFront.position.set(centerX + halfL, slabTopY, centerZ);

  timpanoBack.rotation.y = -Math.PI / 2;
  timpanoBack.position.set(centerX - halfL, slabTopY, centerZ);

} else {
  // Paneles: inclinación en Z, desplazamiento en X (comportamiento original)
  panelLeft.rotation.z = this.PITCH_ANGLE;
  panelLeft.position.set(
    centerX - halfW / 2,
    slabTopY + ridgeHeight / 2,
    centerZ
  );

  panelRight.rotation.z = -this.PITCH_ANGLE;
  panelRight.position.set(
    centerX + halfW / 2,
    slabTopY + ridgeHeight / 2,
    centerZ
  );

  // Tímpanos: extremos en Z
  timpanoFront.rotation.y = 0;
  timpanoFront.position.set(centerX, slabTopY, centerZ + halfL);

  timpanoBack.rotation.y = Math.PI;
  timpanoBack.position.set(centerX, slabTopY, centerZ - halfL);
}

panels.push(timpanoFront, timpanoBack, panelLeft, panelRight);

    // ── 5. Agregar a la escena ─────────────────────────────────────────────
    panels.forEach(p => {
      p.castShadow = true;
      p.receiveShadow = true;
      p.userData['isModelElement'] = true;
      p.userData['typeMaterial'] = 'roof-panel';
      p.userData['roofType'] = 'dos-aguas';
      p.userData['floorLevel'] = floorLevel;
      this.sceneService.add(p);
    });

    slab.visible = false;
    console.log(
      `[RoofService] Techo dos aguas creado en piso ${floorLevel}.`,
      `Losa: W=${slabW.toFixed(2)} L=${slabL.toFixed(2)}`,
      `Panel: W=${panelWidth.toFixed(2)} ridgeH=${ridgeHeight.toFixed(2)}`
    );

    return { type: 'dos-aguas', floorLevel, panels };
  }

  // ─── Helpers privados ─────────────────────────────────────────────────────

  /**
   * Crea un mesh rectangular plano para un panel de techo.
   *
   * @param width     Ancho del panel (dimensión inclinada).
   * @param length    Largo del panel (eje Z, igual al largo de la losa).
   * @param thickness Grosor del panel.
   * @param material  Material ya construido.
   * @param name      Nombre del objeto en la escena.
   */
  private buildRoofPanel(
    width: number,
    length: number,
    thickness: number,
    material: THREE.MeshStandardMaterial,
    name: string
  ): THREE.Mesh {
    // BoxGeometry: X = ancho inclinado, Y = grosor, Z = largo
    const geo = new THREE.BoxGeometry(width, thickness, length);
    const mesh = new THREE.Mesh(geo, material);
    mesh.name = name;
    return mesh;
  }
}