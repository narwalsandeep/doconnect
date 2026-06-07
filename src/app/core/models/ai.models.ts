import { DoctorSearchFilters } from '../../shared/utils/doctor-search.util';

export interface AiFilterChip {
  key: keyof DoctorSearchFilters;
  label: string;
  value: string;
}

export interface AiDoctorMatch {
  doctorId: string;
  reason: string;
  score: number;
}

export interface AiDoctorMatchResult {
  filters: DoctorSearchFilters;
  chips: AiFilterChip[];
  matches: AiDoctorMatch[];
}

export interface AiDocumentSummary {
  summary: string;
  findings: string[];
}

export interface AiPatientPrep {
  checklist: string[];
  questions: string[];
}

export interface AiDoctorBrief {
  overview: string;
  keyPoints: string[];
  documentFindings: string[];
}

export interface AiCopilotContent {
  brief: string;
  suggestedNotes: string;
  followUps: string[];
}

export type AiLoadingState = 'idle' | 'loading' | 'ready' | 'error';
