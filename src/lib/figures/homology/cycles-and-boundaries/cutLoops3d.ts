// What CutLoops draws: the sphere and the torus as shells of glass that really come apart, and the edges of the cut as lines
// that lie in them. Every edge is half a line; while nothing is cut, the two halves are the loop.
import * as THREE from 'three';
import { glassMesh, setGlassFade, shaderColor, type PaletteName } from '$lib/three/materials';
import { Laid, type Emb, type Way } from '$lib/three/lay';
import { lerp, seg, TAU } from '$lib/three/motion';
import { opening, patchEdge, RS, SMALL, sphereLoop, THIRD, TorusAt, type Kind, type Patch, type Pose } from './cutLoops';

/** Writes the place, the normal and the grid coordinates of a point; with `again` these last are there already, from last time. */
type Write = (i: number, j: number, p: THREE.Vector3, n: THREE.Vector3, uv: [number, number], again: boolean) => void;

/** A piece of glass whose points are worked out again whenever it changes its shape: K steps round, M from inside to outside. */
class Shell {
	group: THREE.Group;
	private geometry = new THREE.BufferGeometry();
	private p = new THREE.Vector3();
	private n = new THREE.Vector3();
	private uv: [number, number] = [0, 0];

	constructor(
		private K: number,
		private M: number,
		grid: [number, number],
		first: Write
	) {
		const count = (K + 1) * (M + 1);
		for (const name of ['position', 'normal']) this.geometry.setAttribute(name, new THREE.BufferAttribute(new Float32Array(3 * count), 3).setUsage(THREE.DynamicDrawUsage));
		this.geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(2 * count), 2).setUsage(THREE.DynamicDrawUsage));
		this.shape(first);
		// the outside is the front of every triangle
		const [P, N] = [this.geometry.attributes.position, this.geometry.attributes.normal];
		const v = [0, 1, 2, 3].map(() => new THREE.Vector3());
		const k = Math.floor(K / 2) * (M + 1) + Math.floor(M / 2);
		[k, k + M + 1, k + 1].forEach((m, i) => v[i].fromBufferAttribute(P, m));
		const outward = v[1].sub(v[0]).cross(v[2].sub(v[0])).dot(v[3].fromBufferAttribute(N, k)) > 0;
		const index: number[] = [];
		for (let i = 0; i < K; i++)
			for (let j = 0; j < M; j++) {
				const a = i * (M + 1) + j;
				const [b, c, d] = [a + M + 1, a + 1, a + M + 2];
				index.push(...(outward ? [a, b, c, c, b, d] : [a, c, b, c, d, b]));
			}
		this.geometry.setIndex(index);
		this.geometry.userData.oriented = true;
		this.group = glassMesh(this.geometry, { opacity: 0.82, grid, gridStrength: 0.3 });
	}
	private get glass() {
		return (this.group.userData.materials as THREE.ShaderMaterial[])[0].uniforms;
	}
	shape(write: Write, again = false) {
		const { position, normal, uv } = this.geometry.attributes as Record<string, THREE.BufferAttribute>;
		const { p, n, K, M } = this;
		for (let i = 0; i <= K; i++)
			for (let j = 0; j <= M; j++) {
				const k = i * (M + 1) + j;
				if (again) {
					this.uv[0] = uv.array[2 * k];
					this.uv[1] = uv.array[2 * k + 1];
				}
				write(i, j, p, n, this.uv, again);
				position.setXYZ(k, p.x, p.y, p.z);
				normal.setXYZ(k, n.x, n.y, n.z);
				if (!again) uv.setXY(k, this.uv[0], this.uv[1]);
			}
		position.needsUpdate = normal.needsUpdate = true;
		if (!again) uv.needsUpdate = true;
	}
	fade(k: number) {
		setGlassFade(this.group, k);
	}
	/** A wash of colour, by k (0 to 1). Inside, glass is darker, but not on a sheet that lies flat (by so much). */
	tint(c: PaletteName, k: number, flat = 0) {
		const light = Math.max(flat, 0.75 * k);
		this.glass.uTint.value = shaderColor(c);
		this.glass.uTintMix.value = 0.5 * k;
		this.glass.uInnerBrightness.value = lerp(0.62, 1, light);
		this.glass.uInnerTintMix.value = 0.4 * (1 - light);
	}
}

/** What the reader sees of a loop and its cut. */
export interface Look {
	/** how much of the whole thing is there */
	there: number;
	/** how much of the loop is drawn */
	drawn: number;
	/** how far the cut has opened */
	open: number;
	wiggle: number;
}

/** half the width of a loop; the edge of a cut shows only its own half of the line, and gets a wider one */
const WIDTH = 0.019;
const width = (open: number) => WIDTH * (1 + 0.8 * seg(open, 0, 0.4));
/** the dotted part behind the glass is a little stronger than usual: this glass is bright at its rim */
const HIDDEN = 1.5;
/** gold while it is a question; once it is cut, teal for the edge of a patch and rose for no such thing */
const answer = (l: Laid, c: 'teal' | 'rose', open: number) => l.setColor('gold', c, seg(open, 0, 0.3));

export class CutSphere {
	group = new THREE.Group();
	private cap: Shell;
	private rest: Shell;
	private lines = [0, 1].map(() => new Laid({ n: 220, width: WIDTH, least: 0.9 }));
	private at = 1;
	private wiggle = 0;
	/** how far the cap and the rest have moved along the axis */
	private up = [0, 0];
	private static K = 132;
	private static M = 40;

	constructor() {
		const { K, M } = CutSphere;
		this.cap = new Shell(K, M, [24, 14], this.write(0));
		this.rest = new Shell(K, M, [24, 14], this.write(1));
		this.group.add(this.cap.group, this.rest.group, ...this.lines.map((l) => l.group));
		this.group.rotation.set(0.14, 0, -0.36);
	}
	private write(side: number): Write {
		const { K, M } = CutSphere;
		return (i, j, p, n, uv) => {
			const f = (TAU * (i % K)) / K;
			const edge = sphereLoop(f, this.at, this.wiggle);
			const c = side ? lerp(Math.PI, edge, j / M) : (edge * j) / M;
			n.set(Math.sin(c) * Math.cos(f), Math.cos(c), Math.sin(c) * Math.sin(f));
			p.copy(n).multiplyScalar(RS);
			p.y += this.up[side];
			uv[0] = i / K;
			uv[1] = c / Math.PI;
		};
	}
	draw(o: Look & { at: number }) {
		this.group.visible = o.there > 0.003;
		if (!this.group.visible) return;
		[this.at, this.wiggle] = [o.at, o.wiggle];
		// both move, the smaller one further, so that the two of them stay in the middle
		const big = (1 - Math.cos(o.at)) / 2;
		const apart = 0.54 * RS * o.open;
		this.up = [apart * (1 - big), -apart * big];
		this.cap.shape(this.write(0));
		this.rest.shape(this.write(1));
		// the patch is the smaller piece
		const capIsPatch = o.at <= Math.PI / 2;
		this.cap.tint('teal', capIsPatch ? o.open : 0);
		this.rest.tint('teal', capIsPatch ? 0 : o.open);
		for (const s of [this.cap, this.rest]) s.fade(o.there);
		const way: Way = (x) => [TAU * x + 0.6, sphereLoop(TAU * x + 0.6, o.at, o.wiggle)];
		this.lines.forEach((l, side) => {
			const on: Emb = (f, c, out) => out.set(RS * Math.sin(c) * Math.cos(f), RS * Math.cos(c) + this.up[side], RS * Math.sin(c) * Math.sin(f));
			answer(l, 'teal', o.open);
			// nothing is cut yet: one line, and not two halves
			const whole = o.open === 0;
			l.lay(on, way, {
				to: o.drawn,
				opacity: whole && side ? 0 : o.there,
				width: width(o.open),
				hidden: HIDDEN,
				border: whole ? undefined : (f, c) => (side ? 1 : -1) * (c - sphereLoop(f, o.at, o.wiggle))
			});
		});
	}
}

export class CutTorus {
	group = new THREE.Group();
	private torus = new TorusAt();
	private body: Shell;
	private patch: Shell;
	private hole: Patch = SMALL;
	private wiggle = 0;
	private off = new THREE.Vector3();
	/** for which loops the grid of the two shells was worked out */
	private made = '';
	private n = new THREE.Vector3();
	private e: [number, number] = [0, 0];
	/** the two edges of the cut round the tube, those of the long cut, and the edges of the hole and of the patch */
	private lines = [0, 1, 2, 3, 4, 5].map((i) => new Laid({ n: i < 4 ? 180 : 110, width: WIDTH, least: 0.9 }));
	private static SIDE = 62;
	private static M = 42;

	constructor(private pose: Pose) {
		const K = 4 * CutTorus.SIDE;
		this.body = new Shell(K, CutTorus.M, [32, 14], this.write(false));
		this.patch = new Shell(K, 10, [32, 14], this.write(true));
		this.group.add(this.body.group, this.patch.group, ...this.lines.map((l) => l.group));
	}
	/** All round the square, and from there to the edge of the patch, or from that edge to the middle of the patch. */
	private write(patch: boolean): Write {
		const { SIDE, M } = CutTorus;
		const { e, hole } = this;
		return (i, j, p, n, uv, again) => {
			if (again) {
				// only the bending has changed, or how the torus lies
				this.torus.at(uv[0], uv[1], p, n);
				if (patch) p.add(this.off);
				return;
			}
			const k = i % (4 * SIDE);
			const s = (k % SIDE) / SIDE;
			const side = Math.floor(k / SIDE);
			const x = side === 0 ? s : side === 1 ? 1 : side === 2 ? 1 - s : 0;
			const y = side === 0 ? 0 : side === 1 ? s : side === 2 ? 1 : 1 - s;
			if (j === 0) patchEdge(hole, Math.atan2((y - hole.b) / hole.db, (x - hole.a) / hole.da), this.wiggle, e);
			const t = patch ? j / 10 : j / M;
			const a = patch ? lerp(hole.a, e[0], t) : lerp(e[0], x, t);
			const b = patch ? lerp(hole.b, e[1], t) : lerp(e[1], y, t);
			this.torus.turns(a, b, uv);
			this.torus.at(uv[0], uv[1], p, n);
			if (patch) p.add(this.off);
		};
	}
	draw(o: Look & { kind: Kind; third: { drawn: number; open: number } }) {
		this.group.visible = o.there > 0.003;
		if (!this.group.visible) return;
		const { kind } = o;
		const small = kind === 'small';
		const tube = kind === 'tube' || kind === 'both';
		const long = kind === 'long' || kind === 'both';
		const hole = small ? { drawn: o.drawn, open: o.open } : o.third;
		this.hole = small || hole.drawn === 0 ? SMALL : THIRD;
		this.wiggle = o.wiggle;
		const { torus } = this;
		torus.strayA = tube ? o.wiggle : 0;
		torus.strayB = long ? o.wiggle : 0;
		torus.open(opening(kind, o.open));
		this.pose.show(torus, kind, o.open);
		// the patch comes out towards the reader, and a little to the side, so that one sees what it leaves behind
		torus.place(this.hole.a, this.hole.b, this.off, this.n);
		if (small) this.off.set(-0.5, 0.25, 0).addScaledVector(this.n, 0.75);
		else this.off.set(0, 0.24, 0).addScaledVector(this.n, -0.62);
		this.off.multiplyScalar(hole.open);
		const made = `${tube} ${long} ${o.wiggle} ${this.hole === THIRD}`;
		const again = made === this.made;
		this.made = made;
		this.body.shape(this.write(false), again);
		this.patch.shape(this.write(true), again);
		const flat = kind === 'both' ? seg(o.open, 0.55, 1) : 0;
		this.body.tint('teal', 0, flat);
		this.patch.tint('teal', hole.open, flat);
		for (const s of [this.body, this.patch]) s.fade(o.there);

		const on: Emb = (a, b, out) => torus.place(a, b, out);
		const lifted: Emb = (a, b, out) => torus.place(a, b, out).add(this.off);
		const edges: [Emb, Way, (a: number, b: number) => number][] = [
			[on, (x) => [0, x], (a) => a],
			[on, (x) => [1, x], (a) => 1 - a],
			[on, (x) => [x, 0], (_, b) => b],
			[on, (x) => [x, 1], (_, b) => 1 - b]
		];
		edges.forEach(([surface, way, border], i) => {
			const l = this.lines[i];
			answer(l, 'rose', o.open);
			// the second loop is drawn after the first one
			const drawn = kind !== 'both' ? o.drawn : i < 2 ? seg(o.drawn, 0, 0.5) : seg(o.drawn, 0.5, 1);
			const whole = o.open === 0;
			const on = (i < 2 ? tube : long) && !(whole && i % 2);
			l.lay(surface, way, { to: drawn, opacity: on ? o.there : 0, width: width(o.open), hidden: HIDDEN, border: whole ? undefined : border });
		});
		const h = this.hole;
		const beyond = (a: number, b: number) => {
			const [x, y] = [a - h.a, b - h.b];
			patchEdge(h, Math.atan2(y / h.db, x / h.da), o.wiggle, this.e);
			return Math.hypot(x / h.da, y / h.db) - Math.hypot((this.e[0] - h.a) / h.da, (this.e[1] - h.b) / h.db);
		};
		const round: Way = (x) => patchEdge(h, TAU * x + 0.5, o.wiggle, this.e);
		[4, 5].forEach((i) => {
			const l = this.lines[i];
			answer(l, 'teal', hole.open);
			const whole = hole.open === 0;
			l.lay(i === 4 ? on : lifted, round, {
				to: hole.drawn,
				opacity: whole && i === 5 ? 0 : o.there,
				width: width(hole.open),
				hidden: HIDDEN,
				border: whole ? undefined : (a, b) => (i === 4 ? 1 : -1) * beyond(a, b)
			});
		});
	}
}
