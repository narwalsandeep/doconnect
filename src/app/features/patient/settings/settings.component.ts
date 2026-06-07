import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { ThemeToggleComponent } from '../../../shared/components/theme-toggle/theme-toggle.component';
import { SwitchComponent } from '../../../shared/components/switch/switch.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { TabsComponent } from '../../../shared/components/tabs/tabs.component';
import { MfaSettingsPanelComponent } from '../../../shared/components/security/mfa-settings-panel/mfa-settings-panel.component';

@Component({
  selector: 'app-patient-settings',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    ThemeToggleComponent,
    ModalComponent,
    SwitchComponent,
    IconComponent,
    TabsComponent,
    MfaSettingsPanelComponent,
  ],
  template: `
    <div class="ui-portal-page max-w-3xl">
      <app-tabs [tabs]="settingsTabs" [active]="activeTab()" (tabChange)="activeTab.set($event)" />

      <div class="ui-card ui-card-body">
        @if (activeTab() === 'notifications') {
          <h2 class="ui-section-title">Notifications</h2>
          <p class="mt-1 text-sm text-content-muted">Choose how you'd like to be notified</p>
          <form class="mt-6 space-y-3" [formGroup]="notificationForm" (ngSubmit)="saveNotifications()">
            @for (pref of notificationPrefs; track pref.key) {
              <div class="ui-setting-row">
                <div>
                  <p class="text-sm font-medium text-content">{{ pref.label }}</p>
                  <p class="text-xs text-content-muted">{{ pref.description }}</p>
                </div>
                <app-switch [formControlName]="pref.key" />
              </div>
            }
            <button type="submit" class="ui-btn-primary">Save Notification Preferences</button>
          </form>
        }

        @if (activeTab() === 'appearance') {
          <h2 class="ui-section-title">Appearance</h2>
          <p class="mt-1 text-sm text-content-muted">Customise how Doconnect looks on your device</p>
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
          <form [formGroup]="passwordForm" (ngSubmit)="changePassword()" class="mt-6 space-y-4">
            <div>
              <label class="ui-label">Current Password</label>
              <input type="password" class="ui-input" formControlName="current" placeholder="••••••••" />
            </div>
            <div>
              <label class="ui-label">New Password</label>
              <input type="password" class="ui-input" formControlName="newPassword" placeholder="••••••••" />
            </div>
            <div>
              <label class="ui-label">Confirm New Password</label>
              <input type="password" class="ui-input" formControlName="confirm" placeholder="••••••••" />
            </div>
            @if (passwordMismatch()) {
              <p class="text-xs text-danger">Passwords do not match</p>
            }
            <button type="submit" class="ui-btn-primary" [disabled]="passwordForm.invalid || passwordMismatch()">
              Update Password
            </button>
          </form>

          <div class="mt-8 rounded-card border border-danger/30 p-4">
            <div class="flex items-center gap-2">
              <app-icon name="info" [size]="18" className="text-danger" />
              <h2 class="font-semibold text-danger">Danger Zone</h2>
            </div>
            <p class="mt-2 text-sm text-content-muted">Permanently delete your account and all associated data</p>
            <button type="button" class="ui-btn-danger mt-4" (click)="showDeleteModal.set(true)">
              Delete Account
            </button>
          </div>
        }
      </div>

      <app-modal
        title="Delete Account"
        [open]="showDeleteModal()"
        confirmLabel="Delete My Account"
        (close)="showDeleteModal.set(false)"
        (confirm)="deleteAccount()"
      >
        <p class="text-sm text-content-secondary">
          This action is permanent and cannot be undone. All your appointments, documents, and payment history will be removed.
        </p>
        <div class="mt-4">
          <label class="ui-label">Type "DELETE" to confirm</label>
          <input class="ui-input" [(ngModel)]="deleteConfirm" [ngModelOptions]="{ standalone: true }" placeholder="DELETE" />
        </div>
      </app-modal>
    </div>
  `,
})
export class SettingsComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly activeTab = signal('notifications');
  readonly showDeleteModal = signal(false);
  deleteConfirm = '';

  readonly userId = this.auth.currentUser()?.id ?? 'pat-1';

  readonly settingsTabs = [
    { id: 'notifications', label: 'Notifications', icon: 'bell' },
    { id: 'appearance', label: 'Appearance', icon: 'sun' },
    { id: 'security', label: 'Security', icon: 'shield' },
  ];

  readonly notificationPrefs = [
    { key: 'email', label: 'Email Notifications', description: 'Appointment reminders and confirmations' },
    { key: 'sms', label: 'SMS Alerts', description: 'Text messages for urgent updates' },
    { key: 'reminders', label: 'Appointment Reminders', description: '24-hour and 1-hour before consultation' },
    { key: 'marketing', label: 'Health Tips & Newsletters', description: 'Occasional updates from Doconnect' },
  ];

  readonly notificationForm = this.fb.group({
    email: [true],
    sms: [true],
    reminders: [true],
    marketing: [false],
  });

  readonly passwordForm = this.fb.group({
    current: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirm: ['', Validators.required],
  });

  saveNotifications(): void {
    this.toast.success('Notification preferences saved');
  }

  passwordMismatch(): boolean {
    const { newPassword, confirm } = this.passwordForm.getRawValue();
    return !!newPassword && !!confirm && newPassword !== confirm;
  }

  changePassword(): void {
    if (this.passwordForm.invalid || this.passwordMismatch()) return;
    this.passwordForm.reset();
    this.toast.success('Password updated successfully');
  }

  deleteAccount(): void {
    if (this.deleteConfirm !== 'DELETE') {
      this.toast.error('Please type DELETE to confirm');
      return;
    }
    this.showDeleteModal.set(false);
    this.toast.show('Account deletion request submitted', 'info');
    setTimeout(() => this.auth.logout(), 1500);
  }
}
