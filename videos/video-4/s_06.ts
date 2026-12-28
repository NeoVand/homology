// a rule has a shape: squares, a train, a landscape, and the mountain of the book
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU } from '../v1/eng';
import { NumberLine } from '../v2/parts';
import { Board, V, by, line, straight, pebble, Beads, Thread, toned, block, GO, TE, rnd } from './kit4';
import { geoOf, weld } from '../v1/kit';
import { Climb } from '../v1/climb';
import { atlasUrl } from '../v1/kit';
import { glassMesh, setGlassFade } from '$lib/three/materials';
const w = words('rule'), wn = words('angle');
/** the landscape above a map, 0 at its rim */
export const hills = (x: number, y: number) => { const g = (a: number, b: number, s: number, h: number) => h * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / s); const rim = (v: number, m: number) => { const q = clamp((m - Math.abs(v)) / 1.1); return q * q * (3 - 2 * q); }; return (g(-0.4, 0.35, 0.95, 2.25) + g(1.7, -0.35, 0.7, 1.35) + g(-2.1, -0.55, 0.55, 0.95) + 0.09 * Math.sin(2.3 * x + 1) * Math.cos(2.7 * y)) * rim(x, 3.5) * rim(y, 2.2); };
export const shots: Record<string, Shot> = {
	square: {
		a: w('a rule has a shape too') - 0.4, b: w('the simplest graphs are straight') - 0.35,
		make(s) {
			const tk = w('take a number'), sq = w('and square it'), st = w('then stand the answer'), all = w('do that with every number'), gr = w("and you've drawn the graph"), u = 1.22, h = 0.39, L = new NumberLine(s, { from: -3, to: 3, u, r: 0.25, size: 46, front: 0.55 }), G = L.g, fx = (x: number) => x * x, S: { x: number; T: Thread; big: boolean }[] = []; for (let i = -24; i <= 24; i++) { const x = i / 8, big = i % 8 === 0; if (!i) continue; S.push({ x, big, T: line(G, () => {}, 'teal', { width: big ? 2.4 : 1.1, halo: big ? 15 : 8, waves: 0.4 }, 16) }); } const B = new Beads(S.length + 1, 0.085, 'gold', 'teal').add(G), C = line(G, (x, o) => { const X = lerp(-3.12, 3.12, x); o.set(X * u, h * fx(X) + 0.06, 0); }, 'gold', { width: 2.8, halo: 18, waves: 0.8 }, 240), N = [-3, -2, -1, 1, 2, 3].map((n) => ({ n, it: s.tex(`${n * n}`, { x: 0, y: 0, s: 58, c: 'var(--teal)' }) }));
			const F0 = s.tex(`2\\p{a}{^2}\\p{b}{{}=\\textcolor{${TE}}{4}}`, { x: 0, y: 0, s: 84, in: tk + 0.4, out: [st - 0.1, 0.5], parts: { a: sq - 0.1, b: sq + 0.5 } }); s.tex(`y=x^2`, { x: 960, y: 200, s: 100, in: gr + 0.2 });
			const born = (x: number) => (x === 2 ? st + 0.4 : Number.isInteger(x) ? all - 0.1 + 0.18 * Math.abs(x) : all + 1 + 0.32 * Math.abs(x)); s.on((t) => { s.orbit(-10 + 0.55 * (t - s.a), 11, 14.2, [0, 1.42, 0], [0, 40]); for (const i of L.names.values()) i.dy = 20; L.place(t, { shown: (n) => seg(t, s.a + 0.08 * Math.abs(n), s.a + 0.8 + 0.08 * Math.abs(n)), lit: (n) => (n === 2 ? win(t, tk + 0.2, all, 0.5, 0.8) : 0) }); const cu = seg(t, gr - 0.2, gr + 1.2); let i = 0; for (const q of S) { const g = seg(t, born(q.x), born(q.x) + 0.9), top = h * fx(q.x) * g; q.T.lay(straight(V(q.x * u, 0.05, 0), V(q.x * u, 0.06 + top, 0))); q.T.at(t, 1, (q.big ? 1.1 : 0.55) * clamp(g * 6) * (1 - 0.6 * cu)); B.set(i++, V(q.x * u, 0.06 + top, 0), clamp(g * 4) * (q.big ? 1 : 1 - seg(cu, 0, 0.6)), 1, q.big ? 1 : 0.55); } B.set(i, V(0, 0.09, 0), seg(t, all, all + 0.6), 1, 1); C.at(t, cu, 1.3); by(s, F0, G.localToWorld(V(2 * u, 0, 0)), 0, -96); for (const { n, it } of N) { const g = seg(t, born(n) + 0.35, born(n) + 1); by(s, it, V(n * u, 0.06 + h * n * n, 0), n < 0 ? 46 : -46, -34); it.o = g; } });
		}
	},
	train: {
		a: w('the simplest graphs are straight') - 0.4, b: w('and if a rule takes two numbers') - 0.35,
		make(s) {
			const h1 = w('after one hour'), t1 = w('has gone eighty'), h3 = w('after three hours'), t3 = w('two hundred and forty'), q = w('how fast is it'), d = w('a hundred and sixty'), hr = w('in two hours'), ev = w('so for every step'), by8 = w('climbs by eighty'), sl = w("that's the slope"), u = 1.55, X0 = -3.4, k = 0.86, y0 = -0.95, P = (h: number, km: number, z = 0) => V(X0 + u * h, y0 + (km / 80) * k, z);
			const G = new THREE.Group(); s.add(G); const L = new NumberLine(s, { from: 0, to: 4, u, r: 0.23, size: 44, front: 0.5, label: (n) => (n ? `${n}\\,\\mathrm{h}` : '0'), ends: [0.35, 0.5] }); L.g.position.set(X0, y0, 0); const run = line(G, straight(P(0, 0), P(4.15, 332)), 'gold', { width: 2.6, halo: 17, waves: 0.8 }, 120), dot = pebble(V(), 'gold', 0.095, 8); G.add(dot);
			const sk = [1, 3].map((h) => line(G, straight(P(h, 0).add(V(0, 0.05)), P(h, 80 * h)), 'teal', { width: 1.9, halo: 13, waves: 0.4 }, 30)), lb = [1, 3].map((h, i) => s.tex(`${80 * h}\\,\\mathrm{km}`, { x: 0, y: 0, s: 56, c: 'var(--teal)', in: i ? t3 - 0.1 : t1 + 0.4 }));
			// the big stair, then one stair for every hour
			const flat = line(G, straight(P(1, 80), P(3, 80)), 'violet', { width: 2.2, halo: 14, waves: 0.4 }, 30), up = line(G, straight(P(3, 80), P(3, 240)), 'rose', { width: 2.4, halo: 15, waves: 0.4 }, 30), l2 = s.tex('2\\,\\mathrm{h}', { x: 0, y: 0, s: 50, c: 'var(--violet)', in: hr, out: [ev - 0.2, 0.4] }), l160 = s.tex('160\\,\\mathrm{km}', { x: 0, y: 0, s: 50, c: 'var(--rose)', in: d - 0.1, out: [ev - 0.2, 0.4] }), st = [0, 1, 2, 3].map((h) => [line(G, straight(P(h, 80 * h), P(h + 1, 80 * h)), 'violet', { width: 1.9, halo: 12, waves: 0.4 }, 20), line(G, straight(P(h + 1, 80 * h), P(h + 1, 80 * h + 80)), 'rose', { width: 2.1, halo: 13, waves: 0.4 }, 20)]), l80 = [0, 1, 2, 3].map((h) => s.tex('80', { x: 0, y: 0, s: 46, c: 'var(--rose)', in: ev + 0.7 + 0.35 * h })); s.tex('\\dfrac{240-80}{3-1}=\\textcolor{' + GO + '}{80}', { x: 560, y: 285, s: 72, in: sl - 0.3 });
			// a small train of dark glass, on its rails below the picture
			const R = new THREE.Group(); s.add(R); const rail = [-0.13, 0.13].map((z) => line(R, straight(V(X0 - 0.5, y0 - 1.42, z + 0.6), V(X0 + 4.6 * u, y0 - 1.42, z + 0.6)), 'blue', { width: 1, halo: 7, waves: 1 }, 60)), T = new THREE.Group(); R.add(T); const W = [0, 1, 2].map((i) => { const b = block(0.46, 0.24, 0.26, { r: 0.05, hue: i ? 0.3 : 0.02 }); b.position.set(-0.54 * i - 0.24, 0.17, 0); T.add(b); return b; }), win_ = new Beads(9, 0.026, 'gold', 'gold').add(T), head = pebble(V(0.02, 0.15, 0.02), 'gold', 0.045, 9); T.add(head);
			const hour = (t: number) => key(t, [[h1 - 0.3, 0], [t1 + 0.5, 1], [h3 - 0.2, 1.08], [t3 + 0.2, 3], [q + 4, 3.0]]);
			s.on((t) => { s.orbit(-5 + 0.25 * (t - s.a), 7, 14.2, [0, 0.2, 0], [0, -10]); const f = seg(t, s.a, s.a + 0.9), H = hour(t); for (const i of L.names.values()) i.dy = 27; L.place(t, { shown: () => f, line: f }); const g = clamp(H / 4.15); run.at(t, Math.max(g, seg(t, q - 0.3, q + 1)), 1.25 * clamp(H * 30)); dot.position.copy(P(H, 80 * H)); dot.fade(f * (1 - 0.0 * g)); sk.forEach((l, i) => { const a = i ? t3 - 0.5 : t1 - 0.2; l.at(t, seg(t, a, a + 0.8), 1.0 * (i ? 1 - seg(t, d - 0.3, d + 0.3) * 0.5 : 1)); by(s, lb[i], P(i ? 3 : 1, i ? 240 : 80), -104, -40); });
				const o = 1 - seg(t, ev - 0.2, ev + 0.4); flat.at(t, seg(t, hr - 0.1, hr + 0.8), 1.15 * o); up.at(t, seg(t, d - 0.1, d + 0.9), 1.2 * o); by(s, l2, P(2, 80), 0, 40); by(s, l160, P(3, 160), 108, 0); st.forEach(([a, b], h) => { const z = ev + 0.35 * h; a.at(t, seg(t, z, z + 0.5), 1.1); b.at(t, seg(t, z + 0.4, z + 0.9), 1.2); by(s, l80[h], P(h + 1, 80 * h + 40), 44, 0); }); void by8;
				rail.forEach((l) => l.at(t, seg(t, s.a + 0.2, s.a + 1.4), 0.7)); T.position.set(X0 + u * H, y0 - 1.42, 0.6); W.forEach((b) => b.fade(f, true)); for (let i = 0; i < 9; i++) win_.set(i, V(-0.54 * Math.floor(i / 3) - 0.24 + ((i % 3) - 1) * 0.12, 0.2, 0.132), 0.95 * f, 1); head.fade(f); });
		}
	},
	land: {
		a: w('and if a rule takes two numbers') - 0.4, b: w('you may know this one') - 0.35,
		make(s) {
			const he = w("there's a height"), la = w('its graph is a landscape'), G = new THREE.Group(); s.add(G); const y0 = -1.15, nx = 8, ny = 5, gl: Thread[] = []; for (let i = 0; i <= 2 * nx - 2; i++) { const x = -3.5 + (7 * i) / (2 * nx - 2); gl.push(line(G, straight(V(x, y0, -2.2), V(x, y0, 2.2)), 'blue', { width: 0.7, halo: 5 }, 12)); } for (let j = 0; j <= 2 * ny - 1; j++) { const z = -2.2 + (4.4 * j) / (2 * ny - 1); gl.push(line(G, straight(V(-3.5, y0, z), V(3.5, y0, z)), 'blue', { width: 0.7, halo: 5 }, 12)); }
			const g = geoOf(((U: number, W: number, o: THREE.Vector3) => { const x = lerp(-3.5, 3.5, U), z = lerp(-2.2, 2.2, W); return o.set(x, y0 + 0.01 + hills(x, -z), z); }) as any, 220, 140); const m: any = glassMesh(g, { film: 1.2, grid: [28, 18], gridStrength: 0.22, hue: 0.1 }); G.add(m); const K: { x: number; z: number; L: Thread }[] = []; for (let i = 0; i < 15; i++) for (let j = 0; j < 9; j++) { const x = -3.25 + (6.5 * i) / 14, z = -1.95 + (3.9 * j) / 8; K.push({ x, z, L: line(G, () => {}, 'violet', { width: 1.3, halo: 9, waves: 0.4 }, 8) }); } const B = new Beads(K.length + 1, 0.045, 'gold', 'gold').add(G);
			s.tex('z=f(x,y)', { x: 960, y: 940, s: 92, in: la + 0.3 }); s.on((t) => { s.orbit(-22 + 1.1 * (t - s.a), 27, 14, [0, -0.25, 0], [0, -46]); const f = seg(t, s.a, s.a + 0.9); gl.forEach((l, i) => l.at(t, 1, 0.55 * (1 - seg(t, la - 0.1, la + 0.8)) * seg(t, s.a + 0.02 * i, s.a + 0.7 + 0.02 * i))); void f; const c = seg(t, la - 0.1, la + 1.3); K.forEach((k, i) => { const d = Math.hypot(k.x + 0.4, k.z + 0.3), a = he - 0.2 + 0.22 * d, e = seg(t, a, a + 0.9), h = hills(k.x, -k.z) * e; k.L.lay(straight(V(k.x, y0, k.z), V(k.x, y0 + h, k.z))); k.L.at(t, 1, 0.85 * clamp(h * 8) * (1 - c)); B.set(i, V(k.x, y0 + 0.02 + h, k.z), seg(t, a - 0.1, a + 0.3) * (1 - 0.0 * c), 1, 1 - 0.35 * c); }); const wx = -0.3 + 2.3 * Math.sin(0.5 * (t - la)), wz = 0.3 + 1.3 * Math.sin(0.83 * (t - la) + 0.6); B.set(K.length, V(wx, y0 + 0.06 + hills(wx, -wz), wz), seg(t, la + 1, la + 1.6), 1, 2.1); setGlassFade(m, c); });
		}
	},
	mountain: {
		a: w('you may know this one') - 0.4, b: wn("there's one more kind of number") - 0.4,
		async make(s) {
			const la = w("later on we'll"), co = w("that's where cohomology begins"); await Promise.all([0, 1, 2].map((c) => { const m = new Image(); m.src = atlasUrl(c); return m.decode(); })); const X = new Climb(s); s.on((t) => { const u = seg(t, la - 0.4, co + 1.4); X.view(s, t, 0, u, (k) => clamp((u - X.station(k)) * 30)); });
		}
	}
};
void TAU; void toned; void Board; void weld; void rnd;
