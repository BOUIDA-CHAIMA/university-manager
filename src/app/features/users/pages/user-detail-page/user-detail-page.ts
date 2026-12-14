import { Component, OnInit, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { User } from '../../models/user';
import { UserService } from '../../services/user.service';
import { InitialsPipe } from '../../../../shared/pipes/initials-pipe';

@Component({
  selector: 'app-user-detail-page',
  imports: [AvatarModule, ButtonModule, MessageModule, InitialsPipe],
  templateUrl: './user-detail-page.html',
  styleUrl: './user-detail-page.scss',
})
export class UserDetailPage implements OnInit {
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);

  readonly id = input.required<string>();   // vient de l'URL /users/:id

  protected readonly user = signal<User | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.userService.getById(Number(this.id())).subscribe({
      next: user => {
        this.user.set(user);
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