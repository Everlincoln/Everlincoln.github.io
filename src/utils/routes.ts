import { getCollection } from 'astro:content';
import type { Lang } from '../i18n/ui';
import { localePath } from '../i18n/ui';
import { getPosts, postSlug, postLang } from './posts';

/** 某语言下所有文章的静态路由，附带另一语言同名文章的链接 */
export async function postPaths(lang: Lang) {
	const other: Lang = lang === 'zh' ? 'en' : 'zh';
	const all = await getCollection('blog');
	const otherSlugs = new Set(all.filter((p) => postLang(p) === other && !p.data.draft).map(postSlug));
	const posts = await getPosts(lang);
	return posts.map((post) => {
		const slug = postSlug(post);
		return {
			params: { slug },
			props: { post, alternate: otherSlugs.has(slug) ? localePath(other, `/posts/${slug}/`) : undefined },
		};
	});
}
