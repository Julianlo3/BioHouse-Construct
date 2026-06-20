import { Injectable, ChangeDetectorRef } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import * as THREE from 'three';
import { SceneService } from './scene';

/** Gestiona la seleccion de objetos 3D mediante Raycaster.
 *  Proporciona:
 *  - Deteccion de clics y hover en la escena Three.js
 *  - Highlighting del bloque seleccionado (color rojo)
 *  - Restauracion del color original al deseleccionar (blanco)
 *  - Metodos para encontrar grupos raiz y tipos de materiales
 *  - Raycasting para decoraciones y elementos especiales */
@Injectable({
  providedIn: 'root',
})
export class SelectionService {
  private raycaster!: THREE.Raycaster;
  private mouse!: THREE.Vector2;
  private selectedCube: THREE.Object3D | null = null;
  private cdr!: ChangeDetectorRef;
  public selectedCube$ = new BehaviorSubject<THREE.Object3D | null>(null);

  constructor(private sceneService: SceneService) {
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
  }

  /**
   * Inicializa el servicio de selección
   */
  initialize(
    cdr: ChangeDetectorRef,
    onMouseMove: (event: MouseEvent) => void,
    onClickHandler: (intersects: THREE.Intersection<THREE.Object3D>[]) => void
  ): void {
    this.cdr = cdr;
    const renderer = this.sceneService.getRenderer();
    const camera = this.sceneService.getCamera();

    // Actualizar posición del mouse
    renderer.domElement.addEventListener('mousemove', (event: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      onMouseMove(event);
    });

    // Configuración del Raycaster para detectar clics en el entorno 3D.
    // Las coordenadas del mouse en pantalla (2D) se mapean al espacio normalizado de WebGL (-1 a +1)
    // para que el rayo proyectado desde la cámara detecte correctamente las intersecciones con los objetos.
    renderer.domElement.addEventListener('click', (event: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = ((event.clientY - rect.top) / rect.height) * -2 + 1;

      this.raycaster.setFromCamera(this.mouse, camera);
      const intersects = this.raycaster.intersectObjects(
        this.getInteractiveObjects(),
        true
      );

      onClickHandler(intersects);
    });
  }

  /**
   * Selecciona un cubo en la interfaz visual
   */
  selectCube(grupo: THREE.Object3D): void {
    // Si existe un bloque previamente seleccionado, se restablece su material al color blanco original
    // iterando a través de sus mallas internas.
    if (this.selectedCube) {
      this.selectedCube.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          (obj.material as THREE.MeshStandardMaterial).color.set(0xffffff);
        }
      });
    }

    this.selectedCube = grupo;
    this.selectedCube$.next(this.selectedCube);

    // Se aplica el resaltado visual al nuevo bloque seleccionado clonando su material
    // y estableciendo el color en rojo.
    grupo.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        // @ts-ignore
        console.log("coorndedas de cubo seleccionado X:" + (this.selectedCube.position.x as number) + " Z:" + (this.selectedCube.position.z as number) );
        const mat = (obj.material as THREE.MeshStandardMaterial).clone();
        mat.color.set(0xff0000);
        obj.material = mat;
        obj.userData['hasUniqueMaterial'] = true;
      }
    });

    this.cdr.detectChanges();
  }

  /**
   * Deselecciona el cubo actual
   */
  deselectCube(): void {
    if (this.selectedCube) {
      this.selectedCube.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          (obj.material as THREE.MeshStandardMaterial).color.set(0xffffff);
        }
      });
      this.selectedCube = null;
      this.selectedCube$.next(null);
      this.cdr.detectChanges();
    }
  }

  /**
   * Obtiene el cubo seleccionado
   */
  getSelectedCube(): THREE.Object3D | null {
    return this.selectedCube;
  }

  /**
   * Obtiene el grupo raíz (ancestor con name 'muro') de un objeto
   */
  getRootGroup(objeto: THREE.Object3D): THREE.Object3D {
    let current = objeto;
    while (current.parent && current.name !== 'muro') {
      current = current.parent;
    }
    return current;
  }

  /**
   * Encuentra una intersección específica por typo de material
   */
  findIntersectionByTypeMaterial(
  intersects: THREE.Intersection<THREE.Object3D>[],
  ...types: string[]
): THREE.Intersection<THREE.Object3D> | undefined {
  return intersects.find((i) => {
    let obj: THREE.Object3D | null = i.object;
    while (obj) {
      if (types.includes(obj.userData['typeMaterial'] ?? '')) return true;
      obj = obj.parent;
    }
    return false;
  });
}
/**
 * Encuentra el grupo raíz de un tipo de material específico
 */
getRootByTypeMaterial(
  obj: THREE.Object3D,
  ...types: string[]
): THREE.Object3D {
  let current: THREE.Object3D = obj;
  while (current.parent) {
    if (types.includes(current.userData['typeMaterial'] ?? '')) return current;
    current = current.parent;
  }
  return obj;
}

  /**
   * Encuentra una intersección específica por userData
   */
  findIntersectionByUserData(
    intersects: THREE.Intersection<THREE.Object3D>[],
    key: string,
    value: unknown
  ): THREE.Intersection<THREE.Object3D> | undefined {
    return intersects.find((obj) => obj.object.userData[key] === value);
  }

  /**
   * Detectar decoraciones
   */
  findDecorationIntersection(
  intersects: THREE.Intersection<THREE.Object3D>[]
): THREE.Intersection<THREE.Object3D> | undefined {
  return intersects.find((i) => {
    let obj: THREE.Object3D | null = i.object;
    while (obj) {
      if (
        obj.userData['typeMaterial'] === 'door' ||
        obj.userData['typeMaterial'] === 'window'
      ) {
        return true;
      }
      obj = obj.parent;
    }
    return false;
  });
}

/**
 * Encontrar hrupo raiz de una decoración
 */
getDecorationRoot(obj: THREE.Object3D): THREE.Object3D {
  let current: THREE.Object3D = obj;
  // Primero buscamos hacia arriba el nodo con typeMaterial
  while (current.parent) {
    if (
      current.userData['typeMaterial'] === 'door' ||
      current.userData['typeMaterial'] === 'window'
    ) {
      return current;
    }
    current = current.parent;
  }
  // Fallback: devolver el objeto original
  return obj;
}

  /**
   * Obtiene la posición del mouse normalizada
   */
  getMousePosition(): THREE.Vector2 {
    return this.mouse.clone();
  }

  /**
   * Realiza un raycasting desde la cámara
   */
  raycast(
    camera: THREE.PerspectiveCamera,
    scene: THREE.Scene
  ): THREE.Intersection<THREE.Object3D>[] {
    this.raycaster.setFromCamera(this.mouse, camera);
    return this.raycaster.intersectObjects(
      scene.children.filter((obj) => this.isInteractiveObject(obj)),
      true
    );
  }

  getIntersectionsFromPointer(
    event: MouseEvent,
    camera: THREE.PerspectiveCamera,
    domElement: HTMLElement
  ): THREE.Intersection<THREE.Object3D>[] {
    const rect = domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouse, camera);
    return this.raycaster.intersectObjects(this.getInteractiveObjects(), true);
  }

  private getInteractiveObjects(): THREE.Object3D[] {
    return this.sceneService.getScene().children.filter((obj) =>
      this.isInteractiveObject(obj)
    );
  }

  private isInteractiveObject(obj: THREE.Object3D): boolean {
    return obj.userData['isModelElement'] === true ||
      obj.name === 'muro' ||
      obj.name === 'columna';
  }
}
