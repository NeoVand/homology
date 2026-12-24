// The picture of figure 2.6.3 in space: the cube of Cauchy's proof, which opens out into a flat network, its
// triangles, and the traces of what has just been taken away. The figure says what is to be seen; the scene
// fades it in and out and moves the corners (cube.ts).
import * as THREE from 'three';
import type { SceneContext } from '$lib/components/three/Scene3D.svelte';
import { color, faceMaterial, type PaletteName } from '$lib/three/materials';
import { presser } from '$lib/three/press';
import { ease, edgeTube, onCanvasClick, polygonGeometry, setOpacity, vertexBead } from '../simplicial-complexes/kit3d';
import { cubeEdges, cubeFaces, diagonals, removedFace, triangles } from './cauchy';
import { pane } from './corner3d';
import { cubeAt } from './cube';
import type { V3 } from './polyhedra';

/** What is to be seen. */
export interface Sight {
	/** the cube, or the network that it opens into */
	flat: boolean;
	/** the faces that are there: 0–4 in the order of cubeFaces, 5 the front one */
	faces: number[];
	tris: number[];
	/** keys "a,b" with a < b */
	edges: string[];
	verts: number[];
	/** what has just gone */
	ghost: { tri: number; edges: [number, number][]; corners: number[] } | null;
	/** the triangles that can be taken away, and the one that the reader points at */
	loose: number[];
	hot: number | null;
}

export interface CauchyScene {
	show(s: Sight): void;
	update(dt: number): boolean;
	dispose(): void;
}

const ek = (a: number, b: number) => (a < b ? `${a},${b}` : `${b},${a}`);
const FRONT = 5;
const Z = new THREE.Vector3(0, 0, 1);

/** Something that fades in and out. */
interface Fader {
	now: number;
	to: number;
	set(a: number): void;
}

export function cauchyScene(
	ctx: SceneContext,
	on: { front(): void; tri(i: number): void; hover(i: number | null): void },
	words: { front: string; outside: string }
): CauchyScene {
	const { scene, camera, canvas, controls, reducedMotion, invalidate, pick } = ctx;
	const press = presser(camera);
	const world = new THREE.Group();
	const net = new THREE.Group();
	scene.add(world);
	world.add(net);
	const at = cubeAt(0).map((p) => new THREE.Vector3(...p));
	const faders: Fader[] = [];
	const fader = (set: (a: number) => void, a = 0): Fader => {
		const f = { now: a, to: a, set };
		set(a);
		faders.push(f);
		return f;
	};
	const thing = (o: THREE.Object3D, a = 0) =>
		fader((x) => {
			o.visible = x > 0.002;
			setOpacity(o, x);
		}, a);

	// ── the faces of the cube, and the triangles they are cut into
	const movers: (() => void)[] = [];
	const facet = (ids: number[], tint: PaletteName | number, opacity: number) => {
		const g = polygonGeometry(ids.map((i) => at[i]));
		const pos = g.attributes.position as THREE.BufferAttribute;
		const m = pane(g, tint, opacity, 0.85);
		// the corners in the order in which polygonGeometry lists them
		const order: number[] = [];
		for (let k = 1; k + 1 < ids.length; k++) order.push(ids[0], ids[k], ids[k + 1]);
		movers.push(() => {
			order.forEach((v, k) => pos.setXYZ(k, at[v].x, at[v].y, at[v].z));
			pos.needsUpdate = true;
			g.computeVertexNormals();
			g.computeBoundingSphere();
		});
		net.add(m);
		return m;
	};
	const faces = [...cubeFaces, removedFace].map((f, i) => {
		const m = facet(f, i === FRONT ? 'rose' : 'violet', i === FRONT ? 0.5 : 0.4);
		return { m, f: thing(m, 1) };
	});
	const tris = triangles.map((tri) => {
		const m = facet(tri, 'violet', 0.34);
		return { m, f: thing(m), tone: 0, want: 0 };
	});
	const calm = color('violet').convertLinearToSRGB();
	const keen = color('rose').convertLinearToSRGB();
	// what lies behind a face is drawn faintly, as in a line drawing
	const skins = [...cubeFaces, removedFace].map((_, i) => {
		const skin = new THREE.Mesh(
			faces[i].m.geometry,
			new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })
		);
		skin.renderOrder = -1;
		net.add(skin);
		return skin;
	});

	// ── edges: tubes one unit long, stretched between their ends
	const edges = new Map<string, { g: THREE.Group; f: Fader }>();
	const d = new THREE.Vector3();
	for (const [list, radius] of [
		[cubeEdges, 0.0125],
		[diagonals, 0.0095]
	] as const)
		for (const [a, b] of list) {
			const g = edgeTube(new THREE.Vector3(), Z, { color: 'teal', radius, intensity: list === diagonals ? 0.75 : 0.88 });
			movers.push(() => {
				d.subVectors(at[b], at[a]);
				g.position.copy(at[a]);
				g.scale.z = d.length();
				g.quaternion.setFromUnitVectors(Z, d.normalize());
			});
			net.add(g);
			edges.set(ek(a, b), { g, f: thing(g, list === diagonals ? 0 : 1) });
		}
	const verts = at.map((p, i) => {
		const g = vertexBead(p, 'gold', 0.044);
		movers.push(() => g.position.copy(at[i]));
		net.add(g);
		return thing(g, 1);
	});

	// ── flat, the missing face has become everything outside the network
	const outside = new THREE.Group();
	outside.position.z = -0.012;
	net.add(outside);
	const plate = new THREE.Mesh(new THREE.BufferGeometry(), faceMaterial('rose', 0.055));
	const border = new THREE.Mesh(new THREE.BufferGeometry(), faceMaterial('rose', 0.45));
	plate.renderOrder = 0;
	border.renderOrder = 1;
	outside.add(plate, border);
	const around = thing(outside);
	const TOP = 1.36;
	const LOW = -1.2;
	let wide = 0;
	/** the plate is as wide as the figure has room for */
	function frame(half: number) {
		if (Math.abs(half - wide) < 1e-3) return;
		wide = half;
		const r = 0.14;
		const s = new THREE.Shape();
		s.moveTo(-half + r, LOW);
		s.lineTo(half - r, LOW);
		s.absarc(half - r, LOW + r, r, -Math.PI / 2, 0, false);
		s.lineTo(half, TOP - r);
		s.absarc(half - r, TOP - r, r, 0, Math.PI / 2, false);
		s.lineTo(-half + r, TOP);
		s.absarc(-half + r, TOP - r, r, Math.PI / 2, Math.PI, false);
		s.lineTo(-half, LOW + r);
		s.absarc(-half + r, LOW + r, r, Math.PI, 1.5 * Math.PI, false);
		plate.geometry.dispose();
		plate.geometry = new THREE.ShapeGeometry(s, 8);
		border.geometry.dispose();
		border.geometry = dashes(s.getSpacedPoints(400).map((p) => new THREE.Vector3(p.x, p.y, 0)), 0.03, 0.045, 0.0045);
	}

	// ── the traces of the triangle that has just gone
	const trace = new THREE.Group();
	net.add(trace);
	const traceFade = thing(trace);
	let traced: Sight['ghost'] = null;
	function drawTrace(g: NonNullable<Sight['ghost']>) {
		if (g === traced) return;
		traced = g;
		for (const o of trace.children) {
			(o as THREE.Mesh).geometry.dispose();
			((o as THREE.Mesh).material as THREE.Material).dispose();
		}
		trace.clear();
		const flat = cubeAt(1).map((p) => new THREE.Vector3(...p));
		const add = (geo: THREE.BufferGeometry, opacity: number, order: number) => {
			const m = new THREE.Mesh(geo, faceMaterial('rose', opacity));
			m.renderOrder = order;
			trace.add(m);
		};
		add(polygonGeometry(triangles[g.tri].map((v) => flat[v])), 0.1, 1);
		for (const [a, b] of g.edges) add(dashes([flat[a], flat[b]], 0.055, 0.04, 0.0085), 1, 6);
		for (const v of g.corners) {
			const ring = Array.from({ length: 49 }, (_, k) => new THREE.Vector3(0.075 * Math.cos((k * Math.PI) / 24), 0.075 * Math.sin((k * Math.PI) / 24), 0).add(flat[v]));
			add(dashes(ring, 0.032, 0.0269, 0.007), 1, 6);
		}
		traceFade.set(traceFade.now);
	}

	// ── words
	const say = (text: string) => `<span class="cauchy-word">${text}</span>`;
	const take = ctx.label([0, 0, 0], say(words.front), { className: 'rose', normal: new THREE.Vector3(0, 0, 1) });
	const name = ctx.label([0, 0, 0], say(words.outside), { className: 'rose' });

	// ── the figure's side
	let sight: Sight | null = null;
	let u = 0;
	function show(s: Sight) {
		const first = !sight;
		sight = s;
		faces.forEach((x, i) => (x.f.to = s.faces.includes(i) ? 1 : 0));
		tris.forEach((x, i) => {
			x.f.to = s.tris.includes(i) ? 1 : 0;
			x.want = s.hot === i ? 1 : 0;
			(x.m.material as THREE.ShaderMaterial).uniforms.uBrightness.value = s.loose.includes(i) ? 1.45 : 1;
		});
		for (const [k, e] of edges) e.f.to = s.edges.includes(k) ? 1 : 0;
		verts.forEach((f, i) => (f.to = s.verts.includes(i) ? 1 : 0));
		if (s.ghost) drawTrace(s.ghost);
		if (first || reducedMotion) {
			around.to = u = s.flat ? 1 : 0;
			traceFade.to = s.flat && s.ghost ? 1 : 0;
			for (const f of faders) f.set((f.now = f.to));
			move();
		}
		invalidate();
	}
	function move() {
		const e = ease(u);
		cubeAt(e).forEach((p: V3, i) => at[i].set(...p));
		// the front face is pulled off towards the reader
		for (const f of movers) f();
		faces[FRONT].m.position.z = 1.1 * u;
		// flat, nothing lies behind anything, and what has been taken away must not hide the plate
		skins.forEach((s, i) => (s.visible = i === FRONT ? u === 0 : u < 1));
	}
	move();

	let aspect = 0;
	const whole = new THREE.Quaternion();
	function update(dt: number): boolean {
		let changed = false;
		// the network fits both ways, on a phone too
		if (Math.abs(camera.aspect - aspect) > 1e-3) {
			aspect = camera.aspect;
			const half = Math.max(1.36, 1.3 / aspect);
			camera.fov = (360 / Math.PI) * Math.atan(half / camera.position.distanceTo(controls!.target));
			camera.updateProjectionMatrix();
			frame(Math.min(1.52, half * aspect - 0.05));
			changed = true;
		}
		if (sight) {
			const goal = sight.flat ? 1 : 0;
			if (u !== goal) {
				const step = Math.min(dt, 0.12) / 1.6;
				u = goal > u ? Math.min(1, u + step) : Math.max(0, u - step);
				move();
				changed = true;
			}
			// the outside is there when the network has nearly come to lie in it
			around.to = sight.flat && u > 0.74 ? 1 : 0;
			traceFade.to = sight.ghost && u === 1 ? 1 : 0;
			for (const f of faders) {
				if (f.now === f.to) continue;
				const step = Math.min(dt, 0.12) / 0.4;
				f.now = f.to > f.now ? Math.min(f.to, f.now + step) : Math.max(f.to, f.now - step);
				f.set(f.now);
				changed = true;
			}
			for (const x of tris) {
				if (x.tone === x.want) continue;
				x.tone += Math.sign(x.want - x.tone) * Math.min(Math.abs(x.want - x.tone), dt / 0.15);
				(x.m.material as THREE.ShaderMaterial).uniforms.uTint.value.copy(calm).lerp(keen, x.tone);
				changed = true;
			}
		}
		press.at(ease(u), whole, world.quaternion);
		// on a phone the buttons under the picture need some room
		net.position.y = -0.08 * u + (aspect < 1.1 ? 0.13 : 0);
		world.updateMatrixWorld(true);
		net.localToWorld(take.position.set(0, 0, at[0].z));
		take.normal!.copy(Z).applyQuaternion(world.quaternion);
		take.show(!!sight && !sight.flat && u === 0);
		net.localToWorld(name.position.set(0, TOP - 0.16, 0));
		name.show(u > 0.75);
		return changed;
	}

	// ── tapping: the front face of the cube, or a triangle of the network
	const under = (e: PointerEvent): { front?: boolean; tri?: number } => {
		if (!sight) return {};
		if (!sight.flat) {
			const hit = u === 0 ? pick(e, skins)[0] : undefined;
			return hit?.object === skins[FRONT] ? { front: true } : {};
		}
		const hit = pick(e, sight.loose.map((i) => tris[i].m))[0];
		return hit ? { tri: tris.findIndex((x) => x.m === hit.object) } : {};
	};
	const offClick = onCanvasClick(canvas, (e) => {
		const h = under(e);
		if (h.front) on.front();
		if (h.tri !== undefined) on.tri(h.tri);
	});
	const onMove = (e: PointerEvent) => {
		if (e.pointerType !== 'mouse' || e.buttons) return;
		const h = under(e);
		canvas.style.cursor = h.front || h.tri !== undefined ? 'pointer' : '';
		on.hover(h.tri ?? null);
	};
	const onLeave = () => on.hover(null);
	canvas.addEventListener('pointermove', onMove);
	canvas.addEventListener('pointerleave', onLeave);

	return {
		show,
		update,
		dispose() {
			offClick();
			canvas.removeEventListener('pointermove', onMove);
			canvas.removeEventListener('pointerleave', onLeave);
		}
	};
}

/** A dashed line in the plane of the network, as a ribbon: dashes and gaps of the given lengths, `half` the width to each side. */
function dashes(path: THREE.Vector3[], on: number, off: number, half: number): THREE.BufferGeometry {
	const line = new THREE.CurvePath<THREE.Vector3>();
	for (let i = 0; i + 1 < path.length; i++) if (path[i].distanceTo(path[i + 1]) > 1e-9) line.add(new THREE.LineCurve3(path[i], path[i + 1]));
	const L = line.getLength();
	const n = Math.max(1, Math.round((L + off) / (on + off)));
	// a whole number of dashes, so that the line begins and ends with one
	const f = (L + off) / (n * (on + off));
	const quads: THREE.Vector3[][] = [];
	const side = new THREE.Vector3();
	for (let k = 0; k < n; k++) {
		const a = line.getPoint(Math.min(1, (k * f * (on + off)) / L));
		const b = line.getPoint(Math.min(1, (k * f * (on + off) + f * on) / L));
		side.subVectors(b, a).cross(Z).normalize().multiplyScalar(half);
		quads.push([a.clone().add(side), b.clone().add(side), b.clone().sub(side), a.clone().sub(side)]);
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(quads.flatMap((q) => [q[0], q[1], q[2], q[0], q[2], q[3]]).flatMap((p) => [p.x, p.y, p.z]), 3));
	return g;
}
