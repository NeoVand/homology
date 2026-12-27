// what is three minus five?
import { cornerMark } from '../v1/ergo';
import { THREE, type Shot, words, seg, win, lerp, key } from '../v1/eng';
import { V, NumberLine, Walk, box, block, thread } from './parts';
import { helicoid } from './helicoid';
const w = words('open');
const steps = (a: number, dir: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + dir * i);
export const shots: Record<string, Shot> = {
	// 1 · the counting numbers, 3 + 5, and then 3 − 5: the light runs out of places to stand on
	three: {
		a: 0, b: w('see why minus') - 0.05,
		make(s) {
			const inv = w('one small invention') + 0.2, L = new NumberLine(s, { from: -3, to: 16, u: 1, size: 62, ends: [0.6, 3], names: Array.from({ length: 17 }, (_, i) => i) }), a = w('and add five'), m = w('three minus five'), b = w('you walk back'), two = w('there are two steps left'), Y = 0.1;
			const P = new Walk(s, { pos: steps(3, 1, 5), T: [0, 1, 2, 3, 4].map((i) => a + 0.1 + 0.34 * i), d: 0.4, h: 0.75, y: Y }), Q = new Walk(s, { pos: steps(3, -1, 5), T: [0, 1, 2, 3, 4].map((i) => (i < 3 ? b + 0.5 + 0.62 * i : two + 0.4 + 0.8 * (i - 3))), d: 0.55, h: 0.75, y: Y, ghost: [3, 4], hue: 0.72, c: 'gold' });
			s.tex('\\p{a}{3}\\p{b}{{}+5}\\p{c}{{}=8}', { x: 960, y: 905, s: 132, in: 0.7, out: m - 0.5, parts: { b: a + 0.1, c: w("that's eight") } });
			s.tex('\\p{a}{3}\\p{b}{{}-5}\\p{c}{{}={}}\\p{q}{\\,?}', { x: 960, y: 905, s: 132, in: m + 0.1, parts: { b: w('minus five') - 0.1, c: w('minus five', true), q: { in: w('minus five', true) + 0.1, c: 'var(--gold)' } } });
			cornerMark(s, 0.5); s.on((t) => { const x = key(t, [[0, 5.0], [m - 0.6, 5.0], [b + 1, 1.2]]); s.orbit(-16 + 0.3 * t, 21, 12.6, [x, 0, 0], [0, -70]); const p = 1 - seg(t, m - 0.6, m), q = seg(t, m - 0.2, m + 0.4); P.at(t, p); Q.at(t, q); L.place(t, { from: lerp(0, -3.5, seg(t, inv, inv + 1.4)), shown: (n) => (n >= 0 ? 1 : seg(t, inv + 0.25 - 0.22 * n, inv + 1.1 - 0.22 * n)), lit: (n) => Math.max(p * P.lit(t, n), q * Q.lit(t, n) * (n < 0 ? seg(t, inv + 0.6, inv + 1.5) : 1)) }); });
		}
	},
	// 2 · what the rest of the video will show, in three glances
	promise: {
		a: w('see why minus') - 0.15, b: w('twelve hundred years old', true) + 1.6,
		make(s) {
			const h = w('minus times minus'), n = w('one letter can'), r = w("on a riddle that's"), H = helicoid({ n: 4, u: 0.33, h: 1.35, turns: 2, r: 0.032 }), B = box(1.55), G = new THREE.Group(); s.add(H.g); s.add(B); s.add(G);
			const X = 0.93, F = 1.55, q = 0.06, d = 0.3 /* three and five, as in the riddle */, T = [block(X, X, d, { tint: 'violet' }), block(F, X, d, { tint: 'teal' }), block(X, F, d, { tint: 'teal' })]; T[0].position.set(-F / 2 - q / 2, F / 2 + q / 2, 0); T[1].position.set(X / 2 + q / 2, F / 2 + q / 2, 0); T[2].position.set(-F / 2 - q / 2, -X / 2 - q / 2, 0); G.add(...T);
			s.on((t) => { const o = [h - 0.45, n, r].map((x) => seg(t, x - 0.3, x + 0.9)); s.orbit(0, 6, 14); H.at(t, 1, o[0]); H.g.position.set(-3.5, 0, 0); H.g.rotation.y = 0.3 * (t - h) + 0.5; B.position.set(0, -0.02, 0); B.rotation.set(0.12, -0.5 + 0.16 * (t - n), 0); B.fade(o[1]); G.position.set(3.4, 0, 0); G.rotation.set(-0.3, -0.42 + 0.06 * (t - r), 0); T.forEach((b) => b.fade(o[2])); });
		}
	}
};
void lerp; void win; void V; void thread;
