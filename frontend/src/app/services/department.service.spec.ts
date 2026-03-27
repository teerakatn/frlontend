import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { describe, beforeEach, afterEach, expect, it } from 'vitest';

import { DepartmentService } from './department.service';

describe('DepartmentService', () => {
  let service: DepartmentService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DepartmentService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(DepartmentService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('calls department list and detail endpoints', () => {
    service.getDepartments().subscribe();
    const listReq = httpMock.expectOne('http://localhost:4000/departments');
    expect(listReq.request.method).toBe('GET');
    listReq.flush({ success: true, data: [] });

    service.getDepartmentById(5).subscribe();
    const detailReq = httpMock.expectOne('http://localhost:4000/departments/5');
    expect(detailReq.request.method).toBe('GET');
    detailReq.flush({ success: true, data: { id: 5, name: 'Ops', user_count: 1, users: [] } });
  });
});
