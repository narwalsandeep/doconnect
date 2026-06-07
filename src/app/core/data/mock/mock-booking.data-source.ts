import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Booking } from '../../models';
import { MockDataService } from '../../services/mock-data.service';
import { BookingDataSource } from '../contracts/booking.data-source';
import { asMockRequest } from './mock-delay.util';

@Injectable()
export class MockBookingDataSource extends BookingDataSource {
  private readonly mock = inject(MockDataService);

  getBookings(): Observable<Booking[]> {
    return asMockRequest([...this.mock.bookings]);
  }

  getBookingById(id: string): Observable<Booking | null> {
    return asMockRequest(this.mock.getBookingById(id) ?? null);
  }
}
