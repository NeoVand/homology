// the two big words of the course, at the pond: the way that comes back is homology; the one who keeps count is cohomology
import { THREE, type Shot, words, seg, win, lerp, key, clamp, V, TAU, line, pebble, pond, on, W, MOON, GO, VI } from './kit';
import { over } from './s_01';
const w = words('open');
export const shots: Record<string, Shot> = {
	door: {
		a: w('and it opens the door') - 0.4, b: w("so let's take it step by step") - 0.35,
		make(s) {
			const ho = w('homology is about ways') - 0.1, ba = w('back to where they started') + 0.6, li = w('like your walk') - 0.1, co = w('and cohomology is about') + 0.1, ke = w('keeps count of them') - 0.1, met = w("you'll have met both") - 0.1, wa = w('right here') - 0.1, P = pond({}); s.add(P.g);
			const th = line(s, (x: number, o: THREE.Vector3) => o.copy(on(TAU * x, W, 0.006)), 'gold', { width: 2.3, halo: 14, waves: 3, order: 45, depth: true, ahead: 0.08 }, 420), sp = pebble(V(), 'gold', 0.075, 3); s.add(sp); over(sp, 46);
			const H = s.word('homology', { x: 1570, y: 236, s: 96, c: GO, in: [ho, 1.0] }), h2 = s.word('ways that come back', { x: 1570, y: 320, s: 44, in: [ho + 1.4, 0.8] }), C = s.word('cohomology', { x: 1570, y: 830, s: 96, c: VI, in: [co, 1.0] }), c2 = s.word('whoever keeps count', { x: 1570, y: 914, s: 44, in: [co + 1.6, 0.8] });
			/* the light walks once around while the first word is explained; it goes on, and the lamp in the boat follows it, from the second word on */ const T0 = ho + 0.5, T1 = Math.max(ba, T0 + 5.2), v = TAU / (T1 - T0), A = (t: number) => { if (t < T0) return 0; const q = Math.min(t, T1) - T0, r = clamp(q / (T1 - T0)); const z = t < T1 ? TAU * (r < 0.12 ? (r * r) / 0.24 / 0.94 : (r - 0.06) / 0.94) : TAU + v * 1.0 * (t - T1) * 0.62; return z; };
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.75, s.b - 0.05), k = seg(t, s.a, s.a + 1.0) * end, a = A(t), g = clamp(a / TAU), lk = seg(t, co - 0.6, co + 0.5); s.orbit(lerp(-26, 14, seg(t, s.a - 5, s.b + 5)), lerp(30, 24, seg(t, s.a, s.b)), lerp(17.4, 16.4, seg(t, s.a, s.b + 2)), [0, 0.2, 0.1], [-330, 10]);
				/* whoever walks is the light on the way, the figure itself stands behind it */ const q = on(a, W); P.at(t, { k, who: { p: [q.x, -q.z], dir: a + Math.PI / 2, ph: (a * W) / 0.66, go: t > T0 ? 1 : 0, up: 0 }, sit: 0.35 * Math.sin(0.35 * t), boat: { a, lamp: lk * k, len: 2.75 }, moon: MOON, dim: 0.12 });
				th.mesh.visible = g > 0.003 && k > 0.003; th.at(t, g, k * (1 + 0.3 * win(t, met, wa + 1, 0.5))); sp.position.copy(on(a, W, 0.05)); sp.fade(0); for (const i of [H, h2, C, c2]) i.o = end; H.k = 1 + 0.05 * win(t, met, met + 0.8, 0.4); C.k = 1 + 0.05 * win(t, met + 0.7, met + 1.6, 0.4); void ke; void li; void key; void MOON;
			});
		}
	}
};
