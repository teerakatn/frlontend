import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged, finalize, merge } from 'rxjs';

import {
  DEFAULT_USER_QUERY,
  DepartmentSummary,
  PaginationMeta,
  User,
  UserListQuery,
} from '../models/api.models';
import { DepartmentService } from '../services/department.service';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-users-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './users-page.component.html',
  styleUrl: './users-page.component.css',
})
export class UsersPageComponent {
  private readonly userService = inject(UserService);
  private readonly departmentService = inject(DepartmentService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly users = signal<User[]>([]);
  readonly departments = signal<DepartmentSummary[]>([]);
  readonly loading = signal(true);
  readonly departmentsLoading = signal(true);
  readonly errorMessage = signal('');
  readonly departmentsError = signal('');
  readonly pagination = signal<PaginationMeta>({ currentPage: 1, totalPages: 1, totalItems: 0, itemsPerPage: 10 });
  readonly query = signal<UserListQuery>({ ...DEFAULT_USER_QUERY });

  private syncingForm = false;

  readonly filterForm = new FormGroup({
    search: new FormControl(DEFAULT_USER_QUERY.search, { nonNullable: true }),
    gender: new FormControl(DEFAULT_USER_QUERY.gender, { nonNullable: true }),
    department_id: new FormControl(DEFAULT_USER_QUERY.department_id, { nonNullable: true }),
    sort: new FormControl(DEFAULT_USER_QUERY.sort, { nonNullable: true }),
    order: new FormControl(DEFAULT_USER_QUERY.order, { nonNullable: true }),
    limit: new FormControl(DEFAULT_USER_QUERY.limit, { nonNullable: true }),
  });

  constructor() {
    this.bindQueryParams();
    this.bindFilterControls();
    this.loadDepartments();
  }

  trackByUserId(_: number, user: User): number {
    return user.id;
  }

  visiblePages(): number[] {
    const { currentPage, totalPages } = this.pagination();
    const start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, currentPage + 2);
    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  }

  onPageChange(page: number): void {
    if (page < 1 || page > this.pagination().totalPages || page === this.query().page) return;
    this.updateQueryParams({ page });
  }

  genderLabel(gender: User['gender']): string {
    return { male: 'Male', female: 'Female', unspecified: 'Unspecified' }[gender];
  }

  private bindQueryParams(): void {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const nextQuery: UserListQuery = {
        page: this.parseNumber(params.get('page'), DEFAULT_USER_QUERY.page),
        limit: this.parseNumber(params.get('limit'), DEFAULT_USER_QUERY.limit),
        search: params.get('search') ?? DEFAULT_USER_QUERY.search,
        gender: params.get('gender') ?? DEFAULT_USER_QUERY.gender,
        department_id: params.get('department_id') ?? DEFAULT_USER_QUERY.department_id,
        sort: params.get('sort') ?? DEFAULT_USER_QUERY.sort,
        order: (params.get('order')?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC') as 'ASC' | 'DESC',
      };

      this.syncingForm = true;
      this.filterForm.patchValue(nextQuery, { emitEvent: false });
      this.syncingForm = false;
      this.query.set(nextQuery);
      this.loadUsers(nextQuery);
    });
  }

  private bindFilterControls(): void {
    this.filterForm.controls.search.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((search) => {
        if (this.syncingForm) return;
        this.updateQueryParams({ search, page: 1 });
      });

    merge(
      this.filterForm.controls.gender.valueChanges,
      this.filterForm.controls.department_id.valueChanges,
      this.filterForm.controls.sort.valueChanges,
      this.filterForm.controls.order.valueChanges,
      this.filterForm.controls.limit.valueChanges,
    ).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      if (this.syncingForm) return;
      this.updateQueryParams({
        gender: this.filterForm.controls.gender.value,
        department_id: this.filterForm.controls.department_id.value,
        sort: this.filterForm.controls.sort.value,
        order: this.filterForm.controls.order.value,
        limit: Number(this.filterForm.controls.limit.value),
        page: 1,
      });
    });
  }

  private loadUsers(query: UserListQuery): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.userService.getUsers(query)
      .pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          this.users.set(response.data.users);
          this.pagination.set(response.data.pagination);
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(error.error?.message || 'Unable to load users right now.');
          this.users.set([]);
        },
      });
  }

  private loadDepartments(): void {
    this.departmentsLoading.set(true);
    this.departmentsError.set('');

    this.departmentService.getDepartments()
      .pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.departmentsLoading.set(false)))
      .subscribe({
        next: (response) => this.departments.set(response.data),
        error: (error: HttpErrorResponse) => this.departmentsError.set(error.error?.message || 'Unable to load departments.'),
      });
  }

  private updateQueryParams(patch: Partial<UserListQuery>): void {
    const nextQuery = { ...this.query(), ...patch };
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        page: nextQuery.page === DEFAULT_USER_QUERY.page ? null : nextQuery.page,
        limit: nextQuery.limit === DEFAULT_USER_QUERY.limit ? null : nextQuery.limit,
        search: nextQuery.search.trim() || null,
        gender: nextQuery.gender || null,
        department_id: nextQuery.department_id || null,
        sort: nextQuery.sort === DEFAULT_USER_QUERY.sort ? null : nextQuery.sort,
        order: nextQuery.order === DEFAULT_USER_QUERY.order ? null : nextQuery.order,
      },
      queryParamsHandling: '',
    });
  }

  private parseNumber(value: string | null, fallback: number): number {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
  }
}



