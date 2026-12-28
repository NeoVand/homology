// seven people shake hands: too many on purpose, and then half of it. And the same number as a staircase
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU } from '../v1/eng';
import { V, lamp, line, straight, cube, Beads, pin } from './kit3';
import type { PaletteName } from '$lib/three/materials';
const w = words('hands');
const seat = (k: number, R = 2.35, n = 7) => V(R * Math.sin((k / n) * TAU), 0, -R * Math.cos((k / n) * TAU));
export const shots: Record<string, Shot> = {
	// 23 · seven guests and all their handshakes
	hands: {
		a: w("here's another one") - 0.4, b: w('we can check it') - 0.4,
		make(s) {
			const sh = w('and everybody shakes hands'), six = w('everyone shakes six'), sev = w('and there are seven people'), f42 = w("that's forty two"), two = w('has two ends'), hf = w("so it's half of that"), t21 = w("so it's half of that twenty one", true) - 0.75, G = new THREE.Group(); s.add(G); const L = Array.from({ length: 7 }, (_, k) => { const m = lamp(0.27, 'gold'); m.position.copy(seat(k)); G.add(m); return m; }), P: { a: number; b: number; d: number; T: ReturnType<typeof line>; H: ReturnType<typeof line> }[] = [];
			for (let d = 1; d <= 3; d++) for (let a = 0; a < 7; a++) { const b = (a + d) % 7, f = straight(seat(a), seat(b)); P.push({ a, b, d, T: line(G, f, (['blue', 'violet', 'teal'] as PaletteName[])[d - 1], { width: 1.7, halo: 12, waves: 0.6, phase: a / 7 }), H: line(G, f, 'gold', { width: 2, halo: 14, waves: 0.4 }) }); } const B = new Beads(42, 0.055).add(G);
			s.tex('\\p{a}{7\\cdot6=42}', { x: 1430, y: 540, s: 112, in: six, out: [hf - 0.4, 0.6], parts: { a: f42 - 0.1 } }); s.tex('\\frac{7\\cdot6}{2}\\p{b}{{}=\\p{g}{21}}', { x: 1430, y: 540, s: 112, in: hf - 0.1, parts: { b: t21 - 0.1 }, tint: { g: ['var(--gold)', 0] } });
			s.on((t) => { const sf = seg(t, six - 0.6, six + 0.6); s.orbit(0, 60, 15, [0, 0, 0], [-300 * sf, 0]); G.rotation.y = -0.045 * (t - s.a); const who = key(t, [[six + 0.2, 0], [sev - 0.1, 0], [f42 + 0.2, 6]]), i = Math.floor(who + 0.5), on = win(t, six - 0.1, f42 + 0.7, 0.4, 0.5); P.forEach(({ a, b, d, T, H }) => { const g = seg(t, sh + 0.55 * (d - 1) + 0.09 * a, sh + 0.7 + 0.55 * (d - 1) + 0.09 * a), me = a === i || b === i ? clamp(1 - 2.2 * Math.abs(who - i)) : 0; T.at(t, g, 1.05 * (1 - 0.55 * on)); H.at(t, 1, 1.15 * me * on); });
				const e = win(t, two - 0.2, hf + 0.5, 0.6, 1); P.forEach(({ a, b }, n) => [seat(a).lerp(seat(b), 0.17), seat(b).lerp(seat(a), 0.17)].forEach((v, j) => B.set(2 * n + j, j ? v.lerp(seat(a).lerp(seat(b), 0.17), seg(t, hf, hf + 1.1)) : v, j ? e : Math.max(e, 0.0), 1))); L.forEach((m, k) => m.set(seg(t, s.a + 0.09 * k, s.a + 0.7 + 0.09 * k), 0.85 + 0.15 * on * clamp(1.5 - 2.2 * Math.abs(who - k)))); });
		}
	},
	// 24 · they come in one at a time: a staircase, and two of them make a rectangle
	arrive: {
		a: w('we can check it') - 0.4, b: words('gauss')("there's a story") - 0.5,
		make(s) {
			const q = [w('the second one shakes one'), w('the third one two'), w('and the last one six')], pl = w('one plus two plus three'), up = w('up to six'), st = w("it's a staircase"), rec = w('make a rectangle'), one = w('so one of them'), T = [s.a + 0.9, q[0], q[1], lerp(q[1], q[2], 0.35), lerp(q[1], q[2], 0.6), lerp(q[1], q[2], 0.82), q[2]], a = 0.53, e = 0.555, Gd = new THREE.Group(); s.add(Gd); const c0 = V(-2.65, 0, 0), L = Array.from({ length: 7 }, (_, k) => { const m = lamp(0.21, 'gold'); s.add(m); return m; }), H: { a: number; b: number; T: ReturnType<typeof line> }[] = []; for (let b = 1; b < 7; b++) for (let k = 0; k < b; k++) H.push({ a: k, b, T: line(s, () => {}, b % 2 ? 'teal' : 'violet', { width: 1.5, halo: 11, waves: 0.5 }) });
			const mk = (g: THREE.Group, o: any) => { const R: { c: ReturnType<typeof cube>; i: number; j: number }[] = []; for (let i = 0; i < 6; i++) for (let j = 0; j <= i; j++) { const c = cube(a, o); c.position.set((i - 2.5) * e, (j - 2.5) * e, 0); g.add(c); R.push({ c, i, j }); } s.add(g); return R; }, g1 = new THREE.Group(), g2 = new THREE.Group(), A = mk(g1, { hue: 0.02 }), B = mk(g2, { tint: 'gold', mix: 0.8 });
			s.tex('1+2+3+4+5+6\\p{a}{{}=\\frac{6\\cdot7}{2}}\\p{b}{{}=21}', { x: 960, y: 930, s: 92, in: pl - 0.1, parts: { a: rec + 0.6, b: { in: one + 0.4, c: 'var(--gold)' } } }); void up;
			s.on((t) => { const m = seg(t, st - 0.6, st + 0.5), tw = w('and two of the same'), /* the second one comes out from behind the first, and both are whole in the picture all the time */ d = seg(t, tw - 0.25, tw + 1.05), k = seg(t, rec - 0.9, rec + 0.45); s.orbit(lerp(-8, -14, m) + 0.3 * (t - s.a), 13, 15.8, [0, 0, 0], [0, -80]); L.forEach((q, i) => { const p = seat(i, 1.55), o = seg(t, T[i] - 0.55, T[i]) * (1 - m), far = 1 + 0.55 * (1 - seg(t, T[i] - 0.6, T[i] + (i ? 0.02 : 1.1))), v = V(c0.x + p.x * far, -p.z * 0.98 * far, 0); q.position.copy(v); q.set(o, 0.9); /* solid until it is gone: the threads that end in it never shine through */ (q.ball.material as THREE.Material).depthWrite = o > 0.02; }); H.forEach(({ a: x, b, T: th }) => { const f = (n: number) => { const p = seat(n, 1.55); return V(c0.x + p.x, -p.z * 0.98, 0); }; th.lay(straight(f(b), f(x))); th.at(t, seg(t, T[b], T[b] + 0.5), 1.1 * (1 - m)); });
				g1.position.set(lerp(2.6, 0, m) - 2.15 * d * (1 - k), lerp(0.05, 0.05 - e / 2, m), 0); A.forEach(({ c, i, j }) => { const o = seg(t, T[i + 1] + 0.06 * j, T[i + 1] + 0.5 + 0.06 * j); c.fade(o, true); c.position.y = (j - 2.5) * e + 0.5 * (1 - o); }); g2.rotation.z = Math.PI * k; g2.position.set(2.15 * d * (1 - k), lerp(0.05 - e / 2, 0.05 + e / 2, k) + 0.12 * Math.sin(2 * Math.PI * k) - 0.3 * Math.sin(Math.PI * k) ** 2, lerp(-0.62, 0, seg(t, tw + 0.5, tw + 1.05)) + 0.62 * seg(t, rec - 0.9, rec - 0.55) * (1 - seg(t, rec + 0.15, rec + 0.55))); const o2 = seg(t, tw - 0.15, tw + 0.35); B.forEach(({ c }) => c.fade(o2, true)); });
		}
	}
};
void pin;
