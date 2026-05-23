export interface WallSegmentDTO {
  startX: number;
  startZ: number;
  direction: string;   // '+x' | '-x' | '+z' | '-z'
  blockCount: number;
  blockSize: string;    // 'full' | 'half'
  floorLevel: number;
}
