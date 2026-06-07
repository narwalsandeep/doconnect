import { Doctor } from '../../core/models';

export interface DoctorSearchFilters {
  name: string;
  speciality: string;
  country: string;
  city: string;
  serviceType: string;
}

export const EMPTY_DOCTOR_FILTERS: DoctorSearchFilters = {
  name: '',
  speciality: '',
  country: '',
  city: '',
  serviceType: '',
};

export function filterDoctors(doctors: Doctor[], filters: DoctorSearchFilters): Doctor[] {
  let result = doctors.filter((d) => d.searchVisible);

  if (filters.name.trim()) {
    const term = filters.name.trim().toLowerCase();
    result = result.filter((d) =>
      `${d.firstName} ${d.lastName} ${d.speciality} ${d.city}`.toLowerCase().includes(term)
    );
  }
  if (filters.speciality) {
    result = result.filter((d) => d.speciality === filters.speciality);
  }
  if (filters.country) {
    result = result.filter((d) => d.country === filters.country);
  }
  if (filters.city.trim()) {
    const city = filters.city.trim().toLowerCase();
    result = result.filter((d) => d.city.toLowerCase().includes(city));
  }
  if (filters.serviceType) {
    result = result.filter((d) => d.serviceTypes?.includes(filters.serviceType) ?? true);
  }

  return result;
}

export function formatNextSlot(date: string, time: string): string {
  return (
    new Date(`${date}T${time}`).toLocaleDateString('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }) +
    ' · ' +
    time
  );
}
