// a ring that is cut twice and stays in one piece; a ball falls apart at once
import { THREE, type Shot, words, seg, lerp, key, clamp, TAU } from '../v1/eng';
import { rise } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { Morph } from '../v11/morph';
import { V, line } from '../v5/kit5';
import plan from './plan.json';
const E = plan.end, w = words('x'), R = 1.35, r = 0.56, L = TAU * r;
/** the torus with two seams: k = 1 tube, 0 = flat; b = 1 bent all the way round, 0 = straight */
const pt = (u: number, v: number, k: number, b: number, e: number, o: THREE.Vector3) => { const K = Math.max(k, 1e-3), x = K * TAU * (v - 0.5), p = r / K, W = -r + p * (1 - Math.cos(x)) - e * Math.cos(x), q = (p + e) * Math.sin(x), B = Math.max(b, 1e-3), y = B * TAU * (u - 0.5), rho = lerp(L, TAU * R, b) / (TAU * B); return o.set((rho + W) * Math.sin(y), q, (rho + W) * Math.cos(y) - rho + R * b); };
const smooth = (x: number) => x * x * (3 - 2 * x);
function maker(s: any) {
	const G = new THREE.Group(); s.add(G); const M = new Morph(G, 168, 72, { hue: 0.12, grid: [24, 12] }), ln = { width: 3, halo: 17, order: 5 };
	const A = [0, 1].map(() => line(G, () => {}, 'gold', ln, 120)), B = [0, 1].map(() => line(G, () => {}, 'violet', ln, 200)); let ok = -1, ob = -1;
	return { G, at(t: number, k: number, b: number, a1: number, b1: number, f = 1) { if (k !== ok || b !== ob) { M.put((u, v, o) => pt(u, v, k, b, 0, o)); ok = k; ob = b; } M.fade(f); A.forEach((l, i) => { l.lay((x: number, o: THREE.Vector3) => pt(i, x, k, b, 0.014, o)); l.at(t, a1, 1.15 * f); l.mesh.visible = a1 > 0.003 && f > 0.003; }); B.forEach((l, i) => { l.lay((x: number, o: THREE.Vector3) => pt(x, i, k, b, 0.014, o)); l.at(t, b1, 1.15 * f); l.mesh.visible = b1 > 0.003 && f > 0.003; }); } };
}
const RB = 1.5, col = (a: number, t: number) => 1.12 + 0.16 * Math.sin(2 * a + 0.4 + 0.3 * t) + 0.12 * Math.sin(3 * a - 0.2 * t);
function globe(s: any) {
	const G = new THREE.Group(); s.add(G); const H = [0, 1].map(() => { const g = new THREE.Group(); G.add(g); return g; }), M = H.map((g, i) => new Morph(g, 144, 48, { hue: i ? 0.02 : 0.3, grid: [24, i ? 9 : 5] })), C = H.map((g) => line(g, () => {}, 'gold', { width: 3, halo: 17, order: 5 }, 220)), P = (u: number, c: number, e: number, o: THREE.Vector3) => o.set((RB + e) * Math.sin(c) * Math.sin(TAU * u), (RB + e) * Math.cos(c), (RB + e) * Math.sin(c) * Math.cos(TAU * u));
	return { G, at(t: number, tc: number, draw: number, cut: number, f = 1) { M[0].put((u, v, o) => P(u, v * col(TAU * u, tc), 0, o)); M[1].put((u, v, o) => { const c = col(TAU * u, tc); return P(u, c + v * (Math.PI - c), 0, o); }); M.forEach((m) => m.fade(f)); C.forEach((l) => { l.lay((x: number, o: THREE.Vector3) => P(x, col(TAU * x, tc), 0.014, o)); l.at(t, draw, 1.15 * f); l.mesh.visible = draw > 0.003 && f > 0.003; }); H[0].position.set(0.25 * cut, 0.95 * cut, 0); H[0].rotation.z = -0.3 * cut; H[1].position.set(-0.1 * cut, -0.35 * cut, 0); } };
}
const cam = (s: any) => s.orbit(0, 0, 25, [0, 0, 0], [-60, -200]);
const t0 = w('draw a loop on') - 0.4, t1 = w('now draw this loop') - 0.4, t2 = w('no ball can') - 0.4;
export const shots: Record<string, Shot> = {
	hook: { a: 0, b: t0, make(s) { rise(s, 0, 0.3); const T = maker(s); s.on((t) => { cam(s); T.G.rotation.set(0.72, Math.PI + 0.5 - 0.22 * t, 0); T.G.scale.setScalar(1.12); T.at(t, 1, 1, 1, 1); }); } },
	ball: { a: t0, b: t1, make(s) { rise(s, 0.3, 0.3); const B = globe(s), dl = w('draw a loop on') + 0.2, wh = w('whatever loop'), cu = w('and the ball falls'); s.on((t) => { cam(s); const c = smooth(seg(t, cu - 0.2, cu + 1.7)); B.G.rotation.set(0.42, 0.12 * (t - s.a), 0); B.G.position.y = -0.2 * c; B.at(t, 1.6 * smooth(clamp((t - wh) / 2.4)) * 2, seg(t, dl, dl + 1.5), c); }); } },
	ring: { a: t1, b: t2, make(s) { rise(s, 0.3, 0); const T = maker(s), a = w('now draw this loop') + 0.3, c = w('and cut along it') + 0.3, d = w('a second one') - 0.1, e = w('cut along that') + 0.2, q = w("it's a square"); s.on((t) => { cam(s); const op = smooth(seg(t, c, c + 2.9)), fl = smooth(seg(t, e, q + 0.5)); T.G.scale.setScalar(lerp(1.12, 1.05, op) * (1 - 0.95 * op * (1 - op))); T.G.rotation.set(lerp(0.72, 0.25, op) * (1 - 0.6 * fl), Math.PI * (1 - op) + lerp(0.5, 0, op) + 0.05 * Math.sin(0.9 * (t - s.a)), 0); T.at(t, 1 - fl, 1 - op, seg(t, a, a + 1.2), seg(t, d, d + 1.5)); }); } },
	both: { a: t2, b: E, make(s) { rise(s, 0, 0.5); const T = maker(s), B = globe(s); cornerMark(s, E - 2.7, 190, 850, 1290, 2); s.on((t) => { cam(s); const k = smooth(seg(t, s.a, s.a + 1.1)), f = seg(t, s.a + 0.6, s.a + 1.4), c = smooth(seg(t, s.a + 1.2, s.a + 2.6)); T.G.position.y = 1.75 * k; T.G.scale.setScalar(lerp(1.05, 0.66, k)); T.G.rotation.set(0.1, 0.05 * Math.sin(0.9 * (t - t1)) * (1 - k) + 0.25 * k * Math.sin(0.8 * (t - s.a)), 0); T.at(t, 0, 0, 1, 1); B.G.position.set(0, -1.45, 0); B.G.scale.setScalar(0.72); B.G.rotation.set(0.42, 0.2 * (t - s.a), 0); B.at(t, 1, 1, c, f); }); } }
}; void key;
