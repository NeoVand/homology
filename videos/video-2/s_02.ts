// a mirror at zero
import { THREE, type Shot, words, seg, win, key, lerp } from '../v1/eng';
import { V, NumberLine, Walk, pane, arch, pebble } from './parts';
import { Thread } from '../v1/thread';
const w = words('mirror');
const steps = (a: number, dir: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + dir * i);
export const shots: Record<string, Shot> = {
	// 3 · the line goes on to the left. A mirror stands at zero, and every number gets its image
	mirror: {
		a: w("there's nothing wrong") - 0.7, b: w('and now nothing gets stuck') - 0.1,
		make(s) {
			const left = w('it goes on to the left'), mi = w('put a mirror'), one = w('one has minus one'), two = w('two has minus two'), so = w('and so on'), th = w('and three minus five'), st = w('three steps to the mirror'), be = w('and two more behind it'), z = w('three and minus three make');
			const L = new NumberLine(s, { from: -6, to: 6, u: 1, size: 60 }), P = pane(2.6, 2.5), Y = 0.1; s.add(P); P.rotation.y = Math.PI / 2; P.position.set(0, 1.12, 0);
			const born = (n: number) => (n === -1 ? one + 0.4 : n === -2 ? two + 0.5 : so + 0.3 + 0.28 * (-n - 3)), A = [1, 2, 3, 4, 5].map((n) => { const q = new Thread(90, { width: 1.3, halo: 10, phase: 0.17 * n, hue: 0.12 * n }); q.lay(arch(n, -n, 0.42 + 0.4 * n, Y)); s.add(q.mesh); return { n, q }; });
			const W = new Walk(s, { pos: steps(3, -1, 5), T: [0, 1, 2, 3, 4].map((i) => (i < 3 ? st + 0.15 + 0.4 * i : be + 0.2 + 0.45 * (i - 3))), d: 0.4, h: 0.72, y: Y, hue: 0.72 });
			s.tex('3-5\\p{c}{{}=-2}', { x: 960, y: 925, s: 128, in: th + 0.2, out: z - 0.5, parts: { c: { in: w('behind it', true) + 0.4, c: 'var(--violet)' } } }); s.tex('3+(-3)=0', { x: 960, y: 925, s: 128, in: z + 0.2 });
			const p1 = pebble(V(3, Y, 0.02), 'gold', 0.085, 7), p2 = pebble(V(-3, Y, 0.02), 'violet', 0.085, 7); s.add(p1); s.add(p2);
			s.on((t) => { P.u.uTime.value = t; P.u.k.value = seg(t, mi - 0.2, mi + 1.3); P.position.y = 1.12 + 0.5 * (1 - seg(t, mi - 0.2, mi + 1.3)); s.orbit(-19 + 0.12 * (t - s.a), 20, 13.4, [key(t, [[s.a, 1.2], [left + 2.4, 0]]), 0.35, 0], [0, -50]);
				const wa = win(t, th, z - 0.6, 0.5, 0.5), ar = 1 - seg(t, th - 0.5, th + 0.3), m = seg(t, z + 0.5, z + 1.7); A.forEach(({ n, q }) => q.at(t, seg(t, born(-n) - 0.5, born(-n) + 0.5), ar * (1 - seg(t, z - 0.6, z)) + (n === 3 ? seg(t, z - 0.3, z + 0.3) : 0))); W.at(t, wa);
				{ const k = seg(t, z - 0.25, z + 0.3) * (1 - seg(t, z + 1.45, z + 1.85)); p1.fade(k); p2.fade(k); } arch(3, 0.02, 0.8, Y, 0.02)(m, p1.position); arch(-3, -0.02, 0.8, Y, 0.02)(m, p2.position);
				L.place(t, { from: lerp(0, -7, seg(t, left, left + 2)), shown: (n) => (n < 0 ? 0.45 * seg(t, left + 0.25 * -n, left + 0.25 * -n + 0.8) + 0.55 * seg(t, born(n) - 0.4, born(n) + 0.3) : 1), named: (n) => (n < 0 ? seg(t, born(n), born(n) + 0.6) : 1), lit: (n) => Math.max(wa * W.lit(t, n), Math.abs(n) === 3 ? win(t, z, z + 0.8, 0.4, 0.5) : 0, n === 0 ? seg(t, z + 1.4, z + 1.9) * 0.8 : 0) }); });
		}
	},
	// 4 · all of them together
	integers: {
		a: w('and now nothing gets stuck') - 0.4, b: w('for numbers zahlen', true) + 2.4,
		make(s) {
			const L = new NumberLine(s, { from: -26, to: 26, u: 1, size: 50, names: [-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7] }), P = pane(2.4, 2.2), nm = w('this letter'), Y = 0.1; s.add(P); P.rotation.y = Math.PI / 2; P.position.set(0, 1.0, 0);
			const hop = [[4, -2], [-3, 1], [1, 6], [-5, -1]].map(([a, b], i) => { const q = new Thread(90, { width: 1.3, halo: 10, hue: 0.2 * i }); q.lay(arch(a, b, 0.55 + 0.12 * Math.abs(a - b), Y)); s.add(q.mesh); return q; }), t0 = w('take any number'); s.tex('\\Z', { x: 960, y: 215, s: 240, c: 'var(--gold)', in: [nm - 0.3, 1.2] });
			s.on((t) => { P.u.uTime.value = t; s.orbit(-24 + 0.35 * (t - s.a), 19, key(t, [[s.a, 13.4], [nm, 15.5]]), [0, 0, 0], [0, 170 * seg(t, t0, nm)]); hop.forEach((q, i) => q.at(t, seg(t, t0 + 0.9 * i, t0 + 0.9 * i + 0.9), win(t, t0 + 0.9 * i, t0 + 0.9 * i + 2.2, 0.3, 0.8))); L.place(t, { lit: (n) => (n === 0 ? 0 : 0) }); });
		}
	}
};
void THREE;
