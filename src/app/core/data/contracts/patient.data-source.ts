import { Observable } from 'rxjs';
import { Patient } from '../../models';

export abstract class PatientDataSource {
  abstract getPatients(): Observable<Patient[]>;
  abstract getPatientById(id: string): Observable<Patient | null>;
}
