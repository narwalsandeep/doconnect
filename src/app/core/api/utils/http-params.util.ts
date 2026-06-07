import { HttpParams } from '@angular/common/http';

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

export function buildHttpParams(params?: QueryParams): HttpParams | undefined {
  if (!params) {
    return undefined;
  }

  let httpParams = new HttpParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined || value === '') {
      continue;
    }
    httpParams = httpParams.set(key, String(value));
  }

  return httpParams.keys().length ? httpParams : undefined;
}
