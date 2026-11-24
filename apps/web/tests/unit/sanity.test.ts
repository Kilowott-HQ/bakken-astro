import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { SETTINGS_QUERY, SERVICE_BY_SLUG_QUERY, HOME_QUERY } from '../../src/lib/queries';
import { sanityFetch } from '../../src/lib/sanity';

let dir: string;

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fixtures-'));
  vi.stubEnv('USE_FIXTURES', '1');
  vi.stubEnv('FIXTURES_DIR', dir);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  fs.rmSync(dir, { recursive: true, force: true });
});

describe('sanityFetch fixture mode', () => {
  it('returns unkeyed fixture', async () => {
    fs.writeFileSync(path.join(dir, 'SETTINGS_QUERY.json'), JSON.stringify({ businessName: 'Test Co' }));
    const r: any = await sanityFetch(SETTINGS_QUERY);
    expect(r.businessName).toBe('Test Co');
  });
  it('returns keyed entry or null', async () => {
    fs.writeFileSync(path.join(dir, 'SERVICE_BY_SLUG_QUERY.json'), JSON.stringify({ lawn: { title: 'Lawn' } }));
    expect(await sanityFetch(SERVICE_BY_SLUG_QUERY, { slug: 'lawn' })).toEqual({ title: 'Lawn' });
    expect(await sanityFetch(SERVICE_BY_SLUG_QUERY, { slug: 'nope' })).toBeNull();
  });
  it('throws a clear error when the query is unregistered or fixture missing', async () => {
    await expect(sanityFetch('*[_type == "unknown"]')).rejects.toThrow(/fixture/i);
    await expect(sanityFetch(HOME_QUERY)).rejects.toThrow(/HOME_QUERY\.json/);
  });
  it('defaults to the repo fixtures dir when FIXTURES_DIR is unset', async () => {
    vi.stubEnv('FIXTURES_DIR', '');
    const r: any = await sanityFetch(SETTINGS_QUERY);
    expect(r).toHaveProperty('businessName');
  });
});
