import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuditLog, Payout, Team } from '../../models';
import {
  AdminDashboardStats,
  DoctorDashboardStats,
  PatientDashboardStats,
  PendingSignup,
} from '../contracts/admin.data-source';
import { ADMIN_DATA_SOURCE } from '../tokens/data-source.tokens';

@Injectable({ providedIn: 'root' })
export class AdminDataService {
  private readonly source = inject(ADMIN_DATA_SOURCE);

  getPendingSignups(): Observable<PendingSignup[]> {
    return this.source.getPendingSignups();
  }

  getTeams(): Observable<Team[]> {
    return this.source.getTeams();
  }

  getPayouts(): Observable<Payout[]> {
    return this.source.getPayouts();
  }

  getAuditLogs(): Observable<AuditLog[]> {
    return this.source.getAuditLogs();
  }

  getAdminDashboardStats(): Observable<AdminDashboardStats> {
    return this.source.getAdminDashboardStats();
  }

  getDoctorDashboardStats(): Observable<DoctorDashboardStats> {
    return this.source.getDoctorDashboardStats();
  }

  getPatientDashboardStats(): Observable<PatientDashboardStats> {
    return this.source.getPatientDashboardStats();
  }
}
