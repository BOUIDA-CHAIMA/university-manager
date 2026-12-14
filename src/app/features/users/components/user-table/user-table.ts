import { Component, input, output } from '@angular/core';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { TooltipModule } from 'primeng/tooltip';
import { InitialsPipe } from '../../../../shared/pipes/initials-pipe';
import { User } from '../../models/user';

@Component({
  selector: 'app-user-table',
  imports: [TableModule, ButtonModule, AvatarModule, TooltipModule, InitialsPipe],
  templateUrl: './user-table.html',
  styleUrl: './user-table.scss',
})
export class UserTable {
  readonly users = input.required<User[]>();
  readonly loading = input(false);

  readonly view = output<User>();
  readonly edit = output<User>();
  readonly delete = output<User>();
}