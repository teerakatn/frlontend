import { ComponentFixture, TestBed } from '@angular/core/testing';
import { convertToParamMap, ActivatedRoute, provideRouter, Router } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { describe, beforeEach, expect, it, vi } from 'vitest';

import { UserService } from '../services/user.service';
import { UserDetailPageComponent } from './user-detail-page.component';

describe('UserDetailPageComponent', () => {
  let fixture: ComponentFixture<UserDetailPageComponent>;
  let component: UserDetailPageComponent;
  let router: Router;

  const paramMap$ = new BehaviorSubject(convertToParamMap({ id: '5' }));
  const userService = {
    getUserById: vi.fn(() => of({ success: true, data: { id: 5, first_name: 'Jane', last_name: 'Doe', age: 32, gender: 'female', email: 'jane@example.com', phone: null, department: null, address: null, created_at: '', updated_at: '' } })),
    deleteUser: vi.fn(() => of({ success: true, message: 'deleted' })),
  };

  beforeEach(async () => {
    userService.getUserById.mockClear();
    userService.deleteUser.mockClear();
    paramMap$.next(convertToParamMap({ id: '5' }));

    await TestBed.configureTestingModule({
      imports: [UserDetailPageComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { paramMap: paramMap$.asObservable(), snapshot: { paramMap: convertToParamMap({ id: '5' }) } } },
        { provide: UserService, useValue: userService },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(UserDetailPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads the selected user on init', () => {
    expect(userService.getUserById).toHaveBeenCalledWith(5);
    expect(component.user()?.id).toBe(5);
  });

  it('does not delete when confirmation is cancelled', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    component.deleteUser();
    expect(userService.deleteUser).not.toHaveBeenCalled();
  });

  it('deletes and navigates after confirmation', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    component.deleteUser();

    expect(userService.deleteUser).toHaveBeenCalledWith(5);
    expect(navigateSpy).toHaveBeenCalledWith(['/users']);
  });
});
