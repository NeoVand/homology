// the question: many points, one of them is gold. Where is it?
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU } from '../v1/eng';
import { cornerMark } from '../v1/ergo';
import { Cloud } from '../v1/kit';
import { V, unseen, line, straight, pebble, Thread, toned, liveAddr, by, rnd } from './kit4';
import { polyhedron } from './poly';
import { color } from '$lib/three/materials';
const w = words('open');
export const N = 2600;
/** points on a dodecahedron: a third of them along its edges, the others on its faces; the first one sits on a corner */
export const onSolid = (R = 1.75) => { const D = polyhedron('dodeca', R), P: THREE.Vector3[] = [D.P[7].clone()]; for (let i = 1; i < N; i++) { if (rnd(i, 1) < 0.42) { const e = D.E[Math.floor(rnd(i, 2) * D.E.length)]; P.push(D.P[e[0]].clone().lerp(D.P[e[1]], rnd(i, 3))); } else { const f = D.F[Math.floor(rnd(i, 2) * D.F.length)], k = 1 + Math.floor(rnd(i, 3) * (f.length - 2)); let a = rnd(i, 4), b = rnd(i, 5); if (a + b > 1) { a = 1 - a; b = 1 - b; } P.push(D.P[f[0]].clone().multiplyScalar(1 - a - b).addScaledVector(D.P[f[k]], a).addScaledVector(D.P[f[k + 1]], b)); } } return { P, D }; };
export const wide = (i: number) => (i ? V((rnd(i, 6) - 0.5) * 11.5, (rnd(i, 7) - 0.5) * 6.6, (rnd(i, 8) - 0.62) * 9) : V(1.15, 0.42, 1.2));
/** colours of the cloud: cool, with a little of everything in it */
export const paint = (C: Cloud) => { const c = [color('blue'), color('violet'), color('teal'), color('ivory')]; for (let i = 0; i < C.n; i++) { C.color(i, c[Math.floor(rnd(i, 9) * 4)], 0.35 + 0.5 * rnd(i, 10)); C.s[i] = 0.55 + 0.9 * rnd(i, 11) ** 3; } C.color(0, color('gold'), 0); };
export const shots: Record<string, Shot> = {
	dark: {
		a: 0, b: words('plane')('so we choose a point') - 0.4,
		make(s) {
			const le = w('a little to the left'), to = w('to the left of what'), tr = w("that's the trouble"), st = w('an address has to start'), ag = w("once we've agreed on a start"), sh = w('and whole shapes'), end = w("and at the end we'll find"), be = w('that was there before'), go = w('one of them is gold');
			const G = new THREE.Group(); s.add(G); const C = unseen(new Cloud(N, 0.075)), { P } = onSolid(), A = Array.from({ length: N }, (_, i) => wide(i)), v = V(), g = pebble(V(), 'gold', 0.07, 8); paint(C); G.add(C.obj, g); cornerMark(s, 1.2); const size = Float32Array.from(C.s);
			// a thin ring that searches: a little to the left, and then it does not know
			const R = new Thread(90, { width: 1.5, halo: 11, waves: 2 }); s.add(R.mesh); toned(R, 'teal');
			const X = [line(G, straight(V(-2.7), V(2.7)), 'gold', { width: 1.3, halo: 10 }), line(G, straight(V(0, -2.35), V(0, 2.35)), 'teal', { width: 1.3, halo: 10 }), line(G, straight(V(0, 0, -2.7), V(0, 0, 2.7)), 'violet', { width: 1.3, halo: 10 })], pos = V(), lab = s.live(() => liveAddr([pos.x, pos.y, pos.z]), { x: 0, y: 0, s: 62, in: ag + 1.3, out: [end + 0.3, 0.8] });
			s.on((t) => { const m = (i: number) => seg(t, ag - 0.4 + 1.1 * rnd(i, 12), ag + 2.1 + 1.1 * rnd(i, 12)); s.orbit(-5 + 0.5 * t, 6, 14, [0, 0, 0]); G.rotation.y = 0.55 * seg(t, ag, ag + 3) + 0.055 * Math.max(0, t - ag); const f = seg(t, 0, 1.2); for (let i = 0; i < N; i++) { v.copy(A[i]); if (i) { v.x += 0.1 * Math.sin(0.35 * t + 6 * rnd(i, 13)); v.y += 0.08 * Math.sin(0.3 * t + 6 * rnd(i, 14)); } v.lerp(P[i], m(i)); C.p[3 * i] = v.x; C.p[3 * i + 1] = v.y; C.p[3 * i + 2] = v.z; if (!i) { g.position.copy(v); } } if (t < 14) { /* the stars step back a little where the knot ties itself */ const near = win(t, 0, 10.5, 0.01, 3); for (let i = 1; i < N; i++) { const z = 14 / (14 - C.p[3 * i + 2]), X = C.p[3 * i] * z - 3.92, Y = C.p[3 * i + 1] * z + 1.5, q = clamp(1.6 - Math.hypot(X, Y)) * near; C.s[i] = size[i] * (1 - 0.9 * q); } } C.done(); C.k = f; g.fade(seg(t, go - 0.2, go + 0.5));
				const ax = seg(t, st, st + 1.2) * (1 - seg(t, end + 0.2, end + 1.4)); X.forEach((L, i) => L.at(t, seg(t, st + 0.15 * i, st + 1.4 + 0.15 * i), 0.9 * ax)); pos.copy(g.position).applyAxisAngle(V(0, 1, 0), 0); by(s, lab, G.localToWorld(g.position.clone()), 215, -34); void sh; void be; void tr;
				const cx = lerp(2.6, 1.95, seg(t, le, le + 1.2)) + 0.12 * Math.sin(1.3 * t) * (1 - win(t, to - 0.3, to + 1.4)), cy = 1.05 + 0.1 * Math.sin(1.7 * t); R.lay((x, o) => o.set(cx + 0.26 * Math.cos(x * TAU), cy + 0.26 * Math.sin(x * TAU), 1.4)); R.at(t, 1, win(t, le - 0.7, tr + 0.2, 0.7, 0.7)); });
		}
	}
};
void key; void clamp;
