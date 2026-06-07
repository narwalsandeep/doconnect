import { InjectionToken } from '@angular/core';
import { AdminDataSource } from '../contracts/admin.data-source';
import { BookingDataSource } from '../contracts/booking.data-source';
import { CalendarDataSource } from '../contracts/calendar.data-source';
import { CatalogDataSource } from '../contracts/catalog.data-source';
import { ContentDataSource } from '../contracts/content.data-source';
import { DoctorDataSource } from '../contracts/doctor.data-source';
import { MediaDataSource } from '../contracts/media.data-source';
import { PatientDataSource } from '../contracts/patient.data-source';

export const CATALOG_DATA_SOURCE = new InjectionToken<CatalogDataSource>('CatalogDataSource');
export const DOCTOR_DATA_SOURCE = new InjectionToken<DoctorDataSource>('DoctorDataSource');
export const PATIENT_DATA_SOURCE = new InjectionToken<PatientDataSource>('PatientDataSource');
export const BOOKING_DATA_SOURCE = new InjectionToken<BookingDataSource>('BookingDataSource');
export const CALENDAR_DATA_SOURCE = new InjectionToken<CalendarDataSource>('CalendarDataSource');
export const CONTENT_DATA_SOURCE = new InjectionToken<ContentDataSource>('ContentDataSource');
export const MEDIA_DATA_SOURCE = new InjectionToken<MediaDataSource>('MediaDataSource');
export const ADMIN_DATA_SOURCE = new InjectionToken<AdminDataSource>('AdminDataSource');
