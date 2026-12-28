// The two editions of a chapter are two files with one skeleton. These tests
// compare them: sections, figures, callouts, exercises, displayed formulas,
// glossary terms, citations and links to other chapters.
import { describe, expect, it } from 'vitest';
import type { GlossaryEntry, GlossaryText } from './glossary/types';

const pages = import.meta.glob<string>('/src/routes/**/+page.svelte', { query: '?raw', import: 'default', eager: true });
const edition = (root: string) => {
	const at = `${root}/(book)/`;
	return Object.fromEntries(Object.keys(pages).filter((k) => k.startsWith(at)).map((k) => [k.slice(at.length, -'/+page.svelte'.length), pages[k]]));
};
const en = edition('/src/routes');
const all = edition('/src/routes/fa');
const translated = Object.keys(all).filter((id) => !all[id].includes('AwaitingTranslation'));

const markup = (src: string) => src.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '');
const list = (src: string, re: RegExp) => [...src.matchAll(re)].map((m) => m.slice(1).join(' ').replace(/\s+/g, ' ').trim());
/** words inside a formula are translated (mathematics among them, \\text{برای هر $k$}, counts), and so is the full stop or comma that ends it */
const formula = (s: string) =>
	s
		.replace(/\\(text|textit|textbf|textrm|mbox)\s*\{(?:[^{}]|\{[^{}]*\})*\}/g, (m) => [...m.matchAll(/\$([^$]*)\$/g)].map((x) => x[1].replace('\\scriptstyle ', '')).join(''))
		.replace(/\\(quad|qquad|,|;|:|!| )/g, '')
		.replace(/[\s.,،؛;]/g, '');

const CALLOUTS = 'Definition|Theorem|Proof|Example|Remark|Intuition|KeyIdea|Warning|History|Question|Recap|Ahead|Exercise|Figure|Epigraph|FurtherReading|Conjecture|Problem';

const ordered: [string, (src: string) => string[]][] = [
	['imports', (s) => list(s, /import\s+\w+\s+from\s+'([^']+)'/g).sort()],
	['section ids', (s) => list(markup(s), /<h[23][^>]*\sid="([^"]+)"/g)],
	['callouts', (s) => list(markup(s), new RegExp(`<(${CALLOUTS})\\b`, 'g'))],
	['ids', (s) => list(markup(s), /\sid="([^"]+)"/g)],
	['figure numbers', (s) => list(markup(s), /<Figure[^>]*?\snum="([^"]+)"/g)],
	['notes on signs', (s) => list(markup(s), /<SignNote\s+to="([^"]+)"/g)],
	['exercise levels', (s) => list(markup(s), /<Exercise[^>]*?\slevel=\{(\d)\}/g)],
	['people', (s) => list(markup(s), /<History[^>]*?\speople="([^"]+)"/g)],
	['displayed formulas', (s) => list(markup(s), /\\\[([\s\S]*?)\\\]/g).map(formula)]
];
// the words of a sentence come in another order in Persian, so these are compared as sets
const unordered: [string, (src: string) => string[]][] = [
	['glossary terms', (s) => list(markup(s), /<Term[^>]*?\st="([^"]+)"/g)],
	['citations', (s) => list(markup(s), /<Cite[^>]*?\sk="([^"]+)"/g).flatMap((k) => k.split(',').map((x) => x.trim()))],
	['links to chapters', (s) => list(markup(s), /<Ref\s+to="([^"]+)"/g)],
	['links to other sites', (s) => list(s, /(https?:\/\/[^\s'"`)]+)/g)]
];

const enEntries = import.meta.glob<{ entries: GlossaryEntry[] }>('./glossary/*--*.ts', { eager: true });
const faEntries = import.meta.glob<{ entries: Record<string, GlossaryText> }>('./glossary/fa/*--*.ts', { eager: true });

describe('the Persian edition of a chapter', () => {
	it.each(translated)('%s has the skeleton of the English page', (id) => {
		expect(en[id], 'an English page').toBeTruthy();
		for (const [what, get] of ordered) expect(get(all[id]), what).toEqual(get(en[id]));
		for (const [what, get] of unordered) expect([...new Set(get(all[id]))].sort(), what).toEqual([...new Set(get(en[id]))].sort());
	});

	it.each(translated)('%s has its glossary entries', (id) => {
		const file = `${id.replace('/', '--')}.ts`;
		const keys = (enEntries[`./glossary/${file}`]?.entries ?? []).map((e) => e.key).sort();
		expect(Object.keys(faEntries[`./glossary/fa/${file}`]?.entries ?? {}).sort()).toEqual(keys);
	});
});
