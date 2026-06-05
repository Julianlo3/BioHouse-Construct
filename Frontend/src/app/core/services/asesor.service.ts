import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, map, forkJoin, of, switchMap, catchError } from 'rxjs';
import { Proyecto, EstadoProyectoEnum } from '../models/proyecto.model';
import { Usuario } from '../models/usuario.model';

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

@Injectable({ providedIn: 'root' })
export class AsesorService {

  private apiUrl = 'http://localhost:8081/api/v1/asesores';
  private apiUrlUsuarios = 'http://localhost:8081/api/v1/usuarios';
  private apiUrlModels = 'http://localhost:8081/api/v1/models';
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

  recargarAsesores(): void {
  this.loadAsesores();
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

  updateAsesor(
  id: number,
  data: {
    nombre: string;
    apellido: string;
    telefono: string;
    departamento: string;
    municipio: string;
  }
): Observable<any> {

  return this.http.put(
    `${this.apiUrl}/${id}`,
    data
  ).pipe(
    tap(() => this.loadAsesores())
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
    return this.http.get<ProyectoAsignadoResponse[]>(`${this.apiUrl}/${asesorId}/proyectos`).pipe(
      map(proyectos => proyectos.map(p => this.mapProyectoAsignado(p)))
    );
  }

  /**
   * Proyectos asignados con datos del cliente (owner del modelado 3D al guardar el proyecto).
   */
  getProyectosAsignadosConClientes(asesorId: number): Observable<Proyecto[]> {
    return forkJoin({
      proyectos: this.getProyectosAsignados(asesorId),
      clientes: this.http.get<Usuario[]>(`${this.apiUrlUsuarios}/clientes`)
    }).pipe(
      switchMap(({ proyectos, clientes }) => this.resolverOwnersYClientes(proyectos, clientes || []))
    );
  }

  private resolverOwnersYClientes(proyectos: Proyecto[], clientes: Usuario[]): Observable<Proyecto[]> {
    const clientesMap = new Map(clientes.map(c => [c.id, c]));
    const sinOwner = proyectos.filter(p => !p.usuarioId || p.usuarioId <= 0);

    if (sinOwner.length === 0) {
      return of(this.aplicarDatosCliente(proyectos, clientesMap));
    }

    return forkJoin(
      sinOwner.map(p =>
        this.http.get<ModelOwnerResponse>(`${this.apiUrlModels}/${p.id}/owner`).pipe(
          map(owner => ({ proyecto: p, ownerId: owner.ownerId })),
          catchError(() => of({ proyecto: p, ownerId: undefined as number | undefined }))
        )
      )
    ).pipe(
      map(results => {
        results.forEach(({ proyecto, ownerId }) => {
          if (ownerId) {
            proyecto.usuarioId = ownerId;
          }
        });
        return this.aplicarDatosCliente(proyectos, clientesMap);
      })
    );
  }

  private aplicarDatosCliente(proyectos: Proyecto[], clientesMap: Map<number, Usuario>): Proyecto[] {
    return proyectos.map(p => {
      const cliente = p.usuarioId ? clientesMap.get(p.usuarioId) : undefined;
      if (!cliente) {
        return p;
      }
      return {
        ...p,
        clienteNombre: cliente.nombre,
        clienteApellido: cliente.apellido,
        clienteEmail: cliente.email,
        clienteTelefono: cliente.telefono
      };
    });
  }

  actualizarEstadoProyecto(proyectoId: number, estado: EstadoProyectoEnum): Observable<Proyecto> {
    return this.http.put<ProyectoAsignadoResponse>(
      `${this.apiUrl}/proyectos/${proyectoId}/estado`,
      { status: estado }
    ).pipe(
      map(proyecto => this.mapProyectoAsignado(proyecto))
    );
  }

  private mapProyectoAsignado(p: ProyectoAsignadoResponse): Proyecto {
    return {
      id: p.id,
      nombre: p.nombre,
      usuarioId: p.usuarioId ?? 0,
      ancho: 0,
      largo: 0,
      numeroPisos: 0,
      puertas: 0,
      ventanas: 0,
      area: 0,
      fecha: '',
      estado: this.mapEstado(p.estado),
      asesorId: p.asesorId,
      clienteNombre: p.clienteNombre,
      clienteApellido: p.clienteApellido,
      clienteEmail: p.clienteEmail,
      clienteTelefono: p.clienteTelefono,
      description: p.description,
      city: p.city,
      department: p.department
    };
  }

  private mapEstado(estado: string): EstadoProyectoEnum {
    const normalizado = (estado || '').toLowerCase();
    if (normalizado.includes('complet')) return EstadoProyectoEnum.COMPLETADO;
    if (normalizado.includes('proceso')) return EstadoProyectoEnum.EN_PROCESO;
    if (normalizado.includes('borrador')) return EstadoProyectoEnum.BORRADOR;
    return EstadoProyectoEnum.PENDIENTE;
  }
}

interface ModelOwnerResponse {
  modelId: number;
  title: string;
  ownerId: number;
  ownerEmail?: string;
}

interface ProyectoAsignadoResponse {
  id: number;
  nombre: string;
  usuarioId?: number;
  estado: string;
  asesorId: number;
  description?: string;
  city?: string;
  department?: string;
  clienteNombre?: string;
  clienteApellido?: string;
  clienteEmail?: string;
  clienteTelefono?: string;
}
