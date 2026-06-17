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

    const unitMeters = 0.25; // 1 unidad del motor = 0.25 metros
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

  /** Verifica si los muros del piso activo ya han sido elevados
   *  (existen bloques por encima del nivel base). */
  areWallsRaised(): boolean {
    if (!this.sceneService.getScene()) return false;
    const activeLevel = this.activeFloorLevel;
    const walls = this.sceneService.getWalls(activeLevel);
    const baseY = (activeLevel - 1) * this.floorManagerService.getFloorHeight();
    return walls.some((w) => w.position.y > baseY + 0.1);
  }

  /** Verifica si hay al menos 3 bloques base en el piso activo
   *  (requisito minimo para construir muros). */
  hasMinimumBricks(): boolean {
    if (!this.sceneService.getScene()) return false;
    const activeLevel = this.activeFloorLevel;
    const walls = this.sceneService.getWalls(activeLevel);
    return walls.length >= 3;
  }

  /** Inicia el proceso de construccion de muros.
   *  Valida que los muros no esten ya elevados y que haya minimo 3 bloques.
   *  Muestra un modal de confirmacion. */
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

  /** Abre el modal para agregar un nuevo piso.
   *  Valida que los muros del piso actual esten elevados. */
  openAddFloorModal() {
    this.deactivateBlockMode();
    this.deactivateDecorationMode();
    this.deactivateDeleteMode();

    if (!this.areWallsRaised()) {
      window.alert(
        'Debes alzar los muros del piso actual antes de agregar un nuevo piso.',
      );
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

  /** Confirma la adicion de un nuevo piso. */
  confirmAddFloor() {
    this.addFloor();
    this.isFloorModalOpen = false;
  }

  // ─── Gestion de pisos ────────────────────────────────────────────────────

  /** Verifica si se puede agregar un nuevo piso (max 5 y estar en el ultimo). */
  canAddFloor(): boolean {
    return (
      this.floors.length < 5 && this.activeFloorLevel === this.floors.length
    );
  }

  /** Solicita agregar un nuevo piso a traves del event bus. */
  addFloor(): void {
    this.cubeSelectionService.requestAddFloor();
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

  /** Abre/cierra el submenu de seleccion de decoracion.
   *  Requiere que los muros del piso activo esten elevados. */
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

  /** Activa/desactiva el modo de colocacion de decoracion.
   *  @param decorationType - Tipo de decoracion: 'door' | 'window'. */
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

  /** Activa/desactiva el modo de eliminacion multiple.
   *  Al activarse, permite seleccionar elementos con clic.
   *  Tecla D confirma la eliminacion de los seleccionados. */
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

  /** Confirma la eliminacion de todos los elementos seleccionados. */
  confirmDelete(): void {
    this.deleteService.deleteAllPending();
    this.isDeleteModalOpen = false;
    this.isDeleteModeActive = false;
    this.cubeSelectionService.setRaycasterActive(false);
    this.deleteService.cancelRemove();
    document.body.classList.remove('mouse-red-cursor');
    this.cdr.detectChanges();
  }

  /** Cancela el modo de eliminacion sin eliminar nada. */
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

  /** Cambia la opacidad global de los bloques desde el slider. */
  onOpacityChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const value = parseFloat(input.value);
    this.opacity = value;
    this.cubeSelectionService.setOpacity(value);
  }

  // ─── Area ────────────────────────────────────────────────────────────────

  /** Area del piso activo en metros cuadrados. */
  getActiveFloorArea(): number {
    const floor = this.floors.find((f) => f.level === this.activeFloorLevel);
    return floor ? floor.area : 0;
  }

  /** Area total de todos los pisos en metros cuadrados. */
  getTotalArea(): number {
    return this.floors.reduce((sum, floor) => sum + (floor.area || 0), 0);
  }

  /** Recalcula el area del piso activo usando el algoritmo wall-follower. */
  calculateArea(): void {
    this.floorArea = this.blockBuilderService.buildGroundFloor();
    this.floorManagerService.setFloorArea(
      this.activeFloorLevel,
      this.floorArea,
    );
  }

  /** Mensaje contextual segun el modo activo para orientar al usuario. */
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

  /** Desactiva el raycaster para permitir la navegacion libre con la camara. */
  toggleCamera() {
    this.deactivateRaycaster();
  }

  private deactivateRaycaster() {
    this.cubeSelectionService.setRaycasterActive(false);
    document.body.classList.remove('mouse-red-cursor');
  }

  /** Desactiva el modo de colocacion de bloques si esta activo.
   *  Mantiene la regla de modo unico activo a la vez. */
  private deactivateBlockMode(): void {
    if (this.isAddBrickActive) {
      this.cubeSelectionService.setRaycasterActive(false);
      this.selectionService.deselectCube();
      this.overlayService.clearButtons();
      document.body.classList.remove('mouse-red-cursor');
      this.isBlockSubMenuOpen = false;
    }
  }

  /** Desactiva el modo de decoracion si esta activo. */
  private deactivateDecorationMode(): void {
    if (this.isDecorationsActive) {
      this.cubeSelectionService.setDecorationActive(false);
      this.selectionService.deselectCube();
      this.overlayService.clearButtons();
      document.body.classList.remove('mouse-red-cursor');
      this.isDecorationSubMenuOpen = false;
    }
  }

  /** Desactiva el modo de eliminacion si esta activo. */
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

  /** Abre el modal de guardado con los datos actuales del modelo. */
  saveModel() {
    this.deactivateBlockMode();
    this.deactivateDecorationMode();
    this.deactivateDeleteMode();
    const model = this.modelStateService.getCurrentModel();
    this.saveTitle = model.title || '';
    this.saveDescription = model.description || '';
    this.isSaveModalOpen = true;
  }

  /** Confirma el guardado: valida titulo, actualiza datos y dispara el evento. */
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

  /** Cierra el modal de guardado sin guardar. */
  cancelSaveModel() {
    this.isSaveModalOpen = false;
  }

  /** Genera un reporte de precio enviando las areas de todos los pisos al backend.
   *  Crea un PriceRequest con el cliente autenticado, el modelo actual y las areas. */
  generateReport() {
    // ─── Validar si el modelo está guardado ──────────────────────────────────
    const modelId = this.modelStateService.getCurrentModel().id;

    console.warn('🔴 DEBUG generateReport() - modelId:', modelId);
    console.warn(
      '🔴 DEBUG generateReport() - Full model:',
      this.modelStateService.getCurrentModel(),
    );

    if (modelId === 0) {
      console.warn(
        '❌ VALIDACIÓN: Modelo NO guardado (id=0), mostrando modal...',
      );
      // Mostrar modal de advertencia
      this.isUnsavedModalOpen = true;
      this.cdr.detectChanges();
      console.warn(
        'Modal isUnsavedModalOpen ahora es:',
        this.isUnsavedModalOpen,
      );
      return;
    }

    // ─── Verificar si ya existe una cotización ──────────────────────────────
    const existingPriceId = this.modelStateService.getLastPriceId();
    const isUpdatingPrice = existingPriceId > 0;

    console.warn('🟡 Verificación de cotización existente:');
    console.warn('   - existingPriceId:', existingPriceId);
    console.warn('   - isUpdatingPrice:', isUpdatingPrice);

    if (isUpdatingPrice) {
      console.warn(
        '✏️ Ya existe cotización previa (ID:',
        existingPriceId,
        ') - Se ACTUALIZARÁ',
      );
      this.isUpdatePriceModalOpen = true;
      this.cdr.detectChanges();
      return;
    }

    console.warn(
      '✅ VALIDACIÓN: Modelo guardado (id=',
      modelId,
      '), generando cotización nueva...',
    );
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

    console.log(
      isUpdating
        ? '✏️ ACTUALIZANDO cotización ID:' + existingPriceId
        : '✨ CREANDO nueva cotización',
    );

    priceObservable?.subscribe({
      next: (response) => {
        console.log(
          isUpdating
            ? '✅ Cotización actualizada correctamente!'
            : '✅ Cotización creada correctamente!',
          response,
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
        console.error(
          'Error al ' + (isUpdating ? 'actualizar' : 'generar') + ' cotización',
          error,
        );
        this.isLoadingPrice = false;
        this.cdr.detectChanges();
        window.alert(
          'Hubo un error al ' +
            (isUpdating ? 'actualizar' : 'generar') +
            ' la cotización.',
        );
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
