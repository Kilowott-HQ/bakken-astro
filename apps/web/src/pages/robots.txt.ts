import type { APIRoute } from 'astro';
import { robotsTxt } from '../lib/robots';
import { siteUrl } from '../lib/seo';

export const GET: APIRoute = () =>
  new Response(robotsTxt(siteUrl()), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
