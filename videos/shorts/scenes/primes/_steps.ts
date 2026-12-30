// walks around a ring: a week has no shortcut, a clock has. And the numbers that nothing goes into
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU } from '../v1/eng';
import { V, week, Dial, Beads, line, pin, cube } from '../v3/kit3';
import { block } from '../v2/parts';
const w = words('star'), wb = words('brick');
const star = (D: Dial, st: number, c: any, o: any = {}) => { const n = D.q.n, L = [0]; do L.push((L[L.length - 1] + st) % n); while (L[L.length - 1] !== 0); return L.slice(1).map((b, i) => ({ a: L[i], b, th: line(D.g, D.chord(L[i], b, 0.1), c, { width: 1.8, halo: 13, waves: 0.4, phase: 0.2 * i, ...o }) })); };
export const shots: Record<string, Shot> = {
	// 7 · steps of three around the week
	star: {
		a: w('back to the week') - 0.45, b: w('then try a clock') - 0.35,
		make(s) {
			const q = [w('friday'), w('monday'), w('thursday')], al = w('all seven and then'), two = w('with steps of two'), four = w('and with four'), five = w('or five'), D = week(s), T = [...q.map((x) => x - 0.45), al - 0.25, al + 0.25, al + 0.75, al + 1.3], A = star(D, 3, 'gold'), B = star(D, 2, 'teal'), C = star(D, 4, 'violet'), E = star(D, 5, 'rose'), L = new Beads(1, 0.11).add(D.g);
			s.on((t) => { s.orbit(0, 66, 15.2, [0, 0, 0]); D.g.rotation.y = 0.05 * Math.sin(0.4 * (t - s.a)); const o1 = 1 - seg(t, two - 0.7, two), o2 = win(t, two, four - 0.35, 0.3, 0.35), o3 = win(t, four, five - 0.35, 0.3, 0.35), v = D.pos(0, 0.1, D.inner), hit = [1, 0, 0, 0, 0, 0, 0]; A.forEach(({ a, b, th }, i) => { const g = seg(t, T[i], T[i] + 0.55); th.at(t, g, 1.2 * o1); if (g > 0) D.chord(a, b, 0.1)(g, v); hit[b] = Math.max(hit[b], seg(g, 0.75, 1)); });
				L.set(0, v, seg(t, w('walk around it'), w('walk around it') + 0.5) * o1, 1); B.forEach(({ th }, i) => th.at(t, seg(t, two + 0.12 * i, two + 0.4 + 0.12 * i), 1.2 * o2)); C.forEach(({ th }, i) => th.at(t, seg(t, four + 0.08 * i, four + 0.3 + 0.08 * i), 1.2 * o3)); E.forEach(({ th }, i) => th.at(t, seg(t, five + 0.1 * i, five + 0.4 + 0.1 * i), 1.2));
				D.place(t, { shown: (k) => seg(t, s.a + 0.04 * k, s.a + 0.7 + 0.04 * k), line: seg(t, s.a, s.a + 0.9), lit: (k) => hit[k] }); });
		}
	},
	// 8 · steps of four around a clock, and the week beside it
	clock: {
		a: w('then try a clock') - 0.4, b: w('numbers like that are called') - 0.35,
		make(s) {
			const q = [w('twelve four eight'), w('four eight and'), w('eight and twelve'), w('and twelve again')], ot = w('the other nine'), fo = w('four goes into twelve'), se = w('but nothing goes into seven'), D = new Dial(s, { n: 12, R: 2.45, r: 0.44, clock: true, tex: true, size: 50, names: Array.from({ length: 12 }, (_, i) => `${i || 12}`) }), K = week(s, { R: 1.75, r: 0.42, size: 40 }), T = star(D, 4, 'gold'), U = star(K, 3, 'gold'), L = new Beads(1, 0.11).add(D.g);
			s.on((t) => { s.orbit(0, 66, 15.2); const m = seg(t, se - 1.1, se + 0.2), v = D.pos(0, 0.1, D.inner), hit = Array(12).fill(0); hit[0] = seg(t, q[0] - 0.1, q[0] + 0.3); D.g.position.z = -2.75 * m; D.g.scale.setScalar(1 - 0.16 * m); K.g.position.z = 2.75; K.g.scale.setScalar(1.12); T.forEach(({ a, b, th }, i) => { const g = seg(t, q[i + 1] - 0.4, q[i + 1] + 0.15); th.at(t, g, 1.25); if (g > 0) D.chord(a, b, 0.1)(g, v); hit[b] = Math.max(hit[b], seg(g, 0.75, 1)); }); L.set(0, v, seg(t, q[0] - 0.3, q[0] + 0.2) * (1 - seg(t, ot, ot + 0.6)), 1);
				const dim = 1 - 0.62 * seg(t, ot - 0.2, ot + 0.7); D.place(t, { shown: (k) => seg(t, s.a + 0.03 * k, s.a + 0.7 + 0.03 * k), named: (k) => (k % 4 ? dim : 1), line: seg(t, s.a, s.a + 0.9), lit: (k) => hit[k] }); D.st.forEach((x, k) => { if (k % 4) x.u.uBrightness.value = dim; });
				const kk = seg(t, se - 0.3, se + 0.6); U.forEach(({ th }, i) => th.at(t, seg(t, se + 0.3 + 0.16 * i, se + 0.7 + 0.16 * i), 1.2 * kk)); K.place(t, { shown: () => kk, line: kk, lit: (k) => seg(t, se + 0.6 + 0.16 * ((k * 5) % 7), se + 0.9 + 0.16 * ((k * 5) % 7)) }); }); void fo;
		}
	},
	// 9 · the primes among the first hundred numbers
	primes: {
		a: w('numbers like that are called') - 0.4, b: wb('you can feel it') - 0.45,
		make(s) {
			const L6 = [w('two three five'), w('three five'), w('five seven'), w('seven eleven'), w('eleven thirteen'), w('thirteen and')], on = w('and so on'), P = (n: number) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }, a = 0.9, h = 0.46, G = new THREE.Group(); s.add(G); let c = 0;
			const N = Array.from({ length: 60 }, (_, i) => { const n = i + 1, p = P(n), b = block(a * 0.9, 0.22, h * 1.72, { r: 0.05, tint: p ? 'gold' : undefined, mix: 0, op: 0.92 }), x = (i % 12) - 5.5, z = Math.floor(i / 12) - 2, T = p ? (c < 6 ? L6[c] : on + 0.13 * (c - 6)) - 0.1 : 1e9; if (p) c++; b.position.set(x * a, 0, z * h * 1.92); G.add(b); return { n, p, b, T, x, z, it: s.tex(`${n}`, { x: 0, y: 0, s: 42 }) }; });
			s.on((t) => { s.orbit(0, 54, 18.6, [0, 0.1, 0]); G.rotation.y = 0.05 * Math.sin(0.35 * (t - s.a)); G.updateMatrixWorld(); N.forEach(({ n, p, b, T, x, z, it }) => { const o = seg(t, s.a + 0.045 * (x + 5.5 + z + 2), s.a + 0.7 + 0.045 * (x + 5.5 + z + 2)), u = p ? seg(t, T, T + 0.55) : 0; b.fade(o); b.position.y = 0.42 * u; b.u.mixT.value = 0.8 * u; b.u.lamp.value = 0.1 * u; pin(s, it, b, V(0, 0.115, 0)); it.o = o * (p ? 1 : 1 - 0.6 * seg(t, on, on + 1.5)); it.el.style.color = u > 0.5 ? '#fff3d2' : ''; void n; }); });
		}
	}
};
void win; void key; void clamp; void lerp; void TAU; void cube;
