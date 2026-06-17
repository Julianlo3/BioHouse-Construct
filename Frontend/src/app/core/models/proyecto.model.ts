export interface Proyecto {
  id: number;
  nombre: string;
  usuarioId: number;
  ancho: number;
  largo: number;
  numeroPisos: number;
  puertas: number;
  ventanas: number;
  area: number;
  fecha: string;
  estado: EstadoProyectoEnum;
  asesorId?: number;
<<<<<<< HEAD
}

export enum EstadoProyectoEnum {
  PENDIENTE  = 'Pendiente',
  EN_PROCESO = 'En proceso',
  COMPLETADO = 'Completado',
  BORRADOR   = 'Borrador'
=======
  clienteNombre?: string;
  clienteApellido?: string;
  clienteEmail?: string;
  clienteTelefono?: string;
  description?: string;
  city?: string;
  department?: string;
}

export enum EstadoProyectoEnum {
  PENDIENTE = 'Pendiente',
  EN_CONTACTO = 'En contacto',
  EN_NEGOCIACION = 'En negociación',
  CERRADO = 'Cerrado',
  RECHAZADO = 'Rechazado'
>>>>>>> main
}