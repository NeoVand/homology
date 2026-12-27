// The round torus cut into pieces by eight circles round the tube and five the long way, from the first film; a
// diagonal across every piece cuts it once more.
import * as THREE from 'three';
import { glassMesh, glowPoint, setGlassFade, setGlowFade } from '$lib/three/materials';
import { Net, offRing, type NetEdge } from '$lib/three/lines';
import { clamp, seg } from '$lib/three/motion';
import { surfaceGeometry, torus } from '$lib/three/surfaces';

export const [AROUND, ACROSS] = [8, 5];
const R = 1.42;
const r = 0.59;

/** The circles, then the diagonals (from the corner (i, j) to (i + 1, j + 1)), each group on its own clock. */
export function torusCuts(): { circles: NetEdge[]; diagonals: NetEdge[] } {
	const circles: NetEdge[] = [];
	const diagonals: NetEdge[] = [];
	for (let i = 0; i < AROUND; i++) circles.push([i / AROUND, 0, i / AROUND, 1, 0.1 * i, 0.9]);
	for (let j = 0; j < ACROSS; j++) circles.push([0, j / ACROSS, 1, j / ACROSS, 0.45 + 0.1 * j, 1.15]);
	for (let i = 0; i < AROUND; i++) for (let j = 0; j < ACROSS; j++) diagonals.push([i / AROUND, j / ACROSS, (i + 1) / AROUND, (j + 1) / ACROSS, 0.035 * ((i * 5 + j) % 13), 0.55]);
	return { circles, diagonals };
}

/** V, E and F: every corner starts one piece of a circle each way, and one diagonal. */
export function torusCount(halved: boolean) {
	const V = AROUND * ACROSS;
	const c = { V, E: (halved ? 3 : 2) * V, F: (halved ? 2 : 1) * V };
	return { ...c, chi: c.V - c.E + c.F };
}

export class CutTorus {
	group = new THREE.Group();
	private glass: THREE.Group;
	private nets: Net[];
	/** the points where the lines meet, and which way the surface looks there */
	private beads: { b: THREE.Group; n: THREE.Vector3 }[] = [];
	private eye = new THREE.Vector3();
	private v = new THREE.Vector3();
	private clock = [0, 0];
	private strength = 0;
	private whole = 1;
	private readonly end = [2.4, 1.05];

	constructor() {
		const f = torus(R, r);
		this.glass = glassMesh(surfaceGeometry(f, 200, 90), { grid: [0, 0], gridStrength: 0, film: 1, tint: 'violet', tintMix: 0.25, opacity: 0.93 });
		this.group.add(this.glass);
		const cuts = torusCuts();
		this.nets = [cuts.circles, cuts.diagonals].map((edges, k) => {
			const net = new Net(edges, f, offRing(R), k ? 24 : 120, { color: 'teal', width: 0.0145 });
			this.group.add(net.lines.obj);
			return net;
		});
		for (let i = 0; i < AROUND; i++)
			for (let j = 0; j < ACROSS; j++) {
				const p = new THREE.Vector3();
				f(i / AROUND, j / ACROSS, p);
				const b = glowPoint(p, { color: 'gold', size: 0.04, halo: 6, xray: 0 });
				((b.children[0] as THREE.Mesh).material as THREE.Material).transparent = true; // over the lines that meet in it
				((b.children[1] as THREE.Sprite).material as THREE.SpriteMaterial).opacity = 0.4;
				this.beads.push({ b, n: offRing(R)(p, new THREE.Vector3()).normalize() });
				this.group.add(b);
			}
		this.pose();
	}
	/** Just before it is drawn: the reader looks from `eye` (in the world), `scale` pixels to a unit of length. */
	look(eye: THREE.Vector3, scale: number) {
		for (const n of this.nets) n.lines.fit(scale);
		this.group.updateWorldMatrix(true, false);
		const at = this.group.worldToLocal(this.eye.copy(eye));
		// a point on the far side goes out before the rim could cut it
		this.beads.forEach(({ b, n }, k) => {
			const front = clamp((n.dot(this.v.copy(at).sub(b.position).normalize()) - 0.03) / 0.17);
			setGlowFade(b, this.whole * front * seg(this.clock[0], 1.35 + 0.012 * k, 1.75 + 0.012 * k));
		});
	}
	finish(halved: boolean) {
		this.clock = [this.end[0], halved ? this.end[1] : 0];
		this.strength = halved ? 1 : 0;
		this.pose();
	}
	fade(x: number) {
		this.whole = x;
		this.pose();
	}
	/** Let dt seconds pass; false when nothing changed. */
	play(dt: number, halved: boolean): boolean {
		const { clock, end } = this;
		const was = [clock[0], clock[1], this.strength].join();
		clock[0] = Math.min(end[0], clock[0] + dt);
		// the diagonals are drawn once the circles are there, and fade when they are taken away
		if (halved && clock[0] >= 1.9) [clock[1], this.strength] = [Math.min(end[1], clock[1] + dt), Math.min(1, this.strength + dt / 0.3)];
		if (!halved) this.strength = Math.max(0, this.strength - dt / 0.35);
		if (this.strength === 0 && !halved) clock[1] = 0;
		if ([clock[0], clock[1], this.strength].join() === was) return false;
		this.pose();
		return true;
	}
	private pose() {
		this.nets.forEach((n, k) => n.at(this.clock[k]));
		setGlassFade(this.glass, this.whole);
		this.nets[0].lines.opacity = this.whole;
		this.nets[1].lines.opacity = this.strength * this.whole;
	}
}
