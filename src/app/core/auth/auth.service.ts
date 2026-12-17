import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response';
import { CurrentUser } from '../models/current-user';

/** Ce que l'on garde dans le localStorage : le token JWT + l'utilisateur. */
interface Session {
  token: string;
  user: CurrentUser;
}

/** Réponse de POST /users/login */
interface LoginResponse {
  token: string;
  user: CurrentUser;
}

const STORAGE_KEY = 'um_session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  /** Session courante (null = personne). Relue depuis localStorage au démarrage. */
  private readonly session = signal<Session | null>(this.readStorage());

  readonly user = computed(() => this.session()?.user ?? null);
  readonly token = computed(() => this.session()?.token ?? null);
  readonly isLoggedIn = computed(() => this.session() !== null);

  login(email: string, password: string): Observable<CurrentUser> {
    return this.http
      .post<ApiResponse<LoginResponse>>(`${environment.apiUrl}/users/login`, { email, password })
      .pipe(
        map(res => ({
          token: res.data.token,
          user: { id: res.data.user.id, name: res.data.user.name, email: res.data.user.email },
        })),
        tap(session => this.save(session)),
        map(session => session.user),
      );
  }

  /** Après une modification du profil : met à jour le nom/email affichés (le token reste le même). */
  updateUser(user: CurrentUser): void {
    const current = this.session();
    if (current) this.save({ ...current, user });
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.session.set(null);
    this.router.navigate(['/login']);
  }

  private save(session: Session): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    this.session.set(session);
  }

  private readStorage(): Session | null {
    localStorage.removeItem('um_current_user'); // ancienne clé (avant le JWT)
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  }
}
