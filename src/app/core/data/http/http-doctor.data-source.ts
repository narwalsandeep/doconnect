import { inject, Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { API_ENDPOINTS } from '../../api/config/api.endpoints';
import { ApiClientService } from '../../api/client/api-client.service';
import { ApiError } from '../../api/models/api-error.model';
import { isDoctor } from '../../api/utils/model-guards.util';
import { Doctor } from '../../models';
import { DoctorDataSource } from '../contracts/doctor.data-source';

@Injectable()
export class HttpDoctorDataSource extends DoctorDataSource {
  private readonly api = inject(ApiClientService);

  getDoctors(): Observable<Doctor[]> {
    return this.api.getList(API_ENDPOINTS.doctors.list, isDoctor, { params: { visible: 'all' } });
  }

  getVisibleDoctors(): Observable<Doctor[]> {
    return this.api.getList(API_ENDPOINTS.doctors.list, isDoctor, { params: { visible: 'true' } });
  }

  getDoctorById(id: string): Observable<Doctor | null> {
    return this.api.get(API_ENDPOINTS.doctors.byId(id), isDoctor).pipe(
      catchError((error) => (error instanceof ApiError && error.isNotFound ? of(null) : throwError(() => error)))
    );
  }
}
