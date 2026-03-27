import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { convertToParamMap, ActivatedRoute, provideRouter, Router } from '@angular/router';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { describe, beforeEach, expect, it, vi } from 'vitest';

import { DepartmentService } from '../services/department.service';
import { UserService } from '../services/user.service';
import { UserFormPageComponent } from './user-form-page.component';

@Component({ template: '', standalone: true })
class DummyRouteComponent {}

describe('UserFormPageComponent', () => {
  let fixture: ComponentFixture<UserFormPageComponent>;
  let component: UserFormPageComponent;
  let router: Router;

  const paramMap$ = new BehaviorSubject(convertToParamMap({}));
  const userService = {
    getUserById: vi.fn(() => of({ success: true, data: { id: 9, first_name: 'Edit', last_name: 'User', age: 28, gender: 'male', email: 'edit@example.com', phone: null, department: null, address: null, created_at: '', updated_at: '' } })),
    createUser: vi.fn(() => of({ success: true, data: { id: 15 } })),
    updateUser: vi.fn(() => of({ success: true, data: { id: 9 } })),
  };
  const departmentService = {
    getDepartments: vi.fn(() => of({ success: true, data: [{ id: 1, name: 'Engineering', user_count: 2 }] })),
  };

  beforeEach(async () => {
    paramMap$.next(convertToParamMap({}));
    Object.values(userService).forEach((fn) => 'mockClear' in fn && fn.mockClear());
    departmentService.getDepartments.mockClear();

    await TestBed.configureTestingModule({
      imports: [UserFormPageComponent],
      providers: [
        provideRouter([{ path: 'users', component: DummyRouteComponent }, { path: 'users/:id', component: DummyRouteComponent }]),
        { provide: ActivatedRoute, useValue: { paramMap: paramMap$.asObservable(), snapshot: { paramMap: convertToParamMap({}) } } },
        { provide: UserService, useValue: userService },
        { provide: DepartmentService, useValue: departmentService },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(UserFormPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function fillBaseForm(): void {
    component.form.patchValue({
      first_name: 'John',
      last_name: 'Smith',
      age: 25,
      gender: 'male',
      email: 'john@example.com',
      phone: '081-111-2222',
      department_id: '1',
    });
  }

  it('does not submit invalid form', () => {
    component.submit();
    expect(userService.createUser).not.toHaveBeenCalled();
    expect(userService.updateUser).not.toHaveBeenCalled();
  });

  it('creates a user with nested address payload', () => {
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fillBaseForm();
    component.toggleAddress(true);
    component.form.controls.address.patchValue({ house_no: '99', street: 'Test', district: 'Mueang', province: 'Bangkok', postal_code: '10100' });

    component.submit();

    expect(userService.createUser).toHaveBeenCalledWith(expect.objectContaining({
      first_name: 'John',
      department_id: 1,
      address: expect.objectContaining({ house_no: '99', postal_code: '10100' }),
    }));
    expect(navigateSpy).toHaveBeenCalledWith(['/users', 15]);
  });

  it('updates a user with address null when address is disabled', () => {
    component.currentUser.set({ id: 9, first_name: 'Edit', last_name: 'User', age: 28, gender: 'male', email: 'edit@example.com', phone: null, department: null, address: null, created_at: '', updated_at: '' });
    fillBaseForm();
    component.toggleAddress(false);

    component.submit();

    expect(userService.updateUser).toHaveBeenCalledWith(9, expect.objectContaining({ address: null }));
  });

  it('keeps loaded address values when edit mode initializes with an address', () => {
    userService.getUserById.mockReturnValueOnce(of({
      success: true,
      data: {
        id: 9,
        first_name: 'Edit',
        last_name: 'User',
        age: 28,
        gender: 'male',
        email: 'edit@example.com',
        phone: null,
        department: null,
        address: { house_no: '99', street: 'Test', district: 'Mueang', province: 'Bangkok', postal_code: '10100' },
        created_at: '',
        updated_at: '',
      },
    }) as any);

    paramMap$.next(convertToParamMap({ id: '9' }));

    expect(component.hasAddress()).toBe(true);
    expect(component.form.controls.address.getRawValue()).toEqual({
      house_no: '99',
      street: 'Test',
      district: 'Mueang',
      province: 'Bangkok',
      postal_code: '10100',
    });
  });

  it('maps backend validation errors on submit failure', () => {
    userService.createUser.mockReturnValueOnce(throwError(() => new HttpErrorResponse({ error: { message: 'Validation failed', errors: [{ field: 'email', message: 'Email exists' }] } })));
    fillBaseForm();

    component.submit();

    expect(component.submitError()).toBe('Validation failed');
    expect(component.backendErrors()['email']).toBe('Email exists');
  });
});


