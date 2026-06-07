export type MfaMethodId = 'authenticator' | 'email' | 'sms';

export interface MfaMethodOption {
  id: MfaMethodId;
  label: string;
  description: string;
  icon: string;
}

export interface MfaUserSettings {
  enabled: boolean;
  methods: Record<MfaMethodId, boolean>;
  enrolledAt: string | null;
}

export interface MfaPlatformPolicy {
  requireDoctors: boolean;
  requirePatients: boolean;
  requireAdmins: boolean;
}

export const DEFAULT_MFA_USER_SETTINGS: MfaUserSettings = {
  enabled: false,
  methods: { authenticator: false, email: true, sms: false },
  enrolledAt: null,
};

export const DEFAULT_MFA_PLATFORM_POLICY: MfaPlatformPolicy = {
  requireDoctors: true,
  requirePatients: false,
  requireAdmins: true,
};

export const MFA_METHOD_OPTIONS: MfaMethodOption[] = [
  {
    id: 'authenticator',
    label: 'Authenticator app',
    description: 'Google Authenticator, Authy, or similar TOTP apps',
    icon: 'scan-line',
  },
  {
    id: 'email',
    label: 'Email OTP',
    description: 'One-time codes sent to your registered email',
    icon: 'mail',
  },
  {
    id: 'sms',
    label: 'SMS OTP',
    description: 'One-time codes sent to your mobile number',
    icon: 'phone',
  },
];
