import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import { UniversityPreset } from './core/theme/university-preset';
import { authInterceptor } from './core/interceptors/auth-interceptor';
import { errorInterceptor } from './core/interceptors/error-interceptor';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes , withComponentInputBinding()), //withComponentInputBinding() passer automatiquement les paramètres de l'URL aux inputs de ton composant
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])), // HttpClient + token JWT + gestion des erreurs
    providePrimeNG({ theme: { preset: UniversityPreset } }),
  ]
};
