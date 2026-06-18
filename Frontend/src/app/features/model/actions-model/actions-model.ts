import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import * as THREE from 'three';
import { CubeSelectionService } from '../../../services/cube-selection.service';
import { DeleteService } from '../../../services/delete-service';
import { Subscription } from 'rxjs';
import { SceneService } from '../../../services/scene';
import { BlockBuilderService } from '../../../services/block-builder';
import { SelectionService } from '../../../services/selection';
import {
  FloorManagerService,
  FloorData,
} from '../../../services/floor-manager';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModelStateService } from '../../../services/ModelStateService';
import { AuthService } from '../../../core/services/auth.service';
import { ReportServiceService } from '../../../services/report-service.service';
import { PriceRequest } from '../DTO/PriceRequest';
import { OverlayService } from '../../../services/overlay';
import { TutorialService } from '../../../services/tutorial.service';

@Component({
  selector: 'app-actions-model',
  imports: [CommonModule, FormsModule],
  templateUrl: './actions-model.html',
  styleUrl: './actions-model.css',
})
/** Toolbar lateral del editor 3D. Gestiona todos los modos de operacion:
 *  - Colocacion de bloques (full/half)
 *  - Construccion de muros (16 niveles)
 *  - Decoracion (puertas/ventanas)
 *  - Eliminacion multiple
 *  - Gestion de pisos (niveles, opacidad, area)
 *  - Creacion de techos (dos aguas)
 *  - Guias visuales (ejes, grid)
 *  - Guardado y generacion de reportes
 *
 *  Solo un modo puede estar activo a la vez. Al activar un modo,
 *  se desactivan automaticamente los demas (deactivateBlockMode,
 *  deactivateDecorationMode, deactivateDeleteMode). */
export class ActionsModel implements OnInit, OnDestroy {
  /** Menu principal abierto/cerrado. */
  isMenuOpen = false;
  /** Modo colocacion de bloques activo. */
  isAddBrickActive = false;
  /** Submenu de seleccion de tamano de bloque abierto. */
  isBlockSubMenuOpen = false;
  /** Tamano de bloque actual: 'full' (3u) | 'half' (1.5u). */
  currentBlockSize: 'full' | 'half' = 'full';
  /** Indica si el modo construccion de muros esta activo (readonly). */
  isWallActive = false;
  /** Modo decoracion activo. */
  isDecorationsActive = false;
  /** Submenu de seleccion de tipo de decoracion abierto. */
  isDecorationSubMenuOpen = false;
  /** Modo eliminacion multiple activo. */
  isDeleteModeActive = false;
  /** Elemento actualmente seleccionado para eliminacion. */
  selectedElementForDelete: any = null;
  /** Modal de confirmacion de eliminacion visible. */
  isDeleteModalOpen = false;
  /** Opacidad global de los bloques (0.0 - 1.0). */
  opacity = 1.0;
  /** Guias visuales (ejes y grid) activas. */
  guiasActivas: boolean = false;
  /** Area calculada del piso activo en metros cuadrados. */
  floorArea: number = 0;
  /** Modal de confirmacion de nuevo piso visible. */
  isFloorModalOpen = false;
  /** Submenu del boton de piso: elige entre agregar piso o crear techo. */
  isFloorSubMenuOpen = false;
  /** Modal de confirmacion de construccion de muros visible. */
  isWallModalOpen = false;
  /** Modal de guardado visible. */
  isSaveModalOpen = false;
  /** Titulo para guardar el modelo. */
  saveTitle: string = '';
  /** Descripcion para guardar el modelo. */
  saveDescription: string = '';
  isReportModalOpen = false;
  reportData: any = null;
  isUnsavedModalOpen = false;
  isUpdatePriceModalOpen = false;
  isLoadingPrice = false;

  /** Lista de pisos con sus datos (nivel, opacidad, area, etc). */
  floors: FloorData[] = [];
  /** Nivel de piso activo actualmente. */
  activeFloorLevel: number = 1;
  /** Opacidad del piso activo (0.2 - 1.0). */
  floorOpacity: number = 1.0;
  /** Mapa de pisos que ya tienen muros construidos. */
  wallsBuilt: Map<number, boolean> = new Map([
    [1, false],
    [2, false],
    [3, false],
    [4, false],
    [5, false],
  ]);

  private subscription: Subscription = new Subscription();
  selectedBlockDimensions: { width: number; length: number } | null = null;

  constructor(
    private cdr: ChangeDetectorRef,
    private cubeSelectionService: CubeSelectionService,
    private deleteService: DeleteService,
    private sceneService: SceneService,
    private blockBuilderService: BlockBuilderService,
    private selectionService: SelectionService,
    private floorManagerService: FloorManagerService,
    private modelStateService: ModelStateService,
    private authService: AuthService,
    private reportService: ReportServiceService,
    private overlayService: OverlayService,
    private tutorial: TutorialService,
  ) {}

  ngAfterViewInit(): void {
    this.tutorial.startModelTour();
  }

  ngOnInit(): void {
    this.subscription.add(
      this.cubeSelectionService.raycasterActive$.subscribe((active) => {
        this.isAddBrickActive = active;
      }),
    );
    this.subscription.add(
      this.cubeSelectionService.decorationActive$.subscribe((active) => {
        this.isDecorationsActive = active;
      }),
    );
    this.subscription.add(
      this.cubeSelectionService.opacity$.subscribe((value) => {
        this.opacity = value;
      }),
    );
    this.subscription.add(
      this.cubeSelectionService.blockSize$.subscribe((size) => {
        this.currentBlockSize = size;
      }),
    );
    this.subscription.add(
      this.floorManagerService.floors$.subscribe((floors) => {
        this.floors = floors;
      }),
    );
    this.subscription.add(
      this.floorManagerService.activeFloor$.subscribe((level) => {
        this.activeFloorLevel = level;
        this.floorOpacity = this.floorManagerService.getFloorOpacity(level);
      }),
    );

    this.subscription.add(
      this.deleteService.isRemoveModeActive$.subscribe((active) => {
        this.isDeleteModeActive = active;
      }),
    );

    this.subscription.add(
      this.deleteService.showDeleteModal$.subscribe(() => {
        this.isDeleteModalOpen = true;
        this.cdr.detectChanges();
      }),
    );

    this.subscription.add(
      this.selectionService.selectedCube$.subscribe((selectedCube) => {
        this.selectedBlockDimensions = this.computeSelectedBlockDimensions(
          selectedCube,
        );
        this.cdr.detectChanges();
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  /** Abre/cierra el menu principal de la toolbar. */
  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  /** Abre/cierra el submenu de seleccion de tamano de bloque. */
  toggleBlockSubMenu() {
    this.isBlockSubMenuOpen = !this.isBlockSubMenuOpen;
  }

  /** Activa/desactiva el modo de colocacion de bloques.
   *  Si ya estaba activo con el mismo tamano, lo desactiva.
   *  Si no, desactiva otros modos y activa el raycaster.
   *  @param size - Tamano de bloque a colocar. */
  onAddBrick(size: 'full' | 'half') {
    const isCurrentlyActive = this.cubeSelectionService.isRaycasterActive();
    this.cubeSelectionService.setBlockSize(size);

    if (isCurrentlyActive && this.currentBlockSize === size) {
      this.cubeSelectionService.setRaycasterActive(false);
      document.body.classList.remove('mouse-red-cursor');
      this.isBlockSubMenuOpen = false;
    } else {
      this.deactivateDecorationMode();
      this.deactivateDeleteMode();

      if (!isCurrentlyActive) {
        this.cubeSelectionService.requestSelectCube();
      }
      document.body.classList.add('mouse-red-cursor');
      this.isBlockSubMenuOpen = false;
    }
  }

  /** Activa/desactiva la visualizacion de guias (ejes y grid) en la escena. */
  toggleGuias(): void {
    this.guiasActivas = !this.guiasActivas;
    this.sceneService.setGuidelinesVisibility(this.guiasActivas);
  }

  /** Total de bloques colocados en el modelo actual. */
  getNumBlocks(): number {
    return this.blockBuilderService.getBlockCount();
  }

  /** Longitud acumulada del segmento activo. */
  getSecuenceBlocks(): number {
    return this.blockBuilderService.getSecuenceBlocks();
  }

  /** Calcula las dimensiones del bloque seleccionado en metros. */
  private computeSelectedBlockDimensions(
    selectedCube: THREE.Object3D | null,
  ): { width: number; length: number } | null {
    if (!selectedCube) {
      return null;
    }

    const blockSize = selectedCube.userData['blockSize'];
    const blockType = selectedCube.userData['typeMaterial'];
    if (!blockSize || (blockType !== 'block-full' && blockType !== 'block-half')) {
      return null;
    }

    const unitMeters = 0.25;
    const lengthUnits = blockSize === 'half' ? 1.5 : 3.0;
    const widthUnits = 0.4;

    return {
      width: widthUnits * unitMeters,
      length: lengthUnits * unitMeters,
    };
  }

  /** Total de columnas colocadas en el modelo. */
  getColumnCount(): number {
    return this.blockBuilderService.getColumnCount();
  }

  /** Ancho total construido del proyecto en metros. */
  getProjectWidth(): number {
    const dims = this.sceneService.getBuiltProjectDimensions();
    return dims ? dims.width : 0;
  }

  /** Largo total construido del proyecto en metros. */
  getProjectLength(): number {
    const dims = this.sceneService.getBuiltProjectDimensions();
    return dims ? dims.length : 0;
  }

  // ─── Validaciones del Pipeline ───────────────────────────────────────────

  /** Verifica si los muros del piso activo ya han sido elevados. */
  areWallsRaised(): boolean {
    if (!this.sceneService.getScene()) return false;
    const activeLevel = this.activeFloorLevel;
    const walls = this.sceneService.getWalls(activeLevel);
    const baseY = (activeLevel - 1) * this.floorManagerService.getFloorHeight();
    return walls.some((w) => w.position.y > baseY + 0.1);
  }

  /** Verifica si hay al menos 3 bloques base en el piso activo. */
  hasMinimumBricks(): boolean {
    if (!this.sceneService.getScene()) return false;
    const activeLevel = this.activeFloorLevel;
    const walls = this.sceneService.getWalls(activeLevel);
    return walls.length >= 3;
  }

  /** Inicia el proceso de construccion de muros. */
  buildWall() {
    this.deactivateBlockMode();
    this.deactivateDecorationMode();
    this.deactivateDeleteMode();

    if (this.areWallsRaised()) {
      window.alert('Los muros de este piso ya han sido alzados.');
      return;
    }

    if (!this.hasMinimumBricks()) {
      window.alert(
        'Debes colocar al menos 3 ladrillos para poder alzar los muros del piso actual.',
      );
      return;
    }

    this.isWallModalOpen = true;
  }

  /** Confirma la construccion de muros: dispara el evento y calcula el area. */
  confirmBuildWall() {
    this.cubeSelectionService.requestConstruirMuro();
    this.buildFloor();
    this.wallsBuilt.set(this.activeFloorLevel, true);
    this.isWallModalOpen = false;
  }

  /** Calcula el area del piso activo usando el algoritmo wall-follower. */
  buildFloor() {
    this.floorArea = this.blockBuilderService.buildGroundFloor();
    this.floorManagerService.setFloorArea(
      this.activeFloorLevel,
      this.floorArea,
    );
  }

  // ─── Gestion de pisos y techos ───────────────────────────────────────────

  /**
   * Abre el submenu de opciones de piso/techo en lugar del modal directo.
   * Valida que los muros del piso actual estén elevados antes de mostrarlo.
   */
  openAddFloorModal() {
    this.deactivateBlockMode();
    this.deactivateDecorationMode();
    this.deactivateDeleteMode();

    if (!this.areWallsRaised()) {
      window.alert(
        'Debes alzar los muros del piso actual antes de agregar un nuevo piso o techo.',
      );
      return;
    }

    this.isFloorSubMenuOpen = !this.isFloorSubMenuOpen;
  }

  /**
   * Llamado desde el submenu: solicita agregar un piso normal.
   * Muestra el modal de confirmacion estandar.
   */
  onAddFloor(): void {
    this.isFloorSubMenuOpen = false;

    if (!this.canAddFloor()) {
      window.alert(
        'No se pueden agregar más pisos o debes estar en el último piso.',
      );
      return;
    }

    this.isFloorModalOpen = true;
  }

  /**
   * Llamado desde el submenu: solicita crear un techo a dos aguas
   * sobre el piso activo actual.
   */
  onAddDosAguas(): void {
    this.isFloorSubMenuOpen = false;
    this.cubeSelectionService.requestAddFloor('dos-aguas');
  }

  /** Confirma la adicion de un nuevo piso. */
  confirmAddFloor() {
    this.addFloor();
    this.isFloorModalOpen = false;
  }

  /** Verifica si se puede agregar un nuevo piso (max 5 y estar en el ultimo). */
  canAddFloor(): boolean {
    return (
      this.floors.length < 5 && this.activeFloorLevel === this.floors.length
    );
  }

  /** Solicita agregar un nuevo piso a traves del event bus. */
  addFloor(): void {
    this.cubeSelectionService.requestAddFloor('floor');
  }

  /** Cambia al piso indicado y actualiza la UI. */
  selectFloor(level: number): void {
    this.floorManagerService.setActiveFloor(level);
    this.cubeSelectionService.setFloorLevel(level);
    this.floorOpacity = this.floorManagerService.getFloorOpacity(level);
  }

  /** Cambia la opacidad del piso activo desde el slider. */
  onFloorOpacityChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = parseFloat(input.value);
    this.floorOpacity = value;
    this.floorManagerService.setFloorOpacity(this.activeFloorLevel, value);
  }

  /** Abre/cierra el submenu de seleccion de decoracion. */
  toggleDecorationSubMenu() {
    if (!this.areWallsRaised()) {
      window.alert(
        'Debes alzar los muros del piso actual antes de agregar puertas o ventanas.',
      );
      return;
    }
    this.isDecorationSubMenuOpen = !this.isDecorationSubMenuOpen;
  }

  /** Verifica si un piso especifico tiene muros construidos. */
  areWallsBuilt(level: number): boolean {
    return this.wallsBuilt.get(level) ?? false;
  }

  // ─── Decoraciones ────────────────────────────────────────────────────────

  onAddDecoration(decorationType: string) {
    if (!this.areWallsRaised()) {
      window.alert(
        'Debes alzar los muros del piso actual antes de agregar puertas o ventanas.',
      );
      return;
    }

    const isCurrentlyActive = this.cubeSelectionService.isDecorationActive();

    if (isCurrentlyActive) {
      this.cubeSelectionService.setDecorationActive(false);
      document.body.classList.remove('mouse-red-cursor');
      this.isDecorationSubMenuOpen = false;
    } else {
      this.deactivateBlockMode();
      this.deactivateDeleteMode();

      if (!this.cubeSelectionService.isRaycasterActive()) {
        this.cubeSelectionService.setRaycasterActive(true);
      }
      this.cubeSelectionService.requestAddDecoration(decorationType);
      document.body.classList.add('mouse-red-cursor');
      this.isDecorationSubMenuOpen = false;
    }
  }

  onDeleteMode(): void {
    if (this.isDeleteModeActive) {
      this.deleteService.cancelRemove();
      this.cubeSelectionService.setRaycasterActive(false);
      this.isDeleteModeActive = false;
      document.body.classList.remove('mouse-red-cursor');
    } else {
      this.deactivateBlockMode();
      this.deactivateDecorationMode();

      this.deleteService.startRemove();
      this.cubeSelectionService.setRaycasterActive(true);
      this.isDeleteModeActive = true;
      document.body.classList.add('mouse-red-cursor');
    }
  }

  confirmDelete(): void {
    this.deleteService.deleteAllPending();
    this.isDeleteModalOpen = false;
    this.isDeleteModeActive = false;
    this.cubeSelectionService.setRaycasterActive(false);
    this.deleteService.cancelRemove();
    document.body.classList.remove('mouse-red-cursor');
    this.cdr.detectChanges();
  }

  cancelDelete(): void {
    this.selectedElementForDelete = null;
    this.deleteService.clearPendingSelection();
    this.isDeleteModalOpen = false;
    this.isDeleteModeActive = false;
    this.cubeSelectionService.setRaycasterActive(false);
    this.deleteService.cancelRemove();
    document.body.classList.remove('mouse-red-cursor');
    this.cdr.detectChanges();
  }

  onOpacityChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const value = parseFloat(input.value);
    this.opacity = value;
    this.cubeSelectionService.setOpacity(value);
  }

  // ─── Area ────────────────────────────────────────────────────────────────

  getActiveFloorArea(): number {
    const floor = this.floors.find((f) => f.level === this.activeFloorLevel);
    return floor ? floor.area : 0;
  }

  getTotalArea(): number {
    return this.floors.reduce((sum, floor) => sum + (floor.area || 0), 0);
  }

  calculateArea(): void {
    this.floorArea = this.blockBuilderService.buildGroundFloor();
    this.floorManagerService.setFloorArea(
      this.activeFloorLevel,
      this.floorArea,
    );
  }

  getMessage(): string {
    if (this.isDeleteModeActive) {
      const count = this.deleteService.getPendingDeleteCount();
      const selMsg =
        count > 0
          ? `${count} elemento${count > 1 ? 's' : ''} seleccionado${count > 1 ? 's' : ''} — presiona D para eliminar.`
          : 'Haz clic en los elementos a eliminar.';
      return `Modo eliminación: ${selMsg} Clic de nuevo sobre un elemento para deseleccionarlo.`;
    }
    if (this.isDecorationsActive) {
      return 'Haz doble clic para seleccionar la posición del elemento. Utiliza la tecla Q para rotar y W (adelante), A (izquierda), S (atrás), D (derecha) para posicionar el elemento. ESC para cancelar.';
    }
    if (this.isAddBrickActive) {
      return 'Haz doble clic para seleccionar un ladrillo y utilizar los botones de acción. Haz clic derecho para eliminar un ladrillo.';
    }
    return '';
  }

  toggleCamera() {
    this.deactivateRaycaster();
  }

  private deactivateRaycaster() {
    this.cubeSelectionService.setRaycasterActive(false);
    document.body.classList.remove('mouse-red-cursor');
  }

  private deactivateBlockMode(): void {
    if (this.isAddBrickActive) {
      this.cubeSelectionService.setRaycasterActive(false);
      this.selectionService.deselectCube();
      this.overlayService.clearButtons();
      document.body.classList.remove('mouse-red-cursor');
      this.isBlockSubMenuOpen = false;
    }
  }

  private deactivateDecorationMode(): void {
    if (this.isDecorationsActive) {
      this.cubeSelectionService.setDecorationActive(false);
      this.selectionService.deselectCube();
      this.overlayService.clearButtons();
      document.body.classList.remove('mouse-red-cursor');
      this.isDecorationSubMenuOpen = false;
    }
  }

  private deactivateDeleteMode(): void {
    if (this.isDeleteModeActive) {
      this.deleteService.cancelRemove();
      this.cubeSelectionService.setRaycasterActive(false);
      this.selectionService.deselectCube();
      this.overlayService.clearButtons();
      document.body.classList.remove('mouse-red-cursor');
      this.isDeleteModeActive = false;
    }
  }

  // ─── Guardado ────────────────────────────────────────────────────────────

  saveModel() {
    this.deactivateBlockMode();
    this.deactivateDecorationMode();
    this.deactivateDeleteMode();
    const model = this.modelStateService.getCurrentModel();
    this.saveTitle = model.title || '';
    this.saveDescription = model.description || '';
    this.isSaveModalOpen = true;
  }

  confirmSaveModel() {
    if (!this.saveTitle.trim()) {
      window.alert('Por favor ingresa un título para el modelo');
      return;
    }

    const user = this.authService.getUser();
    const ownerRequest = user
      ? { id: user.id, username: user.nombre || user.email, email: user.email }
      : { id: 1, username: 'admin', email: 'admin@biohouse.co' };

    this.modelStateService.updateBasicInfo(
      this.saveTitle,
      this.saveDescription,
      ownerRequest,
    );
    this.cubeSelectionService.requestSaveModel();
    this.isSaveModalOpen = false;
  }

  cancelSaveModel() {
    this.isSaveModalOpen = false;
  }

  generateReport() {
    const modelId = this.modelStateService.getCurrentModel().id;

    if (modelId === 0) {
      this.isUnsavedModalOpen = true;
      this.cdr.detectChanges();
      return;
    }

    const existingPriceId = this.modelStateService.getLastPriceId();
    const isUpdatingPrice = existingPriceId > 0;

    if (isUpdatingPrice) {
      this.isUpdatePriceModalOpen = true;
      this.cdr.detectChanges();
      return;
    }

    this.proceedWithPriceGeneration();
  }

  private proceedWithPriceGeneration() {
    this.isLoadingPrice = true;
    this.cdr.detectChanges();

    this.deactivateBlockMode();
    this.deactivateDecorationMode();
    this.deactivateDeleteMode();

    const floors = this.floorManagerService.getFloors();
    const areas: number[] = floors.map(f => f.area);

    const user = this.authService.getUser();
    const clientId = user ? user.id : 1;
    const modelId = this.modelStateService.getCurrentModel().id;

    const report: PriceRequest = {
      idClient: clientId,
      idPModel: modelId,
      areas,
    };

    const existingPriceId = this.modelStateService.getLastPriceId();
    const isUpdating = existingPriceId > 0;

    const priceObservable = isUpdating
      ? this.reportService.updateReport(existingPriceId, report)
      : this.reportService.generateReport(report);

    priceObservable?.subscribe({
      next: (response) => {
        const priceId = response.idPrice;
        if (priceId) {
          this.modelStateService.setLastPriceId(priceId);
        }
        this.reportData = response;
        this.isReportModalOpen = true;
        this.isLoadingPrice = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al generar/actualizar cotización', error);
        this.isLoadingPrice = false;
        this.cdr.detectChanges();
        window.alert('Hubo un error al generar la cotización.');
      },
    });
  }

  closeUnsavedModal() {
    this.isUnsavedModalOpen = false;
    this.cdr.detectChanges();
  }

  closeUpdatePriceModal() {
    this.isUpdatePriceModalOpen = false;
    this.cdr.detectChanges();
  }

  confirmUpdatePrice() {
    this.isUpdatePriceModalOpen = false;
    this.proceedWithPriceGeneration();
  }

  closeReportModal() {
    this.isReportModalOpen = false;
    this.reportData = null;
  }
}