import { describe, expect, it } from 'vitest';
import { katexPreprocess, renderTeX, splitDisplay } from './preprocess.js';

const run = (content: string) => {
	const out = katexPreprocess().markup!({ content, filename: 'Test.svelte' }) as { code: string } | undefined;
	return out?.code ?? content;
};

describe('short formulas', () => {
	const cls = (t: string) => /<span class="(katex[^"]*)"/.exec(renderTeX(t, false))![1];
	it('stay on one line', () => {
		expect(cls('2k+1')).toBe('katex whole');
		expect(cls('17 = 5\\cdot3+2')).toBe('katex whole');
	});
	it('long ones may break, and single boxes need no help', () => {
		expect(cls('(a+b)(c+d) = ac+ad+bc+bd')).toBe('katex');
		expect(cls('x')).toBe('katex');
	});
	it('but not inside a short bracket', () => {
		const held = (t: string) => [...renderTeX(t, false).matchAll(/<span class="whole">/g)].length;
		expect(held('21^2 = (20+1)^2 = 400 + 40 + 1')).toBe(1);
		expect(held('(a+b)(c+d) = ac+ad+bc+bd')).toBe(1);
		expect(held('ac+ad+bc+bd = ef + gh + ij')).toBe(0);
		expect(held('x = (aaaaaaaa + bbbbbbbbb + ccccccc)')).toBe(0);
		// nothing is lost or moved
		const plain = (t: string) => renderTeX(t, false).replace(/<[^>]*>/g, '');
		expect(plain('21^2 = (20+1)^2 = 400 + 40 + 1')).toContain('(20+1)');
	});
});

describe('the KaTeX preprocessor', () => {
	it('renders inline and display math in template text', () => {
		const code = run('<p>Let \\(x^2\\) be</p>\n\\[ \\partial\\partial = 0 \\]');
		expect(code).toContain('{@html "');
		expect(code).toContain('math-block');
		expect(code).not.toContain('\\(');
	});

	it('splits display math at top-level \\qquad only', () => {
		expect(splitDisplay('a = b, \\qquad c = d.')).toEqual(['a = b,', 'c = d.']);
		expect(splitDisplay('x \\qquad\\text{and}\\qquad y')).toEqual(['x', '\\text{and}', 'y']);
		expect(splitDisplay('\\left\\{ a \\qquad b \\right\\}')).toHaveLength(1);
		expect(splitDisplay('\\begin{aligned} a &= b \\qquad c \\end{aligned}')).toHaveLength(1);
		expect(splitDisplay('\\underbrace{a \\qquad b}_{c}')).toHaveLength(1);
		expect(splitDisplay('\\color{red} a \\qquad b')).toHaveLength(1);
		expect(splitDisplay('\\{ a \\qquad b')).toEqual(['\\{ a', 'b']);
	});

	it('sets each display piece in display style, with inline line-breaking', () => {
		const html = renderTeX('a = b + c, \\qquad \\sum_i x_i', true);
		expect(html.match(/class="katex-display"/g)).toHaveLength(2);
		expect(html.match(/class="katex-base"/g)!.length).toBeGreaterThan(2);
		expect(html).toContain('aria-label="a = b + c,"');
	});

	it('still renders display-only environments such as CD diagrams', () => {
		const html = renderTeX('\\begin{CD} X @>{f}>> Y \\\\ @VVV @VVV \\\\ Z @>>> W \\end{CD}', true);
		expect(html.match(/class="katex-display"/g)).toHaveLength(1);
		expect(html).toContain('role="math"');
	});

	it('sets punctuation after inline math inside the formula, so it cannot start a line', () => {
		const code = run('<p>so \\(a = b\\). Then \\(c\\), and (\\(d\\)).</p>');
		expect(code.match(/class=\\"mpunct\\"/g)).toHaveLength(3);
		expect(code).toContain('<span class=\\"mpunct\\">.</span></span></span></span>"} Then');
		expect(code).toContain('<span class=\\"mpunct\\">).</span>');
		expect(code).not.toMatch(/"\}[.,)]/);
	});

	it('keeps a spaced em dash with the word before it', () => {
		expect(run('<p>empty — a picture</p>')).toContain('empty\u00a0— a picture');
		expect(run('<p>empty\n\t— a picture</p>')).toContain('empty\u00a0— a picture');
		expect(run('<p>\\(x\\) — and</p>')).toMatch(/"\}\u00a0— and/);
		expect(run('<span class="dash">—</span>')).toContain('>—<');
		expect(run('<p>\n\t— Hatcher</p>')).toContain('\n\t— Hatcher');
	});

	it('leaves math without trailing punctuation alone', () => {
		expect(run('<p>\\(x\\) is</p>')).not.toContain('mpunct');
		expect(run('<p>\\(x\\) — and</p>')).not.toContain('mpunct');
	});

	it('keeps a word joined to a short formula on its line', () => {
		expect(run('<p>a \\(k\\)-chain is</p>')).toMatch(/<span class=\\"mj\\">.*-chain<\/span>"\} is/);
		expect(run('<p>the \\(n\\)th</p>')).toMatch(/th<\/span>"\}/);
		expect(run('<p>\\(X\\)’s</p>')).toContain('<span class=\\"mpunct\\">’s</span>');
	});

	it('sets punctuation after the formula in Persian text, on its left', () => {
		expect(run('<p>برای \\(x\\)، داریم</p>')).toMatch(/<span class=\\"mj\\">.*،<\/span>"\} داریم/);
		expect(run('<p>یک \\(k\\)-زنجیر.</p>')).toMatch(/-زنجیر\.<\/span>"\}/);
		// the language is read from the same element, not from its neighbours
		expect(run('{#if fa}<p>فارسی</p>{:else}<p>so \\(x\\).</p>{/if}')).toContain('mpunct');
	});

	it('keeps a dimension typed in Persian digits with its noun', () => {
		expect(run('<p>یک ۲-خمینه</p>')).toBe('<p>یک ۲-\u2060خمینه</p>');
		expect(run('<p>سال‌های ۱۸۹۵-۱۹۰۴</p>')).toBe('<p>سال‌های ۱۸۹۵-۱۹۰۴</p>');
	});

	it('sets Persian words in a formula from right to left, with the mathematics among them', () => {
		const code = run('<p>\\[ a = b \\quad \\text{برای هر $k_{i_1}$ } c \\]</p>');
		expect(code).toMatch(/fa-text.*برای.*fa-math.*k/);
		expect(code).toContain('\\\\text{برای هر k_{i_1} }');
		expect(run('<p>\\(a \\text{ for } b\\)</p>')).not.toContain('fa-text');
	});

	it('gives every formula an accessible name', () => {
		const code = run('<p>\\(\\cyc{z} = \\partial c\\)</p>');
		expect(code).toContain('role=\\"math\\" aria-label=\\"{z} = \\\\partial c\\"');
	});

	it('refuses math inside attributes and unclosed delimiters', () => {
		expect(() => run('<Figure title="\\(x\\)"></Figure>')).toThrow(/attribute/);
		expect(() => run('<p>\\(x</p>')).toThrow(/unclosed/);
	});

	it('does not touch script and style blocks', () => {
		const src = '<script>const s = "\\\\(x\\\\)";</script>\n<p>\\(y\\)</p>';
		const code = run(src);
		expect(code).toContain('<script>const s = "\\\\(x\\\\)";</script>');
	});
});
