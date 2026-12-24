<script lang="ts">
	// Figure: the hikers of the opening section. A ring trail on the rim of a
	// crater, three hikers, three height profiles, each measured from its own
	// zero. Moving a zero up slides a whole profile down. The bars on the shared
	// stretches show how far two profiles disagree; their sum round the ring
	// never changes, and the profiles join up exactly when it is 0.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { onDestroy } from 'svelte';
	import { num, t } from '$lib/i18n';
	import { tex } from '$lib/katex/render';
	import { color, glassMesh, glowCore, glowTube, setGlowColor } from '$lib/three/materials';
	import { surfaceGeometry, type SurfaceFn } from '$lib/three/surfaces';
	import type * as THREE_NS from 'three';
	import { ARCS, BASE, DRIFT, MEET, gaps, reading, terrain } from './hikers';
	import { ease, prefersReducedMotion } from './svgutil';

	type Story = 'honest' | 'drift';
	let story = $state<Story>('honest');
	let f2 = $state(0);
	let f3 = $state(0);
	const g = $derived(gaps([0, f2, f3], story === 'drift'));
	const sum = $derived(Math.round(g[0] + g[1] + g[2]));
	const closed = $derived(g.filter((x) => Math.abs(x) < 0.5).length);

	const R = 2;
	const rad = Math.PI / 180;
	const lane = [0, 0.05, 0.1]; // the three profiles stand side by side, so that all stay visible once joined
	const COLOURS = ['violet', 'blue', 'teal'] as const;
	const Y = (m: number) => (m + 95) / 78 - 0.78; // metres → scene
	const TILT = 1 / 78;
	const LAKE = -1.62;

	let api: { update(): void } | null = null;

	function setup(ctx: SceneContext) {
		const { scene, THREE, invalidate, label } = ctx;
		const unfit = fitCamera(ctx, 1.55);
		const P = (deg: number, y: number, r = R) => new THREE.Vector3(r * Math.cos(deg * rad), y, -r * Math.sin(deg * rad));

		// the crater: its rim follows the true height of the trail
		const rim = (deg: number) => -1.02 + terrain(deg) * TILT * 0.55;
		const crater: SurfaceFn = (u, v, p) => {
			const deg = 360 * u;
			const r = 0.02 + 2.68 * v;
			const x = (r - R) / (r < R ? 0.62 : 0.86);
			const h = Math.exp(-x * x * 1.1);
			p.copy(P(deg, LAKE - 0.12 + (rim(deg) - LAKE + 0.12) * h, r));
		};
		scene.add(
			glassMesh(surfaceGeometry(crater, 168, 56), { opacity: 0.6, grid: [36, 13], gridStrength: 0.2, tint: 'blue', tintMix: 0.5, brightness: 0.62, rim: 0.35 })
		);
		const water = new THREE.Mesh(
			new THREE.CircleGeometry(1.34, 72),
			new THREE.MeshBasicMaterial({ color: color('blue'), transparent: true, opacity: 0.42, depthWrite: false })
		);
		water.rotation.x = -Math.PI / 2;
		water.position.y = LAKE + 0.1;
		water.renderOrder = 3;
		scene.add(water);

		// the trail, and arrowheads showing which way we walk
		const trail: THREE_NS.Vector3[] = [];
		for (let d = 0; d < 360; d += 2) trail.push(P(d, rim(d) + 0.02));
		scene.add(glowTube(new THREE.CatmullRomCurve3(trail, true), { color: 'ivory', radius: 0.012, closed: true, intensity: 0.75, halo: false }));
		const cone = new THREE.ConeGeometry(0.055, 0.17, 16);
		const coneMat = glowCore('ivory', 0.9);
		for (const d of [90, 210, 330]) {
			const m = new THREE.Mesh(cone, coneMat);
			const a = P(d, rim(d) + 0.03);
			m.position.copy(a);
			m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), P(d + 3, rim(d + 3) + 0.03).sub(a).normalize());
			m.renderOrder = 5;
			scene.add(m);
		}

		// a profile: a glowing line with a curtain of light hanging from it
		function profile(k: number, drifts: boolean) {
			const group = new THREE.Group();
			const [a, b] = ARCS[k];
			const n = 96;
			const pts: THREE_NS.Vector3[] = [];
			const pos: number[] = [];
			const col: number[] = [];
			const idx: number[] = [];
			const c = color(COLOURS[k]);
			for (let i = 0; i <= n; i++) {
				const d = a + ((b - a) * i) / n;
				const p = P(d, reading(k, d, drifts) * TILT, R + lane[k]);
				pts.push(p);
				pos.push(p.x, p.y, p.z, p.x, p.y - 0.52, p.z);
				col.push(c.r, c.g, c.b, 0.42, c.r, c.g, c.b, 0);
				if (i < n) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
			}
			const geo = new THREE.BufferGeometry();
			geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
			geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
			geo.setIndex(idx);
			const curtain = new THREE.Mesh(
				geo,
				new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false })
			);
			curtain.renderOrder = 4;
			group.add(curtain, glowTube(new THREE.CatmullRomCurve3(pts), { color: COLOURS[k], radius: 0.026, segments: 120, haloScale: 2.8, xray: 0.5 }));
			scene.add(group);
			return group;
		}
		const lines = [[profile(0, false)], [profile(1, false)], [profile(2, false), profile(2, true)]];

		// the bars on the shared stretches
		const barGeo = new THREE.CylinderGeometry(0.018, 0.018, 1, 10);
		const bars = MEET.map(() => {
			const m = new THREE.Mesh(barGeo, glowCore('rose', 1.1));
			m.renderOrder = 7;
			scene.add(m);
			return m;
		});
		const barLbl = MEET.map(() => label([0, 0, 0], '', { className: 'hr-gap' }));
		const names = [t('first hiker', 'کوهنورد اول'), t('second hiker', 'کوهنورد دوم'), t('third hiker', 'کوهنورد سوم')];
		const nameLbl = names.map((s, k) => label([0, 0, 0], s, { className: `${COLOURS[k]} small` }));

		api = {
			update() {
				const f = [0, f2, f3];
				const drifts = story === 'drift';
				const gs = gaps(f, drifts);
				lines.forEach((variants, k) =>
					variants.forEach((v, i) => {
						v.visible = variants.length === 1 || (i === 1) === drifts;
						v.position.y = Y(-f[k]);
					})
				);
				const y = (k: number, d: number) => Y(reading(k, d, drifts) - f[k]);
				MEET.forEach((d, i) => {
					const j = (i + 1) % 3;
					const ya = y(i, d);
					const yb = y(j, j === 0 ? d - 360 : d);
					const ok = Math.abs(gs[i]) < 0.5;
					const p = P(d, (ya + yb) / 2, R + 0.05);
					bars[i].position.copy(p);
					bars[i].scale.set(ok ? 2.6 : 1, ok ? 0.14 : Math.abs(yb - ya), ok ? 2.6 : 1);
					setGlowColor(bars[i], ok ? 'green' : 'rose');
					// beside its bar: outside the ring, and at the front a little further along the trail
					barLbl[i].position.copy(i === 1 ? P(d + 10, (ya + yb) / 2 - (ok ? 0.24 : 0), R + 0.1) : P(d, (ya + yb) / 2, R + 0.58));
					const v = Math.round(gs[i]);
					barLbl[i].set(`<span class="${ok ? 'ok' : 'bad'}">${tex(v > 0 ? `+${v}` : `${v}`)}</span>`);
				});
				[90, 205, 335].forEach((d, k) => nameLbl[k].position.copy(P(d, y(k, d) + (k ? -0.12 : 0.34), R + (k ? 0.72 : 0))));
				invalidate();
			}
		};
		api.update();
		return {
			dispose() {
				api = null;
				unfit();
				cone.dispose();
				coneMat.dispose();
				barGeo.dispose();
			}
		};
	}
	$effect(() => {
		void story;
		void f2;
		void f3;
		api?.update();
	});

	let raf = 0;
	function glide(a: number, b: number) {
		cancelAnimationFrame(raf);
		if (prefersReducedMotion()) {
			[f2, f3] = [a, b];
			return;
		}
		const [a0, b0] = [f2, f3];
		const t0 = performance.now();
		const tick = (now: number) => {
			const s = Math.min(1, (now - t0) / 1100);
			const e = ease(s);
			f2 = a0 + (a - a0) * e;
			f3 = b0 + (b - b0) * e;
			if (s < 1) raf = requestAnimationFrame(tick);
			else [f2, f3] = [a, b];
		};
		raf = requestAnimationFrame(tick);
	}
	onDestroy(() => typeof cancelAnimationFrame !== 'undefined' && cancelAnimationFrame(raf));
	const stop = () => cancelAnimationFrame(raf);

	const term = (v: number, first = false) => {
		const r = Math.round(v);
		return r < 0 ? `-${first ? '' : ' '}${-r}` : `${first ? '' : '+ '}${r}`;
	};
	const metres = (v: number) => t(`${Math.round(v)} m`, `${num(Math.round(v))} متر`);
</script>

<Scene3D
	{setup}
	height={450}
	camera={{ position: [0, 3.35, 7.2], target: [0, -0.38, 0], fov: 38 }}
	controls={{ autoRotate: false, maxPolarAngle: 1.5 }}
	label={t(
		'A ring trail on the rim of a crater lake. Three height profiles float above it, one for each hiker, at different levels because each altimeter has its own zero. Bars on the three shared stretches show how far neighbouring profiles disagree.',
		'مسیری حلقه‌ای روی لبهٔ یک دریاچهٔ آتشفشانی. سه نیمرخِ ارتفاع بالای آن شناورند، یکی برای هر کوهنورد، و چون هر ارتفاع‌سنج صفرِ خودش را دارد در سطح‌های متفاوتی قرار گرفته‌اند. میله‌هایی روی سه بخشِ مشترک نشان می‌دهند که نیمرخ‌های همسایه چقدر اختلاف دارند.'
	)}
/>

<div class="readout ui" aria-live="polite">
	<div class="line">
		<span class="k">{t('Differences, once round the ring', 'اختلاف‌ها، یک دورِ کامل')}</span>
		<span class="sum" class:ok={sum === 0}><TeX tex={`${term(g[0], true)} ${term(g[1])} ${term(g[2])} = ${sum}`} /></span>
	</div>
	<p class:ok={closed === 3} class:bad={sum !== 0 && closed === 2}>
		{#if closed === 3}
			{t(
				'All three gaps are closed: the profiles join into one height map of the whole ring.',
				'هر سه شکاف بسته شد: نیمرخ‌ها به هم پیوستند و نقشهٔ ارتفاعِ کلِ حلقه به دست آمد.'
			)}
		{:else if sum !== 0 && closed === 2}
			{t(
				`Two gaps are closed, and the whole sum, ${DRIFT} metres, has gathered in the third. Close that one, and another opens.`,
				`دو شکاف بسته شد و همهٔ مجموع، یعنی ${num(DRIFT)} متر، در شکافِ سوم جمع شد. آن را که ببندید، یکی دیگر باز می‌شود.`
			)}
		{:else}
			{t(
				'Move a zero: one of the hiker’s two differences grows and the other shrinks by the same amount. The sum does not notice.',
				'یکی از صفرها را جابه‌جا کنید: از دو اختلافِ آن کوهنورد یکی زیاد می‌شود و دیگری به همان اندازه کم. مجموع تکان نمی‌خورد.'
			)}
		{/if}
	</p>
</div>

<Controls>
	<Segmented
		bind:value={story}
		options={[
			{ value: 'honest', label: t('Good altimeters', 'ارتفاع‌سنج‌های سالم') },
			{ value: 'drift', label: t('One that drifts', 'یکی خطا می‌کند') }
		]}
		label={t('Altimeters', 'ارتفاع‌سنج‌ها')}
	/>
	<Button onclick={() => glide(BASE[1], BASE[2])}>{t('Line them up', 'هم‌تراز کردن')}</Button>
	<Button onclick={() => glide(0, 0)}>{t('Start again', 'از نو')}</Button>
</Controls>
<Controls>
	<Slider bind:value={f2} min={0} max={90} step={5} label={t('Second hiker’s zero moves up by', 'صفرِ کوهنورد دوم بالا می‌رود به اندازهٔ')} format={metres} oninput={stop} />
	<Slider bind:value={f3} min={0} max={90} step={5} label={t('Third hiker’s zero moves up by', 'صفرِ کوهنورد سوم بالا می‌رود به اندازهٔ')} format={metres} oninput={stop} />
</Controls>

<style>
	.readout {
		padding: 0.5rem 1.2rem 0.6rem;
		font-size: 0.86rem;
		line-height: 1.55;
	}
	.line {
		display: flex;
		flex-wrap: wrap;
		gap: 0.2rem 0.9rem;
		align-items: baseline;
	}
	.k {
		color: var(--ink-dim);
	}
	.sum {
		color: var(--rose);
		font-size: 1rem;
	}
	.sum.ok {
		color: var(--green);
	}
	p {
		margin: 0.25rem 0 0;
		color: var(--ink-dim);
	}
	p.ok {
		color: var(--green);
	}
	p.bad {
		color: var(--rose);
	}
	:global(.lbl3d.hr-gap) {
		font-size: 0.95rem;
	}
	:global(.lbl3d.hr-gap .ok) {
		color: var(--green);
	}
	:global(.lbl3d.hr-gap .bad) {
		color: var(--rose);
	}
</style>
