import { Injectable } from '@angular/core';
import { Model3DResponse, MaterialsResponse, UserRequest, WallSegmentDTO, BlockModificationDTO, FloorMetadataDTO } from '../features/model/DTO/dto';
import { Model3dService } from './api-services';
import { AuthService } from '../core/services/auth.service';
import { BlockBuilderService } from './block-builder';
import * as THREE from 'three';

/** Servicio de estado del modelo 3D actual.
 *  Mantiene el modelo que se esta editando (currentModel) y provee
 *  metodos para sincronizar la escena Three.js con los DTOs de la API.
 *  El flujo tipico es:
 *  1. syncFromScene() extrae wallSegments, modifications y floors
 *  2. save() persiste via Model3dService (create o update segun tenga ID)
 *  3. loadModel() carga un modelo existente desde datos de la API */
@Injectable({
  providedIn: 'root'
})
export class ModelStateService {
  private currentModel: Model3DResponse = {
    id: 0,
    title: '',
    description: '',
    city: '',
    department: '',
    materials: [],
    wallSegments: [],
    modifications: [],
    floors: [],
    owner: { id: 0, username: '', email: '' }
  };

  private lastPriceId: number = 0; // ← Rastrear cotización existente

  constructor(
    private apiService: Model3dService,
    private authService: AuthService,
    private blockBuilder: BlockBuilderService
  ) {
    const user = this.authService.getUser();
    if (user) {
      this.currentModel.owner = { id: user.id, username: user.nombre || user.email, email: user.email };
    }
  }

  updateBasicInfo(title: string, desc: string, user: UserRequest) {
    this.currentModel.title = title;
    this.currentModel.description = desc;
    this.currentModel.owner = user;
  }

  syncFromScene(objects: THREE.Object3D[]) {
    // Nuevo formato compacto: extraer segmentos, modificaciones y metadatos de pisos
    const extracted = this.blockBuilder.extractAllFloorsData();
    this.currentModel.wallSegments = extracted.wallSegments;
    this.currentModel.modifications = extracted.modifications;
    this.currentModel.floors = extracted.floors;

    // Formato legacy filtrado: solo lo que los segmentos no cubren
    this.currentModel.materials = objects
      .filter(obj => this.blockBuilder.shouldKeepInMaterials(obj))
      .map(obj => ({
        typeMaterial: obj.userData['typeMaterial'] || 'block',
        positionX: obj.position.x,
        positionY: obj.position.y,
        positionZ: obj.position.z,
        rotationX: obj.rotation.x,
        rotationY: obj.rotation.y,
        rotationZ: obj.rotation.z,
        opacity: obj.userData['opacity'] || 1,
        assetPath: obj.userData['assetPath'] || '',
        blockSize: obj.userData['blockSize'] || 'full',
        scaleX: obj.scale.x,
        scaleY: obj.scale.y,
        scaleZ: obj.scale.z,
        floorLevel: obj.userData['floorLevel'] || 0,
        isStarterBlock: obj.userData['isStarterBlock'] || false
      }));
  }

  save(sceneObjects: THREE.Object3D[]) {
    this.syncFromScene(sceneObjects);
    if (this.currentModel.id > 0) {
      return this.apiService.updateModel(this.currentModel);
    } else {
      return this.apiService.saveModel(this.currentModel);
    }
  }

  loadModel(modelData: Model3DResponse) {
    this.currentModel = modelData;
    // ─── Cargar cotización previa del localStorage si existe ──────────────
    this.loadPriceIdFromStorage();
  }

  getCurrentModel(): Model3DResponse {
    return this.currentModel;
  }

  getMaterials(): MaterialsResponse[] {
    return this.currentModel.materials;
  }

  getWallSegments(): WallSegmentDTO[] {
    return this.currentModel.wallSegments;
  }

  getModifications(): BlockModificationDTO[] {
    return this.currentModel.modifications;
  }

  getFloors(): FloorMetadataDTO[] {
    return this.currentModel.floors;
  }

  // ─── Gestión de Cotización (Price) ─────────────────────────────────────
  
  /**
   * Obtiene la clave de localStorage para este modelo
   */
  private getPriceStorageKey(): string {
    const modelId = this.currentModel.id;
    return `priceId_${modelId}`;
  }

  /**
   * Carga el ID de cotización del localStorage
   */
  private loadPriceIdFromStorage(): void {
    if (this.currentModel.id > 0) {
      const key = this.getPriceStorageKey();
      const storedPriceId = localStorage.getItem(key);
      if (storedPriceId) {
        this.lastPriceId = parseInt(storedPriceId, 10);
        console.warn('📥 Cargando lastPriceId desde localStorage:', this.lastPriceId, 'para modelo ID:', this.currentModel.id);
      } else {
        this.lastPriceId = 0;
        console.warn('📭 No hay cotización previa en localStorage para modelo ID:', this.currentModel.id);
      }
    }
  }

  /**
   * Establece el ID de la última cotización generada para este modelo
   */
  setLastPriceId(priceId: number): void {
    console.warn('💾 Guardando lastPriceId:', priceId, 'para modelo ID:', this.currentModel.id);
    this.lastPriceId = priceId;
    
    // ─── Guardar en localStorage para persistencia ────────────────────────
    if (this.currentModel.id > 0) {
      const key = this.getPriceStorageKey();
      localStorage.setItem(key, priceId.toString());
      console.warn('💾 localStorage actualizado:', key, '=', priceId);
    }
  }

  /**
   * Obtiene el ID de la última cotización generada
   * @returns ID de la cotización o 0 si no existe
   */
  getLastPriceId(): number {
    return this.lastPriceId;
  }

  /**
   * Verifica si existe una cotización para este modelo
   */
  hasExistingPrice(): boolean {
    return this.lastPriceId > 0;
  }

  /**
   * Limpia el ID de cotización (ej: cuando se abre un nuevo modelo)
   */
  clearPriceId(): void {
    const oldId = this.lastPriceId;
    this.lastPriceId = 0;
    
    // ─── Limpiar del localStorage también ────────────────────────────────
    if (this.currentModel.id > 0) {
      const key = this.getPriceStorageKey();
      localStorage.removeItem(key);
      console.warn('🧹 Limpiando lastPriceId: de', oldId, 'a 0 (localStorage también limpiado)');
    } else {
      console.warn('🧹 Reseteando lastPriceId: de', oldId, 'a 0 (sin localStorage porque modelo sin ID)');
    }
  }
}
