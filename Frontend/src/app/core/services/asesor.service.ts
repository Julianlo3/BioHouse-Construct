import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, map } from 'rxjs';
import { Proyecto } from '../models/proyecto.model';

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
  departamento?: string;
  municipio?: string;
  clientes: ClienteAsesor[];
  estado: 'activo' | 'inactivo';
}

@Injectable({ providedIn: 'root' })
export class AsesorService {

  private apiUrl = 'http://localhost:8081/api/v1/asesores';
  private asesoresSubject = new BehaviorSubject<Asesor[]>([]);
  asesores$ = this.asesoresSubject.asObservable();

  constructor(private http: HttpClient) {
    // Cargar asesores al inicializar el servicio
    this.loadAsesores();
  }

  private loadAsesores(): void {
    this.http.get<any[]>(`${this.apiUrl}/listarAsesores`)
      .subscribe({
        next: (asesores) => {
          const mapeados = asesores.map(a => ({
            id: a.id,
            nombre: a.nombre,
            apellido: a.apellido,
            correo: a.correo,
            telefono: a.telefono,
            departamento: a.departamento || '',
            municipio: a.municipio || '',
            clientes: a.clientes || [],
            estado: a.estado === true ? 'activo' : 'inactivo'
          } as Asesor));
          this.asesoresSubject.next(mapeados);
        },
        error: (err) => {
          console.error('Error cargando asesores:', err);
          this.asesoresSubject.next([]);
        }
      });
  }

  getAsesores(): Observable<Asesor[]> {
    return this.asesores$;
  }

  getAsesoresSync(): Asesor[] {
    return this.asesoresSubject.value;
  }

  getAsesorById(id: number): Observable<Asesor> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(a => ({
        id: a.id,
        nombre: a.nombre,
        apellido: a.apellido,
        correo: a.correo,
        telefono: a.telefono,
        departamento: a.departamento || '',
        municipio: a.municipio || '',
        clientes: a.clientes || [],
        estado: a.estado === true ? 'activo' : 'inactivo'
      } as Asesor))
    );
  }

  cambiarEstadoAsesor(id: number, estado: boolean): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/estado?estado=${estado}`, {}).pipe(
      tap(() => this.loadAsesores())
    );
  }

  addAsesor(asesor: Asesor): void {
    // Las creaciones de asesores se hacen a través del AdminService
    // ya que es un endpoint de `/api/v1/usuarios/registro-asesor`
  }

  updateAsesor(id: number, asesor: Partial<Asesor>): void {
    // Los updates de asesores se realizan a través del endpoint correspondiente
  }

  deleteAsesor(id: number): void {
    // Las eliminaciones se realizan a través del endpoint correspondiente
  }

  // ASIGNAR CLIENTE A ASESOR
  assignClienteToAsesor(asesorId: number, cliente: ClienteAsesor): void {
    // Esta funcionalidad requeriría un endpoint específico en el backend
  }

  // DESASIGNAR CLIENTE DE ASESOR
  unassignClienteFromAsesor(asesorId: number, clienteId: number): void {
    // Esta funcionalidad requeriría un endpoint específico en el backend
  }

  // OBTENER PROYECTOS ASIGNADOS
  getProyectosAsignados(asesorId: number): Observable<Proyecto[]> {
    // Este endpoint debería ser implementado en el backend
    return this.http.get<Proyecto[]>(`${this.apiUrl}/${asesorId}/proyectos`);
  }
}
