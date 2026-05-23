import { MaterialsResponse } from "./MaterialsResponse";
import { UserRequest } from "./UserRequest";
import { WallSegmentDTO } from "./WallSegmentDTO";
import { BlockModificationDTO } from "./BlockModificationDTO";
import { FloorMetadataDTO } from "./FloorMetadataDTO";

export interface Model3DResponse {
    id: number;
    title: string;
    description: string;
    city: string;
    department: string;
    materials: MaterialsResponse[];
    wallSegments: WallSegmentDTO[];
    modifications: BlockModificationDTO[];
    floors: FloorMetadataDTO[];
    owner: UserRequest;
}
