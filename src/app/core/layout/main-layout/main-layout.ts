import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from '../sidebar/sidebar';
import { NavItem } from '../models/nav-item';
import { CurrentUser } from '../../models/current-user';
import { DrawerModule } from 'primeng/drawer'
import { Navbar } from '../navbar/navbar';
@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, Sidebar, DrawerModule, Navbar],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
})
export class MainLayout {
  protected readonly collapsed = signal(false);

  protected readonly navItems: NavItem[] = [
    { label: 'Tableau de bord', icon: 'pi pi-home', route: '/dashboard' },
    { label: 'Utilisateurs', icon: 'pi pi-users', route: '/users' },
    { label: 'Groupes', icon: 'pi pi-sitemap', route: '/groups' },
    { label: 'Historique', icon: 'pi pi-history', route: '/logs' },
    { label: 'Paramètres', icon: 'pi pi-cog', route: '/settings' },
  ];

  protected toggleSidebar(): void {
    this.collapsed.update(value => !value);
  }

  protected readonly mobileMenuOpen = signal(false);
  protected readonly notificationCount = signal(12);

  // Mock : sera remplacé par l'utilisateur authentifié en Phase 7
  protected readonly currentUser: CurrentUser = {
    name: 'Ben Salem Ahmed',
    email: 'chaima@university.tn',
  };

  protected openMobileMenu(): void {
    this.mobileMenuOpen.set(true);
  }

  protected closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  protected onLogout(): void {
    console.log('Déconnexion : à implémenter en Phase 7');
  }
}