import { SAMPLE_PHONE } from '../app/core/config/sample-data.config';
import { Booking, Doctor, Patient } from '../app/core/models';

export function createDoctor(overrides: Partial<Doctor> = {}): Doctor {
  return {
    id: 'doc-1',
    firstName: 'Sarah',
    lastName: 'Mitchell',
    email: 'doctor@demo.com',
    mobile: SAMPLE_PHONE.uk,
    role: 'doctor',
    country: 'United Kingdom',
    city: 'London',
    isVerified: true,
    isActive: true,
    createdAt: '2025-11-01',
    speciality: 'General Practice',
    registrationNo: 'GMC-0000001',
    rating: 4.8,
    reviewCount: 42,
    firstVisitFee: 80,
    followUpFee: 50,
    currency: 'GBP',
    bio: 'Experienced GP',
    experience: '12 years',
    searchVisible: true,
    timezone: 'Europe/London',
    teamIds: [],
    ...overrides,
  };
}

export function createPatient(overrides: Partial<Patient> = {}): Patient {
  return {
    id: 'pat-1',
    firstName: 'Emma',
    lastName: 'Thompson',
    email: 'patient@demo.com',
    mobile: '+44 7700 900001',
    role: 'patient',
    country: 'United Kingdom',
    city: 'Manchester',
    isVerified: true,
    isActive: true,
    createdAt: '2025-11-01',
    dob: '1990-05-15',
    gender: 'female',
    address: '123 Sample Street',
    postcode: 'DM1 1AA',
    ...overrides,
  };
}

export function createBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: 'book-1',
    patientId: 'pat-1',
    patientName: 'Emma Thompson',
    doctorId: 'doc-1',
    doctorName: 'Dr Sarah Mitchell',
    date: '2026-06-10',
    time: '10:00',
    endTime: '10:30',
    type: 'first_visit',
    status: 'confirmed',
    amount: 80,
    currency: 'GBP',
    paymentStatus: 'paid',
    ...overrides,
  };
}
