import { Component, EventEmitter, Input, Output, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';

export interface Person {
  firstName: string;
  lastName: string;
  age: number;
  sex: 0 | 1;
  status: 0 | 1;
}

@Component({
  selector: 'app-person-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule, 
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatFormFieldModule
  ],
  templateUrl: './person-dialog.html',
  styleUrls: ['./person-dialog.scss']
})
export class PersonDialogComponent implements OnInit, OnChanges {
  @Input() initialData: Person | null = null;
  @Output() saved = new EventEmitter<Person>();
  @Output() cancelled = new EventEmitter<void>();

  form: FormGroup;
  isEditMode = false;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      age: [20, [Validators.required, Validators.min(1)]],
      sex: [null, Validators.required],    
      status: [null, Validators.required],  
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['initialData']) {
      if (this.initialData) {
        this.isEditMode = true;
        this.form.patchValue(this.initialData);
      } else {
        this.isEditMode = false;
        this.form.reset({
          firstName: '',
          lastName: '',
          age: 20,
          sex: null,
          status: null,
        });
      }
    }
  }

  ngOnInit() {
    if (this.initialData) {
      this.isEditMode = true;
      this.form.patchValue(this.initialData);
    }
  }

  submit() {
    if (this.form.valid) {
      this.saved.emit(this.form.value);
    } else {
      this.form.markAllAsTouched();
    }
  }

  cancel() {
    this.cancelled.emit();
  }
}
