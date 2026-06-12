import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { forkJoin } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { AsignacionDTO, AsignarProyectoRequest } from '../models/asignacion.model';
import { Asesor } from '../models/asesor.model';
import { Proyecto } from '../models/proyecto.model';
import { environment } from '../../../../environment/environment';

@Injectable({ providedIn: 'root' })
export class AsesorService {

  private apiUrl = `${environment.apiUrl}/v1/asesores`;

  constructor(private http: HttpClient) {}

  getAsesores(): Observable<Asesor[]> {
    return this.http.get<any[]>(`${this.apiUrl}/listarAsesores`).pipe(
      map(asesores => asesores.map(a => ({
        id: a.id,
        nombre: a.nombre,
        apellido: a.apellido,
        correo: a.correo || a.email || '',
        telefono: a.telefono,
        departamento: a.departamento || '',
        municipio: a.municipio || '',
        clientes: a.clientes || [],
        estado: a.estado === true ? 'activo' : 'inactivo'
      } as Asesor)))
    );
  }

  getAsesorById(id: number): Observable<Asesor> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(a => ({
        id: a.id,
        nombre: a.nombre,
        apellido: a.apellido,
        correo: a.correo || a.email || '',
        telefono: a.telefono,
        departamento: a.departamento || '',
        municipio: a.municipio || '',
        clientes: a.clientes || [],
        estado: a.estado === true ? 'activo' : 'inactivo'
      } as Asesor))
    );
  }

  updateAsesor(id: number, data: {
    nombre: string;
    apellido: string;
    telefono: string;
    departamento: string;
    municipio: string;
  }): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, data);
  }

  cambiarEstadoAsesor(id: number, estado: boolean): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/estado?estado=${estado}`, {});
  }

  getProyectosAsignados(asesorId: number): Observable<AsignacionDTO[]> {
    return this.http.get<AsignacionDTO[]>(`${this.apiUrl}/${asesorId}/proyectos`);
  }

  getAsignacionesActivas(): Observable<AsignacionDTO[]> {
    return this.http.get<AsignacionDTO[]>(`${this.apiUrl}/asignaciones`);
  }

  asignarAsesorAProyecto(request: AsignarProyectoRequest): Observable<AsignacionDTO> {
    return this.http.post<AsignacionDTO>(`${this.apiUrl}/asignaciones`, request);
  }

  desasignarAsesorDeProyecto(proyectoId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/asignaciones/proyecto/${proyectoId}`);
  }

  private modelsUrl = `${environment.apiUrl}/v1/models`;
  private usuariosUrl = `${environment.apiUrl}/v1/usuarios`;

  private modelosCache: any[] | null = null;
  private clientesCache: any[] | null = null;

  private getModelos(): Observable<any[]> {
    if (this.modelosCache) return of(this.modelosCache);
    return this.http.get<any[]>(`${this.modelsUrl}/all`).pipe(
      tap(data => this.modelosCache = data)
    );
  }

  private getClientes(): Observable<any[]> {
    if (this.clientesCache) return of(this.clientesCache);
    return this.http.get<any[]>(`${this.usuariosUrl}/clientes`).pipe(
      tap(data => this.clientesCache = data)
    );
  }

  getProyectosAsignadosConClientes(asesorId: number): Observable<Proyecto[]> {
    return forkJoin({
      asignaciones: this.getProyectosAsignados(asesorId),
      modelos: this.getModelos(),
      clientes: this.getClientes()
    }).pipe(
      map(({ asignaciones, modelos, clientes }) => {
        return asignaciones.map(asig => {
          const modelo = modelos.find(m => m.id === asig.proyectoId);
          const cliente = clientes.find(c => Number(c.id) === Number(modelo?.ownerId));
          return {
            id: asig.proyectoId,
            nombre: modelo?.title || `Proyecto #${asig.proyectoId}`,
            usuarioId: modelo?.ownerId || asig.clienteId || 0,
            ancho: 0,
            largo: 0,
            numeroPisos: 0,
            puertas: 0,
            ventanas: 0,
            area: 0,
            fecha: asig.fechaAsignacion || '',
            estado: modelo?.state || asig.estado,
            asesorId,
            clienteNombre: cliente?.nombre || '',
            clienteApellido: cliente?.apellido || '',
            clienteEmail: cliente?.correo || cliente?.email || '',
            clienteTelefono: cliente?.telefono || '',
            description: modelo?.description || '',
            city: modelo?.city || '',
            department: modelo?.department || ''
          } as Proyecto;
        });
      })
    );
  }

  actualizarEstadoProyecto(id: number, estado: string): Observable<any> {
    return this.http.put(`${this.modelsUrl}/update-state`, { id, state: estado });
  }
}
