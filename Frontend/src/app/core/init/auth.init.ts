import { inject } from '@angular/core';
import { AuthService as Auth0Service } from '@auth0/auth0-angular';
import { AuthService } from '../services/auth.service';

export function authInitializer() {
  return async () => {

    // 🔥 ESTA LÍNEA ES LA CLAVE
    inject(AuthService); // 👈 fuerza inicialización

  };
}
