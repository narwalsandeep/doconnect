export interface ApiMeta {
  page?: number;
  perPage?: number;
  total?: number;
  totalPages?: number;
}

export interface ApiEnvelope<T> {
  data: T;
  meta?: ApiMeta;
  message?: string;
}

export interface PaginatedResult<T> {
  items: T[];
  meta: ApiMeta;
}
