import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('homepage dev placeholders', () => {
  const src = readFileSync(new URL('../../src/pages/index.astro', import.meta.url), 'utf8');
  it('never statically imports dev placeholders', () => {
    expect(src).not.toMatch(/^import .*dev\/placeholders/m);
  });
  it('loads placeholders only when USE_FIXTURES=1', () => {
    expect(src).toMatch(/useFixtures\s*\?\s*\(await import\(/);
  });
});
