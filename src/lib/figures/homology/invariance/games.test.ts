import { describe, expect, it } from 'vitest';
import { equilibria, gains, GAMES, nash, seeds, type Game, type Mix } from './games';

const all = Object.entries(GAMES) as [string, Game][];
const pay = (g: Game, who: 'one' | 'two', [p, q]: Mix) =>
	p * q * g[who][0][0] + p * (1 - q) * g[who][0][1] + (1 - p) * q * g[who][1][0] + (1 - p) * (1 - q) * g[who][1][1];

describe('games of two players with two moves', () => {
	it('have the equilibria that the figure marks', () => {
		const E = Object.fromEntries(all.map(([k, g]) => [k, equilibria(g)]));
		expect(E.pennies).toEqual([[0.5, 0.5]]);
		expect(E.double).toEqual([[0.4, 0.4]]);
		expect(E.meeting.slice(0, 2)).toEqual([[1, 1], [0, 0]]);
		expect(E.meeting[2][0]).toBeCloseTo(2 / 3, 12);
		expect(E.meeting[2][1]).toBeCloseTo(1 / 3, 12);
		expect(E.suspects).toEqual([[0, 0]]);
	});
	it.each(all)('%s: nobody can win more at an equilibrium by changing only their own mixture', (_, g) => {
		for (const [p, q] of equilibria(g))
			for (let k = 0; k <= 50; k++) {
				expect(pay(g, 'one', [k / 50, q])).toBeLessThanOrEqual(pay(g, 'one', [p, q]) + 1e-12);
				expect(pay(g, 'two', [p, k / 50])).toBeLessThanOrEqual(pay(g, 'two', [p, q]) + 1e-12);
			}
	});
	it.each(all)('%s: the map keeps the square, and only the equilibria stay put', (_, g) => {
		const E = equilibria(g);
		for (let i = 0; i <= 80; i++)
			for (let j = 0; j <= 80; j++) {
				const z: Mix = [i / 80, j / 80];
				const f = nash(g, z);
				expect(Math.min(...f) >= 0 && Math.max(...f) <= 1).toBe(true);
				const far = Math.min(...E.map((e) => Math.hypot(e[0] - z[0], e[1] - z[1])));
				const moved = Math.hypot(f[0] - z[0], f[1] - z[1]);
				if (far < 1e-9) expect(moved).toBeLessThan(1e-9);
				else expect(moved).toBeGreaterThan(0);
			}
		for (const e of E) {
			const f = nash(g, e);
			expect(Math.hypot(f[0] - e[0], f[1] - e[1])).toBeLessThan(1e-12);
		}
	});
	it('gains are the difference to the present mixture', () => {
		const z: Mix = [0.3, 0.8];
		const G = gains(GAMES.pennies, z);
		expect(G.one[0]).toBeCloseTo(pay(GAMES.pennies, 'one', [1, 0.8]) - pay(GAMES.pennies, 'one', z), 12);
		expect(G.one[1]).toBe(0);
		expect(G.two[0]).toBeCloseTo(pay(GAMES.pennies, 'two', [0.3, 1]) - pay(GAMES.pennies, 'two', z), 12);
	});
	it('the points fill the square', () => {
		for (const [p, q] of seeds(400)) expect(p > 0 && p < 1 && q > 0 && q < 1).toBe(true);
	});
});
