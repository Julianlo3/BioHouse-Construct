/** DTO basico de usuario para asociar modelos y requests. */
export interface UserRequest {
    /** ID del usuario en el sistema. */
    id: number;
    /** Nombre de usuario o nombre completo. */
    username: string;
    /** Correo electronico del usuario. */
    email: string;
}