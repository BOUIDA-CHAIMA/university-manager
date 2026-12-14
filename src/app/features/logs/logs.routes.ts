import { Routes } from '@angular/router';
import { LogListPage } from './pages/log-list-page/log-list-page';


export const LOGS_ROUTES: Routes = [
  { path: '', component: LogListPage, title: 'Historique' },
];