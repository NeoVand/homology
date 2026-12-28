// seven blocks, sixty blocks, and what they are made of
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU } from '../v1/eng';
import { V, cube, pin } from './kit3';
const w = words('brick'), we = words('euclid');
export const shots: Record<string, Shot> = {
	// 10 · seven blocks: one long row and nothing else
	seven: {
		a: w('you can feel it') - 0.45, b: w('but take sixty') - 0.35,
		make(s) {
			const ro = w('make one long row'), no = w('and no other'), e = 0.98, a = 0.9, C = Array.from({ length: 7 }, (_, i) => { const c = cube(a, { hue: 0.02 }); s.add(c); return c; });
			s.tex('7=7\\cdot1', { x: 960, y: 880, s: 104, in: ro + 0.2 });
			s.on((t) => { const m = win(t, no - 0.55, s.b - 0.95, 0.85, 0.8); s.orbit(-14 + 0.8 * (t - s.a), 20 + 22 * m, 15, [0, 0, 0], [0, -40]); C.forEach((c, i) => { const A = V((i - 3) * e, 0, 0), B = i < 6 ? V(((i % 3) - 1.35) * e, 0, (i < 3 ? 0.5 : -0.5) * e) : V(2.55 * e, 0, 0.5 * e); c.position.copy(A).lerp(B, m); c.position.y = 0.55 * Math.sin(Math.PI * m) * (i % 2 ? 1 : 0.6); c.fade(seg(t, s.a + 0.08 * i, s.a + 0.7 + 0.08 * i), true); c.u.lamp.value = i === 6 ? 0.42 * m : 0; }); });
		}
	},
	// 11 · sixty blocks come apart, twice, into the same primes
	sixty: {
		a: w('but take sixty') - 0.4, b: we('now take two numbers') - 0.45,
		make(s) {
			const f5 = w('five floors'), r3 = w('with three rows'), b4 = w('and four blocks'), tt = w('and four is two times'), all = w('two two three and five'), six = w('with six times ten'), t23 = w('two times three'), t25 = w('and two times five'), sm = w("it's the same four"), a = 0.44, C = Array.from({ length: 60 }, () => { const c = cube(a, { hue: 0.04 }); s.add(c); return c; });
			s.tex('60\\p{a}{{}=5}\\p{b}{{}\\cdot3}\\p{c}{{}\\cdot4}\\p{d}{{}=2\\cdot2\\cdot3\\cdot5}', { x: 960, y: 940, s: 96, in: s.a + 0.5, out: six - 0.5, parts: { a: f5 + 0.1, b: r3 + 0.1, c: b4 + 0.1, d: { in: tt + 0.3, c: 'var(--gold)' } } }); s.tex('60\\p{a}{{}=6\\cdot10}\\p{b}{{}=2\\cdot3}\\p{c}{{}\\cdot2\\cdot5}', { x: 960, y: 940, s: 96, in: six - 0.1, parts: { a: six + 0.2, b: { in: t23, c: 'var(--gold)' }, c: { in: t25, c: 'var(--gold)' } } }); void all; void sm;
			s.on((t) => { const F = seg(t, f5 - 0.1, f5 + 0.9), R = seg(t, r3 - 0.1, r3 + 0.9), P = seg(t, tt, tt + 1), M = seg(t, six - 0.6, six + 1.2), S = seg(t, t23 - 0.1, t23 + 0.8), S2 = seg(t, t25 - 0.1, t25 + 0.8); s.orbit(-28 + 0.7 * (t - s.a), lerp(17, 42, M), 15.4, [0, 0, 0], [0, lerp(-95, -45, M)]); const e = a * 1.03; C.forEach((c, i) => { const fl = Math.floor(i / 12), ro = Math.floor((i % 12) / 4), k = i % 4, A = V((k - 1.5) * e + (k < 2 ? -1 : 1) * 0.16 * P, (fl - 2) * (e + 0.24 * F), (ro - 1) * (e + 0.36 * R)), r = Math.floor(i / 10), q = i % 10, B = V((q - 4.5) * e + (q < 5 ? -1 : 1) * 0.28 * S2, 0, (r - 2.5) * e + (r < 3 ? -1 : 1) * 0.26 * S), d = 0.1 * Math.sin(i * 2.4), m = seg(M, 0.18 + d, 0.82 + d); c.position.copy(A).lerp(B, m); c.position.y += 0.4 * Math.sin(Math.PI * m); c.fade(seg(t, s.a + 0.012 * i, s.a + 0.7 + 0.012 * i), true); }); });
		}
	}
};
void key; void clamp; void TAU; void THREE; void pin; void win;
