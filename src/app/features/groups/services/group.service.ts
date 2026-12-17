import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map, of, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Group, GroupDto, GroupPayload } from '../models/group';
import { UserService } from '../../users/services/user.service';

@Injectable({ providedIn: 'root' })
export class GroupService {
  private readonly http = inject(HttpClient);
  private readonly userService = inject(UserService);
  private readonly url = `${environment.apiUrl}/groupes`;

  /**
   * Spring renvoie les groupes SANS leurs membres (@JsonIgnore sur Groupe.users),
   * mais chaque user contient ses groupes. On charge les deux en parallèle
   * et on reconstruit memberIds pour chaque groupe.
   */
  getAll(): Observable<Group[]> {
    return forkJoin({
      groups: this.http.get<GroupDto[]>(`${this.url}/`),
      users: this.userService.getAllRaw(),
    }).pipe(
      map(({ groups, users }) =>
        groups.map(dto =>
          toGroup(dto, users.filter(u => u.groupes?.some(g => g.id === dto.id)).map(u => u.id)),
        ),
      ),
    );
  }

  create(payload: GroupPayload): Observable<Group> {
    return this.http.post<GroupDto>(`${this.url}/`, toDto(payload)).pipe(
      switchMap(dto => this.syncMembers(dto.id, [], payload.memberIds).pipe(map(() => toGroup(dto, payload.memberIds)))),
    );
  }

  update(id: number, payload: GroupPayload, previousMemberIds: number[]): Observable<Group> {
    return this.http.put<GroupDto>(`${this.url}/${id}`, toDto(payload)).pipe(
      switchMap(dto =>
        this.syncMembers(id, previousMemberIds, payload.memberIds).pipe(map(() => toGroup(dto, payload.memberIds))),
      ),
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  /**
   * Les membres se gèrent avec des endpoints dédiés :
   * POST /groupes/{g}/users/{u} (ajout) et DELETE /groupes/{g}/users/{u} (retrait).
   * On compare l'ancienne et la nouvelle liste et on n'envoie que les différences.
   */
  private syncMembers(groupId: number, before: number[], after: number[]): Observable<unknown> {
    const toAdd = after.filter(id => !before.includes(id));
    const toRemove = before.filter(id => !after.includes(id));
    const calls = [
      ...toAdd.map(userId => this.http.post(`${this.url}/${groupId}/users/${userId}`, null)),
      ...toRemove.map(userId => this.http.delete(`${this.url}/${groupId}/users/${userId}`)),
    ];
    return calls.length ? forkJoin(calls) : of(null);
  }
}

function toGroup(dto: GroupDto, memberIds: number[]): Group {
  return {
    id: dto.id,
    name: dto.libelle,
    description: dto.description ?? '',
    capacity: dto.capacite,
    memberIds,
  };
}

function toDto(payload: GroupPayload): Omit<GroupDto, 'id'> {
  return { libelle: payload.name, capacite: payload.capacity, description: payload.description };
}
