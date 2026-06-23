import {
  AfterViewInit,
  Component,
  ElementRef,
  ViewChild,
  ChangeDetectorRef,
  NgZone,
  OnInit,
  OnDestroy,
  Input
} from '@angular/core';
import { Router } from '@angular/router';
import * as THREE from 'three';
import { CommonModule } from '@angular/common';
import { ActionsModel } from '../actions-model/actions-model';
import { CubeSelectionService } from '../../../services/cube-selection.service';
import { DeleteService } from '../../../services/delete-service';
import { Subscription } from 'rxjs';
import Stats from 'stats.js';

// Servicios temáticos
import { SceneService } from '../../../services/scene';
import { BlockBuilderService } from '../../../services/block-builder';
import { SelectionService } from '../../../services/selection';
import { DecorationService } from '../../../services/decoration';
import { OverlayService } from '../../../services/overlay';
import { ModelStateService } from '../../../services/ModelStateService';
import { FloorManagerService } from '../../../services/floor-manager';
import { Model3dService } from '../../../services/api-services';
import { AuthService } from '../../../core/services/auth.service';
import { RoofServiceService } from '../../../services/roof-service.service';

@Component({
  selector: 'app-model3d',
  imports: [CommonModule, ActionsModel],
  templateUrl: './model3d.html',
  styleUrl: './model3d.css',
})
/** Componente orquestador del editor 3D.
 *  Coordina todos los servicios del motor (Scene, BlockBuilder, Selection,
 *  Decoration, Overlay, FloorManager, DeleteService, ModelState) y conecta
 *  los eventos de UI (CubeSelectionService) con las acciones del motor.
 *
 *  Ciclo de vida:
 *  1. ngAfterViewInit -> initializeEngine -> carga GLB, setupSubscriptions, animate
 *  2. Eventos de mouse: click (seleccion/construccion), contextmenu (eliminar)
 *  3. Eventos de teclado: D para confirmar eliminacion multiple */
export class Model3d implements AfterViewInit, OnInit, OnDestroy {
  /** ID del modelo a cargar (null para modelo nuevo). */
  @Input() modelId: number | null = null;

  /** Referencia al contenedor DOM donde se renderiza la escena Three.js. */
  @ViewChild('modelado', { static: false })
  private container!: ElementRef;

  constructor(
    private cdr: ChangeDetectorRef,
    private cubeSelectionService: CubeSelectionService,
    private deleteService: DeleteService,
    private sceneService: SceneService,
    private blockBuilder: BlockBuilderService,
    private selectionService: SelectionService,
    private decorationService: DecorationService,
    private overlayService: OverlayService,
    private modelStateService: ModelStateService,
    private floorManager: FloorManagerService,
    private roofService: RoofServiceService,
    private model3dService: Model3dService,
    private router: Router,
    private authService: AuthService,
    private ngZone: NgZone,

  ) { }

  /** Suscripcion global al event bus de CubeSelectionService. */
  private subscription: Subscription = new Subscription();

  /** Botones flotantes activos (proyectados desde OverlayService). */
  get activeButtons() {
    return this.overlayService.getActiveButtons();
  }

  /** Menu contextual del clic derecho sobre un bloque (Eliminar). */
  showContextMenu = false;
  contextMenuX = 0;
  contextMenuY = 0;
  private contextMenuBlock: THREE.Object3D | null = null;

  /** Listener de teclado para confirmar eliminacion multiple (tecla D). */
  private keydownListener!: (e: KeyboardEvent) => void;
  private animationFrameId: number | null = null;
  private stats: Stats | null = null;
  private canvasMouseDownListener!: (e: MouseEvent) => void;
  private windowMouseUpListener!: (e: MouseEvent) => void;

  // ─── Evento para botón atrás del navegador ──────────────────────────────
  private popstateListener!: () => void;

  // ______ Bandera para construcción de techos ___________

  private construtRoof = false;

  // =========================================================================
  // CICLO DE VIDA
  // =========================================================================

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    this.initializeEngine();
  }

  ngOnDestroy(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.stats?.dom.remove();
    this.stats = null;
    this.subscription.unsubscribe();
    const renderer = this.sceneService.getRenderer();
    renderer.domElement.removeEventListener('mousedown', this.canvasMouseDownListener);
    window.removeEventListener('mouseup', this.windowMouseUpListener);
    this.sceneService.dispose();
    document.removeEventListener('keydown', this.keydownListener);
    window.removeEventListener('popstate', this.popstateListener);
  }

  // =========================================================================
  // INICIALIZACION DEL MOTOR
  // =========================================================================

  /** Inicializa todos los servicios del motor 3D en orden:
   *  1. SceneService (escena, camara, renderer, entorno)
   *  2. OverlayService
   *  3. SelectionService (eventos de mouse)
   *  4. Evento contextmenu en canvas
   *  5. Carga el modelo GLB del bloque via BlockBuilderService
   *  6. Si hay modelId, carga modelo guardado; si no, coloca bloque inicial
   *  7. Conecta subscripciones al event bus (setupSubscriptions)
   *  8. Inicia el loop de animacion (animate) */
  private initializeEngine(): void {
    // Inicializar servicios temáticos
    this.sceneService.initialize(this.container, () =>
      this.updateButtonPosition()
    );
    this.initializeStats();

    this.overlayService.initialize(this.cdr);

    this.selectionService.initialize(
      this.cdr,
      (event: MouseEvent) => this.handleMouseMove(event),
      (intersects: THREE.Intersection<THREE.Object3D>[]) =>
        this.handleClick(intersects)
    );

    // Registrar clic derecho en el canvas del renderer
    const canvas = this.sceneService.getRenderer().domElement;
    canvas.addEventListener('contextmenu', (event: MouseEvent) => {
      event.preventDefault();
      this.handleRightClick(event);
    });

    this.canvasMouseDownListener = (event: MouseEvent) => this.handleCanvasMouseDown(event);
    canvas.addEventListener('mousedown', this.canvasMouseDownListener);
    this.windowMouseUpListener = (event: MouseEvent) => this.handleCanvasMouseUp(event);
    window.addEventListener('mouseup', this.windowMouseUpListener);

    // Cerrar menú al hacer clic izquierdo en cualquier sitio (con delay para permitir el click del botón)
    window.addEventListener('mousedown', (e: MouseEvent) => {
      if (e.button === 0 && this.showContextMenu) {
        setTimeout(() => {
          this.showContextMenu = false;
          this.contextMenuBlock = null;
          this.cdr.detectChanges();
        }, 150);
      }
    });

    this.keydownListener = (e: KeyboardEvent) => {
      if ((e.key === 'd' || e.key === 'D') && this.deleteService.isRemoveActive()) {
        this.deleteService.requestDeleteConfirmation();
      }
    };
    document.addEventListener('keydown', this.keydownListener);

    // ─── Listener para detectar botón atrás del navegador ──────────────────
    this.popstateListener = () => {
      console.warn('⬅️ Botón atrás detectado, guardando modelo...');
      this.saveModelAndGoBack();
    };
    window.addEventListener('popstate', this.popstateListener);

    // Cargar el modelo del bloque
    this.blockBuilder.loadBlockModel(() => {
      // Si hay un modelId, cargar modelo guardado; si no, empezar vacío
      if (this.modelId && this.modelId > 0) {
        this.loadModelById(this.modelId);
      } else {
        this.blockBuilder.buildCube(0, 0, 'full', 1, true);
        this.floorManager.markExistingWallsAsFloor1(this.sceneService.getWalls());
      }
      this.setupSubscriptions();
      this.ngZone.runOutsideAngular(() => this.animate());
    });
  }

  /** Conecta las subscripciones a los observables de CubeSelectionService.
   *  Cada accion de la toolbar (ActionsModel) dispara un evento a traves del
   *  event bus que es manejado aqui:
   *  - selectCube$ -> activa raycaster
   *  - construirMuro$ -> buildWalls()
   *  - addDecoration$ -> startAddingDecoration()
   *  - opacity$ -> setOpacity()
   *  - saveModel$ -> saveModel()
   *  - loadModel$ -> loadModel()
   *  - addFloor$ -> handleAddFloor() */
  private setupSubscriptions(): void {
    this.subscription.add(
      this.cubeSelectionService.selectCube$.subscribe(() => {
        this.cubeSelectionService.setRaycasterActive(true);
      })
    );

    this.subscription.add(
      this.cubeSelectionService.construirMuro$.subscribe(() => {
        this.buildWalls();
      })
    );

    this.subscription.add(
      this.cubeSelectionService.addDecoration$.subscribe(
        (decorationType: string) => {
          this.startAddingDecoration(decorationType);
        }
      )
    );

    this.subscription.add(
      this.cubeSelectionService.opacity$.subscribe((value: number) => {
        this.blockBuilder.setOpacity(value);
      })
    );

    this.subscription.add(
      this.cubeSelectionService.saveModel$.subscribe(() => {
        this.saveModel();
      })
    );

    this.subscription.add(
      this.cubeSelectionService.loadModel$.subscribe((modelData) => {
        this.loadModel(modelData);
      })
    );

  this.subscription.add(
      this.cubeSelectionService.addFloor$.subscribe((operation) => {
        if (operation === 'dos-aguas') {
          this.handleDosAguas();
        } else {
          this.handleAddFloor();
        }
      })
    );
  }

  // =========================================================================
  // MANEJO DE EVENTOS
  // =========================================================================

  private handleMouseMove(event: MouseEvent): void {
  }

  private handleCanvasMouseDown(event: MouseEvent): void {
    // Aplicamos el cursor en el div contenedor, NO en el canvas.
    // OrbitControls sobreescribe canvas.style.cursor en cada evento de movimiento,
    // pero no tiene acceso al elemento padre, por lo que el cursor definido aquí
    // tiene prioridad visual a través de la herencia CSS con pointer-events.
    const container = this.container.nativeElement as HTMLElement;
    if (event.button === 0) {
      container.classList.remove('camera-pan-cursor');
      container.classList.add('camera-rotate-cursor');
    } else if (event.button === 2) {
      container.classList.remove('camera-rotate-cursor');
      container.classList.add('camera-pan-cursor');
    }
  }

  private handleCanvasMouseUp(event: MouseEvent): void {
    const container = this.container.nativeElement as HTMLElement;
    container.classList.remove('camera-rotate-cursor', 'camera-pan-cursor');
  }

  /** Maneja el clic izquierdo en el canvas 3D.
   *  Dependiendo del modo activo:
   *  - Delete mode: selecciona/deselecciona elementos para eliminacion
   *  - Raycaster mode: selecciona el bloque para construccion
   *  - Decoration mode: actualiza target de decoracion
   *  - Default: deselecciona bloque y oculta botones flotantes */
  private handleClick(intersects: THREE.Intersection<THREE.Object3D>[]): void {
    if (!this.cubeSelectionService.isRaycasterActive()) {
      const selectedCube = this.selectionService.getSelectedCube();
      if (selectedCube) {
        this.selectionService.deselectCube();
        this.updateButtonPosition(); // Ocultar botones flotantes
      }
      return;
    }

    if (this.deleteService.isRemoveActive()) {
      const hit = this.selectionService.findIntersectionByTypeMaterial(
        intersects, 'door', 'window', 'column'
      );
      if (hit) {
        const root = this.selectionService.getRootByTypeMaterial(
          hit.object, 'door', 'window', 'column'
        );
        this.deleteService.toggleElementSelection(root);
        return;
      }
    }
    const cubeHit = this.selectionService.findIntersectionByUserData(
      intersects,
      'isMuro',
      true
    );

    if (cubeHit) {
      // Se utiliza una función recursiva (getRootGroup) porque el raycaster
      // puede devolver una malla interna del bloque en lugar del grupo principal que lo contiene.
      // Esto asegura la selección del bloque completo.
      const selectedGroup = this.selectionService.getRootGroup(
        cubeHit.object
      );

      // Si estamos en modo de eliminación, notificar al DeleteService
      if (this.deleteService.isRemoveActive()) {
        this.deleteService.toggleElementSelection(selectedGroup);
        return;
      }

      this.selectionService.selectCube(selectedGroup);

      if (this.decorationService.isAddingDecorationMode()) {
        this.decorationService.updateDecorationTarget(selectedGroup);
      } else {
        this.updateButtonPosition();
      }
    }
  }

  /**
   * Maneja el clic derecho en el canvas.
   * Hace raycasting para encontrar el bloque bajo el cursor y muestra el menú contextual.
   */
  private handleRightClick(event: MouseEvent): void {
    const camera = this.sceneService.getCamera();
    const renderer = this.sceneService.getRenderer();
    const intersects = this.selectionService.getIntersectionsFromPointer(
      event,
      camera,
      renderer.domElement
    );

    const hit = this.selectionService.findIntersectionByUserData(
      intersects,
      'isMuro',
      true
    );

    if (hit) {
      this.contextMenuBlock = this.selectionService.getRootGroup(hit.object);
      this.contextMenuX = event.clientX;
      this.contextMenuY = event.clientY;
      this.showContextMenu = true;
    } else {
      this.showContextMenu = false;
      this.contextMenuBlock = null;
    }
    this.cdr.detectChanges();
  }

  /**
   * Elimina el bloque sobre el que se hizo clic derecho.
   */
  deleteContextBlock(): void {
    if (!this.contextMenuBlock) return;

    const blockToDelete = this.contextMenuBlock;

    // Protección: no borrar bloques iniciales/guía
    if (blockToDelete.userData['isStarterBlock']) {
      window.alert('No se puede eliminar el bloque inicial de un piso.');
      this.showContextMenu = false;
      this.contextMenuBlock = null;
      this.cdr.detectChanges();
      return;
    }

    // Si estaba seleccionado, limpiar selección y botones flotantes
    if (this.selectionService.getSelectedCube() === blockToDelete) {
      this.selectionService.deselectCube();
      this.overlayService.clearButtons();
    }

    this.blockBuilder.deleteBlock(blockToDelete);

    this.showContextMenu = false;
    this.contextMenuBlock = null;
    this.cdr.detectChanges();
  }

  // =========================================================================
  // CONSTRUCCION DE BLOQUES
  // =========================================================================

  /** Construye muros completos sobre el piso activo: 16 niveles (17 filas total). */
  buildWalls(): void {
    this.blockBuilder.buildFloors(16);
    this.updateButtonPosition();
  }

  /** Agrega un nuevo piso al modelo.
   *  1. Recolecta muros del piso actual.
   *  2. FloorManager.addFloor() crea la losa del nuevo nivel.
   *  3. Coloca un bloque inicial en el borde de la estructura como guia.
   *  4. Selecciona automaticamente ese bloque para empezar a construir. */
  handleAddFloor(): void {
    // Recolectar muros del piso activo ANTES de cambiar de nivel
    const currentLevel = this.floorManager.getActiveFloorLevel();
    const currentWalls = this.sceneService.getWalls(currentLevel);

    if (currentWalls.length === 0) {
      window.alert('El piso actual no tiene muros. Construye al menos un muro antes de agregar otro piso.');
      return;
    }

    const result = this.floorManager.addFloor(currentWalls);
    if (!result) {
      window.alert('Se alcanzó el máximo de 5 pisos.');
      return;
    }

    // Sincronizar el nivel en CubeSelectionService
    this.cubeSelectionService.setFloorLevel(result.baseY === 0 ? 1 : this.floorManager.getActiveFloorLevel());
    
          // Colocar bloque inicial del nuevo piso en el borde detectado
    this.blockBuilder.buildCube(
      result.x,
      result.z,
      'full',
      this.floorManager.getActiveFloorLevel(),
      true // Es un bloque inicial/guía
    );

    // Seleccionar el bloque recién creado
    const walls = this.sceneService.getWalls(this.floorManager.getActiveFloorLevel());
    const starterBlock = walls[walls.length - 1];
    if (starterBlock) {
      this.selectionService.selectCube(starterBlock);
      this.updateButtonPosition();
    }
  
  }

  // =========================================================================
  // GESTION DE TECHOS
  // =========================================================================
 
  /** Crea un techo a dos aguas sobre el piso activo.
   *  1. Obtiene la losa del piso activo actual desde FloorManagerService.
   *  2. Delega la construccion geometrica a RoofServiceService.dosAguas().
   *  3. Si no existe losa, informa al usuario. */
  handleDosAguas(): void {
  const levelBeforeAdd = this.floorManager.getActiveFloorLevel();
  const currentWalls = this.sceneService.getWalls(levelBeforeAdd);

  if (currentWalls.length === 0) {
    window.alert('El piso actual no tiene muros. Construye al menos un muro antes de crear el techo.');
    return;
  }

  // Crear losa sin colocar bloque inicial (pasamos flag interno)
  const result = this.floorManager.addFloor(currentWalls);
  if (!result) {
    window.alert('No se pudo crear la losa base para el techo.');
    return;
  }

  // La losa se asigna al NUEVO nivel creado por addFloor
  const newLevel = this.floorManager.getActiveFloorLevel();
  const floors = this.floorManager.getFloors();
  const newFloor = floors.find(f => f.level === newLevel);

  if (!newFloor?.slab) {
    window.alert('No se pudo obtener la losa del nuevo nivel.');
    return;
  }

  const roof = this.roofService.dosAguas(newFloor.slab, newLevel, 'tejas_rojas.jpg');

  if (!roof) {
    window.alert('No se pudo crear el techo. Verifica que la losa tenga dimensiones válidas.');
    return;
  }

  console.log(`[Model3d] Techo dos aguas creado sobre piso ${levelBeforeAdd}, nivel losa: ${newLevel}. Paneles: ${roof.panels.length}`);
}

  // =========================================================================
  // BOTONES FLOTANTES
  // =========================================================================

  /** Actualiza la posicion de los botones flotantes 3D proyectados a 2D
   *  basado en el bloque actualmente seleccionado. */
  private updateButtonPosition(): void {
    const selectedCube = this.selectionService.getSelectedCube();
    this.overlayService.updateButtonPosition(selectedCube);
  }

  /** Maneja el clic en un boton flotante 3D.
   *  Construye un nuevo bloque en la direccion indicada,
   *  marca el slot como ocupado en el bloque actual
   *  y selecciona automaticamente el nuevo bloque. */
  onFloatingButtonClick(config: {
    label: string;
    obj: string;
    offsetX: number;
    offsetZ: number;
    rotateY: boolean;
  }): void {
    const selectedCube = this.selectionService.getSelectedCube();
    if (selectedCube) {

      console.log(`Construyendo hacia: ${config.label}`);

      const newBlockSize = this.cubeSelectionService.getBlockSize();

      const newCube = this.blockBuilder.createBlockFromSelection(
        selectedCube,
        config.offsetX,
        config.offsetZ,
        config.rotateY,
        config.label,
        newBlockSize
      );

      if (newCube) {
        if (!selectedCube.userData['ocupados']) {
          selectedCube.userData['ocupados'] = [];
        }
        selectedCube.userData['ocupados'].push(config.label);

        // Se selecciona automáticamente el bloque recién creado para optimizar el flujo de trabajo
        // y permitir la construcción continua de muros sin requerir clics adicionales para la re-selección.
        this.selectionService.selectCube(newCube);
        this.updateButtonPosition();
      }
    }
  }

  // =========================================================================
  // DECORACIONES
  // =========================================================================

  /** Inicia el modo de colocacion de decoracion (puerta/ventana).
   *  Activa el modo decoracion en CubeSelectionService, limpia botones
   *  flotantes y delega en DecorationService. */
  private startAddingDecoration(modelType: string): void {
    const selectedCube = this.selectionService.getSelectedCube();
    this.overlayService.clearButtons();

    this.cubeSelectionService.setDecorationActive(true);

    this.decorationService.startAddingDecoration(
      selectedCube,
      this.sceneService.getControls()
    );

    const keyListener = (event: KeyboardEvent) => {
      if ((event.key === 'l' || event.key === 'L') && this.decorationService.isAddingDecorationMode()) {
        this.addDecorationToScene(modelType);
      }
    };

    window.addEventListener('keydown', keyListener);
    (this as any).decorationKeyListener = keyListener;
  }

  /** Confirma la colocacion de la decoracion en la escena.
   *  Delega en DecorationService y limpia el modo de decoracion. */
  private addDecorationToScene(modelType: string): void {
    const selectedCube = this.selectionService.getSelectedCube();
    this.overlayService.clearButtons();
    this.decorationService.addDecorationToScene(modelType, selectedCube);

    this.selectionService.deselectCube();
    this.updateButtonPosition();

    if ((this as any).decorationKeyListener) {
      window.removeEventListener('keydown', (this as any).decorationKeyListener);
      (this as any).decorationKeyListener = null;
    }

    this.cubeSelectionService.setDecorationActive(false);
    document.body.classList.remove('mouse-red-cursor');
  }

  // =========================================================================
  // LOOP DE ANIMACION
  // =========================================================================

  /** Bucle principal de renderizado usando requestAnimationFrame.
   *  Actualiza los controles de orbita y renderiza la escena en cada frame. */
  private animate = (): void => {
    this.animationFrameId = requestAnimationFrame(this.animate);
    this.stats?.begin();
    this.sceneService.getControls()?.update();
    this.sceneService.render();
    this.stats?.end();
  };

  private initializeStats(): void {
    this.stats = new Stats();
    this.stats.showPanel(0);
    const statsElement = this.stats.dom;
    statsElement.classList.add('fps-counter');
    statsElement.style.position = 'absolute';
    statsElement.style.left = '12px';
    statsElement.style.top = '12px';
    statsElement.style.zIndex = '3000';
    statsElement.style.pointerEvents = 'none';
    this.container.nativeElement.appendChild(statsElement);
  }

  // =========================================================================
  // GUARDADO DEL MODELO
  // =========================================================================

  /** Guarda el modelo actual llamando a ModelStateService.save().
   *  Si el modelo es nuevo (id=0), actualiza el id con la respuesta. */
  saveModel() {
    const houseElements = this.sceneService.getScene().children.filter(
      obj => obj.userData['isModelElement'] === true
    );

    this.modelStateService.save(houseElements).subscribe({
      next: (response) => {
        console.log('Modelo guardado con éxito', response);
        if (this.modelStateService.getCurrentModel().id === 0 && response.id) {
          this.modelStateService.getCurrentModel().id = response.id;
        }
        window.alert('Modelo guardado correctamente');
      },
      error: (err) => console.error('Error al guardar', err)
    });
  }

  /**
   * Guarda el modelo y vuelve a la lista de proyectos según el rol del usuario
   */
  saveModelAndGoBack() {
    const houseElements = this.sceneService.getScene().children.filter(
      obj => obj.userData['isModelElement'] === true
    );

    this.modelStateService.save(houseElements).subscribe({
      next: (response) => {
        console.log('✅ Modelo guardado. Volviendo a proyectos...');
        if (this.modelStateService.getCurrentModel().id === 0 && response.id) {
          this.modelStateService.getCurrentModel().id = response.id;
        }
        // ─── Obtener rol del usuario y navegar a la ruta correcta ────────
        const user = this.authService.getUser();
        let projectsRoute = '/client/projects'; // Ruta por defecto para clientes

        if (user?.role === 'ADMIN') {
          projectsRoute = '/admin/proyectos';
        } else if (user?.role === 'ASESOR') {
          projectsRoute = '/asesor/proyectos';
        } else if (user?.role === 'CLIENTE') {
          projectsRoute = '/client/projects';
        }

        console.warn('🔙 Navegando a:', projectsRoute, '(rol del usuario:', user?.role, ')');
        this.router.navigate([projectsRoute]);
      },
      error: (err) => {
        console.error('❌ Error al guardar antes de volver:', err);
        // Aún así vuelve, aunque hubo error
        const user = this.authService.getUser();
        let projectsRoute = '/client/projects'; // Ruta por defecto

        if (user?.role === 'ADMIN') {
          projectsRoute = '/admin/proyectos';
        } else if (user?.role === 'ASESOR') {
          projectsRoute = '/asesor/proyectos';
        } else if (user?.role === 'CLIENTE') {
          projectsRoute = '/client/projects';
        }

        this.router.navigate([projectsRoute]);
      }
    });
  }

  // =========================================================================
  // CARGA DE MODELO
  // =========================================================================

  /** Carga un modelo desde la API por su ID.
   *  Busca el modelo en el backend y llama a loadModel(). */
  private loadModelById(id: number): void {
    this.model3dService.findModel({ id, title: '', description: '' }).subscribe({
      next: (modelData) => {
        this.loadModel(modelData);
      },
      error: (err) => console.error('Error al cargar modelo:', err)
    });
  }

  /** Carga un modelo en la escena desde datos de la API.
   *  Soportan ambos formatos:
   *  - Nuevo formato compacto: wallSegments + modifications + floors
   *  - Legacy: materials (lista plana de objetos)
   *  Limpia la escena actual, resetea contadores y reconstruye. */
  loadModel(modelData: any): void {
    this.sceneService.clearModelElements();
    this.blockBuilder.resetBlockCount();
    this.modelStateService.loadModel(modelData);
    this.floorManager.resetFloors();

    const hasNewFormat = modelData.wallSegments && modelData.wallSegments.length > 0;

    if (hasNewFormat) {
      // NUEVO sistema de carga: reconstrucción desde segmentos
      this.blockBuilder.loadFromSegments(
        modelData.wallSegments,
        modelData.modifications || [],
        modelData.floors || [],
        modelData.materials || []
      );
    } else {
      // Sistema legacy: desde materiales individuales
      this.blockBuilder.loadModelFromData(modelData.materials);

      if (!modelData.materials || modelData.materials.length === 0) {
        this.blockBuilder.buildCube(0, 0, 'full', 1, true);
        this.floorManager.markExistingWallsAsFloor1(this.sceneService.getWalls());
      }

      this.floorManager.loadFloorsFromData(modelData.materials);
    }

    // Reconstruir techos desde metadatos (aplica a ambos formatos)
    if (modelData.floors) {
      for (const fm of modelData.floors) {
        if (fm.hasCeilingSlab && fm.roofType === 'dos-aguas') {
          const slabName = `techo_piso_${fm.level}`;
          const slab = this.sceneService.getScene().getObjectByName(slabName) as THREE.Mesh;
          if (slab) {
            console.log(`[Model3d] Reconstruyendo techo dos aguas para piso ${fm.level} (legacy/new)`);
            this.roofService.dosAguas(slab, fm.level + 1, 'tejas_rojas.jpg');
          }
        }
      }
    }

    if (this.sceneService.getWalls(1).length >= 3) {
      this.blockBuilder.buildGroundFloor();
    }

    this.floorManager.setActiveFloor(1);
    this.cubeSelectionService.setFloorLevel(1);
  }

}
