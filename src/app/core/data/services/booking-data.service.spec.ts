import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { createBooking } from '../../../../testing/factories';
import { BookingDataSource } from '../contracts/booking.data-source';
import { BOOKING_DATA_SOURCE } from '../tokens/data-source.tokens';
import { BookingDataService } from './booking-data.service';

describe('BookingDataService', () => {
  let service: BookingDataService;
  let source: jasmine.SpyObj<BookingDataSource>;

  beforeEach(() => {
    source = jasmine.createSpyObj<BookingDataSource>('BookingDataSource', ['getBookings', 'getBookingById']);

    TestBed.configureTestingModule({
      providers: [BookingDataService, { provide: BOOKING_DATA_SOURCE, useValue: source }],
    });

    service = TestBed.inject(BookingDataService);
  });

  it('delegates getBookings', () => {
    const bookings = [createBooking()];
    source.getBookings.and.returnValue(of(bookings));

    let result: unknown;
    service.getBookings().subscribe((value) => (result = value));

    expect(source.getBookings).toHaveBeenCalled();
    expect(result).toEqual(bookings);
  });

  it('delegates getBookingById', () => {
    const booking = createBooking();
    source.getBookingById.and.returnValue(of(booking));

    let result: unknown;
    service.getBookingById('book-1').subscribe((value) => (result = value));

    expect(source.getBookingById).toHaveBeenCalledWith('book-1');
    expect(result).toEqual(booking);
  });
});
