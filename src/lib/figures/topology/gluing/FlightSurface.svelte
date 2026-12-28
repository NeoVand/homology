<script lang="ts">
	// The flight of FlatTorusGame seen on the glued surface itself: the same ship and the same trail, carried
	// over by the finished gluing map. The square's edges are only two lines painted on the surface, and the
	// ship crosses them without noticing.
	import { t } from '$lib/i18n';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { glowPoint, color } from '$lib/three/materials';
	import { presets, edgeSpecs, rp2Place, rp2Stages } from './morphs';
	import { doubleCurveOf } from './immersions';
	import { ParamSheet, layeredSheetMesh, CurveLines, type P3 } from './sheet';
	import type { FlightMode, Ship, TrailPoint } from './flight';

	let { mode, height }: { mode: FlightMode; height: number } = $props();

	let api: { surface(m: FlightMode): void; follow(s: Ship, trail: TrailPoint[], count: number): void } | null = null;

	/** count: how many points the trail has ever had, so that the same ones are drawn from frame to frame */
	export function follow(ship: Ship, trail: TrailPoint[], count: number) {
		api?.follow(ship, trail, count);
	}

	function setup(ctx: SceneContext) {
		const { THREE, scene, camera, invalidate } = ctx;
		const sheet = new ParamSheet(120, 120);
		const mesh = layeredSheetMesh(sheet.geometry, { opacity: 0.6, grid: [8, 8], gridStrength: 0.24 });
		ctx.beforeRender(() => mesh.arrange(camera));
		const holder = new THREE.Group();
		holder.add(mesh.group);
		scene.add(holder);
		const crossing = new CurveLines({ color: 'rose', radius: 0.016 });
		// trail and ship are drawn before the glass, so that a wall in front of them tints them
		const trailLine = new CurveLines({ color: 'gold', radius: 0.02, segments: 160, under: true });
		holder.add(crossing.group, trailLine.group);

		// the ship, flat on the surface: forward is x, its left wing (with the rose stripe) is y
		const shape = new THREE.BufferGeometry();
		const xy = [1, 0, -0.7, 0.62, -0.35, 0, 1, 0, -0.35, 0, -0.7, -0.62, 0.25, 0.14, -0.7, 0.62, -0.42, 0.18];
		shape.setAttribute('position', new THREE.Float32BufferAttribute(xy.flatMap((c, i) => (i % 2 ? [c, 0] : [c])), 3));
		shape.addGroup(0, 6, 0);
		shape.addGroup(6, 3, 1);
		const paint = (hue: number, k: number) =>
			new THREE.MeshBasicMaterial({ color: color(hue), side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 * k, polygonOffsetUnits: -240 * k });
		const craft = new THREE.Mesh(shape, [paint(0xfbf6e8, 1), paint(0xf0588f, 2)]);
		craft.matrixAutoUpdate = false;
		craft.frustumCulled = false;
		// the same ship once more, faintly, over everything: so that it is never lost behind a wall
		const ghostMat = (hue: number) =>
			new THREE.MeshBasicMaterial({ color: color(hue), side: THREE.DoubleSide, transparent: true, opacity: 0.42, depthTest: false, depthWrite: false });
		const ghost = new THREE.Mesh(shape, [ghostMat(0xfbf6e8), ghostMat(0xf0588f)]);
		ghost.matrixAutoUpdate = false;
		ghost.frustumCulled = false;
		ghost.renderOrder = 9;
		const glow = glowPoint([0, 0, 0], { color: 'gold', size: 0.012, halo: 60 });
		holder.add(craft, ghost, glow);

		let f = (u: number, v: number, o: P3) => presets.torus.f(u, v, 1, o);
		let scale = 1;
		const p: P3 = { x: 0, y: 0, z: 0 };
		const q: P3 = { x: 0, y: 0, z: 0 };
		const vec = () => new THREE.Vector3();
		const [fu, fv, fwd, left, up] = [vec(), vec(), vec(), vec(), vec()];
		const E = 1e-3;

		api = {
			surface(m) {
				const pr = presets[m];
				f = (u, v, o) => pr.f(u, v, 1, o);
				sheet.update(f);
				const e = edgeSpecs(pr);
				mesh.setEdges([e[0], e[1], e[2], e[3]]);
				const g = sheet.geometry.attributes.position.array;
				const c = sheet.center;
				let r = 0;
				for (let i = 0; i < g.length; i += 3) r = Math.max(r, Math.abs(g[i] - c.x), Math.abs(g[i + 1] - c.y), 0.8 * Math.abs(g[i + 2] - c.z));
				scale = 2 / r;
				holder.scale.setScalar(scale);
				holder.position.set(-c.x * scale, -c.y * scale, -c.z * scale);
				mesh.setUniform('uEdgeW', 0.02 / scale);
				if (m === 'klein') crossing.show(doubleCurveOf('bottle'), 1 / scale);
				else if (m === 'rp2') {
					const { rho, eB } = rp2Stages(1);
					crossing.show(
						doubleCurveOf('boy').map((d) => {
							const pts = d.pts.slice();
							for (let i = 0; i < pts.length; i += 3) {
								[q.x, q.y, q.z] = [pts[i], pts[i + 1], pts[i + 2]];
								rp2Place(q, rho, eB, q);
								[pts[i], pts[i + 1], pts[i + 2]] = [q.x, q.y, q.z];
							}
							return { pts, closed: d.closed };
						}),
						1 / scale
					);
				} else crossing.hide();
				trailLine.hide();
				invalidate();
			},
			follow(s, trail, count) {
				// the trail: every third point (always the same ones), and the ship
				const pts: number[] = [];
				const first = count - trail.length;
				for (let k = 0; k < trail.length; k++) {
					if ((first + k) % 3 && k < trail.length - 1) continue;
					f(trail[k].x, trail[k].y, p);
					pts.push(p.x, p.y, p.z);
				}
				if (pts.length >= 6) trailLine.show([{ pts, closed: false }], 1 / scale);
				else trailLine.hide();
				// the ship: its heading and its left, carried over to the surface by the derivative of the gluing map
				const du = s.x > 0.5 ? -E : E;
				const dv = s.y > 0.5 ? -E : E;
				f(s.x, s.y, p);
				f(s.x + du, s.y, q);
				fu.set(q.x - p.x, q.y - p.y, q.z - p.z).divideScalar(du);
				f(s.x, s.y + dv, q);
				fv.set(q.x - p.x, q.y - p.y, q.z - p.z).divideScalar(dv);
				const [c, sn] = [Math.cos(s.a), Math.sin(s.a)];
				fwd.copy(fu).multiplyScalar(c).addScaledVector(fv, sn).normalize();
				left.copy(fu).multiplyScalar(-sn).addScaledVector(fv, c);
				if (s.mir) left.negate();
				left.addScaledVector(fwd, -left.dot(fwd)).normalize();
				up.crossVectors(fwd, left);
				const L = 0.24 / scale;
				craft.matrix.makeBasis(fwd.multiplyScalar(L), left.multiplyScalar(L), up.multiplyScalar(L)).setPosition(p.x, p.y, p.z);
				ghost.matrix.copy(craft.matrix);
				craft.matrixWorldNeedsUpdate = ghost.matrixWorldNeedsUpdate = true;
				glow.position.set(p.x, p.y, p.z);
				glow.scale.setScalar(1 / scale);
				invalidate();
			}
		};
		api.surface(mode);
		return {
			dispose() {
				api = null;
			}
		};
	}

	$effect(() => {
		const m = mode;
		api?.surface(m);
	});
</script>

<Scene3D
	{setup}
	{height}
	camera={{ position: [0, 1.1, 7.6], fov: 38 }}
	controls={{ autoRotate: false }}
	label={t(
		'The same flight drawn on the glued surface: a doughnut, a Klein bottle or a projective plane. The path of the ship is one unbroken curve there.',
		'همان پرواز روی سطحِ چسبیده: دونات، بطری کلاین یا صفحهٔ تصویری. مسیرِ سفینه آنجا یک منحنیِ یک‌تکه است و هیچ‌جا قطع نمی‌شود.'
	)}
/>
