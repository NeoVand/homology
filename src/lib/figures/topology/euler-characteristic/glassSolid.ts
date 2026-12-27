// A solid with flat faces in clear glass, as the first film counts it: its corners, edges and faces come in one
// by one. What lies behind is drawn first and faintly, then the glass in front, then the edges and corners in
// front, so that nothing is ever sliced by a face it belongs to. (For solids without dents.)
import * as THREE from 'three';
import { color, glassMesh, glowBlending, glowPoint, setGlassFade, setGlowFade, washColor, type PaletteName } from '$lib/three/materials';
import { Lines } from '$lib/three/lines';
import { clamp, ease } from '$lib/three/motion';
import { pickCylinder } from '../simplicial-complexes/kit3d';
import type { Kind } from './counting';
import type { V3 } from './polyhedra';

/** Which corner, edge and face is counted first, second, … (from the top down), and how they hang together. */
export function countingOrder(pos: V3[], faces: number[][]) {
	const P = pos.map((p) => new THREE.Vector3(...p));
	const centre = P.reduce((a, p) => a.addScaledVector(p, 1 / P.length), new THREE.Vector3());
	const normal = (f: number[]) => {
		// (Newell's formula: right for faces with corners in the middle of a side, too)
		const n = new THREE.Vector3();
		f.forEach((a, i) => n.add(new THREE.Vector3().crossVectors(P[a], P[f[(i + 1) % f.length]])));
		return n.normalize();
	};
	const out = faces.map((f) => (normal(f).dot(P[f[0]].clone().sub(centre)) >= 0 ? f : [...f].reverse()));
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

	/** `bare`: an edge that has not come in yet is not there at all (otherwise it is a thin plain line). */
	constructor(
		pos: V3[],
		faces: number[][],
		private o: { bead?: number; bare?: boolean; pick?: boolean } = {}
	) {
		const s = (this.s = countingOrder(pos, faces));
		const n = s.edges.length;
		const free = (x: Lines) => {
			x.mat.depthTest = false; // the order of drawing says what lies in front
			this.group.add(x.obj);
			return x;
		};
		this.lines = {
			backPlain: free(new Lines(n, { color: 'ivory', width: 0.006, order: 1.5 })),
			plain: free(new Lines(n, { color: 'ivory', width: 0.0076, order: 3.9, facing: true })),
			back: free(new Lines(n, { color: 'teal', width: 0.013, order: 1.6 })),
			glow: free(new Lines(n, { color: 'teal', width: 0.15, order: 3.95, facing: true, soft: true })),
			front: free(new Lines(n, { color: 'teal', width: 0.021, order: 4, facing: true }))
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
		this.panes = s.faces.map((f) => {
			const g = new THREE.BufferGeometry();
			// a fan round the middle, which is right for corners in the middle of a side, too
			const at = [f.reduce((a, i) => a.addScaledVector(s.P[i], 1 / f.length), new THREE.Vector3()), ...f.map((i) => s.P[i])];
			g.setAttribute('position', new THREE.Float32BufferAttribute(at.flatMap((p) => [p.x, p.y, p.z]), 3));
			g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(2 * at.length), 2));
			g.setIndex(f.flatMap((_, i) => [0, i + 1, ((i + 1) % f.length) + 1]));
			g.computeVertexNormals();
			const m = glassMesh(g, { grid: [0, 0], gridStrength: 0, film: 1, tint: 'violet', tintMix: 0.25, opacity: 0.6, layers: 'all', sheen: [0.2, 0.26], rim: 0.12 });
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

	get counts() {
		return { V: this.s.P.length, E: this.s.edges.length, F: this.s.faces.length };
	}

	/**
	 * Draw it as the reader sees it from `eye` (in the world), `scale` pixels to a unit of length. lit.V[k] says
	 * how far the k-th corner to be counted has come in, from 0 to 1, and so on; `whole` fades everything.
	 */
	draw(lit: Record<Kind, ArrayLike<number>>, eye: THREE.Vector3, scale: number, whole = 1) {
		const { group, s, lines, look, v } = this;
		group.visible = whole > 0.003;
		if (!group.visible) return;
		group.updateWorldMatrix(true, true);
		const at = group.worldToLocal(this.eye.copy(eye));
		// how much each face looks at the reader; an edge or a corner is in front if one of its faces is
		s.faces.forEach((f, q) => (look[q] = s.normals[q].dot(v.copy(at).sub(s.P[f[0]]).normalize())));
		for (const [k, strength] of [['backPlain', 0.4], ['plain', 0.85], ['back', 0.42], ['glow', 0.42], ['front', 1]] as const) {
			lines[k].fit(scale);
			lines[k].opacity = strength * whole;
		}
		this.mark?.line.fit(scale);
		s.order.E.forEach((i, k) => {
			const g = ease(lit.E[k]);
			const [a, b] = [s.P[s.edges[i][0]], s.P[s.edges[i][1]]];
			const m = v.copy(a).lerp(b, g);
			const side = s.normals[s.beside[i].reduce((x, y) => (look[x] > look[y] ? x : y))];
			for (const L of [lines.back, lines.glow, lines.front]) g > 0 ? L.set(i, a, m) : L.hide(i);
			for (const L of [lines.backPlain, lines.plain]) g < 1 && !this.o.bare ? L.set(i, m, b) : L.hide(i);
			for (const L of [lines.glow, lines.front, lines.plain]) L.face(i, side, side);
		});
		s.order.V.forEach((i, k) => {
			const g = ease(lit.V[k]);
			const front = clamp((Math.max(...s.round[i].map((q) => look[q])) - 0.03) / 0.17);
			for (const b of this.beads[i]) b.scale.setScalar(0.4 + 0.6 * g);
			setGlowFade(this.beads[i][0], 0.5 * g * whole);
			setGlowFade(this.beads[i][1], g * whole * front);
		});
		s.order.F.forEach((i, k) => {
			setGlassFade(this.panes[i], ease(lit.F[k]) * whole);
			this.panes[i].children[1].renderOrder = look[i] > 0 ? 3 : 1;
		});
	}
}
