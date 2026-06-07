import { Booking } from '../../core/models';

export interface BookingCalendarCell {
  key: string;
  day: number;
  inMonth: boolean;
  isToday: boolean;
  appointments: Booking[];
}

export function buildBookingCalendarCells(month: Date, bookings: Booking[]): BookingCalendarCell[] {
  const year = month.getFullYear();
  const m = month.getMonth();
  const firstDay = new Date(year, m, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, m + 1, 0).getDate();
  const today = toDateStr(new Date());
  const cells: BookingCalendarCell[] = [];

  for (let i = 0; i < startOffset; i++) {
    const d = new Date(year, m, -startOffset + i + 1);
    cells.push({ key: `prev-${i}`, day: d.getDate(), inMonth: false, isToday: false, appointments: [] });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const appointments = bookings
      .filter((b) => b.date === dateStr)
      .sort((a, b) => a.time.localeCompare(b.time));
    cells.push({
      key: dateStr,
      day: d,
      inMonth: true,
      isToday: dateStr === today,
      appointments,
    });
  }

  const remaining = 42 - cells.length;
  for (let i = 1; i <= remaining; i++) {
    cells.push({ key: `next-${i}`, day: i, inMonth: false, isToday: false, appointments: [] });
  }

  return cells;
}

export function formatBookingType(type: Booking['type']): string {
  return ({ first_visit: 'First Visit', follow_up: 'Follow-up', mdt: 'MDT' })[type] ?? type;
}

export function formatBookingStatus(status: Booking['status']): string {
  return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function bookingStatusClass(status: Booking['status']): string {
  return (
    {
      confirmed: 'ui-calendar-event-confirmed',
      pending_payment: 'ui-calendar-event-pending',
      in_progress: 'ui-calendar-event-active',
      completed: 'ui-calendar-event-completed',
      cancelled: 'ui-calendar-event-cancelled',
    }[status] ?? 'ui-calendar-event-completed'
  );
}

function toDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
