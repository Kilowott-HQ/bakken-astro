import type { APIRoute } from 'astro';
import { toHubSpotPayload, type QuoteInput } from '../../lib/hubspot';

/** Only on-demand route in the site; everything else is prerendered. */
export const prerender = false;

const TURNSTILE_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TURNSTILE_TIMEOUT_MS = 6000;
const HUBSPOT_TIMEOUT_MS = 8000;

const env = (key: string): string | undefined =>
  (import.meta.env?.[key] as string | undefined) ?? process.env[key];

type Fields = Record<string, string>;

const json = (body: object, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const redirect = (q: 'sent' | 'error') =>
  new Response(null, { status: 303, headers: { location: `/contact-us/?${q}=1` } });

async function readFields(request: Request): Promise<{ fields: Fields; isForm: boolean }> {
  const type = request.headers.get('content-type') ?? '';
  const out: Fields = {};
  if (type.includes('application/json')) {
    const data = await request.json().catch(() => ({}));
    if (data && typeof data === 'object') {
      for (const [k, v] of Object.entries(data)) if (typeof v === 'string') out[k] = v;
    }
    return { fields: out, isForm: false };
  }
  const form = await request.formData().catch(() => null);
  form?.forEach((v, k) => {
    if (typeof v === 'string') out[k] = v;
  });
  return { fields: out, isForm: true };
}

export function validate(f: Fields): string[] {
  const bad: string[] = [];
  const name = (f.fullName ?? '').trim();
  if (!name || name.length > 120) bad.push('fullName');
  const digits = (f.phone ?? '').replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15 || (f.phone ?? '').length > 40) bad.push('phone');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email ?? '') || f.email.length > 254) bad.push('email');
  if ((f.service ?? '').length > 100) bad.push('service');
  if ((f.message ?? '').length > 5000) bad.push('message');
  return bad;
}

/** 'fail' = bad/missing token (403); 'error' = timeout or network failure (502). */
async function verifyTurnstile(token: string | undefined, ip: string | null): Promise<'ok' | 'fail' | 'error'> {
  const secret = env('TURNSTILE_SECRET_KEY');
  // Staging/UAT may run without Turnstile (honeypot still applies). Once a secret is
  // configured, verification is mandatory and fails closed. Launch checklist: set the keys.
  if (!secret) return 'ok';
  if (!token) return 'fail';
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TURNSTILE_TIMEOUT_MS);
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip) body.set('remoteip', ip);
    const res = await fetch(TURNSTILE_URL, { method: 'POST', body, signal: ctl.signal });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true ? 'ok' : 'fail';
  } catch (e) {
    console.error('quote: turnstile error', (e as Error).name);
    return 'error';
  } finally {
    clearTimeout(timer);
  }
}

function hutkFrom(request: Request): string | undefined {
  const m = /(?:^|;\s*)hubspotutk=([^;]+)/.exec(request.headers.get('cookie') ?? '');
  return m ? decodeURIComponent(m[1]) : undefined;
}

async function submitToHubSpot(request: Request, f: Fields, ip: string | null): Promise<boolean> {
  // Env wins; the siteSettings values (hubspotPortalId/hubspotFormGuid) are display/override
  // data for the CMS and are intentionally not read by this server route.
  const portal = env('HUBSPOT_PORTAL_ID');
  const guid = env('HUBSPOT_FORM_GUID');
  if (!portal || !guid) return false;
  const payload = toHubSpotPayload(f as unknown as QuoteInput, {
    pageUri: f.pageUri || request.headers.get('referer') || '',
    pageName: f.pageName || '',
    hutk: hutkFrom(request),
    // The visitor's IP lets HubSpot's spam filter tell real people from server-side bots.
    ipAddress: ip ?? undefined,
  });
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), HUBSPOT_TIMEOUT_MS);
  try {
    const res = await fetch(
      `https://api.hsforms.com/submissions/v3/integration/submit/${encodeURIComponent(portal)}/${encodeURIComponent(guid)}`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
        signal: ctl.signal,
      },
    );
    if (!res.ok) console.error('quote: hubspot status', res.status);
    return res.ok;
  } catch (e) {
    console.error('quote: hubspot error', (e as Error).name);
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const { fields, isForm } = await readFields(request);
  const fail = (error: 'validation' | 'captcha' | 'upstream', status: number, extra: object = {}) =>
    isForm ? redirect('error') : json({ ok: false, error, ...extra }, status);

  if (fields.website) return isForm ? redirect('sent') : json({ ok: true }, 200); // honeypot: drop silently

  const bad = validate(fields);
  if (bad.length) return fail('validation', 400, { fields: bad });

  let ip: string | null = null;
  try {
    ip = clientAddress ?? null;
  } catch {
    /* not available outside the adapter */
  }
  const captcha = await verifyTurnstile(fields['cf-turnstile-response'], ip);
  if (captcha === 'fail') return fail('captcha', 403);
  if (captcha === 'error') return fail('upstream', 502);
  if (!(await submitToHubSpot(request, fields, ip))) return fail('upstream', 502);
  return isForm ? redirect('sent') : json({ ok: true }, 200);
};
