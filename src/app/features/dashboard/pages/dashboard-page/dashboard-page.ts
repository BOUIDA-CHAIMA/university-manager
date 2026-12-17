import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvatarModule } from 'primeng/avatar';
import { MessageModule } from 'primeng/message';
import { User } from '../../../users/models/user';
import { UserService } from '../../../users/services/user.service';
import { InitialsPipe } from '../../../../shared/pipes/initials-pipe';
import { forkJoin } from 'rxjs';
import { GroupService } from '../../../groups/services/group.service';
import { LogService } from '../../../logs/services/log.service';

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
  private readonly groupService = inject(GroupService);
  private readonly logService = inject(LogService);

  protected readonly users = signal<User[]>([]);
  protected readonly groupCount = signal(0);
  protected readonly logCount = signal(0);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  protected readonly stats = computed<Stat[]>(() => [
    { label: 'Utilisateurs', value: this.users().length, icon: 'pi pi-users' },
    { label: 'Groupes', value: this.groupCount(), icon: 'pi pi-sitemap' },
    { label: 'Actions enregistrées', value: this.logCount(), icon: 'pi pi-history' },
  ]);

  protected readonly latestUsers = computed(() =>
    [...this.users()].sort((a, b) => b.id - a.id).slice(0, 5),
  );

  ngOnInit(): void {
    // 3 appels en parallèle vers l'API, on attend les 3 réponses
    forkJoin({
      users: this.userService.getAll(),
      groups: this.groupService.getAll(),
      logs: this.logService.getAll(),
    }).subscribe({
      next: ({ users, groups, logs }) => {
        this.users.set(users);
        this.groupCount.set(groups.length);
        this.logCount.set(logs.length);
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message);
        this.loading.set(false);
      },
    });
  }
}