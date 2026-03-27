import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { DepartmentSummary } from '../models/api.models';
import { DepartmentService } from '../services/department.service';

@Component({
  selector: 'app-departments-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './departments-page.component.html',
  styleUrl: './departments-page.component.css',
})
export class DepartmentsPageComponent {
  private readonly departmentService = inject(DepartmentService);
  private readonly destroyRef = inject(DestroyRef);

  readonly departments = signal<DepartmentSummary[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');

  constructor() {
    this.loadDepartments();
  }

  private loadDepartments(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.departmentService.getDepartments()
      .pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => this.departments.set(response.data),
        error: (error: HttpErrorResponse) => this.errorMessage.set(error.error?.message || 'Unable to load departments.'),
      });
  }
}


