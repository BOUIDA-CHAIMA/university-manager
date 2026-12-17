import { Component,  input, output } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { OverlayBadgeModule } from 'primeng/overlaybadge';
import { CurrentUser } from '../../models/current-user';
import { InitialsPipe } from '../../../shared/pipes/initials-pipe';
@Component({
  selector: 'app-navbar',
  imports: [AvatarModule, ButtonModule, MenuModule, OverlayBadgeModule , InitialsPipe],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  readonly user = input.required<CurrentUser>();
  readonly notificationCount = input(0);

  readonly menuToggle = output<void>();
  readonly logout = output<void>();



  protected readonly profileItems: MenuItem[] = [
    { label: 'Mon profil', icon: 'pi pi-user', routerLink: '/settings' },
    { label: 'Paramètres', icon: 'pi pi-cog', routerLink: '/settings' },
    { separator: true },
    { label: 'Déconnexion', icon: 'pi pi-sign-out', command: () => this.logout.emit() },
  ];
}