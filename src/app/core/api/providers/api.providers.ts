import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { API_CONFIG, buildApiConfig } from '../config/api.config';
import { apiAuthInterceptor } from '../interceptors/api-auth.interceptor';
import { apiErrorInterceptor } from '../interceptors/api-error.interceptor';

export function provideApiCore(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideHttpClient(withInterceptors([apiAuthInterceptor, apiErrorInterceptor])),
    { provide: API_CONFIG, useFactory: buildApiConfig },
  ]);
}
