import { Injectable } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { User, UserPayload } from '../models/user';
import { MOCK_USERS } from './users.mock';

@Injectable({ providedIn: 'root' })
export class UserService {
  private users: User[] = [...MOCK_USERS];
  private nextId = Math.max(...MOCK_USERS.map(u => u.id)) + 1;

  getAll(): Observable<User[]> {
    return of([...this.users]).pipe(delay(800));
  }
  getById(id: number): Observable<User> {
    const user = this.users.find(u => u.id === id);
    return user
      ? of(user).pipe(delay(400))
      : throwError(() => new Error(`Utilisateur ${id} introuvable.`));
  }

  create(payload: UserPayload): Observable<User> {
    const created: User = { id: this.nextId++, ...payload };
    this.users = [...this.users, created];
    return of(created).pipe(delay(500));
  }

  update(id: number, payload: UserPayload): Observable<User> {
    if (!this.users.some(u => u.id === id)) {
      return throwError(() => new Error(`Utilisateur ${id} introuvable.`));
    }
    const updated: User = { id, ...payload };
    this.users = this.users.map(u => (u.id === id ? updated : u));
    return of(updated).pipe(delay(500));
  }

    delete(id: number): Observable<void> {
    if (!this.users.some(u => u.id === id)) {
      return throwError(() => new Error(`Utilisateur ${id} introuvable.`));
    }
    this.users = this.users.filter(u => u.id !== id);
    return of(undefined).pipe(delay(400));
  }
}