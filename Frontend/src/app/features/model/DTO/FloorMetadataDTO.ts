/** Metadatos de un piso en el formato compacto de guardado.
 *  Cada piso puede tener muros construidos (16 niveles de bloques),
 *  losa de suelo y losa de techo. El area se calcula con el algoritmo
 *  wall-follower y se almacena en metros cuadrados reales. */
export interface FloorMetadataDTO {
  /** Numero de piso (1-based, maximo 5). */
  level: number;
  /** Indica si los muros de este piso han sido elevados (16 niveles). */
  wallsBuilt: boolean;
  /** Indica si existe losa de suelo calculada. */
  hasFloorSlab: boolean;
  /** Indica si existe losa de techo (entrepiso superior). */
  hasCeilingSlab: boolean;
  /** Tipo de techo: 'dos-aguas' | null (null = techo plano/ninguno). */
  roofType: string | null;
  /** Opacidad del piso (0.2 - 1.0). */
  opacity: number;
  /** Area en metros cuadrados reales. */
  area: number;
}
