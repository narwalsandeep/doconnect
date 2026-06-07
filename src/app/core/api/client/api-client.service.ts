import { HttpClient, HttpContext, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, throwError, timeout } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { API_CONFIG } from '../config/api.config';
import { ApiError, ApiErrorBody } from '../models/api-error.model';
import { JsonGuard, unwrapApiData, unwrapApiDataArray } from '../utils/json-guard.util';
import { buildHttpParams, QueryParams } from '../utils/http-params.util';

export interface ApiRequestOptions {
  params?: QueryParams;
  headers?: HttpHeaders | Record<string, string>;
  context?: HttpContext;
  /** Skip { data: T } envelope unwrapping for this call */
  rawBody?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ApiClientService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(API_CONFIG);

  get<T>(path: string, guard: JsonGuard<T>, options?: ApiRequestOptions): Observable<T> {
    return this.requestOne('GET', path, guard, options);
  }

  getList<T>(path: string, itemGuard: JsonGuard<T>, options?: ApiRequestOptions): Observable<T[]> {
    return this.requestList('GET', path, itemGuard, options);
  }

  post<T>(path: string, body: unknown, guard: JsonGuard<T>, options?: ApiRequestOptions): Observable<T> {
    return this.requestOne('POST', path, guard, options, body);
  }

  put<T>(path: string, body: unknown, guard: JsonGuard<T>, options?: ApiRequestOptions): Observable<T> {
    return this.requestOne('PUT', path, guard, options, body);
  }

  patch<T>(path: string, body: unknown, guard: JsonGuard<T>, options?: ApiRequestOptions): Observable<T> {
    return this.requestOne('PATCH', path, guard, options, body);
  }

  delete(path: string, options?: ApiRequestOptions): Observable<void> {
    const url = this.buildUrl(path);
    return this.http
      .delete<unknown>(url, {
        params: buildHttpParams(options?.params),
        headers: this.resolveHeaders(options?.headers),
        context: options?.context,
      })
      .pipe(
        timeout(this.config.timeoutMs),
        map(() => undefined),
        catchError((error) => throwError(() => this.toApiError(error)))
      );
  }

  private requestOne<T>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH',
    path: string,
    guard: JsonGuard<T>,
    options?: ApiRequestOptions,
    body?: unknown
  ): Observable<T> {
    const url = this.buildUrl(path);
    const useEnvelope = options?.rawBody ? false : this.config.useEnvelope;

    return this.http
      .request<unknown>(method, url, {
        body,
        params: buildHttpParams(options?.params),
        headers: this.resolveHeaders(options?.headers),
        context: options?.context,
      })
      .pipe(
        timeout(this.config.timeoutMs),
        map((response) => {
          if (options?.rawBody) {
            return response as T;
          }
          return unwrapApiData(response, useEnvelope, guard, path);
        }),
        catchError((error) => throwError(() => this.toApiError(error)))
      );
  }

  private requestList<T>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH',
    path: string,
    itemGuard: JsonGuard<T>,
    options?: ApiRequestOptions,
    body?: unknown
  ): Observable<T[]> {
    const url = this.buildUrl(path);
    const useEnvelope = options?.rawBody ? false : this.config.useEnvelope;

    return this.http
      .request<unknown>(method, url, {
        body,
        params: buildHttpParams(options?.params),
        headers: this.resolveHeaders(options?.headers),
        context: options?.context,
      })
      .pipe(
        timeout(this.config.timeoutMs),
        map((response) => unwrapApiDataArray(response, useEnvelope, itemGuard, path)),
        catchError((error) => throwError(() => this.toApiError(error)))
      );
  }

  buildUrl(path: string): string {
    const base = this.config.baseUrl.replace(/\/$/, '');
    const normalized = path.startsWith('/') ? path : `/${path}`;
    return `${base}${normalized}`;
  }

  private resolveHeaders(headers?: HttpHeaders | Record<string, string>): HttpHeaders | undefined {
    if (!headers) {
      return undefined;
    }
    if (headers instanceof HttpHeaders) {
      return headers;
    }
    return new HttpHeaders(headers);
  }

  private toApiError(error: unknown): ApiError {
    if (error instanceof ApiError) {
      return error;
    }

    if (isRecord(error) && 'status' in error) {
      const status = typeof error['status'] === 'number' ? error['status'] : 0;
      const body = isRecord(error['error']) ? (error['error'] as ApiErrorBody) : undefined;
      const message = body?.message ?? this.statusMessage(status);
      return new ApiError(message, status, {
        code: body?.code,
        fieldErrors: body?.errors,
        raw: error,
      });
    }

    return new ApiError('Network request failed', 0, { raw: error });
  }

  private statusMessage(status: number): string {
    if (status === 0) return 'Unable to reach the server';
    if (status === 401) return 'Session expired — please sign in again';
    if (status === 403) return 'You do not have permission for this action';
    if (status === 404) return 'Resource not found';
    if (status >= 500) return 'Server error — please try again later';
    return `Request failed (${status})`;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
