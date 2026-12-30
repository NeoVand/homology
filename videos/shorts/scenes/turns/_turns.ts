// longer walks, and two orders
import { THREE, type Shot, words, seg, win, lerp, key } from '../v1/eng';
import { V, NumberLine, block, dart, pebble, toned } from '../v2/parts';
import type { PaletteName } from '$lib/three/materials';
import { Thread } from '../v1/thread';
import { solid, cubeP, cubeF } from '../v2/solid';
import type { Stage } from '../v1/eng';
const w = words('walk');
/** a walk folded above the line: every leg lies a little higher than the one before, one little arch for every step */
class Fold {
	g = new THREE.Group(); T: { th: Thread; t0: number; t1: number; f: (x: number, o: THREE.Vector3) => void }[] = []; light = pebble(V(), 'gold', 0.085, 7); plumb: Thread; end: number;
	constructor(s: Stage, legs: [number, number, number][], u: number, lift: number, y0: number, times: [number, number][], tone: PaletteName[]) {
		let y = y0; legs.forEach(([a, b], i) => { const n = Math.abs(b - a), d = Math.sign(b - a), t0 = times[i][0], t1 = Math.min(times[i][1], (times[i + 1]?.[0] ?? 1e9) - 0.35), dt = (t1 - t0) / n, yy = y; for (let k = 0; k < n; k++) { const f = (x: number, o: THREE.Vector3) => o.set((a + d * (k + x)) * u, yy + 0.42 * u * Math.sin(Math.PI * x), 0.02); this.put(f, t0 + k * dt, t0 + (k + 1) * dt, tone[i], 0.09 * k); } if (i < legs.length - 1) { const y1 = y + lift, q = b * u; this.put((x, o) => o.set(q + d * 0.3 * u * Math.sin(Math.PI * x), lerp(yy, y1, x), 0.02), t1, times[i + 1][0], tone[i], 0.4); y = y1; } });
		this.end = legs[legs.length - 1][1] * u; const yl = y; this.plumb = new Thread(60, { width: 0.8, halo: 7, waves: 2 }); this.plumb.lay((x, o) => o.set(this.end, lerp(yl, 0.12, x), 0.02)); this.g.add(this.plumb.mesh, this.light); s.add(this.g);
	}
	private put(f: (x: number, o: THREE.Vector3) => void, t0: number, t1: number, tone: PaletteName, phase: number) { const th = toned(new Thread(40, { width: 1.5, halo: 10, waves: 0.4, phase, speed: 0.1 }), tone); th.lay(f); this.g.add(th.mesh); this.T.push({ th, t0, t1, f }); }
	at(t: number, o = 1) { const v = this.light.position; this.T[0].f(0, v); for (const q of this.T) { const x = Math.max(0, Math.min(1, (t - q.t0) / (q.t1 - q.t0))); q.th.at(t, x, 1.15 * o); if (x > 0) q.f(x, v); } const e = this.T[this.T.length - 1].t1; this.plumb.at(t, seg(t, e, e + 0.6), 0.6 * o); this.light.fade(Math.min(1, o)); }
	done() { return this.T[this.T.length - 1].t1; }
}
export const shots: Record<string, Shot> = {
	// 5 · eight, minus twelve, plus six: it was the cube
	fold: {
		a: w("let's take a longer walk") - 0.6, b: w('does it matter') - 0.2,
		make(s) {
			const e = w('eight steps'), t = w('twelve to the left'), x = w('six to the right'), two = w('two and you may'), c = { v: w('eight corners'), e: w('twelve edges'), f: w('six faces') }, u = 0.8, L = new NumberLine(s, { from: -6, to: 10, u, size: 44, r: 0.3 * u, front: 0.95 });
			const F = new Fold(s, [[0, 8, 0], [8, -4, 0], [-4, 2, 0]], u, 0.62, 0.1, [[e + 0.1, e + 1.5], [t + 0.1, t + 1.6], [x + 0.1, x + 1.2]], ['gold', 'teal', 'violet']);
			s.tex('\\p{a}{\\cyc{8}}\\p{b}{{}-\\bdy{12}}\\p{c}{{}+\\chn{6}}\\p{d}{{}=2}', { x: 960, y: 955, s: 118, in: e - 0.1, parts: { a: e, b: t, c: x, d: two } }); const C = s.add(solid(cubeP.map((p) => p.clone().multiplyScalar(0.98)), cubeF, c, s)); C.position.set(0, 2.32, 0);
			s.on((t) => { const up = seg(t, c.v - 0.9, c.v + 0.2); s.orbit(0, 13, 15.2, [2 * u, 0.9 * up + 0.3, 0], [0, 10 + 40 * up]); C.position.set(2 * u, 2.98, 0); C.scale.setScalar(0.66); C.rotation.set(0.4, 0.5 + 0.14 * (t - s.a), 0); C.userData.at(t, up, s.cam.position); F.at(t); L.place(t, { lit: (n) => (n === 2 ? seg(t, F.done(), F.done() + 0.5) : 0) }); });
		}
	},
	// 6 · the same three walks in another order
	order: {
		a: w('does it matter') - 0.5, b: w('but keep an eye') + 0.2,
		make(s) {
			const e = w('eight then six'), x = w('then six'), t = w('and then twelve'), two = w('two again'), u = 0.7, L = new NumberLine(s, { from: -3, to: 17, u, size: 42, r: 0.3 * u, front: 0.85 });
			const F = new Fold(s, [[0, 8, 0], [8, 14, 0], [14, 2, 0]], u, 0.66, 0.1, [[e + 0.1, e + 0.9], [x + 0.3, x + 1.2], [t + 0.3, t + 1.9]], ['gold', 'violet', 'teal']);
			s.tex('\\p{a}{\\cyc{8}}\\p{b}{{}+\\chn{6}}\\p{c}{{}-\\bdy{12}}\\p{d}{{}=2}', { x: 960, y: 930, s: 118, in: e - 0.1, parts: { a: e, b: x, c: t + 0.1, d: two } });
			s.on((q) => { s.orbit(0, 13, 15.2, [7 * u, 0.5, 0], [0, -20]); F.at(q); L.place(q, { lit: (n) => (n === 2 ? seg(q, F.done(), F.done() + 0.5) : 0) }); });
		}
	},
	// 7 · but there are moves where the order does matter
	tip: {
		a: w('but keep an eye') - 0.4, b: w('later', true) + 1.8,
		make(s) {
			const r1 = w('turn it to the right'), t1 = w('and then tip it'), ot = w('now do the same'), not = w("and it doesn't end"), ax = { turn: V(0, 1, 0), tip: V(1, 0, 0) }, Q = (a: 'turn' | 'tip', k: number) => new THREE.Quaternion().setFromAxisAngle(ax[a], (k * Math.PI) / 2);
			const slab = () => { const g = new THREE.Group(), b = block(1.12, 1.65, 0.5, { r: 0.05 }), sp = block(0.15, 1.67, 0.52, { tint: 'gold', r: 0.045, mix: 0.85 }); sp.position.x = -0.55; g.add(b, sp); s.add(g); return { g, b, sp }; }, rows = [['turn', 'tip'], ['tip', 'turn']] as ['turn' | 'tip', 'turn' | 'tip'][], X = [-3.4, 0, 3.4], tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.36, -0.42, 0));
			const T = [[r1, t1], [ot + 0.6, ot + 2.0]], B = rows.map((r, j) => X.map((x, i) => { const q = slab(); q.g.position.set(j ? 1.5 : -1.5, -0.74 * x, 0); return { ...q, i, j, r, t: i ? T[j][i - 1] : s.a }; })), names = { turn: '\\curvearrowright', tip: '\\curvearrowleft' }; void names;
			rows.forEach((r, j) => r.forEach((a, i) => { const y = j ? -1.32 : 1.32, x = (X[i] + X[i + 1]) / 2, th = new Thread(50, { width: 1.5, halo: 10, hue: a === 'turn' ? 0 : 0.78, waves: 0.6 }); th.lay((k, o) => o.set(j ? 1.5 : -1.5, -0.74 * x + 0.24 - 0.4 * k, 0)); s.add(th.mesh); const d = s.add(dart(V(j ? 1.5 : -1.5, -0.74 * x - 0.2, 0), V(0, -1, 0), V(0, 0, 1), a === 'turn' ? 'gold' : 'teal', 0.2)); s.on((t) => { const k = seg(t, T[j][i] - 0.1, T[j][i] + 0.7); th.at(t, k, 1.2); (d.material as THREE.MeshBasicMaterial).opacity = seg(k, 0.6, 1); }); })); s.tex('\\neq', { x: 0, y: 540, s: 84, c: 'var(--rose)', in: not + 0.6 });
			s.on((t) => { s.orbit(0, 0, 14.6); const ne = s.items[s.items.length - 1]; [ne.q.x, ne.q.y] = s.px(V(0, -0.74 * X[2], 0)); B.flat().forEach((c) => { const q = new THREE.Quaternion(); if (c.i > 0) q.premultiply(Q(c.r[0], c.i === 1 ? seg(t, c.t + 0.2, c.t + 1.2) : 1)); if (c.i > 1) q.premultiply(Q(c.r[1], seg(t, c.t + 0.2, c.t + 1.2))); const sway = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.07 * Math.sin(0.5 * t), 0)); c.g.quaternion.copy(sway).multiply(tilt).multiply(q); const a = c.i || c.j ? seg(t, (c.i ? c.t : ot) - 0.2, (c.i ? c.t : ot) + 0.6) : 1; c.b.fade(a, true); c.sp.fade(a, true); }); });
		}
	}
};
void win; void key;
