// Bars of glass with round ends that can be bent, and the ring they close into (from the opening of the first
// film). A bar is one surface, ends included, so no seam shows; a bar of no length is a ball.
import * as THREE from 'three';
import { glassMesh, type GlassOptions } from './materials';
import { TAU } from './motion';

const plain: GlassOptions = { film: 1.25, grid: [0, 0], gridStrength: 0 };

/** a grid of rows × (around + 1) points, its triangles, and room for the positions and normals */
function skin(rows: number, around: number): THREE.BufferGeometry {
	const uv: number[] = [];
	const index: number[] = [];
	for (let i = 0; i < rows; i++)
		for (let j = 0; j <= around; j++) {
			uv.push(i / (rows - 1), j / around);
			if (i === rows - 1 || j === around) continue;
			const a = i * (around + 1) + j;
			const b = a + around + 1;
			index.push(a, b, a + 1, b, b + 1, a + 1);
		}
	const g = new THREE.BufferGeometry();
	for (const name of ['position', 'normal']) g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(3 * rows * (around + 1)), 3));
	g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
	g.setIndex(index);
	return g;
}

/** its corners move, so three.js cannot know where it is: never leave it out */
const always = (g: THREE.Group) => g.traverse((o) => void (o.frustumCulled = false));

export class GlassBar {
	mesh: THREE.Group;
	uniforms: Record<string, THREE.IUniform>;
	private g: THREE.BufferGeometry;
	/** for each row: where it is along the bar (−1 to 1), and how far round the end cap (−1 to 1, 0 on the bar) */
	private rows: [number, number][] = [];
	private last = '';

	constructor(
		public hue: number,
		private around = 48
	) {
		const along = 40;
		const cap = 14;
		for (let i = 0; i <= cap; i++) this.rows.push([-1, i / cap - 1]);
		for (let i = 1; i < along; i++) this.rows.push([(2 * i) / along - 1, 0]);
		for (let i = 0; i <= cap; i++) this.rows.push([1, i / cap]);
		this.g = skin(this.rows.length, around);
		this.shape(0.5, 0.135, 0);
		this.mesh = glassMesh(this.g, { ...plain, hue });
		always(this.mesh);
		this.uniforms = (this.mesh.userData.materials as THREE.ShaderMaterial[])[0].uniforms;
	}

	/** Half its length, its radius, and how much it is bent (1 / the radius of the bend). */
	shape(half: number, r: number, bend: number) {
		const now = `${half},${r},${bend}`;
		if (now === this.last) return;
		this.last = now;
		const P = this.g.attributes.position as THREE.BufferAttribute;
		const N = this.g.attributes.normal as THREE.BufferAttribute;
		let n = 0;
		for (const [e, c] of this.rows) {
			const s = e * half;
			const a = bend * s;
			// the point on the middle line, its direction (ca, −sa) and the outward side (sa, ca)
			const x = bend > 1e-5 ? Math.sin(a) / bend : s;
			const y = bend > 1e-5 ? -(1 - Math.cos(a)) / bend : 0;
			const [ca, sa] = [Math.cos(a), Math.sin(a)];
			const [st, ct] = [Math.sin((c * Math.PI) / 2), Math.cos((c * Math.PI) / 2)];
			for (let j = 0; j <= this.around; j++, n++) {
				const b = (TAU * j) / this.around;
				const cb = Math.cos(b) * ct;
				const sb = Math.sin(b) * ct;
				const nx = st * ca + cb * sa;
				const ny = -st * sa + cb * ca;
				P.setXYZ(n, x + r * nx, y + r * ny, r * sb);
				N.setXYZ(n, nx, ny, sb);
			}
		}
		P.needsUpdate = N.needsUpdate = true;
	}
}

/** The closed ring, in one piece. */
export class GlassRing {
	mesh: THREE.Group;
	uniforms: Record<string, THREE.IUniform>;
	private g: THREE.BufferGeometry;
	private last = -1;

	constructor(
		public R: number,
		hue: number,
		private along = 200,
		private around = 72
	) {
		this.g = skin(along + 1, around);
		this.shape(0.4);
		this.mesh = glassMesh(this.g, { ...plain, hue });
		always(this.mesh);
		this.uniforms = (this.mesh.userData.materials as THREE.ShaderMaterial[])[0].uniforms;
	}

	/** The radius of the tube. */
	shape(r: number) {
		if (r === this.last) return;
		this.last = r;
		const P = this.g.attributes.position as THREE.BufferAttribute;
		const N = this.g.attributes.normal as THREE.BufferAttribute;
		let n = 0;
		for (let i = 0; i <= this.along; i++) {
			const [c, s] = [Math.cos((TAU * i) / this.along), Math.sin((TAU * i) / this.along)];
			for (let j = 0; j <= this.around; j++, n++) {
				const [x, z] = [Math.cos((TAU * j) / this.around), Math.sin((TAU * j) / this.around)];
				P.setXYZ(n, (this.R + r * x) * c, (this.R + r * x) * s, r * z);
				N.setXYZ(n, x * c, x * s, z);
			}
		}
		P.needsUpdate = N.needsUpdate = true;
	}
}
