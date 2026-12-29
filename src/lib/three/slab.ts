// Flat pieces of the film's glass with a thickness: any polygon, and its corners may move (from the fifth film).
import type * as THREE from 'three';
import { V } from './glassware';
import { Panels, type PanelOptions } from './panels';

export type Flat = [x: number, y: number];

export class Slab extends Panels {
	private C: THREE.Vector3[];
	constructor(
		public n: number,
		o: PanelOptions = {}
	) {
		const top = Array.from({ length: n }, (_, i) => i);
		super([top, ...top.map((i) => [i, n + i, n + ((i + 1) % n), (i + 1) % n]), top.map((i) => 2 * n - 1 - i)], { edge: 0.12, ...o });
		this.C = Array.from({ length: 2 * n }, () => V());
	}
	/** its corners in the plane, the height of its lower face, and its thickness */
	lie(Q: Flat[], z = 0, h = 0.14) {
		Q.forEach(([x, y], i) => {
			this.C[i].set(x, y, z + h);
			this.C[this.n + i].set(x, y, z);
		});
		this.put(this.C);
		return this;
	}
}
