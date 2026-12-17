import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';

/**
 * Intercepteur global : chaque réponse HTTP en erreur passe ici.
 * On transforme l'erreur technique (HttpErrorResponse) en une Error
 * avec un message lisible en français. Les pages n'ont plus qu'à afficher err.message.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      // 401 sur une page protégée = token absent ou expiré → déconnexion automatique.
      // (Sauf sur /users/login, où 401 veut juste dire "mauvais mot de passe".)
      if (err.status === 401 && !req.url.endsWith('/users/login')) {
        auth.logout();
        return throwError(() => new Error('Session expirée : reconnecte-toi.'));
      }
      return throwError(() => new Error(toMessage(err)));
    }),
  );
};

function toMessage(err: HttpErrorResponse): string {
  if (err.status === 0) {
    return 'Serveur injoignable : vérifie que l’API Spring Boot est démarrée (port 8081).';
  }
  const body = err.error;
  // Erreurs de validation Spring (MyApiResponse) : { message, errors: [...] }
  if (body?.errors?.length) return body.errors.join(' • ');
  // ResponseStatusException : { message } ou { detail }
  if (body?.message) return body.message;
  if (body?.detail) return body.detail;
  if (err.status === 404) return 'Élément introuvable.';
  if (err.status === 401) return 'Email ou mot de passe incorrect.';
  if (err.status === 403) return 'Action non autorisée.';
  return `Erreur serveur (${err.status}).`;
}
