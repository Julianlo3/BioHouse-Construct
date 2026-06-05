import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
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
import { AfterViewInit } from '@angular/core';

@Component({
  selector: 'app-actions-model',
  imports: [CommonModule, FormsModule],
  templateUrl: './actions-model.html',
  styleUrl: './actions-model.css',
})
export class ActionsModel implements OnInit, OnDestroy, AfterViewInit {
  isMenuOpen = false;
  isAddBrickActive = false;
  isBlockSubMenuOpen = false;
  currentBlockSize: 'full' | 'half' = 'full';
  isWallActive = false;
  isDecorationsActive = false;
  isDecorationSubMenuOpen = false;
  isDeleteModeActive = false;
  selectedElementForDelete: any = null;
  isDeleteModalOpen = false;
  opacity = 1.0;
  guiasActivas: boolean = false;
  floorArea: number = 0;
  isFloorModalOpen = false;
  isWallModalOpen = false;
  isSaveModalOpen = false;
  saveTitle: string = '';
  saveDescription: string = '';
  isReportModalOpen = false;
  reportData: any = null;
  isUnsavedModalOpen = false;
  isUpdatePriceModalOpen = false;
  isLoadingPrice = false;

  // ─── Estado de pisos ─────────────────────────────────────────────────────
  floors: FloorData[] = [];
  activeFloorLevel: number = 1;
  floorOpacity: number = 1.0;
  wallsBuilt: Map<number, boolean> = new Map([
    [1, false],
    [2, false],
    [3, false],
    [4, false],
    [5, false],
  ]);

  private subscription: Subscription = new Subscription();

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
    private tutorial: TutorialService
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
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  toggleBlockSubMenu() {
    this.isBlockSubMenuOpen = !this.isBlockSubMenuOpen;
  }

  onAddBrick(size: 'full' | 'half') {
    const isCurrentlyActive = this.cubeSelectionService.isRaycasterActive();
    this.cubeSelectionService.setBlockSize(size);

    if (isCurrentlyActive && this.currentBlockSize === size) {
      this.cubeSelectionService.setRaycasterActive(false);
      document.body.classList.remove('mouse-red-cursor');
      this.isBlockSubMenuOpen = false;
    } else {
      // Deactivate other modes before activating brick mode
      this.deactivateDecorationMode();
      this.deactivateDeleteMode();

      if (!isCurrentlyActive) {
        this.cubeSelectionService.requestSelectCube();
      }
      document.body.classList.add('mouse-red-cursor');
      this.isBlockSubMenuOpen = false;
    }
  }

  toggleGuias(): void {
    this.guiasActivas = !this.guiasActivas;
    this.sceneService.setGuidelinesVisibility(this.guiasActivas);
  }

  getNumBlocks(): number {
    return this.blockBuilderService.getBlockCount();
  }

  getSecuenceBlocks(): number {
    return this.blockBuilderService.getSecuenceBlocks();
  }

  getColumnCount(): number {
    return this.blockBuilderService.getColumnCount();
  }

  // ─── Validaciones del Pipeline ───────────────────────────────────────────

  areWallsRaised(): boolean {
    if (!this.sceneService.getScene()) return false;
    const activeLevel = this.activeFloorLevel;
    const walls = this.sceneService.getWalls(activeLevel);
    const baseY = (activeLevel - 1) * this.floorManagerService.getFloorHeight();
    return walls.some(w => w.position.y > baseY + 0.1);
  }

  hasMinimumBricks(): boolean {
    if (!this.sceneService.getScene()) return false;
    const activeLevel = this.activeFloorLevel;
    const walls = this.sceneService.getWalls(activeLevel);
    return walls.length >= 3;
  }

  buildWall() {
    this.deactivateBlockMode();
    this.deactivateDecorationMode();
    this.deactivateDeleteMode();

    if (this.areWallsRaised()) {
      window.alert("Los muros de este piso ya han sido alzados.");
      return;
    }

    if (!this.hasMinimumBricks()) {
      window.alert("Debes colocar al menos 3 ladrillos para poder alzar los muros del piso actual.");
      return;
    }

    this.isWallModalOpen = true;
  }

  confirmBuildWall() {
    this.cubeSelectionService.requestConstruirMuro();
    this.buildFloor();
    this.wallsBuilt.set(this.activeFloorLevel, true);
    this.isWallModalOpen = false;
  }

  buildFloor() {
    this.floorArea = this.blockBuilderService.buildGroundFloor();
    this.floorManagerService.setFloorArea(
      this.activeFloorLevel,
      this.floorArea,
    );
  }

  openAddFloorModal() {
    this.deactivateBlockMode();
    this.deactivateDecorationMode();
    this.deactivateDeleteMode();

    if (!this.areWallsRaised()) {
      window.alert("Debes alzar los muros del piso actual antes de agregar un nuevo piso.");
      return;
    }

    if (this.canAddFloor()) {
      this.isFloorModalOpen = true;
    } else {
      window.alert(
        'No se pueden agregar más pisos o debe estar en el último piso.',
      );
    }
  }

  confirmAddFloor() {
    this.addFloor();
    this.isFloorModalOpen = false;
  }

  // ─── Gestión de pisos ────────────────────────────────────────────────────

  canAddFloor(): boolean {
    return (
      this.floors.length < 5 && this.activeFloorLevel === this.floors.length
    );
  }

  addFloor(): void {
    this.cubeSelectionService.requestAddFloor();
  }

  selectFloor(level: number): void {
    this.floorManagerService.setActiveFloor(level);
    this.cubeSelectionService.setFloorLevel(level);
    this.floorOpacity = this.floorManagerService.getFloorOpacity(level);
  }

  onFloorOpacityChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = parseFloat(input.value);
    this.floorOpacity = value;
    this.floorManagerService.setFloorOpacity(this.activeFloorLevel, value);
  }

  toggleDecorationSubMenu() {
    if (!this.areWallsRaised()) {
      window.alert("Debes alzar los muros del piso actual antes de agregar puertas o ventanas.");
      return;
    }
    this.isDecorationSubMenuOpen = !this.isDecorationSubMenuOpen;
  }

  areWallsBuilt(level: number): boolean {
    return this.wallsBuilt.get(level) ?? false;
  }

  // ─── Decoraciones ────────────────────────────────────────────────────────

  onAddDecoration(decorationType: string) {
    if (!this.areWallsRaised()) {
      window.alert("Debes alzar los muros del piso actual antes de agregar puertas o ventanas.");
      return;
    }

    const isCurrentlyActive = this.cubeSelectionService.isDecorationActive();

    if (isCurrentlyActive) {
      this.cubeSelectionService.setDecorationActive(false);
      document.body.classList.remove('mouse-red-cursor');
      this.isDecorationSubMenuOpen = false;
    } else {
      // Deactivate other modes before activating decoration mode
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

  /**
   * Inicia o cancela el modo de eliminación
   */
  onDeleteMode(): void {
    if (this.isDeleteModeActive) {
      // Cancelar modo de eliminación
      this.deleteService.cancelRemove();
      this.cubeSelectionService.setRaycasterActive(false);
      this.isDeleteModeActive = false;
      document.body.classList.remove('mouse-red-cursor');
    } else {
      // Deactivate other modes before activating delete mode
      this.deactivateBlockMode();
      this.deactivateDecorationMode();

      // Activar modo de eliminación
      this.deleteService.startRemove();
      this.cubeSelectionService.setRaycasterActive(true);
      this.isDeleteModeActive = true;
      document.body.classList.add('mouse-red-cursor');
    }
  }

  /**
   * Confirma la eliminación del elemento seleccionado
   */
  confirmDelete(): void {
    this.deleteService.deleteAllPending();
    this.isDeleteModalOpen = false;
    this.isDeleteModeActive = false;
    this.cubeSelectionService.setRaycasterActive(false);
    this.deleteService.cancelRemove();
    document.body.classList.remove('mouse-red-cursor');
    this.cdr.detectChanges();
  }

  /**
   * Cancela la eliminación sin eliminar el elemento
   */
  cancelDelete(): void {
    this.selectedElementForDelete = null;
    this.deleteService.clearPendingSelection();
    this.isDeleteModalOpen = false;
    this.isDeleteModeActive = false;

    // Desactivar raycaster y modo de eliminación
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

  // ─── Área ────────────────────────────────────────────────────────────────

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
      return 'Haz doble clic para seleccionar la posición del elemento. Utiliza la tecla Q para rotar, C para confirmar la posicón y colocar la puerta. ESC para cancelar.';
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

  // Desactivar funciones para asegurar que solo un modo esté activo a la vez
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
    // ─── Validar si el modelo está guardado ──────────────────────────────────
    const modelId = this.modelStateService.getCurrentModel().id;
    
    console.warn('🔴 DEBUG generateReport() - modelId:', modelId);
    console.warn('🔴 DEBUG generateReport() - Full model:', this.modelStateService.getCurrentModel());
    
    if (modelId === 0) {
      console.warn('❌ VALIDACIÓN: Modelo NO guardado (id=0), mostrando modal...');
      // Mostrar modal de advertencia
      this.isUnsavedModalOpen = true;
      this.cdr.detectChanges();
      console.warn('Modal isUnsavedModalOpen ahora es:', this.isUnsavedModalOpen);
      return;
    }

    // ─── Verificar si ya existe una cotización ──────────────────────────────
    const existingPriceId = this.modelStateService.getLastPriceId();
    const isUpdatingPrice = existingPriceId > 0;
    
    console.warn('🟡 Verificación de cotización existente:');
    console.warn('   - existingPriceId:', existingPriceId);
    console.warn('   - isUpdatingPrice:', isUpdatingPrice);

    if (isUpdatingPrice) {
      console.warn('✏️ Ya existe cotización previa (ID:', existingPriceId, ') - Se ACTUALIZARÁ');
      this.isUpdatePriceModalOpen = true;
      this.cdr.detectChanges();
      return;
    }

    console.warn('✅ VALIDACIÓN: Modelo guardado (id=', modelId, '), generando cotización nueva...');
    this.proceedWithPriceGeneration();
  }

  /**
   * Lógica común para generar/actualizar la cotización
   */
  private proceedWithPriceGeneration() {
    this.isLoadingPrice = true;
    this.cdr.detectChanges();

    this.deactivateBlockMode();
    this.deactivateDecorationMode();
    this.deactivateDeleteMode();

    let floors = this.floorManagerService.getFloors();
    console.log('Calculando el precio para pisos #' + floors.length);

    let areas: number[] = [];
    for (let index = 0; index < floors.length; index++) {
      console.log('Area piso# ' + floors[index].area);
      areas.push(floors[index].area);
    }
    console.log('Area total ' + areas);

    // 1. Obtener ID del cliente autenticado (con fallback a 1)
    const user = this.authService.getUser();
    const clientId = user ? user.id : 1;

    // 2. Obtener ID del modelo
    const modelId = this.modelStateService.getCurrentModel().id;

    // 3. Crear el objeto DTO con los valores dinámicos
    let report: PriceRequest = {
      idClient: clientId,
      idPModel: modelId,
      areas: areas,
    };

    console.log(
      'Enviando datos - Cliente ID: ' +
        report.idClient +
        ', Modelo ID: ' +
        report.idPModel +
        ', Áreas: ' +
        report.areas,
    );

    // ─── Verificar si es una creación o actualización ──────────────────────
    const existingPriceId = this.modelStateService.getLastPriceId();
    const isUpdating = existingPriceId > 0;

    const priceObservable = isUpdating
      ? this.reportService.updateReport(existingPriceId, report)
      : this.reportService.generateReport(report);

    console.log(isUpdating ? '✏️ ACTUALIZANDO cotización ID:' + existingPriceId : '✨ CREANDO nueva cotización');

    priceObservable?.subscribe({
      next: (response) => {
        console.log(
          isUpdating 
            ? '✅ Cotización actualizada correctamente!' 
            : '✅ Cotización creada correctamente!',
          response
        );
        
        // ─── Guardar ID de cotización para futuras actualizaciones
        const priceId = response.idPrice;
        if (priceId) {
          console.warn('💾 Guardando ID de cotización:', priceId);
          this.modelStateService.setLastPriceId(priceId);
        }
        
        this.reportData = response;
        this.isReportModalOpen = true;
        this.isLoadingPrice = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al ' + (isUpdating ? 'actualizar' : 'generar') + ' cotización', error);
        this.isLoadingPrice = false;
        this.cdr.detectChanges();
        window.alert('Hubo un error al ' + (isUpdating ? 'actualizar' : 'generar') + ' la cotización.');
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
    console.warn('✏️ Usuario confirmó actualizar cotización existente');
    this.isUpdatePriceModalOpen = false;
    this.proceedWithPriceGeneration();
  }

  closeReportModal() {
    this.isReportModalOpen = false;
    this.reportData = null;
  }
}
