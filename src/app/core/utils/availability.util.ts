import { Booking, DoctorAvailability, TimeSlot } from '../models';

const ACTIVE_BOOKING_STATUSES: Booking['status'][] = ['confirmed', 'pending_payment', 'in_progress'];

export function createDefaultWeeklySchedule(): DoctorAvailability['weeklySchedule'] {
  const day = (enabled: boolean, start: string, end: string) => ({
    enabled,
    windows: [{ start, end }],
  });

  return [
    day(true, '09:00', '17:00'),
    day(true, '09:00', '17:00'),
    day(true, '09:00', '13:00'),
    day(true, '09:00', '17:00'),
    day(true, '09:00', '16:00'),
    day(false, '09:00', '12:00'),
    day(false, '09:00', '12:00'),
  ];
}

export function createDefaultAvailability(doctorId: string): DoctorAvailability {
  return {
    doctorId,
    weeklySchedule: createDefaultWeeklySchedule(),
    blockedDates: doctorId === 'doc-1' ? ['2026-06-12', '2026-06-19', '2026-06-26'] : [],
    rules: {
      minNoticeHours: 48,
      maxBookingsPerDay: 8,
      slotDurationMinutes: 30,
    },
  };
}

export function generateAvailableSlots(
  availability: DoctorAvailability,
  bookings: Booking[],
  options?: { fromDate?: Date; days?: number },
): TimeSlot[] {
  const from = options?.fromDate ?? new Date();
  from.setHours(0, 0, 0, 0);
  const days = options?.days ?? 21;
  const slotDuration = availability.rules.slotDurationMinutes;
  const minNoticeMs = availability.rules.minNoticeHours * 60 * 60 * 1000;
  const now = new Date();

  const doctorBookings = bookings.filter(
    (b) => b.doctorId === availability.doctorId && ACTIVE_BOOKING_STATUSES.includes(b.status),
  );
  const blockedSet = new Set(availability.blockedDates);
  const slots: TimeSlot[] = [];

  for (let d = 0; d < days; d++) {
    const date = new Date(from);
    date.setDate(from.getDate() + d);
    const dateStr = toDateStr(date);
    const scheduleIdx = jsDayToScheduleIndex(date.getDay());
    const daySchedule = availability.weeklySchedule[scheduleIdx];

    if (!daySchedule.enabled || blockedSet.has(dateStr)) {
      continue;
    }

    const dayBookings = doctorBookings.filter((b) => b.date === dateStr);
    const bookedTimes = new Set(dayBookings.map((b) => b.time));
    const maxReached = dayBookings.length >= availability.rules.maxBookingsPerDay;

    const times = new Set<string>();
    for (const window of daySchedule.windows) {
      for (const time of generateSlotsForWindow(window.start, window.end, slotDuration)) {
        times.add(time);
      }
    }

    for (const time of [...times].sort()) {
      const slotDateTime = new Date(`${dateStr}T${time}:00`);
      let available = true;

      if (maxReached) available = false;
      if (bookedTimes.has(time)) available = false;
      if (slotDateTime.getTime() - now.getTime() < minNoticeMs) available = false;

      slots.push({ date: dateStr, time, available });
    }
  }

  return slots;
}

export function groupSlotsByDate(slots: TimeSlot[]): Map<string, TimeSlot[]> {
  const grouped = new Map<string, TimeSlot[]>();
  for (const slot of slots) {
    const existing = grouped.get(slot.date) ?? [];
    existing.push(slot);
    grouped.set(slot.date, existing);
  }
  return grouped;
}

function jsDayToScheduleIndex(jsDay: number): number {
  return jsDay === 0 ? 6 : jsDay - 1;
}

function parseTime(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function formatTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function generateSlotsForWindow(start: string, end: string, slotDuration: number): string[] {
  const startMin = parseTime(start);
  const endMin = parseTime(end);
  const slots: string[] = [];

  for (let t = startMin; t + slotDuration <= endMin; t += slotDuration) {
    slots.push(formatTime(t));
  }

  return slots;
}

function toDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
