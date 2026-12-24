import { lang, type Lang } from '$lib/i18n';
import { href } from '$lib/util/paths';

export interface GlossaryPopEntry {
	term: string;
	/** the English term, in the Persian edition */
	en?: string;
	html: string;
	chapter: string;
	num: string;
	title: string;
	anchor?: string;
}

const promises: Partial<Record<Lang, Promise<Record<string, GlossaryPopEntry>>>> = {};

/** The glossary of the edition being read, fetched once per language. */
export function loadGlossary(): Promise<Record<string, GlossaryPopEntry>> {
	const l = lang();
	return (promises[l] ??= fetch(href('/glossary.json'))
		.then((r) => (r.ok ? r.json() : {}))
		.catch(() => {
			delete promises[l];
			return {};
		}));
}
