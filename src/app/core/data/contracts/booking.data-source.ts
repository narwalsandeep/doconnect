import { Observable } from 'rxjs';
import { Booking } from '../../models';

export abstract class BookingDataSource {
  abstract getBookings(): Observable<Booking[]>;
  abstract getBookingById(id: string): Observable<Booking | null>;
}
