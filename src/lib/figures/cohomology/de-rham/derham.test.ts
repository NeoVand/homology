import { describe, expect, it } from 'vitest';
import {
	TAU,
	annulusEdges,
	annulusPos,
	annulusTris,
	conePotential,
	deRhamCochain,
	gallery,
	hiddenF,
	hiddenPQ,
	inAnnulus,
	innerLoop,
	jumps,
	loopSum,
	outerLoop,
	potU,
	potV,
	segmentAvoidsDisk,
	starR
} from './derham';
import { RING, circulation, links, ringField, ringLine, wireField } from './ampere';
import { crossings, directions, solidAngle } from './gauss';
import { F as torusF, alongA, alongB, omega } from './periods';
import {
	angleSum,
	circlePoly,
	closedCatmullRom,
	lineIntegral,
	regionIntegral,
	signedArea,
	windingNumber,
	type Vec2
} from '$lib/figures/cohomology/differential-forms/calc';

const ring = (c: Vec2, r: number, n: number, k = 1): Vec2[] =>
	Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos((TAU * k * i) / n + 0.2), c[1] + r * Math.sin((TAU * k * i) / n + 0.2)] as Vec2);

describe('the angle form: ∮ dθ = 2π · winding number', () => {
	const loops: [string, Vec2[]][] = [
		['once', closedCatmullRom(ring([0.1, 0], 1.2, 6), 60)],
		['twice', closedCatmullRom([0, 2, 4, 1, 3].map((k) => ring([0, 0], 1.3, 5)[k]), 60)],
		['not around', closedCatmullRom(ring([1.4, 0.3], 0.5, 6), 60)],
		['backwards', closedCatmullRom(ring([0, 0.1], 1.1, 6).reverse(), 60)]
	];
	for (const [name, poly] of loops) {
		it(name, () => {
			const w = windingNumber(poly, [0, 0]);
			expect(lineIntegral(poly, gallery.angle.PQ)).toBeCloseTo(TAU * w, 6);
			expect(angleSum(poly, [0, 0])).toBeCloseTo(TAU * w, 9);
		});
	}
	it('expected windings', () => {
		expect(loops.map(([, p]) => windingNumber(p, [0, 0]))).toEqual([1, 2, 0, -1]);
	});
	it('the angle form is closed (finite differences)', () => {
		const h = 1e-5;
		for (const [x, y] of [
			[0.7, 0.2],
			[-1.1, 0.9],
			[0.3, -1.6]
		]) {
			const Qx = (gallery.angle.PQ(x + h, y)[1] - gallery.angle.PQ(x - h, y)[1]) / (2 * h);
			const Py = (gallery.angle.PQ(x, y + h)[0] - gallery.angle.PQ(x, y - h)[0]) / (2 * h);
			expect(Qx - Py).toBeCloseTo(0, 6);
		}
	});
});

describe('the gallery', () => {
	const big = circlePoly([0.2, 0.1], 1.6, 800);
	const small = circlePoly([1.2, 0.9], 0.35, 400);
	const aroundA = circlePoly([-1, 0], 0.5, 600);
	const aroundB = circlePoly([1, 0], 0.5, 600);
	it('exact forms give zero around every loop', () => {
		for (const key of ['bowl', 'dipole']) {
			for (const poly of [big, small, aroundA, aroundB]) expect(lineIntegral(poly, gallery[key].PQ)).toBeCloseTo(0, 5);
		}
	});
	it('potentials are potentials', () => {
		const h = 1e-5;
		for (const key of ['bowl', 'dipole']) {
			const F = gallery[key];
			for (const [x, y] of [
				[0.6, 0.4],
				[-1.3, 0.7]
			]) {
				const fx = (F.potential!(x + h, y) - F.potential!(x - h, y)) / (2 * h);
				const fy = (F.potential!(x, y + h) - F.potential!(x, y - h)) / (2 * h);
				expect(fx).toBeCloseTo(F.PQ(x, y)[0], 5);
				expect(fy).toBeCloseTo(F.PQ(x, y)[1], 5);
			}
		}
	});
	it('−y dx + x dy picks up twice the enclosed area', () => {
		for (const poly of [big, small]) expect(lineIntegral(poly, gallery.swirl.PQ)).toBeCloseTo(2 * signedArea(poly), 9);
		expect(lineIntegral(big, gallery.swirl.PQ)).toBeCloseTo(regionIntegral(big, gallery.swirl.g), 9);
	});
	it('two vortices: +2π around a, −2π around b, 0 around both', () => {
		expect(lineIntegral(aroundA, gallery.pair.PQ)).toBeCloseTo(TAU, 5);
		expect(lineIntegral(aroundB, gallery.pair.PQ)).toBeCloseTo(-TAU, 5);
		expect(lineIntegral(circlePoly([0, 0], 2, 800), gallery.pair.PQ)).toBeCloseTo(0, 5);
	});
});

describe('Poincaré lemma: the cone construction', () => {
	it('recovers the hidden potential up to a constant on the star', () => {
		const c: Vec2 = [0, 0];
		for (const th of [0.3, 1.4, 2.8, 4.1, 5.5]) {
			for (const s of [0.2, 0.6, 0.95]) {
				const r = starR(th) * s;
				const p: Vec2 = [r * Math.cos(th), r * Math.sin(th)];
				expect(conePotential(hiddenPQ, c, p)).toBeCloseTo(hiddenF(p[0], p[1]) - hiddenF(0, 0), 8);
			}
		}
	});
	it('works from any centre in the kernel of the star (here: near the origin)', () => {
		const c: Vec2 = [0.3, -0.2];
		const p: Vec2 = [-0.9, 0.8];
		expect(conePotential(hiddenPQ, c, p)).toBeCloseTo(hiddenF(p[0], p[1]) - hiddenF(c[0], c[1]), 8);
	});
	it('the star is star-shaped (radius stays positive)', () => {
		for (let k = 0; k < 360; k++) expect(starR((TAU * k) / 360)).toBeGreaterThan(1);
	});
	it('on the annulus, straight rays from the centre can be blocked by the hole', () => {
		expect(segmentAvoidsDisk([1.2, 0], [-1.2, 0.1], 0.55)).toBe(false);
		expect(segmentAvoidsDisk([1.2, 0], [0.9, 1.0], 0.55)).toBe(true);
	});
	it('along an unblocked segment, the cone integral of dθ is the subtended angle', () => {
		const c: Vec2 = [1.2, 0];
		const p: Vec2 = [0.3, 1.4];
		expect(conePotential(gallery.angle.PQ, c, p)).toBeCloseTo(Math.atan2(1.4, 0.3), 5);
	});
});

describe('the de Rham map on the triangulated annulus', () => {
	const angle = deRhamCochain('angle').map((v) => v / TAU);
	it('edge values are 1/3, −1/6, +1/6 of a turn', () => {
		// edges in order: 01 02 03 04 12 14 15 23 25 34 35 45
		const expected = [1 / 3, -1 / 3, -1 / 6, 1 / 6, 1 / 3, -1 / 6, 1 / 6, 1 / 6, -1 / 6, 1 / 3, -1 / 3, 1 / 3];
		angle.forEach((v, i) => expect(v).toBeCloseTo(expected[i], 12));
	});
	it('closed ⇒ cocycle: the sum around every triangle is 0', () => {
		const c = deRhamCochain('angle');
		for (const ids of annulusTris) expect(loopSum(c, ids)).toBeCloseTo(0, 12);
	});
	it('the loops around the hole give one full turn', () => {
		const c = deRhamCochain('angle');
		expect(loopSum(c, innerLoop)).toBeCloseTo(TAU, 12);
		expect(loopSum(c, outerLoop)).toBeCloseTo(TAU, 12);
	});
	it('the integrated dθ is also co-closed (net flow 0 at every vertex): the harmonic, most evenly spread representative', () => {
		const c = deRhamCochain('angle');
		for (let v = 0; v < 6; v++) {
			let s = 0;
			annulusEdges.forEach(([i, j], k) => {
				if (j === v) s += c[k];
				if (i === v) s -= c[k];
			});
			expect(s).toBeCloseTo(0, 12);
		}
	});
	it('x dy is not closed: no triangle sums to 0', () => {
		const c = deRhamCochain('xdy');
		for (const ids of annulusTris) expect(Math.abs(loopSum(c, ids))).toBeGreaterThan(0.1);
	});
	it('an exact form gives a coboundary: all loop sums vanish', () => {
		const c = deRhamCochain('exact');
		expect(loopSum(c, innerLoop)).toBeCloseTo(0, 12);
		expect(loopSum(c, outerLoop)).toBeCloseTo(0, 12);
		for (const ids of annulusTris) expect(loopSum(c, ids)).toBeCloseTo(0, 12);
	});
});

describe('level curves in the gallery', () => {
	it('a line is drawn exactly where the local potential is a multiple of eps', () => {
		for (const F of Object.values(gallery)) {
			if (!F.levels) continue;
			const pot =
				F.potential ??
				(F.key === 'angle' ? (x: number, y: number) => Math.atan2(y, x) : (x: number, y: number) => Math.atan2(y, x + 1) - Math.atan2(y, x - 1));
			for (const line of F.levels)
				for (const [x, y] of line.filter((_, i) => i % 7 === 3)) {
					if (F.holes.some((h) => Math.hypot(x - h[0], y - h[1]) < 0.02)) continue;
					const v = pot(x, y) / F.eps!;
					expect(Math.abs(v - Math.round(v)), `${F.key} at ${x}, ${y}`).toBeLessThan(1e-6);
				}
		}
	});
	it('forms that are not closed have none', () => {
		for (const F of Object.values(gallery)) expect(!!F.levels).toBe(F.closed);
	});
});

describe('Mayer–Vietoris on the circle', () => {
	it('two potentials of one form differ by a constant on each overlap', () => {
		for (const f of ['angle', 'cos', 'both'] as const) {
			const [c1, c2] = jumps(f, 0.1, -0.4);
			for (const d of [146, 170, 200, 214]) expect(potV(f, d, -0.4) - potU(f, d, 0.1)).toBeCloseTo(c1, 12);
			for (const d of [-34, -10, 12, 34]) expect(potV(f, d + 360, -0.4) - potU(f, d, 0.1)).toBeCloseTo(c2, 12);
		}
	});
	it('raising the potentials moves both gaps together; c₂ − c₁ is the integral round the circle', () => {
		for (const [f, turn] of [
			['angle', 1],
			['cos', 0],
			['both', 1]
		] as const)
			for (const b of [-1, -0.5, 0, 0.3]) {
				const [c1, c2] = jumps(f, 0, b);
				expect(c1).toBeCloseTo(b, 12);
				expect(c2 - c1).toBeCloseTo(turn, 12);
			}
	});
});

describe('periods on the torus', () => {
	it('∮ along a is p and along b is q, wherever the loop lies and however ω wobbles', () => {
		for (const p of [-2, 0, 1])
			for (const q of [-1, 0, 2])
				for (const s of [0, 0.5, 1])
					for (const at of [0.1, 0.37, 0.8]) {
						expect(alongA(p, q, s, at)).toBeCloseTo(p, 10);
						expect(alongB(p, q, s, at)).toBeCloseTo(q, 10);
					}
	});
	it('ω is the differential of F', () => {
		const e = 1e-5;
		const [P, Q] = omega(1, -2, 0.8, 0.3, 0.7);
		expect((torusF(1, -2, 0.8, 0.3 + e, 0.7) - torusF(1, -2, 0.8, 0.3 - e, 0.7)) / (2 * e)).toBeCloseTo(P, 7);
		expect((torusF(1, -2, 0.8, 0.3, 0.7 + e) - torusF(1, -2, 0.8, 0.3, 0.7 - e)) / (2 * e)).toBeCloseTo(Q, 7);
	});
	it('F jumps by whole numbers across the glued sides, so its level lines join up', () => {
		expect(torusF(2, -1, 0.6, 1, 0.3) - torusF(2, -1, 0.6, 0, 0.3)).toBeCloseTo(2, 12);
		expect(torusF(2, -1, 0.6, 0.3, 1) - torusF(2, -1, 0.6, 0.3, 0)).toBeCloseTo(-1, 12);
	});
});

describe('Ampère: circulation counts links', () => {
	for (const source of ['wire', 'ring', 'solenoid'] as const)
		for (const kind of ['once', 'twice', 'back', 'beside'] as const)
			it(`${source}, ${kind}`, () => expect(circulation(source, kind)).toBeCloseTo(links[kind], source === 'ring' ? 3 : 6));
	it('up through the ring, and counterclockwise round the wire', () => {
		expect(ringField([0, 0, 0])[1]).toBeCloseTo(1 / (2 * RING), 6); // B at the centre is μ₀I/2R
		expect(wireField([1, 0, 0])[2]).toBeLessThan(0);
	});
	it('field lines of the ring close up around the wire', () => {
		const line = ringLine(0.85);
		expect(Math.min(...line.pts.map((p) => p[0]))).toBeGreaterThan(0.8);
		expect(Math.max(...line.pts.map((p) => p[0]))).toBeGreaterThan(RING + 0.2);
		const step = (i: number) => Math.hypot(line.pts[(i + 1) % 120][0] - line.pts[i][0], line.pts[(i + 1) % 120][1] - line.pts[i][1]);
		expect(line.pts).toHaveLength(120);
		expect(step(119)).toBeCloseTo(step(0), 1);
	});
});

describe('Gauss: rays through a closed surface', () => {
	const net = (c: [number, number, number]) => directions(72).map((u) => crossings(c, u).reduce((s, x) => s + x.sign, 0));
	it('inside: every ray nets 1; outside: every ray nets 0', () => {
		for (const x of [0, 0.5, 1.1, 1.5]) expect(new Set(net([x, 0, 0]))).toEqual(new Set([1]));
		for (const x of [1.85, 2.4]) expect(new Set(net([x, 0, 0]))).toEqual(new Set([0]));
	});
	it('some rays leave, come back in and leave again', () => {
		expect(Math.max(...directions(72).map((u) => crossings([1.1, 0, 0], u).length))).toBeGreaterThanOrEqual(3);
	});
	it('the integral of the solid-angle form agrees', () => {
		expect(solidAngle([0.6, 0.1, 0]) / (2 * TAU)).toBeCloseTo(1, 3);
		expect(solidAngle([2.4, 0, 0]) / (2 * TAU)).toBeCloseTo(0, 3);
	});
});

describe('the drawn annulus', () => {
	it('has the hole outside and the middle of every triangle inside', () => {
		expect(inAnnulus([0, 0])).toBe(false);
		for (const ids of annulusTris) {
			const g = [0, 1].map((k) => ids.reduce((s, v) => s + annulusPos[v][k] / 3, 0)) as Vec2;
			expect(inAnnulus(g)).toBe(true);
		}
	});
	it('x dy: each triangle sums to its signed area', () => {
		const c = deRhamCochain('xdy');
		for (const ids of annulusTris) expect(loopSum(c, ids)).toBeCloseTo(signedArea(ids.map((v) => annulusPos[v])), 12);
	});
});
