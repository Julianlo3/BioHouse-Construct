import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { filter, take, map } from 'rxjs/operators'; // ✅ ESTA LÍNEA

export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.user$.pipe(
    filter(user => user !== null),
    take(1),
    map(user => {
      if (user?.role === 'ADMIN') return true;

      router.navigate(['/']);
      return false;
    })
  );
};

export const clienteGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.user$.pipe(
    filter(user => user !== null),
    take(1),
    map(user => {
      if (user?.role === 'CLIENTE') return true;

      router.navigate(['/']);
      return false;
    })
  );
};
