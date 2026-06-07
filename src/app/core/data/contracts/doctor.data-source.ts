import { Observable } from 'rxjs';
import { Doctor } from '../../models';

export abstract class DoctorDataSource {
  abstract getDoctors(): Observable<Doctor[]>;
  abstract getVisibleDoctors(): Observable<Doctor[]>;
  abstract getDoctorById(id: string): Observable<Doctor | null>;
}
