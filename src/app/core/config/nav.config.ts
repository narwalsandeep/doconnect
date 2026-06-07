import { NavItem } from '../../core/models';

export const PUBLIC_NAV: NavItem[] = [
  { label: 'Home', route: '/', icon: 'home' },
  { label: 'Find Doctors', route: '/find-doctors', icon: 'search' },
  { label: 'Services', route: '/services', icon: 'activity' },
  { label: 'Blog', route: '/blogs', icon: 'book-open' },
  { label: 'About', route: '/about', icon: 'info' },
  { label: 'FAQ', route: '/faq', icon: 'circle-help' },
  { label: 'Contact', route: '/contact', icon: 'mail' },
];

export const DOCTOR_NAV: NavItem[] = [
  { label: 'Dashboard', route: '/doctor/dashboard', icon: 'layout-dashboard' },
  { label: 'Profile', route: '/doctor/profile', icon: 'user' },
  { label: 'Practice Setup', route: '/doctor/practice', icon: 'file-text' },
  { label: 'Availability', route: '/doctor/availability', icon: 'calendar' },
  { label: 'Bookings', route: '/doctor/bookings', icon: 'calendar-days' },
  { label: 'My Patients', route: '/doctor/patients', icon: 'users' },
  { label: 'Recordings', route: '/doctor/recordings', icon: 'video' },
  { label: 'Reviews', route: '/doctor/reviews', icon: 'star' },
  { label: 'Blogs', route: '/doctor/blogs', icon: 'pen-line' },
  { label: 'Settings', route: '/doctor/settings', icon: 'settings' },
];

export const PATIENT_NAV: NavItem[] = [
  { label: 'Dashboard', route: '/patient/dashboard', icon: 'layout-dashboard' },
  { label: 'Find Doctors', route: '/patient/search', icon: 'search' },
  { label: 'Appointments', route: '/patient/appointments', icon: 'calendar' },
  { label: 'Payments', route: '/patient/payments', icon: 'credit-card' },
  { label: 'Reviews', route: '/patient/reviews', icon: 'star' },
  { label: 'Profile', route: '/patient/profile', icon: 'user' },
  { label: 'Settings', route: '/patient/settings', icon: 'settings' },
];

export const ADMIN_NAV: NavItem[] = [
  { label: 'Dashboard', route: '/admin/dashboard', icon: 'layout-dashboard' },
  { label: 'New Signups', route: '/admin/signups', icon: 'user-check' },
  { label: 'Doctors', route: '/admin/doctors', icon: 'stethoscope' },
  { label: 'Patients', route: '/admin/patients', icon: 'users-round' },
  { label: 'Teams (MDT)', route: '/admin/teams', icon: 'users' },
  { label: 'Bookings', route: '/admin/bookings', icon: 'calendar-days' },
  { label: 'Reviews', route: '/admin/reviews', icon: 'star' },
  { label: 'Reports', route: '/admin/reports', icon: 'bar-chart-3' },
  { label: 'Payouts', route: '/admin/payouts', icon: 'wallet' },
  { label: 'Audit Log', route: '/admin/audit-log', icon: 'scroll-text' },
  { label: 'Settings', route: '/admin/settings', icon: 'settings' },
];
