import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { DoctorAvailability } from '../../models';
import { MockDataService } from '../../services/mock-data.service';
import { CalendarDataSource } from '../contracts/calendar.data-source';
import { asMockRequest } from './mock-delay.util';

@Injectable()
export class MockCalendarDataSource extends CalendarDataSource {
  private readonly mock = inject(MockDataService);

  getDoctorAvailability(doctorId: string): Observable<DoctorAvailability> {
    return asMockRequest(this.mock.getDoctorAvailability(doctorId));
  }

  saveDoctorAvailability(availability: DoctorAvailability): Observable<DoctorAvailability> {
    return asMockRequest(availability).pipe(tap((a) => this.mock.saveDoctorAvailability(a)));
  }

  getAvailableSlots(doctorId: string): Observable<ReturnType<MockDataService['getAvailableSlots']>> {
    return asMockRequest(this.mock.getAvailableSlots(doctorId));
  }
}
