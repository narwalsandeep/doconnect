import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Doctor } from '../../models';
import { DOCTOR_DATA_SOURCE } from '../tokens/data-source.tokens';

@Injectable({ providedIn: 'root' })
export class DoctorDataService {
  private readonly source = inject(DOCTOR_DATA_SOURCE);

  getDoctors(): Observable<Doctor[]> {
    return this.source.getDoctors();
  }

  getVisibleDoctors(): Observable<Doctor[]> {
    return this.source.getVisibleDoctors();
  }

  getDoctorById(id: string): Observable<Doctor | null> {
    return this.source.getDoctorById(id);
  }
}
