export const environment = {
  production: false,
  /** REST API base — update when backend is deployed */
  apiBaseUrl: '/api/v1',
  /** When true, all data flows through mock data sources (no HTTP required) */
  useMockData: true,
  /** Simulated network delay for mock sources (ms) — 0 for instant */
  mockApiDelayMs: 0,
  /** Expect API responses wrapped as { data: T } */
  apiUseEnvelope: true,
  apiTimeoutMs: 30_000,
};
