import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Patient } from '../../models';
import { PATIENT_DATA_SOURCE } from '../tokens/data-source.tokens';

@Injectable({ providedIn: 'root' })
export class PatientDataService {
  private readonly source = inject(PATIENT_DATA_SOURCE);

  getPatients(): Observable<Patient[]> {
    return this.source.getPatients();
  }

  getPatientById(id: string): Observable<Patient | null> {
    return this.source.getPatientById(id);
  }
}
