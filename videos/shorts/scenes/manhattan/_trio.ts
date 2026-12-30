// a third one: the king on his board; then all three between the same two places
import { THREE, type Shot, words, seg, win, lerp, clamp, V, chain, line, pebble, by, ground, straight, TAU, Thread, toned, Wire, GO, TE, VI, RO } from '../v5/kit5';
import { City, Taxi, Bird } from '../v5/city';
import { chess, coat, king } from '../v5/chess';
import { rig, veil } from '../v4/river';
import { E5, corner, stairway, ov } from '../v5/road';
const w = words('rulers'), X0 = w('so between the same two places') - 0.4;
/** hops along the points P: x counts them (0 … n); gives back how high he is just now */
export const hop = (P: THREE.Vector3[], x: number, h: number, o: THREE.Vector3) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(clamp(x, 0, n))), f = clamp(x - i), z = clamp((f - 0.10) / 0.80), e = z * z * (3 - 2 * z); o.copy(P[i]).lerp(P[i + 1], e); const u = h * 4 * z * (1 - z); o.y += u; return u; };
export const shots: Record<string, Shot> = {
	king: {
		a: w('and there are more of them') - 0.4, b: w('so between the same two places') - 0.35,
		make(s) {
			const kg = w('put a king'), ac = w('four squares across'), up = w('and three squares up'), ms = w('he may step'), tc = w('that touches his own'), co = w('even at a corner'), go = w('so he goes three'), one = w('and one more across'), th = w('after four', true), C = chess(); s.add(C.g);
			const A = [1, 1], P = [[1, 1], [2, 2], [3, 3], [4, 4], [5, 4]].map(([i, j]) => C.at(i, j)), y = 0.02, up_ = (p: THREE.Vector3, h = y) => p.clone().setY(h);
			const L = chain([C.at(1, 1, y), C.at(5, 1, y), C.at(5, 4, y)], false, { width: 2.6, halo: 14, tint: ['gold', 'teal'], order: 18, depth: true, bias: 0.05 }), W = chain(P.map((p) => up_(p)), false, { width: 3, halo: 16, tint: 'rose', order: 18.2, depth: true, bias: 0.05 }); s.add(L.mesh, W.mesh);
			const n4 = s.tex('4', { x: 0, y: 0, s: 84, c: GO, in: [ac + 0.1, 0.6], out: [go - 0.5, 0.5] }), n3 = s.tex('3', { x: 0, y: 0, s: 84, c: TE, in: [up + 0.1, 0.6], out: [go - 0.5, 0.5] }), T0 = [go + 0.25, go + 0.90, go + 1.55, one + 0.35], cnt = [1, 2, 3, 4].map((n, i) => s.tex(`${n}`, { x: 0, y: 0, s: 78, c: RO, in: [T0[i] + 0.45, 0.35] })), v = V(); /* a narrow dark edge around the numbers, so that they stand on pale squares too */ [n4, n3, ...cnt].forEach((q) => { q.el.style.textShadow = '0 0 3px rgba(8,10,30,.95), 0 0 7px rgba(8,10,30,.85), 0 0 14px rgba(8,10,30,.6)'; }); const nb: [number, number][] = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (a || b) nb.push([a, b]);
			s.on((t) => {
				const k = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.75, s.b - 0.05), c = seg(t, s.a - 2, s.b + 2); C.fade(k * end, t); s.orbit(lerp(-34, -14, c), lerp(37, 46, c), lerp(17.0, 15.8, c), [0.05, 0.1, 0.75]);
				/* he comes from above and is put down */ const dn = seg(t, kg - 0.1, kg + 1.25); let x = 0; T0.forEach((a, i) => { if (t >= a) x = i + clamp((t - a) / 0.55); }); const h = hop(P, x, 0.75, v); C.K.position.set(v.x, h + 3.2 * (1 - dn), v.z); C.K.visible = t > kg - 0.1; C.K.rotation.z = 0.05 * Math.sin(TAU * clamp((x % 1))) * (x < 4 ? 1 : 0); C.kg.set(v.x, v.z, h + 3.2 * (1 - dn), seg(t, kg, kg + 0.8));
				/* the squares: the goal, the eight around him, and the ones he has been on */ C.sq.fill(0); const put = (i: number, j: number, a: number, hu: number) => { if (i < 0 || j < 0 || i > 7 || j > 7) return; const q = C.ix(i, j); if (a > C.sq[q]) { C.sq[q] = a; C.hue[q] = hu; } }; put(5, 4, 0.75 * seg(t, up + 0.5, up + 1.2), 1); const nr = 1 - seg(t, go - 0.45, go + 0.05); nb.forEach(([a, b], i) => { const cr = a && b, t0 = tc - 0.35 + 0.05 * i, pl = cr ? 0.55 * win(t, co, co + 0.9, 0.3, 0.4) : 0; put(A[0] + a, A[1] + b, (0.55 + pl) * seg(t, t0, t0 + 0.4) * nr, 0); }); P.forEach((_, i) => { if (i && x >= i - 0.15) put(i === 4 ? 5 : 1 + i, i === 4 ? 4 : 1 + i, 0.75 * clamp((x - i + 0.15) / 0.15), 0); });
				const lk = (1 - 0.75 * seg(t, ms, ms + 0.7)) * (1 - seg(t, go - 0.5, go)) * end; L.p1[0] = seg(t, ac - 0.2, ac + 0.9); L.p1[1] = seg(t, up - 0.05, up + 0.95); L.set(); L.at(t, lk); L.mesh.visible = lk > 0.003 && t > ac - 0.2; for (let i = 0; i < 4; i++) W.p1[i] = clamp(x - i); W.set(); W.at(t, end); W.mesh.visible = x > 0.01;
				by(s, n4, C.at(3, 1), 6, 66); by(s, n3, V(1.5, 0, 1), 74, 10); cnt.forEach((q, i) => { by(s, q, P[i + 1], i === 3 ? 92 : 78, 44); q.o = end; }); n4.o = n3.o = end * (1 - 0.6 * seg(t, ms, ms + 0.7)); void th;
			});
		}
	},
	// the same two places: seven, five, four
	trio: {
		a: w('so between the same two places') - 0.4, b: X0 + 20,
		make(s) {
			const s7 = X0 + 4.4, s5 = X0 + 0.9, s4 = X0 + 9.2, y = 0.03, P = stairway(1, y), len = P.slice(1).map((p, i) => p.distanceTo(P[i])), KP = [[0, 0], [1, 1], [2, 2], [3, 3], [4, 3]].map(([i, j]) => V(i, 0, -j)), H = 0.36, Y = 12.4, ce = 1 - H / Y;
			const C = new City(s, { x: [-12, 16], z: [-20, 14], height: (_i, _j, r) => 0.11 + 0.20 * r, cars: 0 }), T = ov(new Taxi(s, 0.27, C.u)), B = new Bird(s, 0.34), R = rig(), KG = new THREE.Group(), K = king(R, 30, coat(R)); s.add(KG); KG.add(K); const fade = veil(R, KG); R.uFilm.value = 0.85; R.uAmb.value.set(0.30, 0.32, 0.52); R.uMoonC.value.set(0.8, 0.95, 1.4); R.uMoon.value.set(-0.35, 0.85, 0.35).normalize(); R.uL.value[0].set(6, 5, 4, 8); R.uC.value[0].set(2.2, 1.5, 0.9);
			const LT = chain(P, false, { width: 2.6, halo: 14, tint: 'gold', order: 4, depth: false }), LB = line(s, straight(V(2 - 2 * ce, H, -1.5 + 1.5 * ce), V(2 + 2 * ce, H, -1.5 - 1.5 * ce)), 'violet', { width: 2.6, halo: 15, depth: false, order: 6 }, 40), LK = chain(KP.map((p) => p.clone().setY(y)), false, { width: 2.6, halo: 15, tint: 'rose', order: 5, depth: false }); s.add(LT.mesh, LK.mesh);
			const ends = [V(0, 0), V(4, 0, -3)].map((q, i) => { const r = new Thread(80, { width: 1.7, halo: 13, waves: 2, depth: false }); toned(r, (i ? 'teal' : 'gold') as any); r.lay((x, o) => o.set(q.x + 0.2 * Math.cos(x * TAU), y, q.z + 0.2 * Math.sin(x * TAU))); s.add(r.mesh); return r; });
			const num = [['7', GO, 300, s7], ['5', VI, 540, s5], ['4', RO, 780, s4]].map(([n, c, yy, a]) => { const q = s.tex(n as string, { x: 1560, y: yy as number, s: 170, c: c as string, in: [(a as number) - 0.05, 0.5] }); ground(q, 80, 34); return q; }), v = V(), e1 = (t: number, a: number, b: number) => { const x = clamp((t - a) / (b - a)), e = 0.12; return (x < e ? (x * x) / (2 * e) : x > 1 - e ? 1 - e - ((1 - x) * (1 - x)) / (2 * e) : x - e / 2) / (1 - e); };
			s.on((t) => {
				const k = seg(t, s.a, s.a + 0.8), end = 1 - seg(t, s.b - 0.6, s.b); s.orbit(0, 87, Y, [2, 0, -1.5], [-250, 0]); C.at(t, { k: k * end, dim: 0.45 }); ends.forEach((r) => r.at(t, 1, 0.95 * k * end));
				const d = 7 * e1(t, s7 - 0.9, s7 + 1.0), a = corner(P, len, d, 0.2, v); T.g.position.set(v.x, 0, v.z); T.g.rotation.y = a; { const go = 1 - seg(t, s4 + 0.1, s4 + 0.7); T.g.scale.setScalar(0.27 * Math.max(1e-3, go)); T.g.visible = go > 0.003; } let r = d < 6.99 ? d - 0.1 : 7; len.forEach((l, j) => { LT.p1[j] = clamp(r / l); r -= l; }); LT.set(); LT.at(t, 1.08 * k * end); LT.mesh.visible = d > 0.05; const x = (t - s5 + 0.35) / 1.35; B.g.position.set(2 + (4 * x - 2) * ce, H, -1.5 - (3 * x - 1.5) * ce); B.g.rotation.set(0, Math.atan2(3, 4), 0); B.at(2.1 * (t - s5), 0.6, x > -0.7 && x < 2 ? end : 0); LB.at(t, clamp(x), 1.05 * end); LB.mesh.visible = x > 0;
				const n = clamp((t - s4 + 0.05) / 0.42, 0, 4), kk = seg(t, s4 - 0.7, s4 - 0.2) * end; const h = hop(KP, n, 0.35, v); K.position.set(v.x, 0, v.z); K.position.y = 0.0; K.scale.setScalar(0.38 * (1 + 0.5 * h) * Math.max(1e-3, seg(t, s4 - 0.7, s4 - 0.25))); K.rotation.x = -1.2; /* on the map one sees him from the side, or nobody would know him */ K.position.z += 0.10; fade(kk); for (let i = 0; i < 4; i++) LK.p1[i] = clamp(n - i); LK.set(); LK.at(t, 1.08 * end); LK.mesh.visible = n > 0.01; num.forEach((q) => (q.o = end)); void win; void pebble; void Wire; void E5;
			});
		}
	}
};
