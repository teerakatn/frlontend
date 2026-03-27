import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { convertToParamMap, ActivatedRoute, provideRouter, Router } from '@angular/router';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { describe, beforeEach, expect, it, vi } from 'vitest';

import { DepartmentService } from '../services/department.service';
import { UserService } from '../services/user.service';
import { UsersPageComponent } from './users-page.component';

describe('UsersPageComponent', () => {
  let fixture: ComponentFixture<UsersPageComponent>;
  let component: UsersPageComponent;
  let router: Router;

  const queryParamMap$ = new BehaviorSubject(convertToParamMap({}));
  const userService = {
    getUsers: vi.fn(() => of({ success: true, data: { users: [{ id: 1, first_name: 'Jane', last_name: 'Doe', age: 30, gender: 'female', email: 'jane@example.com', phone: null, department: null, address: null, created_at: '', updated_at: '' }], pagination: { currentPage: 1, totalPages: 3, totalItems: 1, itemsPerPage: 10 } } })),
  };
  const departmentService = {
    getDepartments: vi.fn(() => of({ success: true, data: [{ id: 1, name: 'Engineering', user_count: 2 }] })),
  };

  beforeEach(async () => {
    queryParamMap$.next(convertToParamMap({}));
    userService.getUsers.mockClear();
    departmentService.getDepartments.mockClear();

    await TestBed.configureTestingModule({
      imports: [UsersPageComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { queryParamMap: queryParamMap$.asObservable(), snapshot: { queryParamMap: convertToParamMap({}) } } },
        { provide: UserService, useValue: userService },
        { provide: DepartmentService, useValue: departmentService },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(UsersPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads users and departments on init', () => {
    expect(userService.getUsers).toHaveBeenCalled();
    expect(departmentService.getDepartments).toHaveBeenCalled();
    expect(component.users().length).toBe(1);
    expect(component.departments().length).toBe(1);
    expect(component.genderLabel('female')).toBe('Female');
  });

  it('navigates when page changes', async () => {
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    component.onPageChange(2);
    expect(navigateSpy).toHaveBeenCalled();
  });

  it('updates search through debounced query sync', async () => {
    vi.useFakeTimers();
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    component.filterForm.controls.search.setValue('alex');
    await vi.advanceTimersByTimeAsync(300);
    expect(navigateSpy).toHaveBeenCalled();
    vi.useRealTimers();
  });

  it('shows service error state when users request fails', () => {
    userService.getUsers.mockReturnValueOnce(throwError(() => new HttpErrorResponse({ error: { message: 'boom' } })));
    queryParamMap$.next(convertToParamMap({ page: '2' }));
    expect(component.errorMessage()).toBe('boom');
    expect(component.users()).toEqual([]);
  });
});

