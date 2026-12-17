import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/auth/auth.service';
import { Log, LogDto } from '../models/log';

@Injectable({ providedIn: 'root' })
export class LogService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly url = `${environment.apiUrl}/logs`;

  getAll(): Observable<Log[]> {
    return this.http.get<LogDto[]>(`${this.url}/`).pipe(map(toLogs));
  }

  /** Historique d'un seul utilisateur : GET /logs/user/{id} */
  getByUser(userId: number): Observable<Log[]> {
    return this.http.get<LogDto[]>(`${this.url}/user/${userId}`).pipe(map(toLogs));
  }

  /**
   * Enregistre une action faite par l'utilisateur connecté : POST /logs/{userId}.
   * "Fire and forget" : si l'enregistrement échoue, on ne bloque pas l'écran.
   */
  record(content: string): void {
    const user = this.auth.user();
    if (!user) return;
    this.http.post(`${this.url}/${user.id}`, { content }).subscribe({ error: () => {} });
  }
}

/** DTO Spring → modèle Angular, du plus récent au plus ancien. */
function toLogs(list: LogDto[]): Log[] {
  return list
    .map(dto => ({
      id: dto.id,
      date: dto.date,
      content: dto.content,
      userId: dto.user?.id ?? null,
      userName: dto.user?.name ?? 'Inconnu',
    }))
    .sort((a, b) => b.id - a.id);
}
