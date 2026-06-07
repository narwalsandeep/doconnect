import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../../api/config/api.endpoints';
import { ApiClientService } from '../../api/client/api-client.service';
import { isDoctorAvailability, isTimeSlot } from '../../api/utils/model-guards.util';
import { DoctorAvailability, TimeSlot } from '../../models';
import { CalendarDataSource } from '../contracts/calendar.data-source';

@Injectable()
export class HttpCalendarDataSource extends CalendarDataSource {
  private readonly api = inject(ApiClientService);

  getDoctorAvailability(doctorId: string): Observable<DoctorAvailability> {
    return this.api.get(API_ENDPOINTS.doctors.availability(doctorId), isDoctorAvailability);
  }

  saveDoctorAvailability(availability: DoctorAvailability): Observable<DoctorAvailability> {
    return this.api.put(
      API_ENDPOINTS.doctors.availability(availability.doctorId),
      availability,
      isDoctorAvailability
    );
  }

  getAvailableSlots(doctorId: string): Observable<TimeSlot[]> {
    return this.api.getList(API_ENDPOINTS.doctors.slots(doctorId), isTimeSlot);
  }
}
