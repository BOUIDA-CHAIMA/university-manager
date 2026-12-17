import { Component, computed, effect, inject, input, model, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { MultiSelectModule } from 'primeng/multiselect';
import { TextareaModule } from 'primeng/textarea';
import { Group, GroupPayload } from '../../models/group';
import { User } from '../../../users/models/user';

@Component({
  selector: 'app-group-form-dialog',
  imports: [ReactiveFormsModule, DialogModule, ButtonModule, InputNumberModule, InputTextModule, MessageModule,
            MultiSelectModule, TextareaModule],
  templateUrl: './group-form-dialog.html',
  styleUrl: './group-form-dialog.scss',
})
export class GroupFormDialog {
  readonly visible = model(false);
  readonly group = input<Group | null>(null);
  readonly users = input<User[]>([]);           // les choix possibles du multiselect
  readonly saving = input(false);
  readonly save = output<GroupPayload>();

  protected readonly isEdit = computed(() => this.group() !== null);

  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    description: [''],
    capacity: [30, [Validators.required, Validators.min(1)]],
    memberIds: this.fb.control<number[]>([]),
  });

  constructor() {
    effect(() => {
      if (!this.visible()) return;
      const g = this.group();
      this.form.reset({
        name: g?.name ?? '',
        description: g?.description ?? '',
        capacity: g?.capacity ?? 30,
        memberIds: g ? [...g.memberIds] : [],
      });
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { name, description, capacity, memberIds } = this.form.getRawValue();
    this.save.emit({ name: name.trim(), description: description.trim(), capacity, memberIds });
  }
}