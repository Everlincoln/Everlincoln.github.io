export const languages = { zh: '中文', en: 'English' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'zh';

export const ui = {
	zh: {
		'site.title': 'Everlincoln',
		'site.description': '记录技术、工作与生活。',
		'nav.posts': '文章',
		'nav.about': '关于',
		'home.intro': '你好，欢迎来到我的博客。这里记录技术、工作与生活。',
		'home.recent': '文章',
		'home.empty': '还没有文章，敬请期待。',
		'post.updated': '更新于',
		'post.back': '← 返回文章列表',
		'post.otherLang': 'Read in English',
		'about.title': '关于',
		'theme.toggle': '切换深色模式',
	},
	en: {
		'site.title': 'Everlincoln',
		'site.description': 'Notes on tech, work and life.',
		'nav.posts': 'Posts',
		'nav.about': 'About',
		'home.intro': 'Hi, welcome to my blog. Notes on tech, work and life.',
		'home.recent': 'Posts',
		'home.empty': 'No posts yet. Stay tuned.',
		'post.updated': 'Updated',
		'post.back': '← All posts',
		'post.otherLang': '阅读中文版',
		'about.title': 'About',
		'theme.toggle': 'Toggle dark mode',
	},
} as const;

export function t(lang: Lang) {
	return (key: keyof (typeof ui)['zh']) => ui[lang][key] ?? ui[defaultLang][key];
}

/** 给路径加语言前缀：中文无前缀，英文为 /en */
export function localePath(lang: Lang, path = '/') {
	const p = path.startsWith('/') ? path : `/${path}`;
	return lang === defaultLang ? p : `/${lang}${p === '/' ? '/' : p}`;
}

export function formatDate(date: Date, lang: Lang) {
	return date.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US', {
		year: 'numeric',
		month: lang === 'zh' ? 'long' : 'short',
		day: 'numeric',
		timeZone: 'Asia/Shanghai',
	});
}
