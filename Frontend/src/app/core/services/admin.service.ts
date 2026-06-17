import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Usuario } from '../models/usuario.model';
import { Cotizacion } from '../models/cotizacion.model';
import { MaterialPrice } from '../models/material.model';
import { Model3DResponseUnique } from '../../features/model/DTO/dto';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../../environment/environment';

@Injectable({ providedIn: 'root' })
export class AdminService {

  private apiUrl = `${environment.apiUrl}/v1/usuarios`;
  private apiUrlAsesor = `${environment.apiUrl}/v1/asesores`;
  private apiUrlCotizaciones = `${environment.apiUrl}/v1/models/price`;
  private apiUrlMaterials = `${environment.apiUrl}/v1/materials`;
  private apiUrlReportes = `${environment.apiUrl}/v1/reportes`;
  private apiUrlModels = `${environment.apiUrl}/v1/models`;

  private departamentosCache: any[] | null = null;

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

  crearAsesor(data: { nombre: string; apellido: string; email: string; telefono: string; departamento: string; municipio: string }): Observable<Usuario> {
    return this.http.post<Usuario>(`${this.apiUrl}/registro-asesor`, data).pipe(
    );
  }

  // PROYECTOS
  getAllProyectos(): Observable<Model3DResponseUnique[]> {
    return this.http.get<Model3DResponseUnique[]>(`${this.apiUrlModels}/all`);
  }

  getDepartamentos(): Observable<any[]> {
    if (this.departamentosCache) {
      return of(this.departamentosCache);
    }
    return this.http
      .get<any[]>('https://api-colombia.com/api/v1/Department')
      .pipe(tap(data => this.departamentosCache = data));
  }

}
