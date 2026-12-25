import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { letters } from './letters';
import { chapterById } from './toc';
import { macros } from '$lib/katex/macros.js';
import { renderMathInText } from '$lib/katex/render';

describe('the letters and their words', () => {
	const all = letters.flatMap((g) => g.letters);

	it('typesets every symbol and every meaning', () => {
		for (const l of all) {
			expect(() => katex.renderToString(l.tex, { macros: { ...macros }, throwOnError: true, strict: 'ignore' }), l.tex).not.toThrow();
			expect(renderMathInText(l.means), l.means).not.toMatch(/katex-error|tex-error/);
		}
	});

	it('names a real chapter for each, and lists each once', () => {
		expect(all.filter((l) => !chapterById.has(l.chapter)).map((l) => l.tex)).toEqual([]);
		expect(new Set(all.map((l) => l.tex)).size).toBe(all.length);
	});

	it('begins each word with the letters the symbol keeps', () => {
		// sigma is the Greek s, and brackets, arguments and labels are not part of the letter
		const bare = (tex: string) => tex.replace('\\RP', 'P').replace('\\sigma', 's').replace(/^CX$/, 'C').replace(/\(.*|[_^].*|[[\])]|\\/g, '');
		for (const l of all) expect(l.word.slice(0, l.keep).toLowerCase(), l.tex).toBe(bare(l.tex).replace(/^A$/, 'c').toLowerCase());
	});
});
