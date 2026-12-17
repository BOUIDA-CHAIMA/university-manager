import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { TableModule } from 'primeng/table';
import { Log } from '../../models/log';
import { LogService } from '../../services/log.service';
import { SearchInput } from '../../../../shared/components/search-input/search-input';

@Component({
  selector: 'app-log-list-page',
  imports: [DatePipe, ButtonModule, MessageModule, TableModule, SearchInput],
  templateUrl: './log-list-page.html',
  styleUrl: './log-list-page.scss',
})
export class LogListPage implements OnInit {
  private readonly logService = inject(LogService);

  protected readonly logs = signal<Log[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly searchTerm = signal('');

  protected readonly filteredLogs = computed(() => {
    const term = this.searchTerm();
    if (!term) return this.logs();
    return this.logs().filter(l =>
      l.content.toLowerCase().includes(term) || l.userName.toLowerCase().includes(term),
    );
  });

  ngOnInit(): void {
    this.loadLogs();
  }

  protected loadLogs(): void {
    this.loading.set(true);
    this.error.set(null);
    this.logService.getAll().subscribe({
      next: logs => {
        this.logs.set(logs);
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message);
        this.loading.set(false);
      },
    });
  }
}
