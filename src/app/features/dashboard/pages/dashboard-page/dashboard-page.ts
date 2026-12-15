import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvatarModule } from 'primeng/avatar';
import { MessageModule } from 'primeng/message';
import { User } from '../../../users/models/user';
import { UserService } from '../../../users/services/user.service';
import { InitialsPipe } from '../../../../shared/pipes/initials-pipe';

interface Stat {
  label: string;
  value: number;
  icon: string;
}

@Component({
  selector: 'app-dashboard-page',
  imports: [RouterLink, AvatarModule, MessageModule, InitialsPipe],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.scss',
})
export class DashboardPage implements OnInit {
  private readonly userService = inject(UserService);

  protected readonly users = signal<User[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  protected readonly stats = computed<Stat[]>(() => [
    { label: 'Utilisateurs', value: this.users().length, icon: 'pi pi-users' },
    { label: 'Groupes', value: 0, icon: 'pi pi-sitemap' },        // branché à l'étape 2
    { label: 'Actions récentes', value: 0, icon: 'pi pi-history' },
  ]);

  protected readonly latestUsers = computed(() =>
    [...this.users()].sort((a, b) => b.id - a.id).slice(0, 5),
  );

  ngOnInit(): void {
    this.userService.getAll().subscribe({
      next: users => {
        this.users.set(users);
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message);
        this.loading.set(false);
      },
    });
  }
}