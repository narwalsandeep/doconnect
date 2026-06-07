import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ToastService } from '../../../core/services/toast.service';
import { SwitchComponent } from '../../../shared/components/switch/switch.component';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, SwitchComponent],
  template: `
    <div class="ui-card ui-card-body">
      <h2 class="text-center text-2xl font-bold text-content">Create Account</h2>
      <p class="mt-2 text-center text-sm text-content-muted">Join Doconnect as a patient or doctor</p>

      <div class="ui-segment mt-6">
        <button type="button" class="ui-segment-item"
          [class.ui-segment-active]="role()==='patient'"
          (click)="role.set('patient')">Patient</button>
        <button type="button" class="ui-segment-item"
          [class.ui-segment-active]="role()==='doctor'"
          (click)="role.set('doctor')">Doctor</button>
      </div>

      <form class="mt-6 space-y-4" [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="ui-label">First Name</label>
            <input class="ui-input" formControlName="firstName" />
          </div>
          <div>
            <label class="ui-label">Last Name</label>
            <input class="ui-input" formControlName="lastName" />
          </div>
        </div>
        <div>
          <label class="ui-label">Email</label>
          <input type="email" class="ui-input" formControlName="email" />
        </div>
        <div>
          <label class="ui-label">Mobile</label>
          <input class="ui-input" formControlName="mobile" placeholder="+1 (555) 010-1000" />
        </div>
        <div>
          <label class="ui-label">Password</label>
          <input type="password" class="ui-input" formControlName="password" />
        </div>
        <div>
          <label class="ui-label">Confirm Password</label>
          <input type="password" class="ui-input" formControlName="confirmPassword" />
        </div>
        <div class="flex items-center justify-between rounded-button border border-border px-4 py-3">
          <div class="text-sm text-content-secondary">
            I accept the
            <a routerLink="/faq" class="text-content-muted hover:text-content">Terms & Conditions</a>
          </div>
          <app-switch formControlName="terms" />
        </div>
        <button type="submit" class="ui-btn-primary w-full" [disabled]="form.invalid">Create Account</button>
      </form>

      <div class="ui-divider my-6"></div>
      <div class="flex justify-center gap-3">
        <button type="button" class="ui-btn-secondary flex-1">Google</button>
        <button type="button" class="ui-btn-secondary flex-1">Facebook</button>
        <button type="button" class="ui-btn-secondary flex-1">LinkedIn</button>
      </div>

      <p class="mt-6 text-center text-sm text-content-muted">
        Already have an account?
        <a routerLink="/auth/login" class="font-medium text-content-muted hover:text-content">Sign in</a>
      </p>
    </div>
  `,
})
export class SignupComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly role = signal<'patient' | 'doctor'>('patient');

  readonly form = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    mobile: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required],
    terms: [false, Validators.requiredTrue],
  });

  onSubmit(): void {
    this.toast.success('Account created! Please verify your email and mobile.');
    this.router.navigate(['/auth/verify-otp']);
  }
}
