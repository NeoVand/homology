import { base, resolve } from '$app/paths';
import { lang, type Lang } from '$lib/i18n';

/** Base-aware href for a pathname of the English edition like "/homology/chains/". */
function based(path: string): string {
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	return resolve(path as any);
}

/**
 * Base-aware href for an internal pathname like "/homology/chains/". It stays in
 * the edition being read (Persian pages live under /fa/) unless a language is given.
 */
export function href(path: string, to: Lang = lang()): string {
	return based(to === 'fa' ? `/fa${path}` : path);
}

/** Pathname for a chapter id, e.g. "homology/chains" → "/homology/chains/". */
export function chapterPath(id: string): string {
	return `/${id}/`;
}

/** Base-aware href for a chapter id, optionally with a #hash. */
export function chapterHref(id: string, hash?: string): string {
	return href(chapterPath(id)) + (hash ? `#${hash}` : '');
}

/** The pathname without the base path and without the /fa prefix: the same for a page in both editions. */
export function editionPath(pathname: string): string {
	const p = base && pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
	return p.replace(/^\/fa(?=\/|$)/, '') || '/';
}
