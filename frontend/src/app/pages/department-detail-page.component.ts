import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { DepartmentDetail } from '../models/api.models';
import { DepartmentService } from '../services/department.service';

@Component({
  selector: 'app-department-detail-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './department-detail-page.component.html',
  styleUrl: './department-detail-page.component.css',
})
export class DepartmentDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly departmentService = inject(DepartmentService);
  private readonly destroyRef = inject(DestroyRef);

  readonly department = signal<DepartmentDetail | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal('');

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = Number(params.get('id'));
      if (!id) {
        this.errorMessage.set('Invalid department id.');
        this.loading.set(false);
        return;
      }
      this.loadDepartment(id);
    });
  }

  private loadDepartment(id: number): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.departmentService.getDepartmentById(id)
      .pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => this.department.set(response.data),
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(error.error?.message || 'Unable to load department detail.');
          this.department.set(null);
        },
      });
  }
}


