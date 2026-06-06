/** Modificacion individual de un bloque fuera del sistema de segmentos.
 *  Se usa para bloques anadidos que no forman parte de un segmento recto
 *  (ej: bloques sueltos, rellenos) y para bloques eliminados por el usuario
 *  dentro de segmentos (ej: rotura de pared). */
export interface BlockModificationDTO {
  /** Tipo de modificacion: 'deleted' (bloque eliminado) | 'added' (bloque anadido). */
  type: string;
  /** Coordenada X del bloque en el sistema Three.js. */
  positionX: number;
  /** Coordenada Y del bloque (altura). */
  positionY: number;
  /** Coordenada Z del bloque. */
  positionZ: number;
  /** Tamano del bloque: 'full' | 'half'. */
  blockSize: string;
  /** Rotacion en Y (radianes): 0 para eje Z, PI/2 para eje X. */
  rotationY: number;
  /** Nivel de piso al que pertenece (1-based). */
  floorLevel: number;
}
