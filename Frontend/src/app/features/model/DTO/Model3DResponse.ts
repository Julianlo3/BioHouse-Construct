import { MaterialsResponse } from "./MaterialsResponse";
import { UserRequest } from "./UserRequest";
import { WallSegmentDTO } from "./WallSegmentDTO";
import { BlockModificationDTO } from "./BlockModificationDTO";
import { FloorMetadataDTO } from "./FloorMetadataDTO";

/** Respuesta completa del modelo 3D desde la API.
 *  Contiene tanto el formato compacto (wallSegments, modifications, floors)
 *  como el formato legacy (materials) para retrocompatibilidad. */
export interface Model3DResponse {
    /** ID del modelo (0 si es nuevo, >0 si ya existe en BD). */
    id: number;
    /** Titulo del proyecto. */
    title: string;
    /** Descripcion del proyecto. */
    description: string;
    /** Ciudad de ubicacion del proyecto. */
    city: string;
    /** Departamento de Colombia del proyecto. */
    department: string;
    /** Formato legacy: lista plana de materiales/objetos 3D. */
    materials: MaterialsResponse[];
    /** Formato compacto: segmentos de pared. */
    wallSegments: WallSegmentDTO[];
    /** Formato compacto: modificaciones (bloques anadidos/eliminados). */
    modifications: BlockModificationDTO[];
    /** Formato compacto: metadatos de pisos. */
    floors: FloorMetadataDTO[];
    /** Dueno del modelo. */
    owner: UserRequest;
}
