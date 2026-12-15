import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { Group } from '../models/group';
import { MOCK_GROUPS } from './groups.mock';

@Injectable({ providedIn: 'root' })
export class GroupService {
  private groups: Group[] = [...MOCK_GROUPS];

  getAll(): Observable<Group[]> {
    return of([...this.groups]).pipe(delay(600));
  }
}