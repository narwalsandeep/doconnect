import { Observable } from 'rxjs';
import { AuditLog, Payout, Team } from '../../models';

export interface AdminDashboardStats {
  doctors: number;
  patients: number;
  bookings: number;
  revenue: number;
  pendingApprovals: number;
  pendingReviews: number;
}

export interface DoctorDashboardStats {
  upcoming: number;
  patients: number;
  earnings: number;
  reviews: number;
}

export interface PatientDashboardStats {
  upcoming: number;
  completed: number;
  documents: number;
  spent: number;
}

export interface PendingSignup {
  id: string;
  name: string;
  email: string;
  role: string;
  submittedAt: string;
  status: string;
}

export abstract class AdminDataSource {
  abstract getPendingSignups(): Observable<PendingSignup[]>;
  abstract getTeams(): Observable<Team[]>;
  abstract getPayouts(): Observable<Payout[]>;
  abstract getAuditLogs(): Observable<AuditLog[]>;
  abstract getAdminDashboardStats(): Observable<AdminDashboardStats>;
  abstract getDoctorDashboardStats(): Observable<DoctorDashboardStats>;
  abstract getPatientDashboardStats(): Observable<PatientDashboardStats>;
}
