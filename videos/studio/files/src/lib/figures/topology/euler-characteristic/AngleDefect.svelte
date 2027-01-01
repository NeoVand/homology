<script lang="ts">
	// Descartes's angle defect: cut a corner of a solid along one edge, take its faces off the solid and press
	// them flat. The angles do not fill the full turn, and the gap that is left is the defect. With `frame`, the
	// two kinds of corner of Lhuilier's picture frame: one leaves a gap, the other overlaps. The solid turns when
	// it is dragged, and any of its corners can be tapped. The geometry is in corner.ts, the pieces in corner3d.ts.
	import type * as THREE_NS from 'three';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { tex } from '$lib/katex/render';
	import { num, t } from '$lib/i18n';
	import { shelf } from '$lib/three/shelf';
	import { presser } from '$lib/three/press';
	import { disposeTree } from '$lib/three/materials';
	import { ease, onCanvasClick } from '../simplicial-complexes/kit3d';
	import { solids, normalized, counts, edgesOf, type Polyhedron } from './polyhedra';
	import { cornerOf, seat } from './corner';
	import { buildFan, buildSolid, type Fan } from './corner3d';
	import { pictureFrame } from './tunnels';
	import { solidName } from './names';

	let { frame = false }: { frame?: boolean } = $props();

	const convex = ['tetrahedron', 'cube', 'octahedron', 'dodecahedron', 'icosahedron', 'soccer'];
	// svelte-ignore state_referenced_locally
	let which = $state(frame ? 'outer' : 'cube');
	/** the corner that the reader has tapped; null for the one that is best in sight */
	let tapped = $state<number | null>(null);
	let open = $state(1);
	let cw = $state(700);
	const narrow = $derived(cw < 560);

	const options = $derived(
		frame
			? [
					{ value: 'outer', label: t('Outer corner', 'گوشهٔ بیرونی') },
					{ value: 'inner', label: t('Corner at the tunnel', 'گوشهٔ تونل') }
				]
			: convex.map((k) => ({ value: k, label: solidName(k) }))
	);
	const shape = $derived.by((): Polyhedron => {
		if (!frame) return normalized(solids[which].make(), 1);
		const f = pictureFrame(3, 1.2, 1);
		return normalized({ verts: f.pos, faces: f.faces }, 1);
	});
	/** the corners of the frame: 0–3 and 8–11 outside, 4–7 and 12–15 at the two mouths of the tunnel */
	const atTunnel = (i: number) => i % 8 > 3;
	/** the angles are the same at every corner of a kind */
	const corner = $derived(cornerOf(shape, which === 'inner' ? 4 : 0));

	// how the solids stand at first
	const stand: Record<string, number> = { tetrahedron: -0.7, octahedron: 0.42, outer: 0.5, inner: 0.5 };
	const FAR = 12;
	// svelte-ignore state_referenced_locally
	const tilt = frame ? 0.66 : 0.42;

	type Api = { show(P: Polyhedron, kind: string, v: number | null): void; open(x: number): void };
	let api = $state.raw<Api | null>(null);
	$effect(() => {
		const args = [shape, which, tapped] as const;
		api?.show(...args);
	});
	$effect(() => {
		const x = open;
		api?.open(x);
	});

	function setup(ctx: SceneContext) {
		const { THREE, camera, canvas, container, project, invalidate, pick } = ctx;
		const press = presser(camera);
		let want = open;
		/** a corner that has just been chosen comes off the solid first: from 0 to 1 */
		let run = 0;
		let s = 0;
		// the solid stands in the middle until its corner is taken off
		const { slots, update: place } = shelf(ctx, 2, (w, h) => {
			const u = ease(want);
			const mix = (a: number, b: number) => a + (b - a) * u;
			if (w < 560) {
				const flat = Math.min(w * 0.4, h * 0.275);
				return [
					{ x: 0.5, y: mix(0.46, 0.19), size: mix(Math.min(w * 0.4, 165), Math.min(w * 0.27, h * 0.175)) },
					{ x: 0.5, y: 0.625, size: flat }
				];
			}
			return [
				{ x: mix(0.5, 0.225), y: 0.5, size: mix(h * 0.42, Math.min(h * 0.37, w * 0.18)) },
				{ x: 0.665, y: 0.5, size: h * 0.415 }
			];
		});
		const [stage, table] = slots;
		const body = new THREE.Group();
		stage.add(body);

		let P: Polyhedron | null = null;
		let v = 0;
		let fan: Fan | null = null;
		let extent = 1;
		const onSolid = new THREE.Quaternion();
		const angleNames = [0, 1, 2, 3, 4].map(() => ctx.label([0, 0, 0], '', { normal: [0, 0, 1] }));
		const gapName = ctx.label([0, 0, 0], '', { className: 'gold' });
		gapName.el.style.fontSize = '1.22rem';

		const p = new THREE.Vector3();
		const q = new THREE.Vector3();
		const view = new THREE.Matrix4();
		/** a corner as the reader sees it: to the right, up, towards them */
		const seen = (i: number, out: THREE_NS.Vector3) => out.set(...P!.verts[i]).applyQuaternion(body.quaternion).applyMatrix4(view);

		/** the corner that is best in sight from where the reader is */
		function best(kind: string): number {
			const above = camera.position.y >= 0 ? 1 : -1;
			let top = -Infinity;
			let b = 0;
			P!.verts.forEach((vert, i) => {
				if (frame && atTunnel(i) !== (kind === 'inner')) return;
				seen(i, p);
				// at the tunnel, the corner whose walls are in sight is the one furthest away
				const score = kind === 'inner' ? above * (p.y + 10 * vert[1]) - 0.25 * p.x : p.z + 0.45 * above * p.y - 0.05 * p.x;
				if (score > top + 1e-9) {
					top = score;
					b = i;
				}
			});
			return b;
		}

		function show(shape: Polyhedron, kind: string, chosen: number | null) {
			if (P) {
				disposeTree(body);
				body.clear();
				disposeTree(fan!.group);
				table.clear();
			}
			P = shape;
			body.rotation.y = stand[kind] ?? 0.52;
			camera.updateMatrixWorld();
			view.extractRotation(camera.matrixWorldInverse);
			v = chosen ?? best(kind);
			// cut along a long edge, so that there is room for the gap; of those, along the one that runs down
			// the most, since the gap is going to open downwards
			seen(v, q);
			const all = edgesOf(P).filter((e) => e.includes(v)).map(([a, b]) => (a === v ? b : a));
			const long = all.map((i) => Math.hypot(...P!.verts[i].map((x, k) => x - P!.verts[v][k])));
			const ends = all.filter((_, k) => long[k] > 0.98 * Math.max(...long));
			const down = (i: number) => {
				seen(i, p).sub(q);
				return p.y / Math.hypot(p.x, p.y);
			};
			const cut = ends.reduce((a, b) => (down(b) < down(a) - 1e-9 ? b : a));
			const c = cornerOf(P, v, cut);
			body.add(buildSolid(P, v, cut, c));
			fan = buildFan(c);
			table.add(fan.group);
			extent = Math.max(...c.outlines.flat().map((o) => Math.hypot(...o)));
			const [x, y, z] = seat(c).map((a) => new THREE.Vector3(...a));
			onSolid.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
			angleNames.forEach((l, i) => l.set(i < c.angles.length ? tex(d(deg(c.angles[i]))) : ''));
			gapName.set(tex(d(deg(c.defect))));
			gapName.el.className = `lbl3d ${c.defect < 0 ? 'rose' : 'gold'}`;
			press.reset();
			run = ctx.reducedMotion ? 1 : 0;
			drawn = -1;
			invalidate();
		}

		let drawn = -1;
		const from = new THREE.Vector3();
		const out = new THREE.Vector3();
		const whole = new THREE.Quaternion();
		/** put the pieces where they belong: on the solid (s = 0), flat on the plate (s = 1), or on the way */
		function lay() {
			place();
			if (!fan || !P) return;
			// flat, the pieces lie in the middle of their place, as large as fits
			const { min, max } = fan.box;
			const far = table.scale.x * Math.min(1.25, (narrow ? 2.05 : 2.4) / (max.x - min.x), 2 / (max.y - min.y));
			table.position
				.addScaledVector(p.setFromMatrixColumn(camera.matrixWorld, 0), (-far * (min.x + max.x)) / 2)
				.addScaledVector(p.setFromMatrixColumn(camera.matrixWorld, 1), (-far * (min.y + max.y)) / 2);
			const px = (container.clientHeight || 1) / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.distanceTo(p.set(0, 0, 0)));
			const near = stage.scale.x * extent;
			const u = ease(s / 0.9);
			// from the corner, first away from the solid and in front of it, then to the side
			stage.updateMatrixWorld(true);
			body.localToWorld(from.set(...P.verts[v]));
			out.copy(from).sub(stage.position).normalize().multiplyScalar(0.2);
			out.add(p.copy(camera.position).sub(stage.position).normalize().multiplyScalar(1.6));
			table.position.lerpVectors(from, table.position, u).addScaledVector(out, Math.sin(Math.PI * u) * stage.scale.x);
			table.scale.setScalar((near + (far - near) * u) * (1 - (frame ? 0.32 : 0.14) * Math.sin(Math.PI * u)));
			body.getWorldQuaternion(whole).multiply(onSolid);
			press.at(ease(s), whole, table.quaternion);
			table.updateMatrixWorld(true);
			const scale = px * table.scale.x;
			fan.open(s, scale);
			const roomy = fan.edge * scale > 62;
			angleNames.forEach((l, i) => {
				const on = roomy && i < fan!.names.length;
				l.show(on);
				if (!on) return;
				table.localToWorld(l.position.copy(fan!.names[i].at));
				l.normal!.copy(fan!.names[i].out).applyQuaternion(table.quaternion);
			});
			gapName.show(s > 0.35);
			table.localToWorld(gapName.position.copy(fan.gapName));
		}

		/** the corner under the pointer, if it is in sight */
		function under(e: PointerEvent): number | null {
			if (!P) return null;
			const box = canvas.getBoundingClientRect();
			let hit: number | null = null;
			let least = e.pointerType === 'mouse' ? 16 : 26;
			P.verts.forEach((vert, i) => {
				const at = project(body.localToWorld(p.set(...vert)));
				const away = Math.hypot(at.x - (e.clientX - box.left), at.y - (e.clientY - box.top));
				if (away < least) {
					least = away;
					hit = i;
				}
			});
			if (hit === null) return null;
			// a corner behind the solid cannot be tapped
			const at = project(body.localToWorld(p.set(...(P as Polyhedron).verts[hit])));
			const there = { clientX: box.left + at.x, clientY: box.top + at.y } as PointerEvent;
			const wall = pick(there, [body.getObjectByName('skin')!])[0];
			return wall && wall.distance < camera.position.distanceTo(p) - 0.02 ? null : hit;
		}
		const offClick = onCanvasClick(canvas, (e) => {
			const i = under(e);
			if (i === null || i === v) return;
			if (frame) which = atTunnel(i) ? 'inner' : 'outer';
			tapped = i;
		});
		const onMove = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse' || e.buttons) return;
			const i = under(e);
			canvas.style.cursor = i !== null && i !== v ? 'pointer' : '';
		};
		canvas.addEventListener('pointermove', onMove);

		api = {
			show,
			open(x) {
				want = x;
				invalidate();
			}
		};
		show(shape, which, tapped);
		return {
			update(_: number, dt: number) {
				if (run < 1) run = Math.min(1, run + Math.min(dt, 0.12) / 1.3);
				s = want * ease(run);
				lay();
				const moved = Math.abs(s - drawn) > 1e-6;
				drawn = s;
				return moved;
			},
			dispose() {
				offClick();
				canvas.removeEventListener('pointermove', onMove);
				api = null;
			}
		};
	}

	const deg = (x: number) => Math.round((x * 180) / Math.PI);
	const angles = $derived(corner.angles.map(deg));
	const defect = $derived(deg(corner.defect));
	const over = $derived(defect < 0);
	const d = (x: number) => `${x}^\\circ`;
	const sumTeX = $derived.by(() => {
		const kinds = [...new Set(angles)].sort((a, b) => a - b).map((a) => ({ a, n: angles.filter((x) => x === a).length }));
		const parts = kinds.map(({ a, n }) => (n === 1 ? d(a) : `${n}\\times ${d(a)}`));
		return `${d(360)} - ${parts.length > 1 ? `(${parts.join(' + ')})` : parts[0]} = \\textcolor{${over ? '#f28db6' : '#f2d08f'}}{${d(defect)}}`;
	});
	const total = $derived(frame ? `8\\times ${d(90)} + 8\\times(${d(-90)}) = ${d(0)}` : `${counts(shape).V}\\times \\textcolor{#f2d08f}{${d(defect)}} = ${d(720)}`);
</script>

<div class="wrap" bind:clientWidth={cw}>
	<Scene3D
		{setup}
		height={narrow ? 500 : 350}
		camera={{ position: [0, FAR * Math.sin(tilt), FAR * Math.cos(tilt)], target: [0, 0, 0], fov: 14 }}
		label={over
			? t('A solid with one corner marked, and the faces at that corner, taken off and laid flat: they overlap', 'جسمی که یک گوشه‌اش علامت خورده؛ وجه‌های همان گوشه را جدا کرده‌ایم و پهن کرده‌ایم و روی هم افتاده‌اند')
			: t('A solid with one corner marked, and the faces at that corner, taken off and laid flat: a gap is left', 'جسمی که یک گوشه‌اش علامت خورده؛ وجه‌های همان گوشه را جدا کرده‌ایم و پهن کرده‌ایم و وسطشان یک شکاف مانده')}
	/>
	<div class="readout ui" aria-live="polite">
		<div class="line">
			<span class="k">{over ? t('at this corner, too much', 'این گوشه زیادی دارد') : t('missing at this corner', 'این گوشه کم دارد')}</span>
			<TeX tex={sumTeX} />
		</div>
		<div class="line">
			<span class="k"
				>{frame
					? t('all sixteen corners together', 'شانزده گوشه با هم')
					: t(`all ${num(counts(shape).V)} corners together`, `${num(counts(shape).V)} گوشه با هم`)}</span
			>
			<TeX tex={total} />
		</div>
	</div>
</div>
<div class="bar ui">
	<Segmented bind:value={which} onchange={() => (tapped = null)} {options} label={frame ? t('Which corner', 'کدام گوشه') : t('Choose a solid', 'یک جسم انتخاب کنید')} />
	<Timeline
		bind:value={open}
		duration={2.2}
		from={t('on the solid', 'روی جسم')}
		to={t('laid flat', 'پهن روی میز')}
		label={t('Unfold the corner', 'گوشه را باز کنید')}
	/>
</div>

<style>
	.wrap {
		padding: 0.3rem 0 0;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem 2.4rem;
		padding: 0.2rem 0 0.9rem;
	}
	.line {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
		color: var(--ink-bright);
	}
	.line .k {
		font-size: 0.76rem;
		color: var(--ink-dim);
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1.2rem;
		padding: 0.75rem 1.2rem 0.9rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
	}
</style>
