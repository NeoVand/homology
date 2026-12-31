<script lang="ts">
	// What “they differ by the edge of something” means. Two walks round a pond, and the piece between them whose edge is one walk there and the other
	// one back. A walk on a sphere is the edge of the cap that it cuts off, and on a torus there is one that is the edge of nothing.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { t } from '$lib/i18n';
	import { glassMesh, glowTube, iridescent } from '$lib/three/materials';
	import { SurfaceCurve, curveOf, loopPath, sphere, surfaceGeometry, torus } from '$lib/three/surfaces';
	import type * as THREE_NS from 'three';

	type Place = 'pond' | 'sphere' | 'torus';
	let place = $state<Place>('pond');
	let k = $state(0.7);

	// ── the pond, from above
	const TAU = 2 * Math.PI;
	type Pt = [number, number];
	const blob = (r: (a: number) => number): Pt[] => Array.from({ length: 121 }, (_, i) => { const a = (TAU * i) / 120; return [210 + 1.35 * r(a) * Math.cos(a), 136 - r(a) * Math.sin(a)]; });
	const d = (p: Pt[]) => 'M' + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z';
	const inner = (a: number) => 66 + 4 * Math.sin(3 * a);
	const first = blob(inner);
	const second = $derived(blob((a) => inner(a) + 3 + k * (36 + 13 * Math.sin(2 * a + 1) + 9 * Math.cos(3 * a))));
	const water = d(blob((a) => 47 + 4 * Math.sin(2 * a + 0.6) + 2 * Math.cos(5 * a)));

	// ── the sphere and the torus
	const R = 1.5;
	let api: { show(p: Place, k: number): void } | null = null;
	function setup({ scene, THREE, invalidate }: SceneContext) {
		const [ball, ring] = [new THREE.Group(), new THREE.Group()];
		ball.rotation.set(0.5, 0, -0.35);
		const glass = { opacity: 0.45, grid: [24, 12] as [number, number], gridStrength: 0.22, tint: 'blue', tintMix: 0.5, brightness: 0.75 };
		ball.add(glassMesh(surfaceGeometry(sphere(R), 96, 48), glass));
		let cap: THREE_NS.Object3D[] = [];
		const f = torus(1.45, 0.58);
		ring.rotation.set(0.75, 0, 0);
		ring.add(glassMesh(surfaceGeometry(f, 140, 60), { ...glass, grid: [36, 14] }));
		let loop: THREE_NS.Object3D | null = null;
		scene.add(ball, ring);
		const drop = (g: THREE_NS.Object3D, x: THREE_NS.Object3D) => {
			g.remove(x);
			x.traverse((m) => {
				const y = m as THREE_NS.Mesh;
				y.geometry?.dispose();
				(y.material as THREE_NS.Material | undefined)?.dispose?.();
			});
		};
		api = {
			show(p, v) {
				ball.visible = p === 'sphere';
				ring.visible = p === 'torus';
				if (p === 'sphere') {
					cap.forEach((x) => drop(ball, x));
					/** how far the walk is from the top of the sphere, as an angle; it wobbles a little */
					const at = (s: number) => 0.1 + 1.25 * v + 0.12 * v * Math.sin(3 * TAU * s);
					const on = (s: number, q: number, r: number, o: THREE_NS.Vector3) => { const a = at(s) * q; return o.set(r * Math.sin(a) * Math.cos(TAU * s), r * Math.cos(a), r * Math.sin(a) * Math.sin(TAU * s)); };
					const geo = new THREE.PlaneGeometry(1, 1, 120, 24);
					const [pos, uv, o] = [geo.attributes.position, geo.attributes.uv, new THREE.Vector3()];
					for (let i = 0; i < pos.count; i++) { on(uv.getX(i), uv.getY(i), R * 1.006, o); pos.setXYZ(i, o.x, o.y, o.z); }
					geo.computeVertexNormals();
					const mesh = new THREE.Mesh(geo, iridescent({ side: THREE.DoubleSide, depthWrite: false, opacity: 0.7, tint: 'teal', tintMix: 0.85, grid: [24, 6], gridStrength: 0.25, gridColor: 'teal', rim: 0.3 }));
					mesh.renderOrder = 4;
					cap = [mesh, glowTube(curveOf((s, q) => on(s, 1, R * 1.01, q)), { color: 'gold', closed: true, radius: 0.028 })];
					ball.add(...cap);
				} else if (p === 'torus') {
					if (loop) drop(ring, loop);
					const c = loopPath(0, 1, 0.13 + 0.24 * v);
					loop = glowTube(new SurfaceCurve(f, c, 0.012), { color: 'gold', closed: true, radius: 0.03 });
					ring.add(loop);
				}
				invalidate();
			}
		};
		api.show(place, k);
		return { dispose: () => (api = null) };
	}
	$effect(() => {
		const [p, v] = [place, k];
		if (p !== 'pond') api?.show(p, v);
	});

	const says = $derived(
		{
			pond: t('Go once round on the gold path, and come back on the rose one, the other way. Then you have walked along the whole edge of the coloured piece. So the two walks differ by the edge of a piece of ground, and they count as one.', 'یک بار از راهِ طلایی دور بزنید و از راهِ صورتی، در جهتِ برعکس، برگردید. درست همهٔ لبهٔ آن تکهٔ رنگی را رفته‌اید. پس فرقِ این دو راه لبهٔ یک تکه زمین است، و یکی حساب می‌شوند.'),
			sphere: t('The walk cuts off a cap, and it is the edge of this cap. So it differs from staying at home only by the edge of something, and it counts as nothing.', 'این راه یک کلاهک از کره جدا می‌کند و خودش لبهٔ همان کلاهک است. پس فرقش با در خانه ماندن فقط لبهٔ یک چیزی است، و هیچ حساب می‌شود.'),
			torus: t('Look for a piece that has this walk as its whole edge. If you cut along it, the torus becomes a tube, and a tube has two ends. There is no such piece, so this walk stays.', 'دنبالِ تکه‌ای بگردید که کلِ لبه‌اش همین راه باشد. اگر چنبره را از روی آن ببُرید یک لوله می‌شود، و لوله دو سر دارد. چنین تکه‌ای نیست، پس این راه می‌ماند.')
		}[place]
	);
</script>

<div class="walks">
	<div class="view">
		{#if place === 'pond'}
			<Svg viewBox="0 0 420 272" maxHeight={320} label={t('Two closed walks round a pond, and the coloured strip of ground between them', 'دو راهِ بسته دورِ یک برکه، و نوارِ رنگیِ زمین بینشان')}>
				<path d={water} class="water" />
				<path d={d(second) + d(first)} class="piece" fill-rule="evenodd" />
				<path d={d(first)} class="one" />
				<path d={d(second)} class="two" />
			</Svg>
		{:else}
			<Scene3D {setup} height={320} controls={{ zoom: false }} camera={{ position: [0, 0.6, 6.4], fov: 36 }} label={t('A closed walk on a sphere or on a torus', 'راهی بسته روی کره یا چنبره')} />
		{/if}
	</div>
	<p class="says" aria-live="polite">{says}</p>
	<Controls>
		<Segmented bind:value={place} label={t('Where we walk', 'کجا راه می‌رویم')} options={[{ value: 'pond', label: t('Round a pond', 'دورِ برکه') }, { value: 'sphere', label: t('On a sphere', 'روی کره') }, { value: 'torus', label: t('On a torus', 'روی چنبره') }]} />
		<Slider bind:value={k} min={0} max={1} step={0.02} label={t('Move the walk', 'راه را جابه‌جا کنید')} format={() => ''} />
	</Controls>
</div>

<style>
	.view {
		min-height: 320px;
		display: grid;
		align-items: center;
		direction: ltr;
		padding: 0 0.6rem;
	}
	.view > :global(*) {
		min-width: 0;
	}
	.water {
		fill: var(--day, #b9d3ea) var(--night, #1d3f6b);
	}
	.piece {
		fill: color-mix(in srgb, var(--teal) 34%, transparent);
	}
	.one,
	.two {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 3.4;
	}
	.two {
		stroke: var(--rose);
	}
	.says {
		max-width: 37rem;
		min-height: 6.6em;
		margin: 0.3rem auto 0.5rem !important;
		padding: 0 1.2rem;
		text-align: center;
		text-indent: 0;
		text-wrap: balance;
		line-height: 1.6;
		color: var(--ink);
	}
	@container figure (max-width: 38rem) {
		.says {
			min-height: 9.6em;
			padding: 0 1rem;
		}
	}
</style>
