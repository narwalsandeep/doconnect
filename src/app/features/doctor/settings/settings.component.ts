import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { ThemeToggleComponent } from '../../../shared/components/theme-toggle/theme-toggle.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { SwitchComponent } from '../../../shared/components/switch/switch.component';
import { SelectComponent, SelectOption } from '../../../shared/components/select/select.component';
import { TabsComponent } from '../../../shared/components/tabs/tabs.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { MfaSettingsPanelComponent } from '../../../shared/components/security/mfa-settings-panel/mfa-settings-panel.component';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    ThemeToggleComponent,
    ModalComponent,
    SwitchComponent,
    SelectComponent,
    TabsComponent,
    IconComponent,
    MfaSettingsPanelComponent,
  ],
  template: `
    <div class="ui-portal-page max-w-3xl">
      <app-tabs [tabs]="settingsTabs" [active]="activeTab()" (tabChange)="activeTab.set($event)" />

      <div class="ui-card ui-card-body">
        @if (activeTab() === 'notifications') {
          <form class="space-y-4" [formGroup]="generalForm" (ngSubmit)="saveGeneral()">
            <app-select label="Timezone" formControlName="timezone" [options]="timezoneOptions" />
            <app-select label="Appointment Reminders" formControlName="reminderHours" [options]="reminderOptions" />
            <div class="ui-setting-row">
              <div>
                <p class="font-medium text-content">Email Notifications</p>
                <p class="text-sm text-content-muted">Booking confirmations and cancellations</p>
              </div>
              <app-switch formControlName="emailNotifications" />
            </div>
            <div class="ui-setting-row">
              <div>
                <p class="font-medium text-content">SMS Reminders</p>
                <p class="text-sm text-content-muted">Text message before appointments</p>
              </div>
              <app-switch formControlName="smsReminders" />
            </div>
            <button type="submit" class="ui-btn-primary">Save Preferences</button>
          </form>
        }

        @if (activeTab() === 'appearance') {
          <p class="text-sm text-content-muted">Switch between light and dark mode</p>
          <div class="ui-setting-row mt-4">
            <span class="text-sm text-content-secondary">Theme</span>
            <app-theme-toggle />
          </div>
        }

        @if (activeTab() === 'security') {
          <app-mfa-settings-panel [userId]="userId" />

          <div class="ui-divider my-8"></div>

          <h2 class="ui-section-title">Change Password</h2>
          <p class="mt-1 text-sm text-content-muted">Update your password regularly for security</p>
          <form class="mt-6 space-y-4" (ngSubmit)="changePassword()">
            <div>
              <label class="ui-label">Current Password</label>
              <input type="password" class="ui-input" [(ngModel)]="password.current" name="current" />
            </div>
            <div>
              <label class="ui-label">New Password</label>
              <input type="password" class="ui-input" [(ngModel)]="password.new" name="newPassword" />
            </div>
            <div>
              <label class="ui-label">Confirm New Password</label>
              <input type="password" class="ui-input" [(ngModel)]="password.confirm" name="confirmPassword" />
            </div>
            <button type="submit" class="ui-btn-primary">Update Password</button>
          </form>

          <div class="mt-8 rounded-card border border-danger/30 p-4">
            <div class="flex items-center gap-2">
              <app-icon name="info" [size]="18" className="text-danger" />
              <h2 class="font-semibold text-danger">Danger Zone</h2>
            </div>
            <p class="mt-2 text-sm text-content-muted">Permanently delete your account and all associated data.</p>
            <button type="button" class="ui-btn-danger mt-4" (click)="showDelete.set(true)">Delete Account</button>
          </div>
        }
      </div>

      <app-modal
        [open]="showDelete()"
        title="Delete Account"
        confirmLabel="Delete My Account"
        (close)="showDelete.set(false)"
        (confirm)="deleteAccount()"
      >
        <p class="text-content-secondary">
          This will permanently delete your doctor profile, bookings history, and all data.
          Type <strong>DELETE</strong> to confirm.
        </p>
        <input class="ui-input mt-4" [(ngModel)]="deleteConfirm" placeholder="Type DELETE" />
      </app-modal>
    </div>
  `,
})
export class SettingsComponent {
  private readonly fb = inject(FormBuilder);
  readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly activeTab = signal('notifications');
  readonly showDelete = signal(false);

  readonly userId = this.auth.currentUser()?.id ?? 'doc-1';

  readonly settingsTabs = [
    { id: 'notifications', label: 'Notifications', icon: 'bell' },
    { id: 'appearance', label: 'Appearance', icon: 'sun' },
    { id: 'security', label: 'Security', icon: 'shield' },
  ];

  readonly timezoneOptions: SelectOption[] = [
    { value: 'Europe/London', label: 'Europe/London', description: 'GMT/BST' },
    { value: 'Asia/Kolkata', label: 'Asia/Kolkata', description: 'IST' },
    { value: 'America/New_York', label: 'America/New_York', description: 'EST/EDT' },
    { value: 'Asia/Dubai', label: 'Asia/Dubai', description: 'GST' },
    { value: 'Europe/Berlin', label: 'Europe/Berlin', description: 'CET/CEST' },
  ];

  readonly reminderOptions: SelectOption[] = [
    { value: '1', label: '1 hour before' },
    { value: '2', label: '2 hours before' },
    { value: '24', label: '24 hours before' },
    { value: '48', label: '48 hours before' },
  ];

  readonly generalForm = this.fb.group({
    timezone: ['Europe/London'],
    reminderHours: ['24'],
    emailNotifications: [true],
    smsReminders: [true],
  });

  password = { current: '', new: '', confirm: '' };
  deleteConfirm = '';

  saveGeneral(): void {
    this.toast.success('Preferences saved successfully.');
  }

  changePassword(): void {
    if (!this.password.current || !this.password.new) {
      this.toast.error('Please fill in all password fields.');
      return;
    }
    if (this.password.new !== this.password.confirm) {
      this.toast.error('New passwords do not match.');
      return;
    }
    this.password = { current: '', new: '', confirm: '' };
    this.toast.success('Password updated successfully.');
  }

  deleteAccount(): void {
    if (this.deleteConfirm !== 'DELETE') {
      this.toast.error('Please type DELETE to confirm.');
      return;
    }
    this.showDelete.set(false);
    this.toast.show('Account deletion request submitted. Admin will process within 48 hours.', 'info');
    this.deleteConfirm = '';
  }
}
