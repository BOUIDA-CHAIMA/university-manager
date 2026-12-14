import { Routes } from '@angular/router';
import { GroupListPage } from './pages/group-list-page/group-list-page';

export const GROUPS_ROUTES: Routes = [
  { path: '', component: GroupListPage, title: 'Groupes' },
];