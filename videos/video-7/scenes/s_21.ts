// is zero an even number? Two dozen paper lanterns quarrel about it, until somebody reads the definition
import { type Shot, words, seg, win, key, lerp, clamp, TAU } from './kit';
import { place, floats, ROSE, TEAL, GOLD, rnd } from './jobs';
import { pool } from './hs';
import { mixc } from './apart';
const w = words('jobs'), N = 24, NO = 16;
type P2 = [number, number];
/** who says no comes first */
const perm = Array.from({ length: N }, (_, i) => i).sort((a, b) => rnd(a, 31) - rnd(b, 31));
/** the first crowd: four loose rows on the water */
const A: P2[] = [5, 6, 7, 6].flatMap((n, r) => Array.from({ length: n }, (_, i): P2 => [(i - (n - 1) / 2) * 0.70 + 0.16 * (rnd(i + 9 * r, 1) - 0.5), -1.32 + 0.86 * r + 0.16 * (rnd(i + 9 * r, 2) - 0.5)])), start = perm.map((k) => A[k]);
/** then they stand apart: sixteen on the left, eight on the right */
const B: P2[] = Array.from({ length: N }, (_, j): P2 => { const no = j < NO, i = no ? j : j - NO, r = i % 4, c = Math.floor(i / 4); return no ? [-2.28 + 0.60 * c + (r % 2 ? 0.16 : -0.10) + 0.08 * (rnd(j, 3) - 0.5), -1.20 + 0.80 * r + 0.10 * (rnd(j, 4) - 0.5)] : [1.12 + 0.66 * c + (r % 2 ? 0.14 : -0.08) + 0.08 * (rnd(j, 3) - 0.5), -1.20 + 0.80 * r + 0.10 * (rnd(j, 4) - 0.5)]; });
export const shots: Record<string, Shot> = {
	zero: {
		a: w('and a definition can do') - 0.35, b: w('the second kind makes') - 0.35,
		async make(s) {
			const ar = w('it can end an argument') - 0.1, ze = w('is zero an even') - 0.05, yr = w('in 1972') - 0.1, no = w('and two out of') - 0.1, no2 = w('two out of three said'), di = w('now you could discuss') - 0.1, or = w('or you read the') - 0.05, df = w('a number is even') - 0.1, tw = w('two times a whole') - 0.1, zz = w('and zero is two') - 0.1, ev = w("so it's even") + 0.05, hm = w('and you can all go') - 0.05, PL = await place({ bench: false, boat: false, tree: false, bare: [0, 1, 4], turn: 60 }), { P } = PL; s.add(P.g); const L = await floats(P, N, 20, 0.52), Q = pool(s, 48);
			const n0 = s.tex('0', { x: 960, y: 172, s: 210, in: [ze, 0.6], out: [or - 0.1, 0.6] }), eq = s.word('even?', { x: 960, y: 306, s: 72, it: true, c: '#f3c46c', in: [ze + 0.75, 0.6], out: [or - 0.1, 0.6] }), wn = s.word('no', { x: 0, y: 0, s: 92, it: true, c: '#ff8fa6', in: [no2 + 0.55, 0.4], out: [or - 0.1, 0.6] }), wy = s.word('yes', { x: 0, y: 0, s: 92, it: true, c: '#5fd6cf', in: [no2 + 0.85, 0.4], out: [or - 0.1, 0.6] });
			const E = [4, 3, 2, 1].map((k, i) => s.tex(`${2 * k}=2\\cdot\\textcolor{#f3c46c}{${k}}`, { x: 390 + 380 * i, y: 206, s: 82, in: [df + 0.35 + 0.42 * i, 0.5] })), dfn = s.word('Definition', { x: 960, y: 92, s: 62, c: '#f3c46c', w: 640, in: [or + 0.15, 0.6] }), Z = s.tex('0=2\\cdot\\textcolor{#f3c46c}{0}', { x: 960, y: 346, s: 134, in: [zz + 0.35, 0.6] });
			s.on((t) => {
				const k = seg(t, s.a, s.a + 0.6) * (1 - seg(t, s.b - 0.6, s.b - 0.05)), z = seg(t, s.a - 1, s.b + 1), eve = seg(t, di, or + 0.2); s.orbit(lerp(-9, 8, z), lerp(17.5, 20.5, z), lerp(12.9, 12.1, z), [0, 0.52, -0.4], [0, 0]);
				/* a whole evening: the moon runs over the sky, and its light over the water */ const ma = lerp(2.35, 0.75, eve); PL.at(t, { k, moon: [0.62 * Math.cos(ma), 0.235, -0.62 * Math.sin(ma) - 0.2], back: 0.12, dim: 0.05 }); PL.uB.value = 1 - 0.30 * win(t, di + 0.3, or, 0.8, 1.0);
				Q.at(960, 215, 900, 250, k * 0.62 * Math.max(win(t, ze - 0.2, or, 0.6, 0.4), seg(t, or, or + 0.6)));
				for (let i = 0; i < N; i++) {
					const isNo = i < NO, sp = seg(t, no + 0.05 + 0.5 * rnd(i, 11), no + 1.35 + 0.5 * rnd(i, 11)), a = start[i], b = B[i], quarrel = win(t, s.a, ze - 0.3, 0.6, 0.8) + 1.2 * win(t, di, or - 0.1, 0.4, 0.5), f = 4.2 + 2.4 * rnd(i, 12), hop = Math.max(0, Math.sin(f * t + 9 * rnd(i, 13))) ** 3 * 0.085 * quarrel + 0.11 * Math.sin(Math.PI * clamp((t - ev) / 0.42)) , jig = 0.055 * quarrel * Math.sin(0.62 * f * t + 7 * rnd(i, 14)), go = seg(t, hm - 0.05 + 0.75 * rnd(i, 15), s.b + 0.15 + 0.3 * rnd(i, 15));
					const x = lerp(a[0], b[0], sp), y = lerp(a[1], b[1], sp), X = x + jig + 0.03 * Math.sin(0.5 * t + i), Y = y + 0.03 * Math.sin(0.43 * t + 2 * i), hx = X * lerp(1, 0.80, go), hy = lerp(Y, -2.85 + 0.2 * Math.abs(X), go), ci = seg(t, s.a - 0.2 + 0.7 * rnd(i, 16), s.a + 0.6 + 0.7 * rnd(i, 16));
					/* each of them has an opinion; when the definition has been read, there is only one left */ const arg = 0.75 * win(t, ar - 0.6 + 0.4 * rnd(i, 17), ze - 0.2, 0.5, 0.6), op = Math.max(arg, seg(t, no2 + 0.25 + 0.4 * rnd(i, 18), no2 + 0.8 + 0.4 * rnd(i, 18))), one = seg(t, ev - 0.02 + 0.25 * rnd(i, 19), ev + 0.4 + 0.25 * rnd(i, 19)), c0 = isNo ? ROSE : TEAL, col = c0.map((v, j) => lerp(v, GOLD[j], one)) as [number, number, number], talk = 1 + 0.35 * quarrel * Math.sin(1.7 * f * t + 5 * rnd(i, 20));
					L.set(i, hx, hy, ci * (1 - 0.55 * go) * (1 - seg(go, 0.90, 1)), clamp(0.92 * talk * (1 - 0.5 * go), 0.25, 1.3), op * (1 - 0) , col, t, hop);
				}
				s.cam.updateMatrixWorld(); wn.q.x = s.px(P.lamp.clone().set(-1.45, 0, -1.2))[0]; wy.q.x = s.px(P.lamp.clone().set(1.42, 0, -1.2))[0]; wn.q.y = wy.q.y = s.px(P.lamp.clone().set(0, 0.62, -1.2))[1] - 104; const q = seg(t, zz + 0.1, zz + 0.8); E.forEach((e) => { e.o = k * (1 - 0.55 * q); }); for (const o of [n0, eq, wn, wy, Z, dfn]) o.o = k; Z.k = 1 + 0.10 * win(t, ev, ev + 0.7, 0.25, 0.4); n0.k = 1 + 0.05 * Math.sin(1.6 * t) * seg(t, ze, ze + 1); void tw; void yr; void key; void TAU; void mixc;
			});
		}
	}
};
