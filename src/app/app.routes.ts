import { Routes } from '@angular/router';

import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { TodoListComponent } from './components/todo-list/todo-list.component';
import { AuthGuard } from './services/auth.guard'; //Decides if route access is allowed
//Usually checks if user is logged in (JWT exists)

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { 
    path: 'todos', 
    component: TodoListComponent,
    canActivate: [AuthGuard]
  },
  { path: '**', redirectTo: '/login' }
];
