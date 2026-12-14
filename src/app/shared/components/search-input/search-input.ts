import { Component, input } from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { Subject, debounceTime, distinctUntilChanged, map } from 'rxjs';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';

@Component({
  selector: 'app-search-input',
  imports: [IconFieldModule, InputIconModule, InputTextModule],
  templateUrl: './search-input.html',
  styleUrl: './search-input.scss',
})
export class SearchInput {
  readonly placeholder = input('Rechercher…');

  private readonly term$ = new Subject<string>();

  readonly search = outputFromObservable(
    this.term$.pipe(
      debounceTime(300),                      // attend 300 ms de calme
      map(term => term.trim().toLowerCase()), // nettoie la saisie
      distinctUntilChanged(),                 // ignore si rien n'a changé
    ),
  );

  protected onInput(event: Event): void {
    this.term$.next((event.target as HTMLInputElement).value);
  }
}