import { describe, expect, it } from 'vitest';
import { clothMesh, FLAT_R, garments, type GarmentId } from './garments';

const openings: Record<GarmentId, number> = { straw: 2, trousers: 3, tshirt: 4 };

describe.each(Object.keys(openings) as GarmentId[])('the %s laid flat', (id) => {
	const g = garments[id];
	const m = clothMesh(g, 16);

	it('has one rim per opening, one of which becomes the outer edge', () => {
		expect(g.rims.length).toBe(openings[id]);
		expect(g.rims.filter((r) => r.outer).length).toBe(1);
	});

	it('is a sphere with that many disks removed: V − E + F = 2 − openings, with that many rims', () => {
		const V = new Set(m.weld).size;
		const uses = new Map<string, number>();
		let F = 0;
		for (let f = 0; f < m.index.length; f += 3) {
			const t = [m.weld[m.index[f]], m.weld[m.index[f + 1]], m.weld[m.index[f + 2]]];
			expect(new Set(t).size).toBe(3);
			F++;
			for (const [a, b] of [
				[t[0], t[1]],
				[t[1], t[2]],
				[t[2], t[0]]
			]) {
				const k = a < b ? `${a},${b}` : `${b},${a}`;
				uses.set(k, (uses.get(k) ?? 0) + 1);
			}
		}
		expect(Math.max(...uses.values())).toBe(2);
		expect(V - uses.size + F).toBe(2 - openings[id]);
		// the edges used once form the rims: count the closed curves they make
		const next = new Map<number, number[]>();
		for (const [k, n] of uses)
			if (n === 1) {
				const [a, b] = k.split(',').map(Number);
				(next.get(a) ?? next.set(a, []).get(a)!).push(b);
				(next.get(b) ?? next.set(b, []).get(b)!).push(a);
			}
		for (const nb of next.values()) expect(nb.length).toBe(2);
		const seen = new Set<number>();
		let loops = 0;
		for (const v of next.keys()) {
			if (seen.has(v)) continue;
			loops++;
			const stack = [v];
			while (stack.length) {
				const x = stack.pop()!;
				if (seen.has(x)) continue;
				seen.add(x);
				stack.push(...next.get(x)!);
			}
		}
		expect(loops).toBe(openings[id]);
	});

	it('has no crack at a seam, worn, half-way or flat', () => {
		for (const tau of [0, 0.3, 0.7, 1]) {
			m.place(tau);
			m.weld.forEach((w, v) => {
				const d = Math.hypot(...[0, 1, 2].map((k) => m.positions[3 * v + k] - m.positions[3 * w + k]));
				expect(d).toBeLessThan(1e-4);
			});
		}
	});

	it('ends flat, inside the disk, with every triangle facing the same way (nothing folds over)', () => {
		m.place(1);
		let sign = 0;
		for (let f = 0; f < m.index.length; f += 3) {
			const [a, b, c] = [3 * m.index[f], 3 * m.index[f + 1], 3 * m.index[f + 2]];
			const P = m.positions;
			for (const v of [a, b, c]) {
				expect(Math.abs(P[v + 1])).toBeLessThan(1e-6);
				expect(Math.hypot(P[v], P[v + 2])).toBeLessThan(FLAT_R + 1e-4);
			}
			const area = (P[b] - P[a]) * (P[c + 2] - P[a + 2]) - (P[b + 2] - P[a + 2]) * (P[c] - P[a]);
			expect(Math.abs(area)).toBeGreaterThan(1e-7);
			sign ||= Math.sign(area);
			expect(Math.sign(area)).toBe(sign);
		}
	});

	it('has its rims on the edge of the cloth, worn and flat', () => {
		for (const [tau, key] of [
			[0, 'worn'],
			[1, 'flat']
		] as const) {
			m.place(tau);
			for (const r of g.rims)
				for (const p of r[key].filter((_, i) => i % 10 === 0)) {
					let best = Infinity;
					for (let v = 0; v < m.positions.length; v += 3) best = Math.min(best, Math.hypot(m.positions[v] - p[0], m.positions[v + 1] - p[1], m.positions[v + 2] - p[2]));
					expect(best, `${r.id} ${key}`).toBeLessThan(0.05);
				}
		}
	});
});
