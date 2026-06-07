/** Fictional sample values for OSS demos — not real contact or financial details. */
export const SAMPLE_CONTACT = {
  email: 'hello@example.com',
  supportEmail: 'support@example.com',
  partnershipsEmail: 'partners@example.com',
  phone: '+1 (555) 010-1000',
  phoneHours: 'Mon–Fri, 9am–6pm GMT',
  address: '123 Sample Street, Demo City, UK',
  addressShort: 'Demo City, United Kingdom',
} as const;

export const SAMPLE_BANK = {
  accountHolder: 'Dr Sample Doctor',
  bankName: 'Sample National Bank',
  sortCode: '00-00-00',
  accountNumber: '****0000',
  iban: 'GB00 SAMP 0000 0000 0000 01',
  swift: 'SAMPGB2L',
} as const;

export const SAMPLE_CLINIC_ADDRESS = {
  line: '123 Sample Medical Centre, Demo Street',
  postcode: 'DM1 1AA',
} as const;

export const SAMPLE_PHONE = {
  uk: '+44 7700 900000',
  us: '+1 (555) 010-2000',
  india: '+91 55555 01000',
  australia: '+61 555 010 200',
} as const;
