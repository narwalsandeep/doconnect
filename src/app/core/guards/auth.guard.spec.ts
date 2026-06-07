import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { authGuard, guestGuard, roleGuard } from './auth.guard';

describe('Route guards', () => {
  let auth: jasmine.SpyObj<Pick<AuthService, 'isAuthenticated' | 'role' | 'portalRoute'>>;
  let router: jasmine.SpyObj<Pick<Router, 'createUrlTree'>>;
  const route = {} as ActivatedRouteSnapshot;
  const state = {} as RouterStateSnapshot;

  beforeEach(() => {
    auth = jasmine.createSpyObj('AuthService', ['isAuthenticated', 'role', 'portalRoute']);
    router = jasmine.createSpyObj('Router', ['createUrlTree']);
    router.createUrlTree.and.callFake((commands: unknown[]) => ({ toString: () => commands.join('/') }) as UrlTree);

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: auth },
        { provide: Router, useValue: router },
      ],
    });
  });

  describe('authGuard', () => {
    it('allows authenticated users', () => {
      auth.isAuthenticated.and.returnValue(true);
      const result = TestBed.runInInjectionContext(() => authGuard(route, state));
      expect(result).toBe(true);
    });

    it('redirects guests to login', () => {
      auth.isAuthenticated.and.returnValue(false);
      TestBed.runInInjectionContext(() => authGuard(route, state));
      expect(router.createUrlTree).toHaveBeenCalledWith(['/auth/login']);
    });
  });

  describe('roleGuard', () => {
    it('allows users with matching role', () => {
      auth.isAuthenticated.and.returnValue(true);
      auth.role.and.returnValue('doctor');
      const guard = roleGuard(['doctor', 'admin']);
      const result = TestBed.runInInjectionContext(() => guard(route, state));
      expect(result).toBe(true);
    });

    it('redirects authenticated users with wrong role to their portal', () => {
      auth.isAuthenticated.and.returnValue(true);
      auth.role.and.returnValue('patient');
      auth.portalRoute.and.returnValue('/patient/dashboard');
      const guard = roleGuard(['admin']);
      TestBed.runInInjectionContext(() => guard(route, state));
      expect(router.createUrlTree).toHaveBeenCalledWith(['/patient/dashboard']);
    });

    it('redirects unauthenticated users to login', () => {
      auth.isAuthenticated.and.returnValue(false);
      const guard = roleGuard(['doctor']);
      TestBed.runInInjectionContext(() => guard(route, state));
      expect(router.createUrlTree).toHaveBeenCalledWith(['/auth/login']);
    });
  });

  describe('guestGuard', () => {
    it('allows unauthenticated visitors', () => {
      auth.isAuthenticated.and.returnValue(false);
      const result = TestBed.runInInjectionContext(() => guestGuard(route, state));
      expect(result).toBe(true);
    });

    it('redirects authenticated users to their portal', () => {
      auth.isAuthenticated.and.returnValue(true);
      auth.portalRoute.and.returnValue('/doctor/dashboard');
      TestBed.runInInjectionContext(() => guestGuard(route, state));
      expect(router.createUrlTree).toHaveBeenCalledWith(['/doctor/dashboard']);
    });
  });
});
