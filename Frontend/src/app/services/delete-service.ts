import { Injectable } from '@angular/core';
import { Subject, BehaviorSubject } from 'rxjs';
import * as THREE from 'three';
import { SelectionService } from './selection';
import { SceneService } from './scene';
import { BlockBuilderService } from './block-builder';

interface DeletedDecorationInfo {
  position: THREE.Vector3;
  typeMaterial: string;
  height: number;
}

/** Gestiona el modo de eliminacion multiple de elementos 3D.
 *  Permite seleccionar varios elementos (bloques, columnas, decoraciones)
 *  con highlight rojo, confirmar con tecla D, y ejecuta la eliminacion.
 *  Al eliminar decoraciones, restaura automaticamente los bloques
 *  que fueron reemplazados por la puerta/ventana. */
@Injectable({
  providedIn: 'root'
})
export class DeleteService {
  private isRemoveModeActive = new BehaviorSubject<boolean>(false);
  isRemoveModeActive$ = this.isRemoveModeActive.asObservable();

  private selectedElementForDelete = new Subject<THREE.Object3D>();
  selectedElementForDelete$ = this.selectedElementForDelete.asObservable();

 private showDeleteModal = new Subject<void>();
  showDeleteModal$ = this.showDeleteModal.asObservable();

  private deletedElement = new Subject<THREE.Object3D>();
  deletedElement$ = this.deletedElement.asObservable();

  private currentSelectedElement: THREE.Object3D | null = null;

  private pendingDeleteElements: THREE.Object3D[] = [];

  constructor(
    private selectionService: SelectionService,
    private sceneService: SceneService,
    private blockBuilder: BlockBuilderService
  ) {}

  /**
   * Inicia el modo de eliminación usando el servicio de selección
   * Permite seleccionar cualquier elemento de la escena para eliminarlo
   */
  startRemove(): void {
    this.isRemoveModeActive.next(true);
  }

  /**
   * Cancela el modo de eliminación
   */
  cancelRemove(): void {
    this.clearPendingSelection();
    this.isRemoveModeActive.next(false);
    this.currentSelectedElement = null;
  }

  /**
   * Verifica si el modo de eliminación está activo
   */
  isRemoveActive(): boolean {
    return this.isRemoveModeActive.value;
  }

// Multi seleccion: Permite seleccionar múltiples elementos para eliminación

  toggleElementSelection(element: THREE.Object3D): void {
    const index = this.pendingDeleteElements.indexOf(element);
    if (index >= 0) {
      // Ya estaba seleccionado → deseleccionar
      this.removeHighlight(element);
      this.pendingDeleteElements.splice(index, 1);
    } else {
      // No estaba → agregar y resaltar
      this.applyHighlight(element);
      this.pendingDeleteElements.push(element);
    }
  }

    isElementSelected(element: THREE.Object3D): boolean {
    return this.pendingDeleteElements.includes(element);
  }
  // Permite obtener la cantidad de elementos actualmente seleccionados para eliminación
    getPendingDeleteCount(): number {
    return this.pendingDeleteElements.length;
  }
  // Limpia la selección pendiente, removiendo los highlights y vaciando la lista
    clearPendingSelection(): void {
    this.pendingDeleteElements.forEach(el => this.removeHighlight(el));
    this.pendingDeleteElements = [];
  }
  // Solicita confirmación para eliminar los elementos seleccionados, mostrando un modal
    requestDeleteConfirmation(): void {
    if (this.pendingDeleteElements.length > 0) {
      this.showDeleteModal.next();
    }
  }
  // Elimina todos los elementos que están pendientes de eliminación, llamando a deleteElement para cada uno
    deleteAllPending(): void {
    [...this.pendingDeleteElements].forEach(el => this.deleteElement(el));
    this.pendingDeleteElements = [];
  }

  /**
   * Obtiene el elemento actualmente seleccionado para eliminación
   */
  getSelectedElement(): THREE.Object3D | null {
    return this.currentSelectedElement;
  }

  /**
   * Notifica que un elemento fue seleccionado para eliminación
   * Determina el tipo y llama a la función de eliminación apropiada
   */
  notifyElementSelected(element: THREE.Object3D): void {
    this.currentSelectedElement = element;
    this.selectedElementForDelete.next(element);
  }

  /**
   * Elimina un elemento de la escena
   * Primero determina el tipo y llama al método correspondiente
   */
  deleteElement(element: THREE.Object3D): void {
    const typeMaterial = element.userData['typeMaterial'];

    // Si es una decoración (puerta o ventana), usar deleteDecoration
    if (typeMaterial === 'door' || typeMaterial === 'window') {
      this.deleteDecoration(element);
    } else {
      // Para otros elementos, eliminación simple
      this.deleteSimpleElement(element);
    }
  }

  /**
   * Elimina una decoración (puerta o ventana)
   * Guarda la posición, restaura los bloques que fueron reemplazados
   */
  private deleteDecoration(decoration: THREE.Object3D): void {
    // Guardar información de la decoración antes de eliminar
    const posX = decoration.position.x;
    const posY = decoration.position.y;
    const posZ = decoration.position.z;
    const typeMaterial = decoration.userData['typeMaterial'];
    const height = typeMaterial === 'door' ? 6 : 3; // DOOR_DIMENSIONS.height = 6, WINDOW_DIMENSIONS.height = 3

    console.log(`Decoración (${typeMaterial}) eliminada en posición: X=${posX}, Y=${posY}, Z=${posZ}`);

    // Eliminar la decoración de la escena
    this.sceneService.remove(decoration);

    // Restaurar bloques que fueron reemplazados
    if (decoration.userData['replacedBlocks'] && Array.isArray(decoration.userData['replacedBlocks'])) {
      console.log(`Restaurando ${decoration.userData['replacedBlocks'].length} bloques guardados`);
      decoration.userData['replacedBlocks'].forEach((block: THREE.Object3D) => {
        this.sceneService.add(block);
        block.visible = true; // Asegurar que sean visibles
        this.blockBuilder.incrementBlockCount(); // Restaurar el contador
      });
    } else {
      // Si no hay bloques guardados, reconstruir la pared
      console.log(`No hay bloques guardados, reconstruyendo pared en la posición`);
      this.rebuildWallAfterDecorationRemoval(posX, posY, posZ, height);
    }

    // Limpiar selección
    this.currentSelectedElement = null;

    // Notificar que fue eliminado
    this.deletedElement.next(decoration);
  }

  /**
   * Elimina un elemento simple (no decoración)
   */
  private deleteSimpleElement(element: THREE.Object3D): void {
    const posX = element.position.x;
    const posY = element.position.y;
    const posZ = element.position.z;

    console.log(`Elemento eliminado en posición: X=${posX}, Y=${posY}, Z=${posZ}`);

    this.sceneService.remove(element);
    this.currentSelectedElement = null;
    this.deletedElement.next(element);
  }

  /**
   * Reconstruye los bloques de pared después de eliminar una decoración
   * Basado en la altura de la decoración y su posición
   */
  private rebuildWallAfterDecorationRemoval(posX: number, posY: number, posZ: number, decorationHeight: number): void {
    // Determinar cuántos bloques necesitan ser agregados basado en la altura
    const blocksToAdd = Math.ceil(decorationHeight / 1); // Cada bloque tiene altura aproximada de 1

    // Agregar bloques en la posición donde estaba la decoración
    for (let i = 0; i < blocksToAdd; i++) {
      const blockY = posY + i;
      // Crear un cubo de pared en la posición
      this.blockBuilder.buildCube(posX, blockY, 'full', 1, false);
    }

    console.log(`Se agregaron ${blocksToAdd} bloques para restaurar la pared`);
  }

  // ----------- Highlights

    // Aplica un highlight rojo a un elemento para indicar que está seleccionado para eliminación
    private applyHighlight(element: THREE.Object3D): void {
    element.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        const mat = (obj.material as THREE.MeshStandardMaterial).clone();
        mat.color.set(0xff0000); // Rojo para resaltar
        obj.material = mat;
      }
    });
  }

  // Remueve el highlight de un elemento, restaurando su color original
  private removeHighlight(element: THREE.Object3D): void {
    element.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        (obj.material as THREE.MeshStandardMaterial).color.set(0xffffff); // Blanco para restaurar
      }
    });
  }
}

