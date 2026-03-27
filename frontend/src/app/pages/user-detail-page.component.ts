import { CommonModule, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { User } from '../models/api.models';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-user-detail-page',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  templateUrl: './user-detail-page.component.html',
  styleUrl: './user-detail-page.component.css',
})
export class UserDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);
  private readonly destroyRef = inject(DestroyRef);

  readonly user = signal<User | null>(null);
  readonly loading = signal(true);
  readonly deleting = signal(false);
  readonly errorMessage = signal('');

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = Number(params.get('id'));
      if (!id) {
        this.errorMessage.set('Invalid user id.');
        this.loading.set(false);
        return;
      }
      this.fetchUser(id);
    });
  }

  deleteUser(): void {
    const user = this.user();
    if (!user) return;
    if (!window.confirm(`Delete ${user.first_name} ${user.last_name}?`)) return;

    this.deleting.set(true);
    this.userService.deleteUser(user.id)
      .pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/users']),
        error: (error: HttpErrorResponse) => this.errorMessage.set(error.error?.message || 'Unable to delete this user.'),
      });
  }

  private fetchUser(id: number): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.userService.getUserById(id)
      .pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => this.user.set(response.data),
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(error.error?.message || 'Unable to load user detail.');
          this.user.set(null);
        },
      });
  }
}


