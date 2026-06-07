import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MfaSettingsService } from './mfa-settings.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let auth: AuthService;
  let mfa: MfaSettingsService;

  const routerMock = { navigate: jasmine.createSpy('navigate') };

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: routerMock }],
    });
    auth = TestBed.inject(AuthService);
    mfa = TestBed.inject(MfaSettingsService);
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('should be created', () => {
    expect(auth).toBeTruthy();
  });

  it('rejects invalid credentials', () => {
    const result = auth.login('wrong@demo.com', 'bad');
    expect(result.success).toBe(false);
    expect(result.requiresMfa).toBe(false);
    expect(auth.isAuthenticated()).toBe(false);
  });

  it('logs in with valid demo credentials', () => {
    const result = auth.login('patient@demo.com', 'demo1234');
    expect(result.success).toBe(true);
    expect(result.requiresMfa).toBe(false);
    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.role()).toBe('patient');
  });

  it('requires MFA when enabled for user', () => {
    mfa.enableMfa('pat-1', { authenticator: true, email: true, sms: false });
    const result = auth.login('patient@demo.com', 'demo1234');
    expect(result.success).toBe(true);
    expect(result.requiresMfa).toBe(true);
    expect(auth.isAuthenticated()).toBe(false);
    expect(auth.getPendingMfaUser()?.email).toBe('patient@demo.com');
  });

  it('completes MFA login from pending session', () => {
    auth.login('doctor@demo.com', 'demo1234');
    sessionStorage.setItem('doconnect-mfa-pending', JSON.stringify(auth.currentUser()));
    auth.logout();
    const user = auth.completeMfaLogin();
    expect(user?.role).toBe('doctor');
    expect(auth.isAuthenticated()).toBe(true);
  });

  it('returns correct portal routes', () => {
    expect(auth.portalRoute('patient')).toBe('/patient/dashboard');
    expect(auth.portalRoute('doctor')).toBe('/doctor/dashboard');
    expect(auth.portalRoute('admin')).toBe('/admin/dashboard');
  });
});
