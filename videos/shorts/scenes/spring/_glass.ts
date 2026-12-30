// a spring of the film's dark glass: x is the time from 0 to 1. From its end it is the circle, from the side the sine, from above the cosine
import { THREE, clamp, V, TAU } from '../v6/kit';
import { Morph } from '../v11/morph';
export const LEN = 4.7;
/** the middle line; open: 0 = still a circle at the start, 1 = pulled apart; n = turns (minus: the other way) */
export const spr = (n: number, r = 1, open = 1) => (u: number, o: THREE.Vector3) => o.set(-LEN / 2 + LEN * open * u, r * Math.sin(TAU * n * u), -r * Math.cos(TAU * n * u));
export class Coil {
	m: Morph; private T = V(); private E = V(); private B = V();
	constructor(s: { add: (o: any) => any }, public n: number, public rho = 0.085, o: any = {}) { this.m = new Morph(s, Math.min(900, 160 + 190 * Math.abs(n)), 26, { grid: [Math.abs(n) * 26, 4], gridStrength: 0.12, film: 1.25, rim: 0, ...o }, false); /* a tube is thin: the bright rim of the glass would be narrower than a pixel and look ragged, so the light dies away just before the edge */ this.m.g.traverse((q: any) => { const m = q.material; if (m?.fragmentShader?.includes('col *= uBrightness;')) { m.fragmentShader = m.fragmentShader.replace('col *= uBrightness;', 'col *= 2.3*uBrightness*mix(.45,1.,smoothstep(.0,.42,ndv));'); m.needsUpdate = true; } }); }
	/** g: how much of it is there, from the start on */
	at(g: number, k: number, open = 1) {
		this.m.fade(g > 0.004 ? k : 0); if (k <= 0.003 || g <= 0.004) return this; const { n, rho, T, E, B } = this, w = TAU * n, D = Math.hypot(LEN * open, w), len = D * g, c = Math.min(0.45, rho / len), z = 0.05;
		this.m.put((x: number, v: number, o: THREE.Vector3) => { /* the two round ends take a twentieth of the grid each */ const e = x < 0.5 ? x : 1 - x, d = e < z ? c * (1 - Math.cos((clamp(e / z) * Math.PI) / 2)) : c + ((e - z) / (0.5 - z)) * (0.5 - c), q = (e < z ? Math.sin((clamp(e / z) * Math.PI) / 2) : 1) * rho, u = g * (x < 0.5 ? d : 1 - d), a = w * u, S = Math.sin(a), C = Math.cos(a); T.set(LEN * open, w * C, w * S).normalize(); E.set(0, S, -C); B.crossVectors(T, E); const f = TAU * v; return o.set(-LEN / 2 + LEN * open * u, S, -C).addScaledVector(E, q * Math.cos(f)).addScaledVector(B, q * Math.sin(f)); }, this.sign); return this;
	}
	sign = 1;
}
