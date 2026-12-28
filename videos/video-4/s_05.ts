// an equation is a question to every point: a circle, a sphere, two cones
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU } from '../v1/eng';
import { Board, V, by, line, straight, pebble, Beads, Thread, toned, GO, TE, VI, RO, rnd } from './kit4';
import { ball, Cloud, geoOf } from '../v1/kit';
import { pane } from '../v2/parts';
import { color, glassMesh, setGlassFade } from '$lib/three/materials';
const w = words('ask'), wr = words('rule');
const C2 = (r: number, h = 0, u = 1) => (x: number, o: THREE.Vector3) => o.set(u * r * Math.cos(x * TAU), h * u, -u * r * Math.sin(x * TAU));
/** a closed glowing circle: the thread runs a little further than once around, so that no seam shows */
const circle = (g: any, r: number, h: number, u: number, c: any, o: any = {}) => line(g, (x, v) => C2(r, h, u)(x * 1.06, v), c, { width: 2.2, halo: 14, waves: 1, ...o }, 220);
export const shots: Record<string, Shot> = {
	circle: {
		a: w('now the other way around') - 0.4, b: w("in space there's one more square") - 0.35,
		make(s) {
			const eq = w('x squared plus y squared equals four'), so = w("so let's ask the points"), p1 = w('two zero'), y1 = w("that's a yes"), p2 = w('one one'), n2 = w("so it's a no"), all = w('ask all of them'), lo = w('and look at the ones'), ci = w('a circle so an equation'), u = 0.86, B = new Board(s, { X: [-3, 3], Y: [-3, 3], u, size: 36 }), st = 0.2, L: { p: THREE.Vector3; d: number; r: number }[] = []; for (let i = -17; i <= 17; i++) for (let j = -17; j <= 17; j++) L.push({ p: B.P(i * st, j * st, 0.05), d: i * i + j * j - 100, r: Math.hypot(i, j) * st });
			const C = new Cloud(L.length + 260, 0.13); B.g.add(C.obj); const yes = color('gold'), less = color('blue'), more = color('violet'), base = color('ivory'), c = new THREE.Color(); L.forEach((q, i) => { C.p.set([q.p.x, q.p.y, q.p.z], 3 * i); }); for (let i = 0; i < 260; i++) { const v = C2(2, 0.05 / u, u)(i / 260, V()); C.p.set([v.x, v.y, v.z], 3 * (L.length + i)); }
			const T = circle(B.g, 2, 0.06 / u, u, 'gold', { width: 2.6, halo: 17 }), a = pebble(B.P(2, 0, 0.16), 'gold', 0.12, 8), b = pebble(B.P(1, 1, 0.12), 'rose', 0.12, 8); B.g.add(a, b); const X = 470;
			s.tex('x^2+y^2=4', { x: X, y: 330, s: 100, in: [eq, 1.8], how: 'write' }); s.tex(`\\textcolor{${GO}}{2}^2+\\textcolor{${TE}}{0}^2\\p{a}{{}=4}`, { x: X, y: 510, s: 72, in: p1 - 0.1, parts: { a: { in: w('is four') - 0.1, c: 'var(--gold)' } }, out: [all - 0.3, 0.5] }); s.tex(`\\textcolor{${GO}}{1}^2+\\textcolor{${TE}}{1}^2\\p{a}{{}=2}`, { x: X, y: 630, s: 72, in: p2 - 0.1, parts: { a: { in: w("that's only two") - 0.1, c: 'var(--rose)' } }, out: [all - 0.3, 0.5] });
			s.on((t) => { s.orbit(-2 + 0.12 * (t - s.a), 63, 14.2, [0, 0, 0], [330, 6]); B.place(t, { k: seg(t, s.a, s.a + 1), named: 1 - 0.55 * seg(t, all, all + 1) }); a.fade(seg(t, p1 - 0.3, p1 + 0.3) * (1 - seg(t, all, all + 0.8))); b.fade(seg(t, p2 - 0.3, p2 + 0.3) * (1 - seg(t, all, all + 0.8))); const W = 0.4 + 5.4 * seg(t, all, all + 2.6), z = seg(t, lo + 0.4, lo + 2); L.forEach((q, i) => { const f = seg(W - q.r, 0, 0.6), k = q.d === 0 ? 1 : 0, y = 0.13 * seg(t, so - 0.3 + 0.12 * q.r, so + 0.6 + 0.12 * q.r); c.copy(base).multiplyScalar(y).lerp(k ? yes : q.d < 0 ? less : more, f); const o = f * (k ? 1 : 0.62) * (k ? 1 : 1 - z) + (1 - f) * 1; C.color(i, c, k ? o : lerp(o, 0, z)); C.s[i] = k ? 1 + 0.5 * f : 0.72; }); for (let i = 0; i < 260; i++) { C.color(L.length + i, yes, 0.7 * seg(W - 2, 0.1 + 0.3 * rnd(i), 0.8 + 0.5 * rnd(i))); C.s[L.length + i] = 0.62; } C.done(); C.k = 1; T.at(t, seg(t, ci - 0.6, ci + 0.9), 1.3); void y1; void n2; });
		}
	},
	sphere: {
		a: w("in space there's one more square") - 0.4, b: w('what about this one') - 0.35,
		make(s) {
			const on = w("there's one more square"), ev = w('and everyone who says yes'), sp = w('is on a sphere'), u = 0.86, B = new Board(s, { X: [-3, 3], Y: [-3, 3], u, names: false, r: 0.1 }), T = circle(B.g, 2, 0.06 / u, u, 'gold', { width: 2.6, halo: 17 }), Z = line(B.g, straight(V(0, -2.75 * u, 0), V(0, 2.75 * u, 0)), null, { width: 1.2, halo: 9 }, 40), S = ball(2 * u, { grid: [24, 12], gridStrength: 0.1, wobble: false }), n = 1500, C = new Cloud(n, 0.1, 0.05), P = Array.from({ length: n }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996; return V(q * Math.cos(a), y, q * Math.sin(a)).multiplyScalar(2 * u); }); B.g.add(S, C.obj); P.forEach((p, i) => C.p.set([p.x, p.y, p.z], 3 * i)); const yes = color('gold');
			s.tex(`x^2+y^2\\p{z}{{}+z^2}=4`, { x: 470, y: 330, s: 100, parts: { z: { in: on + 0.2, c: 'var(--gold)' } } });
			s.on((t) => { const f = seg(t, s.a, s.a + 2.6); s.orbit(lerp(-0.4, 16, f) + 0.35 * (t - s.a), lerp(63, 17, f), 14.2, [0, 0, 0], [330, 6]); B.place(t, { k: 1, shown: () => 1 - seg(t, s.a, s.a + 1) }); T.at(t, 1, 1.3); Z.at(t, seg(t, on, on + 1.4), 0.9); P.forEach((p, i) => { const h = Math.abs(p.y) / (2 * u), k = seg(t, ev - 0.4 + 1.5 * h + 0.3 * rnd(i), ev + 0.2 + 1.5 * h + 0.3 * rnd(i)); C.color(i, yes, 0.75 * k); C.s[i] = 0.55; }); C.done(); C.k = 1; setGlassFade(S, seg(t, sp - 0.2, sp + 1)); });
		}
	},
	cones: {
		a: w('what about this one') - 0.4, b: wr('a rule has a shape too') - 0.4,
		make(s) {
			const eq = w('x squared plus y squared equals z squared'), cu = w('cut it into slices'), h1 = w('at height one'), h2 = w('at height two'), h0 = w('at zero'), dn = w('and further down'), two = w('two cones'), ic = w("if you'd like to try"), qk = w('be quick'), u = 0.62, G = new THREE.Group(); s.add(G); const Z = line(G, straight(V(0, -2.7 * u, 0), V(0, 2.7 * u, 0)), null, { width: 1.1, halo: 9 }, 40);
			const H = (t: number) => key(t, [[cu, 1.6], [h1 + 0.1, 1], [h2 - 0.2, 1], [h2 + 0.6, 2], [h0 - 0.3, 2], [h0 + 0.7, 0], [dn, 0], [dn + 1.9, -2]]), N = 9, R: { h: number; L: Thread; main: boolean }[] = []; for (let i = -N + 1; i < N; i++) { const h = (i / (N - 1)) * 2; if (!i) continue; R.push({ h, L: circle(G, Math.abs(h), h, u, 'gold', { width: 1.9, halo: 12 }), main: Number.isInteger(h) }); } const cur = circle(G, 1, 1, u, 'gold', { width: 2.8, halo: 18 }), O = pebble(V(), 'gold', 0.08, 8); G.add(O); const pl = pane(5.2 * u, 5.2 * u, { tint: 'teal' }); pl.rotation.x = -Math.PI / 2; G.add(pl);
			// the two cones as glass, and two scoops
			const cone = (d: number) => { const g = geoOf(((U: number, W: number, o: THREE.Vector3) => { const h = lerp(0.02, 2.0, W); return o.set(u * h * Math.cos(TAU * U), d * u * h, -d * u * h * Math.sin(TAU * U)); }) as any, 160, 60), m: any = glassMesh(g, { film: 1.1, grid: [24, 8], gridStrength: 0.2, hue: d > 0 ? 0.12 : 0.3 }); G.add(m); return m; }, K = [cone(1), cone(-1)], q = 1.42 * u, sc = [0, 1].map((i) => { const m = ball(q, { grid: [0, 0], gridStrength: 0, tint: 'rose', tintMix: 0.55, wobble: false }, 96, 60); m.scale.y = i ? 1 : 1; G.add(m); return m; }), top = Math.SQRT2 * q; const X = 470;
			s.tex('x^2+y^2=z^2', { x: X, y: 330, s: 100, in: [eq, 1.9], how: 'write' }); const zl = s.live((t) => { const h = H(t); return `z=${h < -0.005 ? '{-}' : ''}${Math.abs(h).toFixed(1)}`; }, { x: X, y: 540, s: 78, c: 'var(--violet)', in: h1 - 0.2, out: [two - 0.5, 0.5] }); void zl; s.tex('x^2+y^2=1', { x: X, y: 660, s: 72, in: h1 + 0.9, out: [h2 - 0.3, 0.35] }); s.tex('x^2+y^2=4', { x: X, y: 660, s: 72, in: h2 + 0.9, out: [h0 - 0.35, 0.35] }); s.tex('x^2+y^2=0', { x: X, y: 660, s: 72, in: h0 + 0.8, out: [dn - 0.2, 0.35] });
			s.on((t) => { const up = seg(t, ic - 0.4, ic + 1.6); s.orbit(8 + 0.5 * (t - s.a), 15, 14.2, [0, 0.18 * up, 0], [330, 0]); const h = H(t), k = seg(t, cu - 0.2, cu + 0.6), gl = seg(t, two - 0.3, two + 0.9), off = 1 - seg(t, two - 0.2, two + 0.6); Z.at(t, seg(t, s.a + 0.2, s.a + 1.3), 0.85 * (1 - gl)); pl.position.y = h * u; pl.u.k.value = 1.1 * k * off; pl.visible = k * off > 0.003; const seen = (x: number) => (x > 0 ? (t < h1 ? 0 : x <= 1.001 ? seg(t, h0 + 0.7 - 0.5 * x, h0 + 1.1 - 0.5 * x) : seg(t, h0 + 0.7 - 0.5 * x, h0 + 1.1 - 0.5 * x)) : seg(-h + x + 0.001, 0, 0.12));
				R.forEach((r) => { const m = Math.max(seen(r.h), r.h === 1 ? seg(t, h1 + 0.4, h1 + 1) : r.h === 2 ? seg(t, h2 + 0.6, h2 + 1.2) : 0); r.L.at(t, 1, (r.main ? 1.15 : 0.7) * m * (1 - 0.65 * gl)); }); const rr = Math.max(0.0001, Math.abs(h)); cur.lay((x, v) => C2(rr, h, u)(x * 1.06, v)); cur.at(t, 1, 1.35 * seg(t, h1 - 0.4, h1 + 0.4) * off * clamp(rr * 8)); O.position.set(0, h * u, 0); O.fade(clamp(1 - rr * 6) * seg(t, h1, h1 + 0.1) * off); K.forEach((m) => setGlassFade(m, gl));
				sc[0].position.y = lerp(3.3, top, seg(t, ic - 0.3, ic + 1.4)); const in2 = seg(t, ic + 0.1, ic + 1.6), f = Math.max(0, t - qk - 0.15); sc[1].position.y = -lerp(3.4, top, in2) - 3.4 * f * f; sc[0].visible = t > ic - 0.35; sc[1].visible = t > ic; });
		}
	}
};
void TE; void VI; void RO; void win; void Beads; void toned; void by;
