import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Usuario } from '../models/usuario.model';
import { environment } from '../../../../environment/environment';

@Injectable({ providedIn: 'root' })
export class ClienteService {

  private apiUrl = `${environment.apiUrl}/v1/usuarios`;

  constructor(private http: HttpClient) {}

  getPerfil(id : number): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.apiUrl}/${id}`);
  }

  actualizarPerfil(data: { nombre: string; apellido: string; telefono: string }): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.apiUrl}/actualizar-perfil`, data);
  }

  cambiarPassword(): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/recuperar-contrasena`, {});
  }
}
