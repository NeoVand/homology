// A solid with flat faces in clear glass, as the first film counts it: its corners, edges and faces come in one
// by one. What lies behind is drawn first and faintly, then the glass in front, then the edges and corners in
// front, so that nothing is ever sliced by a face it belongs to. A solid with tunnels can stand before itself: there
// it is worked out how much of every corner and edge is hidden, and this fades it, softly and without any depth.
import * as THREE from 'three';
import { color, glassMesh, glowBlending, glowPoint, setGlassFade, setGlowFade, washColor, type PaletteName } from '$lib/three/materials';
import { Lines } from '$lib/three/lines';
import { clamp, ease } from '$lib/three/motion';
import { pickCylinder } from '../simplicial-complexes/kit3d';
import type { Kind } from './counting';
import type { V3 } from './polyhedra';

/**
 * Which corner, edge and face is counted first, second, … (from the top down), and how they hang together. A solid
 * with tunnels has to come with all its faces turned the same way round (`turned`).
 */
export function countingOrder(pos: V3[], faces: number[][], turned = false) {
	const P = pos.map((p) => new THREE.Vector3(...p));
	const centre = P.reduce((a, p) => a.addScaledVector(p, 1 / P.length), new THREE.Vector3());
	const normal = (f: number[]) => {
		// (Newell's formula: right for faces with corners in the middle of a side, too)
		const n = new THREE.Vector3();
		f.forEach((a, i) => n.add(new THREE.Vector3().crossVectors(P[a], P[f[(i + 1) % f.length]])));
		return n.normalize();
	};
	// (six times the volume that the faces enclose: negative if they all look inwards)
	const volume = faces.reduce((v, f) => v + f.slice(2).reduce((w, _, i) => w + P[f[0]].dot(new THREE.Vector3().crossVectors(P[f[i + 1]], P[f[i + 2]])), 0), 0);
	const out = faces.map((f) => ((turned ? volume >= 0 : normal(f).dot(P[f[0]].clone().sub(centre)) >= 0) ? f : [...f].reverse()));
	const edges: [number, number][] = [];
	/** the faces on either side of each edge, and round each corner */
	const beside: number[][] = [];
	const round: number[][] = P.map(() => []);
	const seen = new Map<string, number>();
	out.forEach((f, q) =>
		f.forEach((a, i) => {
			round[a].push(q);
			const b = f[(i + 1) % f.length];
			const k = a < b ? `${a},${b}` : `${b},${a}`;
			if (!seen.has(k)) {
				seen.set(k, edges.length);
				edges.push([a, b]);
				beside.push([]);
			}
			beside[seen.get(k)!].push(q);
		})
	);
	const up = (i: number) => P[i].y * 10 - P[i].x;
	const mean = (list: number[]) => list.reduce((s, i) => s + up(i), 0) / list.length;
	const sorted = (n: number, height: (i: number) => number) => Array.from({ length: n }, (_, i) => i).sort((a, b) => height(b) - height(a));
	return {
		P,
		faces: out,
		normals: out.map(normal),
		edges,
		beside,
		round,
		order: { V: sorted(P.length, up), E: sorted(edges.length, (i) => mean(edges[i])), F: sorted(out.length, (i) => mean(out[i])) } as Record<Kind, number[]>
	};
}

export class GlassSolid {
	group = new THREE.Group();
	readonly s: ReturnType<typeof countingOrder>;
	private lines: Record<'backPlain' | 'plain' | 'back' | 'glow' | 'front', Lines>;
	private beads: [THREE.Group, THREE.Group][];
	private panes: THREE.Group[];
	private look: number[] = [];
	private eye = new THREE.Vector3();
	private v = new THREE.Vector3();

	/** what a pointer can touch: userData.index says which edge or face it is */
	edgePicks: THREE.Mesh[] = [];
	facePicks: THREE.Mesh[] = [];
	private mark?: { line: Lines; pane: THREE.Mesh; shown: { kind: 'E' | 'F'; i: number } | null };
	/** into how many pieces an edge is cut, and for each side of each face the direction into the face */
	private M: number;
	private into: THREE.Vector3[][] = [];
	private holes: { at: THREE.Vector3; faces: number[] }[] = [];
	/** its place among other things: everything of it is drawn after what has the order `low` and before `high` */
	private place = (order: number) => order;
	private standing: [THREE.Object3D, number][] = [];

	/**
	 * `bare`: an edge that has not come in yet is not there at all (otherwise it is a thin plain line).
	 * `tunnel`: for a solid with tunnels, the number of the tunnel that the i-th face is a wall of, or -1; `pieces`: into
	 * how many pieces its edges are cut, so that they can be hidden in part. `fine`: how much finer than usual its lines are.
	 * `without`: a face that is not drawn, because something else stands there (its edges and corners are).
	 */
	constructor(
		pos: V3[],
		faces: number[][],
		private o: { bead?: number; bare?: boolean; pick?: boolean; tunnel?: (i: number) => number; pieces?: number; fine?: number; without?: number } = {}
	) {
		const s = (this.s = countingOrder(pos, faces, !!o.tunnel));
		const M = (this.M = o.tunnel ? (o.pieces ?? 14) : 1);
		const n = s.edges.length * M;
		const fading = !!o.tunnel;
		if (o.tunnel) {
			this.into = s.faces.map((f, q) => f.map((a, i) => new THREE.Vector3().crossVectors(s.normals[q], s.P[f[(i + 1) % f.length]].clone().sub(s.P[a])).normalize()));
			s.faces.forEach((f, q) => {
				const h = o.tunnel!(q);
				if (h < 0) return;
				(this.holes[h] ??= { at: new THREE.Vector3(), faces: [] }).faces.push(q);
			});
			for (const h of this.holes) for (const q of h.faces) for (const i of s.faces[q]) h.at.addScaledVector(s.P[i], 1 / (h.faces.length * s.faces[q].length));
		}
		const free = (x: Lines) => {
			x.mat.depthTest = false; // the order of drawing says what lies in front
			this.group.add(x.obj);
			return x;
		};
		this.lines = {
			backPlain: free(new Lines(n, { color: 'ivory', width: 0.006, order: 1.5 })),
			plain: free(new Lines(n, { color: 'ivory', width: 0.0076, order: 3.9, facing: true, fading })),
			back: free(new Lines(n, { color: 'teal', width: 0.013, order: 1.6 })),
			glow: free(new Lines(n, { color: 'teal', width: 0.15, order: 3.95, facing: true, soft: true, fading })),
			front: free(new Lines(n, { color: 'teal', width: 0.021, order: 4, facing: true, fading }))
		};
		const bead = (i: number, front: boolean) => {
			const g = glowPoint(s.P[i], { color: 'gold', size: o.bead ?? 0.068, halo: 6, xray: 0 });
			g.children.forEach((c, k) => {
				const m = (c as THREE.Mesh).material as THREE.Material;
				m.transparent = true;
				m.depthTest = false;
				c.renderOrder = front ? 5.1 - 0.05 * k : 1.7;
			});
			const halo = (g.children[1] as THREE.Sprite).material;
			halo.opacity = 0.4;
			if (!front) g.remove(g.children[1]);
			this.group.add(g);
			return g;
		};
		const behind = s.P.map((_, i) => bead(i, false));
		this.beads = s.P.map((_, i) => [behind[i], bead(i, true)]);
		this.panes = s.faces.map((f, q) => {
			const g = new THREE.BufferGeometry();
			// a fan round the middle, which is right for corners in the middle of a side, too
			const at = [f.reduce((a, i) => a.addScaledVector(s.P[i], 1 / f.length), new THREE.Vector3()), ...f.map((i) => s.P[i])];
			g.setAttribute('position', new THREE.Float32BufferAttribute(at.flatMap((p) => [p.x, p.y, p.z]), 3));
			g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(2 * at.length), 2));
			g.setIndex(f.flatMap((_, i) => [0, i + 1, ((i + 1) % f.length) + 1]));
			g.computeVertexNormals();
			const wall = !!o.tunnel && o.tunnel(q) >= 0;
			const paint = wall ? ({ tint: 'rose', tintMix: 0.8, inner: { tint: 'rose', tintMix: 0.8, brightness: 0.9 } } as const) : ({ tint: 'violet', tintMix: 0.25 } as const);
			const m = glassMesh(g, { grid: [0, 0], gridStrength: 0, film: 1, ...paint, opacity: 0.6, layers: 'all', sheen: [0.2, 0.26], rim: 0.12 });
			((m.children[1] as THREE.Mesh).material as THREE.Material).depthTest = false;
			this.group.add(m);
			return m;
		});
		if (!o.pick) return;
		this.panes.forEach((g, i) => {
			const m = g.children[1] as THREE.Mesh;
			m.userData.index = i;
			this.facePicks.push(m);
		});
		s.edges.forEach(([a, b], i) => {
			const m = pickCylinder(s.P[a], s.P[b], 0.075);
			m.userData.index = i;
			this.group.add(m);
			this.edgePicks.push(m);
		});
		const pane = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.35, depthTest: false, depthWrite: false, blending: glowBlending() }));
		pane.renderOrder = 3.5;
		this.group.add(pane);
		const line = free(new Lines(1, { color: 'gold', width: 0.034, order: 4.5 }));
		this.mark = { line, pane, shown: null };
		this.show(null);
	}

	/** Mark the edge or the face the pointer is on. */
	show(what: { kind: 'E' | 'F'; i: number; color: PaletteName } | null) {
		if (!this.mark) return;
		const { line, pane } = this.mark;
		this.mark.shown = what;
		line.opacity = what?.kind === 'E' ? 1 : 0;
		pane.visible = what?.kind === 'F';
		if (what?.kind === 'E') {
			const [a, b] = this.s.edges[what.i];
			line.set(0, this.s.P[a], this.s.P[b]);
			line.mat.color.copy(color(what.color));
		} else if (what) {
			pane.geometry = (this.panes[what.i].children[1] as THREE.Mesh).geometry;
			(pane.material as THREE.MeshBasicMaterial).color.copy(washColor(what.color));
		}
	}

	/** How much of the point p can be seen from `at`, from 0 to 1: a face hides it from a little before its rim on. */
	private seen(p: THREE.Vector3, at: THREE.Vector3): number {
		const { s, look, into, w, h } = this;
		const soft = 0.05;
		let hidden = 0;
		w.copy(p).sub(at);
		const far = w.length();
		for (let q = 0; q < s.faces.length && hidden < 1; q++) {
			if (look[q] <= 0) continue;
			const f = s.faces[q];
			const n = s.normals[q];
			const x = n.dot(h.copy(s.P[f[0]]).sub(at)) / n.dot(w);
			// how far the face stands before the point
			const before = (1 - x) * far;
			if (!(x > 0) || before < 0.02) continue;
			h.copy(at).addScaledVector(w, x);
			let rim = Infinity;
			for (let i = 0; i < f.length; i++) {
				const [a, m] = [s.P[f[i]], into[q][i]];
				rim = Math.min(rim, m.x * (h.x - a.x) + m.y * (h.y - a.y) + m.z * (h.z - a.z));
			}
			// (straight ramps, so that two faces side by side hide as much along their seam as one face does)
			hidden += clamp(0.5 + rim / (2 * soft)) * clamp((before - 0.02) / 0.08) * clamp(look[q] / 0.06);
		}
		return 1 - clamp(hidden);
	}
	private w = new THREE.Vector3();
	private h = new THREE.Vector3();
	private m2 = new THREE.Vector3();

	/** Draw it before or behind other things: in the orders from `low` to `high` (by itself it takes those from 1 to 5.1). */
	stand(low: number, high: number) {
		this.place = (x) => low + ((x - 1) * (high - low)) / 4.1;
		// (not the groups: three.js would sort by theirs before all others)
		if (!this.standing.length) this.group.traverse((o) => !(o as THREE.Group).isGroup && this.standing.push([o, o.renderOrder]));
		for (const [o, order] of this.standing) o.renderOrder = this.place(order);
	}
	/** How far the i-th face looks at the reader: 1 straight on, 0 edge-on, less than 0 away. (As it was drawn last.) */
	facing(i: number) {
		return this.look[i];
	}

	get counts() {
		return { V: this.s.P.length, E: this.s.edges.length, F: this.s.faces.length };
	}

	/**
	 * Draw it as the reader sees it from `eye` (in the world), `scale` pixels to a unit of length. lit.V[k] says
	 * how far the k-th corner to be counted has come in, from 0 to 1, and so on; `whole` fades everything.
	 */
	draw(lit: Record<Kind, ArrayLike<number>>, eye: THREE.Vector3, scale: number, whole = 1) {
		const { group, s, lines, look, v, M, m2 } = this;
		group.visible = whole > 0.003;
		if (!group.visible) return;
		group.updateWorldMatrix(true, true);
		const at = group.worldToLocal(this.eye.copy(eye));
		// how much each face looks at the reader; an edge or a corner is in front if one of its faces is
		s.faces.forEach((f, q) => (look[q] = s.normals[q].dot(v.copy(at).sub(s.P[f[0]]).normalize())));
		for (const [k, strength] of [['backPlain', 0.4], ['plain', 0.85], ['back', 0.42], ['glow', 0.42], ['front', 1]] as const) {
			lines[k].fit(scale * (this.o.fine ?? 1));
			lines[k].opacity = strength * whole;
		}
		this.mark?.line.fit(scale);
		s.order.E.forEach((i, k) => {
			const g = ease(lit.E[k]);
			const [a, b] = [s.P[s.edges[i][0]], s.P[s.edges[i][1]]];
			const side = s.normals[s.beside[i].reduce((x, y) => (look[x] > look[y] ? x : y))];
			let clear = M > 1 ? this.seen(a, at) : 1;
			for (let j = 0; j < M; j++) {
				const q = i * M + j;
				const [x, y] = [j / M, (j + 1) / M];
				const [p, m] = [v.copy(a).lerp(b, x), m2.copy(a).lerp(b, y)];
				if (M > 1) {
					const next = this.seen(m, at);
					for (const L of [lines.glow, lines.front, lines.plain]) L.strength(q, clear, next);
					clear = next;
				}
				// it is drawn as far as g, and from there on it is a thin plain line
				const on = clamp((g - x) * M);
				const cut = this.h.copy(p).lerp(m, on);
				for (const L of [lines.back, lines.glow, lines.front]) on > 0 ? L.set(q, p, cut) : L.hide(q);
				for (const L of [lines.backPlain, lines.plain]) on < 1 && !this.o.bare ? L.set(q, cut, m) : L.hide(q);
				for (const L of [lines.glow, lines.front, lines.plain]) L.face(q, side, side);
			}
		});
		s.order.V.forEach((i, k) => {
			const g = ease(lit.V[k]);
			const front = clamp((Math.max(...s.round[i].map((q) => look[q])) - 0.03) / 0.17) * (M > 1 ? this.seen(s.P[i], at) : 1);
			for (const b of this.beads[i]) b.scale.setScalar(0.4 + 0.6 * g);
			setGlowFade(this.beads[i][0], 0.5 * g * whole);
			setGlowFade(this.beads[i][1], g * whole * front);
		});
		s.order.F.forEach((i, k) => {
			setGlassFade(this.panes[i], i === this.o.without ? 0 : ease(lit.F[k]) * whole);
			this.panes[i].children[1].renderOrder = this.place(look[i] > 0 ? 3 : 1);
		});
		// the walls of the tunnels stand between the far side and the near side, the farthest tunnel first
		this.holes
			.map((h) => ({ h, far: h.at.distanceTo(at) }))
			.sort((a, b) => b.far - a.far)
			.forEach(({ h }, k) => {
				for (const q of h.faces) this.panes[q].children[1].renderOrder = this.place(1.75 + 0.1 * k + (look[q] > 0 ? 0 : 0.05));
			});
	}
}
