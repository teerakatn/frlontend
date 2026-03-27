import { Routes } from '@angular/router';

import { DepartmentDetailPageComponent } from './pages/department-detail-page.component';
import { DepartmentsPageComponent } from './pages/departments-page.component';
import { UserDetailPageComponent } from './pages/user-detail-page.component';
import { UserFormPageComponent } from './pages/user-form-page.component';
import { UsersPageComponent } from './pages/users-page.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'users' },
  { path: 'users', component: UsersPageComponent },
  { path: 'users/new', component: UserFormPageComponent },
  { path: 'users/:id', component: UserDetailPageComponent },
  { path: 'users/:id/edit', component: UserFormPageComponent },
  { path: 'departments', component: DepartmentsPageComponent },
  { path: 'departments/:id', component: DepartmentDetailPageComponent },
  { path: '**', redirectTo: 'users' },
];
