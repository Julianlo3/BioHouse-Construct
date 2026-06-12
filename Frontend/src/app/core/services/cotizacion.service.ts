import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Cotizacion, EstadoCotizacionEnum } from '../models/cotizacion.model';
import { environment } from '../../../../environment/environment';

@Injectable({ providedIn: 'root' })
export class CotizacionService {

  private apiUrl = `${environment.apiUrl}/v1/models/price`;

  constructor(private http: HttpClient) {}

  getMisCotizaciones(): Observable<Cotizacion[]> {
    return this.http.get<any[]>(this.apiUrl).pipe(
      map(responses => responses.map(res => this.mapToCotizacion(res)))
    );
  }

  getCotizacion(id: number): Observable<Cotizacion> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(res => this.mapToCotizacion(res))
    );
  }

  generarCotizacion(proyectoId: number): Observable<Cotizacion> {
    return this.http.post<any>(`${this.apiUrl}/generar/${proyectoId}`, {}).pipe(
      map(res => this.mapToCotizacion(res))
    );
  }

  guardarCotizacion(data: Partial<Cotizacion>): Observable<Cotizacion> {
    return this.http.post<any>(this.apiUrl, data).pipe(
      map(res => this.mapToCotizacion(res))
    );
  }

  cambiarEstado(id: number, estado: string): Observable<Cotizacion> {
    return this.http.put<any>(`${this.apiUrl}/${id}/estado`, { estado }).pipe(
      map(res => this.mapToCotizacion(res))
    );
  }

  private mapToCotizacion(res: any): Cotizacion {
    return {
      id: res.idPrice,
      estructuraId: res.idModel,
      usuarioId: res.idClient,
      totalMateriales: res.areas ? res.areas.length : 0,
      costoTotal: res.priceTotal,
      fecha: res.createdAt ? res.createdAt.toString() : new Date().toISOString(),
      estado: res.estado as EstadoCotizacionEnum || EstadoCotizacionEnum.PENDIENTE
    };
  }
}