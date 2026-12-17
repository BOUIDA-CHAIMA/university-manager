import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

/**
 * Intercepteur global : chaque réponse HTTP en erreur passe ici.
 * On transforme l'erreur technique (HttpErrorResponse) en une Error
 * avec un message lisible en français. Les pages n'ont plus qu'à afficher err.message.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((err: HttpErrorResponse) => throwError(() => new Error(toMessage(err)))),
  );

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
  if (err.status === 401) return 'Accès refusé.';
  return `Erreur serveur (${err.status}).`;
}
