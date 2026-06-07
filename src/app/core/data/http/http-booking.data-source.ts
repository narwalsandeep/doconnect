import { inject, Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { API_ENDPOINTS } from '../../api/config/api.endpoints';
import { ApiClientService } from '../../api/client/api-client.service';
import { ApiError } from '../../api/models/api-error.model';
import { isBooking } from '../../api/utils/model-guards.util';
import { Booking } from '../../models';
import { BookingDataSource } from '../contracts/booking.data-source';

@Injectable()
export class HttpBookingDataSource extends BookingDataSource {
  private readonly api = inject(ApiClientService);

  getBookings(): Observable<Booking[]> {
    return this.api.getList(API_ENDPOINTS.bookings.list, isBooking);
  }

  getBookingById(id: string): Observable<Booking | null> {
    return this.api.get(API_ENDPOINTS.bookings.byId(id), isBooking).pipe(
      catchError((error) => (error instanceof ApiError && error.isNotFound ? of(null) : throwError(() => error)))
    );
  }
}
