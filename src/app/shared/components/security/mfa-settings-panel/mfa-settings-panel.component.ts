import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  MFA_METHOD_OPTIONS,
  MfaMethodId,
  MfaPlatformPolicy,
  MfaUserSettings,
} from '../../../../core/models/mfa.models';
import { MfaSettingsService } from '../../../../core/services/mfa-settings.service';
import { ToastService } from '../../../../core/services/toast.service';
import { IconComponent } from '../../icon/icon.component';
import { ModalComponent } from '../../modal/modal.component';
import { SwitchComponent } from '../../switch/switch.component';

@Component({
  selector: 'app-mfa-settings-panel',
  standalone: true,
  imports: [FormsModule, IconComponent, ModalComponent, SwitchComponent],
  template: `
    <div class="ui-mfa-panel">
      <div class="ui-mfa-header">
        <div class="flex items-start gap-3">
          <div class="ui-mfa-method-icon ui-mfa-method-icon-active">
            <app-icon name="shield" [size]="20" />
          </div>
          <div>
            <h3 class="ui-section-title">Two-Factor Authentication</h3>
            <p class="mt-1 text-sm text-content-muted">
              Add an extra layer of security to your account at sign-in
            </p>
          </div>
        </div>
        @if (settings().enabled) {
          <span class="ui-badge-success shrink-0">Enabled</span>
        } @else {
          <span class="ui-badge-neutral shrink-0">Disabled</span>
        }
      </div>

      <div class="ui-setting-row">
        <div>
          <p class="font-medium text-content">Require 2FA at login</p>
          <p class="text-sm text-content-muted">
            @if (settings().enabled) {
              You will be asked for a verification code when signing in
            } @else {
              Turn on to protect your account with a second verification step
            }
          </p>
        </div>
        <app-switch [ngModel]="settings().enabled" (ngModelChange)="onMasterToggle($event)" />
      </div>

      @if (settings().enabled) {
        <div class="space-y-3">
          <p class="text-sm font-medium text-content">Verification methods</p>
          <p class="text-xs text-content-muted">Choose how you want to receive one-time codes (at least one required)</p>

          @for (method of methodOptions; track method.id) {
            <div
              class="ui-mfa-method-card"
              [class.ui-mfa-method-card-active]="settings().methods[method.id]"
            >
              <div class="flex items-start gap-3">
                <div
                  class="ui-mfa-method-icon"
                  [class.ui-mfa-method-icon-active]="settings().methods[method.id]"
                >
                  <app-icon [name]="method.icon" [size]="18" />
                </div>
                <div>
                  <p class="font-medium text-content">{{ method.label }}</p>
                  <p class="text-sm text-content-muted">{{ method.description }}</p>
                </div>
              </div>
              <app-switch
                [ngModel]="settings().methods[method.id]"
                (ngModelChange)="onMethodToggle(method.id, $event)"
              />
            </div>
          }
        </div>

        @if (settings().enrolledAt) {
          <p class="text-xs text-content-muted">
            Enrolled {{ formatDate(settings().enrolledAt!) }}
          </p>
        }

        <div class="rounded-card border border-border bg-surface-secondary/40 p-4">
          <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p class="font-medium text-content">Backup recovery codes</p>
              <p class="text-sm text-content-muted">
                One-time codes if you lose access to your verification methods
              </p>
            </div>
            <button type="button" class="ui-btn-secondary shrink-0" (click)="openBackupCodes()">
              View codes
            </button>
          </div>
        </div>
      }

      @if (showPlatformPolicy) {
        <div class="ui-mfa-policy-card space-y-4">
          <div>
            <h4 class="font-semibold text-content">Platform 2FA policy</h4>
            <p class="mt-1 text-sm text-content-muted">
              Require two-factor authentication for portal users across the platform
            </p>
          </div>

          @for (policy of policyItems; track policy.key) {
            <div class="ui-setting-row bg-surface">
              <div>
                <p class="text-sm font-medium text-content">{{ policy.label }}</p>
                <p class="text-xs text-content-muted">{{ policy.description }}</p>
              </div>
              <app-switch
                [ngModel]="platformPolicy()[policy.key]"
                (ngModelChange)="onPolicyToggle(policy.key, $event)"
              />
            </div>
          }
        </div>
      }
    </div>

    <app-modal
      title="Enable Two-Factor Authentication"
      [open]="showSetupModal()"
      confirmLabel="Enable 2FA"
      (close)="cancelSetup()"
      (confirm)="confirmSetup()"
    >
      <p class="text-sm text-content-secondary">
        Select at least one verification method. You will need a code from your chosen method each time you sign in.
      </p>
      <div class="mt-4 space-y-3">
        @for (method of methodOptions; track method.id) {
          <div class="ui-setting-row">
            <div class="flex items-center gap-3">
              <app-icon [name]="method.icon" [size]="18" className="text-content-muted" />
              <div>
                <p class="text-sm font-medium text-content">{{ method.label }}</p>
                <p class="text-xs text-content-muted">{{ method.description }}</p>
              </div>
            </div>
            <app-switch
              [ngModel]="draftMethods()[method.id]"
              (ngModelChange)="setDraftMethod(method.id, $event)"
            />
          </div>
        }
      </div>
      @if (!hasDraftMethod()) {
        <p class="mt-3 text-xs text-danger">Select at least one verification method</p>
      }
    </app-modal>

    <app-modal
      title="Disable Two-Factor Authentication"
      [open]="showDisableModal()"
      confirmLabel="Disable 2FA"
      (close)="showDisableModal.set(false)"
      (confirm)="confirmDisable()"
    >
      <p class="text-sm text-content-secondary">
        Your account will only be protected by your password. Anyone with your credentials could sign in without a verification code.
      </p>
    </app-modal>

    <app-modal
      title="Backup Recovery Codes"
      [open]="showBackupModal()"
      confirmLabel="Done"
      (close)="showBackupModal.set(false)"
      (confirm)="showBackupModal.set(false)"
    >
      <p class="text-sm text-content-secondary">
        Store these codes in a safe place. Each code can only be used once.
      </p>
      <div class="ui-mfa-backup-box mt-4 grid grid-cols-2 gap-2">
        @for (code of backupCodes(); track code) {
          <span>{{ code }}</span>
        }
      </div>
      <button type="button" class="ui-btn-ghost mt-4 w-full" (click)="regenerateBackupCodes()">
        Regenerate codes
      </button>
    </app-modal>
  `,
})
export class MfaSettingsPanelComponent implements OnInit {
  @Input({ required: true }) userId!: string;
  @Input() showPlatformPolicy = false;

  private readonly mfa = inject(MfaSettingsService);
  private readonly toast = inject(ToastService);

  readonly methodOptions = MFA_METHOD_OPTIONS;
  readonly settings = signal<MfaUserSettings>({ enabled: false, methods: { authenticator: false, email: true, sms: false }, enrolledAt: null });
  readonly platformPolicy = signal<MfaPlatformPolicy>({ requireDoctors: true, requirePatients: false, requireAdmins: true });
  readonly draftMethods = signal<Record<MfaMethodId, boolean>>({ authenticator: true, email: true, sms: false });
  readonly backupCodes = signal<string[]>([]);

  readonly showSetupModal = signal(false);
  readonly showDisableModal = signal(false);
  readonly showBackupModal = signal(false);

  readonly policyItems: { key: keyof MfaPlatformPolicy; label: string; description: string }[] = [
    { key: 'requireDoctors', label: 'Require for doctors', description: 'All doctor accounts must enable 2FA' },
    { key: 'requirePatients', label: 'Require for patients', description: 'All patient accounts must enable 2FA' },
    { key: 'requireAdmins', label: 'Require for admins', description: 'All admin accounts must enable 2FA' },
  ];

  ngOnInit(): void {
    this.reloadSettings();
    this.platformPolicy.set(this.mfa.platformPolicy());
  }

  onMasterToggle(enabled: boolean): void {
    if (enabled) {
      this.draftMethods.set({ ...this.settings().methods });
      this.showSetupModal.set(true);
      return;
    }
    this.showDisableModal.set(true);
  }

  onMethodToggle(methodId: MfaMethodId, enabled: boolean): void {
    const next = { ...this.settings().methods, [methodId]: enabled };
    if (!this.mfa.hasActiveMethod(next)) {
      this.toast.error('At least one verification method must stay enabled');
      this.reloadSettings();
      return;
    }
    const updated = this.mfa.updateMethods(this.userId, next);
    this.settings.set(updated);
    this.toast.success(`${this.labelFor(methodId)} ${enabled ? 'enabled' : 'disabled'}`);
  }

  setDraftMethod(methodId: MfaMethodId, enabled: boolean): void {
    this.draftMethods.update((m) => ({ ...m, [methodId]: enabled }));
  }

  hasDraftMethod(): boolean {
    return this.mfa.hasActiveMethod(this.draftMethods());
  }

  cancelSetup(): void {
    this.showSetupModal.set(false);
    this.reloadSettings();
  }

  confirmSetup(): void {
    if (!this.hasDraftMethod()) {
      this.toast.error('Select at least one verification method');
      return;
    }
    const codes = this.generateBackupCodes();
    const updated = this.mfa.enableMfa(this.userId, this.draftMethods());
    this.saveBackupCodes(codes);
    this.settings.set(updated);
    this.backupCodes.set(codes);
    this.showSetupModal.set(false);
    this.showBackupModal.set(true);
    this.toast.success('Two-factor authentication enabled');
  }

  confirmDisable(): void {
    const updated = this.mfa.disableMfa(this.userId);
    this.settings.set(updated);
    this.showDisableModal.set(false);
    this.toast.show('Two-factor authentication disabled', 'info');
  }

  openBackupCodes(): void {
    this.backupCodes.set(this.loadBackupCodes());
    this.showBackupModal.set(true);
  }

  regenerateBackupCodes(): void {
    const codes = this.generateBackupCodes();
    this.saveBackupCodes(codes);
    this.backupCodes.set(codes);
    this.toast.success('New backup codes generated');
  }

  onPolicyToggle(key: keyof MfaPlatformPolicy, value: boolean): void {
    const next = { ...this.platformPolicy(), [key]: value };
    this.platformPolicy.set(next);
    this.mfa.savePlatformPolicy(next);
    this.toast.success('Platform 2FA policy updated');
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  private reloadSettings(): void {
    this.settings.set(this.mfa.getUserSettings(this.userId));
  }

  private labelFor(methodId: MfaMethodId): string {
    return this.methodOptions.find((m) => m.id === methodId)?.label ?? 'Method';
  }

  private backupStorageKey(): string {
    return `doconnect-mfa-backup-${this.userId}`;
  }

  private loadBackupCodes(): string[] {
    const raw = localStorage.getItem(this.backupStorageKey());
    if (!raw) {
      const codes = this.generateBackupCodes();
      this.saveBackupCodes(codes);
      return codes;
    }
    try {
      return JSON.parse(raw) as string[];
    } catch {
      return this.generateBackupCodes();
    }
  }

  private saveBackupCodes(codes: string[]): void {
    localStorage.setItem(this.backupStorageKey(), JSON.stringify(codes));
  }

  private generateBackupCodes(): string[] {
    return Array.from({ length: 8 }, () => {
      const segment = () => Math.random().toString(36).slice(2, 6).toUpperCase();
      return `${segment()}-${segment()}`;
    });
  }
}
