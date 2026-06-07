import { ApiError } from '../models/api-error.model';
import {
  isApiEnvelope,
  isBoolean,
  isNumber,
  isRecord,
  isString,
  parseArray,
  parseObject,
  safeJsonParse,
  unwrapApiData,
  unwrapApiDataArray,
  unwrapPaginated,
} from './json-guard.util';

const isWidget = (value: unknown): value is { id: string } =>
  isRecord(value) && isString(value['id']);

describe('json-guard utilities', () => {
  describe('type guards', () => {
    it('validates primitives', () => {
      expect(isString('x')).toBe(true);
      expect(isString(1)).toBe(false);
      expect(isNumber(3)).toBe(true);
      expect(isNumber(NaN)).toBe(false);
      expect(isBoolean(true)).toBe(true);
      expect(isRecord({ a: 1 })).toBe(true);
      expect(isRecord([])).toBe(false);
    });
  });

  describe('safeJsonParse', () => {
    it('parses valid JSON with guard', () => {
      expect(safeJsonParse('{"id":"1"}', isWidget)).toEqual({ id: '1' });
    });

    it('returns null for invalid JSON or shape', () => {
      expect(safeJsonParse('{bad')).toBeNull();
      expect(safeJsonParse('{"n":1}', isWidget)).toBeNull();
    });
  });

  describe('parseObject / parseArray', () => {
    it('parses valid object', () => {
      expect(parseObject({ id: 'a' }, isWidget)).toEqual({ id: 'a' });
    });

    it('throws ApiError for invalid object', () => {
      expect(() => parseObject({ n: 1 }, isWidget, 'doctor')).toThrowError(ApiError);
    });

    it('parses valid array', () => {
      expect(parseArray([{ id: '1' }, { id: '2' }], isWidget)).toEqual([{ id: '1' }, { id: '2' }]);
    });

    it('throws ApiError for invalid array item', () => {
      expect(() => parseArray([{ id: '1' }, { bad: true }], isWidget)).toThrowError(ApiError);
    });
  });

  describe('unwrapApiData', () => {
    it('unwraps envelope responses', () => {
      const result = unwrapApiData({ data: { id: '1' } }, true, isWidget, 'doctor');
      expect(result).toEqual({ id: '1' });
    });

    it('unwraps raw responses', () => {
      const result = unwrapApiData({ id: '1' }, false, isWidget, 'doctor');
      expect(result).toEqual({ id: '1' });
    });

    it('throws when envelope is expected but missing', () => {
      expect(() => unwrapApiData({ id: '1' }, true, isWidget)).toThrowError(ApiError);
    });
  });

  describe('unwrapApiDataArray', () => {
    it('unwraps list envelope', () => {
      const result = unwrapApiDataArray({ data: [{ id: '1' }] }, true, isWidget);
      expect(result).toEqual([{ id: '1' }]);
    });
  });

  describe('isApiEnvelope', () => {
    it('detects envelope with optional data guard', () => {
      expect(isApiEnvelope({ data: { id: '1' } }, isWidget)).toBe(true);
      expect(isApiEnvelope({ data: { bad: true } }, isWidget)).toBe(false);
      expect(isApiEnvelope({ items: [] })).toBe(false);
    });
  });

  describe('unwrapPaginated', () => {
    it('parses paginated payload', () => {
      const result = unwrapPaginated(
        {
          data: {
            items: [{ id: '1' }],
            meta: { page: 1, perPage: 10, total: 1, totalPages: 1 },
          },
        },
        true,
        isWidget
      );
      expect(result.items).toEqual([{ id: '1' }]);
      expect(result.meta.page).toBe(1);
    });
  });
});
