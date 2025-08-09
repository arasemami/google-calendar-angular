// import { Pipe, PipeTransform } from '@angular/core';
// import { Appointment } from '../models/appointment.model'; // Adjust path if needed

// @Pipe({
//   name: 'sortByTime',
//   standalone: true,
// })
// export class SortByTimePipe implements PipeTransform {
//   transform(appointments: Appointment[] | null | undefined): Appointment[] {
//     if (!appointments) return [];

//     return appointments.slice().sort((a, b) => {
//       if (!a.time) return -1;  
//       if (!b.time) return 1;

//       const getMinutes = (timeStr: string) => {
//         const [h, m] = timeStr.split(':').map(Number);
//         return h * 60 + m;
//       };

//       const diff = getMinutes(a.time) - getMinutes(b.time);

//       if (diff !== 0) {
//         return diff; 
//       }

//       if (a.title && b.title) {
//         return a.title.localeCompare(b.title);
//       }

//       return a.id - b.id;
//     });
//   }
// }
