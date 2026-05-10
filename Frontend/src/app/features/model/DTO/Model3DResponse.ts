import { MaterialsResponse } from "./MaterialsResponse";
import { UserRequest } from "./UserRequest";

export interface Model3DResponse {
    id: number;
    title: string;
    description: string;
    city: string;
    department: string;
    materials: MaterialsResponse[];
    owner: UserRequest;
}