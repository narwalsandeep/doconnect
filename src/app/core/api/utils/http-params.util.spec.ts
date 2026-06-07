import { buildHttpParams } from './http-params.util';

describe('buildHttpParams', () => {
  it('returns undefined when params are empty', () => {
    expect(buildHttpParams()).toBeUndefined();
    expect(buildHttpParams({})).toBeUndefined();
  });

  it('skips null, undefined, and empty values', () => {
    const params = buildHttpParams({ a: '1', b: null, c: undefined, d: '' });
    expect(params?.get('a')).toBe('1');
    expect(params?.get('b')).toBeNull();
    expect(params?.keys().length).toBe(1);
  });

  it('stringifies numbers and booleans', () => {
    const params = buildHttpParams({ page: 2, active: true });
    expect(params?.get('page')).toBe('2');
    expect(params?.get('active')).toBe('true');
  });
});
