/** Segmento recto de pared en el formato compacto de guardado.
 *  Representa una serie de bloques consecutivos alineados en una direccion.
 *  Maximo 6 bloques por segmento (limite de integridad estructural).
 *  Bloques contiguos en direccion opuesta, o con huecos, generan segmentos separados. */
export interface WallSegmentDTO {
  /** Coordenada X del primer bloque del segmento (origen). */
  startX: number;
  /** Coordenada Z del primer bloque del segmento (origen). */
  startZ: number;
  /** Direccion de construccion del segmento: '+x' | '-x' | '+z' | '-z'. */
  direction: string;
  /** Cantidad de bloques en el segmento (maximo 6 para bloques full, 12 para half). */
  blockCount: number;
  /** Tamano de bloque: 'full' (3.0 unidades) | 'half' (1.5 unidades). */
  blockSize: string;
  /** Nivel de piso al que pertenece el segmento (1-based). */
  floorLevel: number;
}
