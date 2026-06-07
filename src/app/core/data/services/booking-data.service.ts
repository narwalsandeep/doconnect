import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Booking } from '../../models';
import { BOOKING_DATA_SOURCE } from '../tokens/data-source.tokens';

@Injectable({ providedIn: 'root' })
export class BookingDataService {
  private readonly source = inject(BOOKING_DATA_SOURCE);

  getBookings(): Observable<Booking[]> {
    return this.source.getBookings();
  }

  getBookingById(id: string): Observable<Booking | null> {
    return this.source.getBookingById(id);
  }
}
