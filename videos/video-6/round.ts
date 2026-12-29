// the circle with radius one, flat in front of the camera: how far you have walked (gold), how far to the right (violet) and how far up (teal) that brings you
import { THREE, V, TAU, line, pebble, clamp } from './kit';
import { over } from './s_01';
export interface RoundAt { /** drawn so far: the circle, the two axes */ ring?: number; axes?: number; /** strength of the way walked, of the light, of the two marks and of the thin lines that lead to them; leg 1: the way up is drawn at the light instead of on its axis; rad: the line from the middle */ arc?: number; dot?: number; cos?: number; sin?: number; lead?: number; leg?: number; rad?: number; from?: number; k?: number; mid?: number; radLen?: number }
export class Round {
	ring; ax; arc; cs; sn; pr; rad; dot; mid; mc; ms; P = V(); F = V(); G = V();
	constructor(public g: { add: (...o: any[]) => any }, public c: THREE.Vector3, public r: number, order = 50) {
		const L = (t: any, w: number, h: number, o: number, x: any = {}, n = 8) => { const l = line(g, () => {}, t, { width: w, halo: h, order: order + o, depth: false, ...x }, n); return l; };
		this.ax = [0, 1].map(() => L('blue', 1.1, 8, 0)); this.ring = L('blue', 1.9, 13, 1, { waves: 2 }, 260); this.pr = [0, 1].map(() => L('ice', 1.0, 7, 2)); this.rad = L('ivory', 1.9, 12, 3); this.cs = L('violet', 3.4, 19, 4, { hot: 0.45 }); this.sn = L('teal', 3.4, 19, 4.1, { hot: 0.45 }); this.arc = L('gold', 3, 18, 5, { waves: 2 }, 260);
		const p = (t: any, s: number, h: number, o: number) => { const q = pebble(V(), t, s, h); over(q, order + o); g.add(q); return q; }; this.mid = p('ivory', 0.055, 4, 6); this.mc = p('violet', 0.07, 5, 6.1); this.ms = p('teal', 0.07, 5, 6.2); this.dot = p('gold', 0.085, 5, 7);
	}
	at(t: number, a: number, q: RoundAt = {}) {
		const { c, r } = this, k = q.k ?? 1, P = this.P.set(c.x + r * Math.cos(a), c.y + r * Math.sin(a), 0), F = this.F.set(P.x, c.y, 0), G = this.G.set(c.x, P.y, 0), z = q.leg ?? 0; const on = (l: any, g: number, s: number) => { l.mesh.visible = g > 0.003 && s > 0.003; if (l.mesh.visible) l.at(t, g, s); };
		this.ring.lay((x: number, o: THREE.Vector3) => o.set(c.x + r * Math.cos(TAU * x), c.y + r * Math.sin(TAU * x), 0)); on(this.ring, q.ring ?? 1, 0.9 * k); const e = 1.24 * r, g = q.axes ?? 0; this.ax[0].lay((x: number, o: THREE.Vector3) => o.set(c.x + e * (2 * x - 1), c.y, 0)); this.ax[1].lay((x: number, o: THREE.Vector3) => o.set(c.x, c.y + e * (2 * x - 1), 0)); this.ax.forEach((l) => on(l, g, 0.75 * k));
		const f = q.from ?? 0, a1 = clamp(a - f, -TAU * 0.9999, TAU * 0.9999); this.arc.lay((x: number, o: THREE.Vector3) => { const b = a - a1 * (1 - x); return o.set(c.x + r * Math.cos(b), c.y + r * Math.sin(b), 0); }); on(this.arc, Math.abs(a1) > 0.015 ? 1 : 0, 1.05 * (q.arc ?? 0) * k);
		const sx = G.x + (F.x - G.x) * z; this.cs.lay((x: number, o: THREE.Vector3) => o.set(c.x + (F.x - c.x) * x, c.y, 0)); on(this.cs, Math.abs(F.x - c.x) > 0.02 ? 1 : 0, (q.cos ?? 0) * k); this.sn.lay((x: number, o: THREE.Vector3) => o.set(sx, c.y + (P.y - c.y) * x, 0)); on(this.sn, Math.abs(P.y - c.y) > 0.02 ? 1 : 0, (q.sin ?? 0) * k);
		this.pr[0].lay((x: number, o: THREE.Vector3) => o.copy(P).lerp(F, x)); this.pr[1].lay((x: number, o: THREE.Vector3) => o.copy(P).lerp(G, x)); const ld = (q.lead ?? 0) * k; on(this.pr[0], P.distanceTo(F) > 0.03 ? 1 : 0, 0.6 * ld * Math.min(1, q.cos ?? 0) * (1 - z)); on(this.pr[1], P.distanceTo(G) > 0.03 ? 1 : 0, 0.6 * ld * Math.min(1, q.sin ?? 0) * (1 - z));
		this.rad.lay((x: number, o: THREE.Vector3) => o.copy(c).lerp(P, x)); on(this.rad, q.radLen ?? 1, (q.rad ?? 0) * k); this.mid.position.copy(c); this.mid.fade((q.mid ?? 0) * k); this.mc.position.copy(F); this.mc.fade(Math.min(1, q.cos ?? 0) * k); this.ms.position.set(sx, P.y, 0); this.ms.fade(Math.min(1, q.sin ?? 0) * k * (1 - z)); this.dot.position.copy(P); this.dot.fade((q.dot ?? 1) * k); return this;
	}
}
