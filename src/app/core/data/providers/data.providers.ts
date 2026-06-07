import { EnvironmentProviders, makeEnvironmentProviders, Provider } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { AdminDataSource } from '../contracts/admin.data-source';
import { BookingDataSource } from '../contracts/booking.data-source';
import { CalendarDataSource } from '../contracts/calendar.data-source';
import { CatalogDataSource } from '../contracts/catalog.data-source';
import { ContentDataSource } from '../contracts/content.data-source';
import { DoctorDataSource } from '../contracts/doctor.data-source';
import { MediaDataSource } from '../contracts/media.data-source';
import { PatientDataSource } from '../contracts/patient.data-source';
import { HttpAdminDataSource } from '../http/http-admin.data-source';
import { HttpBookingDataSource } from '../http/http-booking.data-source';
import { HttpCalendarDataSource } from '../http/http-calendar.data-source';
import { HttpCatalogDataSource } from '../http/http-catalog.data-source';
import { HttpContentDataSource } from '../http/http-content.data-source';
import { HttpDoctorDataSource } from '../http/http-doctor.data-source';
import { HttpMediaDataSource } from '../http/http-media.data-source';
import { HttpPatientDataSource } from '../http/http-patient.data-source';
import { MockAdminDataSource } from '../mock/mock-admin.data-source';
import { MockBookingDataSource } from '../mock/mock-booking.data-source';
import { MockCalendarDataSource } from '../mock/mock-calendar.data-source';
import { MockCatalogDataSource } from '../mock/mock-catalog.data-source';
import { MockContentDataSource } from '../mock/mock-content.data-source';
import { MockDoctorDataSource } from '../mock/mock-doctor.data-source';
import { MockMediaDataSource } from '../mock/mock-media.data-source';
import { MockPatientDataSource } from '../mock/mock-patient.data-source';
import {
  ADMIN_DATA_SOURCE,
  BOOKING_DATA_SOURCE,
  CALENDAR_DATA_SOURCE,
  CATALOG_DATA_SOURCE,
  CONTENT_DATA_SOURCE,
  DOCTOR_DATA_SOURCE,
  MEDIA_DATA_SOURCE,
  PATIENT_DATA_SOURCE,
} from '../tokens/data-source.tokens';

function dataSourceProviders(): Provider[] {
  if (environment.useMockData) {
    return [
      { provide: CATALOG_DATA_SOURCE, useClass: MockCatalogDataSource },
      { provide: DOCTOR_DATA_SOURCE, useClass: MockDoctorDataSource },
      { provide: PATIENT_DATA_SOURCE, useClass: MockPatientDataSource },
      { provide: BOOKING_DATA_SOURCE, useClass: MockBookingDataSource },
      { provide: CALENDAR_DATA_SOURCE, useClass: MockCalendarDataSource },
      { provide: CONTENT_DATA_SOURCE, useClass: MockContentDataSource },
      { provide: MEDIA_DATA_SOURCE, useClass: MockMediaDataSource },
      { provide: ADMIN_DATA_SOURCE, useClass: MockAdminDataSource },
    ];
  }

  return [
    { provide: CATALOG_DATA_SOURCE, useClass: HttpCatalogDataSource },
    { provide: DOCTOR_DATA_SOURCE, useClass: HttpDoctorDataSource },
    { provide: PATIENT_DATA_SOURCE, useClass: HttpPatientDataSource },
    { provide: BOOKING_DATA_SOURCE, useClass: HttpBookingDataSource },
    { provide: CALENDAR_DATA_SOURCE, useClass: HttpCalendarDataSource },
    { provide: CONTENT_DATA_SOURCE, useClass: HttpContentDataSource },
    { provide: MEDIA_DATA_SOURCE, useClass: HttpMediaDataSource },
    { provide: ADMIN_DATA_SOURCE, useClass: HttpAdminDataSource },
  ];
}

export function provideAppDataLayer(): EnvironmentProviders {
  return makeEnvironmentProviders(dataSourceProviders());
}
