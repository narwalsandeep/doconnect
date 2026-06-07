import { Observable } from 'rxjs';
import { DoctorAvailability, TimeSlot } from '../../models';

export abstract class CalendarDataSource {
  abstract getDoctorAvailability(doctorId: string): Observable<DoctorAvailability>;
  abstract saveDoctorAvailability(availability: DoctorAvailability): Observable<DoctorAvailability>;
  abstract getAvailableSlots(doctorId: string): Observable<TimeSlot[]>;
}
