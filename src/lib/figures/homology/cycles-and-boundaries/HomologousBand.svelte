<script lang="ts">
	// Figure 3.1.4 — two loops around a straw. Neither bounds on its own, but
	// together they are the rim of the teal band between them: they are
	// homologous. Play or scrub the second loop along the straw (and wiggle it); the band follows.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { glassMesh, glowTube } from '$lib/three/materials';
	import { cylinder, surfaceGeometry, SurfaceCurve } from '$lib/three/surfaces';
	import { tex } from '$lib/katex/render';
	import { isFa, t } from '$lib/i18n';
	import { bandMaterial, besideRing, fitOnNarrow } from './three-extras';
	import type * as THREE_NS from 'three';

	const VA = 0.1;
	const H = 3.4;
	const RAD = 0.78;
	const WIGGLE = 0.05;

	let vB = $state(0.62);
	let wiggly = $state(true);
	let showBand = $state(true);
	const wiggle = $derived(wiggly ? WIGGLE : 0);
	const atTop = $derived(vB > 0.955 && !wiggly);

	let api = $state.raw<{ set(vB: number, wiggle: number, band: boolean): void } | null>(null);

	function setup(ctx: SceneContext) {
		const { scene, camera, THREE, invalidate, onFrame, beforeRender, reducedMotion, label } = ctx;
		fitOnNarrow(ctx, 0.75);
		const f = cylinder(RAD, H);
		const geo = surfaceGeometry(f, 120, 40);
		scene.add(glassMesh(geo, { opacity: 0.6, grid: [32, 12], hue: 0.86, film: 0.45, tint: 'violet', tintMix: 0.18 }));

		const band = new THREE.Mesh(geo, bandMaterial('teal', 0.56));
		band.renderOrder = 3;
		scene.add(band);
		const U = (band.material as THREE_NS.ShaderMaterial).uniforms;
		U.uA.value = VA;
		U.uFreq.value = 3;

		scene.add(glowTube(new SurfaceCurve(f, (s) => [s, VA], 0.012), { color: 'gold', closed: true, radius: 0.026, segments: 160 }));
		const lblA = label([0, 0, 0], tex('A'), { className: 'gold' });
		const lblB = label([0, 0, 0], tex('B'), { className: 'gold' });

		// loop B is built at v = 0.5, straight and wiggly, and moved along the axis
		const bGroup = new THREE.Group();
		scene.add(bGroup);
		const [straight, wavy] = [0, WIGGLE].map((w) => {
			const tube = glowTube(new SurfaceCurve(f, (s) => [s, 0.5 + w * Math.sin(2 * Math.PI * 3 * s)], 0.012), {
				color: 'gold',
				closed: true,
				radius: 0.026,
				segments: 200
			});
			bGroup.add(tube);
			return tube;
		});

		const target = { vB, wiggle };
		let shown = vB;
		const place = () => {
			const v = Math.min(shown, 0.997 - target.wiggle);
			bGroup.position.y = (v - 0.5) * H;
			U.uB.value = v;
		};
		beforeRender(() => {
			besideRing(camera, RAD + 0.34, (VA - 0.5) * H, lblA.position);
			besideRing(camera, RAD + 0.34, bGroup.position.y, lblB.position);
		});
		onFrame(() => {
			if (Math.abs(target.vB - shown) < 1e-4) return false;
			shown += (target.vB - shown) * (reducedMotion ? 1 : 0.25);
			place();
			return true;
		});

		api = {
			set(v, w, on) {
				target.vB = v;
				target.wiggle = w;
				straight.visible = w === 0;
				wavy.visible = w > 0;
				U.uAmp.value = w;
				U.uOn.value = on ? 1 : 0;
				place();
				invalidate();
			}
		};
		api.set(vB, wiggle, showBand);
		return { dispose: () => (api = null) };
	}

	$effect(() => {
		const v = vB,
			w = wiggle,
			b = showBand;
		api?.set(v, w, b);
	});
</script>

<div class="wrap">
	<Scene3D
		{setup}
		height={440}
		controls={{ autoRotate: false }}
		camera={{ position: [0, 2.1, 6.4], fov: 38 }}
		label={t(
			'A transparent straw (an open cylinder) with two gold loops around it, A near the bottom and B higher up, and the band of straw between them shaded teal.',
			'یک نیِ شفاف (استوانه‌ای که دو سرش باز است) با دو حلقهٔ طلایی دورش، A نزدیکِ پایین و B بالاتر؛ نوارِ بینشان فیروزه‌ای است.'
		)}
	/>

	<div class="readout ui" aria-live="polite">
		<p>
			{#if atTop}
				<span class="badge teal">{t('two ends, one hole', 'دو سر، یک حفره')}</span>
				{#if isFa()}
					حالا <TeX tex="B" /> خودِ سرِ بالاییِ نی است. در ذهنتان <TeX tex="A" /> را هم تا پایین ببرید: <b>دو سرِ</b> نی با هم لبهٔ کلِ دیواره‌اند، یعنی یک حفره که
					از دو سر دیده می‌شود.
				{:else}
					<TeX tex="B" /> is now the top end of the straw. Slide <TeX tex="A" /> to the bottom in your mind, and the two <b>ends</b> together are the rim of
					the whole wall: one hole, seen from two ends.
				{/if}
			{:else}
				<span class="badge gold"><TeX tex={String.raw`A \sim B`} /></span>
				{#if isFa()}
					هیچ‌کدام از این دو حلقه به‌تنهایی مرزِ چیزی روی نی نیست. ولی دو تایی با هم لبهٔ کاملِ نوارِ فیروزه‌ای‌اند:
					<TeX tex={String.raw`\cyc{A} + \cyc{B}`} /> <span class="b">لبهٔ نوار</span> است. پس <TeX tex="A" /> و <TeX tex="B" /> <b>همولوگ</b>‌اند.
				{:else}
					Neither loop bounds anything on the straw. But together they are the whole rim of the teal band:
					<TeX tex={String.raw`\cyc{A} + \cyc{B}`} /> is the <span class="b">rim of the band</span>. So <TeX tex="A" /> and <TeX tex="B" /> are
					<b>homologous</b>.
				{/if}
			{/if}
		</p>
	</div>

	<Controls>
		<Timeline
			bind:value={vB}
			min={0.2}
			max={0.97}
			loop
			duration={4}
			from={t('near A', 'نزدیکِ A')}
			to={t('the top', 'سرِ بالا')}
			label={t('Sliding loop B along the straw', 'سُر دادنِ حلقهٔ B در طول نی')}
		/>
		<Toggle bind:checked={wiggly} label={t('Wiggle B', 'به B موج بدهید')} />
		<Toggle bind:checked={showBand} label={t('Shade the band', 'نوار را رنگ کنید')} />
	</Controls>
</div>

<style>
	.readout {
		padding: 0.3rem 1.2rem 0.6rem;
		font-size: 0.86rem;
		color: var(--ink-dim);
		min-height: 3.6rem;
	}
	.readout p {
		margin: 0;
		line-height: 1.6;
	}
	.readout b {
		color: var(--gold-bright);
	}
	.readout :global(.katex) {
		white-space: nowrap;
	}
	.readout .b {
		color: var(--teal);
	}
	.badge {
		font-size: 0.68rem;
		font-weight: 650;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		padding: 0.15rem 0.5rem;
		border-radius: 999px;
		margin-inline-end: 0.35rem;
	}
	.badge.teal {
		color: var(--teal);
		background: color-mix(in srgb, var(--teal) 15%, transparent);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--teal) 50%, transparent);
	}
	.badge.gold {
		color: var(--gold-bright);
		background: color-mix(in srgb, var(--gold) 15%, transparent);
		text-transform: none;
		letter-spacing: 0;
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--gold) 50%, transparent);
	}
</style>
