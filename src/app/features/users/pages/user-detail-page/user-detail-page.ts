import { Component, OnInit, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { TagModule } from 'primeng/tag';
import { User } from '../../models/user';
import { UserService } from '../../services/user.service';
import { GroupDto } from '../../../groups/models/group';
import { Log } from '../../../logs/models/log';
import { LogService } from '../../../logs/services/log.service';
import { InitialsPipe } from '../../../../shared/pipes/initials-pipe';

@Component({
  selector: 'app-user-detail-page',
  imports: [DatePipe, AvatarModule, ButtonModule, MessageModule, TagModule, InitialsPipe],
  templateUrl: './user-detail-page.html',
  styleUrl: './user-detail-page.scss',
})
export class UserDetailPage implements OnInit {
  private readonly userService = inject(UserService);
  private readonly logService = inject(LogService);
  private readonly router = inject(Router);

  readonly id = input.required<string>();   // vient de l'URL /users/:id

  protected readonly user = signal<User | null>(null);
  protected readonly groups = signal<GroupDto[]>([]);
  protected readonly logs = signal<Log[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    const id = Number(this.id());
    // 3 appels en parallèle : le profil, ses groupes, son historique
    forkJoin({
      user: this.userService.getById(id),
      groups: this.userService.getGroups(id),
      logs: this.logService.getByUser(id),
    }).subscribe({
      next: ({ user, groups, logs }) => {
        this.user.set(user);
        this.groups.set(groups);
        this.logs.set(logs);
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message);
        this.loading.set(false);
      },
    });
  }

  protected goBack(): void {
    this.router.navigate(['/users']);
  }
}
