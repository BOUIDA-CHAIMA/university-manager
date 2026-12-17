import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../auth/auth.service';

/**
 * Ajoute automatiquement le token JWT à CHAQUE requête envoyée à l'API :
 *   Authorization: Bearer eyJhbGciOi...
 * Les services n'ont donc rien à faire : ils appellent http.get(...) comme avant.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).token();
  if (!token) return next(req);
  // une requête est immuable : on en fait une copie avec l'en-tête en plus
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
