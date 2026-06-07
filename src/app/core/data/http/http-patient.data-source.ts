import { inject, Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { API_ENDPOINTS } from '../../api/config/api.endpoints';
import { ApiClientService } from '../../api/client/api-client.service';
import { ApiError } from '../../api/models/api-error.model';
import { isPatient } from '../../api/utils/model-guards.util';
import { Patient } from '../../models';
import { PatientDataSource } from '../contracts/patient.data-source';

@Injectable()
export class HttpPatientDataSource extends PatientDataSource {
  private readonly api = inject(ApiClientService);

  getPatients(): Observable<Patient[]> {
    return this.api.getList(API_ENDPOINTS.patients.list, isPatient);
  }

  getPatientById(id: string): Observable<Patient | null> {
    return this.api.get(API_ENDPOINTS.patients.byId(id), isPatient).pipe(
      catchError((error) => (error instanceof ApiError && error.isNotFound ? of(null) : throwError(() => error)))
    );
  }
}
