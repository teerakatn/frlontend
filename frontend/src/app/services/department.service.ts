import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { DepartmentDetailResponse, DepartmentListResponse } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class DepartmentService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = 'http://localhost:4000';

  getDepartments(): Observable<DepartmentListResponse> {
    return this.http.get<DepartmentListResponse>(`${this.apiBase}/departments`);
  }

  getDepartmentById(id: number): Observable<DepartmentDetailResponse> {
    return this.http.get<DepartmentDetailResponse>(`${this.apiBase}/departments/${id}`);
  }
}
