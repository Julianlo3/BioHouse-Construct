import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Usuario } from '../models/usuario.model';
import { Cotizacion } from '../models/cotizacion.model';
import { MaterialPrice } from '../models/material.model';
import { Proyecto } from '../models/proyecto.model';
import { Model3DResponseUnique } from '../../features/model/DTO/dto';

@Injectable({ providedIn: 'root' })
export class AdminService {

  private apiUrl = 'http://localhost:8081/api/v1/usuarios';
  private apiUrlAsesor = 'http://localhost:8081/api/v1/asesores';
  private apiUrlCotizaciones = 'http://localhost:8081/api/v1/models/price';
  private apiUrlMaterials = 'http://localhost:8081/api/v1/materials';
  private apiUrlReportes = 'http://localhost:8081/api/v1/reportes';
  private apiUrlModels = 'http://localhost:8081/api/v1/models'; // Endpoint de proyectos del monolito

  constructor(private http: HttpClient) { }

  getPerfil(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.apiUrl}/${id}`);
  }

  // STATS
  getStats(): Observable<any> {
    return this.http.get<any>(`${this.apiUrlReportes}/stats`);
  }

  // USUARIOS
  getClientes(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(`${this.apiUrl}/clientes`);
  }

  cambiarEstadoUsuario(id: number, estado: boolean): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.apiUrl}/${id}/estado?estado=${estado}`, {});
  }

  // COTIZACIONES
  getAllCotizaciones(): Observable<Cotizacion[]> {
    return this.http.get<any[]>(`${this.apiUrlCotizaciones}`).pipe(
      map(responses => responses.map(res => this.mapToCotizacion(res)))
    );
  }

  getRecentQuotations(): Observable<Cotizacion[]> {
    // Currently backend doesn't have /recientes, so we fetch all and let components slice it
    return this.getAllCotizaciones();
  }

  private mapToCotizacion(res: any): Cotizacion {
    // Definir un enum temporal si no está importado o mapear directamente
    return {
      id: res.idPrice,
      estructuraId: res.idModel,
      usuarioId: res.idClient,
      totalMateriales: res.areas ? res.areas.length : 0,
      costoTotal: res.priceTotal,
      fecha: res.createdAt ? res.createdAt.toString() : new Date().toISOString(),
      estado: res.estado || 'Pendiente'
    } as Cotizacion;
  }

  // MATERIALES / PRECIOS (monolito → material_price)
  getPreciosMateriales(): Observable<MaterialPrice[]> {
    return this.http.get<MaterialPrice[]>(`${this.apiUrlMaterials}`);
  }

  getPrecioPorTipo(type: string): Observable<MaterialPrice> {
    return this.http.get<MaterialPrice>(`${this.apiUrlMaterials}/${type}`);
  }

  actualizarPrecio(uuid: string, body: { typeMaterial: string; description: string; price: number }): Observable<MaterialPrice> {
    return this.http.put<MaterialPrice>(`${this.apiUrlMaterials}/${uuid}`, body);
  }

  //ASESORES
  getAsesores(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(`${this.apiUrlAsesor}/listarAsesores`);
  }

  crearAsesor(data: { nombre: string; apellido: string; email: string; telefono: string }): Observable<Usuario> {
    return this.http.post<Usuario>(`${this.apiUrl}/registro-asesor`, data);
  }

  // PROYECTOS
  getAllProyectos(): Observable<Model3DResponseUnique[]> {
    return this.http.get<Model3DResponseUnique[]>(`${this.apiUrlModels}/all`);
  }

  getAsignacionesActivas(): Observable<AsignacionProyecto[]> {
    return this.http.get<AsignacionProyecto[]>(`${this.apiUrlAsesor}/asignaciones`);
  }

  asignarAsesorAProyecto(payload: AsignarProyectoRequest): Observable<AsignacionProyecto> {
    return this.http.post<AsignacionProyecto>(`${this.apiUrlAsesor}/asignaciones`, payload);
  }

  desasignarAsesorDeProyecto(proyectoId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrlAsesor}/asignaciones/proyecto/${proyectoId}`);
  }

  actualizarEstadoModelo(proyectoId: number, state: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrlModels}/update-state`, { id: proyectoId, state });
  }
}

export interface AsignacionProyecto {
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
  title?: string;
  description?: string;
  city?: string;
  department?: string;
  status?: string;
  clienteNombre?: string;
  clienteApellido?: string;
  clienteEmail?: string;
  clienteTelefono?: string;
}
