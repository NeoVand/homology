// Fine lines of an even width, from the films: many straight pieces in one draw call, each set on its own.
// A line that lies on a surface can be told which way the surface looks there, and is then drawn only where the
// surface faces the reader, so that nothing from the far side ever peeps over the rim.
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { color, type PaletteName } from './materials';
import { clamp } from './motion';

export type Place = (u: number, v: number, out: THREE.Vector3) => unknown;

/** How many CSS pixels one unit of length has on the screen at the distance d from the camera. */
export const pixelsPerUnit = (camera: THREE.PerspectiveCamera, height: number, d: number) => height / (2 * d * Math.tan((camera.fov * Math.PI) / 360));

export interface LineOptions {
	color?: PaletteName | number | string;
	/** in units of length; see fit() */
	width?: number;
	opacity?: number;
	order?: number;
	/** seen only where the surface under it looks at the reader: say which way that is with face() */
	facing?: boolean;
	/** a glow: strongest along the middle, and nothing at its edges */
	soft?: boolean;
	/** pieces of different strength, such as a trail that dies away: say how strong each one is with strength() */
	fading?: boolean;
}

function patch(source: string, find: string, put: string): string {
	if (!source.includes(find)) throw new Error(`the line shader of three.js has changed: ${find}`);
	return source.replace(find, put);
}

/** n straight pieces of one width and one colour. A piece that is not drawn has no length and lies far away. */
export class Lines {
	obj: LineSegments2;
	mat: LineMaterial;
	private width: number;
	private at: THREE.InterleavedBuffer;
	private nA?: THREE.InstancedBufferAttribute;
	private nB?: THREE.InstancedBufferAttribute;
	private ab?: THREE.InstancedBufferAttribute;

	constructor(
		public n: number,
		o: LineOptions = {}
	) {
		const g = new LineSegmentsGeometry();
		g.setPositions(new Float32Array(6 * n).fill(1e4));
		this.at = (g.attributes.instanceStart as THREE.InterleavedBufferAttribute).data;
		this.width = o.width ?? 0.02;
		this.mat = new LineMaterial({
			color: color(o.color ?? 'gold').getHex(),
			linewidth: 2,
			transparent: true,
			opacity: o.opacity ?? 1,
			depthWrite: false,
			// (a hair nearer than the surface it lies on)
			polygonOffset: true,
			polygonOffsetFactor: -4,
			polygonOffsetUnits: -900
		});
		// while a line fades, its short pieces must not overlap, or their round ends would show as a row of dots
		const last = 'gl_FragColor = vec4( diffuseColor.rgb, alpha );';
		let strength = 'opacity';
		if (o.facing) {
			this.nA = new THREE.InstancedBufferAttribute(new Float32Array(3 * n), 3);
			this.nB = new THREE.InstancedBufferAttribute(new Float32Array(3 * n), 3);
			g.setAttribute('nA', this.nA);
			g.setAttribute('nB', this.nB);
			const end = 'vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );';
			let vs = patch(this.mat.vertexShader, 'void main() {', 'attribute vec3 nA, nB;\nvarying float vFace;\nvoid main() {');
			vs = patch(
				vs,
				end,
				`${end}
				vec4 here = position.y < 0.5 ? start : end;
				vFace = dot( normalize( mat3( modelViewMatrix ) * ( position.y < 0.5 ? nA : nB ) ), - normalize( here.xyz ) );`
			);
			this.mat.vertexShader = vs;
			strength = 'opacity * smoothstep( 0.03, 0.2, vFace )';
			this.mat.fragmentShader = patch(this.mat.fragmentShader, 'void main() {', 'varying float vFace;\nvoid main() {');
		}
		if (o.fading) {
			this.ab = new THREE.InstancedBufferAttribute(new Float32Array(2 * n).fill(1), 2);
			g.setAttribute('strengthAB', this.ab);
			this.mat.vertexShader = patch(
				this.mat.vertexShader,
				'void main() {',
				'attribute vec2 strengthAB;\nvarying float vStrength;\nvoid main() {\nvStrength = position.y < 0.5 ? strengthAB.x : strengthAB.y;'
			);
			this.mat.fragmentShader = patch(this.mat.fragmentShader, 'void main() {', 'varying float vStrength;\nvoid main() {');
			strength += ' * vStrength';
		}
		this.mat.fragmentShader = patch(
			this.mat.fragmentShader,
			last,
			`float strength = ${strength};
			if ( strength < 0.996 && abs( vUv.y ) > 1.0 ) discard;
			${o.soft ? 'float off = min( 1.0, length( vec2( vUv.x, max( 0.0, abs( vUv.y ) - 1.0 ) ) ) ); strength *= ( 1.0 - off ) * ( 1.0 - off );' : ''}
			gl_FragColor = vec4( diffuseColor.rgb, strength );`
		);
		this.obj = new LineSegments2(g, this.mat);
		this.obj.frustumCulled = false;
		this.obj.renderOrder = o.order ?? 5;
	}

	/** Give the line its width on the screen: `scale` pixels for each unit of length, and never less than a hairline. */
	fit(scale: number, least = 0.8) {
		this.mat.linewidth = Math.max(least, this.width * scale);
	}
	set opacity(x: number) {
		this.mat.opacity = x;
		this.obj.visible = x > 0.003;
	}
	set(i: number, a: THREE.Vector3, b: THREE.Vector3) {
		const A = this.at.array;
		a.toArray(A, 6 * i);
		b.toArray(A, 6 * i + 3);
		this.at.needsUpdate = true;
	}
	hide(i: number) {
		this.at.array.fill(1e4, 6 * i, 6 * i + 6);
		this.at.needsUpdate = true;
	}
	/** How strong piece i is at either end, from 0 to 1. */
	strength(i: number, a: number, b: number) {
		this.ab!.setXY(i, a, b);
		this.ab!.needsUpdate = true;
	}
	/** Which way the surface looks at either end of piece i. */
	face(i: number, a: THREE.Vector3, b: THREE.Vector3) {
		this.nA!.setXYZ(i, a.x, a.y, a.z);
		this.nB!.setXYZ(i, b.x, b.y, b.z);
		this.nA!.needsUpdate = this.nB!.needsUpdate = true;
	}
}

/** One line on a surface: from (u0, v0) to (u1, v1), drawn from the moment `birth` on, in so many seconds. */
export type NetEdge = [u0: number, v0: number, u1: number, v1: number, birth: number, seconds: number];

/** Lines on a surface, each drawn from its first end at its own time. */
export class Net {
	lines: Lines;
	private a = new THREE.Vector3();
	private b = new THREE.Vector3();
	private m = new THREE.Vector3();
	private n = new THREE.Vector3();

	constructor(
		public edges: NetEdge[],
		public place: Place,
		/** which way the surface looks at the point p = place(u, v) */
		public outward: (p: THREE.Vector3, out: THREE.Vector3, u: number, v: number) => unknown,
		/** pieces for each line */
		public pieces = 8,
		o: LineOptions = {}
	) {
		this.lines = new Lines(edges.length * pieces, { width: 0.0125, ...o, facing: true });
	}

	/** the picture at the time t */
	at(t: number) {
		const { edges, pieces: k, a, b, m, n, lines } = this;
		edges.forEach(([u0, v0, u1, v1, birth, seconds], i) => {
			const x = clamp((t - birth) / seconds);
			const drawn = x * x * (3 - 2 * x);
			for (let j = 0; j < k; j++) {
				if (drawn <= 0) {
					lines.hide(i * k + j);
					continue;
				}
				const [s, e] = [(j / k) * drawn, ((j + 1) / k) * drawn];
				const [us, vs, ue, ve] = [u0 + (u1 - u0) * s, v0 + (v1 - v0) * s, u0 + (u1 - u0) * e, v0 + (v1 - v0) * e];
				this.place(us, vs, a);
				this.place(ue, ve, b);
				this.outward(a, m, us, vs);
				this.outward(b, n, ue, ve);
				lines.set(i * k + j, a, b);
				lines.face(i * k + j, m.normalize(), n.normalize());
			}
		});
	}
}

/** Outward from a ring of radius R lying flat (the axis is y), and from a ball. */
export const offRing = (R: number) => (p: THREE.Vector3, out: THREE.Vector3) => {
	const q = R / Math.hypot(p.x, p.z);
	return out.set(p.x - q * p.x, p.y, p.z - q * p.z);
};
export const offBall = (p: THREE.Vector3, out: THREE.Vector3) => out.copy(p);
