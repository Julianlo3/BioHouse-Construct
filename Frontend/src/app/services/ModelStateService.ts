import { Injectable } from '@angular/core';
import { Model3DResponse, MaterialsResponse, UserRequest, WallSegmentDTO, BlockModificationDTO, FloorMetadataDTO } from '../features/model/DTO/dto';
import { Model3dService } from './api-services';
import { AuthService } from '../core/services/auth.service';
import { BlockBuilderService } from './block-builder';
import * as THREE from 'three';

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
}
