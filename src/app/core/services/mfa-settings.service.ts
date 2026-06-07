import { Injectable, signal } from '@angular/core';
import {
  DEFAULT_MFA_PLATFORM_POLICY,
  DEFAULT_MFA_USER_SETTINGS,
  MfaMethodId,
  MfaPlatformPolicy,
  MfaUserSettings,
} from '../models/mfa.models';

@Injectable({ providedIn: 'root' })
export class MfaSettingsService {
  private readonly userStoragePrefix = 'doconnect-mfa-user-';
  private readonly policyStorageKey = 'doconnect-mfa-platform-policy';

  readonly platformPolicy = signal<MfaPlatformPolicy>(this.loadPlatformPolicy());

  getUserSettings(userId: string): MfaUserSettings {
    return this.loadUserSettings(userId);
  }

  isEnabledForUser(userId: string): boolean {
    return this.getUserSettings(userId).enabled;
  }

  saveUserSettings(userId: string, settings: MfaUserSettings): void {
    localStorage.setItem(this.userStoragePrefix + userId, JSON.stringify(settings));
  }

  enableMfa(userId: string, methods: Record<MfaMethodId, boolean>): MfaUserSettings {
    const settings: MfaUserSettings = {
      enabled: true,
      methods,
      enrolledAt: new Date().toISOString(),
    };
    this.saveUserSettings(userId, settings);
    return settings;
  }

  disableMfa(userId: string): MfaUserSettings {
    const settings: MfaUserSettings = { ...DEFAULT_MFA_USER_SETTINGS };
    this.saveUserSettings(userId, settings);
    return settings;
  }

  updateMethods(userId: string, methods: Record<MfaMethodId, boolean>): MfaUserSettings {
    const current = this.getUserSettings(userId);
    const settings: MfaUserSettings = { ...current, methods };
    this.saveUserSettings(userId, settings);
    return settings;
  }

  savePlatformPolicy(policy: MfaPlatformPolicy): void {
    this.platformPolicy.set(policy);
    localStorage.setItem(this.policyStorageKey, JSON.stringify(policy));
  }

  hasActiveMethod(methods: Record<MfaMethodId, boolean>): boolean {
    return Object.values(methods).some(Boolean);
  }

  private loadUserSettings(userId: string): MfaUserSettings {
    const raw = localStorage.getItem(this.userStoragePrefix + userId);
    if (!raw) {
      return { ...DEFAULT_MFA_USER_SETTINGS };
    }
    try {
      const parsed = JSON.parse(raw) as MfaUserSettings;
      return {
        enabled: Boolean(parsed.enabled),
        methods: {
          authenticator: Boolean(parsed.methods?.authenticator),
          email: Boolean(parsed.methods?.email),
          sms: Boolean(parsed.methods?.sms),
        },
        enrolledAt: parsed.enrolledAt ?? null,
      };
    } catch {
      return { ...DEFAULT_MFA_USER_SETTINGS };
    }
  }

  private loadPlatformPolicy(): MfaPlatformPolicy {
    const raw = localStorage.getItem(this.policyStorageKey);
    if (!raw) {
      return { ...DEFAULT_MFA_PLATFORM_POLICY };
    }
    try {
      const parsed = JSON.parse(raw) as MfaPlatformPolicy;
      return {
        requireDoctors: Boolean(parsed.requireDoctors),
        requirePatients: Boolean(parsed.requirePatients),
        requireAdmins: Boolean(parsed.requireAdmins),
      };
    } catch {
      return { ...DEFAULT_MFA_PLATFORM_POLICY };
    }
  }
}
