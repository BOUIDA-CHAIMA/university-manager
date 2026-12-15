import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { Group } from '../../models/group';
import { GroupService } from '../../services/group.service';
import { SearchInput } from '../../../../shared/components/search-input/search-input';

@Component({
  selector: 'app-group-list-page',
  imports: [ButtonModule, MessageModule, TableModule, TagModule, SearchInput],
  templateUrl: './group-list-page.html',
  styleUrl: './group-list-page.scss',
})
export class GroupListPage implements OnInit {
  private readonly groupService = inject(GroupService);

  protected readonly groups = signal<Group[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly searchTerm = signal('');

  protected readonly filteredGroups = computed(() => {
    const term = this.searchTerm();
    if (!term) return this.groups();
    return this.groups().filter(g =>
      g.name.toLowerCase().includes(term) || g.description.toLowerCase().includes(term),
    );
  });

  ngOnInit(): void {
    this.loadGroups();
  }

  protected loadGroups(): void {
    this.loading.set(true);
    this.error.set(null);
    this.groupService.getAll().subscribe({
      next: groups => {
        this.groups.set(groups);
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message);
        this.loading.set(false);
      },
    });
  }
}