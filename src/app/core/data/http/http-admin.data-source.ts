import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../../api/config/api.endpoints';
import { ApiClientService } from '../../api/client/api-client.service';
import { isRecord, isNumber } from '../../api/utils/json-guard.util';
import { isAuditLog, isPayout, isTeam } from '../../api/utils/model-guards.util';
import { AuditLog, Payout, Team } from '../../models';
import {
  AdminDashboardStats,
  AdminDataSource,
  DoctorDashboardStats,
  PatientDashboardStats,
  PendingSignup,
} from '../contracts/admin.data-source';

const isPendingSignup = (value: unknown): value is PendingSignup =>
  isRecord(value) && typeof value['id'] === 'string' && typeof value['email'] === 'string';

const isAdminDashboardStats = (value: unknown): value is AdminDashboardStats =>
  isRecord(value) && isNumber(value['doctors']) && isNumber(value['bookings']);

const isDoctorDashboardStats = (value: unknown): value is DoctorDashboardStats =>
  isRecord(value) && isNumber(value['upcoming']) && isNumber(value['earnings']);

const isPatientDashboardStats = (value: unknown): value is PatientDashboardStats =>
  isRecord(value) && isNumber(value['upcoming']) && isNumber(value['spent']);

@Injectable()
export class HttpAdminDataSource extends AdminDataSource {
  private readonly api = inject(ApiClientService);

  getPendingSignups(): Observable<PendingSignup[]> {
    return this.api.getList(API_ENDPOINTS.admin.signups, isPendingSignup);
  }

  getTeams(): Observable<Team[]> {
    return this.api.getList(API_ENDPOINTS.admin.teams, isTeam);
  }

  getPayouts(): Observable<Payout[]> {
    return this.api.getList(API_ENDPOINTS.admin.payouts, isPayout);
  }

  getAuditLogs(): Observable<AuditLog[]> {
    return this.api.getList(API_ENDPOINTS.admin.auditLogs, isAuditLog);
  }

  getAdminDashboardStats(): Observable<AdminDashboardStats> {
    return this.api.get(API_ENDPOINTS.admin.dashboard, isAdminDashboardStats);
  }

  getDoctorDashboardStats(): Observable<DoctorDashboardStats> {
    return this.api.get(API_ENDPOINTS.admin.doctorDashboard, isDoctorDashboardStats);
  }

  getPatientDashboardStats(): Observable<PatientDashboardStats> {
    return this.api.get(API_ENDPOINTS.admin.patientDashboard, isPatientDashboardStats);
  }
}
