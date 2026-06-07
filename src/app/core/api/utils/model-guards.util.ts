import { isBoolean, isNumber, isRecord, isString, JsonGuard } from './json-guard.util';
import {
  AuditLog,
  BlogPost,
  Booking,
  Doctor,
  DoctorAvailability,
  Document,
  Notification,
  Patient,
  Payment,
  Payout,
  Recording,
  Review,
  Team,
  TimeSlot,
  User,
} from '../../models';

function isUserBase(value: unknown): value is User {
  return (
    isRecord(value) &&
    isString(value['id']) &&
    isString(value['firstName']) &&
    isString(value['lastName']) &&
    isString(value['email']) &&
    isString(value['role'])
  );
}

export const isDoctor: JsonGuard<Doctor> = (value): value is Doctor => {
  if (!isUserBase(value) || value.role !== 'doctor' || !isRecord(value)) {
    return false;
  }
  return isString(value['speciality']) && isNumber(value['rating']);
};

export const isPatient: JsonGuard<Patient> = (value): value is Patient => {
  if (!isUserBase(value) || value.role !== 'patient' || !isRecord(value)) {
    return false;
  }
  return isString(value['dob']);
};

export const isBooking: JsonGuard<Booking> = (value): value is Booking =>
  isRecord(value) &&
  isString(value['id']) &&
  isString(value['doctorId']) &&
  isString(value['patientId']) &&
  isString(value['date']) &&
  isString(value['status']);

export const isTeam: JsonGuard<Team> = (value): value is Team =>
  isRecord(value) && isString(value['id']) && isString(value['name']) && Array.isArray(value['doctorIds']);

export const isReview: JsonGuard<Review> = (value): value is Review =>
  isRecord(value) && isString(value['id']) && isNumber(value['rating']) && isString(value['status']);

export const isBlogPost: JsonGuard<BlogPost> = (value): value is BlogPost =>
  isRecord(value) && isString(value['id']) && isString(value['title']) && isString(value['content']);

export const isPayment: JsonGuard<Payment> = (value): value is Payment =>
  isRecord(value) && isString(value['id']) && isNumber(value['amount']) && isString(value['status']);

export const isNotification: JsonGuard<Notification> = (value): value is Notification =>
  isRecord(value) && isString(value['id']) && isString(value['title']) && isBoolean(value['read']);

export const isDocument: JsonGuard<Document> = (value): value is Document =>
  isRecord(value) && isString(value['id']) && isString(value['fileName']);

export const isRecording: JsonGuard<Recording> = (value): value is Recording =>
  isRecord(value) && isString(value['id']) && isString(value['bookingId']);

export const isAuditLog: JsonGuard<AuditLog> = (value): value is AuditLog =>
  isRecord(value) && isString(value['id']) && isString(value['action']);

export const isPayout: JsonGuard<Payout> = (value): value is Payout =>
  isRecord(value) && isString(value['id']) && isNumber(value['amount']) && isString(value['status']);

export const isTimeSlot: JsonGuard<TimeSlot> = (value): value is TimeSlot =>
  isRecord(value) && isString(value['date']) && isString(value['time']) && isBoolean(value['available']);

export const isDoctorAvailability: JsonGuard<DoctorAvailability> = (value): value is DoctorAvailability =>
  isRecord(value) &&
  isString(value['doctorId']) &&
  Array.isArray(value['weeklySchedule']) &&
  Array.isArray(value['blockedDates']);

export const isStringArray: JsonGuard<string[]> = (value): value is string[] =>
  Array.isArray(value) && value.every((item) => isString(item));
