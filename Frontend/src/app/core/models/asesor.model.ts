export interface AsesorBasico {
  id: number;
  nombre: string;
  apellido: string;
  email?: string;
  telefono?: string;
}

export interface ClienteAsesor {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
}

export interface Asesor {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  departamento: string;
  municipio: string;
  clientes: ClienteAsesor[];
  estado: 'activo' | 'inactivo';
}
