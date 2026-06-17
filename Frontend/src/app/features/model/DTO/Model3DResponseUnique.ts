/** Version simplificada de Model3DResponse para listados.
 *  Contiene solo la informacion basica sin los datos completos del modelo. */
export interface Model3DResponseUnique {
  /** ID del modelo. */
  id: number;
  /** Titulo del proyecto. */
  title: string;
  /** Descripcion del proyecto. */
  description: string;
  /** Ciudad de ubicacion. */
  city: string;
  /** Departamento de Colombia. */
  department: string;
  ownerId?: number;
  state?: string;
}