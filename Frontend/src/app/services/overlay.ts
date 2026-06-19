import { Injectable, ChangeDetectorRef } from '@angular/core';
import * as THREE from 'three';
import { SceneService } from './scene';
import { CubeSelectionService } from './cube-selection.service';
import { DeleteService } from './delete-service';

export interface ButtonConfig {
  label: string;
  obj: string;
  screenX: number;
  screenY: number;
  offsetX: number;
  offsetZ: number;
  rotateY: boolean;
  visible: boolean;
}

/** Gestiona los botones flotantes de accion rapida que aparecen alrededor
 *  del bloque seleccionado en el editor 3D. Proyecta coordenadas 3D a
 *  pantalla 2D para posicionar los botones en la interfaz HTML.
 *  Los botones disponibles dependen de la orientacion del bloque:
 *  - Bloques en eje Z: adelante, atras, esquinas
 *  - Bloques en eje X: derecha, izquierda, frontales, traseras
 *  Respeta slots "ocupados" para evitar mostrar botones duplicados
 *  donde ya hay bloques colocados. */
@Injectable({
  providedIn: 'root',
})
export class OverlayService {
  activeButtons: ButtonConfig[] = [];
  private cdr!: ChangeDetectorRef;

  constructor(
    private sceneService: SceneService,
    private cubeSelectionService: CubeSelectionService,
    private deleteService: DeleteService
  ) {}

  /**
   * Inicializa el servicio de overlay
   */
  initialize(cdr: ChangeDetectorRef): void {
    this.cdr = cdr;
  }

  /**
   * Actualiza la posición de los botones flotantes
   */
  updateButtonPosition(selectedCube: THREE.Object3D | null): void {
    // 1. Validaciones iniciales: Si no hay cubo o está en modo decoración/eliminación, limpiamos botones
    if (this.cubeSelectionService.isDecorationActive() || this.deleteService.isRemoveActive() || !selectedCube) {
      this.activeButtons = [];
      this.cdr.detectChanges();
      return;
    }

    // 2. Parámetros geométricos del sistema BioHouse
    const pos       = selectedCube.position;
    const isRotated = Math.abs(selectedCube.rotation.y) > 0.1;

    const blockSize = selectedCube.userData['blockSize'] === 'half' ? 'half' : 'full';
    const L = blockSize === 'half' ? 1.5 : 3.0;        // Largo del bloque seleccionado
    const W = 0.4;        // Ancho del bloque
    const halfL = L / 2;  // 1.5m o 0.75m
    const halfW = W / 2;  // 0.2m

    // Offsets para encaje perfecto de caras
    const offEsquinaX = halfL + halfW;
    const offEsquinaZ = halfL - halfW;

    // ── Escala dinámica por distancia de cámara ───────────────────────────
    // Cuando la cámara se aleja, los botones proyectados en 2D se comprimen.
    // Escalamos el radio visual de los botones para que siempre mantengan
    // separación suficiente en pantalla. Solo afecta a btnPos (visual),
    // nunca a offsetX/offsetZ (posicionamiento de bloques nuevos).
    const cameraPos = this.sceneService.getCamera().position;
    const camDist = cameraPos.distanceTo(pos);

    // Factor de escala: a distancia de referencia (8 unidades) scale=1.
    // Crece linealmente con la distancia, limitado a un máximo razonable.
    const REF_DIST = 8;
    const MIN_SCALE = 1.0;
    const MAX_SCALE = 6.0;
    const distScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, camDist / REF_DIST));

    // Separaciones base (distancia mínima en unidades 3D a distancia de referencia)
    const sepX = 0.5 * distScale;
    const sepZ = 0.5 * distScale;

    // Para las esquinas también escalamos el offset visual (solo el visual)
    const visMX = halfW * distScale;
    const visMZ = halfL * distScale;

    let buttonConfigs: any[] = [];

    // 3. Definición de configuraciones según orientación
    if (!isRotated) {
      // --- Bloque en eje Z (Recto) ---
      buttonConfigs = [
        { label: 'adelante', obj: "none", offsetX: 0, offsetZ: L, rotateY: false,
          btnPos: new THREE.Vector3(pos.x, pos.y, pos.z + halfL * distScale + sepZ) },
        { label: 'atras', obj: "none", offsetX: 0, offsetZ: -L, rotateY: false,
          btnPos: new THREE.Vector3(pos.x, pos.y, pos.z - halfL * distScale - sepZ) },

        { label: 'esquina-der-frontal', obj: "none", offsetX: offEsquinaX, offsetZ: offEsquinaZ, rotateY: true,
          btnPos: new THREE.Vector3(pos.x + visMX + sepX, pos.y, pos.z + visMZ) },
        { label: 'esquina-der-trasera', obj: "none", offsetX: offEsquinaX, offsetZ: -offEsquinaZ, rotateY: true,
          btnPos: new THREE.Vector3(pos.x + visMX + sepX, pos.y, pos.z - visMZ) },

        { label: 'esquina-izq-frontal', obj: "none", offsetX: -offEsquinaX, offsetZ: offEsquinaZ, rotateY: true,
          btnPos: new THREE.Vector3(pos.x - visMX - sepX, pos.y, pos.z + visMZ) },
        { label: 'esquina-izq-trasera', obj: "none", offsetX: -offEsquinaX, offsetZ: -offEsquinaZ, rotateY: true,
          btnPos: new THREE.Vector3(pos.x - visMX - sepX, pos.y, pos.z - visMZ) },
      ];
    } else {
      // --- Bloque en eje X (Rotado) ---
      buttonConfigs = [
        { label: 'derecha', obj: "none", offsetX: L, offsetZ: 0, rotateY: true,
          btnPos: new THREE.Vector3(pos.x + halfL * distScale + sepX, pos.y, pos.z) },
        { label: 'izquierda', obj: "none", offsetX: -L, offsetZ: 0, rotateY: true,
          btnPos: new THREE.Vector3(pos.x - halfL * distScale - sepX, pos.y, pos.z) },

        { label: 'frontal-der', obj: "none", offsetX: offEsquinaZ, offsetZ: offEsquinaX, rotateY: false,
          btnPos: new THREE.Vector3(pos.x + visMZ, pos.y, pos.z + visMX + sepZ) },
        { label: 'frontal-izq', obj: "none", offsetX: -offEsquinaZ, offsetZ: offEsquinaX, rotateY: false,
          btnPos: new THREE.Vector3(pos.x - visMZ, pos.y, pos.z + visMX + sepZ) },

        { label: 'trasera-der', obj: "none", offsetX: offEsquinaZ, offsetZ: -offEsquinaX, rotateY: false,
          btnPos: new THREE.Vector3(pos.x + visMZ, pos.y, pos.z - visMX - sepZ) },
        { label: 'trasera-izq', obj: "none", offsetX: -offEsquinaZ, offsetZ: -offEsquinaX, rotateY: false,
          btnPos: new THREE.Vector3(pos.x - visMZ, pos.y, pos.z - visMX - sepZ) },
      ];
    }

    // 4. PERSISTENCIA: Marcamos como ocupados los slots guardados en el userData del cubo
    const occupiedSlots: string[] = selectedCube.userData['ocupados'] || [];

    buttonConfigs.forEach(config => {
      if (occupiedSlots.includes(config.label)) {
        config.obj = "ocupado";
      }
    });

    // 5. Proyección de coordenadas 3D a pantalla 2D
    const renderer = this.sceneService.getRenderer();
    const camera   = this.sceneService.getCamera();
    const width    = renderer.domElement.clientWidth;
    const height   = renderer.domElement.clientHeight;

    // 6. Filtrado y mapeo final
    this.activeButtons = buttonConfigs
      .filter(config => config.obj === "none") // Solo mostramos los que no están ocupados
      .map((config) => {
        const vector = config.btnPos.clone();
        vector.project(camera);

        return {
          label: config.label,
          obj: config.obj,
          screenX: (vector.x * 0.5 + 0.5) * width,
          screenY: (vector.y * -0.5 + 0.5) * height,
          offsetX: config.offsetX,
          offsetZ: config.offsetZ,
          rotateY: config.rotateY,
          visible: vector.z < 1, // Solo visible si está frente a la cámara
        };
      });

    // Notificar a Angular del cambio para renderizar los botones
    this.cdr.detectChanges();
  }

  /**
   * Obtiene los botones activos
   */
  getActiveButtons(): ButtonConfig[] {
    return this.activeButtons;
  }

  /**
   * Limpia los botones
   */
  clearButtons(): void {
    this.activeButtons = [];
    this.cdr.detectChanges();
  }
}
