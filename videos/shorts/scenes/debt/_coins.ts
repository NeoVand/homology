// taking away a debt
import { THREE, type Shot, words, seg, lerp, key } from '../v1/eng';
import { V, coin, NumberLine, arch, toned, pebble } from '../v2/parts';
import { Thread } from '../v1/thread';
import { torus } from '$lib/three/surfaces';
import { glassMesh, setGlassFade } from '$lib/three/materials';
import { geoOf } from '../v1/kit';
const w = words('debt');
export const shots: Record<string, Shot> = {
	// 8 · eight coins, three of them taken by a debt; the debt leaves
	debt: {
		a: w('what about subtracting') - 0.6, b: w('people hope for', true) + 2.6,
		make(s) {
			const q = w('negative number five', true) - 0.3, c0 = w('you have eight of them'), ow = w('but you owe three'), five = w('is five'), off = w('takes away the debt'), r8 = w('then you have eight'), eq = w('three is eight', true) - 0.3, X = (i: number) => ((i % 4) - 1.5) * 1.22, Yc = (i: number) => 1.15 - 1.55 * Math.floor(i / 4);
			const C = Array.from({ length: 8 }, (_, i) => { const c = s.add(coin(0.41)); c.position.set(X(i), Yc(i), 0); return c; }), R = [5, 6, 7].map((i) => { const g = s.add(glassMesh(geoOf(torus(0.5, 0.05), 120, 30), { grid: [0, 0], gridStrength: 0, film: 0.5, tint: 'rose', tintMix: 0.72 })); return { i, g, H: new THREE.Group() }; });
			s.tex('5\\p{b}{{}-(\\p{r}{-3})}\\p{c}{{}=8}', { x: 960, y: 905, s: 132, in: five - 0.2, parts: { b: off - 0.5, r: { in: off - 0.45, c: 'var(--rose)' }, c: eq } }); void five; void r8;
			// first the question, on the line: a light on five, and it could go either way
			const u = 0.98, Y0 = 0.15, L = new NumberLine(s, { from: 0, to: 10, u, size: 54, r: 0.3 * u }), P = pebble(V(), 'gold', 0.1, 7), go = 1e9, out = 1e9, W = [-1, 1].map((d) => { const th = toned(new Thread(120, { width: 1.8, halo: 13, waves: 0.8 }), 'rose'); th.lay(arch(5 * u, (5 + 3 * d) * u, 1.05, 0.1, 0.02)); s.add(th.mesh); return { d, th, it: s.tex('?', { x: 0, y: 0, s: 84, c: 'var(--rose)', in: go + 0.9 + 0.3 * (d > 0 ? 1 : 0), out: out - 0.1 }) }; }); s.add(P); L.g.position.set(-5 * u, Y0, 0); W.forEach(({ th }) => th.mesh.position.set(-5 * u, Y0, 0));
			s.on((t) => { const on = 0; s.orbit(0, lerp(0, 13, on), 12.4, [0, 0, 0], [0, -90]); L.g.visible = on > 0.003; L.place(t, { shown: (n) => on * seg(t, s.a + 0.05 * n, s.a + 0.05 * n + 0.6), line: on, lit: (n) => (n === 5 ? on * seg(t, q - 0.2, q + 0.4) : 0) });
				P.position.set(0, Y0 + 0.14 + 0.03 * Math.sin(2 * t), 0); P.fade(on * seg(t, q - 0.2, q + 0.4)); W.forEach(({ d, th, it }) => { const g = seg(t, go + 0.3 * (d > 0 ? 1 : 0), go + 1.1 + 0.3 * (d > 0 ? 1 : 0)); th.at(t, g, on * (0.95 + 0.25 * Math.sin(1.7 * t + (d > 0 ? 0 : Math.PI)))); const p = s.px(V(3 * d * u * 0.5, Y0 + 1.15, 0.02)); it.q.x = p[0]; it.q.y = p[1] - 52; }); C.forEach((c, i) => { c.fade(seg(t, c0 - 1.9 + 0.09 * i, c0 - 1.3 + 0.09 * i) * (i > 4 ? 1 - 0.62 * seg(t, ow + 0.3, ow + 1.4) * (1 - seg(t, off + 0.8, off + 1.8)) : 1)); c.rotation.set(-0.22, 0.42 + 0.16 * Math.sin(0.5 * t + 0.5 * i), 0); }); R.forEach(({ i, g }, k) => { const a = seg(t, ow + 0.2 * k, ow + 0.2 * k + 0.9), b = seg(t, off + 0.15 * k, off + 0.15 * k + 1.8); setGlassFade(g, a * (1 - seg(b, 0.3, 0.85))); g.position.set(X(i) + 0.25 * b, Yc(i) - lerp(1.4, 0, a) - 0.75 * b, 0.12 + 0.6 * b); g.rotation.set(Math.PI / 2 - 0.22 - 0.9 * b, 0, -0.42 - 0.16 * Math.sin(0.5 * t + 0.5 * i)); }); });
		}
	}
};
void key; void V;
