import { ApiEnvelope, PaginatedResult } from '../models/api-response.model';
import { ApiError } from '../models/api-error.model';

export type JsonGuard<T> = (value: unknown) => value is T;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isString(value: unknown): value is string {
  return typeof value === 'string';
}

export function isNumber(value: unknown): value is number {
  return typeof value === 'number' && !Number.isNaN(value);
}

export function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

export function safeJsonParse<T>(raw: string, guard?: JsonGuard<T>): T | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (guard && !guard(parsed)) {
      return null;
    }
    return parsed as T;
  } catch {
    return null;
  }
}

export function isApiEnvelope<T>(value: unknown, dataGuard?: JsonGuard<T>): value is ApiEnvelope<T> {
  if (!isRecord(value) || !('data' in value)) {
    return false;
  }
  if (dataGuard) {
    return dataGuard(value['data']);
  }
  return true;
}

export function parseArray<T>(value: unknown, itemGuard: JsonGuard<T>, label = 'response'): T[] {
  if (!Array.isArray(value)) {
    throw new ApiError(`Invalid ${label}: expected an array`, 500);
  }
  const items: T[] = [];
  for (const item of value) {
    if (!itemGuard(item)) {
      throw new ApiError(`Invalid ${label}: malformed item`, 500);
    }
    items.push(item);
  }
  return items;
}

export function parseObject<T>(value: unknown, guard: JsonGuard<T>, label = 'response'): T {
  if (!guard(value)) {
    throw new ApiError(`Invalid ${label}: unexpected shape`, 500);
  }
  return value;
}

export function parseOptionalObject<T>(
  value: unknown,
  guard: JsonGuard<T>,
  label = 'response'
): T | null {
  if (value === null || value === undefined) {
    return null;
  }
  return parseObject(value, guard, label);
}

export function unwrapApiData<T>(body: unknown, useEnvelope: boolean, guard: JsonGuard<T>, label = 'response'): T {
  if (useEnvelope) {
    if (!isApiEnvelope(body)) {
      throw new ApiError(`Invalid ${label}: expected API envelope`, 500);
    }
    return parseObject(body.data, guard, label);
  }
  return parseObject(body, guard, label);
}

export function unwrapApiDataArray<T>(
  body: unknown,
  useEnvelope: boolean,
  itemGuard: JsonGuard<T>,
  label = 'response'
): T[] {
  if (useEnvelope) {
    if (!isApiEnvelope(body)) {
      throw new ApiError(`Invalid ${label}: expected API envelope`, 500);
    }
    return parseArray(body.data, itemGuard, label);
  }
  return parseArray(body, itemGuard, label);
}

export function unwrapPaginated<T>(
  body: unknown,
  useEnvelope: boolean,
  itemGuard: JsonGuard<T>
): PaginatedResult<T> {
  const payload = useEnvelope && isApiEnvelope(body) ? body.data : body;
  if (!isRecord(payload) || !Array.isArray(payload['items'])) {
    throw new ApiError('Invalid paginated response', 500);
  }
  return {
    items: parseArray(payload['items'], itemGuard, 'paginated items'),
    meta: isRecord(payload['meta'])
      ? {
          page: isNumber(payload['meta']['page']) ? payload['meta']['page'] : undefined,
          perPage: isNumber(payload['meta']['perPage']) ? payload['meta']['perPage'] : undefined,
          total: isNumber(payload['meta']['total']) ? payload['meta']['total'] : undefined,
          totalPages: isNumber(payload['meta']['totalPages']) ? payload['meta']['totalPages'] : undefined,
        }
      : {},
  };
}
