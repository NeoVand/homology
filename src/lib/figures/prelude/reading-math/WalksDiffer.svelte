<script lang="ts">
	// What “they only differ by the edge of a patch” means (from the seventh film), with one colour for each word: the first walk is gold, the second one
	// blue, the edge of the patch rose. Two walks from the same start to the same end, and two round a pond; a loop on a sphere is the edge of the cap
	// that it cuts off, and on a torus there is one that is the edge of nothing.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { t } from '$lib/i18n';
	import { Laid, on, onBall } from '$lib/three/lay';
	import { glassMesh, iridescent } from '$lib/three/materials';
	import { loopPath, sphere, surfaceGeometry, torus } from '$lib/three/surfaces';
	import type * as THREE_NS from 'three';

	type Place = 'walks' | 'pond' | 'sphere' | 'torus';
	let place = $state<Place>('walks');
	/** how far the walk has been moved: across the patch until it is the second walk, or on the sphere and the torus */
	let k = $state(0);
	/** how much of the edge of the patch we have walked along */
	let trip = $state(1);
	const flat = $derived(place === 'walks' || place === 'pond');
	const same = $derived(flat && k >= 0.995);

	function go(p: Place) {
		place = p;
		k = p === 'walks' || p === 'pond' ? 0 : 0.7;
		trip = 1;
	}

	// ── on flat ground, from above
	const TAU = 2 * Math.PI;
	type Pt = [number, number];
	const M = 120;
	const steps = Array.from({ length: M + 1 }, (_, i) => i / M);
	const d = (p: Pt[], close = false) => (p.length > 1 ? 'M' + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + (close ? 'Z' : '') : '');
	const mix = (a: Pt[], b: Pt[], x: number) => a.map(([p, q], i): Pt => [p + x * (b[i][0] - p), q + x * (b[i][1] - q)]);

	/** a walk from the start to the end, bent to one side by h */
	const [START, END]: [Pt, Pt] = [
		[34, 146],
		[386, 124]
	];
	const bent = (h: number) =>
		steps.map((x): Pt => [START[0] + x * (END[0] - START[0]) + 9 * h * Math.sin(TAU * x), START[1] + x * (END[1] - START[1]) - 62 * h * Math.sin(Math.PI * x) * (1 + 0.2 * Math.sin(2.3 * Math.PI * x + 0.4))]);
	const blob = (r: (a: number) => number) =>
		steps.map((x): Pt => {
			const a = TAU * x;
			return [210 + 1.35 * r(a) * Math.cos(a), 136 - r(a) * Math.sin(a)];
		});
	const near = (a: number) => 66 + 4 * Math.sin(3 * a);
	const water = d(blob((a) => 47 + 4 * Math.sin(2 * a + 0.6) + 2 * Math.cos(5 * a)), true);
	const ways = { walks: [bent(1.42), bent(-1.12)], pond: [blob((a) => near(a) + 34 + 8 * Math.sin(2 * a + 1) + 5 * Math.cos(3 * a)), blob(near)] };
	const second = $derived(ways[place === 'pond' ? 'pond' : 'walks'][1]);
	const first = $derived(mix(ways[place === 'pond' ? 'pond' : 'walks'][0], second, k));
	const back = $derived([...second].reverse());
	/** the ground between the two walks: once along the first, and back along the second */
	const patch = $derived(place === 'pond' ? d(first, true) + d(back, true) : d([...first, ...back], true));
	/** its edge, as far as we have come: the first walk forwards, then the second one backwards */
	const done = $derived(Math.min(2 * M, Math.round(trip * 2 * M)));
	const edge = $derived(d(first.slice(0, Math.min(done, M) + 1)) + (done > M ? d(back.slice(0, done - M + 1)) : ''));
	const walker = $derived(done <= M ? first[done] : back[done - M]);
	const middle = $derived(first[M / 2].map((v, i) => (v + second[M / 2][i]) / 2));

	// ── the sphere and the torus
	const R = 1.5;
	let api: { show(p: Place, k: number): void } | null = null;
	function setup({ scene, THREE, invalidate }: SceneContext) {
		const [ball, ring] = [new THREE.Group(), new THREE.Group()];
		ball.rotation.set(0.5, 0, -0.35);
		const glass = { opacity: 0.45, grid: [24, 12] as [number, number], gridStrength: 0.22, tint: 'blue', tintMix: 0.5, brightness: 0.75 };
		ball.add(glassMesh(surfaceGeometry(sphere(R), 96, 48), glass));
		let cap: THREE_NS.Object3D | null = null;
		/** the loop, and just inside it the edge of the patch */
		const [walk, edge] = [new Laid({ color: 'gold', width: 0.02, n: 200 }), new Laid({ color: 'rose', width: 0.014, n: 200 })];
		ball.add(walk.group, edge.group);
		const f = torus(1.45, 0.58);
		ring.rotation.set(0.75, 0, 0);
		ring.add(glassMesh(surfaceGeometry(f, 140, 60), { ...glass, grid: [36, 14] }));
		const loop = new Laid({ color: 'gold', width: 0.021, n: 140 });
		ring.add(loop.group);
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
					if (cap) drop(ball, cap);
					/** how far the walk is from the top of the sphere, as an angle; it wobbles a little */
					const at = (s: number) => 0.1 + 1.25 * v + 0.12 * v * Math.sin(3 * TAU * s);
					const place = (s: number, q: number, r: number, o: THREE_NS.Vector3) => { const a = at(s) * q; return o.set(r * Math.sin(a) * Math.cos(TAU * s), r * Math.cos(a), r * Math.sin(a) * Math.sin(TAU * s)); };
					const geo = new THREE.PlaneGeometry(1, 1, 120, 24);
					const [pos, uv, o] = [geo.attributes.position, geo.attributes.uv, new THREE.Vector3()];
					for (let i = 0; i < pos.count; i++) { place(uv.getX(i), uv.getY(i), R * 1.003, o); pos.setXYZ(i, o.x, o.y, o.z); }
					geo.computeVertexNormals();
					const mesh = new THREE.Mesh(geo, iridescent({ side: THREE.DoubleSide, depthWrite: false, opacity: 0.7, tint: 'teal', tintMix: 0.85, grid: [24, 6], gridStrength: 0.25, gridColor: 'teal', rim: 0.3 }));
					mesh.renderOrder = 4;
					const rim = 1 - 0.052 / (0.1 + 1.25 * v);
					cap = mesh;
					ball.add(mesh);
					walk.lay(...onBall((s, q) => place(s, 1, R, q), R * 1.004));
					edge.lay(...onBall((s, q) => place(s, rim, R, q), R * 1.004));
				} else if (p === 'torus') {
					loop.lay(on(f), loopPath(0, 1, 0.13 + 0.24 * v), { hidden: 1.3 });
				}
				invalidate();
			}
		};
		api.show(place, k);
		return { dispose: () => (api = null) };
	}
	$effect(() => {
		const [p, v] = [place, k];
		if (p === 'sphere' || p === 'torus') api?.show(p, v);
	});

	const names = $derived({
		first: t('first walk', 'راهِ اول'),
		second: t('second walk', 'راهِ دوم'),
		edge: t('edge of the patch', 'لبهٔ وصله')
	});
	const says = $derived.by(() => {
		if (same) return t('The first walk has crossed the patch, and now it is the second one. For homology the two were the same all along.', 'راهِ اول از روی وصله رد شد و حالا همان راهِ دوم است. از نظرِ همولوژی این دو از اول هم یکی بودند.');
		return {
			walks: t('Go along the first walk, and come back along the second one. You have gone exactly once around the patch. So the difference between the two walks is the edge of the patch, and that does not count.', 'از راهِ اول بروید و از راهِ دوم برگردید. درست یک بار دورِ وصله گشته‌اید. پس فرقِ این دو راه لبهٔ وصله است، و آن را حساب نمی‌کنیم.'),
			pond: t('Round the pond it is the same. Go once round on the first walk, and once round on the second one, the other way. Then you have walked along the whole edge of the patch, which has an outer and an inner rim.', 'دورِ برکه هم همین‌طور است. یک دور از راهِ اول بزنید و یک دور از راهِ دوم، در جهتِ برعکس. کلِ لبهٔ وصله را رفته‌اید، هم لبهٔ بیرونی‌اش را و هم لبهٔ درونی‌اش را.'),
			sphere: t('The loop cuts the skin of the sphere into two parts, and one of them is coloured. It is like a cap, and the loop is the rim of the cap. So the loop is the edge of a patch, and it counts as nothing.', 'این حلقه پوستِ کره را دو قسمت می‌کند و یکی از آن‌ها رنگی است. مثلِ کلاهکی است که حلقه لبهٔ آن است. پس این حلقه لبهٔ یک وصله است و هیچ حساب می‌شود.'),
			torus: t('Look for a patch whose whole edge is this loop. There is none, on neither side. If you cut along the loop, the torus does not even fall apart: it becomes a tube. So the loop stays.', 'دنبالِ وصله‌ای بگردید که کلِ لبه‌اش همین حلقه باشد. در هیچ طرفش چنین وصله‌ای نیست. اگر چنبره را از روی حلقه ببُرید حتی دو تکه هم نمی‌شود، فقط لوله می‌شود. پس این حلقه می‌ماند.')
		}[place];
	});
</script>

<div class="walks">
	<div class="view">
		{#if flat}
			<Svg
				viewBox="0 0 420 272"
				maxHeight={320}
				label={place === 'walks' ? t('Two walks from the same start to the same end, and the coloured patch between them', 'دو راه از یک شروع به یک پایان، و وصلهٔ رنگیِ بینشان') : t('Two closed walks round a pond, and the coloured patch of ground between them', 'دو راهِ بسته دورِ یک برکه، و وصلهٔ رنگیِ زمین بینشان')}
			>
				{#if place === 'pond'}<path d={water} class="water" />{/if}
				<path d={patch} class="patch" />
				{#if !same}<path d={edge} class="edge" />{/if}
				<path d={d(second, place === 'pond')} class="two" />
				<path d={d(first, place === 'pond')} class="one" />
				<!-- one walk in both colours -->
				{#if same}<path d={d(second, place === 'pond')} class="two both" />{/if}
				{#if place === 'walks'}
					{#each [START, END] as [x, y] (x)}<circle cx={x} cy={y} r="6.5" class="end" />{/each}
					<g class="words" class:gone={k > 0.55}>
						<text x={first[M / 2][0]} y={first[M / 2][1] - 20} class="w1">{names.first}</text>
						<text x={second[M / 2][0]} y={second[M / 2][1] + 33} class="w2">{names.second}</text>
						<text x={middle[0]} y={middle[1] + 6} class="wp">{t('patch', 'وصله')}</text>
					</g>
				{/if}
				{#if trip < 1 && !same}<circle cx={walker[0]} cy={walker[1]} r="7" class="walker" />{/if}
			</Svg>
		{:else}
			<Scene3D {setup} height={320} controls={{ zoom: false }} camera={{ position: [0, 0.6, 6.4], fov: 36 }} label={t('A closed walk on a sphere or on a torus', 'راهی بسته روی کره یا چنبره')} />
		{/if}
	</div>
	<p class="line">
		{#if flat}
			<span class="w1">{names.first}</span>
			<i>{same ? '=' : '−'}</i>
			<span class="w2">{names.second}</span>
			{#if !same}<i>=</i> <span class="we">{names.edge}</span>{/if}
		{:else if place === 'sphere'}
			<span class="w1">{t('loop', 'حلقه')}</span> <i>=</i> <span class="we">{t('edge of a patch', 'لبهٔ یک وصله')}</span>
		{:else}
			<span class="w1">{t('loop', 'حلقه')}</span> <i>≠</i> <span class="we">{t('edge of a patch', 'لبهٔ یک وصله')}</span>
		{/if}
	</p>
	<p class="says" aria-live="polite">{says}</p>
	<Controls>
		<Segmented
			bind:value={() => place, go}
			label={t('Where we walk', 'کجا راه می‌رویم')}
			options={[
				{ value: 'walks', label: t('Two walks', 'دو راه') },
				{ value: 'pond', label: t('A pond', 'برکه') },
				{ value: 'sphere', label: t('A sphere', 'کره') },
				{ value: 'torus', label: t('A torus', 'چنبره') }
			]}
		/>
		{#if flat}
			<Timeline bind:value={() => trip, (v) => ((trip = v), k > 0.9 && (k = 0))} duration={5} even from={t('there', 'رفت')} to={t('and back', 'و برگشت')} label={t('Once around the patch', 'یک بار دورِ وصله')} />
			<div class="slide"><Slider bind:value={k} min={0} max={1} step={0.02} label={t('Slide the first walk across the patch', 'راهِ اول را از روی وصله رد کنید')} format={() => ''} /></div>
		{:else}
			<Slider bind:value={k} min={0} max={1} step={0.02} label={t('Move the loop', 'حلقه را جابه‌جا کنید')} format={() => ''} />
		{/if}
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
	.patch {
		fill: color-mix(in srgb, var(--teal) 30%, transparent);
		fill-rule: evenodd;
	}
	.one,
	.two,
	.edge {
		fill: none;
		stroke-width: 3.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.one {
		stroke: var(--gold-bright);
	}
	.two {
		stroke: var(--blue);
	}
	.both {
		stroke-dasharray: 11 15;
	}
	/* the edge of the patch lies under the walks and looks out on both sides of them */
	.edge {
		stroke: var(--day, #ee94ba) var(--night, #f28db6);
		stroke-width: 11;
	}
	.end {
		fill: var(--ink-bright);
		stroke: var(--panel-solid);
		stroke-width: 2;
	}
	.walker {
		fill: var(--rose);
		stroke: var(--ink-bright);
		stroke-width: 2;
	}
	.words {
		transition: opacity 0.3s var(--ease);
	}
	.words.gone {
		opacity: 0;
	}
	text {
		text-anchor: middle;
		font-family: var(--font-elegant);
		font-size: 19px;
		font-weight: 600;
		stroke: none;
	}
	:global(html[lang='fa']) text {
		font-family: var(--font-body);
		font-size: 16px;
	}
	.w1 {
		fill: var(--gold-bright);
		color: var(--gold-bright);
	}
	.w2 {
		fill: var(--blue);
		color: var(--blue);
	}
	.we {
		color: var(--rose);
	}
	.wp {
		fill: var(--teal);
	}
	/* what we have found, in the same colours */
	.line {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: baseline;
		gap: 0 0.55rem;
		min-height: 1.5em;
		margin: 0.2rem auto 0.3rem !important;
		padding: 0 1rem;
		text-indent: 0;
		font-family: var(--font-elegant);
		font-size: 1.42rem;
		font-weight: 600;
		line-height: 1.5;
	}
	:global(html[lang='fa']) .line {
		font-family: var(--font-body);
		font-size: 1.16rem;
	}
	.line span {
		white-space: nowrap;
	}
	.line i {
		font-family: 'KaTeX_Main', serif;
		font-size: 1.2rem;
		font-style: normal;
		font-weight: 400;
		color: var(--ink-dim);
	}
	/* a line of its own */
	.slide {
		flex: 1 1 100%;
		max-width: 34rem;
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
		.line {
			padding: 0 0.3rem;
			gap: 0 0.4rem;
			font-size: 1.06rem;
		}
		:global(html[lang='fa']) .line {
			font-size: 1.02rem;
		}
		.says {
			min-height: 9.6em;
			padding: 0 1rem;
		}
	}
</style>
