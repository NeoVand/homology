// The pictures of figures 2.6.2 and 2.6.9 in space: a solid with one corner marked, and the faces of that
// corner as separate pieces, hinged along their common edges (the geometry is in corner.ts).
import * as THREE from 'three';
import { color, faceMaterial, glowTube, iridescent, type PaletteName } from '$lib/three/materials';
import { curveOf } from '$lib/three/surfaces';
import { edgeTube, polygonGeometry, polygonsGeometry, vertexBead } from '../simplicial-complexes/kit3d';
import { edgesOf, type Polyhedron, type V3 } from './polyhedra';
import { arc, unfold, type Corner } from './corner';

/** the faces at the corner carry the same colours on the solid and laid flat */
const colors: (PaletteName | number)[] = ['blue', 'violet', 'teal', 'green', 0x96bee1];
const IVORY = 0xe6dcc4;
const vec = (p: V3) => new THREE.Vector3(...p);

/** a pane of stained glass */
export const pane = (g: THREE.BufferGeometry, tint: PaletteName | number, opacity: number, tintMix = 0.8) => {
	const m = new THREE.Mesh(g, iridescent({ opacity, grid: [0, 0], film: 0.4, rim: 0.25, tint, tintMix, depthWrite: false }));
	m.renderOrder = 1;
	return m;
};

/** The solid, with the faces at the corner v coloured, the corner itself lit up, and the edge to `cut` in gold. */
export function buildSolid(P: Polyhedron, v: number, cut: number, c: Corner): THREE.Group {
	const g = new THREE.Group();
	const at = P.verts.map(vec);
	// what lies behind the solid's own faces is drawn faintly, as in a line drawing
	const skin = new THREE.Mesh(
		polygonsGeometry(P.faces.map((f) => f.map((i) => at[i]))),
		new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })
	);
	skin.renderOrder = -1;
	skin.name = 'skin';
	g.add(skin);
	P.faces.forEach((f, i) => {
		const k = c.ids.indexOf(i);
		g.add(k < 0 ? pane(polygonGeometry(f.map((j) => at[j])), 0x3c4a78, 0.34, 0.92) : pane(polygonGeometry(f.map((j) => at[j])), colors[k % colors.length], 0.62));
	});
	for (const [a, b] of edgesOf(P)) {
		const gold = (a === v && b === cut) || (a === cut && b === v);
		g.add(edgeTube(at[a], at[b], gold ? { color: 'goldBright', radius: 0.016, intensity: 1 } : { color: IVORY, radius: 0.011, intensity: 0.85 }));
	}
	const small = P.verts.length > 20 ? 0.018 : 0.03;
	at.forEach((p, i) => g.add(vertexBead(p, i === v ? 'gold' : IVORY, i === v ? 0.044 : small)));
	return g;
}

export interface Fan {
	group: THREE.Group;
	/** the length of the edge that is cut, when the largest face reaches out to 1 */
	edge: number;
	/** where the names of the angles go: a point and the way its face looks, for each face (written by `open`) */
	names: { at: THREE.Vector3; out: THREE.Vector3 }[];
	/** where the size of the gap goes (written by `open`) */
	gapName: THREE.Vector3;
	/** the box that the flat faces take up, with some room for the size of the gap */
	box: THREE.Box2;
	/** open the hinges by s, from 0 (as on the solid) to 1 (flat); `px` is the number of pixels to one unit of length */
	open(s: number, px: number): void;
}

/** The faces at the corner as hinged pieces, with the corner at the origin, scaled so that the largest reaches out to 1. */
export function buildFan(c: Corner): Fan {
	const group = new THREE.Group();
	const size = Math.max(...c.outlines.flat().map((p) => Math.hypot(...p)));
	const edge = Math.hypot(...c.outlines[0][1]) / size;
	const over = c.defect < 0;
	const n = c.angles.length;
	const r = Math.min(0.24, edge * 0.42);
	const FILL = 0.32;
	const glass: THREE.MeshBasicMaterial[] = [];
	const rims: THREE.Object3D[] = [];

	// every face in its own plane, with its outline and the arc of its angle
	const pieces = c.outlines.map((o, i) => {
		const g = new THREE.Group();
		g.matrixAutoUpdate = false;
		const p = o.map(([x, y]) => new THREE.Vector3(x / size, y / size, 0));
		const tint = colors[i % colors.length];
		const paper = faceMaterial(tint, FILL);
		const face = new THREE.Mesh(polygonGeometry(p), paper);
		face.renderOrder = 2;
		glass.push(paper);
		g.add(face);
		const line = (a: number, b: number, gold: boolean) => {
			const e = edgeTube(p[a], p[b], gold ? { color: 'goldBright', radius: 0.0125, intensity: 1 } : { color: tint, radius: 0.0085, intensity: 0.95 });
			rims.push(e);
			g.add(e);
		};
		line(0, 1, i === 0);
		for (let k = 1; k + 1 < p.length; k++) line(k, k + 1, false);
		if (i === n - 1) line(p.length - 1, 0, true);
		g.add(
			glowTube(
				curveOf((t, q) => q.set(r * Math.cos(t * c.angles[i]), r * Math.sin(t * c.angles[i]), 0)),
				{ color: 'ivory', radius: 0.0055, segments: 24, radialSegments: 6, halo: false, intensity: 0.85, xray: 0 }
			)
		);
		group.add(g);
		return g;
	});
	const bead = vertexBead(new THREE.Vector3(), 'gold', 0.046);
	group.add(bead);

	// the gap (or the overlap) between the two sides of the cut: a sector, with a dashed rim
	const g = edge * 0.72;
	const STEPS = 28;
	const dashes = Math.max(2, Math.min(40, Math.round((Math.abs(c.defect) * g) / 0.085)));
	const HALF = 0.0085;
	const wedge = new THREE.BufferGeometry();
	wedge.setAttribute('position', new THREE.BufferAttribute(new Float32Array(STEPS * 9), 3));
	const rim = new THREE.BufferGeometry();
	rim.setAttribute('position', new THREE.BufferAttribute(new Float32Array(dashes * 18), 3));
	const tone = over ? 'rose' : 'goldBright';
	const fill = new THREE.Mesh(wedge, faceMaterial(tone, 0.2));
	const dash = new THREE.Mesh(rim, new THREE.MeshBasicMaterial({ color: color(tone), transparent: true, side: THREE.DoubleSide, depthWrite: false }));
	fill.renderOrder = 4;
	dash.renderOrder = 6;
	fill.frustumCulled = dash.frustumCulled = false;
	group.add(fill, dash);

	const box = new THREE.Box2();
	const flat = unfold(c, 1);
	for (const f of flat.faces) for (const [x, y] of f) box.expandByPoint(new THREE.Vector2(x / size, y / size));
	if (!over) box.expandByPoint(new THREE.Vector2(0, -(Math.abs(c.defect) > 2 ? g : Math.abs(c.defect) > 0.8 ? g + 0.24 : edge + 0.2)));

	const names = c.angles.map(() => ({ at: new THREE.Vector3(), out: new THREE.Vector3() }));
	const gapName = new THREE.Vector3();
	const m = new THREE.Matrix4();

	return {
		group,
		edge,
		names,
		gapName,
		box,
		open(s, px) {
			const u = unfold(c, s);
			const first = u.rays[0];
			const last = u.rays[n];
			// just lifted off, the pieces are still on the faces they came from: they fade in over them
			for (const x of glass) x.opacity = FILL * Math.min(1, s / 0.08);
			for (const x of rims) x.visible = s > 0.004;
			pieces.forEach((p, i) => {
				const [x, y, z] = u.planes[i].map(vec);
				p.matrix.copy(m.makeBasis(x, y, z));
				p.matrixWorldNeedsUpdate = true;
				// where the last face lies over the first, the two names keep to the part that is not covered
				const free = over ? Math.max(0.5, (1 - c.defect / c.angles[i]) / 2) : 0.5;
				const k = i === 0 ? free : i === n - 1 ? 1 - free : 0.5;
				names[i].at.copy(vec(arc(u.rays[i], u.rays[i + 1], k)).multiplyScalar(r + ((c.angles[i] < 1.1 ? 30 : 23) + 2) / px));
				names[i].out.copy(z);
			});
			bead.scale.setScalar(6.5 / (0.046 * px));
			/** the way out from the corner to the point t (0 to 1) of the arc across the gap */
			const across = (t: number): V3 => (t < 0.5 ? arc(last, u.gap, 2 * t) : arc(u.gap, first, 2 * t - 1));
			const w = wedge.attributes.position as THREE.BufferAttribute;
			for (let k = 0; k < STEPS; k++) {
				const a = across(k / STEPS);
				const b = across((k + 1) / STEPS);
				w.setXYZ(3 * k, 0, 0, 0);
				w.setXYZ(3 * k + 1, g * a[0], g * a[1], g * a[2]);
				w.setXYZ(3 * k + 2, g * b[0], g * b[1], g * b[2]);
			}
			w.needsUpdate = true;
			const d = rim.attributes.position as THREE.BufferAttribute;
			for (let k = 0; k < dashes; k++) {
				const a = across((k + 0.24) / dashes);
				const b = across((k + 0.76) / dashes);
				const quad: [V3, number][] = [
					[a, g - HALF],
					[a, g + HALF],
					[b, g + HALF],
					[a, g - HALF],
					[b, g + HALF],
					[b, g - HALF]
				];
				quad.forEach(([p, q], j) => d.setXYZ(6 * k + j, q * p[0], q * p[1], q * p[2]));
			}
			d.needsUpdate = true;
			const show = Math.min(1, s * 1.6);
			(fill.material as THREE.MeshBasicMaterial).opacity = (over ? 0.34 : 0.2) * show;
			(dash.material as THREE.MeshBasicMaterial).opacity = show;
			fill.visible = dash.visible = s > 0.004;
			// a wide gap has room for its size, a narrow one has it beyond the ends of the cut
			const far = Math.abs(c.defect) > 2 ? g * 0.62 : Math.abs(c.defect) > 0.8 ? g + 20 / px : edge * Math.cos(c.defect / 2) + 17 / px;
			gapName.copy(vec(u.gap)).multiplyScalar(far);
		}
	};
}
