import { Component, computed, effect, inject, input, model, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { User, UserPayload } from '../../models/user';

@Component({
  selector: 'app-user-form-dialog',
  imports: [ReactiveFormsModule, DialogModule, ButtonModule, InputTextModule, MessageModule],
  templateUrl: './user-form-dialog.html',
  styleUrl: './user-form-dialog.scss',
})
export class UserFormDialog {
  readonly visible = model(false);            // ouvert/fermé, partagé avec le parent
  readonly user = input<User | null>(null);   // null = Ajouter, un User = Modifier
  readonly saving = input(false);             // enregistrement en cours ?
  readonly save = output<UserPayload>();      // envoie les données au parent

  protected readonly isEdit = computed(() => this.user() !== null);

  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
  });

  constructor() {
    effect(() => {
      if (!this.visible()) return;
      const u = this.user();
      this.form.reset({ name: u?.name ?? '', email: u?.email ?? '' });
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.save.emit(this.form.getRawValue());
  }
}