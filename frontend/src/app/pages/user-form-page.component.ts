import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { ApiValidationError, DepartmentSummary, User, UserPayload } from '../models/api.models';
import { DepartmentService } from '../services/department.service';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-user-form-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './user-form-page.component.html',
  styleUrl: './user-form-page.component.css',
})
export class UserFormPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);
  private readonly departmentService = inject(DepartmentService);
  private readonly destroyRef = inject(DestroyRef);

  readonly departments = signal<DepartmentSummary[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly pageError = signal('');
  readonly submitError = signal('');
  readonly backendErrors = signal<Record<string, string>>({});
  readonly currentUser = signal<User | null>(null);
  readonly isEditMode = computed(() => !!this.currentUser());
  readonly hasAddress = signal(false);

  readonly form = new FormGroup({
    first_name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2), Validators.maxLength(100)] }),
    last_name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2), Validators.maxLength(100)] }),
    age: new FormControl<number | null>(null, { validators: [Validators.required, Validators.min(1), Validators.max(120)] }),
    gender: new FormControl<'male' | 'female' | 'unspecified'>('unspecified', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    phone: new FormControl('', { nonNullable: true, validators: [Validators.pattern(/^[0-9\-+\s()]{10,12}$/)] }),
    department_id: new FormControl('', { nonNullable: true }),
    address: new FormGroup({
      house_no: new FormControl('', { nonNullable: true }),
      street: new FormControl('', { nonNullable: true }),
      district: new FormControl('', { nonNullable: true }),
      province: new FormControl('', { nonNullable: true }),
      postal_code: new FormControl('', { nonNullable: true }),
    }),
  });

  constructor() {
    this.bindAddressValidation();
    this.loadDepartments();
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = Number(params.get('id'));
      if (id) {
        this.loadUser(id);
      } else {
        this.loading.set(false);
      }
    });
  }

  toggleAddress(enabled: boolean): void {
    const wasEnabled = this.hasAddress();
    this.setAddressEnabled(enabled);
    if (wasEnabled && !enabled) {
      this.clearAddressFields();
    }
  }

  controlError(path: string): string {
    const backend = this.backendErrors()[path];
    if (backend) return backend;

    const control = this.resolveControl(path);
    if (!control || !control.touched || !control.invalid) return '';
    if (control.hasError('required')) return 'This field is required.';
    if (control.hasError('email')) return 'Please enter a valid email address.';
    if (control.hasError('minlength')) return 'Please enter at least 2 characters.';
    if (control.hasError('maxlength')) return 'Please enter no more than 100 characters.';
    if (control.hasError('min') || control.hasError('max')) return 'Please enter a value between 1 and 120.';
    if (control.hasError('pattern') && path === 'phone') return 'Phone number must be 10 to 12 characters.';
    if (control.hasError('pattern') && path === 'address.postal_code') return 'Postal code must be exactly 5 digits.';
    return 'Please review this field.';
  }

  submit(): void {
    this.submitError.set('');
    this.backendErrors.set({});
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const payload = this.buildPayload();
    const currentUser = this.currentUser();
    this.saving.set(true);

    const request$ = currentUser ? this.userService.updateUser(currentUser.id, payload) : this.userService.createUser(payload);
    request$
      .pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.saving.set(false)))
      .subscribe({
        next: (response) => this.router.navigate(['/users', response.data.id]),
        error: (error: HttpErrorResponse) => {
          this.submitError.set(error.error?.message || 'Unable to save user right now.');
          this.backendErrors.set(this.toErrorMap(error.error?.errors ?? []));
        },
      });
  }

  private loadDepartments(): void {
    this.departmentService.getDepartments()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => this.departments.set(response.data),
        error: (error: HttpErrorResponse) => this.pageError.set(error.error?.message || 'Unable to load departments.'),
      });
  }

  private loadUser(id: number): void {
    this.loading.set(true);
    this.userService.getUserById(id)
      .pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          const user = response.data;
          this.currentUser.set(user);
          this.setAddressEnabled(!!user.address);
          this.form.patchValue({
            first_name: user.first_name,
            last_name: user.last_name,
            age: user.age,
            gender: user.gender,
            email: user.email,
            phone: user.phone || '',
            department_id: user.department?.id ? String(user.department.id) : '',
            address: {
              house_no: user.address?.house_no || '',
              street: user.address?.street || '',
              district: user.address?.district || '',
              province: user.address?.province || '',
              postal_code: user.address?.postal_code || '',
            },
          });
        },
        error: (error: HttpErrorResponse) => this.pageError.set(error.error?.message || 'Unable to load this user.'),
      });
  }

  private buildPayload(): UserPayload {
    const value = this.form.getRawValue();
    const payload: UserPayload = {
      first_name: value.first_name.trim(),
      last_name: value.last_name.trim(),
      age: Number(value.age),
      gender: value.gender,
      email: value.email.trim(),
      phone: value.phone.trim() || null,
      department_id: value.department_id ? Number(value.department_id) : null,
    };

    if (this.hasAddress()) {
      payload.address = {
        house_no: value.address.house_no.trim(),
        street: value.address.street.trim() || null,
        district: value.address.district.trim(),
        province: value.address.province.trim(),
        postal_code: value.address.postal_code.trim(),
      };
    } else if (this.isEditMode()) {
      payload.address = null;
    }

    return payload;
  }

  private bindAddressValidation(): void {
    const address = this.form.controls.address.controls;
    const required = this.hasAddress() ? [Validators.required] : [];
    address.house_no.setValidators(required);
    address.district.setValidators(required);
    address.province.setValidators(required);
    address.postal_code.setValidators(this.hasAddress() ? [Validators.required, Validators.pattern(/^\d{5}$/)] : []);
    Object.values(address).forEach((control) => control.updateValueAndValidity({ emitEvent: false }));
  }

  private setAddressEnabled(enabled: boolean): void {
    this.hasAddress.set(enabled);
    this.bindAddressValidation();
  }

  private clearAddressFields(): void {
    this.form.controls.address.reset({ house_no: '', street: '', district: '', province: '', postal_code: '' });
  }

  private resolveControl(path: string): AbstractControl | null {
    return this.form.get(path);
  }

  private toErrorMap(errors: ApiValidationError[]): Record<string, string> {
    return errors.reduce<Record<string, string>>((acc, error) => {
      acc[error.field] = error.message;
      return acc;
    }, {});
  }
}


