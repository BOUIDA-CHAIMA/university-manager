import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageModule } from 'primeng/message';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { Group, GroupPayload } from '../../models/group';
import { GroupService } from '../../services/group.service';
import { User } from '../../../users/models/user';
import { UserService } from '../../../users/services/user.service';
import { GroupFormDialog } from '../../components/group-form-dialog/group-form-dialog';
import { SearchInput } from '../../../../shared/components/search-input/search-input';
import { LogService } from '../../../logs/services/log.service';

@Component({
  selector: 'app-group-list-page',
  imports: [ButtonModule, ConfirmDialogModule, MessageModule, TableModule, TagModule, ToastModule,
            TooltipModule, SearchInput, GroupFormDialog],
  providers: [MessageService, ConfirmationService],
  templateUrl: './group-list-page.html',
  styleUrl: './group-list-page.scss',
})
export class GroupListPage implements OnInit {
  private readonly groupService = inject(GroupService);
  private readonly userService = inject(UserService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly logService = inject(LogService);

  protected readonly groups = signal<Group[]>([]);
  protected readonly users = signal<User[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly searchTerm = signal('');

  protected readonly dialogVisible = signal(false);
  protected readonly selectedGroup = signal<Group | null>(null);
  protected readonly saving = signal(false);

  protected readonly filteredGroups = computed(() => {
    const term = this.searchTerm();
    if (!term) return this.groups();
    return this.groups().filter(g =>
      g.name.toLowerCase().includes(term) || g.description.toLowerCase().includes(term),
    );
  });

  /** id → nom, pour retrouver vite un utilisateur à partir de son id */
  private readonly userNames = computed(() => new Map(this.users().map(u => [u.id, u.name])));

  ngOnInit(): void {
    this.loadData();
  }

  protected loadData(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({ groups: this.groupService.getAll(), users: this.userService.getAll() }).subscribe({
      next: ({ groups, users }) => {
        this.groups.set(groups);
        this.users.set(users);
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message);
        this.loading.set(false);
      },
    });
  }

  protected memberNames(group: Group): string {
    const names = group.memberIds.map(id => this.userNames().get(id) ?? `#${id}`);
    return names.length ? names.join(', ') : 'Aucun membre';
  }

  protected onAdd(): void {
    this.selectedGroup.set(null);
    this.dialogVisible.set(true);
  }

  protected onEdit(group: Group): void {
    this.selectedGroup.set(group);
    this.dialogVisible.set(true);
  }

  protected onSave(payload: GroupPayload): void {
    const current = this.selectedGroup();
    this.saving.set(true);
    const request$ = current
      ? this.groupService.update(current.id, payload, current.memberIds)
      : this.groupService.create(payload);

    request$.subscribe({
      next: saved => {
        this.groups.update(list =>
          current ? list.map(g => (g.id === saved.id ? saved : g)) : [saved, ...list],
        );
        this.saving.set(false);
        this.dialogVisible.set(false);
        this.logService.record(`${current ? 'Groupe modifié' : 'Groupe ajouté'} : ${saved.name}`);
        this.messageService.add({
          severity: 'success',
          summary: current ? 'Groupe modifié' : 'Groupe ajouté',
          detail: saved.name,
        });
      },
      error: (err: Error) => {
        this.saving.set(false);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: err.message });
      },
    });
  }

  protected onDelete(group: Group): void {
    this.confirmationService.confirm({
      header: 'Supprimer le groupe',
      message: `Supprimer « ${group.name} » ? Les utilisateurs ne seront pas supprimés.`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Supprimer',
      rejectLabel: 'Annuler',
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary', text: true },
      accept: () =>
        this.groupService.delete(group.id).subscribe({
          next: () => {
            this.groups.update(list => list.filter(g => g.id !== group.id));
            this.logService.record(`Groupe supprimé : ${group.name}`);
            this.messageService.add({ severity: 'success', summary: 'Groupe supprimé', detail: group.name });
          },
          error: (err: Error) =>
            this.messageService.add({ severity: 'error', summary: 'Erreur', detail: err.message }),
        }),
    });
  }
}