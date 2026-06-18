import { Injectable } from '@angular/core';
import { Subject, BehaviorSubject } from 'rxjs';

/** Tipo de operacion al agregar un piso o techo. */
export type FloorOperation = 'floor' | 'dos-aguas';

/** Event bus central del editor 3D basado en RxJS.
 *  Conecta la toolbar (ActionsModel) con el orquestador (Model3d)
 *  a traves de Subjects y BehaviorSubjects.
 *  Cada accion de la UI dispara un evento que Model3d consume:
 *  - selectCube / raycasterActive: modo colocacion de bloques
 *  - construirMuro: elevar muros de 16 niveles
 *  - decorationActive / addDecoration: modo decoracion
 *  - deleteMode: modo eliminacion multiple
 *  - saveModel / loadModel: persistencia
 *  - addFloor / floorLevel: gestion de pisos y techos
 *  - blockSize: tamano de bloque actual
 *  - opacity: opacidad global */
@Injectable({
  providedIn: 'root'
})
export class CubeSelectionService {
  private selectCubeSubject = new Subject<void>();
  selectCube$ = this.selectCubeSubject.asObservable();

  // Indica si el raycaster está activo para seleccionar cubos
  private raycasterActiveSubject = new BehaviorSubject<boolean>(false);
  raycasterActive$ = this.raycasterActiveSubject.asObservable();

  // Intermediario para construir muro
  private construirMuro = new Subject<void>();
  construirMuro$ = this.construirMuro.asObservable();

  // Tamaño del bloque (full o half)
  private blockSizeSubject = new BehaviorSubject<'full' | 'half'>('full');
  blockSize$ = this.blockSizeSubject.asObservable();

  // Indica si el modo decoración está activo
  private decorationActiveSubject = new BehaviorSubject<boolean>(false);
  decorationActive$ = this.decorationActiveSubject.asObservable();

  // Opacidad para el modo decoración
  private opacitySubject = new BehaviorSubject<number>(1);
  opacity$ = this.opacitySubject.asObservable();

  // Tipo de decoración a agregar
  private addDecoration = new Subject<string>();
  addDecoration$ = this.addDecoration.asObservable();

  // Modo eliminación
  private deleteMode = new Subject<void>();
  deleteMode$ = this.deleteMode.asObservable();

  // Guardar y cargar modelo
  private saveModel = new Subject<void>();
  saveModel$ = this.saveModel.asObservable();

  // Cargar modelo con datos
  private loadModel = new Subject<any>();
  loadModel$ = this.loadModel.asObservable();

  /**
   * Agrega piso o crea techo.
   * Emite 'floor' para crear un piso normal
   * o 'dos-aguas' para crear un techo a dos aguas.
   */
  private addFloorSubject = new Subject<FloorOperation>();
  addFloor$ = this.addFloorSubject.asObservable();

  // Nivel de piso actual
  private floorLevelSubject = new BehaviorSubject<number>(1);
  floorLevel$ = this.floorLevelSubject.asObservable();

  // Solicita la selección de un cubo
  requestSelectCube(): void {
    this.selectCubeSubject.next();
  }

  // Activa o desactiva el raycaster para seleccionar cubos
  setRaycasterActive(active: boolean): void {
    this.raycasterActiveSubject.next(active);
  }

  // Verifica si el raycaster está activo
  isRaycasterActive(): boolean {
    return this.raycasterActiveSubject.value;
  }

  // Solicita construir un muro
  requestConstruirMuro(): void {
    this.construirMuro.next();
  }

  // Activa o desactiva el modo decoración
  setDecorationActive(active: boolean): void {
    this.decorationActiveSubject.next(active);
  }

  // Verifica si el modo decoración está activo
  isDecorationActive(): boolean {
    return this.decorationActiveSubject.value;
  }

  // Establece la opacidad para el modo decoración
  setOpacity(opacity: number): void {
    this.opacitySubject.next(opacity);
  }

  // Obtiene la opacidad actual para el modo decoración
  requestAddDecoration(decorationType: string): void {
    this.addDecoration.next(decorationType);
  }

  // Solicita el modo eliminación
  requestDeleteMode(): void {
    this.deleteMode.next();
  }

  // Establece el tamaño del bloque (full o half)
  setBlockSize(size: 'full' | 'half'): void {
    this.blockSizeSubject.next(size);
  }

  // Obtiene el tamaño actual del bloque
  getBlockSize(): 'full' | 'half' {
    return this.blockSizeSubject.value;
  }

  // Solicita guardar el modelo actual
  requestSaveModel(): void {
    this.saveModel.next();
  }

  /**
   * Solicita agregar un piso normal ('floor')
   * o crear un techo a dos aguas ('dos-aguas').
   * @param operation Tipo de operacion de piso/techo.
   */
  requestAddFloor(operation: FloorOperation = 'floor'): void {
    this.addFloorSubject.next(operation);
  }

  // Solicita cargar un modelo con datos específicos
  requestLoadModel(modelData: any): void {
    this.loadModel.next(modelData);
  }

  // Establece el nivel de piso actual
  setFloorLevel(level: number): void {
    this.floorLevelSubject.next(level);
  }

  // Obtiene el nivel de piso actual
  getFloorLevel(): number {
    return this.floorLevelSubject.value;
  }
}