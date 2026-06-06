/** Formato legacy de material/objeto 3D.
 *  Serializa la posicion, rotacion y escala de un objeto Three.js.
 *  Se mantiene para retrocompatibilidad con modelos guardados antes
 *  del formato compacto. Los objetos no cubiertos por wallSegments,
 *  modifications y floors se almacenan aqui (columnas, decoraciones,
 *  bloques raised, etc). */
export interface MaterialsResponse {
  /** Tipo de material: 'block-full' | 'block-half' | 'column' | 'door' | 'window' | 'floor' | 'floor-slab'. */
  typeMaterial: string;
  /** Posicion X en unidades del motor Three.js. */
  positionX: number;
  /** Posicion Y (altura). */
  positionY: number;
  /** Posicion Z. */
  positionZ: number;
  /** Rotacion en X (radianes). */
  rotationX: number;
  /** Rotacion en Y (radianes): 0 = eje Z, PI/2 = eje X. */
  rotationY: number;
  /** Rotacion en Z (radianes). */
  rotationZ: number;
  /** Opacidad del material (0.0 - 1.0). */
  opacity: number;
  /** Ruta del asset/textura asociado. */
  assetPath: string;
  /** Tamano del bloque (solo para typeMaterial block). */
  blockSize?: 'full' | 'half';
  /** Escala en X (opcional, para objetos escalados). */
  scaleX?: number;
  /** Escala en Y. */
  scaleY?: number;
  /** Escala en Z. */
  scaleZ?: number;
  /** Nivel de piso al que pertenece (opcional). */
  floorLevel?: number;
  /** Indica si es el bloque inicial/guia de un piso. */
  isStarterBlock?: boolean;
}