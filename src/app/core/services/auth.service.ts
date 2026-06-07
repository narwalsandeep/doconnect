import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { SAMPLE_PHONE } from '../config/sample-data.config';
import { User, UserRole } from '../models';
import { MfaSettingsService } from './mfa-settings.service';

export interface DemoAccount {
  email: string;
  password: string;
  role: UserRole;
  label: string;
}

export interface LoginResult {
  success: boolean;
  requiresMfa: boolean;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storageKey = 'doconnect-auth';
  private readonly mfaPendingKey = 'doconnect-mfa-pending';

  readonly currentUser = signal<User | null>(this.loadUser());
  readonly isAuthenticated = computed(() => !!this.currentUser());
  readonly role = computed(() => this.currentUser()?.role ?? null);

  readonly demoAccounts: DemoAccount[] = [
    { email: 'patient@demo.com', password: 'demo1234', role: 'patient', label: 'Patient Demo' },
    { email: 'doctor@demo.com', password: 'demo1234', role: 'doctor', label: 'Doctor Demo' },
    { email: 'admin@demo.com', password: 'demo1234', role: 'admin', label: 'Admin Demo' },
  ];

  constructor(
    private readonly router: Router,
    private readonly mfaSettings: MfaSettingsService,
  ) {}

  login(email: string, password: string): LoginResult {
    const account = this.demoAccounts.find((a) => a.email === email && a.password === password);
    if (!account) {
      return { success: false, requiresMfa: false };
    }
    const user = this.buildUser(account.role, email);
    if (this.mfaSettings.isEnabledForUser(user.id)) {
      sessionStorage.setItem(this.mfaPendingKey, JSON.stringify(user));
      return { success: true, requiresMfa: true };
    }
    this.completeLogin(user);
    return { success: true, requiresMfa: false };
  }

  loginAsRole(role: UserRole): LoginResult {
    const account = this.demoAccounts.find((a) => a.role === role)!;
    return this.login(account.email, account.password);
  }

  completeMfaLogin(): User | null {
    const raw = sessionStorage.getItem(this.mfaPendingKey);
    if (!raw) {
      return null;
    }
    const user = JSON.parse(raw) as User;
    sessionStorage.removeItem(this.mfaPendingKey);
    this.completeLogin(user);
    return user;
  }

  getPendingMfaUser(): User | null {
    const raw = sessionStorage.getItem(this.mfaPendingKey);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as User;
  }

  private completeLogin(user: User): void {
    this.currentUser.set(user);
    localStorage.setItem(this.storageKey, JSON.stringify(user));
  }

  logout(): void {
    this.currentUser.set(null);
    localStorage.removeItem(this.storageKey);
    this.router.navigate(['/auth/login']);
  }

  portalRoute(role?: UserRole | null): string {
    switch (role ?? this.role()) {
      case 'doctor':
        return '/doctor/dashboard';
      case 'admin':
        return '/admin/dashboard';
      case 'patient':
      default:
        return '/patient/dashboard';
    }
  }

  private loadUser(): User | null {
    const raw = localStorage.getItem(this.storageKey);
    if (!raw) return null;
    const user = JSON.parse(raw) as User;
    return this.normalizeStoredUser(user);
  }

  /** Fix legacy demo IDs (e.g. patient-1 → pat-1) from earlier builds. */
  private normalizeStoredUser(user: User): User {
    const legacyIds: Record<string, string> = {
      'patient-1': 'pat-1',
      'doctor-1': 'doc-1',
    };
    const avatars: Record<UserRole, string> = {
      patient: 'https://i.pravatar.cc/150?u=pat1',
      doctor: 'https://i.pravatar.cc/150?u=doc1',
      admin: 'https://i.pravatar.cc/150?u=admin1',
    };

    const id = legacyIds[user.id] ?? user.id;
    const avatar = user.avatar ?? avatars[user.role];
    const fixed = id !== user.id || !user.avatar ? { ...user, id, avatar } : user;

    if (fixed !== user) {
      localStorage.setItem(this.storageKey, JSON.stringify(fixed));
    }
    return fixed;
  }

  private buildUser(role: UserRole, email: string): User {
    const roleIds: Record<UserRole, string> = {
      patient: 'pat-1',
      doctor: 'doc-1',
      admin: 'admin-1',
    };
    const roleAvatars: Record<UserRole, string> = {
      patient: 'https://i.pravatar.cc/150?u=pat1',
      doctor: 'https://i.pravatar.cc/150?u=doc1',
      admin: 'https://i.pravatar.cc/150?u=admin1',
    };

    const base = {
      id: roleIds[role],
      email,
      mobile: SAMPLE_PHONE.uk,
      isVerified: true,
      isActive: true,
      createdAt: '2025-11-01',
      avatar: roleAvatars[role],
    };

    if (role === 'doctor') {
      return {
        ...base,
        firstName: 'Sarah',
        lastName: 'Mitchell',
        role: 'doctor',
        country: 'United Kingdom',
        city: 'London',
      };
    }
    if (role === 'admin') {
      return {
        ...base,
        firstName: 'James',
        lastName: 'Wilson',
        role: 'admin',
        country: 'United Kingdom',
        city: 'London',
      };
    }
    return {
      ...base,
      firstName: 'Emma',
      lastName: 'Thompson',
      role: 'patient',
      country: 'United Kingdom',
      city: 'Manchester',
    };
  }
}
