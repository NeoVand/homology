import { describe, expect, it } from 'vitest';
import { angleDefects, countCells, eulerCharacteristic, icosphere, kneadSphere, kneadTorus, sum, torusGrid, vertexAreas, type TriMesh } from './mesh';
import * as lattice from './lattice';
import * as slice from './slice';
import { indexAround, isSphere, normalAt, roots, toSurface, vec, zeros as combZeros, type Field } from './comb';
import { circleLoop, fieldAngle, indexAtInfinity, indexOf, windingAlong, type Zero, type ZeroKind } from './fields';
import {
	angleSum,
	circulation,
	closedSpline,
	east,
	fromAngles,
	phaseMismatch,
	phaseTip,
	sectionValue,
	sectionZeros,
	sphericalArea,
	turningNumber,
	wuYang,
	type V3
} from './geometry';

const TAU = 2 * Math.PI;

describe('discrete Gauss–Bonnet: total angle defect = 2πχ', () => {
	it('regular solids (Descartes): every convex polyhedron has total defect 4π', () => {
		// cube: 8 vertices, 3 right angles each
		expect(8 * (TAU - 3 * (Math.PI / 2))).toBeCloseTo(4 * Math.PI, 12);
		// tetrahedron, octahedron, icosahedron, dodecahedron
		expect(4 * (TAU - 3 * (Math.PI / 3))).toBeCloseTo(4 * Math.PI, 12);
		expect(6 * (TAU - 4 * (Math.PI / 3))).toBeCloseTo(4 * Math.PI, 12);
		expect(12 * (TAU - 5 * (Math.PI / 3))).toBeCloseTo(4 * Math.PI, 12);
		expect(20 * (TAU - 3 * ((3 * Math.PI) / 5))).toBeCloseTo(4 * Math.PI, 12);
	});
	it('icospheres at every level: χ = 2 and defects sum to 4π', () => {
		for (const level of [0, 1, 2, 3, 4]) {
			const m = icosphere(level);
			expect(eulerCharacteristic(m)).toBe(2);
			expect(sum(angleDefects(m))).toBeCloseTo(4 * Math.PI, 9);
		}
	});
	it('a wildly kneaded and dented sphere still has total defect exactly 4π', () => {
		const base = icosphere(4);
		const pos = new Float64Array(base.pos.length);
		kneadSphere(base.pos, pos, {
			R: 1.42,
			depth: 0.85,
			t: 3.7,
			bumps: [
				{ at: [0, 1, 0], amp: 0.42, width: 0.24 },
				{ at: [1, 0, 0], amp: -0.31, width: 0.24 },
				{ at: [0, 0, 1], amp: 0.42, width: 0.24 }
			]
		});
		const m: TriMesh = { pos, tri: base.tri };
		const d = angleDefects(m);
		expect(sum(d)).toBeCloseTo(4 * Math.PI, 8);
		// … even though the curvature now takes both signs
		expect(Math.min(...d)).toBeLessThan(0);
		expect(Math.max(...d)).toBeGreaterThan(0);
	});
	it('tori (plain and bumpy): χ = 0 and defects sum to 0', () => {
		const g = torusGrid(96, 40);
		const pos = new Float64Array(g.uv.length * 1.5);
		for (const bumps of [[], [{ at: [1, 2, 0] as [number, number, number], amp: 0.8, width: 0.4 }]]) {
			kneadTorus(g.uv, pos, { R: 1.42, r: 0.6, depth: 0.85, t: 2.9, bumps });
			const m: TriMesh = { pos, tri: g.tri };
			expect(eulerCharacteristic(m)).toBe(0);
			expect(Math.abs(sum(angleDefects(m)))).toBeLessThan(1e-8);
		}
	});
	it('the round torus: positive curvature outside, negative inside, cancelling', () => {
		const g = torusGrid(120, 60);
		const pos = new Float64Array(g.uv.length * 1.5);
		kneadTorus(g.uv, pos, { R: 1.6, r: 0.6, depth: 0, t: 0, bumps: [] });
		const d = angleDefects({ pos, tri: g.tri });
		let pos_ = 0;
		let neg = 0;
		d.forEach((x) => (x > 0 ? (pos_ += x) : (neg += x)));
		// ∫ K dA over the outer half = ∫cos v du dv over |v| < π/2 = 2π · 2 = 4π
		expect(pos_).toBeCloseTo(4 * Math.PI, 1);
		expect(neg).toBeCloseTo(-4 * Math.PI, 1);
	});
	it('the figure shows as many triangles as its caption says', () => {
		const [ball, g] = [icosphere(5), torusGrid(200, 72)];
		expect(countCells(ball.pos.length / 3, ball.tri)).toEqual({ V: 10242, E: 30720, F: 20480 });
		expect(countCells(g.uv.length / 2, g.tri)).toEqual({ V: 14400, E: 43200, F: 28800 });
	});
	it('kneading never folds a surface up: the sphere stays star-shaped, the tube neither pinches off nor closes its middle', () => {
		// as strongly as the slider goes, over a minute
		const [ball, g] = [icosphere(3), torusGrid(60, 24)];
		const [p, q] = [new Float64Array(ball.pos.length), new Float64Array(g.uv.length * 1.5)];
		let [thin, middle, tube] = [9, 9, 9];
		for (let t = 0; t < 120; t += 0.7) {
			kneadSphere(ball.pos, p, { R: 1.42, depth: 0.85, t, bumps: [] });
			for (let i = 0; i < p.length; i += 3) thin = Math.min(thin, Math.hypot(p[i], p[i + 1], p[i + 2]));
			kneadTorus(g.uv, q, { R: 1.42, r: 0.6, depth: 0.85, t, bumps: [] });
			for (let i = 0; i < q.length; i += 3) {
				const out = Math.hypot(q[i], q[i + 2]);
				middle = Math.min(middle, out);
				tube = Math.min(tube, Math.hypot(out - 1.42, q[i + 1]));
			}
		}
		expect(thin).toBeGreaterThan(0.45);
		expect(middle).toBeGreaterThan(0.12);
		expect(tube).toBeGreaterThan(0.1);
	});
	it('ten pulls or ten pushes at one place do not break it either', () => {
		const [ball, g] = [icosphere(3), torusGrid(100, 36)];
		const [p, q] = [new Float64Array(ball.pos.length), new Float64Array(g.uv.length * 1.5)];
		let [thin, middle, tube] = [9, 9, 9];
		for (const amp of [0.5, -0.375])
			for (let k = 0; k < 24; k++) {
				const [t, a] = [1.7 * k, (k * Math.PI) / 4];
				const ten = (at: [number, number, number], width: number) => Array.from({ length: 10 }, () => ({ at, amp, width }));
				kneadSphere(ball.pos, p, { R: 1.42, depth: 0.85, t, bumps: ten([Math.cos(a), 0, Math.sin(a)], 0.24) });
				for (let i = 0; i < p.length; i += 3) thin = Math.min(thin, Math.hypot(p[i], p[i + 1], p[i + 2]));
				kneadTorus(g.uv, q, { R: 1.42, r: 0.6, depth: 0.85, t, bumps: ten([a, 3 * a, 0], 0.26) });
				for (let i = 0; i < q.length; i += 3) {
					const out = Math.hypot(q[i], q[i + 2]);
					middle = Math.min(middle, out);
					tube = Math.min(tube, Math.hypot(out - 1.42, q[i + 1]));
				}
			}
		expect(thin).toBeGreaterThan(0.17);
		expect(middle).toBeGreaterThan(0.12);
		expect(tube).toBeGreaterThan(0.1);
	});
	it('defect / area approximates K = 1/R² on a round sphere', () => {
		const m = icosphere(4);
		const R = 2;
		const pos = m.pos.map((x) => x * R);
		const d = angleDefects({ pos, tri: m.tri });
		const A = vertexAreas({ pos, tri: m.tri });
		// an inscribed polyhedron has slightly less area than the sphere
		expect(sum(A) / (4 * Math.PI * R * R)).toBeGreaterThan(0.995);
		expect(sum(A) / (4 * Math.PI * R * R)).toBeLessThan(1);
		const k = d[100] / A[100];
		expect(k).toBeGreaterThan(0.2);
		expect(k).toBeLessThan(0.3);
	});
});

describe('indices of zeros of vector fields', () => {
	const kinds: ZeroKind[] = ['source', 'sink', 'centre', 'saddle', 'dipole', 'monkey'];
	it('the winding number around a single zero is its index', () => {
		for (const kind of kinds) {
			const Z: Zero[] = [{ x: 0.3, y: -0.2, kind }];
			const w = windingAlong((x, y) => fieldAngle(Z, x, y), circleLoop(0.3, -0.2, 0.5));
			expect(Math.round(w)).toBe(indexOf[kind]);
			expect(Math.abs(w - Math.round(w))).toBeLessThan(1e-9);
		}
	});
	it('a loop around several zeros counts the sum of their indices; a loop around none counts 0', () => {
		const Z: Zero[] = [
			{ x: -1, y: 0, kind: 'source' },
			{ x: 1, y: 0, kind: 'saddle' },
			{ x: 0, y: 1.5, kind: 'dipole' }
		];
		const ang = (x: number, y: number) => fieldAngle(Z, x, y);
		expect(Math.round(windingAlong(ang, circleLoop(0, 0, 5)))).toBe(1 - 1 + 2);
		expect(Math.round(windingAlong(ang, circleLoop(-1, 0, 0.4)))).toBe(1);
		expect(Math.round(windingAlong(ang, circleLoop(0, -3, 0.8)))).toBe(0);
	});
	it('on the sphere the zero at infinity always tops the total up to χ(S²) = 2', () => {
		for (const w of [-3, -1, 0, 1, 2, 5]) expect(w + indexAtInfinity(w)).toBe(2);
	});
});

describe('the combed sphere and torus', () => {
	const fields: Field[] = ['spin', 'flow', 'dipole', 'octa', 'around', 'wind'];
	it('the field vanishes at every marked zero, and turns there as often as its index says', () => {
		for (const f of fields)
			for (const z of combZeros[f]) {
				expect(Math.hypot(...toSurface(f, z.p).map((x, i) => x - z.p[i]))).toBeLessThan(1e-9);
				expect(Math.hypot(...vec(f, z.p))).toBeLessThan(1e-9);
				expect(indexAround(f, z.p)).toBeCloseTo(z.index, 6);
			}
	});
	it('the indices add up to χ, and there are no other zeros', () => {
		for (const f of fields) {
			expect(combZeros[f].reduce((s, z) => s + z.index, 0)).toBe(isSphere(f) ? 2 : 0);
			for (const { p } of roots(f, 4000)) {
				const near = Math.min(9, ...combZeros[f].map((z) => Math.hypot(z.p[0] - p[0], z.p[1] - p[1], z.p[2] - p[2])));
				if (near > 0.12) expect(Math.hypot(...vec(f, p))).toBeGreaterThan(0.001);
			}
		}
	});
	it('the fields are tangent to the surface; sources let the field out and sinks take it in', () => {
		for (const f of fields)
			for (const { p } of roots(f, 300)) {
				const v = vec(f, p);
				const n = normalAt(f, p);
				expect(Math.abs(v[0] * n[0] + v[1] * n[1] + v[2] * n[2])).toBeLessThan(1e-9);
			}
		for (const f of fields)
			for (const z of combZeros[f]) {
				if (z.type !== 'source' && z.type !== 'sink') continue;
				const n = normalAt(f, z.p);
				const a = Math.abs(n[1]) < 0.9 ? [0, 0.04, 0] : [0.04, 0, 0];
				const q = toSurface(f, [z.p[0] + a[0], z.p[1] + a[1], z.p[2] + a[2]]);
				const v = vec(f, q);
				const out = v[0] * (q[0] - z.p[0]) + v[1] * (q[1] - z.p[1]) + v[2] * (q[2] - z.p[2]);
				expect(Math.sign(out)).toBe(z.type === 'source' ? 1 : -1);
			}
	});
	it('the field with 26 zeros is the triangulation field of an octahedron: 6 − 12 + 8', () => {
		const by = (type: string) => combZeros.octa.filter((z) => z.type === type).length;
		expect([by('source'), by('saddle'), by('sink')]).toEqual([6, 12, 8]);
	});
});

describe('the flow of a triangulation', () => {
	const winding = ([x, y]: [number, number]) =>
		windingAlong((a, b) => {
			const [u, v] = lattice.flow(a, b);
			return Math.atan2(v, u);
		}, circleLoop(x, y, 0.05));
	it('has index +1 at the vertices, −1 at the edges and +1 at the faces, and is downhill all the way', () => {
		expect(Math.round(winding([0, 0]))).toBe(1);
		for (const m of lattice.midpoints) expect(Math.round(winding(m))).toBe(-1);
		for (const c of lattice.centres) expect(Math.round(winding(c))).toBe(1);
		for (const p of [...lattice.midpoints, ...lattice.centres, ...lattice.neighbours]) expect(Math.hypot(...lattice.flow(...p))).toBeLessThan(1e-9);
		expect(lattice.height(0, 0)).toBeCloseTo(3, 12);
		expect(lattice.height(...lattice.midpoints[1])).toBeCloseTo(-1, 12);
		expect(lattice.height(...lattice.centres[1])).toBeCloseTo(-1.5, 12);
		for (let k = 0; k < 24; k++) {
			const s = lattice.streamline(((k + 0.5) * Math.PI) / 12).map((p) => lattice.height(...p));
			expect(s.every((v, i) => !i || v < s[i - 1])).toBe(true);
			expect(s[s.length - 1]).toBeLessThan(-1.2);
		}
	});
});

describe('slices of a surface', () => {
	it('the slice at angle θ has the curvature of Euler’s formula, between k₂ and k₁', () => {
		const h = 1e-3;
		for (const [k1, k2] of Object.values(slice.shapes))
			for (let j = 0; j <= 12; j++) {
				const th = (j * Math.PI) / 12;
				const y = (s: number) => slice.height(k1, k2, s * Math.cos(th), s * Math.sin(th));
				const kk = slice.normalCurvature(k1, k2, th);
				// the slope is 0 at p, so the curvature is the second derivative
				expect((y(h) + y(-h) - 2 * y(0)) / (h * h)).toBeCloseTo(kk, 6);
				expect(kk).toBeLessThanOrEqual(k1 + 1e-12);
				expect(kk).toBeGreaterThanOrEqual(k2 - 1e-12);
			}
	});
	it('the fitting circle passes through p, has radius 1/|k| and touches the slice to second order', () => {
		for (const k of [1.1, 0.4, -0.75, 0]) {
			expect(slice.fittingCircle(k, 0)[1]).toBeCloseTo(0, 12);
			for (const s of [0.3, 1, 1.9]) {
				const [x, y] = slice.fittingCircle(k, s);
				if (k) expect(Math.hypot(x, y - 1 / k)).toBeCloseTo(1 / Math.abs(k), 9);
				else expect(y).toBe(0);
			}
			const [x, y] = slice.fittingCircle(k, 0.02);
			expect(Math.abs(y - (k * x * x) / 2)).toBeLessThan(1e-6);
		}
	});
	it('K is positive on the ball and the egg, zero on the cylinder and negative on the saddle', () => {
		const K = Object.fromEntries(Object.entries(slice.shapes).map(([n, [a, b]]) => [n, Math.sign(a * b)]));
		expect(K).toEqual({ ball: 1, egg: 1, cylinder: 0, saddle: -1 });
	});
});

describe('angle excess of geodesic triangles', () => {
	it('the octant triangle has three right angles and area π/2 = 4π/8', () => {
		const A: V3 = [1, 0, 0];
		const B: V3 = [0, 1, 0];
		const C: V3 = [0, 0, 1];
		expect(angleSum(A, B, C)).toBeCloseTo((3 * Math.PI) / 2, 12);
		expect(sphericalArea(A, B, C)).toBeCloseTo(Math.PI / 2, 12);
	});
	it('excess = area for many random triangles (Girard / Gauss)', () => {
		let s = 7;
		const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
		for (let k = 0; k < 200; k++) {
			const P = () => fromAngles(rnd() * TAU, Math.asin(2 * rnd() - 1));
			const A = P();
			const B = P();
			const C = P();
			const area = sphericalArea(A, B, C);
			if (area < 1e-3 || area > 2 * Math.PI - 1e-3) continue;
			expect(angleSum(A, B, C) - Math.PI).toBeCloseTo(area, 8);
		}
	});
	it('tiny triangles are almost flat (angle sum → π)', () => {
		const A = fromAngles(0, 0);
		const B = fromAngles(0.001, 0);
		const C = fromAngles(0, 0.001);
		expect(angleSum(A, B, C) - Math.PI).toBeLessThan(1e-5);
	});
});

describe('turning number of closed curves', () => {
	it('an oval turns once, a figure eight zero times, a doubly-looped curve twice', () => {
		const oval = closedSpline([
			[0, 0],
			[3, -1],
			[5, 1],
			[3, 3],
			[0, 2]
		]);
		expect(Math.round(turningNumber(oval))).toBe(1);
		const eight = Array.from({ length: 400 }, (_, k) => {
			const t = (TAU * k) / 400;
			return [Math.sin(t), Math.sin(t) * Math.cos(t)] as [number, number];
		});
		expect(Math.round(turningNumber(eight))).toBe(0);
		const limacon = Array.from({ length: 400 }, (_, k) => {
			const t = (TAU * k) / 400;
			const r = 0.5 + Math.cos(t);
			return [r * Math.cos(t), r * Math.sin(t)] as [number, number];
		});
		expect(Math.round(turningNumber(limacon))).toBe(2);
		// clockwise traversal turns −1 times
		expect(Math.round(turningNumber([...oval].reverse()))).toBe(-1);
	});
});

describe('the monopole', () => {
	it('A_N − A_S is the gradient of 2gφ, and the patch mismatch carries the whole flux 4πg', () => {
		const g = 0.5;
		const r = 1.3;
		const th = Math.PI / 2;
		const { AN, AS, diff } = wuYang(g, r, th);
		expect(diff).toBeCloseTo((2 * g) / (r * Math.sin(th)), 12);
		// Stokes on each cap: ∮A_N over the equator = flux through the north cap, −∮A_S = flux through the south cap
		const north = circulation(AN, r, th);
		const south = -circulation(AS, r, th);
		expect(north + south).toBeCloseTo(4 * Math.PI * g, 12);
		expect(north).toBeCloseTo(2 * Math.PI * g, 12);
	});
	it('the transition phase closes up exactly when n is an integer', () => {
		for (const n of [-2, -1, 0, 1, 3]) expect(phaseMismatch(n)).toBeLessThan(1e-12);
		expect(phaseMismatch(0.5)).toBeCloseTo(Math.PI, 12);
		expect(phaseMismatch(1.25)).toBeCloseTo(Math.PI / 2, 12);
	});
});

describe('the phase around the equator', () => {
	it('runs east: anticlockwise seen from above', () => {
		const [a, b] = [east(0), east(0.1)];
		// the turn from a to b about the y-axis (up) is positive
		expect(a[2] * b[0] - a[0] * b[2]).toBeGreaterThan(0);
	});
	it('the arrow comes home as it left exactly when n is whole; a half-integer brings it home reversed', () => {
		const gap = (n: number) => Math.hypot(...phaseTip(n, TAU, 1.6, 0.25).map((x, i) => x - phaseTip(n, 0, 1.6, 0.25)[i]));
		for (const n of [-3, -1, 0, 1, 2]) expect(gap(n)).toBeLessThan(1e-12);
		expect(gap(0.5)).toBeCloseTo(0.5, 12);
		expect(gap(0.95)).toBeGreaterThan(0.07);
	});
	it('the Chern numbers of the example: a section 1 in the south turns n times in the north; 1/w turns −1 times', () => {
		const turns = (f: (a: number) => [number, number]) =>
			windingAlong((x, y) => {
				const [u, v] = f(Math.atan2(y, x));
				return Math.atan2(v, u);
			}, circleLoop(0, 0, 1));
		for (const n of [-2, 0, 3]) expect(turns((a) => [Math.cos(n * a), Math.sin(n * a)])).toBeCloseTo(n, 9);
		// (1, z) = (1/w)·(w, 1), and |w|²·(1/w) is the conjugate of w
		expect(turns((a) => [Math.cos(a), -Math.sin(a)])).toBeCloseTo(-1, 9);
	});
});

describe('sections of line bundles over the circle', () => {
	it('a Möbius section satisfies s(2π) = −s(0) and always has an odd number of zeros', () => {
		const trials = [
			[1, 1, 1, 1, 1, 1],
			[0.5, 0.8, 0.9, 0.7, 0.6, 0.4],
			[1, -1, 1, -1, 1, -1],
			[0.2, 0.9, -0.3, 0.4, 0.8, 0.6]
		];
		for (const v of trials) {
			expect(sectionValue(v, true, TAU)).toBeCloseTo(-sectionValue(v, true, 0), 12);
			expect(sectionZeros(v, true).length % 2).toBe(1);
		}
	});
	it('a cylinder section can avoid zero, and generic ones have an even number of zeros', () => {
		expect(sectionZeros([1, 1, 1, 1, 1, 1], false).length).toBe(0);
		expect(sectionZeros([1, 0.5, -0.4, -0.6, 0.3, 0.9], false).length % 2).toBe(0);
		expect(sectionValue([0.3, 1, 2, 1, 0.5, 0.2], false, TAU)).toBeCloseTo(0.3, 12);
	});
});

describe('the turning-number figure presets', () => {
	it('have the turning numbers the text claims (screen y down, so anticlockwise is negative)', async () => {
		const { turningPresets } = await import('./presets');
		const vis = (pts: [number, number][]) => -Math.round(turningNumber(closedSpline(pts, 36)));
		expect(vis(turningPresets.bean)).toBe(1);
		expect(vis(turningPresets.eight)).toBe(0);
		expect(vis(turningPresets.loop)).toBe(2);
	});
});
