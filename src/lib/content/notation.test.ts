import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { notation } from './notation';
import { chapterById } from './toc';
import { macros } from '$lib/katex/macros.js';
import { renderMathInText } from '$lib/katex/render';
import { notationFa } from './notation.fa';

describe('notation index', () => {
	const rows = notation.flatMap((g) => g.rows);

	it('renders every symbol', () => {
		const bad = rows.filter((r) => {
			try {
				katex.renderToString(r.tex, { macros: { ...macros }, throwOnError: true, strict: 'ignore' });
				return false;
			} catch {
				return true;
			}
		});
		expect(bad.map((r) => r.tex)).toEqual([]);
	});

	it('typesets how each symbol is read and what it means, in both languages', () => {
		const texts = [...rows, ...notationFa.flatMap((g) => g.rows)].flatMap((r) => [r.read, r.meaning]);
		for (const s of texts) expect(renderMathInText(s), s).not.toMatch(/katex-error|tex-error/);
	});

	it('has a Persian row for every symbol', () => {
		expect(notationFa.map((g) => g.rows.length)).toEqual(notation.map((g) => g.rows.length));
	});

	it('names a real chapter for every symbol', () => {
		expect(rows.filter((r) => !chapterById.has(r.chapter)).map((r) => r.tex)).toEqual([]);
	});

	it('lists each symbol once', () => {
		const seen = new Set<string>();
		const twice = rows.filter((r) => (seen.has(r.tex) ? true : (seen.add(r.tex), false)));
		expect(twice.map((r) => r.tex)).toEqual([]);
	});
});
