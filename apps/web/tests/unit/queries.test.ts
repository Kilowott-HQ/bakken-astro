import { describe, expect, it } from 'vitest';
import * as queries from '../../src/lib/queries';

const exported = Object.entries(queries).filter(([k]) => k.endsWith('_QUERY'));

describe('queries', () => {
  it('registers every exported query under its own name', () => {
    for (const [name, value] of exported) {
      expect(queries.QUERY_NAMES.get(value as string)).toBe(name);
    }
  });
  it('QUERY_NAMES size equals the number of exported queries', () => {
    expect(queries.QUERY_NAMES.size).toBe(exported.length);
    expect(exported.length).toBe(10);
  });
});
