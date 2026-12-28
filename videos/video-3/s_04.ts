// seven blocks, sixty blocks, and what they are made of
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU, makeRoom } from '../v1/eng';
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
			const f5 = w('five floors'), r3 = w('with three rows'), b4 = w('and four blocks'), tt = w('and four is two times'), all = w('two two three and five'), six = w('with six times ten'), t23 = w('two times three'), t25 = w('and two times five'), ho = w('however you take a number apart'), le = w("that's less harmless"), a = 0.44, e = a * 1.03, gold = 'var(--gold)', C = Array.from({ length: 60 }, () => { const c = cube(a, { hue: 0.04 }); s.add(c); return c; });
			const S = [all, all + 0.72, all + 1.4, w("and five they're all primes") + 0.12], Y = { x: 960, y: 940, s: 96 }, q1 = ho - 0.1, q2 = ho + 1.55, q3 = le - 0.9;
			s.tex('60\\p{a}{{}=5}\\p{b}{{}\\cdot3}\\p{c}{{}\\cdot4}\\p{d}{{}=\\p{e}{2}\\cdot\\p{f}{2}\\cdot\\p{g}{3}\\cdot\\p{h}{5}}', { ...Y, in: s.a + 0.5, out: [six - 0.5, 0.5], parts: { a: f5 + 0.1, b: r3 + 0.1, c: b4 + 0.1, d: tt + 0.3 }, tint: { e: [gold, S[0] - 0.05], f: [gold, S[1] - 0.05], g: [gold, S[2] - 0.05], h: [gold, S[3] - 0.05] } });
			const m6 = makeRoom(s.tex('60=6\\cdot10\\p{b}{{}=\\p{g}{2\\cdot3\\cdot2\\cdot5}}', { ...Y, in: six + 0.1, out: [q1 - 0.1, 0.45], parts: { b: t25 - 0.1 }, tint: { g: [gold, 0] } }), 'b', t25 - 0.1); s.on((t) => m6(t));
			s.tex('60=4\\cdot15=\\p{g}{2\\cdot2\\cdot3\\cdot5}', { ...Y, in: [q1 + 0.45, 0.5], out: [q2 - 0.1, 0.45], tint: { g: [gold, 0] } }); s.tex('60=5\\cdot12=\\p{g}{5\\cdot2\\cdot2\\cdot3}', { ...Y, in: [q2 + 0.45, 0.5], out: [q3 - 0.1, 0.45], tint: { g: [gold, 0] } }); s.tex('60=\\p{g}{2\\cdot2\\cdot3\\cdot5}', { ...Y, in: [q3 + 0.6, 0.6], tint: { g: [gold, 0] } });
			const gap = (k: number, n: number, g: number) => (Math.floor(k / n) + 0) * g; // a wider joint after every n blocks
			s.on((t) => { const F = seg(t, f5 - 0.1, f5 + 0.9), R = seg(t, r3 - 0.1, r3 + 0.9), P = seg(t, tt, tt + 1), M = seg(t, six - 0.6, six + 1.2), S1 = seg(t, t23 - 0.1, t23 + 0.8), S2 = seg(t, t25 - 0.1, t25 + 0.8), M1 = seg(t, q1, q1 + 1.25), M2 = seg(t, q2, q2 + 1.25), M3 = seg(t, q3, q3 + 1.4), fl8 = Math.max(M * (1 - M3)); s.orbit(-28 + 0.7 * (t - s.a), lerp(17, 42, fl8), 15.4, [0, 0, 0], [0, lerp(-95, -45, fl8)]);
				C.forEach((c, i) => { const fl = Math.floor(i / 12), ro = Math.floor((i % 12) / 4), k = i % 4, box = (p: number, f: number, r: number) => V((k - 1.5) * e + (k < 2 ? -1 : 1) * 0.16 * p, (fl - 2) * (e + 0.24 * f), (ro - 1) * (e + 0.36 * r)), r = Math.floor(i / 10), q = i % 10, d = 0.1 * Math.sin(i * 2.4), A = box(P, F, R), arc = (x: number) => { const m = seg(x, 0.18 + d, 0.82 + d); c.position.y += 0.4 * Math.sin(Math.PI * m); return m; };
					c.position.copy(A); const to = (B: THREE.Vector3, x: number) => { if (x <= 0) return; const m = seg(x, 0.18 + d, 0.82 + d); c.position.lerp(B, m); c.position.y += 0.4 * Math.sin(Math.PI * m); }; void arc;
					to(V((q - 4.5) * e + (q < 5 ? -1 : 1) * 0.28 * S2, 0, (r - 2.5) * e + (r < 3 ? -1 : 1) * 0.26 * S1), M);
					const r4 = Math.floor(i / 15), c15 = i % 15; to(V((c15 - 7) * e + gap(c15, 5, 0.24) - 0.24, 0, (r4 - 1.5) * e + (r4 < 2 ? -0.15 : 0.15)), M1);
					const r5 = Math.floor(i / 12), c12 = i % 12; to(V((c12 - 5.5) * e + gap(c12, 4, 0.5) - 0.5 + gap(c12 % 4, 2, 0.1) - 0.05, 0, (r5 - 2) * (e + 0.1)), M2);
					to(box(1, 1, 1), M3); c.fade(seg(t, s.a + 0.012 * i, s.a + 0.7 + 0.012 * i), true);
					// the prime that is being named lights up in the blocks: halves, halves of halves, rows, floors; later a slow light wanders through
					const pu = (x: number) => win(t, x - 0.05, x + 0.3, 0.2, 0.4), hot = Math.max(k < 2 ? pu(S[0]) : 0, k % 2 ? 0 : pu(S[1]), pu(S[2] - 0.12 + 0.14 * ro), pu(S[3] - 0.1 + 0.1 * fl)), wa = seg(t, S[3] + 0.8, S[3] + 1.6), ph = 0.5 + 0.5 * Math.cos(0.9 * c.position.x - 1.1 * c.position.y + 0.7 * c.position.z - 1.5 * t); c.u.lamp.value = 0.3 * hot; c.u.glow.value = 1 + 0.9 * hot + 0.55 * wa * ph * ph * ph; }); });
		}
	}
};
void key; void clamp; void TAU; void THREE; void pin; void win;
