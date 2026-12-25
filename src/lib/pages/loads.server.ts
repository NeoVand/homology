// What the reference pages and the JSON endpoints need, computed when the site
// is built, for either edition of the book (see $lib/i18n).
import { citedKeys } from '$lib/content/bib';
import { problems, problemLabel } from '$lib/content/conjectures';
import { glossaryFor } from '$lib/content/glossary';
import type { GlossaryPopEntry } from '$lib/content/glossary-client';
import { letters } from '$lib/content/letters';
import { notation } from '$lib/content/notation';
import { chapterById, chapters } from '$lib/content/toc';
import { faDigits, setServerLang, type Lang } from '$lib/i18n';
import { renderMathInText, tex } from '$lib/katex/render';
import { indexKey } from '$lib/util/text';

const pages = import.meta.glob<string>(['/src/routes/\\(book\\)/*/*/+page.svelte', '/src/routes/fa/\\(book\\)/*/*/+page.svelte'], {
	query: '?raw',
	import: 'default',
	eager: true
});

/** The source of a chapter page. A chapter still waiting for its translation answers with the English one. */
export function chapterSource(id: string, lang: Lang): string {
	const en = pages[`/src/routes/(book)/${id}/+page.svelte`] ?? '';
	const fa = pages[`/src/routes/fa/(book)/${id}/+page.svelte`] ?? '';
	return lang === 'fa' && fa && !fa.includes('AwaitingTranslation') ? fa : en;
}

/**
 * Each chapter's reference list: the works its <Cite> tags name, read from the
 * chapter's source, so the list is complete and in order of first citation
 * without anything having to run in the browser.
 */
export function chapterCitations(id: string, lang: Lang) {
	return { cited: citedKeys(chapterSource(id, lang)) };
}

export function glossaryPage(lang: Lang) {
	setServerLang(lang);
	const list = glossaryFor(lang);
	const keys = new Set(list.map((g) => g.key));
	const entries = list
		.map((e) => {
			const ch = chapterById.get(e.chapter);
			return {
				key: e.key,
				term: e.term,
				/** the English term, shown beside the Persian one */
				en: e.en ?? null,
				html: renderMathInText(e.def),
				/** what the search box looks through */
				text: plain(e.def),
				chapter: e.chapter,
				num: ch?.num ?? '',
				title: ch?.title ?? '',
				anchor: e.anchor ?? null,
				see: (e.see ?? []).filter((k) => keys.has(k))
			};
		})
		.sort((a, b) => indexKey(a.term, lang === 'fa').localeCompare(indexKey(b.term, lang === 'fa'), lang) || a.term.localeCompare(b.term, lang));
	return { entries };
}

export function notationPage(lang: Lang) {
	setServerLang(lang);
	return {
		letters: letters.map((g) => ({
			title: g.title,
			letters: g.letters.map((l) => ({
				html: tex(l.tex),
				head: l.word.slice(0, l.keep),
				tail: l.word.slice(l.keep),
				lang: l.lang === 'name' ? 'en' : l.lang,
				means: renderMathInText(l.means),
				chapter: l.chapter,
				num: chapterById.get(l.chapter)?.num ?? ''
			}))
		})),
		groups: notation.map((g) => ({
			title: g.title,
			rows: g.rows.map((r) => {
				const ch = chapterById.get(r.chapter);
				return { html: tex(r.tex), read: renderMathInText(r.read), meaning: renderMathInText(r.meaning), chapter: r.chapter, num: ch?.num ?? '', title: ch?.title ?? '' };
			})
		}))
	};
}

/** For the bibliography: which chapters cite each work. */
export function sourcesPage() {
	const citedIn: Record<string, string[]> = {};
	for (const ch of chapters) {
		for (const key of citedKeys(chapterSource(ch.id, 'en'))) (citedIn[key] ??= []).push(ch.id);
	}
	return { citedIn };
}

/** Pre-rendered at build time so that glossary popovers never need KaTeX in the browser. */
export function glossaryJson(lang: Lang): Record<string, GlossaryPopEntry> {
	setServerLang(lang);
	const data: Record<string, GlossaryPopEntry> = {};
	for (const e of glossaryFor(lang)) {
		const ch = chapterById.get(e.chapter);
		data[e.key] = {
			term: e.term,
			en: e.en,
			html: renderMathInText(e.def),
			chapter: e.chapter,
			num: ch?.num ?? '',
			title: ch?.title ?? '',
			anchor: e.anchor
		};
	}
	return data;
}

function plain(s: string): string {
	return s
		.replace(/<[^>]+>/g, '')
		.replace(/\\[()[\]]/g, '')
		.replace(/\\[a-zA-Z]+/g, ' ')
		.replace(/[{}_^]/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

export interface SearchItem {
	type: 'chapter' | 'section' | 'term' | 'symbol' | 'problem';
	title: string;
	/** pre-rendered HTML for the title (may contain KaTeX) */
	html?: string;
	/** pre-rendered HTML for the line under the title, where it is not the text itself */
	snip?: string;
	text: string;
	path: string;
	hash?: string;
	where: string;
}

export function searchJson(lang: Lang): SearchItem[] {
	setServerLang(lang);
	const fa = lang === 'fa';
	const n = (s: string) => (fa ? faDigits(s) : s);
	const items: SearchItem[] = [];

	for (const c of chapters) {
		items.push({
			type: 'chapter',
			title: c.title,
			text: `${c.subtitle} — ${c.blurb}`,
			path: `/${c.id}/`,
			where: fa ? `فصل ${n(c.num)}` : `Chapter ${c.num}`
		});
		for (const m of chapterSource(c.id, lang).matchAll(/<h2 id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)) {
			const raw = m[2].trim();
			if (['exercises', 'summary', 'further-reading'].includes(m[1])) continue;
			items.push({
				type: 'section',
				title: plain(raw),
				html: renderMathInText(raw.replace(/<[^>]+>/g, '')),
				text: '',
				path: `/${c.id}/`,
				hash: m[1],
				where: `§${n(c.num)} ${c.title}`
			});
		}
	}
	const word = fa ? 'واژه‌نامه' : 'Glossary';
	for (const g of glossaryFor(lang)) {
		const ch = chapterById.get(g.chapter);
		items.push({
			type: 'term',
			title: g.en ? `${g.term} (${g.en})` : g.term,
			text: plain(g.def),
			html: renderMathInText(g.def),
			path: '/glossary/',
			hash: g.key,
			where: ch ? `${word} · §${n(ch.num)}` : word
		});
	}
	for (const grp of notation) {
		for (const r of grp.rows) {
			items.push({
				type: 'symbol',
				title: plain(r.read),
				text: `${plain(r.meaning)} ${r.tex}`,
				html: tex(r.tex),
				snip: `${renderMathInText(r.read)} · ${renderMathInText(r.meaning)}`,
				path: '/notation/',
				where: `${fa ? 'نمادها' : 'Notation'} · ${grp.title}`
			});
		}
	}
	for (const p of problems) {
		const ch = chapterById.get(p.chapter);
		items.push({
			type: 'problem',
			title: p.name,
			text: plain(p.statement),
			html: renderMathInText(p.statement),
			path: `/${p.chapter}/`,
			hash: `cj-${p.key}`,
			where: ch ? `${problemLabel(p)} · §${n(ch.num)}` : problemLabel(p)
		});
	}
	return items;
}
