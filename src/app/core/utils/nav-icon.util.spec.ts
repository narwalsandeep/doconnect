import { NavItem } from '../models';
import { resolveNavIcon } from './nav-icon.util';

const navItems: NavItem[] = [
  { label: 'Dashboard', route: '/doctor/dashboard', icon: 'layout-dashboard' },
  { label: 'Bookings', route: '/doctor/bookings', icon: 'calendar-days' },
  { label: 'Settings', route: '/doctor/settings', icon: 'settings' },
];

describe('resolveNavIcon', () => {
  it('returns icon for exact route match', () => {
    expect(resolveNavIcon('/doctor/dashboard', navItems)).toBe('layout-dashboard');
  });

  it('returns icon for nested child route', () => {
    expect(resolveNavIcon('/doctor/bookings/book-1', navItems)).toBe('calendar-days');
  });

  it('prefers the longest matching nav prefix', () => {
    expect(resolveNavIcon('/doctor/bookings/123/clinical', navItems)).toBe('calendar-days');
  });

  it('falls back when no nav item matches', () => {
    expect(resolveNavIcon('/doctor/unknown', navItems)).toBe('layout-dashboard');
  });

  it('ignores query strings', () => {
    expect(resolveNavIcon('/doctor/settings?tab=security', navItems)).toBe('settings');
  });
});
