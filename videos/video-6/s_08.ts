// more numbers like this one; and the crystal of the first video, in which something goes around
import { THREE, type Shot, words, seg, win, lerp, clamp, V, TAU, line, straight, pebble, by, sheet as board, TE, GO, U } from './kit';
import { geoOf, bottle } from '../v1/kit';
import { glassMesh, setGlassFade } from '$lib/three/materials';
import { torus, sphere } from '$lib/three/surfaces';
import { sheet } from './crystal';
const w = words('jump');
export const shots: Record<string, Shot> = {
	numbers: {
		a: w("that's the first number") - 0.4, b: w("and they're real") - 0.35,
		make(s) {
			const be = w('by bending or') - 0.1, st = w('or by stretching') - 0.1, wh = w("that's what this whole") - 0.1, lo = w("we're looking for more") - 0.1, T = [w('for spheres') - 0.15, w('and for a torus') - 0.05, w('and for shapes that') - 0.05], X = [-3.47, -1.16, 1.16, 3.47], Y = 0.42, G = [0, 1, 2].map((i) => { const g = new THREE.Group(); g.position.set(X[i + 1], Y, 0); s.add(g); return g; }), gl = { film: 1.15, gridStrength: 0.2 }, M = [glassMesh(geoOf(sphere(0.86), 200, 100), { ...gl, grid: [24, 12], hue: 0.02 }), glassMesh(geoOf(torus(0.66, 0.29), 200, 90), { ...gl, grid: [28, 12], hue: 0.12 }), glassMesh(geoOf(bottle(0.40), 260, 90), { ...gl, grid: [32, 12], hue: 0.1 })]; M.forEach((m, i) => G[i].add(m)); M[1].rotation.x = -1.05;
			const lp = line(s, () => {}, 'gold', { width: 2.5, halo: 17, waves: 2, order: 5 }, 400), mid = pebble(V(), 'ivory' as any, 0.07, 4), n1 = s.tex('1', { x: 0, y: 0, s: 104, c: TE, in: [s.a + 0.6, 0.6] }), q = T.map((t) => s.tex('?', { x: 0, y: 0, s: 104, c: GO, in: [t + 0.5, 0.6] })); s.add(mid);
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.75, s.b - 0.05), k = seg(t, s.a, s.a + 0.9) * end, mv = seg(t, lo - 0.2, lo + 1.3); s.orbit(0, 4, 14, [0, 0, 0]); const c = V(lerp(0, X[0], mv), Y, 0), r = lerp(1.55, 0.80, mv), b1 = seg(t, be, be + 0.9), sx = 1 + 0.42 * win(t, st, wh + 0.5, 0.8) * (1 - mv);
				lp.lay((x: number, o: THREE.Vector3) => { const a = TAU * x, z = r * (1 + (0.06 + 0.12 * b1) * Math.sin(2 * a + 0.8 * t) + 0.10 * b1 * Math.sin(3 * a - 0.9 * t) + 0.035 * b1 * Math.sin(5 * a + 0.7 * t)); return o.set(c.x + z * Math.cos(a) * sx, c.y + (z * Math.sin(a)) / Math.sqrt(sx), 0); }); lp.mesh.visible = k > 0.003; lp.at(t, 1, k); mid.position.copy(c); mid.fade(k); by(s, n1, c, 0, lerp(98, r * U + 118, mv)); n1.o = end;
				M.forEach((m, i) => { const e = seg(t, T[i], T[i] + 0.9), kk = e * end; setGlassFade(m as any, kk); G[i].visible = kk > 0.003; G[i].scale.setScalar(Math.max(0.001, 0.75 + 0.25 * e)); G[i].rotation.set(0.12, i === 2 ? 0.55 * Math.sin(0.7 * (t - T[i]) - 0.9) : 0.38 * (t - T[i]) * (i === 1 ? 0.6 : 1), 0); by(s, q[i], V(X[i + 1], Y, 0), 0, 0.80 * U + 118); q[i].o = end; });
			});
		}
	},
	crystal: {
		a: w("and they're real") - 0.4, b: words('end')('so how often did you') - 0.35,
		make(s) {
			const cr = w('remember the crystal') - 0.1, el = w('where the electricity') - 0.1, hs = w('comes in whole steps') + 0.9, di = w('is a little dirty') + 0.3, df = w('is a little different') + 0.1, bi = w('right to one part') - 0.1, wy = w('now you can guess why') - 0.1, go = w('something is going around') - 0.1, no = w("and it can't go around") - 0.1, C = sheet(1.75), H = board(s); s.add(C.G); const OX = 1010, OY = 800, UX = 172, UY = 186, P = (x: number, y: number) => H.P(OX + x * UX, OY - y * UY);
			const o = (n: number, x: any = {}) => ({ depth: false, order: 50 + n, ...x }), ax = [line(H.g, straight(P(0, 0), P(0, 3.45)), 'blue', { width: 1.4, halo: 9, ...o(0) }, 20), line(H.g, straight(P(0, 0), P(3.55, 0)), 'blue', { width: 1.4, halo: 9, ...o(0) }, 20)], sig = (d: number[], ww: number, x: number) => [0, 1, 2].reduce((q, k) => q + 1 / (1 + Math.exp(-(x - (k + 0.5 + d[k])) / ww)), 0), K = ([['gold', [0, 0, 0], 0.034, 2.8], ['rose', [0.10, -0.09, 0.07], 0.050, 1.7], ['ice', [-0.10, 0.10, -0.06], 0.024, 1.7]] as [string, number[], number, number][]).map(([c, d, ww, wd], i) => line(H.g, (x: number, q: THREE.Vector3) => { const z = 3.45 * x; return q.copy(P(z, sig(d, ww, z))); }, c, { width: wd, halo: wd * 5.5, waves: 2, ...o(3 - i) }, 900));
			const lab = [1, 2, 3].map((n) => { const p = [OX - 44, OY - n * UY]; return s.tex(`${n}`, { x: p[0], y: p[1], s: 54, c: GO, in: [el + 0.4 + 0.25 * n, 0.5] }); }), yl = s.word('conductance', { x: OX + 4, y: OY - 3.45 * UY - 44, s: 42, c: '#b9c0dd', in: [el, 0.6] }), xl = s.word('electrons per magnetic field', { x: OX + 1.78 * UX, y: OY + 50, s: 42, c: '#b9c0dd', in: [el + 0.1, 0.6] }), bl = s.tex('1.000\\,000\\,000', { x: OX + 1.78 * UX, y: 925, s: 62, c: GO, in: [bi, 0.8] });
			/* dirt: a few grains between the atoms */ const dirt = [[0.35, 0.62], [-0.72, 0.30], [0.12, -0.55], [-0.28, 1.02], [0.95, -0.22], [-1.05, -0.42], [0.62, -0.95], [-0.42, -1.08], [1.12, 0.55], [-0.15, 0.18]].map(([x, y]) => { const g = pebble(V(x, y, 0.03), 'rose', 0.035, 3); C.G.add(g); return g; });
			/* what goes around: closed ways that go around their middle once, twice, three times */ const LX = 1762, loops = [1, 2, 3].map((n) => { const c = H.P(LX, OY - n * UY), r = 0.34, f = (x: number, q: THREE.Vector3) => { const a = TAU * n * x, z = r * (n === 1 ? 1 : 1 + 0.34 * Math.cos(a / n)); return q.set(c.x + z * Math.cos(a), c.y + z * Math.sin(a), 0); }, l = line(H.g, f, 'violet', { width: 2.0, halo: 12, waves: 2, hot: 0.5, ...o(4) }, 300), m = pebble(c, 'gold', 0.035, 3), d = pebble(V(), 'ivory' as any, 0.06, 4); [m, d].forEach((g, i) => { g.traverse((z: any) => { if (z.material) { z.material.depthTest = false; z.renderOrder = 55 + i; } }); H.g.add(g); }); return { l, m, d, f, n }; });
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.75, s.b - 0.05), k = seg(t, s.a, s.a + 1.0) * end, mv = seg(t, el - 0.9, el + 0.5); s.orbit(0, 6, 10.4, [0, 0, 0]); H.at(); C.G.position.set(lerp(0, -1.95, mv), 0, 0); C.G.scale.setScalar(lerp(1.22, 0.98, mv)); C.G.rotation.set(-0.98, 0, 0.09 * (t - s.a) - 0.3); C.at(t, { k, orbit: 1 + 0.5 * win(t, go, no + 1.5, 0.6), edge: 1, rad: 1 }); dirt.forEach((g, i) => { const e = seg(t, di + 0.09 * i, di + 0.5 + 0.09 * i) * end; g.fade(e); g.scale.setScalar(Math.max(0.001, e)); });
				const on = (l: any, g: number, a: number) => { l.mesh.visible = g > 0.003 && a > 0.003; if (l.mesh.visible) l.at(t, g, a); }; ax.forEach((l) => on(l, seg(t, el - 0.3, el + 0.7), 0.85 * end)); on(K[0], clamp((t - el - 0.3) / (hs - el - 0.3)), end); on(K[1], clamp((t - di) / 1.5), 0.75 * end); on(K[2], clamp((t - df) / 1.5), 0.75 * end); loops.forEach(({ l, m, d, f, n }, i) => { const g = seg(t, go + 0.25 * i, go + 1.1 + 0.25 * i); on(l, g, end); m.fade(g * end); f((((t - go) * 0.52) / n) % 1, d.position); d.fade(g * end); }); for (const n of [...lab, yl, xl, bl]) n.o = end; void cr; void wy;
			});
		}
	}
};
