/**
 * Production build for containerised deployments.
 * Keeps mock data enabled so the UI demo works without a bundled API server.
 */
export const environment = {
  production: true,
  apiBaseUrl: '/api/v1',
  useMockData: true,
  mockApiDelayMs: 0,
  apiUseEnvelope: true,
  apiTimeoutMs: 30_000,
};
