// A closed rope of glass that can be laid out anew in every picture (from the first film).
import * as THREE from 'three';
import { glassMesh, type GlassOptions } from './materials';
import type { Path } from './thread';

export class Rope {
	mesh: THREE.Group;
	private g = new THREE.BufferGeometry();
	private P: THREE.Vector3[];
	private N: THREE.Vector3[];

	/** n points along it, m round it, and its radius */
	constructor(
		public n: number,
		public m: number,
		public r: number,
		o: GlassOptions = {}
	) {
		const uv: number[] = [];
		const index: number[] = [];
		for (let i = 0; i <= n; i++)
			for (let j = 0; j <= m; j++) {
				uv.push(i / n, j / m);
				if (i === n || j === m) continue;
				const a = i * (m + 1) + j;
				const b = a + m + 1;
				index.push(a, a + 1, b, b, a + 1, b + 1);
			}
		for (const name of ['position', 'normal']) this.g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(3 * (n + 1) * (m + 1)), 3));
		this.g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
		this.g.setIndex(index);
		// (a round thing to begin with, so that glassMesh can see which side is outside)
		this.P = Array.from({ length: n + 1 }, () => new THREE.Vector3());
		this.N = Array.from({ length: n + 1 }, () => new THREE.Vector3());
		this.lay((x, out) => out.set(Math.cos(2 * Math.PI * x), 0, Math.sin(2 * Math.PI * x)));
		this.mesh = glassMesh(this.g, { film: 0.9, grid: [0, 0], gridStrength: 0, ...o });
		this.mesh.traverse((q) => (q.frustumCulled = false));
	}
	/** Lay it along a closed path: x from 0 to 1. */
	lay(f: Path) {
		const { n, m, r, P, N, g } = this;
		const [t, t2, b, w, q] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Quaternion()];
		const [A, B] = [g.attributes.position as THREE.BufferAttribute, g.attributes.normal as THREE.BufferAttribute];
		for (let i = 0; i < n; i++) f(i / n, P[i]);
		P[n].copy(P[0]);
		const along = (i: number, out: THREE.Vector3) => out.copy(P[(i + 1) % n]).sub(P[(i - 1 + n) % n]).normalize();
		// a direction across the rope that is carried along it without turning, and at the end the little that is left is shared out
		along(0, t);
		N[0].set(0.3, 0.2, 1).addScaledVector(t, -(0.3 * t.x + 0.2 * t.y + t.z)).normalize();
		for (let i = 1; i <= n; i++) {
			along(i % n, t2);
			N[i].copy(N[i - 1]).applyQuaternion(q.setFromUnitVectors(t, t2));
			t.copy(t2);
		}
		along(0, t);
		b.crossVectors(t, N[0]);
		const left = Math.atan2(N[n].dot(b), N[n].dot(N[0]));
		for (let i = 0; i <= n; i++) {
			along(i % n, t);
			w.copy(N[i]).applyAxisAngle(t, (-left * i) / n);
			b.crossVectors(t, w);
			for (let j = 0; j <= m; j++) {
				const a = (2 * Math.PI * j) / m;
				const [c, s] = [Math.cos(a), Math.sin(a)];
				const k = i * (m + 1) + j;
				const [x, y, z] = [w.x * c + b.x * s, w.y * c + b.y * s, w.z * c + b.z * s];
				A.setXYZ(k, P[i].x + r * x, P[i].y + r * y, P[i].z + r * z);
				B.setXYZ(k, x, y, z);
			}
		}
		A.needsUpdate = B.needsUpdate = true;
	}
}
