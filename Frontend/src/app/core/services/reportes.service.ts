import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { AdminService } from './admin.service';
import { CotizacionService } from './cotizacion.service';
import { environment } from '../../../../environment/environment';

export interface CotizacionMock {
  id: number;
  cliente: string;
  proyecto: string;
  costoTotal: number;
  estado: string;
}

export interface ClienteMock {
  id: number;
  nombre: string;
  departamento: string;
  proyectos: number;
  estado: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReportesService {

  private apiUrl = `${environment.apiUrl}/v1/reportes`;

  constructor(
    private adminService: AdminService,
    private cotizacionService: CotizacionService,
    private http: HttpClient
  ) { }

  // 1. Embudo de Ventas (Cotizaciones por Estado)
  getVentasPorEstado(): Observable<{labels: string[], data: number[], revenue: number[]}> {
    return this.http.get<{labels: string[], data: number[], revenue: number[]}>(`${this.apiUrl}/ventas-por-estado`);
  }

  // 2. Proyectos Más Populares y Rentables
  getProyectosPopulares(): Observable<{labels: string[], data: number[], revenue: number[]}> {
    return this.http.get<{labels: string[], data: number[], revenue: number[]}>(`${this.apiUrl}/proyectos-populares`);
  }

  // 3. Distribución Geográfica de Clientes
  getDistribucionGeografica(): Observable<{labels: string[], data: number[]}> {
    return this.http.get<{labels: string[], data: number[]}>(`${this.apiUrl}/distribucion-geografica`);
  }

  // 4. Engagement (Actividad)
  getEngagementClientes(): Observable<{activos: number, inactivos: number, totalProyectos: number}> {
    return this.http.get<{activos: number, inactivos: number, totalProyectos: number}>(`${this.apiUrl}/engagement`);
  }

  // NUEVOS REPORTES DESACOPLADOS

  getClientesSemana(): Observable<any[]> {
    // Apunta al microservicio de usuarios a través del Gateway
    return this.http.get<any[]>(`${environment.apiUrl}/v1/usuarios/stats/clientes-semana`);
  }

  getProyectosStats(): Observable<{totalProyectos: number, regionTop: string, promedioArea?: number, promedioPrecio?: number}> {
    // Apunta al monolito a través del Gateway
    return this.http.get<{totalProyectos: number, regionTop: string, promedioArea?: number, promedioPrecio?: number}>(`${this.apiUrl}/proyectos-stats`);
  }
}
