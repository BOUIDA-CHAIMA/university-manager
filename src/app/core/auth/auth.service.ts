import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response';
import { CurrentUser } from '../models/current-user';

const STORAGE_KEY = 'um_current_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  /** Utilisateur connecté (null = personne). Relu depuis localStorage au démarrage. */
  private readonly _user = signal<CurrentUser | null>(this.readStorage());
  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._user() !== null);

  login(email: string, password: string): Observable<CurrentUser> {
    return this.http
      .post<ApiResponse<CurrentUser>>(`${environment.apiUrl}/users/login`, { email, password })
      .pipe(
        map(res => ({ id: res.data.id, name: res.data.name, email: res.data.email })),
        tap(user => {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
          this._user.set(user);
        }),
      );
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this._user.set(null);
    this.router.navigate(['/login']);
  }

  private readStorage(): CurrentUser | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CurrentUser) : null;
  }
}
