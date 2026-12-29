// All the portraits of the book as cut-out cards that always face the reader and stand in front of each other like
// cards (from the fourth film). One sheet holds them all: static/cloud, made by scripts/portrait-cloud.py.
import * as THREE from 'three';
import { asset } from '$app/paths';
import { theme } from '$lib/theme';

/** cards beside each other on the sheet; how many rows there are follows from their number */
const ACROSS = 9;

export class Heads {
	mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
	/** false until the sheet has arrived */
	ready = false;
	private at: THREE.InstancedBufferAttribute;
	private which: THREE.InstancedBufferAttribute;
	private list: { p: THREE.Vector3; size: number; k: number; light: number; z: number }[];
	private sheet: THREE.Texture;

	constructor(
		public n: number,
		loaded: () => void,
		order = 5,
		/** another one whose sheet they are taken from: for a few that stand in front of something else */
		private share?: Heads
	) {
		this.sheet = share?.sheet ?? new THREE.TextureLoader().load(asset(`/cloud/${theme.day ? 'day' : 'night'}.webp`), () => {
			this.ready = true;
			loaded();
		});
		this.sheet.colorSpace = THREE.NoColorSpace;
		this.sheet.anisotropy = 8;
		this.sheet.generateMipmaps = true;
		this.sheet.minFilter = THREE.LinearMipmapLinearFilter;
		const g = new THREE.InstancedBufferGeometry();
		const card = new THREE.PlaneGeometry(1, 1);
		g.index = card.index;
		g.setAttribute('position', card.attributes.position);
		g.setAttribute('uv', card.attributes.uv);
		this.at = new THREE.InstancedBufferAttribute(new Float32Array(4 * n), 4);
		this.which = new THREE.InstancedBufferAttribute(new Float32Array(4 * n), 4);
		g.setAttribute('aAt', this.at);
		g.setAttribute('aWhich', this.which);
		g.instanceCount = n;
		this.mesh = new THREE.Mesh(
			g,
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				uniforms: { uSheet: { value: this.sheet } },
				vertexShader: /* glsl */ `
					attribute vec4 aAt, aWhich;
					varying vec2 q;
					flat varying vec4 F;
					void main() {
						q = uv;
						F = aWhich;
						vec4 p = modelViewMatrix * vec4(aAt.xyz, 1.0);
						p.xy += position.xy * aAt.w;
						gl_Position = projectionMatrix * p;
					}`,
				fragmentShader: /* glsl */ `
					uniform sampler2D uSheet;
					varying vec2 q;
					flat varying vec4 F;
					void main() {
						vec2 z = (F.xy + vec2(q.x, 1.0 - q.y) * 0.985 + 0.0075) / vec2(${ACROSS.toFixed(1)}, ${Math.ceil(n / ACROSS).toFixed(1)});
						vec4 c = texture2D(uSheet, vec2(z.x, 1.0 - z.y));
						float a = c.a * F.z;
						if (a < 0.003) discard;
						gl_FragColor = vec4(c.rgb * (1.03 + 0.35 * F.w), a);
					}`
			})
		);
		this.mesh.frustumCulled = false;
		this.mesh.renderOrder = order;
		this.list = Array.from({ length: n }, () => ({ p: new THREE.Vector3(), size: 1, k: 0, light: 0, z: 0 }));
	}
	/** Card i: its place, its size, how much of it is there, and a little extra light. Then call done(). */
	set(i: number, p: THREE.Vector3, size: number, k: number, light = 0) {
		const c = this.list[i];
		c.p.copy(p);
		[c.size, c.k, c.light] = [size, k, light];
		return this;
	}
	/** The cards further away are drawn first. */
	done(camera: THREE.Camera) {
		this.mesh.updateWorldMatrix(true, false);
		const v = new THREE.Vector3();
		for (const c of this.list) c.z = v.copy(c.p).applyMatrix4(this.mesh.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z;
		const order = this.list.map((_, i) => i).sort((a, b) => this.list[a].z - this.list[b].z);
		order.forEach((i, j) => {
			const c = this.list[i];
			this.at.setXYZW(j, c.p.x, c.p.y, c.p.z, c.size);
			this.which.setXYZW(j, i % ACROSS, Math.floor(i / ACROSS), c.k, c.light);
		});
		this.at.needsUpdate = this.which.needsUpdate = true;
	}
	dispose() {
		if (!this.share) this.sheet.dispose();
	}
}
