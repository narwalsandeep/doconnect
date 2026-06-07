import { Injectable } from '@angular/core';
import { Booking, Doctor } from '../models';
import {
  AiCopilotContent,
  AiDoctorBrief,
  AiDoctorMatchResult,
  AiDocumentSummary,
  AiPatientPrep,
} from '../models/ai.models';
import { parseDoctorQuery } from '../utils/ai-doctor-match.util';
import {
  buildCopilotContent,
  buildDoctorBrief,
  buildDocumentSummary,
  buildPatientPrep,
} from '../utils/ai-content.util';

const MOCK_DELAY_MS = 900;

@Injectable({ providedIn: 'root' })
export class AiAssistService {
  matchDoctors(
    query: string,
    doctors: Doctor[],
    specialities: string[],
    countries: string[],
    serviceTypes: string[]
  ): Promise<AiDoctorMatchResult> {
    return this.delay(parseDoctorQuery(query, doctors, specialities, countries, serviceTypes));
  }

  summarizeDocuments(problemSummary: string, fileNames: string[]): Promise<AiDocumentSummary> {
    return this.delay(buildDocumentSummary(problemSummary, fileNames));
  }

  buildPatientPrep(problemSummary: string, doctorName: string): Promise<AiPatientPrep> {
    return this.delay(buildPatientPrep(problemSummary, doctorName));
  }

  buildDoctorBrief(booking: Booking, fileNames: string[]): Promise<AiDoctorBrief> {
    return this.delay(buildDoctorBrief(booking, fileNames));
  }

  buildCopilot(booking: Booking, fileNames: string[]): Promise<AiCopilotContent> {
    return this.delay(buildCopilotContent(booking, fileNames));
  }

  private delay<T>(result: T): Promise<T> {
    return new Promise((resolve) => setTimeout(() => resolve(result), MOCK_DELAY_MS));
  }
}
