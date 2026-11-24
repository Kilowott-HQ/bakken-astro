import { afterEach, describe, expect, it, vi } from 'vitest';
import { SETTINGS_QUERY, SERVICE_BY_SLUG_QUERY } from '../../src/lib/queries';
import { sanityFetch } from '../../src/lib/sanity';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('sanityFetch fixture mode', () => {
  it('returns unkeyed fixture', async () => {
    vi.stubEnv('USE_FIXTURES', '1');
    const r: any = await sanityFetch(SETTINGS_QUERY);
    expect(r.businessName).toBe('Bakken Landscape');
  });
  it('returns keyed entry or null', async () => {
    vi.stubEnv('USE_FIXTURES', '1');
    const fs = await import('node:fs');
    const path = await import('node:path');
    const file = path.resolve(__dirname, '../fixtures/SERVICE_BY_SLUG_QUERY.json');
    const existed = fs.existsSync(file);
    const prev = existed ? fs.readFileSync(file, 'utf8') : null;
    fs.writeFileSync(file, JSON.stringify({ lawn: { title: 'Lawn' } }));
    try {
      expect(await sanityFetch(SERVICE_BY_SLUG_QUERY, { slug: 'lawn' })).toEqual({ title: 'Lawn' });
      expect(await sanityFetch(SERVICE_BY_SLUG_QUERY, { slug: 'nope' })).toBeNull();
    } finally {
      if (prev !== null) fs.writeFileSync(file, prev);
      else fs.rmSync(file);
    }
  });
  it('throws a clear error when the fixture file is missing', async () => {
    vi.stubEnv('USE_FIXTURES', '1');
    await expect(sanityFetch('*[_type == "unknown"]')).rejects.toThrow(/fixture/i);
    const { HOME_QUERY } = await import('../../src/lib/queries');
    await expect(sanityFetch(HOME_QUERY)).rejects.toThrow(/HOME_QUERY\.json/);
  });
});
