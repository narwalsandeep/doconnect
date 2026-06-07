import { TestBed } from '@angular/core/testing';
import { DEFAULT_MFA_USER_SETTINGS, MfaMethodId } from '../models/mfa.models';
import { MfaSettingsService } from './mfa-settings.service';

describe('MfaSettingsService', () => {
  let service: MfaSettingsService;
  const userId = 'test-user-1';

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(MfaSettingsService);
  });

  afterEach(() => localStorage.clear());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('returns default settings for unknown user', () => {
    const settings = service.getUserSettings(userId);
    expect(settings.enabled).toBe(false);
    expect(settings.methods.email).toBe(true);
    expect(settings.enrolledAt).toBeNull();
  });

  it('enables MFA with selected methods', () => {
    const methods: Record<MfaMethodId, boolean> = {
      authenticator: true,
      email: false,
      sms: false,
    };
    const settings = service.enableMfa(userId, methods);
    expect(settings.enabled).toBe(true);
    expect(settings.methods.authenticator).toBe(true);
    expect(settings.enrolledAt).toBeTruthy();
    expect(service.isEnabledForUser(userId)).toBe(true);
  });

  it('disables MFA and resets settings', () => {
    service.enableMfa(userId, { authenticator: true, email: true, sms: false });
    const settings = service.disableMfa(userId);
    expect(settings.enabled).toBe(false);
    expect(settings).toEqual(DEFAULT_MFA_USER_SETTINGS);
  });

  it('requires at least one active method', () => {
    expect(service.hasActiveMethod({ authenticator: false, email: false, sms: false })).toBe(false);
    expect(service.hasActiveMethod({ authenticator: true, email: false, sms: false })).toBe(true);
  });

  it('persists platform policy', () => {
    service.savePlatformPolicy({ requireDoctors: false, requirePatients: true, requireAdmins: true });
    expect(service.platformPolicy().requireDoctors).toBe(false);
    expect(service.platformPolicy().requirePatients).toBe(true);
  });
});
