import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST, prerender } from '../../src/pages/api/quote';

const valid = {
  fullName: 'Sam Lee',
  phone: '(555) 010-0142',
  email: 'sam@example.com',
  service: 'Not sure yet',
  message: 'Hello',
  website: '',
  'cf-turnstile-response': 'tok',
  pageUri: 'https://x.test/',
  pageName: 'Home',
};

const jsonReq = (body: object) =>
  new Request('http://x.test/api/quote', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
const formReq = (body: Record<string, string>) =>
  new Request('http://x.test/api/quote', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(body).toString(),
  });
const call = (request: Request) => POST({ request } as never) as Promise<Response>;

let fetchMock: ReturnType<typeof vi.fn>;
const ok = (body: unknown = {}, status = 200) => new Response(JSON.stringify(body), { status });
const hubspotCalls = () => fetchMock.mock.calls.filter((c) => String(c[0]).includes('hsforms'));

beforeEach(() => {
  vi.stubEnv('TURNSTILE_SECRET_KEY', '1x0000000000000000000000000000000AA');
  vi.stubEnv('HUBSPOT_PORTAL_ID', '123');
  vi.stubEnv('HUBSPOT_FORM_GUID', 'guid-1');
  fetchMock = vi.fn(async (url: string) =>
    String(url).includes('turnstile') ? ok({ success: true }) : ok({ inlineMessage: 'ok' }),
  );
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('/api/quote', () => {
  it('is on-demand', () => expect(prerender).toBe(false));

  it('skips Turnstile when no secret is configured (staging) and still submits', async () => {
    vi.stubEnv('TURNSTILE_SECRET_KEY', '');
    const { 'cf-turnstile-response': _t, ...noToken } = valid as Record<string, string>;
    const res = await call(jsonReq(noToken));
    expect(res.status).toBe(200);
    expect(fetchMock.mock.calls.some((c) => String(c[0]).includes('turnstile'))).toBe(false);
    expect(hubspotCalls()).toHaveLength(1);
  });

  it('requires a token once a secret is configured', async () => {
    const { 'cf-turnstile-response': _t, ...noToken } = valid as Record<string, string>;
    const res = await call(jsonReq(noToken));
    expect(res.status).toBe(403);
    expect(hubspotCalls()).toHaveLength(0);
  });

  it('200 on success and posts to the HubSpot submit URL', async () => {
    const res = await call(jsonReq(valid));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(String(hubspotCalls()[0][0])).toBe(
      'https://api.hsforms.com/submissions/v3/integration/submit/123/guid-1',
    );
  });

  it('403 when Turnstile fails, HubSpot not called', async () => {
    fetchMock.mockImplementation(async () => ok({ success: false }));
    const res = await call(jsonReq(valid));
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ ok: false, error: 'captcha' });
    expect(hubspotCalls()).toHaveLength(0);
  });

  it('502 when HubSpot returns 500', async () => {
    fetchMock.mockImplementation(async (url: string) =>
      String(url).includes('turnstile') ? ok({ success: true }) : ok({}, 500),
    );
    const res = await call(jsonReq(valid));
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ ok: false, error: 'upstream' });
  });

  it('502 when HubSpot times out (8s abort)', async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation(
      (url: string, init?: RequestInit) =>
        new Promise((resolve, reject) => {
          if (String(url).includes('turnstile')) return resolve(ok({ success: true }));
          init?.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
        }),
    );
    const p = call(jsonReq(valid));
    await vi.advanceTimersByTimeAsync(8100);
    const res = await p;
    expect(res.status).toBe(502);
  });

  it('502 when Turnstile siteverify times out (6s abort), HubSpot not called', async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation(
      (_url: string, init?: RequestInit) =>
        new Promise((_res, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
        }),
    );
    const p = call(jsonReq(valid));
    await vi.advanceTimersByTimeAsync(6100);
    const res = await p;
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ ok: false, error: 'upstream' });
    expect(hubspotCalls()).toHaveLength(0);
  });

  it('honeypot: 200, nothing sent anywhere', async () => {
    const res = await call(jsonReq({ ...valid, website: 'spam.example' }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('400 with fields for an invalid email', async () => {
    const res = await call(jsonReq({ ...valid, email: 'nope' }));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe('validation');
    expect(body.fields).toContain('email');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('form-encoded success: 303 to /contact-us/?sent=1', async () => {
    const res = await call(formReq(valid));
    expect(res.status).toBe(303);
    expect(res.headers.get('location')).toBe('/contact-us/?sent=1');
  });

  it('form-encoded failure: 303 to /contact-us/?error=1', async () => {
    const res = await call(formReq({ ...valid, email: 'nope' }));
    expect(res.status).toBe(303);
    expect(res.headers.get('location')).toBe('/contact-us/?error=1');
  });
});
