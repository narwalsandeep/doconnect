import { InjectionToken } from '@angular/core';
import { environment } from '../../../../environments/environment';

export interface ApiConfig {
  baseUrl: string;
  timeoutMs: number;
  useEnvelope: boolean;
}

export const API_CONFIG = new InjectionToken<ApiConfig>('API_CONFIG');

export function buildApiConfig(): ApiConfig {
  return {
    baseUrl: environment.apiBaseUrl,
    timeoutMs: environment.apiTimeoutMs,
    useEnvelope: environment.apiUseEnvelope,
  };
}
