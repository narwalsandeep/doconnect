export interface ApiFieldErrors {
  [field: string]: string[];
}

export interface ApiErrorBody {
  message?: string;
  code?: string;
  errors?: ApiFieldErrors;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly fieldErrors?: ApiFieldErrors;
  readonly raw?: unknown;

  constructor(message: string, status: number, options?: { code?: string; fieldErrors?: ApiFieldErrors; raw?: unknown }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = options?.code;
    this.fieldErrors = options?.fieldErrors;
    this.raw = options?.raw;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isValidation(): boolean {
    return this.status === 422 || this.status === 400;
  }
}
