// Euclid's machine as one sees it in the ninth film: a tray of walnut with rails of brass, a funnel over a rack for the number tiles, a drum of
// glass with wheels in it and a crank on top, and a table of slate for the stones. The bodies are packed in static/pictures/proofs/machine.bin.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { asset } from '$app/paths';
import { theme } from '$lib/theme';
import { stuff } from './real';

/** first byte, corners, numbers in the index, of every body in the file */
const PARTS: Record<string, [number, number, number]> = {
	'base|walnut': [0, 168, 924],
	'base|slate': [3528, 24, 132],
	'base|brassb': [4032, 48, 264],
	'base|brass': [5040, 17208, 49716],
	'base|glass': [276552, 258, 768],
	'drum|brass': [280668, 11904, 49464],
	'gear|brass': [498636, 1252, 4896],
	'crank|brass': [520948, 1028, 3120],
	'crank|wood': [537468, 406, 1176]
};
const SCALE = 5.2 / 32767;
/** places in the machine: the top of the table, the axle of the drum, the axis of the crank, where the tiles stand, the mouth of the funnel */
export const PLACE = { top: 0.47, drum: 1.62, gear: 0.54, crank: -1.25, rack: { x: -3.75, y: 0.72, front: 1.24 }, funnel: { x: -3.75, y: 2.74, z: -0.92 }, door: { x: 0.5, y: 0.78 } };

/** the packed bodies: places as three rows of int16, the index as differences, directions as int8 and the shade as uint8 */
async function bodies(): Promise<Record<string, THREE.BufferGeometry>> {
	const r = await fetch(asset('/pictures/proofs/machine.bin'));
	if (!r.ok || !r.body) throw new Error(`machine.bin: ${r.status}`);
	const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
	return Object.fromEntries(
		Object.entries(PARTS).map(([name, [at, n, m]]) => {
			const p = new Int16Array(b, at, 3 * n);
			const d = new Int16Array(b, at + 6 * n, m);
			const v = new Int8Array(b, at + 6 * n + 2 * m, 3 * n);
			const s = new Uint8Array(b, at + 9 * n + 2 * m, n);
			const [position, normal, ao] = [new Float32Array(3 * n), new Float32Array(3 * n), new Float32Array(n)];
			for (let i = 0; i < n; i++) {
				for (let k = 0; k < 3; k++) {
					position[3 * i + k] = p[k * n + i] * SCALE;
					normal[3 * i + k] = v[k * n + i] / 127;
				}
				ao[i] = s[i] / 255;
			}
			const index = new Uint16Array(m);
			for (let i = 0, c = 0; i < m; i++) index[i] = c += d[i];
			const g = new THREE.BufferGeometry();
			g.setAttribute('position', new THREE.BufferAttribute(position, 3));
			g.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
			g.setAttribute('ao', new THREE.BufferAttribute(ao, 1));
			g.setIndex(new THREE.BufferAttribute(index, 1));
			return [name, g];
		})
	);
}

const AO = { vertexDecl: 'attribute float ao; varying float vAo;', vertex: 'vAo = ao;', decl: 'varying float vAo;' };

export class Machine {
	g = new THREE.Group();
	private limbs: Record<string, THREE.Group> = {};
	static async make(tex: { walnut: THREE.Texture; slate: THREE.Texture }) {
		return new Machine(await bodies(), tex);
	}
	private constructor(parts: Record<string, THREE.BufferGeometry>, tex: { walnut: THREE.Texture; slate: THREE.Texture }) {
		const day = theme.day;
		const brass = stuff({
			...AO,
			color: day ? '#d6a14c' : '#e9bb68',
			rough: 0.3,
			metal: 1,
			env: day ? 1.6 : 2.1,
			side: THREE.DoubleSide,
			body: 'shade = vAo; diffuseColor.rgb *= mix(vec3(0.46, 0.36, 0.25), vec3(1.0), smoothstep(0.05, 0.75, vAo));',
			rough_: 'roughnessFactor = mix(0.5, roughnessFactor, smoothstep(0.05, 0.6, vAo));'
		});
		const M: Record<string, THREE.Material> = {
			brass,
			brassb: stuff({ ...AO, color: day ? '#b07f34' : '#b98a45', rough: 0.42, metal: 1, env: day ? 0.9 : 1.1, body: 'shade = vAo;' }),
			walnut: stuff({ ...AO, map: tex.walnut, scale: 0.33, relief: 0.004, rough: 0.42, env: 0.9, body: `shade = vAo; diffuseColor.rgb *= ${day ? '3.3' : '2.5'};` }),
			wood: stuff({ ...AO, map: tex.walnut, scale: 1.1, relief: 0.001, rough: 0.28, body: `shade = vAo; diffuseColor.rgb *= ${day ? '3.6' : '2.8'};` }),
			slate: stuff({ ...AO, map: tex.slate, scale: 0.3, relief: 0.01, rough: 0.62, env: 0.5, color: day ? '#c4cbd8' : '#aeb7cb', body: 'shade = mix(0.55, 1.0, vAo);' }),
			glass: new THREE.MeshPhysicalMaterial({ color: day ? '#8fb2c4' : '#cfe3ee', transparent: true, opacity: day ? 0.1 : 0.05, roughness: 0.03, metalness: 0, envMapIntensity: day ? 0.8 : 1.6, side: THREE.DoubleSide, depthWrite: false })
		};
		const pivot: Record<string, [number, number, number]> = { base: [0, 0, 0], drum: [0, PLACE.drum, 0], gear: [0, PLACE.gear, 0], crank: [PLACE.crank, 0, 0] };
		for (const [name, geometry] of Object.entries(parts)) {
			const [limb, stuff_] = name.split('|');
			const g = (this.limbs[limb] ??= (() => {
				const x = new THREE.Group();
				x.position.set(...pivot[limb]);
				this.g.add(x);
				return x;
			})());
			const mesh = new THREE.Mesh(geometry, M[stuff_]);
			mesh.position.set(...pivot[limb]).negate();
			mesh.castShadow = mesh.receiveShadow = stuff_ !== 'glass';
			if (stuff_ === 'glass') mesh.renderOrder = 8;
			g.add(mesh);
		}
		// its shadow on the page
		const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 18).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: day ? '#3a2f1c' : '#000000', opacity: day ? 0.24 : 0.55 }));
		// (it gets lost before it reaches the edge of the picture)
		floor.material.onBeforeCompile = (h) => {
			h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position.xz;');
			h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vAt;').replace('#include <tonemapping_fragment>', 'gl_FragColor.a *= 1.0 - smoothstep(4.9, 6.1, abs(vAt.x));\n#include <tonemapping_fragment>');
		};
		floor.position.y = -0.342;
		floor.receiveShadow = true;
		floor.renderOrder = -1;
		this.g.add(floor);
	}
	/** how often the crank has gone round */
	turn(a: number) {
		this.limbs.crank.rotation.y = -a * 2 * Math.PI;
		this.limbs.drum.rotation.x = a * 0.8 * Math.PI;
		this.limbs.gear.rotation.x = -a * 2.4 * Math.PI;
	}
	get crank() {
		return this.limbs.crank;
	}
}

const FACE = 'KaTeX_Main';
/** the face in which the numbers are cut has to be there before the first tile is made */
export const numerals = () => document.fonts.load(`700 100px ${FACE}`).catch(() => {});

/** A tile of ivory (or gold) with a number cut into it. It stands on its lower edge and looks towards +z. */
export class Tile extends THREE.Group {
	w: number;
	h: number;
	d: number;
	private face: THREE.MeshStandardMaterial;
	private side: THREE.MeshStandardMaterial;
	constructor(
		public text: string,
		o: { h?: number; most?: number; gold?: boolean; least?: number } = {}
	) {
		super();
		const h = (this.h = o.h ?? 0.56);
		const canvas = document.createElement('canvas');
		const c = canvas.getContext('2d')!;
		const H = 400;
		let size = 268;
		c.font = `700 ${size}px ${FACE}`;
		const most = ((o.most ?? 3) * H) / h;
		let wide = c.measureText(text).width + 130;
		if (wide > most) {
			size *= (most - 90) / (wide - 130);
			wide = most;
		}
		const W = Math.max(((o.least ?? 0.72) * H) / 1, wide);
		const w = (this.w = (h * W) / H);
		const d = (this.d = h * 0.19);
		canvas.width = W;
		canvas.height = H;
		c.fillStyle = o.gold ? '#e2a63a' : '#cbbd9c';
		c.fillRect(0, 0, W, H);
		// the grain of ivory: long faint lines
		for (let i = 0; i < 70; i++) {
			c.strokeStyle = `rgba(${o.gold ? '150,92,16' : '120,92,52'},${0.02 + 0.035 * ((i * 7919) % 13) / 13})`;
			c.lineWidth = 1 + (i % 4);
			const y = (i * 61.8) % H;
			c.beginPath();
			c.moveTo(0, y);
			c.bezierCurveTo(W * 0.3, y + 16 * Math.sin(i), W * 0.7, y - 16 * Math.cos(i), W, y + 7 * Math.sin(3 * i));
			c.stroke();
		}
		c.font = `700 ${size}px ${FACE}`;
		c.textAlign = 'center';
		c.textBaseline = 'alphabetic';
		const y = H / 2 + size * 0.325;
		c.fillStyle = o.gold ? 'rgba(255,232,170,0.9)' : 'rgba(255,252,240,0.9)';
		c.fillText(text, W / 2 + 2.4, y + 3.4);
		c.fillStyle = o.gold ? '#3f2404' : '#2a1f16';
		c.fillText(text, W / 2, y);
		const map = new THREE.CanvasTexture(canvas);
		map.colorSpace = THREE.SRGBColorSpace;
		map.anisotropy = 8;
		const gold = { roughness: 0.34, metalness: 0.55, envMapIntensity: theme.day ? 0.9 : 1.1 };
		const ivory = { roughness: 0.45, metalness: 0, envMapIntensity: theme.day ? 0.9 : 0.7 };
		this.side = new THREE.MeshStandardMaterial({ color: o.gold ? '#dba03c' : '#c4b692', ...(o.gold ? gold : ivory) });
		this.face = new THREE.MeshStandardMaterial({ map, ...(o.gold ? { ...gold, metalness: 0.3 } : ivory) });
		if (o.gold) this.side.emissive = this.face.emissive = new THREE.Color('#ff9d1c');
		this.glow(0);
		const body = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, h * 0.05), [this.side, this.side, this.side, this.side, this.face, this.side]);
		body.position.y = h / 2;
		body.castShadow = body.receiveShadow = true;
		this.add(body);
	}
	glow(k: number) {
		// (the face less, so that the number stays dark)
		this.side.emissiveIntensity = k * (theme.day ? 0.1 : 0.24);
		this.face.emissiveIntensity = k * (theme.day ? 0.02 : 0.05);
	}
	free() {
		this.face.map?.dispose();
		this.face.dispose();
		this.side.dispose();
		(this.children[0] as THREE.Mesh).geometry.dispose();
		this.removeFromParent();
	}
}

/** Stones: little cubes of ivory, as many as one likes, and a golden one. */
export class Stones {
	mesh: THREE.InstancedMesh;
	gold: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
	private M = new THREE.Matrix4();
	private q = new THREE.Quaternion();
	private s = new THREE.Vector3();
	constructor(
		public most: number,
		parent: THREE.Object3D
	) {
		const day = theme.day;
		const g = new RoundedBoxGeometry(1, 1, 1, 3, 0.11);
		this.mesh = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.5, envMapIntensity: day ? 0.85 : 0.7 }), most);
		const c = new THREE.Color();
		for (let i = 0; i < most; i++) {
			const k = (i * 0.618) % 1;
			this.mesh.setColorAt(i, c.set(day ? '#b5a684' : '#a39374').lerp(new THREE.Color(day ? '#d3c6a6' : '#c2b493'), k));
		}
		this.mesh.count = 0;
		this.mesh.castShadow = this.mesh.receiveShadow = true;
		this.mesh.frustumCulled = false;
		this.gold = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#f0a52c', roughness: 0.28, metalness: 0.5, emissive: new THREE.Color('#ff8a1a'), emissiveIntensity: day ? 0.25 : 0.75 }));
		this.gold.castShadow = true;
		this.gold.visible = false;
		parent.add(this.mesh, this.gold);
	}
	set(i: number, x: number, y: number, z: number, size: number) {
		this.mesh.setMatrixAt(i, this.M.compose(this.s.set(x, y, z), this.q, new THREE.Vector3(size, size, size)));
	}
	one(x: number, y: number, z: number, size: number) {
		this.gold.visible = size > 0.002;
		this.gold.position.set(x, y, z);
		this.gold.scale.setScalar(Math.max(size, 1e-4));
	}
	done(n: number) {
		this.mesh.count = n;
		this.mesh.instanceMatrix.needsUpdate = true;
	}
}
