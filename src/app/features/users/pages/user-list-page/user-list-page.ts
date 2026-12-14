import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { User } from '../../models/user';
import { UserService } from '../../services/user.service';
import { UserTable } from '../../components/user-table/user-table';
import { SearchInput } from '../../../../shared/components/search-input/search-input';

@Component({
  selector: 'app-user-list-page',
  imports: [ButtonModule, MessageModule, UserTable, SearchInput],
  templateUrl: './user-list-page.html',
  styleUrl: './user-list-page.scss',
})
export class UserListPage implements OnInit {
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);

  protected readonly users = signal<User[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly searchTerm = signal('');

  // Liste affichée = users filtrés par searchTerm (recalcul automatique)
  protected readonly filteredUsers = computed(() => {
    const term = this.searchTerm();
    if (!term) return this.users();
    return this.users().filter(user =>
      user.name.toLowerCase().includes(term) || user.email.toLowerCase().includes(term),
    );
  });

  ngOnInit(): void {
    this.loadUsers();
  }

  protected loadUsers(): void {
    this.loading.set(true);
    this.error.set(null);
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

  protected onSearch(term: string): void {
    this.searchTerm.set(term);
  }

  protected onView(user: User): void {
    this.router.navigate(['/users', user.id]);
  }

  protected onEdit(user: User): void {
    console.log('Modifier (étape 2.4) :', user);
  }

  protected onDelete(user: User): void {
    console.log('Supprimer (étape 2.5) :', user);
  }
}