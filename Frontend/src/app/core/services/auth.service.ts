import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService as Auth0Service } from '@auth0/auth0-angular';
import { BehaviorSubject, filter, switchMap, take, tap } from 'rxjs';
import { Usuario } from '../models/usuario.model';
import { Router } from '@angular/router';
import { environment } from '../../../../environment/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = `${environment.apiUrl}/v1/usuarios`;

  //  Estado global reactivo
  private userSubject = new BehaviorSubject<Usuario | null>(null);
  user$ = this.userSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(true);
loading$ = this.loadingSubject.asObservable();

  constructor(
    private http: HttpClient,
    private auth0: Auth0Service,
    private router: Router
  ) {
    this.initAuthFlow(); //  AUTO SINCRONIZACIÓN
  }

  // --------------------------------------------------
  //  FLUJO AUTOMÁTICO (ESTO ES LA CLAVE)
  // --------------------------------------------------
private initAuthFlow() {
  this.auth0.isLoading$.pipe(
    filter(loading => !loading),
    take(1),
    switchMap(() => this.auth0.isAuthenticated$.pipe(take(1))),
    tap(isAuth => {
      if (!isAuth) {
        this.loadingSubject.next(false);
      }
    }),
    filter(isAuth => isAuth === true),
    switchMap(() => this.sincronizarUsuario())
  ).subscribe({
    next: (user) => {
      this.userSubject.next(user);
      this.loadingSubject.next(false);
      if (!user.nombre || !user.apellido || !user.telefono) {
        this.router.navigate(['/register']);
      } else {
        this.redirectByRole(user);
      }
    },
    error: (err) => {
      this.loadingSubject.next(false);
      if (err.status === 409) {
        this.auth0.logout({
          logoutParams: { returnTo: window.location.origin + '?error=email_duplicado' }
        });
      } else {
        this.router.navigate(['/']);
      }
    }
  });
}

  // --------------------------------------------------
  //  SINCRONIZAR CON BACKEND
  // --------------------------------------------------
  sincronizarUsuario() {
    return this.auth0.user$.pipe(
      filter(user => !!user), // asegurarse que exista
      take(1),
      switchMap(user => {

      const dto = {
        email: user?.email || user?.name,
        nombre: user?.given_name || user?.nickname || '',
        apellido: user?.family_name || '',
        imagenUrl: user?.picture,
        telefono: user?.phone_number || null
      };

        return this.http.post<Usuario>(`${this.apiUrl}/sincronizar`, dto);
      }),
      tap(user => {
        this.userSubject.next(user); // actualizar estado
      })
    );
  }

  // --------------------------------------------------
  // 🔐 GET USER ACTUAL (sincrónico)
  // --------------------------------------------------
  getUser(): Usuario | null {
    return this.userSubject.value;
  }

  // --------------------------------------------------
  // 🔐 HELPERS DE ROLES (para guards)
  // --------------------------------------------------
  isAdmin(): boolean {
    return this.userSubject.value?.role === 'ADMIN';
  }

  isAsesor(): boolean {
    return this.userSubject.value?.role === 'ASESOR';
  }

  isCliente(): boolean {
    return this.userSubject.value?.role === 'CLIENTE';
  }

  // --------------------------------------------------
  // 🚪 LOGOUT
  // --------------------------------------------------
logout() {
  this.userSubject.next(null);
  this.auth0.logout({
    logoutParams: {
      returnTo: window.location.origin // regresa a tu app limpio
    }
  });
}


  public redirectByRole(user: any) {
  if (user.role === 'ADMIN') {
    this.router.navigate(['/admin/dashboard']);
  } else if (user.role === 'ASESOR') {
    this.router.navigate(['/asesor/dashboard']);
  } else {
    this.router.navigate(['/client/dashboard']);
  }
}

completarPerfil(data: any) {
  return this.http.put<Usuario>(`${this.apiUrl}/completar-perfil`, data)
    .pipe(
      tap(user => {
        // 🔥 actualiza estado global
        this.userSubject.next(user);
      })
    );
}

login() {
  this.auth0.loginWithRedirect({
  });
}

// Expón si el usuario es de Google
isGoogleUser(): boolean {
  // El sub de Auth0 para Google empieza con 'google-oauth2|'
  return this.userSubject.value?.auth0Id?.startsWith('google-oauth2|') ?? false;
}

// Expón los datos de Auth0 directamente (nombre, apellido ya resueltos)
getAuth0Profile(): { nombre: string; apellido: string } {
  const u = this.auth0; // ya lo tienes inyectado
  // Los guardaste en sincronizarUsuario(), pero también los tienes en el Usuario sincronizado
  const user = this.userSubject.value;
  return {
    nombre: user?.nombre ?? '',
    apellido: user?.apellido ?? ''
  };
}

}
