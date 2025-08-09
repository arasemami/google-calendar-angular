import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';  
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-appointment-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
  ],
  templateUrl: './appointment-dialog.html',
  styleUrls: ['./appointment-dialog.scss'],
})
export class AppointmentDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  public dialogRef = inject(MatDialogRef<AppointmentDialogComponent>);
  public data = inject(MAT_DIALOG_DATA) as any;

  form!: FormGroup;
  hours = Array.from({ length: 23 }, (_, i) => i + 1);
  minutes = Array.from({ length: 60 }, (_, i) => i);

  ngOnInit() {
    this.form = this.fb.group({
      title: [this.data?.title || '', Validators.required],
      startHour: [this.data?.startHour || 1, [Validators.required, Validators.min(1), Validators.max(23)]],
      startMinute: [this.data?.startMinute || 0, [Validators.required, Validators.min(0), Validators.max(59)]],
      endHour: [this.data?.endHour || 2, [Validators.required, Validators.min(1), Validators.max(23)]],
      endMinute: [this.data?.endMinute || 0, [Validators.required, Validators.min(0), Validators.max(59)]],
      id: [this.data?.id || null]
    }, { validators: this.validateTime });
  }

  validateTime(group: FormGroup): { [key: string]: any } | null {
    const sh = group.get('startHour')?.value;
    const sm = group.get('startMinute')?.value;
    const eh = group.get('endHour')?.value;
    const em = group.get('endMinute')?.value;

    if ([sh, sm, eh, em].some(v => v === null || v === undefined)) return null;

    const start = sh * 60 + sm;
    const end = eh * 60 + em;
    return start < end ? null : { invalidRange: true };
  }

  onSubmit() {
    if (this.form.valid) {
      this.dialogRef.close(this.form.value);
    }
  }
}
