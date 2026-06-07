import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Doctor } from '../../models';
import { MockDataService } from '../../services/mock-data.service';
import { DoctorDataSource } from '../contracts/doctor.data-source';
import { asMockRequest } from './mock-delay.util';

@Injectable()
export class MockDoctorDataSource extends DoctorDataSource {
  private readonly mock = inject(MockDataService);

  getDoctors(): Observable<Doctor[]> {
    return asMockRequest([...this.mock.doctors]);
  }

  getVisibleDoctors(): Observable<Doctor[]> {
    return asMockRequest(this.mock.doctors.filter((d) => d.searchVisible));
  }

  getDoctorById(id: string): Observable<Doctor | null> {
    return asMockRequest(this.mock.getDoctorById(id) ?? null);
  }
}
