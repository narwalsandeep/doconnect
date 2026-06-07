import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-verify-otp',
  standalone: true,
  imports: [RouterLink, IconComponent],
  template: `
    <div class="ui-card ui-card-body">
      <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-brand-200 bg-brand-50">
        <app-icon name="shield" [size]="22" className="text-brand-700" />
      </div>

      <h2 class="mt-4 text-center text-2xl font-bold text-content">{{ title() }}</h2>
      <p class="mt-2 text-center text-sm text-content-muted">{{ subtitle() }}</p>

      <div class="mt-8 flex justify-center gap-2">
        @for (i of [0,1,2,3,4,5]; track i) {
          <input
            type="text"
            maxlength="1"
            class="h-12 w-10 rounded-button border border-border bg-surface text-center text-lg font-bold text-content focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
            [value]="otp()[i] || ''"
            (input)="onDigit($event, i)"
          />
        }
      </div>

      <p class="mt-4 text-center text-sm text-content-muted">
        Code expires in <span class="font-medium text-content">{{ countdown() }}s</span>
      </p>

      <button type="button" class="ui-btn-primary mt-6 w-full" (click)="verify()">{{ verifyLabel() }}</button>
      <button type="button" class="ui-btn-ghost mt-2 w-full" (click)="resend()">Resend Code</button>

      <p class="mt-6 text-center text-sm">
        <a routerLink="/auth/login" class="inline-flex items-center gap-1.5 text-content-muted hover:text-content">
          <app-icon name="arrow-right" [size]="14" className="rotate-180" /> Back to sign in
        </a>
      </p>
    </div>
  `,
})
export class VerifyOtpComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly otp = signal<string[]>(['', '', '', '', '', '']);
  readonly countdown = signal(300);
  readonly isLoginFlow = signal(false);

  readonly title = signal('Verify Your Account');
  readonly subtitle = signal('Enter the 6-digit code sent to your email and mobile');
  readonly verifyLabel = signal('Verify');

  private countdownTimer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    const flow = this.route.snapshot.queryParamMap.get('flow');
    this.isLoginFlow.set(flow === 'login');

    if (this.isLoginFlow()) {
      if (!this.auth.getPendingMfaUser()) {
        this.toast.error('Sign-in session expired. Please log in again.');
        this.router.navigate(['/auth/login']);
        return;
      }
      this.title.set('Two-Factor Verification');
      this.subtitle.set('Enter the 6-digit code from your authenticator app, email, or SMS');
      this.verifyLabel.set('Complete Sign In');
    }

    this.countdownTimer = setInterval(() => this.countdown.update((v) => Math.max(0, v - 1)), 1000);
  }

  onDigit(event: Event, index: number): void {
    const val = (event.target as HTMLInputElement).value;
    const digits = [...this.otp()];
    digits[index] = val;
    this.otp.set(digits);
  }

  verify(): void {
    const code = this.otp().join('');
    if (code.length < 6) {
      this.toast.error('Please enter the full 6-digit code');
      return;
    }

    if (this.isLoginFlow()) {
      const user = this.auth.completeMfaLogin();
      if (!user) {
        this.toast.error('Sign-in session expired. Please log in again.');
        this.router.navigate(['/auth/login']);
        return;
      }
      this.toast.success('Signed in successfully');
      this.router.navigate([this.auth.portalRoute(user.role)]);
      return;
    }

    this.toast.success('Account verified successfully!');
    this.router.navigate(['/auth/login']);
  }

  resend(): void {
    this.countdown.set(300);
    this.toast.info('New verification code sent');
  }
}
