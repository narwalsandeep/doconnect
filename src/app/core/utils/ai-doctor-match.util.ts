import { Doctor } from '../models';
import { AiDoctorMatch, AiDoctorMatchResult, AiFilterChip } from '../models/ai.models';
import { DoctorSearchFilters, EMPTY_DOCTOR_FILTERS } from '../../shared/utils/doctor-search.util';

const SPECIALITY_KEYWORDS: Record<string, string[]> = {
  'Medical Oncology': ['oncology', 'cancer', 'tumour', 'tumor', 'chemotherapy', 'lung', 'colon', 'liver'],
  'Radiation Oncology': ['radiation', 'radiotherapy', 'radiation therapy'],
  'Surgical Oncology': ['surgery', 'surgical', 'resection'],
  'Haematology Oncology': ['blood', 'leukaemia', 'leukemia', 'lymphoma', 'haematology', 'hematology'],
  'Paediatric Oncology': ['child', 'children', 'paediatric', 'pediatric', 'kids'],
  'Gynaecologic Oncology': ['breast', 'ovarian', 'cervical', 'gynaecologic', 'gynecologic', 'womb'],
  Cardiology: ['heart', 'cardiac', 'cardiology'],
  Dermatology: ['skin', 'dermatology', 'melanoma'],
  Neurology: ['brain', 'neurology', 'neurological'],
  Psychiatry: ['mental', 'psychiatry', 'anxiety', 'depression'],
  'General Practice': ['general', 'gp', 'primary care'],
};

const SERVICE_KEYWORDS: Record<string, string[]> = {
  'Second Opinion': ['second opinion', 'second-opinion', 'another doctor'],
  'MDT Review': ['mdt', 'multidisciplinary', 'team review'],
  'Follow-up Care': ['follow-up', 'follow up', 'followup'],
  'Chronic Care': ['chronic', 'long-term', 'ongoing'],
  'Radiotherapy Planning': ['radiotherapy planning', 'treatment planning'],
  'Video Consultation': ['video', 'online', 'teleconsult'],
};

function normalize(text: string): string {
  return text.toLowerCase().trim();
}

function detectSpeciality(query: string, specialities: string[]): string {
  const q = normalize(query);
  for (const speciality of specialities) {
    const keywords = SPECIALITY_KEYWORDS[speciality] ?? [speciality.toLowerCase()];
    if (keywords.some((kw) => q.includes(kw))) {
      return speciality;
    }
  }
  return '';
}

function detectServiceType(query: string, serviceTypes: string[]): string {
  const q = normalize(query);
  for (const service of serviceTypes) {
    const keywords = SERVICE_KEYWORDS[service] ?? [service.toLowerCase()];
    if (keywords.some((kw) => q.includes(kw))) {
      return service;
    }
  }
  return '';
}

function detectCountry(query: string, countries: string[]): string {
  const q = normalize(query);
  return countries.find((c) => q.includes(c.toLowerCase())) ?? '';
}

function detectCity(query: string): string {
  const cities = ['london', 'manchester', 'mumbai', 'delhi', 'dubai', 'berlin', 'sydney', 'new york'];
  const q = normalize(query);
  const hit = cities.find((c) => q.includes(c));
  return hit ? hit.replace(/\b\w/g, (c) => c.toUpperCase()) : '';
}

function buildChips(filters: DoctorSearchFilters): AiFilterChip[] {
  const chips: AiFilterChip[] = [];
  const labels: Record<keyof DoctorSearchFilters, string> = {
    name: 'Keyword',
    speciality: 'Speciality',
    country: 'Country',
    city: 'City',
    serviceType: 'Service',
  };

  for (const key of Object.keys(labels) as (keyof DoctorSearchFilters)[]) {
    const value = filters[key].trim();
    if (value) {
      chips.push({ key, label: labels[key], value });
    }
  }
  return chips;
}

function scoreDoctor(doctor: Doctor, filters: DoctorSearchFilters, query: string): AiDoctorMatch | null {
  const q = normalize(query);
  let score = 0;
  const reasons: string[] = [];

  if (filters.speciality && doctor.speciality === filters.speciality) {
    score += 40;
    reasons.push(filters.speciality);
  }
  if (filters.country && doctor.country === filters.country) {
    score += 30;
    reasons.push(doctor.country);
  }
  if (filters.serviceType && doctor.serviceTypes?.includes(filters.serviceType)) {
    score += 20;
    reasons.push(filters.serviceType);
  }
  if (filters.city && doctor.city.toLowerCase().includes(filters.city.toLowerCase())) {
    score += 15;
    reasons.push(doctor.city);
  }

  const searchable = `${doctor.firstName} ${doctor.lastName} ${doctor.speciality} ${doctor.bio}`.toLowerCase();
  const tokens = q.split(/\s+/).filter((t) => t.length > 3);
  const matchedTokens = tokens.filter((t) => searchable.includes(t));
  if (matchedTokens.length) {
    score += Math.min(15, matchedTokens.length * 5);
  }

  if (doctor.rating >= 4.7) {
    score += 5;
  }

  if (score < 20) {
    return null;
  }

  const reason =
    reasons.length > 0
      ? `Matches ${reasons.slice(0, 3).join(' · ')}`
      : 'Relevant to your search';

  return { doctorId: doctor.id, reason, score };
}

export function parseDoctorQuery(
  query: string,
  doctors: Doctor[],
  specialities: string[],
  countries: string[],
  serviceTypes: string[]
): AiDoctorMatchResult {
  const filters: DoctorSearchFilters = { ...EMPTY_DOCTOR_FILTERS };

  if (!query.trim()) {
    return { filters, chips: [], matches: [] };
  }

  filters.name = query.trim();
  filters.speciality = detectSpeciality(query, specialities);
  filters.country = detectCountry(query, countries);
  filters.city = detectCity(query);
  filters.serviceType = detectServiceType(query, serviceTypes);

  const visible = doctors.filter((d) => d.searchVisible);
  const matches = visible
    .map((d) => scoreDoctor(d, filters, query))
    .filter((m): m is AiDoctorMatch => m !== null)
    .sort((a, b) => b.score - a.score);

  return {
    filters,
    chips: buildChips(filters),
    matches,
  };
}

export function getMatchReason(doctorId: string, matches: AiDoctorMatch[]): string | undefined {
  return matches.find((m) => m.doctorId === doctorId)?.reason;
}

export function sortDoctorsByMatches(doctors: Doctor[], matches: AiDoctorMatch[]): Doctor[] {
  if (!matches.length) {
    return doctors;
  }
  const order = new Map(matches.map((m, i) => [m.doctorId, i]));
  return [...doctors].sort((a, b) => {
    const ai = order.get(a.id) ?? 999;
    const bi = order.get(b.id) ?? 999;
    return ai - bi;
  });
}
