import { ApplicationConfig, APP_INITIALIZER } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAuth0, authHttpInterceptorFn } from '@auth0/auth0-angular';

import { routes } from './app.routes';
import { authInitializer } from './core/init/auth.init';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { environment } from '../../environment/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideCharts(withDefaultRegisterables()),
    // 🔹 Router
    provideRouter(routes),

    // 🔹 HTTP + interceptor de Auth0
    provideHttpClient(
      withInterceptors([authHttpInterceptorFn])
    ),

    // 🔹 Configuración Auth0
    provideAuth0({
      domain: 'dev-vq65v0hxzkvb44f0.us.auth0.com',
      clientId: 'iijzpeh7WOAYa4eHNc7QNSfgoGCn7Nvb',

      useRefreshTokens: true,
      cacheLocation: 'localstorage',

      authorizationParams: {
        redirect_uri: window.location.origin,
        audience: 'https://BioHouse.com',
        scope: 'openid profile email'
      },

      // 🔥 IMPORTANTE: permitir que el interceptor adjunte el token
      httpInterceptor: {
        allowedList: [
          {
            uri: `${environment.apiUrl}/v1/*`,
            tokenOptions: {
              authorizationParams: {
                audience: 'https://BioHouse.com'
              }
            }
          }
        ]
      }
    }),

  ]
};
