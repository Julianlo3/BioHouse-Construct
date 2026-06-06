/** Request para busqueda de modelos por ID o terminos de busqueda. */
export interface Model3DRequest {
  /** ID del modelo a buscar. */
  id: number;
  /** Titulo para busqueda parcial. */
  title: string;
  /** Descripcion para busqueda parcial. */
  description: string;
}