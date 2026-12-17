import rss from '@astrojs/rss';
import { t, localePath, type Lang } from '../i18n/ui';
import { getPosts, postSlug } from './posts';

export async function buildRss(lang: Lang, site: URL | undefined) {
	const tr = t(lang);
	const posts = await getPosts(lang);
	return rss({
		title: tr('site.title'),
		description: tr('site.description'),
		site: site!,
		items: posts.map((p) => ({
			title: p.data.title,
			description: p.data.description,
			pubDate: p.data.pubDate,
			link: localePath(lang, `/posts/${postSlug(p)}/`),
		})),
	});
}
