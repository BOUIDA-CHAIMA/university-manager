import { Component } from '@angular/core';
import { input } from '@angular/core';

@Component({
  selector: 'app-user-detail-page',
  imports: [],
  templateUrl: './user-detail-page.html',
  styleUrl: './user-detail-page.scss',
})
export class UserDetailPage {
  id = input<string>()
}
