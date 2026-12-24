import { afterEach, describe, expect, it } from 'vitest';
import { setServerLang } from '$lib/i18n';
import { homology } from '$lib/math/homology';
import { budget } from './budget';
import * as C from './complexes';
import { players } from './player';

describe('the budget of ranks (Figure 3.3.3)', () => {
	for (const ex of [C.hollowTriangle(), C.filledTriangle(), C.figureEight(), C.hollowTetrahedron(), C.torusGrid()]) {
		it(`${ex.id}: every column is boundaries + holes + the rest, and the ribbons fit`, () => {
			const { columns, height } = budget(ex.K);
			const H = homology(ex.K, 'Z');
			for (const c of columns) {
				expect(c.n).toBe(c.filled + c.b + c.down);
				expect(c.b).toBe(H[c.k].rank);
			}
			columns.forEach((c, i) => {
				const next = columns[i + 1];
				if (!next) return expect(c.down).toBe(0);
				expect(next.filled).toBe(c.down);
				// both ends of the ribbon stand at the same height
				expect(next.top).toBe(c.top + c.n - c.down);
			});
			expect(height).toBe(columns.reduce((s, c) => s + c.n - c.down, 0));
			const alternating = (key: 'n' | 'b') => columns.reduce((s, c) => s + (c.k % 2 ? -c[key] : c[key]), 0);
			expect(alternating('n')).toBe(alternating('b'));
		});
	}
	it('the torus: ranks 17 and 8, Betti numbers 1, 2, 1', () => {
		expect(budget(C.torusGrid().K).columns.map((c) => [c.n, c.down, c.filled, c.b])).toEqual([
			[18, 17, 0, 1],
			[27, 8, 17, 2],
			[9, 0, 8, 1]
		]);
	});
});

describe('the step player in two languages', () => {
	afterEach(() => setServerLang('en'));
	it('has the same formulas in the same steps', () => {
		const formulas = (s: string) => [...s.matchAll(/\\\((.+?)\\\)/g)].map((m) => m[1].replace(/\\text\{[^}]*\}/g, '\\text{}')).sort();
		const en = players();
		setServerLang('fa');
		const fa = players();
		expect(fa.map((p) => p.steps.length)).toEqual(en.map((p) => p.steps.length));
		en.forEach((p, i) =>
			p.steps.forEach((s, j) => {
				const q = fa[i].steps[j];
				expect(formulas(q.body), `${p.id}, step ${j + 1}`).toEqual(formulas(s.body));
				expect(q.matrix).toEqual(s.matrix);
				expect(q.title, `${p.id}, step ${j + 1}`).toMatch(/[\u0600-\u06ff]/);
				expect(q.body).toMatch(/[\u0600-\u06ff]/);
			})
		);
	});
});
