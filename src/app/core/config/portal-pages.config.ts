import { PageContext } from '../models/page-context.model';

/** Central registry of portal page titles — add new routes here once. */
export const PORTAL_PAGE_META: Record<string, PageContext> = {
  // Admin
  '/admin/dashboard': {
    title: 'Platform Overview',
    subtitle: 'Real-time metrics across doctors, patients, and revenue',
  },
  '/admin/signups': {
    title: 'Pending Signups',
    subtitle: 'Review and approve new doctor and patient registrations',
  },
  '/admin/doctors': {
    title: 'Doctors',
    subtitle: 'Manage all registered doctors on the platform',
  },
  '/admin/patients': {
    title: 'Patients',
    subtitle: 'View and manage all registered patients',
  },
  '/admin/teams': {
    title: 'MDT Teams',
    subtitle: 'Manage multidisciplinary team configurations',
  },
  '/admin/bookings': {
    title: 'Bookings',
    subtitle: 'All platform bookings and appointments',
  },
  '/admin/reviews': {
    title: 'Review Moderation',
    subtitle: 'Approve or reject patient reviews before publication',
  },
  '/admin/reports': {
    title: 'Revenue Reports',
    subtitle: 'Platform revenue analytics and trends',
  },
  '/admin/payouts': {
    title: 'Doctor Payouts',
    subtitle: 'Track and process doctor payment disbursements',
  },
  '/admin/audit-log': {
    title: 'Audit Log',
    subtitle: 'Complete record of platform actions and changes',
  },
  '/admin/settings': {
    title: 'Platform Settings',
    subtitle: 'Configure global platform preferences and policies',
  },

  // Doctor
  '/doctor/dashboard': {
    title: 'Clinical Dashboard',
    subtitle: 'Your practice at a glance',
  },
  '/doctor/profile': {
    title: 'Profile',
    subtitle: 'Manage your public profile and contact details',
  },
  '/doctor/practice': {
    title: 'Practice Setup',
    subtitle: 'Qualifications, fees, and payout details',
  },
  '/doctor/availability': {
    title: 'Availability',
    subtitle: 'Manage your weekly schedule and blocked dates',
  },
  '/doctor/bookings': {
    title: 'Bookings',
    subtitle: 'Manage your patient appointments',
  },
  '/doctor/patients': {
    title: 'Patients',
    subtitle: 'Patients you have consulted with',
  },
  '/doctor/recordings': {
    title: 'Consultation Recordings',
    subtitle: 'Recordings expire 90 days after the consultation',
  },
  '/doctor/blogs': {
    title: 'My Blog Posts',
    subtitle: 'Share oncology insights with patients and the public',
  },
  '/doctor/reviews': {
    title: 'Patient Reviews',
    subtitle: 'Feedback from your consultations',
  },
  '/doctor/settings': {
    title: 'Settings',
    subtitle: 'Account preferences and security',
  },

  // Patient
  '/patient/dashboard': {
    title: 'Dashboard',
    subtitle: 'Your care journey at a glance',
  },
  '/patient/profile': {
    title: 'My Profile',
    subtitle: 'Manage your personal and medical information',
  },
  '/patient/search': {
    title: 'Find an Oncologist',
    subtitle: 'Search verified cancer specialists',
  },
  '/patient/appointments': {
    title: 'My Appointments',
    subtitle: 'View and manage your consultations',
  },
  '/patient/payments': {
    title: 'Payment History',
    subtitle: 'All transactions for your consultations',
  },
  '/patient/reviews': {
    title: 'Reviews',
    subtitle: 'Share your experience and view past feedback',
  },
  '/patient/settings': {
    title: 'Settings',
    subtitle: 'Manage your account preferences and security',
  },
};

const PORTAL_PAGE_PATTERNS: { pattern: RegExp; meta: PageContext }[] = [
  {
    pattern: /^\/admin\/doctors\/[^/]+$/,
    meta: { title: 'Doctor Profile', subtitle: 'Doctor details and platform activity' },
  },
  {
    pattern: /^\/admin\/patients\/[^/]+$/,
    meta: { title: 'Patient Profile', subtitle: 'Patient details and medical history' },
  },
  {
    pattern: /^\/doctor\/bookings\/[^/]+$/,
    meta: { title: 'Booking Details', subtitle: 'Appointment information and actions' },
  },
  {
    pattern: /^\/doctor\/patients\/[^/]+$/,
    meta: { title: 'Patient Record', subtitle: 'Consultation history and documents' },
  },
  {
    pattern: /^\/patient\/appointments\/[^/]+$/,
    meta: { title: 'Appointment Details', subtitle: 'Consultation information and actions' },
  },
  {
    pattern: /^\/patient\/book\/[^/]+$/,
    meta: { title: 'Book Consultation', subtitle: 'Schedule your appointment' },
  },
];

export function resolvePortalPageMeta(url: string): PageContext | null {
  const path = url.split('?')[0].split('#')[0];

  if (PORTAL_PAGE_META[path]) {
    return PORTAL_PAGE_META[path];
  }

  for (const { pattern, meta } of PORTAL_PAGE_PATTERNS) {
    if (pattern.test(path)) {
      return meta;
    }
  }

  return null;
}
