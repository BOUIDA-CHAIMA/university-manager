import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { User } from '../../models/user';
import { UserService } from '../../services/user.service';
import { UserTable } from '../../components/user-table/user-table';
import { SearchInput } from '../../../../shared/components/search-input/search-input';
import { ToastModule } from 'primeng/toast';
import { UserPayload } from '../../models/user';
import { UserFormDialog } from '../../components/user-form-dialog/user-form-dialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { LogService } from '../../../logs/services/log.service';

@Component({
  selector: 'app-user-list-page',
  imports: [ButtonModule, MessageModule, ToastModule, ConfirmDialogModule, UserTable, SearchInput, UserFormDialog],
  providers: [MessageService, ConfirmationService],
  templateUrl: './user-list-page.html',
  styleUrl: './user-list-page.scss',
})
export class UserListPage implements OnInit {
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly logService = inject(LogService);
  protected readonly dialogVisible = signal(false);
  protected readonly selectedUser = signal<User | null>(null);
  protected readonly saving = signal(false);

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
   protected onAdd(): void {
    this.selectedUser.set(null);
    this.dialogVisible.set(true);
  }

  protected onEdit(user: User): void {
    this.selectedUser.set(user);
    this.dialogVisible.set(true);
  }

   protected onSave(payload: UserPayload): void {
    const current = this.selectedUser();
    this.saving.set(true);

    const request$ = current
      ? this.userService.update(current.id, payload)
      : this.userService.create(payload);

    request$.subscribe({
      next: saved => {
        this.users.update(list =>
          current ? list.map(u => (u.id === saved.id ? saved : u)) : [saved, ...list],
        );
        this.saving.set(false);
        this.dialogVisible.set(false);
        this.logService.record(`${current ? 'Utilisateur modifié' : 'Utilisateur ajouté'} : ${saved.name}`);
        this.messageService.add({
          severity: 'success',
          summary: current ? 'Utilisateur modifié' : 'Utilisateur ajouté',
          detail: saved.name,
        });
      },
      error: (err: Error) => {
        this.saving.set(false);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: err.message });
      },
    });
  }

    protected onDelete(user: User): void {
    this.confirmationService.confirm({
      header: 'Supprimer l’utilisateur',
      message: `Voulez-vous vraiment supprimer ${user.name} ? Cette action est définitive.`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Supprimer',
      rejectLabel: 'Annuler',
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary', text: true },
      accept: () => this.deleteUser(user),
    });
  }

  private deleteUser(user: User): void {
    this.userService.delete(user.id).subscribe({
      next: () => {
        this.users.update(list => list.filter(u => u.id !== user.id));
        this.logService.record(`Utilisateur supprimé : ${user.name}`);
        this.messageService.add({ severity: 'success', summary: 'Utilisateur supprimé', detail: user.name });
      },
      error: (err: Error) =>
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: err.message }),
    });
  }
}