import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { describe, beforeEach, expect, it, vi } from 'vitest';

import { DepartmentService } from '../services/department.service';
import { DepartmentsPageComponent } from './departments-page.component';

describe('DepartmentsPageComponent', () => {
  let fixture: ComponentFixture<DepartmentsPageComponent>;
  let component: DepartmentsPageComponent;

  const departmentService = {
    getDepartments: vi.fn(() => of({ success: true, data: [{ id: 1, name: 'Engineering', user_count: 4 }] })),
  };

  beforeEach(async () => {
    departmentService.getDepartments.mockClear();
    await TestBed.configureTestingModule({
      imports: [DepartmentsPageComponent],
      providers: [provideRouter([]), { provide: DepartmentService, useValue: departmentService }],
    }).compileComponents();

    fixture = TestBed.createComponent(DepartmentsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads departments successfully', () => {
    expect(component.departments().length).toBe(1);
    expect(component.loading()).toBe(false);
  });

  it('captures service errors', async () => {
    departmentService.getDepartments.mockReturnValueOnce(throwError(() => new HttpErrorResponse({ error: { message: 'load fail' } })));
    fixture = TestBed.createComponent(DepartmentsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component.errorMessage()).toBe('load fail');
  });
});
