// one thing changes the number: the line is pulled across the boat
import { THREE, type Shot, words, seg, win, lerp, key, clamp, V, TAU, line, pebble, by, pond, MOON, TE, GO, VI } from '../v6/kit';
import { over } from '../v6/s_01';
import { gr, loop } from '../v6/s_06';
const w = words('more'), Y = 0.006;
type P2 = [number, number];
/** closed line around c with radius r; it breathes a little */
const ring = (c: P2, r: number, t: number, k = 1) => (u: number): P2 => { const x = TAU * u, q = r * (1 + k * (0.075 * Math.sin(2 * x + 0.6 * t) + 0.055 * Math.sin(3 * x - 0.5 * t + 1))); return [c[0] + q * Math.cos(x), c[1] + q * Math.sin(x)]; };
export const shots: Record<string, Shot> = {
	cross: {
		a: w('one thing') - 0.4, b: w("so the number doesn't") - 0.35,
		make(s) {
			const on = w('one thing') - 0.1, pu = w('you can pull the path') - 0.1, mo = w('for a moment') + 0.1, ex = w('exactly where the lamp') + 0.3, no = w("doesn't know where to") - 0.1, ri = w('and right after that') - 0.1, df = w('is a different one'), was = w('it was one and') - 0.1, now = w("and now it's zero") - 0.1, P = pond({ bench: false, tree: false }), th = line(s, () => {}, 'gold', { width: 2.5, halo: 15, waves: 3, order: 45, depth: false }, 900), dot = pebble(V(), 'ivory' as any, 0.10, 4); s.add(P.g, dot); over(dot, 46);
			/* the left side of the line is drawn over the boat, to the right; at EX it lies exactly over the lamp, and so does the light; there both wait */ const EX = ex + 0.1, GO2 = ri + 0.1, HOME = GO2 + 2.3, z = (t: number) => (t < EX ? 0.5 * seg(t, pu, EX) : t < GO2 ? 0.5 : 0.5 + 0.5 * seg(t, GO2, HOME));
			const c1: P2 = [1.62, 0.42], F = (t: number) => { const q = z(t), rr = 1.12; return (u: number): P2 => { const x = TAU * u, A = ring([0, 0], 2.05, t, 1)(u), B = ring(c1, rr, t, 1)(u); /* first the left side alone is pulled, then the rest follows */ const L = 0.5 - 0.5 * Math.cos(x), k = clamp(q * 2) * L * L * (1 - clamp(q * 2 - 1)) + clamp(q * 2 - 1), T: P2 = q <= 0.5 ? [0, 0] : B; if (q <= 0.5) { const e = clamp(q * 2) * Math.exp(-(((u - 0.5) / 0.135) ** 2)); const O = ring([0, 0], 2.05, t, 1)(0.5); void T; return [A[0] - O[0] * e, A[1] - O[1] * e]; } const e0 = Math.exp(-(((u - 0.5) / 0.135) ** 2)), O = ring([0, 0], 2.05, t, 1)(0.5), M: P2 = [A[0] - O[0] * e0, A[1] - O[1] * e0], h = q * 2 - 1; void k; return [M[0] + (B[0] - M[0]) * h, M[1] + (B[1] - M[1]) * h]; }; };
			/* the light runs around; it is at the middle of the left side when the line lies over the lamp */ const v = 0.17, U0 = (t: number) => { const a = 0.5 - v * (EX - t); if (t < EX - 1) return a; if (t < EX) { const q = (EX - t) / 1; return 0.5 - v * (q * q * (2 - q)) * 1 ; } if (t < GO2) return 0.5; const q = t - GO2; return 0.5 + v * (q < 1 ? q * q * (2 - q) : q); };
			const num = (n: string, i: number, o?: number) => s.tex(n, { x: 960, y: 1150, s: 150, c: n === '?' ? GO : TE, in: [i, 0.5], out: o ? [o, 0.35] : undefined }), N = [num('1', s.a + 0.5, no - 0.2), num('?', no + 0.15, df - 1.0), num('0', df - 0.6)], cap = s.word('winding number', { x: 960, y: 1270, s: 46, in: [s.a + 0.6, 0.6] });
			/* where the lamp would point at the moment t; and softly: the mean over half a second to both sides, so that the boat never turns with a jerk when the light passes right over it */ const nearAt = (r: number) => 1 - clamp((r - 0.1) / 0.55), point = (t: number) => { const [x, y] = F(t)(((U0(t) % 1) + 1) % 1), r = Math.hypot(x, y);
				const near = nearAt(r), gro = Math.sin(2.1 * (t - EX)) * 0.9 * seg(t, EX, EX + 0.7), a = r > 0.02 ? Math.atan2(y, x) : 0, hold = t > EX - 0.35 && t < GO2 + 0.35 ? 1 : 0; /* before: it points to the left (π); after: to the side where the line has gone */ const a2 = lerp(Math.PI, 0.25, seg(t, GO2 - 0.2, GO2 + 0.9)) + gro * (1 - seg(t, GO2 - 0.3, GO2 + 0.6)), am = hold || near > 0.4 ? a2 : a; const da = Math.atan2(Math.sin(am - a), Math.cos(am - a)), aa = a + da * clamp(near * 1.6); return aa; };
			const soft = (t: number) => { let p = point(t - 1.1), u = p, S = 0, W2 = 0; for (let i = 0; i <= 66; i++) { const h = -1.1 + i / 30, a = point(t + h); u += Math.atan2(Math.sin(a - p), Math.cos(a - p)); p = a; const w = Math.exp(-((h / 0.52) ** 2)); S += w * u; W2 += w; } return S / W2; }; if (typeof window !== 'undefined') (window as any).crossAt = soft;
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.75, s.b - 0.05), k = seg(t, s.a, s.a + 1.0) * end; s.orbit(lerp(-6, 9, seg(t, s.a - 4, s.b + 4)), lerp(54, 47, seg(t, s.a, s.b)), lerp(17.4, 16.4, seg(t, pu, ex)), [0, 0, 0], [0, -20]); const f = F(t), u = ((U0(t) % 1) + 1) % 1, [x, y] = f(u), r = Math.hypot(x, y); /* the lamp follows the light; right over it, it does not know where to point: it gropes to one side and to the other, and the beam grows short and weak */
				const near = nearAt(r), aa = soft(t);
				P.at(t, { k, boat: { a: aa, lamp: k * (1 - 0.55 * near), len: Math.max(0.9, r - 0.25) }, dim: 0.35, moon: MOON }); th.lay((q: number, o: THREE.Vector3) => { const [b, c] = f(q % 1); return o.set(b, Y, -c); }); th.mesh.visible = k > 0.003; th.at(t, 1, 1.05 * k); dot.position.copy(gr(x, y, Y + 0.02)); dot.fade(k); for (const n of [...N, cap]) n.o = end; N[0].k = 1 + 0.12 * win(t, on, on + 1, 0.3); void mo; void was; void now; void loop; void VI; void by; void key;
			});
		}
	}
};
