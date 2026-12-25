<script lang="ts">
	// Cut the torus and the Klein bottle in half with a plane, and open the two
	// halves like a book. The torus falls into two cylinders, whose rim consists of
	// two circles. The bottle falls into two Möbius bands, whose rim is one circle:
	// a bead that sets out along one outline of the cut comes back along the other.
	import { onMount } from 'svelte';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { iridescent, glowTube, glowPoint, disposeTree } from '$lib/three/materials';
	import { kleinBottle, surfaceGeometry, torus, type SurfaceFn } from '$lib/three/surfaces';
	import { tex } from '$lib/katex/render';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import { isFa, t } from '$lib/i18n';
	import { FarToNear } from '../../topology/gluing/sheet';
	import { fitCamera, isNarrow } from '../invariance/three-fit';
	import { FnCurve } from '../invariance/curves';
	import type * as THREE_NS from 'three';

	let kind = $state<'torus' | 'klein'>('klein');
	let open = $state(1);
	let narrow = $state(false);
	onMount(() => {
		narrow = isNarrow();
	});
	let api: { setKind(k: 'torus' | 'klein'): void; setOpen(v: number): void } | null = null;

	// Both surfaces are mirror-symmetric in the plane z = 0, the plane of the cut,
	// and the cut consists of the points with v = 0 or v = 1/2.
	const upright: SurfaceFn = (() => {
		const f = torus(0.86, 0.34);
		return (u: number, v: number, p: THREE_NS.Vector3) => {
			f(u, v, p);
			p.set(p.x, p.z, p.y);
		};
	})();
	const bottle = kleinBottle(0.155);
	const SPACES = {
		torus: {
			fn: upright,
			hinge: 1.32,
			// two circles, each closed after one turn
			rims: [(s: number): [number, number] => [s, 0], (s: number): [number, number] => [s, 0.5]],
			seconds: 7
		},
		klein: {
			fn: bottle,
			hinge: 1.12,
			// one circle: after one turn along v = 0 the seam carries it over to v = 1/2
			rims: [(s: number): [number, number] => (s < 0.5 ? [2 * s, 0] : [2 * s - 1, 0.5])],
			seconds: 14
		}
	};

	function setup(ctx: SceneContext) {
		const { scene, THREE, invalidate, label, onFrame, beforeRender, reducedMotion } = ctx;
		const unfit = fitCamera(ctx, 1.75, 0.8);
		const root = new THREE.Group();
		scene.add(root);
		const eye = new THREE.Vector3();
		const p = new THREE.Vector3();

		interface Half {
			group: THREE_NS.Group;
			glass: THREE_NS.Mesh;
			order: FarToNear;
			beads: THREE_NS.Object3D[];
			centre: THREE_NS.Vector3;
		}
		let halves: Half[] = [];
		let space = SPACES[kind];
		const lU = label([0, 0, 0], tex('U'), { className: 'blue' });
		const lV = label([0, 0, 0], tex('V'), { className: 'violet' });

		function makeHalf(front: boolean): Half {
			const { fn, rims } = space;
			const group = new THREE.Group();
			// which half is in front (z > 0)?
			fn(0.3, 0.25, p);
			const v0 = p.z > 0 === front ? 0 : 0.5;
			const geo = surfaceGeometry((u, v, out) => fn(u, v0 + v / 2, out), 200, 36);
			const material = iridescent({ opacity: 0.62, tint: front ? 'violet' : 'blue', tintMix: 0.5, grid: [40, 8], gridStrength: 0.2, side: THREE.DoubleSide, depthWrite: false });
			material.forceSinglePass = true;
			const glass = new THREE.Mesh(geo, material);
			const order = new FarToNear(geo);
			group.add(glass);
			// the core circle, half-way between the two outlines of the cut
			group.add(glowTube(new FnCurve((s, out) => fn(s, v0 + 0.25, out)), { color: front ? 'violet' : 'blue', radius: 0.012, segments: 240, intensity: 0.8 }));
			for (const rim of rims) group.add(glowTube(new FnCurve((s, out) => fn(...rim(s), out)), { color: 'gold', radius: 0.02, segments: 500, xray: 0.4 }));
			const beads = rims.map(() => glowPoint([0, 0, 0], { color: 'ivory', size: 0.055, xray: 0.6 }));
			group.add(...beads);
			root.add(group);
			geo.computeBoundingSphere();
			return { group, glass, order, beads, centre: geo.boundingSphere!.center.clone() };
		}
		function setKind(k: 'torus' | 'klein') {
			for (const h of halves) {
				root.remove(h.group);
				disposeTree(h.group);
			}
			space = SPACES[k];
			halves = [makeHalf(false), makeHalf(true)];
			setOpen(open);
			placeBeads();
		}
		function setOpen(s: number) {
			const a = space.hinge;
			// the front half turns about the vertical line x = a in the plane of the cut
			const [back, front] = halves;
			back.group.position.x = -a * s;
			front.group.rotation.y = Math.PI * s;
			front.group.position.set(a - a * s - a * Math.cos(Math.PI * s), 0, a * Math.sin(Math.PI * s));
			lU.position.set(-a * s, 1.62, 0);
			lV.position.set(a * s, 1.62, 0);
			lU.show(s > 0.9);
			lV.show(s > 0.9);
			invalidate();
		}
		let walk = 0.12;
		function placeBeads() {
			for (const h of halves)
				h.beads.forEach((b, i) => {
					space.fn(...space.rims[i](walk % 1), p);
					b.position.copy(p);
				});
		}
		setKind(kind);
		api = { setKind, setOpen };

		const stop = onFrame((_t, dt) => {
			if (reducedMotion) return;
			walk = (walk + Math.min(dt, 0.1) / space.seconds) % 1;
			placeBeads();
		});
		beforeRender(() => {
			const far = halves.map((h) => h.group.localToWorld(eye.copy(h.centre)).distanceTo(ctx.camera.position));
			halves.forEach((h, i) => {
				h.group.updateWorldMatrix(true, false);
				h.order.arrange(h.group.worldToLocal(eye.copy(ctx.camera.position)));
				h.glass.renderOrder = far[i] >= far[1 - i] ? 1 : 2;
			});
		});
		return {
			dispose: () => {
				unfit();
				stop();
				api = null;
			}
		};
	}
	$effect(() => {
		const k = kind;
		api?.setKind(k);
	});
	$effect(() => {
		const v = open;
		api?.setOpen(v);
	});
</script>

<Scene3D
	{setup}
	height={narrow ? 300 : 400}
	animate
	controls={{ autoRotate: false }}
	camera={{ position: [0, 0.4, 5.6], target: [0, 0, 0] }}
	label={kind === 'torus'
		? t('A torus cut in half like a bagel; each half is a cylinder with two gold rim circles', 'چنبره‌ای که مثل نانِ همبرگر از کمر نصف شده؛ هر نیمه استوانه‌ای است که دو لبه‌اش دایره‌های طلایی‌اند')
		: t(
				'A Klein bottle sawn in half along its plane of symmetry; each half is a Möbius band whose gold rim is a single closed curve',
				'بطری کلاینی که از روی صفحهٔ تقارنش نصف شده؛ هر نیمه نوار موبیوسی است که لبهٔ طلایی‌اش یک منحنیِ بستهٔ یک‌تکه است'
			)}
/>
<p class="info">
	{#if kind === 'torus'}
		{#if isFa()}
			هر نیمه یک <b>استوانه</b> است. جای برش <b class="gold">دو دایره</b> است، و هر مهره روی دایرهٔ خودش می‌ماند.
		{:else}
			Each half is a <b>cylinder</b>. The cut consists of <b class="gold">two circles</b>, and each bead stays on its own.
		{/if}
	{:else if isFa()}
		هر نیمه یک <b>نوار موبیوس</b> است. جای برش <b class="gold">یک دایره</b> است: مهره باید دو بار طولِ بطری را برود تا به جای اولش برسد.
	{:else}
		Each half is a <b>Möbius band</b>. The cut is <b class="gold">one circle</b>: the bead goes along the bottle twice before it is home.
	{/if}
</p>
<Controls>
	<Segmented
		bind:value={kind}
		label={t('Surface', 'سطح')}
		options={[
			{ value: 'torus', label: t('Torus', 'چنبره') },
			{ value: 'klein', label: t('Klein bottle', 'بطری کلاین') }
		]}
	/>
	<Timeline bind:value={open} from={t('whole', 'بسته')} to={t('opened', 'باز')} label={t('Opening the two halves', 'باز کردنِ دو نیمه')} duration={2.6} />
</Controls>

<style>
	.info {
		margin: 0;
		padding: 0.2rem 1.2rem 0.9rem;
		text-align: center;
		font-size: 0.96rem;
		color: var(--ink-dim);
		min-height: 3.2em;
	}
	.info b {
		color: var(--ink-bright);
	}
	.info b.gold {
		color: var(--gold-bright);
	}
</style>
