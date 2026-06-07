import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Patient } from '../../models';
import { MockDataService } from '../../services/mock-data.service';
import { PatientDataSource } from '../contracts/patient.data-source';
import { asMockRequest } from './mock-delay.util';

@Injectable()
export class MockPatientDataSource extends PatientDataSource {
  private readonly mock = inject(MockDataService);

  getPatients(): Observable<Patient[]> {
    return asMockRequest([...this.mock.patients]);
  }

  getPatientById(id: string): Observable<Patient | null> {
    return asMockRequest(this.mock.getPatientById(id) ?? null);
  }
}
