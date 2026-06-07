import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { SwitchComponent } from '../../../shared/components/switch/switch.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, SwitchComponent],
  template: `
    <div class="ui-card ui-card-body">
      <h2 class="text-center text-2xl font-bold text-content">Welcome Back</h2>
      <p class="mt-2 text-center text-sm text-content-muted">Sign in to your Doconnect account</p>

      <form class="mt-8 space-y-4" [formGroup]="form" (ngSubmit)="onSubmit()">
        <div>
          <label class="ui-label">Email</label>
          <input type="email" class="ui-input" formControlName="email" placeholder="you@example.com" />
        </div>
        <div>
          <label class="ui-label">Password</label>
          <input type="password" class="ui-input" formControlName="password" placeholder="••••••••" />
        </div>
        <div class="flex items-center justify-between text-sm">
          <span class="text-content-secondary">Remember me</span>
          <app-switch formControlName="remember" />
        </div>
        <div class="text-right">
          <a routerLink="/auth/forgot-password" class="text-content-muted hover:text-content">Forgot password?</a>
        </div>
        <button type="submit" class="ui-btn-primary w-full" [disabled]="form.invalid">Sign In</button>
      </form>

      <div class="ui-divider my-6"></div>

      <p class="text-center text-sm text-content-muted">Quick demo access</p>
      <div class="mt-3 grid gap-2">
        @for (account of auth.demoAccounts; track account.email) {
          <button type="button" class="ui-btn-secondary w-full" (click)="demoLogin(account.role)">
            {{ account.label }}
          </button>
        }
      </div>

      <p class="mt-6 text-center text-sm text-content-muted">
        Don't have an account?
        <a routerLink="/auth/signup" class="font-medium text-content-muted hover:text-content">Sign up</a>
      </p>
    </div>
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    remember: [false],
  });

  onSubmit(): void {
    const { email, password } = this.form.getRawValue();
    const result = this.auth.login(email!, password!);
    if (!result.success) {
      this.toast.error('Invalid credentials. Use demo buttons or patient@demo.com / demo1234');
      return;
    }
    if (result.requiresMfa) {
      this.toast.info('Enter your verification code to complete sign-in');
      this.router.navigate(['/auth/verify-otp'], { queryParams: { flow: 'login' } });
      return;
    }
    this.toast.success('Signed in successfully');
    this.router.navigate([this.auth.portalRoute()]);
  }

  demoLogin(role: 'patient' | 'doctor' | 'admin'): void {
    const result = this.auth.loginAsRole(role);
    if (!result.success) {
      this.toast.error('Demo login failed');
      return;
    }
    if (result.requiresMfa) {
      this.toast.info('Enter your verification code to complete sign-in');
      this.router.navigate(['/auth/verify-otp'], { queryParams: { flow: 'login' } });
      return;
    }
    this.toast.success(`Signed in as ${role}`);
    this.router.navigate([this.auth.portalRoute()]);
  }
}
