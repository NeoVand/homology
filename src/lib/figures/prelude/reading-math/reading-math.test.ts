import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { katexOptions } from '$lib/katex/macros.js';
import { faDigits, setServerLang } from '$lib/i18n';
import { formulas as formulasNow } from './formulas';
import { withParts } from '$lib/katex/ink';
import { machines as machinesNow, rules as rulesNow } from './negations';
import { categories, greek as greekNow, symbols as symbolsNow } from './symbols';
import { pairs as pairsNow } from './sameness';
import { rooms as roomsNow } from './house';
import { chapterById } from '$lib/content/toc';

const render = (s: string) => katex.renderToString(s, { ...katexOptions, throwOnError: true });

/** all \( … \) fragments inside a prose string */
function inlineMath(s: string): string[] {
	return [...s.matchAll(/\\\((.+?)\\\)/g)].map((m) => m[1]);
}

const langs = ['en', 'fa'] as const;
/** the data as the reader of one edition sees it */
function inLang<T>(lang: (typeof langs)[number], get: () => T): T {
	setServerLang(lang);
	const out = get();
	setServerLang('en');
	return out;
}

describe.each(langs)('formula decoder data (%s)', (lang) => {
	const formulas = inLang(lang, formulasNow);
	it('every template uses each token exactly once', () => {
		for (const f of formulas) {
			const used = [...f.template.matchAll(/@(\d+)/g)].map((m) => Number(m[1])).sort((a, b) => a - b);
			expect(used).toEqual(f.tokens.map((_, i) => i));
		}
	});
	it('every formula renders, with any token highlighted', () => {
		for (const f of formulas) {
			const tokens = f.tokens.map((x) => x.tex);
			expect(() => render(withParts(f.template, tokens))).not.toThrow();
			tokens.forEach((x) => expect(() => render(x)).not.toThrow());
			for (const x of f.tokens) for (const m of inlineMath(x.mean)) expect(() => render(m)).not.toThrow();
			for (const m of inlineMath(f.gloss)) expect(() => render(m)).not.toThrow();
		}
	});
});

describe.each(langs)('the house of nine windows (%s)', (lang) => {
	const rooms = inLang(lang, roomsNow);
	it('spells out the definition of homology', () => {
		expect(rooms.map((r) => r.tex).join('').replace(/\\\\/g, '\\')).toBe('Hn(X)=\\ker\\partial_n/\\im\\partial_{n+1}');
		if (lang === 'en') expect(rooms.map((r) => r.say).join(' ')).toBe('H n of X is the kernel of boundary n, modulo the image of boundary n plus one.');
	});
	it('every window has a name, a kind, a year and a sign that renders', () => {
		for (const r of rooms) {
			expect(r.say && r.kind && r.who && r.mean).toBeTruthy();
			expect(Number(r.year)).toBeGreaterThan(1500);
			expect(() => render(r.tex)).not.toThrow();
			for (const m of inlineMath(r.mean)) expect(() => render(m)).not.toThrow();
			if (r.where) expect(chapterById.has(r.where), r.where).toBe(true);
		}
		// all the places together fill the row
		expect(rooms.reduce((s, r) => s + r.w, 0)).toBeLessThanOrEqual(744);
	});
});

describe.each(langs)('negation machine data (%s)', (lang) => {
	const machines = inLang(lang, machinesNow);
	const rules = inLang(lang, rulesNow);
	it('every step and rule renders', () => {
		for (const r of rules) expect(() => render(r.tex)).not.toThrow();
		for (const m of machines) {
			for (const s of m.steps) {
				expect(() => render(s.tex.replace('@@', ''))).not.toThrow();
				expect(() => render(`\\begin{gathered}${s.tex.replace('@@', '\\\\')}\\end{gathered}`)).not.toThrow();
				for (const x of inlineMath(s.note)) expect(() => render(x)).not.toThrow();
				expect(s.rule).toBeLessThan(rules.length);
			}
			for (const x of inlineMath(m.english)) expect(() => render(x)).not.toThrow();
		}
	});
	it('the final line of each machine has no ¬ left (it was pushed all the way in)', () => {
		for (const m of machines) {
			const last = m.steps[m.steps.length - 1].tex;
			if (m.id === 'loops') continue; // ends at a basic fact we leave in words
			expect(last.includes('\\neg')).toBe(false);
		}
	});
});

describe.each(langs)('symbol dictionary data (%s)', (lang) => {
	const symbols = inLang(lang, symbolsNow);
	const greek = inLang(lang, greekNow);
	it('every symbol and Greek letter renders', () => {
		for (const s of symbols) {
			expect(() => render(s.tex)).not.toThrow();
			for (const x of inlineMath(s.mean)) expect(() => render(x)).not.toThrow();
		}
		for (const g of greek) {
			expect(() => render(g.lower)).not.toThrow();
			expect(() => render(g.upper)).not.toThrow();
			for (const v of g.variants ?? []) expect(() => render(v)).not.toThrow();
			for (const x of inlineMath(g.role)) expect(() => render(x)).not.toThrow();
		}
	});
	it('lists each symbol once', () => {
		expect(new Set(symbols.map((s) => s.tex)).size).toBe(symbols.length);
	});

	it('has the whole Greek alphabet, in order, every letter with its capital', () => {
		expect(greek.map((g) => g.name)).toEqual([
			'alpha', 'beta', 'gamma', 'delta', 'epsilon', 'zeta', 'eta', 'theta', 'iota', 'kappa', 'lambda', 'mu',
			'nu', 'xi', 'omicron', 'pi', 'rho', 'sigma', 'tau', 'upsilon', 'phi', 'chi', 'psi', 'omega'
		]);
		for (const g of greek) expect(g.upper.length, g.name).toBeGreaterThan(1);
	});
});

describe('the ladder of sameness', () => {
	const pairs = pairsNow();
	it('whatever passes a strict test passes the looser ones', () => {
		for (const p of pairs) {
			const [eq, iso, ho] = p.holds;
			expect(!eq || iso, p.id).toBe(true);
			expect(!iso || ho, p.id).toBe(true);
		}
	});
	it('each step of the ladder is shown to be a real step', () => {
		expect(new Set(pairs.map((p) => p.holds.filter(Boolean).length))).toEqual(new Set([0, 1, 2, 3]));
	});
});

describe('the two editions', () => {
	/** every string of a data file, in order */
	const strings = (x: unknown): string[] =>
		typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(strings) : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : [];
	const both = (get: () => unknown) => langs.map((l) => strings(inLang(l, get)));
	it.each([
		['formulas', formulasNow],
		['house', roomsNow],
		['negations', () => [machinesNow(), rulesNow()]],
		['symbols', () => [symbolsNow(), greekNow(), categories()]],
		['sameness', pairsNow]
	] as [string, () => unknown][])('%s: the Persian text has no formula that the English lacks', (_, get) => {
		const [en, fa] = both(get);
		expect(fa.length).toBe(en.length);
		fa.forEach((s, i) => {
			for (const x of inlineMath(s)) expect(inlineMath(en[i]), s).toContain(x);
		});
	});
	it('§ numbers agree', () => {
		const [en, fa] = both(() => [formulasNow(), symbolsNow(), greekNow()]);
		en.forEach((s, i) => expect(fa[i].match(/§[۰-۹.]*[۰-۹]/g) ?? [], s).toEqual((s.match(/§[\d.]*\d/g) ?? []).map(faDigits)));
	});
});

describe('the logic in the chapter', () => {
	const implies = (p: boolean, q: boolean) => !p || q;
	const rows = [
		[true, true],
		[true, false],
		[false, true],
		[false, false]
	] as const;
	it('an implication is false only when P is true and Q is false', () => {
		expect(rows.map(([p, q]) => implies(p, q))).toEqual([true, false, true, true]);
	});
	it('the contrapositive always agrees with the implication; the converse does not', () => {
		for (const [p, q] of rows) expect(implies(!q, !p)).toBe(implies(p, q));
		expect(rows.some(([p, q]) => implies(q, p) !== implies(p, q))).toBe(true);
	});
	it('¬(P ⇒ Q) is P ∧ ¬Q, and De Morgan holds', () => {
		for (const [p, q] of rows) {
			expect(!implies(p, q)).toBe(p && !q);
			expect(!(p && q)).toBe(!p || !q);
			expect(!(p || q)).toBe(!p && !q);
		}
	});
	it('1 + 3 + … + (2n − 1) = n²', () => {
		for (let n = 1; n <= 50; n++) {
			let s = 0;
			for (let k = 1; k <= n; k++) s += 2 * k - 1;
			expect(s).toBe(n * n);
		}
	});
	it('∀x∃y (x + y = 0) holds on a finite window of ℤ, ∃y∀x fails', () => {
		const Z = Array.from({ length: 21 }, (_, i) => i - 10);
		expect(Z.every((x) => Z.some((y) => x + y === 0))).toBe(true);
		expect(Z.some((y) => Z.every((x) => x + y === 0))).toBe(false);
	});
});
