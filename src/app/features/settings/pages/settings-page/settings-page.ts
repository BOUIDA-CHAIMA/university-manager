import { Component, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';
import { ToastModule } from 'primeng/toast';
import { AuthService } from '../../../../core/auth/auth.service';
import { UserService } from '../../../users/services/user.service';
import { LogService } from '../../../logs/services/log.service';

/** Validateur de groupe : "nouveau" et "confirmation" doivent être identiques. */
function samePasswords(group: AbstractControl): ValidationErrors | null {
  const { newPassword, confirm } = group.value as { newPassword: string; confirm: string };
  return newPassword === confirm ? null : { mismatch: true };
}

@Component({
  selector: 'app-settings-page',
  imports: [ReactiveFormsModule, ButtonModule, InputTextModule, MessageModule, PasswordModule, ToastModule],
  providers: [MessageService],
  templateUrl: './settings-page.html',
  styleUrl: './settings-page.scss',
})
export class SettingsPage {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly logService = inject(LogService);
  private readonly messageService = inject(MessageService);

  protected readonly savingProfile = signal(false);
  protected readonly savingPassword = signal(false);

  // Formulaire 1 : profil, pré-rempli avec l'utilisateur connecté
  protected readonly profileForm = this.fb.group({
    name: [this.auth.user()?.name ?? '', [Validators.required, Validators.minLength(3)]],
    email: [this.auth.user()?.email ?? '', [Validators.required, Validators.email]],
  });

  // Formulaire 2 : mot de passe
  protected readonly passwordForm = this.fb.group(
    {
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirm: ['', Validators.required],
    },
    { validators: samePasswords },
  );

  protected saveProfile(): void {
    const me = this.auth.user();
    if (!me || this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }
    const { name, email } = this.profileForm.getRawValue();
    this.savingProfile.set(true);
    this.userService.update(me.id, { name: name.trim(), email: email.trim() }).subscribe({
      next: saved => {
        this.auth.updateUser(saved); // la navbar se met à jour toute seule (signal)
        this.logService.record('Profil modifié');
        this.savingProfile.set(false);
        this.messageService.add({ severity: 'success', summary: 'Profil enregistré', detail: saved.name });
      },
      error: (err: Error) => {
        this.savingProfile.set(false);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: err.message });
      },
    });
  }

  protected savePassword(): void {
    const me = this.auth.user();
    if (!me || this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }
    const { currentPassword, newPassword } = this.passwordForm.getRawValue();
    this.savingPassword.set(true);
    this.userService.changePassword(me.id, currentPassword, newPassword).subscribe({
      next: () => {
        this.savingPassword.set(false);
        this.passwordForm.reset();
        this.logService.record('Mot de passe modifié');
        this.messageService.add({ severity: 'success', summary: 'Mot de passe modifié' });
      },
      error: (err: Error) => {
        this.savingPassword.set(false);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: err.message });
      },
    });
  }
}
