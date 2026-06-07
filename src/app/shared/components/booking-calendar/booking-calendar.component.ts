import { Component, computed, Input, OnChanges, signal, SimpleChanges } from '@angular/core';
import { NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Booking } from '../../../core/models';
import {
  bookingStatusClass,
  buildBookingCalendarCells,
  formatBookingStatus,
  formatBookingType,
} from '../../utils/booking-calendar.util';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-booking-calendar',
  standalone: true,
  imports: [NgClass, RouterLink, IconComponent],
  template: `
    <div class="ui-card ui-card-body">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div class="flex items-center gap-2">
          <button type="button" class="ui-btn-icon" (click)="prevMonth()" aria-label="Previous month">
            <app-icon name="chevron-down" [size]="18" className="rotate-90" />
          </button>
          <button type="button" class="ui-btn-icon" (click)="nextMonth()" aria-label="Next month">
            <app-icon name="chevron-down" [size]="18" className="-rotate-90" />
          </button>
          <div>
            <h3 class="ui-section-title">{{ calendarLabel() }}</h3>
            <p class="text-xs text-content-muted">{{ monthSummary() }}</p>
          </div>
        </div>

        <div class="flex flex-wrap gap-2 text-[10px] text-content-muted">
          @for (item of legend; track item.label) {
            <span class="inline-flex items-center gap-1.5 rounded-full border border-border px-2 py-0.5">
              <span class="h-2 w-2 rounded-full" [class]="item.dotClass"></span>
              {{ item.label }}
            </span>
          }
        </div>
      </div>

      <div class="ui-calendar-weekdays mt-4">
        @for (day of weekDays; track day) {
          <div class="ui-calendar-weekday">{{ day }}</div>
        }
      </div>

      <div class="ui-calendar-grid">
        @for (cell of calendarCells(); track cell.key) {
          <div
            class="ui-calendar-day"
            [class.ui-calendar-day-today]="cell.isToday && cell.inMonth"
            [class.ui-calendar-day-outside]="!cell.inMonth"
          >
            <span class="ui-calendar-day-number" [class.ui-calendar-day-number-today]="cell.isToday && cell.inMonth">
              {{ cell.day }}
            </span>

            <div class="mt-1 flex min-h-0 flex-1 flex-col gap-1 overflow-hidden">
              @for (appt of visibleAppointments(cell.appointments); track appt.id) {
                <a
                  [routerLink]="[detailRoute, appt.id]"
                  class="ui-calendar-event"
                  [ngClass]="bookingStatusClass(appt.status)"
                  [title]="eventTooltip(appt)"
                >
                  <span class="ui-calendar-event-time">{{ appt.time }} – {{ appt.endTime }}</span>
                  <span class="ui-calendar-event-title">{{ counterpartyName(appt) }}</span>
                  <span class="ui-calendar-event-meta">
                    {{ formatBookingType(appt.type) }} · {{ formatBookingStatus(appt.status) }}
                  </span>
                </a>
              }
              @if (cell.appointments.length > maxVisible) {
                <span class="px-1 text-[10px] font-medium text-content-muted">
                  +{{ cell.appointments.length - maxVisible }} more
                </span>
              }
            </div>
          </div>
        }
      </div>
    </div>
  `,
})
export class BookingCalendarComponent implements OnChanges {
  @Input({ required: true }) bookings!: Booking[];
  @Input({ required: true }) detailRoute!: string;
  @Input() counterpartyField: 'doctorName' | 'patientName' = 'doctorName';
  @Input() maxVisible = 2;

  private readonly bookingsSignal = signal<Booking[]>([]);
  readonly calendarMonth = signal(new Date(2026, 5, 1));
  readonly weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  readonly formatBookingType = formatBookingType;
  readonly formatBookingStatus = formatBookingStatus;
  readonly bookingStatusClass = bookingStatusClass;

  readonly legend = [
    { label: 'Confirmed', dotClass: 'bg-brand-500' },
    { label: 'Pending', dotClass: 'bg-warning' },
    { label: 'Completed', dotClass: 'bg-content-muted' },
    { label: 'Cancelled', dotClass: 'bg-danger' },
  ];

  readonly calendarCells = computed(() =>
    buildBookingCalendarCells(this.calendarMonth(), this.bookingsSignal()),
  );

  readonly calendarLabel = computed(() =>
    this.calendarMonth().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
  );

  readonly monthSummary = computed(() => {
    const month = this.calendarMonth();
    const year = month.getFullYear();
    const m = month.getMonth();
    const prefix = `${year}-${String(m + 1).padStart(2, '0')}`;
    const count = this.bookingsSignal().filter((b) => b.date.startsWith(prefix)).length;
    return count === 1 ? '1 booking this month' : `${count} bookings this month`;
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['bookings']) {
      this.bookingsSignal.set(this.bookings ?? []);
      this.syncMonthToBookings();
    }
  }

  counterpartyName(booking: Booking): string {
    return booking[this.counterpartyField];
  }

  visibleAppointments(appointments: Booking[]): Booking[] {
    return appointments.slice(0, this.maxVisible);
  }

  eventTooltip(booking: Booking): string {
    return `${booking.time} – ${booking.endTime} · ${this.counterpartyName(booking)} · ${formatBookingType(booking.type)} · ${formatBookingStatus(booking.status)}`;
  }

  prevMonth(): void {
    const d = this.calendarMonth();
    this.calendarMonth.set(new Date(d.getFullYear(), d.getMonth() - 1, 1));
  }

  nextMonth(): void {
    const d = this.calendarMonth();
    this.calendarMonth.set(new Date(d.getFullYear(), d.getMonth() + 1, 1));
  }

  private syncMonthToBookings(): void {
    const sorted = [...this.bookingsSignal()].sort((a, b) => a.date.localeCompare(b.date));
    const first = sorted[0]?.date;
    if (first) {
      const [y, m] = first.split('-').map(Number);
      this.calendarMonth.set(new Date(y, m - 1, 1));
    }
  }
}
