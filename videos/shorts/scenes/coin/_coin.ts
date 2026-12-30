// the coin that turns twice: a puzzle, its reason, an exam with five wrong answers, and the rope around the Earth once more
import { THREE, type Shot, words, seg, win, lerp, key, clamp, V, TAU, line, straight, pebble, by, chain, GO, TE, VI, RO } from '../v6/kit';
import { solid } from '../v5/wheel';
import { Earth, picture } from '../v5/globe';
import { arcOf } from '../v6/s_02';
import { way as dent, edge } from '../v6/s_12';
const w = words('coin'), PI = Math.PI;
/** a coin seen from the front: a disc with a raised, ribbed rim, and an arrow on it that shows how far it has turned */
function coin(s: any, r: number, tint: any, o: { arrow?: boolean; order?: number } = {}) {
	const g = new THREE.Group(), O = o.order ?? 3, d = solid(new THREE.CylinderGeometry(r * 0.985, r * 0.985, 0.10, 160).rotateX(PI / 2), tint, { base: 0.26, rim: 0.5, shine: 0.6, order: O }), in_ = solid(new THREE.TorusGeometry(r * 0.80, r * 0.012, 12, 180), tint, { base: 0.5, rim: 0.4, shine: 0.7, order: O + 0.1 }), rm = solid(new THREE.TorusGeometry(r * 0.955, r * 0.045, 20, 200), tint, { base: 0.42, rim: 0.6, shine: 0.9, order: O + 0.1 }), n = 60, P = Array.from({ length: n }, (_, i) => { const a = (TAU * i) / n; return [V(r * 0.86 * Math.cos(a), r * 0.86 * Math.sin(a), 0.06), V(r * 0.90 * Math.cos(a), r * 0.90 * Math.sin(a), 0.06)]; }); void P; rm.position.z = 0.05; in_.position.z = 0.055; g.add(d, rm, in_); const L = o.arrow === false ? [] : [chain([V(0, -0.52 * r, 0.12), V(0, 0.55 * r, 0.12)], false, { width: 3.4, halo: 14, tint: 'ivory' as any, order: O + 0.4, depth: false }), chain([V(-0.24 * r, 0.27 * r, 0.12), V(0, 0.55 * r, 0.12), V(0.24 * r, 0.27 * r, 0.12)], false, { width: 3.4, halo: 14, tint: 'ivory' as any, order: O + 0.4, depth: false })]; L.forEach((l) => g.add(l.mesh)); s.add(g);
	return { g, at(t: number, x: number, y: number, turn: number, k: number) { g.position.set(x, y, 0); g.rotation.z = -turn; g.visible = k > 0.003; d.fade(k); rm.fade(k); in_.fade(k); L.forEach((l) => l.at(t, k)); } };
}
/** starts and stops softly */ const glide = (x: number, e = 0.10) => { x = clamp(x); return (x < e ? (x * x) / (2 * e) : x > 1 - e ? 1 - e - (1 - x) ** 2 / (2 * e) : x - e / 2) / (1 - e); };
export const shots: Record<string, Shot> = {
	coin: {
		a: w("here's a little puzzle") - 0.4, b: w('one turn because') - 0.35,
		make(s) {
			const sm = w('exactly the same') - 0.1, ro = w('and the other one rolls') + 0.3, re = w('back where it started', true) - 0.1, ho = w('how often does it turn') - 0.1, on = w("i'd say once") - 0.1, ey = w('then keep an eye') - 0.1, hf = w('halfway around') - 0.1, up = w('already pointing up') + 0.1, tw = w('it has turned twice') + 0.2, r = 0.86, C = V(0, 0, 0), X = 960;
			const A = coin(s, r, 'gold', { arrow: false }), B = coin(s, r, 'teal', { order: 5 }), gh = [1, 2, 3].map(() => coin(s, r, 'teal', { order: 4 })), path = line(s, arcOf(C, 2 * r, PI / 2, PI / 2 - TAU), 'blue', { width: 1.4, halo: 9, waves: 2, order: 2 }, 220), q = s.tex('?', { x: X, y: 1160, s: 190, c: GO, in: [ho, 0.6], out: [on - 0.2, 0.3] }), q1 = s.tex('1\\,?', { x: X, y: 1160, s: 170, in: [on, 0.5], out: [ey + 0.4, 0.4] }), num = s.live((t) => { const n = phi(t) / PI; return `${n > 1.985 ? 2 : n > 0.985 ? (Math.floor(n * 2 + 0.03) / 2 === 1.5 ? '1\\tfrac12' : 1) : n > 0.485 ? '\\tfrac12' : 0}`; }, { x: X, y: 1140, s: 170, c: TE, in: [ey + 0.9, 0.5] }), cap = s.live((t) => { const n = phi(t) / PI; return n > 0.485 && n < 1.485 ? '\\text{turn}' : '\\text{turns}'; }, { x: X, y: 1290, s: 58, in: [ey + 0.9, 0.5] });
			const T2 = ey + 1.0, TH = up, TE2 = tw; function phi(t: number) { if (t < ey) return TAU * glide((t - ro) / (re - ro)) * (t < ey ? 1 : 0); return t < TH + 0.35 ? PI * glide((t - T2) / (TH - T2)) : PI + PI * glide((t - TH - 0.35) / (TE2 - TH - 0.35)); }
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.75, s.b - 0.05), k = seg(t, s.a, s.a + 0.9) * end; s.orbit(lerp(-9, 7, seg(t, s.a - 2, s.b + 2)), lerp(7, 3, seg(t, s.a, s.b)), 14, [0, 0, 0]); const f = phi(t), p = V(C.x + 2 * r * Math.sin(f), C.y + 2 * r * Math.cos(f)); A.at(t, C.x, C.y, 0, k); B.at(t, p.x, p.y, 2 * f, k * (1 + 0)); path.at(t, seg(t, s.a + 0.6, s.a + 2.2), 0.55 * k);
				/* where it has been: quarter by quarter, with its arrow */ gh.forEach((h, i) => { const a = ((i + 1) * PI) / 2, z = t > ey ? seg(f, a + 1.06, a + 1.40) : 0; h.at(t, C.x + 2 * r * Math.sin(a), C.y + 2 * r * Math.cos(a), 2 * a, 0.34 * z * k); }); for (const x of [q, q1, num, cap]) x.o = end; num.k = 1 + 0.10 * win(t, tw, tw + 1.0, 0.35); void sm; void hf;
			});
		}
	},
	/* one turn for the length of the road, and one more because the road goes around once */
	road: {
		a: w('one turn because') - 0.4, b: w('in 1982') - 0.35,
		make(s) {
			const ln = w('as long as its own') - 0.1, mo = w('and one more because') - 0.1, ar = w('goes around once', true) + 0.1, st = w('on a straight road') - 0.1, ms = w('would be missing') - 0.1, r = 0.80, L = TAU * r, B = coin(s, r, 'teal', { order: 5 }), rd = line(s, () => {}, 'gold', { width: 3, halo: 17, waves: 2, order: 3 }, 320), X = 960, n1 = s.tex(`\\p{a}{1}\\p{b}{\\;+\\;\\textcolor{${GO}}{1}}\\p{c}{\\;=\\;2}`, { x: 690, y: 955, s: 112, a: 'l', parts: { a: [s.a + 1.6, 0.6], b: [mo + 0.6, 0.6], c: [ar, 0.6] }, out: [st + 0.2, 0.4] } as any), n2 = s.tex('1', { x: X, y: 955, s: 112, in: [st + 1.0, 0.5] });
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.75, s.b - 0.05), k = seg(t, s.a, s.a + 0.7) * end; s.orbit(0, 0, 14, [0, 0, 0], [0, -30]); const q = glide((t - s.a - 0.7) / (ln + 0.6 - s.a - 0.7)), bend = seg(t, mo + 0.1, ar - 0.1) * (1 - seg(t, st, st + 1.3)), kap = bend / r, y0 = lerp(-0.25, 1.52, bend);
				/* the road from its middle to both sides; the coin stands on it, outside */ const P = (l: number, h = 0) => { const a = l * kap, z = 1 / Math.max(kap, 1e-5); return kap < 1e-4 ? V(l, y0 + h, 0) : V(Math.sin(a) * (z + h), y0 - z + Math.cos(a) * (z + h), 0); }; rd.lay((x: number, o: THREE.Vector3) => o.copy(P((x - 0.5) * L))); rd.at(t, seg(t, s.a, s.a + 0.7), k); const l = (q - 0.5) * L, c = P(l, r), tu = q * TAU + (l + L / 2) * kap - 0.5 * L * kap; B.at(t, c.x, c.y, tu, k); n1.o = end; n2.o = end; void ms; void X;
			});
		}
	},
	sat: {
		a: w('in 1982') - 0.4, b: w("and that's our rope") - 0.35,
		make(s) {
			const ex = w('in the sat') - 0.1, th = w('three times as wide') - 0.2, fi = w('there were five answers') - 0.1, wr = w('all five of them') + 0.1, sc = w('three hundred thousand') - 0.1, rg = w('the right answer is') + 0.2, w3 = w('three turns for the way') - 0.1, o1 = w('and one for going') - 0.1, r = 0.56, C = V(0, 0, 0), X = 960, A = coin(s, 3 * r, 'gold', { arrow: false }), B = coin(s, r, 'teal', { order: 5 }), path = line(s, arcOf(C, 4 * r, PI / 2, PI / 2 - TAU), 'blue', { width: 1.4, halo: 9, waves: 2, order: 2 }, 260);
			const y = s.word('1982', { x: X, y: 1096, s: 84, c: GO, in: [s.a + 0.15, 0.5] }), op = ['\\tfrac{3}{2}', '3', '6', '\\tfrac{9}{2}', '9'].map((x, i) => ({ l: s.word('ABCDE'[i], { x: X + 216 * (i - 2), y: 1262, s: 46, c: '#93a0cc', in: [fi + 0.3 * i, 0.4], out: [rg - 0.5, 0.4] }), v: s.tex(x, { x: X + 216 * (i - 2), y: 1380, s: 74, in: [fi + 0.3 * i, 0.4], out: [rg - 0.5, 0.4] }) })), x5 = [0, 1, 2, 3, 4].map((i) => { const c = V((216 * (i - 2)) / 181.5, (540 - 1380) / 181.5, 0); return line(s, straight(V(c.x - 0.36, c.y - 0.17, 0), V(c.x + 0.36, c.y + 0.17, 0)), 'rose', { width: 2.8, halo: 15, order: 9, depth: false }, 12); }), four = s.tex('4', { x: X, y: 1300, s: 150, c: TE, in: [rg, 0.6] }), sum = s.tex(`\\p{a}{=\\;3}\\p{b}{\\;+\\;\\textcolor{${GO}}{1}}`, { x: X, y: 1470, s: 90, parts: { a: [w3, 0.6], b: [o1, 0.6] } } as any);
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.75, s.b - 0.05), k = seg(t, s.a + 0.1, s.a + 1.1) * end; s.orbit(0, 0, 14, [0, 0, 0]); A.at(t, C.x, C.y, 0, k); path.at(t, seg(t, th, th + 1.5), 0.5 * k); const f = t < rg - 1.2 ? 0.16 * Math.sin(0.9 * (t - th)) * seg(t, th, th + 1) * (1 - seg(t, rg - 2.4, rg - 1.4)) : TAU * glide((t - rg + 1.2) / (o1 + 1.0 - rg + 1.2)); B.at(t, C.x + 4 * r * Math.sin(f), C.y + 4 * r * Math.cos(f), 4 * f, k); x5.forEach((l, i) => { const g = seg(t, wr + 0.16 * i, wr + 0.35 + 0.16 * i), z = (1 - seg(t, rg - 0.5, rg - 0.1)) * end; l.mesh.visible = g > 0.003 && z > 0.003; l.at(t, g, 1.1 * z); }); for (const o of [y, four, sum, ...op.flatMap((q) => [q.l, q.v])]) o.o = end; void ex; void sc;
			});
		}
	},
	again3: {
		a: w("and that's our rope") - 0.4, b: words('whither')("so now we can say who's") - 0.35,
		async make(s) {
			const wh = w("it doesn't matter what") - 0.1, lg = w('or how large') - 0.1, go = w('going around once always') - 0.1, tp = w('one whole turn on top') - 0.1, pi = w('and one whole turn is') + 0.5, X = [-3.4, 0, 3.4], Yc = 0.45, E = new Earth(s, await picture('/v5/earth.webp'), 0.80, await picture('/v5/earth2.webp')); E.stars.visible = false; E.tilt.position.set(X[0], Yc, 0); const A = coin(s, 0.42, 'gold', { arrow: false }), SCL = 0.44;
			const f = [(u: number) => { const a = PI / 2 - TAU * u; return [X[0] + 1.03 * Math.cos(a), Yc + 1.03 * Math.sin(a)]; }, (u: number) => { const a = PI / 2 - TAU * u; return [X[1] + 0.66 * Math.cos(a), Yc + 0.66 * Math.sin(a)]; }, (u: number) => { const x = ((((1.25 - u) % 1) + 1) % 1) * dent.length, i = Math.floor(x), z = x - i, a = dent[i % dent.length], b = dent[(i + 1) % dent.length]; return [X[2] + SCL * lerp(a[0], b[0], z), Yc + SCL * lerp(a[1], b[1], z)]; }];
			const th = f.map((g) => line(s, (x: number, o: THREE.Vector3) => { const [a, b] = g(x); return o.set(a, b, 0.02); }, 'gold', { width: 2.5, halo: 16, waves: 2, order: 6, depth: false }, 900)), inn = line(s, (x: number, o: THREE.Vector3) => { const P = edge.P, z = (x % 1) * P.length, i = Math.floor(z), g = z - i, a = P[i % P.length], b = P[(i + 1) % P.length]; return o.set(X[2] + SCL * lerp(a[0], b[0], g), Yc + SCL * lerp(a[1], b[1], g), 0); }, 'teal', { width: 1.8, halo: 12, order: 4 }, 900), ar = f.map(() => [chain([V(), V(1)], false, { width: 3, halo: 14, tint: 'ivory' as any, order: 8, depth: false }), chain([V(), V(0, 1), V(1)], false, { width: 3, halo: 14, tint: 'ivory' as any, order: 8, depth: false })]); ar.flat().forEach((l) => s.add(l.mesh)); const pt = X.map(() => { const q = pebble(V(), 'ivory' as any, 0.055, 9); s.add(q); return q; }); const n = X.map((x, i) => s.tex('2\\pi', { x: 960 + x * 181.5, y: 850, s: 100, c: GO, in: [pi + 0.15 * i, 0.5] })), one = X.map((x, i) => s.word('one turn', { x: 960 + x * 181.5, y: 850, s: 50, in: [tp + 0.12 * i, 0.4], out: [pi - 0.25, 0.3] }));
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.75, s.b - 0.05), k = seg(t, s.a, s.a + 0.9) * end; s.orbit(0, 0, 14, [0, 0, 0]); E.at(t, 37 + 3 * (t - s.a), -0.2, k, 0); E.stars.visible = false; const k2 = seg(t, wh, wh + 0.8) * end, k3 = seg(t, wh + 0.5, wh + 1.3) * end; A.at(t, X[1], Yc, 0, k2); inn.mesh.visible = k3 > 0.003; inn.at(t, 1, 0.9 * k3); const K = [k, k2, k3], u = 0.999 * glide((t - go + 0.2) / (tp + 0.9 - go + 0.2)); th.forEach((l, i) => { l.mesh.visible = K[i] > 0.003; l.at(t, seg(t, [s.a + 0.2, wh, wh + 0.5][i], [s.a + 1.4, wh + 1.0, wh + 1.6][i]), 1.05 * K[i]); const g = f[i], p = g(u), q = g(u + 0.004), d = Math.atan2(q[1] - p[1], q[0] - p[0]), dx = Math.cos(d), dy = Math.sin(d), L = 0.50, z = K[i] * seg(t, lg, lg + 0.6), a = V(p[0], p[1], 0.03), b = V(p[0] + dx * L, p[1] + dy * L, 0.03), h = (m: number) => V(b.x - 0.13 * dx + 0.09 * m * -dy, b.y - 0.13 * dy + 0.09 * m * dx, 0.03); pt[i].position.copy(a); pt[i].fade(z); ar[i][0].set([a, b]); ar[i][1].set([h(1), b, h(-1)]); ar[i].forEach((c) => { c.mesh.visible = z > 0.003; c.at(t, 1.2 * z); }); }); for (const o of [...n, ...one]) o.o = end;
			});
		}
	}
};
void [key, pebble, by, VI, RO];
