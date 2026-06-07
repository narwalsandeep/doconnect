import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DoctorAvailability, TimeSlot } from '../../models';
import { CALENDAR_DATA_SOURCE } from '../tokens/data-source.tokens';

@Injectable({ providedIn: 'root' })
export class CalendarDataService {
  private readonly source = inject(CALENDAR_DATA_SOURCE);

  getDoctorAvailability(doctorId: string): Observable<DoctorAvailability> {
    return this.source.getDoctorAvailability(doctorId);
  }

  saveDoctorAvailability(availability: DoctorAvailability): Observable<DoctorAvailability> {
    return this.source.saveDoctorAvailability(availability);
  }

  getAvailableSlots(doctorId: string): Observable<TimeSlot[]> {
    return this.source.getAvailableSlots(doctorId);
  }
}
