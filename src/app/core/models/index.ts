export type UserRole = 'patient' | 'doctor' | 'admin';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  role: UserRole;
  avatar?: string;
  country: string;
  city: string;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface Doctor extends User {
  role: 'doctor';
  speciality: string;
  registrationNo: string;
  rating: number;
  reviewCount: number;
  firstVisitFee: number;
  followUpFee: number;
  currency: string;
  bio: string;
  experience: string;
  searchVisible: boolean;
  timezone: string;
  teamIds: string[];
  /** Consultation / service offerings shown on public search */
  serviceTypes?: string[];
}

export interface Patient extends User {
  role: 'patient';
  dob: string;
  gender: string;
  address: string;
  postcode: string;
  medicalSummary?: string;
}

export interface Booking {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  endTime: string;
  type: 'first_visit' | 'follow_up' | 'mdt';
  status: 'confirmed' | 'pending_payment' | 'in_progress' | 'completed' | 'cancelled';
  amount: number;
  currency: string;
  paymentStatus: 'paid' | 'pending' | 'refunded' | 'partial_refund';
  notes?: string;
  problemSummary?: string;
}

export interface Team {
  id: string;
  name: string;
  city: string;
  country: string;
  doctorIds: string[];
  doctorNames: string[];
  totalFee: number;
  currency: string;
}

export interface Review {
  id: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  rating: number;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface BlogPost {
  id: string;
  doctorId: string;
  doctorName: string;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  publishedAt: string;
  status: 'draft' | 'published';
}

export interface Payment {
  id: string;
  bookingId: string;
  patientId: string;
  patientName: string;
  amount: number;
  currency: string;
  gbpAmount: number;
  status: 'paid' | 'refunded' | 'partial_refund';
  date: string;
  method: string;
  description?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  type: 'info' | 'success' | 'warning';
}

export interface Document {
  id: string;
  title: string;
  description: string;
  fileName: string;
  uploadedAt: string;
  bookingId?: string;
}

export interface Recording {
  id: string;
  bookingId: string;
  patientName: string;
  doctorName: string;
  date: string;
  duration: string;
  expiresAt: string;
}

export interface AuditLog {
  id: string;
  user: string;
  action: string;
  entity: string;
  timestamp: string;
  ip: string;
}

export interface NavItem {
  label: string;
  route: string;
  icon: string;
}

export interface TimeSlot {
  date: string;
  time: string;
  available: boolean;
}

export interface AvailabilityTimeWindow {
  start: string;
  end: string;
}

export interface AvailabilityDaySchedule {
  enabled: boolean;
  windows: AvailabilityTimeWindow[];
}

export interface DoctorAvailability {
  doctorId: string;
  weeklySchedule: AvailabilityDaySchedule[];
  blockedDates: string[];
  rules: {
    minNoticeHours: number;
    maxBookingsPerDay: number;
    slotDurationMinutes: number;
  };
}

export interface Payout {
  id: string;
  doctorId: string;
  doctorName: string;
  amount: number;
  currency: string;
  gbpAmount: number;
  period: string;
  status: 'pending' | 'paid';
  dueDate: string;
  paidDate?: string;
  bookingCount: number;
}
