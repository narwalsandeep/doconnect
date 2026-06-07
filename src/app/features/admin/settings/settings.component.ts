import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { ThemeToggleComponent } from '../../../shared/components/theme-toggle/theme-toggle.component';
import { SwitchComponent } from '../../../shared/components/switch/switch.component';
import { SelectComponent, SelectOption } from '../../../shared/components/select/select.component';
import { SAMPLE_CONTACT } from '../../../core/config/sample-data.config';
import { MfaSettingsPanelComponent } from '../../../shared/components/security/mfa-settings-panel/mfa-settings-panel.component';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    ThemeToggleComponent,
    SwitchComponent,
    SelectComponent,
    MfaSettingsPanelComponent,
  ],
  template: `
    <div class="ui-portal-page">
      <div class="ui-detail-grid">
        <div class="ui-form-stack lg:col-span-2">
          <form class="ui-card ui-card-body space-y-5" [formGroup]="platformForm" (ngSubmit)="savePlatform()">
            <h3 class="font-semibold text-content">General Settings</h3>

            <div>
              <label class="ui-label">Platform Name</label>
              <input type="text" class="ui-input" formControlName="platformName" />
            </div>
            <div>
              <label class="ui-label">Support Email</label>
              <input type="email" class="ui-input" formControlName="supportEmail" />
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <app-select
                label="Default Currency"
                formControlName="defaultCurrency"
                [options]="currencyOptions"
              />
              <div>
                <label class="ui-label">Platform Commission (%)</label>
                <input type="number" class="ui-input" formControlName="commissionPercent" min="0" max="50" />
              </div>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="ui-label">Booking Slot Duration (minutes)</label>
                <input type="number" class="ui-input" formControlName="slotDuration" min="15" step="15" />
              </div>
              <div>
                <label class="ui-label">Minimum Advance Booking (hours)</label>
                <input type="number" class="ui-input" formControlName="advanceBookingHours" min="1" />
              </div>
            </div>

            <button type="submit" class="ui-btn-primary" [disabled]="platformForm.invalid">Save General Settings</button>
          </form>

          <form class="ui-card ui-card-body space-y-5" [formGroup]="cancellationForm" (ngSubmit)="saveCancellation()">
            <h3 class="font-semibold text-content">Cancellation Policy</h3>
            <p class="text-sm text-content-muted">
              Define refund rules when patients or doctors cancel appointments.
            </p>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="ui-label">Free Cancellation Window (hours before)</label>
                <input type="number" class="ui-input" formControlName="cancellationHours" min="1" />
                <p class="mt-1 text-xs text-content-muted">Cancellations within this window may incur fees.</p>
              </div>
              <div>
                <label class="ui-label">Refund Percentage (%)</label>
                <input type="number" class="ui-input" formControlName="cancellationRefundPercent" min="0" max="100" />
                <p class="mt-1 text-xs text-content-muted">Percentage refunded for late cancellations.</p>
              </div>
            </div>

            <div>
              <label class="ui-label">Policy Description</label>
              <textarea
                class="ui-input min-h-24 resize-y"
                formControlName="policyDescription"
                rows="4"
              ></textarea>
            </div>

            <div class="rounded-button border border-border bg-surface-secondary p-4 text-sm text-content-secondary">
              <strong>Preview:</strong> Patients cancelling more than
              {{ cancellationForm.value.cancellationHours }} hours before their appointment receive a full refund.
              Late cancellations receive {{ cancellationForm.value.cancellationRefundPercent }}% refund.
            </div>

            <button type="submit" class="ui-btn-primary" [disabled]="cancellationForm.invalid">
              Save Cancellation Policy
            </button>
          </form>
        </div>

        <div class="space-y-6">
          <div class="ui-card ui-card-body">
            <h3 class="font-semibold text-content">Security</h3>
            <p class="mt-1 text-sm text-content-muted">Your account protection and platform-wide 2FA policy</p>
            <div class="mt-4">
              <app-mfa-settings-panel [userId]="userId" [showPlatformPolicy]="true" />
            </div>
          </div>

          <div class="ui-card ui-card-body">
            <h3 class="font-semibold text-content">Appearance</h3>
            <p class="mt-1 text-sm text-content-muted">Toggle between light and dark mode for the admin portal.</p>
            <div class="mt-4">
              <app-theme-toggle />
            </div>
          </div>

          <div class="ui-card ui-card-body">
            <h3 class="font-semibold text-content">Notification Settings</h3>
            <form class="mt-4 space-y-3" [formGroup]="notificationForm" (ngSubmit)="saveNotifications()">
              @for (item of notificationItems; track item.key) {
                <div class="flex items-center justify-between rounded-button border border-border px-4 py-3">
                  <div>
                    <p class="text-sm font-medium text-content">{{ item.label }}</p>
                    <p class="text-xs text-content-muted">{{ item.description }}</p>
                  </div>
                  <app-switch [formControlName]="item.key" />
                </div>
              }
              <button type="submit" class="ui-btn-secondary w-full">Save Notifications</button>
            </form>
          </div>

          <div class="ui-card ui-card-body">
            <h3 class="font-semibold text-content">System Info</h3>
            <dl class="mt-4 space-y-2 text-sm">
              <div class="flex justify-between">
                <dt class="text-content-muted">Environment</dt>
                <dd><span class="ui-badge">Development</span></dd>
              </div>
              <div class="flex justify-between">
                <dt class="text-content-muted">API Version</dt>
                <dd class="font-medium">v1.0.0</dd>
              </div>
              <div class="flex justify-between">
                <dt class="text-content-muted">Last Settings Update</dt>
                <dd class="font-medium">{{ lastUpdated }}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class SettingsComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly userId = this.auth.currentUser()?.id ?? 'admin-1';
  lastUpdated = '2026-06-01';

  readonly currencyOptions: SelectOption[] = [
    { value: 'GBP', label: 'GBP', description: 'British Pound' },
    { value: 'USD', label: 'USD', description: 'US Dollar' },
    { value: 'EUR', label: 'EUR', description: 'Euro' },
    { value: 'INR', label: 'INR', description: 'Indian Rupee' },
  ];

  readonly notificationItems = [
    { key: 'signup', label: 'New signup alerts', description: 'Notify when a new user registers' },
    { key: 'booking', label: 'New booking notifications', description: 'Alert on new appointment bookings' },
    { key: 'review', label: 'Review moderation alerts', description: 'Flag new reviews for moderation' },
    { key: 'payout', label: 'Payout reminders', description: 'Remind before scheduled doctor payouts' },
  ];

  readonly platformForm = this.fb.group({
    platformName: ['Doconnect', Validators.required],
    supportEmail: [SAMPLE_CONTACT.supportEmail, [Validators.required, Validators.email]],
    defaultCurrency: ['GBP', Validators.required],
    commissionPercent: [15, [Validators.required, Validators.min(0), Validators.max(50)]],
    slotDuration: [30, [Validators.required, Validators.min(15)]],
    advanceBookingHours: [48, [Validators.required, Validators.min(1)]],
  });

  readonly cancellationForm = this.fb.group({
    cancellationHours: [24, [Validators.required, Validators.min(1)]],
    cancellationRefundPercent: [50, [Validators.required, Validators.min(0), Validators.max(100)]],
    policyDescription: [
      'Full refund for cancellations made at least 24 hours before the appointment. Late cancellations receive a 50% refund. No-shows are non-refundable.',
      Validators.required,
    ],
  });

  readonly notificationForm = this.fb.group({
    signup: [true],
    booking: [true],
    review: [true],
    payout: [false],
  });

  savePlatform(): void {
    if (this.platformForm.invalid) return;
    this.lastUpdated = new Date().toISOString().split('T')[0];
    this.toast.success('General settings saved');
  }

  saveCancellation(): void {
    if (this.cancellationForm.invalid) return;
    this.lastUpdated = new Date().toISOString().split('T')[0];
    this.toast.success('Cancellation policy updated');
  }

  saveNotifications(): void {
    this.lastUpdated = new Date().toISOString().split('T')[0];
    this.toast.show('Notification settings saved', 'info');
  }
}
