import { Routes } from '@angular/router';
import { MainLayout } from './core/layout/main-layout/main-layout';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Connexion',
    loadComponent: () => import('./features/auth/pages/login-page/login-page').then(m => m.LoginPage),
  },
  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard], // tout l'espace admin est protégé
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        title: 'Tableau de bord',
        loadComponent: () =>
          import('./features/dashboard/pages/dashboard-page/dashboard-page').then(m => m.DashboardPage),
      },
      { path: 'users',  loadChildren: () => import('./features/users/users.routes').then(m => m.USERS_ROUTES) },
      { path: 'groups', loadChildren: () => import('./features/groups/groups.routes').then(m => m.GROUPS_ROUTES) },
      { path: 'logs',   loadChildren: () => import('./features/logs/logs.routes').then(m => m.LOGS_ROUTES) },
      {
        path: 'settings',
        title: 'Paramètres',
        loadComponent: () =>
          import('./features/settings/pages/settings-page/settings-page').then(m => m.SettingsPage),
      },
      {
        path: '**',
        title: 'Page introuvable',
        loadComponent: () => import('./shared/components/not-found/not-found').then(m => m.NotFound),
      },
    ],
  },
];
