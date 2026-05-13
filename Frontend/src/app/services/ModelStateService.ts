import { Injectable } from '@angular/core';
import { Model3DResponse, MaterialsResponse, UserRequest } from '../features/model/DTO/dto';
import { Model3dService } from './api-services';
import { AuthService } from '../core/services/auth.service';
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
    owner: { id: 0, username: '', email: '' }
  };

  constructor(
    private apiService: Model3dService,
    private authService: AuthService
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
    this.currentModel.materials = objects.map(obj => ({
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
}