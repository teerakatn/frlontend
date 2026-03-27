import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  ApiErrorResponse,
  UserDetailResponse,
  UserListQuery,
  UserListResponse,
  UserPayload,
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = 'http://localhost:4000';

  getUsers(query: UserListQuery): Observable<UserListResponse> {
    let params = new HttpParams()
      .set('page', query.page)
      .set('limit', query.limit)
      .set('sort', query.sort)
      .set('order', query.order);

    if (query.search.trim()) params = params.set('search', query.search.trim());
    if (query.gender) params = params.set('gender', query.gender);
    if (query.department_id) params = params.set('department_id', query.department_id);

    return this.http.get<UserListResponse>(`${this.apiBase}/users`, { params });
  }

  getUserById(id: number): Observable<UserDetailResponse> {
    return this.http.get<UserDetailResponse>(`${this.apiBase}/users/${id}`);
  }

  createUser(payload: UserPayload): Observable<UserDetailResponse> {
    return this.http.post<UserDetailResponse>(`${this.apiBase}/users`, payload);
  }

  updateUser(id: number, payload: UserPayload): Observable<UserDetailResponse> {
    return this.http.put<UserDetailResponse>(`${this.apiBase}/users/${id}`, payload);
  }

  deleteUser(id: number): Observable<{ success: boolean; message: string } | ApiErrorResponse> {
    return this.http.delete<{ success: boolean; message: string } | ApiErrorResponse>(`${this.apiBase}/users/${id}`);
  }
}
