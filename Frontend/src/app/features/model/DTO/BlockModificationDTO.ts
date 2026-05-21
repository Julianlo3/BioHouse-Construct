export interface BlockModificationDTO {
  type: string;           // 'deleted' | 'added'
  positionX: number;
  positionY: number;
  positionZ: number;
  blockSize: string;      // 'full' | 'half'
  rotationY: number;
  floorLevel: number;
}
