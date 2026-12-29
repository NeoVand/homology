// flat pieces of the film's glass with a thickness: any polygon, its corners may move
import { THREE, V, Panels } from './kit5';
import type { PaletteName } from '$lib/three/materials';
export type P2 = [number, number];
export class Slab {
	p: Panels; m: THREE.Mesh; private C: THREE.Vector3[];
	constructor(g: { add: (o: any) => any }, public n: number, o: { tint?: PaletteName; mix?: number; op?: number; ed?: number; order?: number } = {}) {
		const top = Array.from({ length: n }, (_, i) => i), side = top.map((i) => [i, n + i, n + ((i + 1) % n), (i + 1) % n]), low = top.map((i) => 2 * n - 1 - i); this.p = new Panels([top, ...side, low], { ed: 0.12, ...o }); this.m = this.p.m; this.C = Array.from({ length: 2 * n }, () => V()); g.add(this.m);
	}
	/** corners in the plane, height of the lower face, thickness; moved by d */
	put(Q: P2[], z = 0, h = 0.14, d: P2 = [0, 0]) { const n = this.n; Q.forEach(([x, y], i) => { this.C[i].set(x + d[0], y + d[1], z + h); this.C[n + i].set(x + d[0], y + d[1], z); }); this.p.put(this.C); return this; }
	fade(k: number) { this.p.fade(k); return this; }
}
export const lerp2 = (a: P2, b: P2, x: number): P2 => [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x];
