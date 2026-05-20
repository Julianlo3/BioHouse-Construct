import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Usuario } from '../models/usuario.model';
import { Cotizacion } from '../models/cotizacion.model';
import { Material } from '../models/material.model';

@Injectable({ providedIn: 'root' })
export class AdminService {

  private apiUrl = 'http://localhost:8081/api/v1/usuarios';
  private apiUrlAsesor = 'http://localhost:8081/api/v1/asesores';
  private apiUrlCotizaciones = 'http://localhost:8081/api/v1/cotizaciones';
  private apiUrlMaterials = 'http://localhost:8081/api/v1/materials';
  private apiUrlReportes = 'http://localhost:8081/api/v1/reportes';

  constructor(private http: HttpClient) {}

  getPerfil(id : number): Observable<Usuario> {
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
    return this.http.put<Usuario>(`${this.apiUrl}/${id}/estado?estado=${estado}`,{});
  }

  // COTIZACIONES
  getAllCotizaciones(): Observable<Cotizacion[]> {
    return this.http.get<Cotizacion[]>(`${this.apiUrlCotizaciones}`);
  }

  getRecentQuotations(): Observable<Cotizacion[]> {
    return this.http.get<Cotizacion[]>(`${this.apiUrlCotizaciones}/recientes`);
  }

  // MATERIALES / PRECIOS
  getMateriales(): Observable<Material[]> {
    return this.http.get<Material[]>(`${this.apiUrlMaterials}`);
  }

  actualizarPrecio(id: number, precio: number): Observable<Material> {
    return this.http.put<Material>(`${this.apiUrlMaterials}/${id}`, { precio });
  }

  //ASESORES
  getAsesores(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(`${this.apiUrlAsesor}/listarAsesores`);
  }

  crearAsesor(data: { nombre: string; apellido: string; email: string; telefono: string }): Observable<Usuario> {
    return this.http.post<Usuario>(`${this.apiUrl}/registro-asesor`, data);
  }
}
