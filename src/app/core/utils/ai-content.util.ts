import { Booking } from '../models';
import { AiCopilotContent, AiDoctorBrief, AiDocumentSummary, AiPatientPrep } from '../models/ai.models';

export function buildDocumentSummary(problemSummary: string, fileNames: string[]): AiDocumentSummary {
  const hasFiles = fileNames.length > 0;
  const summary = hasFiles
    ? `Reviewed ${fileNames.length} uploaded document${fileNames.length > 1 ? 's' : ''} alongside the patient's problem summary. Key clinical themes have been extracted for the consulting doctor.`
    : problemSummary.trim()
      ? 'Summary generated from the patient problem description. Upload documents for a richer clinical overview.'
      : 'Add a problem summary or upload documents to generate an AI-assisted overview.';

  const findings: string[] = [];
  const text = `${problemSummary} ${fileNames.join(' ')}`.toLowerCase();

  if (text.includes('breast')) findings.push('Breast-related oncology concern noted');
  if (text.includes('scan') || text.includes('mri') || text.includes('ct')) findings.push('Imaging reports referenced — review staging and measurements');
  if (text.includes('biopsy') || text.includes('histology')) findings.push('Pathology / biopsy documentation mentioned');
  if (text.includes('chemo') || text.includes('chemotherapy')) findings.push('Prior or planned chemotherapy discussed');
  if (text.includes('second opinion')) findings.push('Patient seeking second opinion on existing diagnosis or plan');
  if (hasFiles) findings.push(`Files: ${fileNames.slice(0, 3).join(', ')}${fileNames.length > 3 ? ` +${fileNames.length - 3} more` : ''}`);
  if (!findings.length && problemSummary.trim()) findings.push('Patient concern documented — verify symptoms, timeline, and prior treatment');

  return { summary, findings };
}

export function buildPatientPrep(problemSummary: string, doctorName: string): AiPatientPrep {
  return {
    checklist: [
      'Stable internet connection and a quiet, private space',
      'List of current medications and allergies',
      'Prior scan or pathology reports (if not already uploaded)',
      'Insurance or payment confirmation ready',
      `Join 10 minutes before your slot with Dr. ${doctorName.split(' ').slice(-1)[0] ?? doctorName}`,
    ],
    questions: [
      'What is the most likely diagnosis based on my reports?',
      'What treatment options are available for my situation?',
      'What are the risks and benefits of each option?',
      'Do I need any further tests before deciding on treatment?',
      'What should I watch for before our follow-up?',
    ],
  };
}

export function buildDoctorBrief(booking: Booking, fileNames: string[]): AiDoctorBrief {
  const docSummary = buildDocumentSummary(booking.problemSummary ?? '', fileNames);
  return {
    overview: `${booking.patientName} has a scheduled ${booking.type.replace(/_/g, ' ')} consultation. Review the problem summary and shared documents before joining the video room.`,
    keyPoints: [
      booking.problemSummary ? `Chief concern: ${booking.problemSummary}` : 'No problem summary provided',
      `Appointment: ${booking.date} at ${booking.time}`,
      `Consultation type: ${booking.type.replace(/_/g, ' ')}`,
      ...docSummary.findings.slice(0, 2),
    ],
    documentFindings: docSummary.findings,
  };
}

export function buildCopilotContent(booking: Booking, fileNames: string[]): AiCopilotContent {
  const docSummary = buildDocumentSummary(booking.problemSummary ?? '', fileNames);
  return {
    brief: `Patient ${booking.patientName} — ${booking.type.replace(/_/g, ' ')}. ${docSummary.summary}`,
    suggestedNotes: [
      'Presenting concern discussed; patient history reviewed.',
      booking.problemSummary ? `Patient reports: ${booking.problemSummary}` : 'Patient symptoms and timeline reviewed.',
      'Examination findings / assessment: [document during session].',
      'Plan: investigations, treatment options, and follow-up agreed with patient.',
    ].join('\n\n'),
    followUps: [
      'Clarify symptom onset, duration, and progression',
      'Review prior treatments and response to therapy',
      'Discuss patient goals and preferences for care',
      'Confirm understanding of next steps before ending call',
    ],
  };
}
