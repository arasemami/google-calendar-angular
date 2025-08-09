import { Component } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { AppointmentDialogComponent } from '../calendar/appointment-dialog/appointment-dialog';

interface Event {
  id: number;
  title: string;
  start: Date;
  end: Date;
  left?: number;
  width?: number;
}

@Component({
  selector: 'app-day-calendar',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './daily-calendar.html',
  styleUrls: ['./daily-calendar.scss'],
})
export class DailyCalendarComponent {
  dayStart: Date = new Date();
  allEvents: Event[] = [];
  events: Event[] = [];
  nextId = 1;
  hours = Array.from({ length: 24 }, (_, i) => i);

  // Resize state
  isResizing = false;
  resizingEvent?: Event;
  startResizeY = 0;
  originalEnd?: Date;

  // Drag state
  isDragging = false;
  draggingEvent?: Event;
  dragStartY = 0;
  originalStart?: Date;
  originalEndDrag?: Date;

  constructor(private dialog: MatDialog) {
    this.dayStart.setHours(0, 0, 0, 0);
    this.loadEventsForDay();
  }

  loadEventsForDay() {
    this.events = this.allEvents.filter(
      e => e.start.toDateString() === this.dayStart.toDateString()
    );
    this.calculatePositions();
  }

  openDialog(eventToEdit?: Event) {
    const dialogRef = this.dialog.open(AppointmentDialogComponent, {
      data: eventToEdit
        ? {
            title: eventToEdit.title,
            startHour: eventToEdit.start.getHours(),
            startMinute: eventToEdit.start.getMinutes(),
            endHour: eventToEdit.end.getHours(),
            endMinute: eventToEdit.end.getMinutes(),
            id: eventToEdit.id,
          }
        : null,
      width: '400px',
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (result.id != null) {
          const index = this.allEvents.findIndex(e => e.id === result.id);
          if (index > -1) {
            this.allEvents[index].title = result.title;
            this.allEvents[index].start = new Date(this.dayStart);
            this.allEvents[index].start.setHours(result.startHour, result.startMinute, 0, 0);
            this.allEvents[index].end = new Date(this.dayStart);
            this.allEvents[index].end.setHours(result.endHour, result.endMinute, 0, 0);
          }
        } else {
          const newEvent: Event = {
            id: this.nextId++,
            title: result.title,
            start: new Date(this.dayStart),
            end: new Date(this.dayStart),
          };
          newEvent.start.setHours(result.startHour, result.startMinute, 0, 0);
          newEvent.end.setHours(result.endHour, result.endMinute, 0, 0);
          this.allEvents.push(newEvent);
        }
        this.loadEventsForDay();
      }
    });
  }

  deleteEvent(eventId: number) {
    this.allEvents = this.allEvents.filter(e => e.id !== eventId);
    this.loadEventsForDay();
  }

  calculatePositions() {
    const events = this.events.sort((a, b) => a.start.getTime() - b.start.getTime());
    const groups: Event[][] = [];

    events.forEach(event => {
      let placed = false;
      for (const group of groups) {
        if (!group.some(e => this.isOverlap(e, event))) {
          group.push(event);
          placed = true;
          break;
        }
      }
      if (!placed) groups.push([event]);
    });

    groups.forEach(group => {
      const width = 100 / group.length;
      group.forEach((event, index) => {
        event.left = index * width;
        event.width = width;
      });
    });
  }

  isOverlap(a: Event, b: Event): boolean {
    return a.start < b.end && b.start < a.end;
  }

  getTop(event: Event): number {
    return event.start.getHours() * 60 + event.start.getMinutes();
  }

  getHeight(event: Event): number {
    const durationMinutes = (event.end.getTime() - event.start.getTime()) / (1000 * 60);
    return durationMinutes;
  }

  prevDay() {
    this.dayStart.setDate(this.dayStart.getDate() - 1);
    this.dayStart = new Date(this.dayStart);
    this.loadEventsForDay();
  }

  nextDay() {
    this.dayStart.setDate(this.dayStart.getDate() + 1);
    this.dayStart = new Date(this.dayStart);
    this.loadEventsForDay();
  }

  // --- Resizing logic ---
  startResizing(event: MouseEvent, calendarEvent: Event) {
    event.stopPropagation();
    event.preventDefault();

    this.isResizing = true;
    this.resizingEvent = calendarEvent;
    this.startResizeY = event.clientY;
    this.originalEnd = new Date(calendarEvent.end);

    document.addEventListener('mousemove', this.onResizing);
    document.addEventListener('mouseup', this.stopResizing);
  }

  onResizing = (event: MouseEvent) => {
    if (!this.isResizing || !this.resizingEvent || !this.originalEnd) return;

    const diffY = event.clientY - this.startResizeY;
    const minutesDiff = Math.round(diffY);

    // Snap to 15-minute increments
    const snappedMinutes = Math.round(minutesDiff / 15) * 15;

    const newEnd = new Date(this.originalEnd);
    newEnd.setMinutes(newEnd.getMinutes() + snappedMinutes);

    if (newEnd > this.resizingEvent.start) {
      this.resizingEvent.end = newEnd;
    }
  };

  stopResizing = () => {
    this.isResizing = false;
    this.resizingEvent = undefined;
    document.removeEventListener('mousemove', this.onResizing);
    document.removeEventListener('mouseup', this.stopResizing);
  };

  // --- Dragging logic ---
  startDragging(event: MouseEvent, calendarEvent: Event) {
    // Prevent drag if user clicked on resize handle
    if ((event.target as HTMLElement).classList.contains('resize-handle')) return;

    event.preventDefault();
    event.stopPropagation();

    this.isDragging = true;
    this.draggingEvent = calendarEvent;
    this.dragStartY = event.clientY;
    this.originalStart = new Date(calendarEvent.start);
    this.originalEndDrag = new Date(calendarEvent.end);

    document.addEventListener('mousemove', this.onDragging);
    document.addEventListener('mouseup', this.stopDragging);
  }

  onDragging = (event: MouseEvent) => {
    if (!this.isDragging || !this.draggingEvent || !this.originalStart || !this.originalEndDrag) return;

    const diffY = event.clientY - this.dragStartY;
    const minutesDiff = Math.round(diffY);

    // Snap to 15 minutes
    const snappedMinutes = Math.round(minutesDiff / 15) * 15;

    const newStart = new Date(this.originalStart);
    const newEnd = new Date(this.originalEndDrag);

    newStart.setMinutes(newStart.getMinutes() + snappedMinutes);
    newEnd.setMinutes(newEnd.getMinutes() + snappedMinutes);

    // Prevent dragging before midnight or after 24h
    // Clamp start and end between 0:00 and 24:00 exactly:
    if (
      newStart >= this.dayStart &&
      newEnd <= new Date(this.dayStart.getTime() + 24 * 60 * 60 * 1000)
    ) {
      this.draggingEvent.start = newStart;
      this.draggingEvent.end = newEnd;
    }
  };

  stopDragging = () => {
    this.isDragging = false;
    this.draggingEvent = undefined;
    document.removeEventListener('mousemove', this.onDragging);
    document.removeEventListener('mouseup', this.stopDragging);
  };
}
