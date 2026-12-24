// The glossary is assembled from one file per chapter, e.g.
//   src/lib/content/glossary/homology--chains.ts  (chapter id with "/" → "--")
// each exporting `entries: GlossaryEntry[]`. This keeps parallel authors from
// ever editing the same file.
//
// The Persian text of each file is in ./fa/ under the same file name, keyed by
// the entry's key; glossaryFor('fa') lays it over the English entries.
import type { GlossaryEntry, GlossaryText } from './types';
import { chapterById } from '../toc';
import type { Lang } from '$lib/i18n';

export type { GlossaryEntry, GlossaryText };

const modules = import.meta.glob<{ entries: GlossaryEntry[] }>('./*--*.ts', { eager: true });

const all: GlossaryEntry[] = [];
for (const path of Object.keys(modules).sort((a, b) => {
	// order by chapter order in the book
	const ia = chapterById.get(a.slice(2, -3).replace('--', '/'))?.index ?? 999;
	const ib = chapterById.get(b.slice(2, -3).replace('--', '/'))?.index ?? 999;
	return ia - ib;
})) {
	all.push(...(modules[path].entries ?? []));
}

// If two chapters define the same key, the earlier chapter wins.
const seen = new Set<string>();
export const glossary: GlossaryEntry[] = all.filter((e) => {
	if (seen.has(e.key)) return false;
	seen.add(e.key);
	return true;
});

export const glossaryByKey = new Map(glossary.map((e) => [e.key, e]));

const faModules = import.meta.glob<{ entries: Record<string, GlossaryText> }>('./fa/*--*.ts', { eager: true });
export const glossaryFa: Record<string, GlossaryText> = Object.assign({}, ...Object.values(faModules).map((m) => m.entries));

/** The glossary in one language. Persian entries carry the English term in `en`. */
export function glossaryFor(lang: Lang): (GlossaryEntry & { en?: string })[] {
	if (lang === 'en') return glossary;
	return glossary.map((e) => {
		const fa = glossaryFa[e.key];
		return fa ? { ...e, term: fa.term, def: fa.def, en: fa.en ?? e.term } : e;
	});
}
