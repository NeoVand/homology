// the question: a city, two corners, a taxi and a bird
import { THREE, type Shot, words, seg, win, key, clamp, V, chain, line, pebble, by, cornerMark, Thread, toned, ground, TAU } from './kit5';
import { City, Taxi, Bird, Beam, pane } from './city';
import { ov } from './road';
const w = words('open');
export const shots: Record<string, Shot> = {
	town: {
		a: 0, b: w("because we're still packing") - 0.35,
		make(s) {
			const here = w('this corner'), there = w('to that one'), ac = w('four blocks across'), up = w('three blocks up'), sev = w('it drives seven') + 0.5, bi = w('but how far is it for'), less = w('less than seven'), ex = w('but exactly how far');
			const t0 = ac - 0.5, t1 = Math.max(sev + 0.25, t0 + 6), go = (t: number) => { /* it starts and stops gently, and drives evenly in between */ const x = clamp((t - t0) / (t1 - t0)), e = 0.09; return 7 * (x < e ? (x * x) / (2 * e) : x > 1 - e ? 1 - e - ((1 - x) * (1 - x)) / (2 * e) : x - e / 2) / (1 - e); };
			const low = (i: number, j: number) => i >= -1 && i <= 5 && j >= -4 && j <= 0, height = (i: number, j: number, r: number) => { if (j >= 0) return 0.09 + 0.09 * r + 0.05 * Math.min(3, j) * r; if (low(i, j)) return 0.13 + 0.17 * r; const n = Math.exp(-(((i - 1) / 5) ** 2) - ((j + 11.5) / 4) ** 2), e = Math.exp(-(((i - 11) / 3) ** 2) - ((j + 7) / 4) ** 2), q = Math.exp(-(((i + 9) / 3.2) ** 2) - ((j + 9) / 5) ** 2); return 0.17 + 0.26 * r + (n * 2.5 + e * 1.5 + q * 1.3) * (0.25 + 0.75 * r ** 1.6); };
			const C = new City(s, { height, cars: 110, avoid: (t) => { const d = go(t); return t < t0 - 0.5 || t > t1 + 3 ? (t < t0 ? [0, 0] : [4, -3]) : d < 4 ? [d, 0] : [4, -(d - 4)]; }, span: [0, s.b + 0.5] });
			const T = ov(new Taxi(s, 0.27, C.u)), B = new Bird(s, 0.34), y = 0.028;
			const P = chain([V(0, y), V(4, y), V(4, y, -3)], false, { width: 2.3, halo: 14, tint: ['gold', 'gold'], order: 4, depth: false }); s.add(P.mesh); const tri = pane(s, V(0, y), V(4, y), V(4, y, -3), [0.36, 0.72, 0.86]), sq = chain([V(4 - 0.26, y), V(4 - 0.26, y, -0.26), V(4, y, -0.26)], false, { width: 1.6, halo: 10, tint: 'gold', order: 4, depth: false }); s.add(sq.mesh);
			// the two corners: a ring on the ground and a light that stands over it
			const ends = [[V(0, y), 'gold', here], [V(4, y, -3), 'teal', there]].map(([p, c, at]) => { const q = p as THREE.Vector3, R = new Thread(80, { width: 1.7, halo: 13, waves: 2 }); toned(R, c as any); s.add(R.mesh); const S = new Beam(s, q, c === 'gold' ? [1, 0.74, 0.32] : [0.36, 0.9, 0.84]), b = pebble(q.clone(), c as any, 0.055, 9); s.add(b); return { q, R, S, b, at: at as number }; });
			const F = line(s, () => {}, 'teal', { width: 2, halo: 15, depth: false, order: 6 }, 40), top = sev + 0.3, H = 0.36, Y = 12.4, ce = (1 - H / Y) /* it flies a little above the roofs: seen from the camera, its way ends exactly over the two corners */, f0 = bi + 0.1, f1 = Math.max(less + 0.2, f0 + 3.4), air = (x: number, o: THREE.Vector3) => o.set(2 + (4 * x - 2) * ce, H, -1.5 - (3 * x - 1.5) * ce); F.lay(air);
			const four = s.tex('4', { x: 0, y: 0, s: 92, c: 'var(--gold)', in: [ac, 0.8] }), three = s.tex('3', { x: 0, y: 0, s: 92, c: 'var(--gold)', in: [up, 0.8] }), n = s.live((t) => `${Math.max(1, Math.floor(go(t) + 0.02))}`, { x: 0, y: 0, s: 84, c: 'var(--ink)', in: [t0 + 0.9, 0.5], out: [bi - 0.5, 0.7] }), q1 = s.tex('<7', { x: 0, y: 0, s: 88, c: 'var(--teal)', in: [less - 0.3, 0.6], out: [ex + 0.15, 0.5] }), q2 = s.tex('?', { x: 0, y: 0, s: 112, c: 'var(--teal)', in: [ex + 0.25, 0.8] });
			cornerMark(s, 1.2); const v = V(); /* the numbers stand over a town full of lights: each on a little night of its own */ [four, three, n, q1, q2].forEach((it) => ground(it));
			s.on((t) => {
				const z = (K: [number, number][]) => key(t, K); s.orbit(z([[0, -16], [ac + 1.2, -6], [top, -3], [top + 2.6, 0], [s.b + 1, 0]]), z([[0, 10], [there + 0.6, 40], [sev, 56], [top + 2.6, 87], [s.b + 1, 87]]), z([[0, 16.5], [there + 1, 12], [sev, 11], [top + 2.6, 12.4], [s.b + 1, 12.4]]), [z([[0, 1.6], [there + 0.6, 2.1], [top + 2.6, 2]]), z([[0, 0.55], [there + 0.6, 0]]), z([[0, -3.8], [there + 0.6, -1.9], [top + 2.6, -1.5]])]);
				C.at(t, { k: seg(t, 0, 1.1), dim: 0.45 * seg(t, ac - 0.6, ac + 1) + 0.3 * seg(t, ex - 0.4, ex + 0.8) });
				const d = go(t); T.drive(d); const e0 = d < 6.99 ? d - 0.1 * clamp((7 - d) * 4) : 7; /* the line ends under the car */ P.p1[0] = clamp(e0 / 4); P.p1[1] = clamp((e0 - 4) / 3); P.set(); P.at(t, 1.1 * seg(t, t0, t0 + 0.4));
				ends.forEach(({ q, R, S, b, at }, i) => { const k = seg(t, at - 0.1, at + 0.7), r = 0.2 + 0.018 * Math.sin(1.9 * t + 2 * i); R.lay((x, o) => o.set(q.x + r * k * Math.cos(x * TAU), y, q.z + r * k * Math.sin(x * TAU))); R.at(t, 1, 0.95 * k); S.at(k * (1 - seg(t, top, top + 1.8)), 0.3 + 0.7 * seg(t, at - 0.1, at + 1.1)); const m = i ? k * (1 - seg(t, t1 - 1.1, t1 - 0.4)) : seg(t, t0 + 0.7, t0 + 1.5); /* where the taxi stands, there is no other light */ b.fade(m); b.scale.setScalar(Math.max(1e-3, m)); });
				/* the bird comes from outside, flies straight over both corners at an even pace, and leaves; over the city it draws its line */ const x = (t - f0) / (f1 - f0); air(x, v); B.g.position.copy(v); B.g.rotation.set(0, Math.atan2(3, 4), 0); const gl = Math.max(win(t, f0 + 1.0, f0 + 2.2, 0.4, 0.4), win(t, f1 + 0.5, f1 + 2, 0.4, 0.4)); B.at(2.1 * (t - f0), 1 - 0.95 * gl, x > -0.75 && x < 1.9 ? 1 : 0); F.at(t, clamp(x), x > 0 ? 1.05 : 0);
				const fam = w('to answer that'); tri.at(t, seg(t, fam - 0.2, fam + 1.4)); sq.at(t, seg(t, fam, fam + 0.5), seg(t, fam, fam + 1)); by(s, four, V(2, 0, 0), 0, 78); by(s, three, V(4, 0, -1.5), 74, 0); T.g.getWorldPosition(v); const e = s.px(v), h = clamp((d - 3.7) / 0.6), m = h * h * (3 - 2 * h); n.q.x = e[0] - 80 * m; n.q.y = e[1] - 86 * (1 - m) - 4; by(s, q1, V(2, H, -1.5), -96, -74); by(s, q2, V(2, H, -1.5), -66, -62);
			});
		}
	}
};
