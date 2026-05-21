import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CubeSelectionService } from '../../../services/cube-selection.service';
import { DeleteService } from '../../../services/delete-service';
import { Subscription } from 'rxjs';
import { SceneService } from '../../../services/scene';
import { BlockBuilderService } from '../../../services/block-builder';
import { SelectionService } from '../../../services/selection';
import { FloorManagerService, FloorData } from '../../../services/floor-manager';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModelStateService } from '../../../services/ModelStateService';
import { AuthService } from '../../../core/services/auth.service';
import { ReportServiceService } from '../../../services/report-service.service';
import { ReportRequest } from '../DTO/ReportRequest'
import { OverlayService } from '../../../services/overlay';

@Component({
  selector: 'app-actions-model',
  imports: [CommonModule, FormsModule],
  templateUrl: './actions-model.html',
  styleUrl: './actions-model.css',
})
export class ActionsModel implements OnInit, OnDestroy {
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


  // ─── Estado de pisos ─────────────────────────────────────────────────────
  floors: FloorData[] = [];
  activeFloorLevel: number = 1;
  floorOpacity: number = 1.0;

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
    private overlayService: OverlayService
  ) { }


  ngOnInit(): void {
    this.subscription.add(
      this.cubeSelectionService.raycasterActive$.subscribe(active => {
        this.isAddBrickActive = active;
      })
    );
    this.subscription.add(
      this.cubeSelectionService.decorationActive$.subscribe(active => {
        this.isDecorationsActive = active;
      })
    );
    this.subscription.add(
      this.cubeSelectionService.opacity$.subscribe(value => {
        this.opacity = value;
      })
    );
    this.subscription.add(
      this.cubeSelectionService.blockSize$.subscribe(size => {
        this.currentBlockSize = size;
      })
    );
    this.subscription.add(
      this.floorManagerService.floors$.subscribe(floors => {
        this.floors = floors;
      })
    );
    this.subscription.add(
      this.floorManagerService.activeFloor$.subscribe(level => {
        this.activeFloorLevel = level;
        this.floorOpacity = this.floorManagerService.getFloorOpacity(level);
      })
    );

    this.subscription.add(
      this.deleteService.isRemoveModeActive$.subscribe(active => {
        this.isDeleteModeActive = active;
      })
    );

    this.subscription.add(
      this.deleteService.showDeleteModal$.subscribe(element => {
        if (element) {
          this.selectedElementForDelete = element;
          this.isDeleteModalOpen = true;
          this.cdr.detectChanges();
        }
      })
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
    this.isWallModalOpen = false;
  }

  buildFloor() {
    this.floorArea = this.blockBuilderService.buildGroundFloor();
    this.floorManagerService.setFloorArea(this.activeFloorLevel, this.floorArea);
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
      window.alert("No se pueden agregar más pisos o debe estar en el último piso.");
    }
  }

  confirmAddFloor() {
    this.addFloor();
    this.isFloorModalOpen = false;
  }

  // ─── Gestión de pisos ────────────────────────────────────────────────────

  canAddFloor(): boolean {
    return this.floors.length < 5 && this.activeFloorLevel === this.floors.length;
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
    if (this.selectedElementForDelete) {
      this.deleteService.deleteElement(this.selectedElementForDelete);
      this.selectedElementForDelete = null;
      this.isDeleteModalOpen = false;
      this.isDeleteModeActive = false;
      
      // Desactivar raycaster y modo de eliminación
      this.cubeSelectionService.setRaycasterActive(false);
      this.deleteService.cancelRemove();
      document.body.classList.remove('mouse-red-cursor');
      
      window.alert('Elemento eliminado correctamente.');
      this.cdr.detectChanges();
    }
  }

  /**
   * Cancela la eliminación sin eliminar el elemento
   */
  cancelDelete(): void {
    this.selectedElementForDelete = null;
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
    const floor = this.floors.find(f => f.level === this.activeFloorLevel);
    return floor ? floor.area : 0;
  }

  getTotalArea(): number {
    return this.floors.reduce((sum, floor) => sum + (floor.area || 0), 0);
  }

  calculateArea(): void {
    this.floorArea = this.blockBuilderService.buildGroundFloor();
    this.floorManagerService.setFloorArea(this.activeFloorLevel, this.floorArea);
  }

  getMessage(): string {
    if (this.isDeleteModeActive) {
      return 'Modo de eliminación activo. Haz clic en el elemento que deseas eliminar.';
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

  /**
   * Deactivates block/brick adding mode
   */
private deactivateBlockMode(): void {
  if (this.isAddBrickActive) {
    this.cubeSelectionService.setRaycasterActive(false);
    this.selectionService.deselectCube();  
    this.overlayService.clearButtons();     
    document.body.classList.remove('mouse-red-cursor');
    this.isBlockSubMenuOpen = false;
  }
}

  /**
   * Deactivates decoration adding mode
   */
private deactivateDecorationMode(): void {
  if (this.isDecorationsActive) {
    this.cubeSelectionService.setDecorationActive(false);
    this.selectionService.deselectCube();   
    this.overlayService.clearButtons();
    document.body.classList.remove('mouse-red-cursor');
    this.isDecorationSubMenuOpen = false;
  }
}

  /**
   * Deactivates delete mode
   */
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

    this.modelStateService.updateBasicInfo(this.saveTitle, this.saveDescription, ownerRequest);
    this.cubeSelectionService.requestSaveModel();
    this.isSaveModalOpen = false;
  }


  cancelSaveModel() {
    this.isSaveModalOpen = false;
  }

    generateReport(){
        this.deactivateBlockMode();
  this.deactivateDecorationMode();
  this.deactivateDeleteMode();
    let floors;
    floors = this.floorManagerService.getFloors();
    console.log("Calculando el precio para pisos #" + floors.length);
    let area: number = 0;
    for (let index = 0; index < floors.length; index++) {
      console.log("Area piso# " + floors[index].area);
      area += floors[index].area;
    }
    console.log("Area total " + area);
    let report: ReportRequest = {
      id: 1,
      numFloors: floors.length,
      areaTotal: area
    }

    console.log("Enviando datos" + report.id + report.numFloors + report.areaTotal );

    this.reportService.generateReport(report)?.subscribe({
      next: (response) => {
        console.log("¡El reporte se envió con éxito al backend!", response);
      },
      error: (error) => {
        console.error("Hubo un error enviando el reporte al backend", error);
    
      }
    });
  }


}