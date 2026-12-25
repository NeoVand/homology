import { describe, expect, it } from 'vitest';
import { chapters } from './toc';

// Every reference inside the book leads somewhere: <Ref to="part/slug" hash="…">
// names a chapter that exists and a place in it that exists, and a plain
// <a href="#…"> names a place on its own page. Both editions are checked, each
// against its own pages.

const raw = import.meta.glob('/src/routes/**/+page.svelte', {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

const pages = new Map<string, string>(); // "en:foundations/groups" → source
for (const [path, src] of Object.entries(raw)) {
	const m = /^\/src\/routes\/(fa\/)?\(book\)\/(.+)\/\+page\.svelte$/.exec(path);
	if (m) pages.set(`${m[1] ? 'fa' : 'en'}:${m[2]}`, src);
}

/** the ids a page offers as targets; a <History id="x"> or <Theorem id="x"> counts as well as a heading */
const idsOf = (src: string) => new Set([...src.matchAll(/\bid="([^"{}]+)"/g)].map((m) => m[1]));

describe.each(['en', 'fa'])('links inside the book (%s)', (lang) => {
	it('has a page for every chapter', () => {
		for (const c of chapters) expect(pages.has(`${lang}:${c.id}`), c.id).toBe(true);
	});

	it('only refers to places that exist', () => {
		const bad: string[] = [];
		for (const c of chapters) {
			const src = pages.get(`${lang}:${c.id}`)!;
			for (const [tag] of src.matchAll(/<Ref\b[^>]*>/g)) {
				const to = /\bto="([^"]+)"/.exec(tag)?.[1];
				const hash = /\bhash="([^"]+)"/.exec(tag)?.[1];
				if (!to) continue;
				const target = pages.get(`${lang}:${to}`);
				if (!target) bad.push(`${c.id}: no chapter ${to}`);
				else if (hash && !idsOf(target).has(hash)) bad.push(`${c.id}: ${to} has no #${hash}`);
			}
			const own = idsOf(src);
			for (const [, hash] of src.matchAll(/<a\s[^>]*href="#([^"{}]+)"/g)) if (!own.has(hash)) bad.push(`${c.id}: no #${hash} on its own page`);
		}
		expect(bad).toEqual([]);
	});
});
