import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { describe, beforeEach, afterEach, expect, it } from 'vitest';

import { UserPayload } from '../models/api.models';
import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UserService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('builds GET /users with active query params only', () => {
    service.getUsers({
      page: 2,
      limit: 20,
      search: 'codex',
      gender: 'male',
      department_id: '3',
      sort: 'u.first_name',
      order: 'ASC',
    }).subscribe();

    const req = httpMock.expectOne((request) => request.url === 'http://localhost:4000/users');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('limit')).toBe('20');
    expect(req.request.params.get('search')).toBe('codex');
    expect(req.request.params.get('gender')).toBe('male');
    expect(req.request.params.get('department_id')).toBe('3');
    expect(req.request.params.get('sort')).toBe('u.first_name');
    expect(req.request.params.get('order')).toBe('ASC');
    req.flush({ success: true, data: { users: [], pagination: { currentPage: 2, totalPages: 1, totalItems: 0, itemsPerPage: 20 } } });
  });

  it('calls user detail and mutation endpoints', () => {
    const payload: UserPayload = {
      first_name: 'Test',
      last_name: 'User',
      age: 22,
      gender: 'male',
      email: 'test@example.com',
      phone: null,
      department_id: null,
    };

    service.getUserById(7).subscribe();
    httpMock.expectOne('http://localhost:4000/users/7').flush({ success: true, data: {} });

    service.createUser(payload).subscribe();
    const createReq = httpMock.expectOne('http://localhost:4000/users');
    expect(createReq.request.method).toBe('POST');
    expect(createReq.request.body).toEqual(payload);
    createReq.flush({ success: true, data: { id: 7 } });

    service.updateUser(7, payload).subscribe();
    const updateReq = httpMock.expectOne('http://localhost:4000/users/7');
    expect(updateReq.request.method).toBe('PUT');
    expect(updateReq.request.body).toEqual(payload);
    updateReq.flush({ success: true, data: { id: 7 } });

    service.deleteUser(7).subscribe();
    const deleteReq = httpMock.expectOne('http://localhost:4000/users/7');
    expect(deleteReq.request.method).toBe('DELETE');
    deleteReq.flush({ success: true, message: 'deleted' });
  });
});
