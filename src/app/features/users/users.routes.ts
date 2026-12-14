import { Routes } from '@angular/router';
import { UserListPage } from './pages/user-list-page/user-list-page';
import { UserDetailPage } from './pages/user-detail-page/user-detail-page';

export const USERS_ROUTES: Routes = [
  { path: '', component: UserListPage, title: 'Utilisateurs' },
  { path: ':id', component: UserDetailPage, title: 'Détail utilisateur' }
];