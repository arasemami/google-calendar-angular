// import { Component, ElementRef, OnInit, ViewChild, inject } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
// import { MatButtonModule } from '@angular/material/button';
// import { MatInputModule } from '@angular/material/input';
// import { MatDialog, MatDialogModule } from '@angular/material/dialog';
// import { DragDropModule, CdkDragMove, CdkDragDrop } from '@angular/cdk/drag-drop';
// import { BehaviorSubject } from 'rxjs';
// import { AppointmentDialogComponent } from '../appointment-dialog/appointment-dialog';
// import { MatIconModule } from '@angular/material/icon';
// import { MatTooltipModule } from '@angular/material/tooltip';
// import { SortByTimePipe } from '../../pipes/sort-by-time.pipe';
// import { FilterByDatePipe } from '../../pipes/filter-by-date.pipe';
// import { Appointment } from '../../models/appointment.model';
 
 

// @Component({
//   selector: 'app-calendar-page',
//   standalone: true,
//   imports: [
//     CommonModule,
//     ReactiveFormsModule,
//     MatButtonModule,
//     MatInputModule,
//     MatDialogModule,
//     DragDropModule,
//     MatIconModule,
//     SortByTimePipe,   
//     MatTooltipModule,
//     FilterByDatePipe
//   ],
//   templateUrl: './calendar-page.html',
//   styleUrls: ['./calendar-page.scss'],
// })
// export class CalendarPageComponent implements OnInit {
//    private dialog = inject(MatDialog);

//   appointments$ = new BehaviorSubject<Appointment[]>([]);

//   today = new Date();
//   currentMonth = this.today.getMonth();
//   currentYear = this.today.getFullYear();

//   daysInMonth: string[] = [];

//   connectedDropLists: string[] = [];

//   @ViewChild('calendarGrid') calendarGrid!: ElementRef<HTMLDivElement>;

//   ngOnInit() {
//     this.generateCalendarDays();
//   }

//   generateCalendarDays() {
//     const date = new Date(this.currentYear, this.currentMonth, 1);
//     const days = [];
//     while (date.getMonth() === this.currentMonth) {
//       days.push(date.toISOString().slice(0, 10)); 
//       date.setDate(date.getDate() + 1);
//     }
//     this.daysInMonth = days;
//     this.connectedDropLists = [...this.daysInMonth];
//   }

//   openAddDialog(date: string, appointment?: Appointment) {
//     const dialogRef = this.dialog.open(AppointmentDialogComponent, {
//       data: { date, appointment },
//       panelClass: 'custom-dialog-container',
//       width: '600px',
//     });

//     dialogRef.afterClosed().subscribe((result) => {
//       if (result) {
//         let current = this.appointments$.value;
//         if (result.id) {
//           current = current.map((a) =>
//             a.id === result.id ? { ...a, title: result.title, date: result.date, time: result.time, description: result.description } : a
//           );
//         } else {
//           const newAppointment: Appointment = {
//             id: Date.now(),
//             date: result.date,
//             title: result.title,
//             time: result.time,
//             description: result.description,
//           };
//           current = [...current, newAppointment];
//         }
//         this.appointments$.next(current);
//       }
//     });
//   }

//   deleteAppointment(id: number) {
//     const filtered = this.appointments$.value.filter((a) => a.id !== id);
//     this.appointments$.next(filtered);
//   }

// appointmentsForDay(day: string): Appointment[] {
//   const appointments = this.appointments$.value || [];
//   return appointments
//     .filter(a => a.date === day)
//     .sort((a, b) => {
//       if (!a.time) return 1;
//       if (!b.time) return -1;

//       const toMinutes = (time: string) => {
//         const [h, m] = time.split(':').map(Number);
//         return h * 60 + m;
//       };

//       const diff = toMinutes(a.time) - toMinutes(b.time);
//       if (diff !== 0) return diff;

//       return a.title.localeCompare(b.title);
//     });
// }


//   drop(event: CdkDragDrop<Appointment[]>) {
//     if (!event.isPointerOverContainer) {
//       return;
//     }

//     const appointments = [...this.appointments$.value];
//     const appointment: Appointment = event.item.data;
//     const newDate = event.container.id;

//     const updated = appointments.map((a) =>
//       a.id === appointment.id ? { ...a, date: newDate } : a
//     );

//     this.appointments$.next(updated);
//   }

//   onDragMoved(event: CdkDragMove) {
//     if (!this.calendarGrid) return;

//     const el = this.calendarGrid.nativeElement;
//     const pointerX = event.pointerPosition.x;
//     const rect = el.getBoundingClientRect();

//     const scrollSpeed = 15;
//     const threshold = 60;

//     if (pointerX - rect.left < threshold) {
//       el.scrollLeft -= scrollSpeed;
//     } else if (rect.right - pointerX < threshold) {
//       el.scrollLeft += scrollSpeed;
//     }
//   }
// }
