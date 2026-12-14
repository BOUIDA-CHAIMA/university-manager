import { Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TooltipModule } from 'primeng/tooltip';
import { NavItem } from '../models/nav-item';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, TooltipModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  readonly items = input.required<NavItem[]>(); // parent → enfant (obligatoire)
  readonly collapsed = input(false);            // parent → enfant (false par défaut)
  readonly toggle = output<void>();             // enfant → parent
  readonly itemSelected = output<NavItem>();
}