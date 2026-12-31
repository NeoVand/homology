import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { katexOptions } from '$lib/katex/macros.js';
import { faDigits, setServerLang } from '$lib/i18n';
import { formulas as formulasNow } from '../proofs/formulas';
import { withParts } from '$lib/katex/ink';
import { machines as machinesNow, rules as rulesNow } from '../logic/negations';
import { categories, greek as greekNow, symbols as symbolsNow } from '../proofs/symbols';
import { pairs as pairsNow } from '../proofs/sameness';
import { rooms as roomsNow } from './house';
import { above, below, trees } from '../logic/tree';
import { DROP, circle, depth, look, meets } from '../logic/lines';
import { lines, twice } from '../proofs/boundary';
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

describe.each(langs)('the family trees (%s)', (lang) => {
	const all = inLang(lang, trees);
	it('stand on the ground: everything leans on rows below, and only axioms and names lean on nothing', () => {
		for (const { rows } of all)
			rows.forEach((row, r) => {
				const under = new Set(rows.slice(0, r).flat().map((n) => n.id));
				for (const n of row) {
					for (const m of n.on) expect(under.has(m), `${n.id} on ${m}`).toBe(true);
					if (!n.on.length) expect(['axiom', 'definition']).toContain(n.kind);
					else expect(n.why).toBeTruthy();
					if (n.where) expect(chapterById.has(n.where)).toBe(true);
					for (const x of [...inlineMath(n.says), ...inlineMath(n.why)]) expect(() => render(x)).not.toThrow();
				}
			});
	});
	it('fall as the chapter says', () => {
		const [angles, torus] = all.map((x) => x.rows.flat());
		expect([...above(angles, 'fifth')].sort()).toEqual(['four', 'lemB', 'sixty', 'sum']);
		expect(angles.filter((n) => n.id !== 'motion' && !above(angles, 'motion').has(n.id)).map((n) => n.id)).toEqual(['line', 'fifth', 'parallel', 'straight']);
		expect(torus.filter((n) => n.id !== 'dd' && !above(torus, 'dd').has(n.id)).map((n) => n.id)).toEqual(['sets', 'boundary', 'same']);
		expect(below(torus, 'differ').size).toBe(torus.length - 1);
	});
});

describe('Goldbach’s comet', () => {
	const N = 10000;
	const prime = Array.from({ length: N + 1 }, (_, n) => n > 1);
	for (let i = 2; i * i <= N; i++) if (prime[i]) for (let j = i * i; j <= N; j += i) prime[j] = false;
	const ways = (m: number) => {
		let k = 0;
		for (let p = 2; 2 * p <= m; p++) if (prime[p] && prime[m - p]) k++;
		return k;
	};
	it('has the numbers that the chapter counts', () => {
		expect([4, 6, 8, 10, 100, 1742].map(ways)).toEqual([1, 1, 1, 2, 6, 25]);
		for (let m = 4; m <= N; m += 2) expect(ways(m)).toBeGreaterThan(0);
	});
	it('gives the multiples of three about twice as many ways, and those of five about a third more', () => {
		const mean = (of: (m: number) => boolean) => {
			const l = Array.from({ length: 1000 }, (_, i) => 8002 + 2 * i).filter(of).map(ways);
			return l.reduce((s, x) => s + x, 0) / l.length;
		};
		const rest = mean((m) => m % 3 > 0 && m % 5 > 0);
		expect(mean((m) => m % 3 === 0) / rest).toBeCloseTo(2.1, 1);
		expect(mean((m) => m % 3 > 0 && m % 5 === 0) / rest).toBeCloseTo(1.33, 1);
	});
});

describe('three worlds and a line', () => {
	const degrees = Array.from({ length: 89 }, (_, i) => -88 + 2 * i);
	const missing = (w: 'plane' | 'sphere' | 'disk') => degrees.filter((d) => !meets(w, (d * Math.PI) / 180));
	it('has one parallel in the plane, none on the sphere, many in the disk', () => {
		expect(missing('plane')).toEqual([0]);
		expect(missing('sphere')).toEqual([]);
		expect(missing('disk').length).toBeGreaterThan(20);
		for (const d of [-36, 36]) expect(meets('disk', (d * Math.PI) / 180)).toBe(null);
	});
	it('finds the meeting points on both lines', () => {
		for (const d of [-70, -20, 14, 60]) {
			const a = (d * Math.PI) / 180;
			const p = meets('plane', a)!;
			expect(p[1]).toBeCloseTo(-DROP);
			expect(p[0] * Math.sin(a) - p[1] * Math.cos(a)).toBeCloseTo(0);
			// on the sphere: some point of the great circle on our side lies there, at height 0
			const q = meets('sphere', a)!;
			let near = 9;
			for (let i = 0; i < 3600; i++) {
				const v = circle(a, (i * Math.PI) / 1800);
				if (Math.abs(v[2]) < 0.002 && depth(v) > -0.01) near = Math.min(near, Math.hypot(look(v)[0] - q[0], look(v)[1] - q[1]));
			}
			expect(near).toBeLessThan(0.02);
		}
		const e = meets('disk', (60 * Math.PI) / 180)!;
		expect(Math.hypot(...e)).toBeLessThan(1);
		expect(Math.hypot(e[0], e[1] + 1.5) ** 2).toBeCloseTo(1.5 ** 2 - 1);
	});
});

describe('the boundary of a boundary', () => {
	it('is zero with the minus, and not without it', () => {
		expect(twice().map(Math.abs)).toEqual([0, 0, 0]);
		expect(twice(false)).toEqual([-2, 0, 2]);
	});
	it.each(langs)('is written in lines that render (%s)', (lang) => {
		for (const signs of [true, false]) for (const l of inLang(lang, () => lines(signs))) for (const x of [...inlineMath(l.page), ...inlineMath(l.pencil)]) expect(() => render(x)).not.toThrow();
	});
});
