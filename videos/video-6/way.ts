// a walk around the pond that is no circle: a wide curve around the tree, a glove that is dropped and fetched. And closed lines that can be pushed and pulled.
import { THREE, V, TAU, W, clamp } from './kit';
import { type rig, stuff, put, moved } from '../v4/river';
import { limb } from './folk';
/** a line on the ground, given by its length: where it is, which way it goes, and how far it has turned around the middle (never cut at a full turn) */
export class Way {
	L = 0; private p: [number, number][] = []; private l: number[] = [0]; private th: number[] = [];
	constructor(P: [number, number][]) { /* two points on (almost) the same spot would put a splinter on the line */ P = P.filter((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 0.012); const c = new THREE.CatmullRomCurve3(P.map(([x, y]) => V(x, y, 0)), false, 'centripetal'), n = P.length * 8, q = V(); for (let i = 0; i <= n; i++) { c.getPoint(i / n, q); this.p.push([q.x, q.y]); if (i) { const [a, b] = this.p[i - 1]; this.L += Math.hypot(q.x - a, q.y - b); this.l.push(this.L); } const w = Math.atan2(q.y, q.x), o = this.th[i - 1] ?? 0; this.th.push(o + Math.atan2(Math.sin(w - o), Math.cos(w - o))); } }
	private ix(l: number) { let a = 0, b = this.l.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (this.l[m] <= l) a = m; else b = m; } return [a, clamp((l - this.l[a]) / (this.l[b] - this.l[a] || 1))] as const; }
	at(l: number): [number, number] { const [i, k] = this.ix(l), a = this.p[i], b = this.p[i + 1] ?? a; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
	turned(l: number) { const [i, k] = this.ix(l); return this.th[i] + ((this.th[i + 1] ?? this.th[i]) - this.th[i]) * k; }
	dir(l: number) { const h = 0.05, a = this.at(Math.max(0, l - h)), b = this.at(Math.min(this.L, l + h)); return Math.atan2(b[1] - a[1], b[0] - a[0]); }
	/** the length at which it has turned by a for the first (or, from the end, the last) time */ of(a: number, last = false) { const n = this.th.length; if (last) { for (let i = n - 1; i >= 0; i--) if (this.th[i] <= a) return this.l[i]; return 0; } for (let i = 0; i < n; i++) if (this.th[i] >= a) return this.l[i]; return this.L; }
}
const pol = (a: number, r: number): [number, number] => [r * Math.cos(a), r * Math.sin(a)], sm = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
/** where the glove lies, how far one goes on before one notices, and where the tree's curve begins and ends */
export const GLOVE = 3.52, FAR = 3.82, TR = 1.0; /* like a belt around two wheels: around the pond, straight on, around the tree, straight back. So nowhere a corner, and nowhere a bend to the other side */
const TREE = 2.42, RT = 4.28, q = 0.075, r0 = W - 2 * q; export const T1 = TREE - Math.acos((W - TR) / RT), T2 = TREE + Math.acos((r0 - TR) / RT);
export const walk = () => {
	const P: [number, number][] = [], c: [number, number] = [RT * Math.cos(TREE), RT * Math.sin(TREE)], arc = (o: [number, number], r: number, a: number, b: number, h: number) => { const n = Math.max(2, Math.ceil((b - a) / h)); for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n; P.push([o[0] + r * Math.cos(x), o[1] + r * Math.sin(x)]); } }, go = (a: [number, number], b: [number, number]) => { const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.12)); for (let i = 1; i < n; i++) P.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]); }, on = (o: [number, number], r: number, a: number): [number, number] => [o[0] + r * Math.cos(a), o[1] + r * Math.sin(a)], z: [number, number] = [0, 0];
	arc(z, W, 0, T1, 0.04); go(on(z, W, T1), on(c, TR, T1)); arc(c, TR, T1, T2, 0.08); go(on(c, TR, T2), on(z, r0, T2)); arc(z, r0, T2, FAR, 0.04);
	const u = (a: number, r: number, s: number) => { for (let i = 0; i <= 10; i++) { const b = (Math.PI * i) / 10, rr = r + q - q * Math.cos(b), aa = a + (s * q * Math.sin(b)) / r; P.push(pol(aa, rr)); } };
	u(FAR, r0, 1); for (let a = FAR - 0.03; a > GLOVE + 0.02; a -= 0.03) P.push(pol(a, r0 + 2 * q)); u(GLOVE, r0 + 2 * q, -1); for (let a = GLOVE + 0.03; a < TAU - 0.02; a += 0.03) P.push(pol(a, W + 2 * q * (1 - sm((a - FAR) / 1.1)))); P.push(pol(TAU, W)); return new Way(P);
};
/** a woollen glove; it lies on its back, the fingers a little bent */
export function glove(R: ReturnType<typeof rig>, ro = 12) {
	const g = new THREE.Group(), m = stuff(R, `float a=vn(vO.xz*150.)*.5+vn(vO.zx*330.)*.5; float rib=.5+.5*sin(vO.x*260.); n=bump(n,a,.004); vec3 b=mix(vec3(.30,.060,.050),vec3(.46,.115,.075),a)*(.80+.2*rib); c=lit(b,n,8.,.06,vec3(1.),.85,.25); c+=vec3(.9,.45,.35)*.035; c=tone(c);`), F: [number, number, number, number][] = [[0.030, 0.052, 0.10, 0.0125], [0.010, 0.060, 0.03, 0.0130], [-0.011, 0.057, -0.04, 0.0128], [-0.031, 0.044, -0.12, 0.0115]];
	const palm = new THREE.SphereGeometry(1, 40, 28); palm.scale(0.052, 0.021, 0.043); put(g, moved(palm, 0, 0.020, 0), m, ro); F.forEach(([z, l, s, r]) => put(g, limb([[0.030, 0.021, z * 0.92], [0.030 + l * 0.55, 0.027, z + s * l * 0.5], [0.030 + l, 0.017, z + s * l * 1.1]], [r, r, r * 0.88], { n: 22, m: 16 }), m, ro)); put(g, limb([[-0.012, 0.021, 0.030], [0.012, 0.025, 0.060], [0.036, 0.018, 0.075]], [0.0135, 0.013, 0.0115], { n: 22, m: 16 }), m, ro); put(g, limb([[-0.036, 0.021, 0], [-0.060, 0.022, 0], [-0.086, 0.019, 0.002]], [0.026, 0.024, 0.029], { n: 18, m: 24, wide: 0.72 }), m, ro);
	return g;
}
