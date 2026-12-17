import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n/ui';

export type Post = CollectionEntry<'blog'>;

/** id 形如 "zh/hello-world" */
export const postLang = (p: Post) => p.id.split('/')[0] as Lang;
export const postSlug = (p: Post) => p.id.split('/').slice(1).join('/');

export async function getPosts(lang: Lang) {
	const posts = await getCollection(
		'blog',
		(p) => postLang(p) === lang && (import.meta.env.DEV || !p.data.draft),
	);
	return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}
