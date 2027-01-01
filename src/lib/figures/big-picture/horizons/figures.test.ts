import { describe, expect, it } from 'vitest';
import { hodgeDecompose } from '$lib/math/hodge';
import { field, kinds, mesh, saddle, sliceCurves, slices, type V3 } from './cobordism';
import { annulus, fence, twoHoles } from './complexes';
import { apportion, percentages } from './hodgerank';
import { fibrePolyline, linkingNumber } from './hopf';

describe('the fence preset of the Hodge figure', () => {
	it('is a cocycle that counts one crossing on a lap round its hole', () => {
		const A = annulus(10, 0, 0, 0.45, 1);
		const f = fence(A);
		expect(f.filter((x) => x !== 0)).toHaveLength(3);
		expect(A.K.coboundary(1, f).every((x) => x === 0)).toBe(true);
		const T = twoHoles();
		const g = fence(T);
		expect(g.some((x) => x !== 0)).toBe(true);
		expect(T.K.coboundary(1, g).every((x) => x === 0)).toBe(true);
	});
	it('on the annulus its harmonic part climbs a tenth on every step of both rings', () => {
		const { K } = annulus(10, 0, 0, 0.45, 1);
		const h = hodgeDecompose(K, fence(annulus(10, 0, 0, 0.45, 1))).harmonic;
		for (const ring of [0, 10])
			for (let i = 0; i < 9; i++) expect(Math.abs(h[K.indexOf([ring + i, ring + i + 1])])).toBeCloseTo(0.1, 9);
	});
});

describe('percentages', () => {
	it('add up to 100', () => {
		expect(percentages([2, 1, 1])).toEqual([50, 25, 25]);
		expect(percentages([1, 1, 1]).reduce((a, x) => a + x)).toBe(100);
		expect(percentages([57.4, 33.3, 9.3])).toEqual([58, 33, 9]);
		expect(percentages([0, 0, 0])).toEqual([0, 0, 0]);
		expect(apportion([3, 2.68, 9.855], 1553).reduce((a, x) => a + x)).toBe(1553);
	});
});

describe('the cobordisms', () => {
	it('each surface is the set where its function is zero: every slice lies in it, the rims too', () => {
		for (const k of kinds) {
			const f = field(k);
			for (const h of [-1, -0.6, -0.1, 0.2, 0.7, 0.95]) for (const c of sliceCurves(k, h)) for (const p of c) expect(Math.abs(f(...p)), `${k} at ${h}`).toBeLessThan(1e-9);
			const { position } = mesh(k);
			for (let i = 0; i < position.length; i += 33) expect(Math.abs(f(position[i], position[i + 1], position[i + 2]))).toBeLessThan(1e-6);
		}
	});
	const span = (c: V3[]) => Math.max(...c.map((p, i) => Math.hypot(...p.map((x, k) => x - c[(i + 1) % c.length][k]))));
	it('have the number of slices that the readout says, each a closed curve at one height', () => {
		for (const k of kinds)
			for (const h of [-1, -0.6, -0.2, 0.2, 0.6, 0.97]) {
				const curves = sliceCurves(k, h, 400);
				expect(curves).toHaveLength(slices(k, h));
				for (const c of curves) {
					expect(new Set(c.map((p) => p[1].toFixed(9))).size).toBe(1);
					expect(span(c)).toBeLessThan(0.15); // no jump, also not from the last point to the first
				}
			}
		expect([slices('pants', -1), slices('pants', 1)]).toEqual([2, 1]);
		expect([slices('arch', -1), slices('arch', 1)]).toEqual([2, 0]);
		expect([slices('dome', -1), slices('dome', 1)]).toEqual([1, 0]);
	});
	it('the two circles touch at the saddle', () => {
		for (const k of ['pants', 'arch'] as const) {
			const [a, b] = sliceCurves(k, saddle[k]! - 1e-6, 2000);
			const gap = Math.min(...a.map((p) => Math.min(...b.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])))));
			expect(gap).toBeLessThan(0.02);
		}
	});
	it('have the right Euler characteristic: −1 for the pants, 0 for the bent tube, 1 for the dome', () => {
		const chi = (kind: (typeof kinds)[number]) => {
			const m = mesh(kind);
			// glue vertices that sit at the same place (the seams of the grids), and drop collapsed triangles
			const id = new Map<string, number>();
			const at = Array.from({ length: m.position.length / 3 }, (_, i) => {
				const key = m.position.slice(3 * i, 3 * i + 3).map((x) => Math.round(x * 1e5)).join();
				if (!id.has(key)) id.set(key, id.size);
				return id.get(key)!;
			});
			const E = new Set<string>();
			const V = new Set<number>();
			let F = 0;
			for (let k = 0; k < m.index.length; k += 3) {
				const t = m.index.slice(k, k + 3).map((i) => at[i]);
				if (new Set(t).size < 3) continue;
				F++;
				for (let i = 0; i < 3; i++) {
					V.add(t[i]);
					E.add([t[i], t[(i + 1) % 3]].sort((a, b) => a - b).join());
				}
			}
			return V.size - E.size + F;
		};
		expect(chi('pants')).toBe(-1);
		expect(chi('arch')).toBe(0);
		expect(chi('dome')).toBe(1);
	});
});

describe('the Hopf figure', () => {
	it('any two fibres it lets you choose are linked once', () => {
		const spots: [number, number][] = [
			[0.34 * Math.PI, -0.45],
			[0.58 * Math.PI, -2.35],
			[0.12, 0],
			[0.8 * Math.PI, 1],
			[0.8 * Math.PI, 2]
		];
		spots.forEach((a, i) =>
			spots.slice(i + 1).forEach((b) => expect(Math.round(Math.abs(linkingNumber(fibrePolyline(...a, 150), fibrePolyline(...b, 150))))).toBe(1))
		);
	});
});
