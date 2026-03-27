import { ComponentFixture, TestBed } from '@angular/core/testing';
import { convertToParamMap, ActivatedRoute, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { describe, beforeEach, expect, it, vi } from 'vitest';

import { DepartmentService } from '../services/department.service';
import { DepartmentDetailPageComponent } from './department-detail-page.component';

describe('DepartmentDetailPageComponent', () => {
  let fixture: ComponentFixture<DepartmentDetailPageComponent>;
  let component: DepartmentDetailPageComponent;

  const paramMap$ = new BehaviorSubject(convertToParamMap({ id: '3' }));
  const departmentService = {
    getDepartmentById: vi.fn(() => of({ success: true, data: { id: 3, name: 'Marketing', user_count: 2, users: [{ id: 1, first_name: 'A', last_name: 'B', age: 20, gender: 'male', email: 'a@b.com', phone: null }] } })),
  };

  beforeEach(async () => {
    departmentService.getDepartmentById.mockClear();
    await TestBed.configureTestingModule({
      imports: [DepartmentDetailPageComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { paramMap: paramMap$.asObservable(), snapshot: { paramMap: convertToParamMap({ id: '3' }) } } },
        { provide: DepartmentService, useValue: departmentService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DepartmentDetailPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads department detail on init', () => {
    expect(departmentService.getDepartmentById).toHaveBeenCalledWith(3);
    expect(component.department()?.name).toBe('Marketing');
    expect(component.department()?.users.length).toBe(1);
  });
});
