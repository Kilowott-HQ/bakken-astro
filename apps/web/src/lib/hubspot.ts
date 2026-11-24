export interface QuoteInput {
  fullName: string;
  phone: string;
  email: string;
  service?: string;
  message?: string;
}

export interface HubSpotContext {
  pageUri: string;
  pageName: string;
  hutk?: string;
  ipAddress?: string;
}

export interface HubSpotPayload {
  fields: { objectTypeId: string; name: string; value: string }[];
  context: { pageUri: string; pageName: string; hutk?: string; ipAddress?: string };
}

const env = (key: string): string | undefined =>
  (import.meta.env?.[key] as string | undefined) ?? process.env[key];

/** HubSpot contact property names; override per portal with HUBSPOT_PROP_* env vars. */
const prop = (key: string, fallback: string) => env(`HUBSPOT_PROP_${key}`) || fallback;

export function toHubSpotPayload(input: QuoteInput, ctx: HubSpotContext): HubSpotPayload {
  const name = input.fullName.trim();
  const i = name.indexOf(' ');
  const first = i === -1 ? name : name.slice(0, i);
  const last = i === -1 ? '' : name.slice(i + 1).trim();
  const f = (n: string, value: string) => ({ objectTypeId: '0-1', name: n, value });
  return {
    fields: [
      f(prop('FIRSTNAME', 'firstname'), first),
      f(prop('LASTNAME', 'lastname'), last),
      f(prop('PHONE', 'phone'), input.phone),
      f(prop('EMAIL', 'email'), input.email),
      f(prop('SERVICE', 'service_of_interest'), input.service ?? ''),
      f(prop('MESSAGE', 'message'), input.message ?? ''),
    ],
    context: {
      pageUri: ctx.pageUri,
      pageName: ctx.pageName,
      ...(ctx.hutk ? { hutk: ctx.hutk } : {}),
      ...(ctx.ipAddress ? { ipAddress: ctx.ipAddress } : {}),
    },
  };
}
