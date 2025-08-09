import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'calendar',
    loadComponent: () => import('./daily-calendar/daily-calendar').then(m => m.DailyCalendarComponent)
  },  
  {
    path: 'data',
    loadComponent: () => import('./my-table/my-table').then(m => m.MyTable)
  },
    {
    path: '**',
    loadComponent: () => import('./calendar/not-found/not-found').then(m => m.NotFound)
  },
  {
    path: '',
    redirectTo: 'calendar',
    pathMatch: 'full',
  },
];
