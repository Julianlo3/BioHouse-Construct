import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Proyecto } from '../models/proyecto.model';
import { environment } from '../../../../environment/environment';

@Injectable({ providedIn: 'root' })
export class ProyectoService {

  private apiUrl = `${environment.apiUrl}/v1/models`;

  constructor(private http: HttpClient) {}

  // GET /all — listar todos los proyectos
  getAllProyectos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/all`);
  }

  // POST /user/list — listar proyectos por usuario
  getMisProyectos(userId: number, email: string): Observable<any[]> {
    return this.http.post<any[]>(`${this.apiUrl}/user/list`, { id: userId, email });
  }

  // POST /search — buscar proyecto por id
  getProyecto(id: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/search`, { id });
  }

  // GET /{id}/owner — obtener owner del modelo
  getModelOwner(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}/owner`);
  }

  // POST /save — crear proyecto
  crearProyecto(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/save`, data);
  }

  // PUT /update — actualizar proyecto
  actualizarProyecto(data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/update`, data);
  }

  // PUT /update-state — cambiar estado
  actualizarEstado(id: number, state: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/update-state`, { id, state });
  }

  // DELETE /delete — eliminar proyecto
  eliminarProyecto(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/delete`, { body: { id } });
  }
}
