import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuditLog, Payout, Team } from '../../models';
import { MockDataService } from '../../services/mock-data.service';
import {
  AdminDashboardStats,
  AdminDataSource,
  DoctorDashboardStats,
  PatientDashboardStats,
  PendingSignup,
} from '../contracts/admin.data-source';
import { asMockRequest } from './mock-delay.util';

@Injectable()
export class MockAdminDataSource extends AdminDataSource {
  private readonly mock = inject(MockDataService);

  getPendingSignups(): Observable<PendingSignup[]> {
    const signups: PendingSignup[] = this.mock.pendingSignups.map((u) => ({
      id: u.id,
      name: `${u.firstName} ${u.lastName}`,
      email: u.email,
      role: u.role,
      submittedAt: u.createdAt,
      status: u.isVerified ? 'verified' : 'pending',
    }));
    return asMockRequest(signups);
  }

  getTeams(): Observable<Team[]> {
    return asMockRequest([...this.mock.teams]);
  }

  getPayouts(): Observable<Payout[]> {
    return asMockRequest([...this.mock.payouts]);
  }

  getAuditLogs(): Observable<AuditLog[]> {
    return asMockRequest([...this.mock.auditLogs]);
  }

  getAdminDashboardStats(): Observable<AdminDashboardStats> {
    return asMockRequest(this.mock.getDashboardStats('admin'));
  }

  getDoctorDashboardStats(): Observable<DoctorDashboardStats> {
    return asMockRequest(this.mock.getDashboardStats('doctor'));
  }

  getPatientDashboardStats(): Observable<PatientDashboardStats> {
    return asMockRequest(this.mock.getDashboardStats('patient'));
  }
}
