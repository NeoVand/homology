// Real proofs of the theorem of Pythagoras, from the fifth film: each is a drawing of lines, for a right-angled triangle with the legs a and b. The
// third number of a line is its colour: 0 gold (what belongs to a), 1 teal (to b), 2 violet (to c), 3 blue and 4 ivory (what helps).
export type Draw = { P: [number, number][]; E: [number, number, number][] };
type Q = [number, number];
const drawing = () => {
	const P: Q[] = [],
		E: [number, number, number][] = [];
	const at = (p: Q) => {
		const i = P.findIndex((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-6);
		if (i >= 0) return i;
		P.push(p);
		return P.length - 1;
	};
	const l = (a: Q, b: Q, c: number) => {
		E.push([at(a), at(b), c]);
	};
	const poly = (L: Q[], c: number) => L.forEach((p, i) => l(p, L[(i + 1) % L.length], c));
	return { P, E, l, poly };
};
const add = (a: Q, b: Q, k = 1): Q => [a[0] + b[0] * k, a[1] + b[1] * k];
/** the square standing outside on the side from p to q (to the right of the way) */
const out = (p: Q, q: Q): Q[] => {
	const d: Q = [q[0] - p[0], q[1] - p[1]],
		n: Q = [d[1], -d[0]];
	return [p, q, add(q, n), add(p, n)];
};
export const PROOFS: ((a: number, b: number) => Draw)[] = [
	// four triangles in a frame, one empty square
	(a, b) => {
		const d = drawing(),
			S = a + b;
		d.poly(
			[
				[a, 0],
				[S, a],
				[b, S],
				[0, b]
			],
			2
		);
		const c: Q[] = [
				[0, 0],
				[S, 0],
				[S, S],
				[0, S]
			],
			m: Q[] = [
				[a, 0],
				[S, a],
				[b, S],
				[0, b]
			];
		c.forEach((p, i) => {
			d.l(p, m[i], 4);
			d.l(m[i], c[(i + 1) % 4], 4);
		});
		return d;
	},
	// the same frame, two empty squares
	(a, b) => {
		const d = drawing(),
			S = a + b;
		d.poly(
			[
				[0, b],
				[a, b],
				[a, S],
				[0, S]
			],
			0
		);
		d.poly(
			[
				[a, a],
				[S, a],
				[S, S],
				[a, S]
			],
			1
		);
		d.l([0, 0], [a, 0], 4);
		d.l([a, 0], [S, 0], 4);
		d.l([S, 0], [S, a], 4);
		d.l([a, 0], [a, a], 4);
		d.l([a, a], [a, b], 4);
		d.l([0, 0], [0, b], 4);
		d.l([a, 0], [0, b], 2);
		d.l([a, 0], [S, a], 2);
		return d;
	},
	// Bhaskara: four triangles around the small square of the difference
	(a, b) => {
		const d = drawing(),
			c = Math.hypot(a, b),
			e: Q = [b / c, a / c],
			n: Q = [-a / c, b / c],
			K: Q[] = [[0, 0]];
		K.push(add(K[0], e, c), add(add(K[0], e, c), n, c), add(K[0], n, c));
		d.poly(K, 2);
		const I: Q[] = K.map((k, i) => {
			const q = K[(i + 1) % 4],
				ux: Q = [(q[0] - k[0]) / c, (q[1] - k[1]) / c],
				vx: Q = [-ux[1], ux[0]];
			return add(add(k, ux, (b * b) / c), vx, (a * b) / c);
		});
		I.forEach((p, i) => {
			d.l(K[i], p, 1);
			d.l(I[(i + 3) % 4], p, 0);
			d.l(p, K[(i + 1) % 4], 4);
		});
		return d;
	},
	// Garfield: half of the frame
	(a, b) => {
		const d = drawing(),
			S = a + b;
		d.l([a, 0], [S, 0], 1);
		d.l([S, 0], [S, a], 0);
		d.l([S, a], [S, S], 1);
		d.l([S, S], [b, S], 0);
		d.l([a, 0], [S, a], 2);
		d.l([S, a], [b, S], 2);
		d.l([b, S], [a, 0], 4);
		return d;
	},
	// Euclid's windmill
	(a, b) => {
		const d = drawing(),
			A: Q = [0, 0],
			B: Q = [Math.hypot(a, b), 0],
			c = B[0],
			h = (a * b) / c,
			C: Q = [(b * b) / c, h];
		d.poly(out(A, B), 2);
		d.poly(out(B, C), 0);
		d.poly(out(C, A), 1);
		const q = out(A, B),
			r = out(C, A);
		d.l(C, [C[0], 0], 4);
		d.l([C[0], 0], [C[0], -c], 4);
		d.l(C, q[3], 3);
		d.l(B, r[2], 3);
		return d;
	},
	// the height: three triangles of the same shape
	(a, b) => {
		const d = drawing(),
			c = Math.hypot(a, b),
			C: Q = [(b * b) / c, (a * b) / c],
			F: Q = [C[0], 0];
		d.l([0, 0], F, 1);
		d.l(F, [c, 0], 0);
		d.l([c, 0], C, 0);
		d.l(C, [0, 0], 1);
		d.l(C, F, 2);
		const e = 0.07 * c;
		d.l(add(F, [-e, 0]), add(F, [-e, e]), 4);
		d.l(add(F, [-e, e]), add(F, [0, e]), 4);
		return d;
	},
	// Perigal: the middle square cut through its centre into four equal pieces
	(a, b) => {
		const d = drawing(),
			A: Q = [0, 0],
			B: Q = [b, 0],
			C: Q = [b, a];
		d.l(A, B, 1);
		d.l(B, C, 0);
		d.l(C, A, 2);
		d.poly(
			[
				[0, 0],
				[b, 0],
				[b, -b],
				[0, -b]
			],
			1
		);
		d.poly(
			[
				[b, 0],
				[b + a, 0],
				[b + a, a],
				[b, a]
			],
			0
		);
		const m: Q = [b / 2, -b / 2],
			x = ((b / 2) * a) / b;
		d.l([0, m[1] - x], [b, m[1] + x], 4);
		d.l([m[0] + x, -b], [m[0] - x, 0], 4);
		return d;
	},
	// a floor of two kinds of tiles, and the tilted square on it
	(a, b) => {
		const d = drawing(),
			e: Q = [b, a],
			f: Q = [-a, b];
		for (let i = 0; i < 2; i++)
			for (let j = 0; j < 2; j++) {
				const o: Q = [i * e[0] + j * f[0], i * e[1] + j * f[1]];
				d.poly([o, add(o, [b, 0]), add(o, [b, b]), add(o, [0, b])], 1);
				d.poly([add(o, [b, 0]), add(o, [b + a, 0]), add(o, [b + a, a]), add(o, [b, a])], 0);
			}
		const z: Q = [b / 2, b / 2];
		d.poly([z, add(z, e), add(add(z, e), f), add(z, f)], 2);
		return d;
	},
	// a circle: c + a and c - a on one line, b as half of a chord
	(a, b) => {
		const d = drawing(),
			c = Math.hypot(a, b),
			n = 40;
		for (let i = 0; i < n; i++)
			d.l([c * Math.cos((2 * Math.PI * i) / n), c * Math.sin((2 * Math.PI * i) / n)], [c * Math.cos((2 * Math.PI * (i + 1)) / n), c * Math.sin((2 * Math.PI * (i + 1)) / n)], 2);
		d.l([-c, 0], [0, 0], 4);
		d.l([0, 0], [a, 0], 0);
		d.l([a, 0], [c, 0], 4);
		d.l([a, 0], [a, b], 1);
		d.l([a, 0], [a, -b], 1);
		d.l([0, 0], [a, b], 2);
		return d;
	},
	// the circle inside the triangle
	(a, b) => {
		const d = drawing(),
			c = Math.hypot(a, b),
			r = (a + b - c) / 2,
			n = 32;
		d.l([0, 0], [b, 0], 1);
		d.l([0, 0], [0, a], 0);
		d.l([b, 0], [0, a], 2);
		for (let i = 0; i < n; i++)
			d.l(
				[r + r * Math.cos((2 * Math.PI * i) / n), r + r * Math.sin((2 * Math.PI * i) / n)],
				[r + r * Math.cos((2 * Math.PI * (i + 1)) / n), r + r * Math.sin((2 * Math.PI * (i + 1)) / n)],
				4
			);
		d.l([r, r], [0, 0], 3);
		d.l([r, r], [b, 0], 3);
		d.l([r, r], [0, a], 3);
		return d;
	}
];

/** every stretch of line exactly once: lines are cut where another point lies on them, and what lies twice on the same place is drawn by the first one only */
export const tidy = ({ P, E }: Draw): Draw => {
	const R: Draw = { P, E: [] },
		seen = new Set<string>();
	for (const [i, j, c] of E) {
		const a = P[i],
			b = P[j],
			d = [b[0] - a[0], b[1] - a[1]],
			L = Math.hypot(d[0], d[1]);
		const on = P.map((p, k) => ({ k, u: ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (L * L), q: Math.abs((p[0] - a[0]) * d[1] - (p[1] - a[1]) * d[0]) / L }))
			.filter((x) => x.q < 1e-5 && x.u > -1e-6 && x.u < 1 + 1e-6)
			.sort((x, y) => x.u - y.u);
		for (let k = 1; k < on.length; k++) {
			const u = on[k - 1].k,
				v = on[k].k,
				key = u < v ? `${u},${v}` : `${v},${u}`;
			if (u === v || seen.has(key)) continue;
			seen.add(key);
			R.E.push([u, v, c]);
		}
	}
	return R;
};
