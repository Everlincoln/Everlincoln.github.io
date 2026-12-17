import type { APIContext } from 'astro';
import { buildRss } from '../utils/rss';
export const GET = (ctx: APIContext) => buildRss('zh', ctx.site);
