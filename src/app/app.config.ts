import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import { UniversityPreset } from './core/theme/university-preset';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes , withComponentInputBinding()), //withComponentInputBinding() passer automatiquement les paramètres de l'URL aux inputs de ton composant
    providePrimeNG({ theme: { preset: UniversityPreset } }),
  ]
};
