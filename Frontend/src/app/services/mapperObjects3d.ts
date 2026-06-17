import * as THREE from 'three';
import { MaterialsResponse } from '../features/model/DTO/dto';

/** Utilidad estatica para convertir objetos Three.js a DTOs de la API. */
export class ModelMapper {
  /**
   * Convierte un objeto 3D de Three.js a un MaterialsResponse DTO.
   */
  static toMaterialsResponse(object: THREE.Object3D): MaterialsResponse {
    return {
      typeMaterial: object.userData['typeMaterial'] || 'default',
      positionX: object.position.x,
      positionY: object.position.y,
      positionZ: object.position.z,
      rotationX: object.rotation.x,
      rotationY: object.rotation.y,
      rotationZ: object.rotation.z,
      opacity: (object as any).material?.opacity || 1,
      assetPath: object.userData['assetPath'] || ''
    };
  }
}