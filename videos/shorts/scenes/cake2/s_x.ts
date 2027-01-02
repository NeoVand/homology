// one cake, one camera: two, four, eight, sixteen, and then thirty-one pieces; and two hundred and fifty-six at the end
import { THREE, words, seg, lin, lerp, clamp, win, by, type Shot } from '../v7/kit';
import { film, say, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { Lights, TEAL } from '../v7/lights';
import { cake, SIX, pairs, spot, crossings, R0, type Piece } from './_mk';
import { TEN } from './_ten';
import plan from './plan.json';
const P = plan as unknown as Plan, E = P.end, w = words('x'), ID = { end: E, parts: [{ at: [0, E], film: [0, E] }] } as Plan;
/** the way of the counting: from the outside to the middle, always to a neighbour */
const route = (Q: Piece[]) => { const left = Q.map((_, i) => i), d = (a: Piece, b: Piece) => Math.hypot(a.c[0] - b.c[0], a.c[1] - b.c[1]); let cur = left.reduce((a, b) => (Q[a].c[0] - Q[a].c[1] < Q[b].c[0] - Q[b].c[1] ? a : b)); const o = [cur]; left.splice(left.indexOf(cur), 1); while (left.length) { cur = left.reduce((a, b) => (d(Q[cur], Q[a]) - 0.9 * Math.hypot(...Q[a].c) < d(Q[cur], Q[b]) - 0.9 * Math.hypot(...Q[b].c) ? a : b)); o.push(cur); left.splice(left.indexOf(cur), 1); } return o; };
const c2 = w('one cut from candle'), p2 = w('two pieces three') - 0.15, k3 = w('three candles and') - 0.1, x3 = w('we cut from every'), p3 = w('four pieces four') - 0.15, k4 = w('four candles eight') - 0.1, p4 = w('eight pieces') - 0.15, k5 = w('five candles') - 0.1, p5 = w('sixteen so') - 0.15, k6 = w('six candles it') - 0.1, t32 = w("thirty two let's"), cnt = w("let's count"), t31 = w('thirty one no'), mis = w('no piece is'), nev = w('never was doubling'), cut = w('every cut gives'), cro = w('and every place where'), one = w('one cake'), f15 = w('fifteen cuts'), g15 = w('fifteen crossings'), s31 = w('thirty one and at'), ten = w('and at ten candles'), pow = w('power of two'), p10 = w('two hundred and') - 0.1, N0 = w("count them") + 0.75, ND = 0.1633;
const scene: Shot = { a: 0, b: E, async make(s) {
	const C = await cake({ order: 10, candles: 10, sets: [2, 3, 4, 5, 6].map((n) => SIX.slice(0, n)).concat([TEN]) }), D6 = C.sets[4].P, way = route(D6), X = crossings(SIX), DT = new Lights(15, { order: 62, size: 8, halo: 7, depth: false, col: TEAL }); s.add(C.g, DT.mesh);
	const lab = way.map((_, k) => s.word(String(k + 1), { x: 0, y: 0, s: 54, c: '#fff6e0', in: [N0 + k * ND - 0.02, 0.1], out: [cut - 0.75, 0.4] })); lab.forEach((l) => { l.el.style.fontVariantNumeric = 'lining-nums'; l.el.style.fontWeight = '600'; });
	/* when the pieces fly apart, and when they come back: [set, from, to, how far] */ const B: [number, number, number, number][] = [[0, p2, k3, 0.22], [1, p3, k4, 0.24], [2, p4, k5, 0.26], [3, p5, k6, 0.27], [4, cnt + 0.15, cut - 0.15, 0.30], [5, p10, E + 9, 0.62]];
	s.on((t) => {
		const go = (a: number, b: number) => { const u = lin(t, a, a + 0.75), o = 1 + 2.1 * (u - 1) ** 3 + 1.1 * (u - 1) ** 2; return (u <= 0 ? 0 : o) * (1 - seg(t, b - 0.5, b)); }, v = B.map(([, a, b]) => go(a, b)), i = v.reduce((m, x, k) => (x > 0.001 ? k : m), -1), set = i >= 0 ? i : B.findIndex(([, a]) => t < a + 0.01), f = i >= 0 ? v[i] : 0, ex = f * (i >= 0 ? B[i][3] : 0);
		s.orbit(-14 + 0.62 * t, 61 + 2 * Math.sin(0.25 * t), lerp(9.3, 8.9, seg(t, 0, E)) + 0.9 * (i === 4 ? f : i === 5 ? 3.6 * f : 0), [0, 1.15, 0]);
		const TC = [-9, 0.3, k3, k4, k5, k6, ten + 0.45, ten + 0.7, ten + 0.95, ten + 1.2], gone = Math.max(seg(t, cnt + 0.05, cnt + 0.5) * (1 - seg(t, cut - 0.6, cut - 0.1)), seg(t, p10 - 0.1, p10 + 0.35)), can = TC.map((x) => seg(t, x, x + 0.55) * (1 - gone));
		const T0 = (j: number, m: number) => (j === 1 ? c2 : j === 2 ? x3 + 0.5 * m : j < 6 ? [k4, k5, k6][j - 3] + 0.5 + (0.45 / j) * m : ten + 1.0 + 0.24 * (j - 6) + 0.09 * m);
		const hx = (k: number) => cut + 0.1 + k * ((cro - 0.35 - cut) / 15);
		const all = pairs(10), cuts = all.map(([a, b], k) => { const q = T0(b, a), L = b === 1 ? 0.9 : 0.6, g = seg(t, q, q + L), old = t > cut - 0.3 && t < ten + 0.2 && k < 15 ? lerp(1, 0.34, seg(t, cut - 0.2, cut + 0.1)) + 0.95 * win(t, hx(k), hx(k) + 0.05, 0.08, 0.3) + 0.66 * seg(t, hx(k), hx(k) + 0.1) + 0.6 * win(t, f15, f15 + 0.5, 0.2, 0.4) : 1; return [a, b, g, old * (1 - 0.65 * (i === 5 ? f : 0))] as [number, number, number, number]; });
		const Q = C.sets[set].P, M = Q.length, up = new Array(256).fill(0), gl = new Array(256).fill(0);
		if (set < 4) for (let k = 0; k < M; k++) { const a = B[set][1] + 0.1 + (0.45 * k) / M; gl[k] = 0.8 * win(t, a, a + 0.2, 0.12, 0.7); up[k] = 0.16 * f * (k % 2 ? 1 : 0.45); }
		if (set === 4) way.forEach((p, k) => { const a = N0 + k * ND, r = 1 - seg(t, cut - 0.8, cut - 0.3); gl[p] = (1.0 * win(t, a, a + 0.08, 0.06, 0.5) + 0.30 * seg(t, a, a + 0.15) + 0.5 * win(t, mis + 0.02 * k, mis + 0.3 + 0.02 * k, 0.2, 0.6)) * r; up[p] = (0.10 * seg(t, a, a + 0.15) + 0.14 * win(t, a, a + 0.04, 0.07, 0.3)) * r; });
		if (set === 5) for (let k = 0; k < M; k++) { const r = Math.hypot(...Q[k].c), h = (k * 0.618) % 1; gl[k] = 0.34 * f + 0.9 * win(t, p10 + 0.5 * r, p10 + 0.5 * r + 0.2, 0.15, 0.9) + 0.35 * win(t, p10 + 1 + 2 * h, p10 + 1.2 + 2 * h, 0.3, 0.5); up[k] = f * (0.10 + 0.42 * (1 - r) + 0.16 * h); }
		C.at(t, { k: 1, set, deg: TEN, can, on: can.map((x) => seg(x, 0.5, 1)), cuts, ex, up, gl, room: 1.12 });
		const hy = (k: number) => cro + 0.5 + k * ((one - 0.5 - cro - 0.5) / 15); X.forEach((x, k) => { const p = spot(x.p[0], x.p[1], 0.01), a = hy(k); DT.put(k, p.x, p.y, p.z, seg(t, a, a + 0.15) * (1 - seg(t, ten, ten + 0.5)), 8 + 7 * win(t, a, a + 0.05, 0.06, 0.35) + 5 * win(t, g15, g15 + 0.5, 0.2, 0.4)); }); DT.draw(1);
		lab.forEach((l, k) => { const p = D6[way[k]], q = spot(p.c[0], p.c[1], up[way[k]]); q.x += p.c[0] * R0 * ex; q.z -= p.c[1] * R0 * ex; by(s, l, q, 0, -2); l.k = 1 + 0.5 * win(t, N0 + k * ND, N0 + k * ND + 0.05, 0.05, 0.3); });
	});
} };
export const shots: Record<string, Shot> = { cake: film(scene, { a: 0, b: E, plan: ID, z: 1, x: 540, y: 640, fin: 0, fout: 0.4, ts: 1, extra: (s, _F, now, pen) => {
	const Y = 1250, G = '#f3c46c', V = '#b0a2ff', TE = '#5fd6cf', off = cut - 0.3; ([['2', p2], ['4', p3], ['8', p4], ['16', p5]] as [string, number][]).forEach(([x, t], i) => say(s, now, pen, x, { x: [150, 300, 450, 620][i], y: Y, s: 120, at: (o: any, T: number) => { o.k = 1 + 0.3 * win(T, t + 0.05, t + 0.2, 0.12, 0.4); } }, t, off));
	say(s, now, pen, '32', { x: 820, y: Y, s: 120, c: V }, t32 - 0.1, t31 - 0.15); say(s, now, pen, '31', { x: 820, y: Y, s: 120, c: G, at: (o: any, T: number) => { o.k = 1 + 0.4 * win(T, t31, t31 + 0.15, 0.12, 0.5); } }, t31, off);
	([['1', 120, one, ''], ['+\\,15', 310, f15, G], ['+\\,15', 560, g15, TE], ['=\\,31', 840, s31, '']] as [string, number, number, string][]).forEach(([x, X, t, c]) => say(s, now, pen, x, { x: X, y: Y - 15, s: 116, c: c || undefined }, t - 0.05, ten - 0.1)); ([['cake', 120, one, '#f6efdd'], ['cuts', 335, f15, G], ['crossings', 585, g15, TE]] as [string, number, number, string][]).forEach(([x, X, t, c]) => say(s, now, pen, x, { x: X, y: Y + 70, s: 56, it: true, w: 1, c }, t + 0.1, ten - 0.1));
	say(s, now, pen, '256=2^8', { x: 480, y: Y, s: 150, c: G, at: (o: any, T: number) => { o.k = 1 + 0.2 * win(T, p10 + 0.1, p10 + 0.3, 0.15, 0.5); } }, p10 + 0.1); void pow; void nev; void clamp; void rise; void THREE;
	cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, E - 2.5, 190, 860, 1330, 2);
} }) };
