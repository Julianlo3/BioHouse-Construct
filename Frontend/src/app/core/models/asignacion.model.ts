export interface AsignacionDTO {
  id: number;
  asesorId: number;
  proyectoId: number;
  clienteId?: number;
  fechaAsignacion?: string;
  estado: string;
}

export interface AsignarProyectoRequest {
  asesorId: number;
  proyectoId: number;
  clienteId?: number;
}
