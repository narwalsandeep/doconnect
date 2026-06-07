import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../../core/services/toast.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, IconComponent],
  template: `
    <div class="ui-card ui-card-body">
      <h2 class="text-center text-2xl font-bold text-content">Reset Password</h2>
      <p class="mt-2 text-center text-sm text-content-muted">Enter your email and we'll send a reset link</p>
      <form class="mt-8 space-y-4" [formGroup]="form" (ngSubmit)="onSubmit()">
        <div>
          <label class="ui-label">Email</label>
          <input type="email" class="ui-input" formControlName="email" />
        </div>
        <button type="submit" class="ui-btn-primary w-full" [disabled]="form.invalid">Send Reset Link</button>
      </form>
      <p class="mt-6 text-center text-sm">
        <a routerLink="/auth/login" class="inline-flex items-center gap-1.5 text-content-muted hover:text-content">
          <app-icon name="arrow-right" [size]="14" className="rotate-180" /> Back to sign in
        </a>
      </p>
    </div>
  `,
})
export class ForgotPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly form = this.fb.group({ email: ['', [Validators.required, Validators.email]] });

  onSubmit(): void {
    this.toast.success('Password reset link sent to your email');
  }
}
