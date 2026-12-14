import { Routes } from '@angular/router';
import { TareasPage } from './features/tareas-page/tareas-page';

export const routes: Routes = [
  { path: '', component: TareasPage },
  { path: '**', redirectTo: '' }
];