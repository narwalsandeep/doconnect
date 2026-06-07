/**
 * REST path constants — single place to update when the API contract is finalised.
 * Paths are relative to `environment.apiBaseUrl` (default `/api/v1`).
 */
export const API_ENDPOINTS = {
  auth: {
    login: '/auth/login',
    logout: '/auth/logout',
    me: '/auth/me',
    refresh: '/auth/refresh',
    register: '/auth/register',
    verifyOtp: '/auth/verify-otp',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
  },
  catalog: {
    specialities: '/catalog/specialities',
    countries: '/catalog/countries',
    serviceTypes: '/catalog/service-types',
  },
  doctors: {
    list: '/doctors',
    byId: (id: string) => `/doctors/${id}`,
    availability: (id: string) => `/doctors/${id}/availability`,
    slots: (id: string) => `/doctors/${id}/slots`,
  },
  patients: {
    list: '/patients',
    byId: (id: string) => `/patients/${id}`,
    me: '/patients/me',
  },
  bookings: {
    list: '/bookings',
    byId: (id: string) => `/bookings/${id}`,
    create: '/bookings',
    cancel: (id: string) => `/bookings/${id}/cancel`,
    reschedule: (id: string) => `/bookings/${id}/reschedule`,
  },
  reviews: {
    list: '/reviews',
    byId: (id: string) => `/reviews/${id}`,
    create: '/reviews',
  },
  blogs: {
    list: '/blogs',
    byId: (id: string) => `/blogs/${id}`,
  },
  payments: {
    list: '/payments',
    byId: (id: string) => `/payments/${id}`,
  },
  notifications: {
    list: '/notifications',
    markRead: (id: string) => `/notifications/${id}/read`,
  },
  documents: {
    list: '/documents',
    byBooking: (bookingId: string) => `/bookings/${bookingId}/documents`,
    upload: '/documents',
  },
  recordings: {
    list: '/recordings',
    byId: (id: string) => `/recordings/${id}`,
  },
  admin: {
    signups: '/admin/signups',
    teams: '/admin/teams',
    payouts: '/admin/payouts',
    auditLogs: '/admin/audit-logs',
    dashboard: '/admin/dashboard',
    doctorDashboard: '/doctor/dashboard',
    patientDashboard: '/patient/dashboard',
  },
  ai: {
    doctorMatch: '/ai/doctor-match',
    documentSummary: '/ai/document-summary',
    patientPrep: '/ai/patient-prep',
    doctorBrief: '/ai/doctor-brief',
    copilot: '/ai/copilot',
  },
} as const;
