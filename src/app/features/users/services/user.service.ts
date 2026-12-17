import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse } from '../../../core/models/api-response';
import { User, UserPayload } from '../models/user';
import { GroupDto } from '../../groups/models/group';

/** Forme exacte d'un user renvoyé par Spring (avec ses groupes). */
export interface UserDto {
  id: number;
  name: string;
  email: string;
  groupes?: { id: number }[];
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/users`;

  /** Liste brute (avec les groupes) : utile au GroupService pour calculer les membres. */
  getAllRaw(): Observable<UserDto[]> {
    return this.http.get<UserDto[]>(`${this.url}/`);
  }

  getAll(): Observable<User[]> {
    return this.getAllRaw().pipe(map(list => list.map(toUser)));
  }

  getById(id: number): Observable<User> {
    return this.http.get<UserDto>(`${this.url}/${id}`).pipe(map(toUser));
  }

  create(payload: UserPayload): Observable<User> {
    // POST renvoie { status, message, data: user } → on garde data
    return this.http
      .post<ApiResponse<UserDto>>(`${this.url}/`, payload)
      .pipe(map(res => toUser(res.data)));
  }

  update(id: number, payload: UserPayload): Observable<User> {
    return this.http.put<UserDto | null>(`${this.url}/${id}`, payload).pipe(
      map(dto => {
        if (!dto) throw new Error(`Utilisateur ${id} introuvable.`);
        return toUser(dto);
      }),
    );
  }

  /** Groupes d'un utilisateur : GET /users/{id}/groupes */
  getGroups(id: number): Observable<GroupDto[]> {
    return this.http.get<GroupDto[]>(`${this.url}/${id}/groupes`);
  }

  /** Changer son propre mot de passe : PUT /users/{id}/password */
  changePassword(id: number, currentPassword: string, newPassword: string): Observable<void> {
    return this.http
      .put<ApiResponse<null>>(`${this.url}/${id}/password`, { currentPassword, newPassword })
      .pipe(map(() => undefined));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

/** DTO Spring → modèle Angular (on ne garde que ce que l'écran utilise). */
function toUser(dto: UserDto): User {
  return { id: dto.id, name: dto.name, email: dto.email };
}
