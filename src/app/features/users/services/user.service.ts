import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { User } from '../models/user';
import { MOCK_USERS } from './users.mock';

@Injectable({ providedIn: 'root' })
export class UserService {
  // Copie locale : nos futures opérations CRUD modifieront ce tableau
  private users: User[] = [...MOCK_USERS];

  getAll(): Observable<User[]> {
    // of() émet la valeur, delay() simule la latence réseau
    return of([...this.users]).pipe(delay(800));
  }
}