<script lang="ts">
	// Figure: the map f(z) = zᵏ from a circle X to a circle Y. A point going once
	// round X has an image going k times round Y: chains push forward,
	// f_*[S¹] = k[S¹]. A fence on Y pulls back to |k| fences on X: measurements
	// pull back, f*[φ] = k[φ]. Chains are gold, measurements teal, and the two
	// arrows point opposite ways.
	import { onMount } from 'svelte';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { t } from '$lib/i18n';

	let k = $state(2);
	let fenceAngle = $state(0.9); // radians, on Y
	let playing = $state(true);
	let s = $state(0.15); // position of the moving point, in turns
	let reduced = false;

	const L = { x: 150, y: 175, r: 92 };
	const R = { x: 490, y: 175, r: 92 };
	const at = (c: { x: number; y: number; r: number }, a: number, rr = c.r): [number, number] => [c.x + rr * Math.cos(a), c.y - rr * Math.sin(a)];

	// preimages of the fence under θ ↦ kθ: angles (θ + 2πj)/k
	const pre = $derived(k === 0 ? [] : Array.from({ length: Math.abs(k) }, (_, j) => (fenceAngle + 2 * Math.PI * j) / k));
	const imgAngle = $derived(k * 2 * Math.PI * s);

	let host: HTMLDivElement;
	onMount(() => {
		reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduced) playing = false;
		let raf = 0;
		let last = 0;
		let visible = false;
		const loop = (now: number) => {
			const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
			last = now;
			if (playing) s = (s + dt / 7) % 1;
			raf = visible ? requestAnimationFrame(loop) : 0;
		};
		const io = new IntersectionObserver(([e]) => {
			visible = e.isIntersecting;
			if (visible && !raf) {
				last = 0;
				raf = requestAnimationFrame(loop);
			}
		});
		io.observe(host);
		return () => {
			io.disconnect();
			cancelAnimationFrame(raf);
		};
	});

	// drag the fence round Y
	let dragging = false;
	function angleFrom(e: PointerEvent) {
		const svg = (e.currentTarget as SVGElement).ownerSVGElement ?? (e.currentTarget as SVGSVGElement);
		const pt = svg.createSVGPoint();
		pt.x = e.clientX;
		pt.y = e.clientY;
		const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
		return Math.atan2(-(p.y - R.y), p.x - R.x);
	}
	function down(e: PointerEvent) {
		dragging = true;
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
		e.preventDefault();
	}
	function move(e: PointerEvent) {
		if (!dragging) return;
		let a = angleFrom(e);
		if (k === 0 && Math.abs(a) < 0.08) a = a < 0 ? -0.08 : 0.08; // keep the fence off the image point of z ↦ 1
		fenceAngle = a;
	}
	function up() {
		dragging = false;
	}
	function key(e: KeyboardEvent) {
		if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') fenceAngle -= 0.1;
		if (e.key === 'ArrowRight' || e.key === 'ArrowUp') fenceAngle += 0.1;
	}

	const mult = (x: string) => (k === 0 ? '0' : `${k === 1 ? '' : k === -1 ? '-' : k}${x}`);
	const fwd = $derived(`f_*[S^1] = ${mult('[S^1]')}`);
	const back = $derived(`f^*[\\varphi] = ${mult('[\\varphi]')}`);
	const pairing = $derived(
		`\\langle f^*\\varphi, [S^1] \\rangle = ${k} = \\langle \\varphi, f_*[S^1] \\rangle`
	);
	const tick = (c: { x: number; y: number; r: number }, a: number, len = 16) => {
		const [x1, y1] = at(c, a, c.r - len);
		const [x2, y2] = at(c, a, c.r + len);
		return { x1, y1, x2, y2 };
	};
	const tf = $derived(tick(R, fenceAngle, 20));
	const handle = $derived(at(R, fenceAngle, R.r + 20));
	// On a narrow plate the drawing is scaled down; scale its labels up (kz ≥ 1) so they stay readable.
	let width = $state(600);
	const kz = $derived(Math.min(1.7, Math.max(1, (0.9 * 600) / (width || 600))));
	const phiAt = $derived(at(R, fenceAngle, R.r + 42 + 8 * (kz - 1)));
	const P = $derived(at(L, 2 * Math.PI * s));
	const Q = $derived(at(R, imgAngle));
	const zAt = $derived(at(L, 2 * Math.PI * s, L.r + 17 + 6 * (kz - 1)));
	const fzAt = $derived(at(R, imgAngle, R.r - 28 - 14 * (kz - 1)));
	const preTicks = $derived(pre.map((a) => ({ bar: tick(L, a), lab: at(L, a, L.r - 32 - 8 * (kz - 1)) })));
</script>

<div class="cv" bind:this={host} bind:clientWidth={width}>
	<Svg
		viewBox={kz > 1.2 ? '20 6 600 358' : '20 34 600 282'}
		maxHeight={340}
		label={t(
			'A map from a circle X to a circle Y that wraps around k times; chains are pushed forward from X to Y, and a fence on Y is pulled back to X',
			'نگاشتی از دایرهٔ X به دایرهٔ Y که k بار دورش می‌پیچد؛ زنجیرها از X به Y جلو می‌روند و پرچینِ روی Y به X برمی‌گردد'
		)}
	>
		<!-- the two circles, named at their centres -->
		<circle cx={L.x} cy={L.y} r={L.r} class="circ" />
		<circle cx={R.x} cy={R.y} r={R.r} class="circ" />
		<SvgTeX x={L.x} y={L.y} tex="X" size={22 * kz} color="var(--ink-dim)" w={60 * kz} h={34 * kz} />
		<SvgTeX x={R.x} y={R.y} tex="Y" size={22 * kz} color="var(--ink-dim)" w={60 * kz} h={34 * kz} />

		<!-- forward arrow (chains) and backward arrow (measurements) -->
		<path d="M 266 140 C 302 112, 338 112, 374 140" class="arr gold" marker-end="url(#arrow-gold)" />
		<SvgTeX x={320} y={72 - 6 * (kz - 1)} tex={`\\theta \\mapsto ${k === 1 ? '' : k === -1 ? '-' : k}${k === 0 ? '' : '\\theta'}`} size={16 * kz} color="var(--gold-bright)" w={140 * kz} h={28 * kz} />
		<!-- on a phone the two captions sit above and below the whole drawing, where there is room for larger text -->
		<text x="320" y={kz > 1.2 ? 24 : 100} class="mini" class:big={kz > 1.2}>{t('chains push forward', 'زنجیرها جلو می‌روند')}</text>
		<path d="M 374 212 C 338 240, 302 240, 266 212" class="arr teal" marker-end="url(#arrow-teal)" />
		<text x="320" y={kz > 1.2 ? 352 : 258} class="mini" class:big={kz > 1.2}>{t('measurements pull back', 'اندازه‌گیری‌ها برمی‌گردند')}</text>
		<SvgTeX x={320} y={282 + 2 * (kz - 1)} tex={'f^{*}'} size={17 * kz} color="var(--teal)" w={60 * kz} h={28 * kz} />

		<!-- the pulled-back fences on X, each with the sign of its crossing -->
		{#each preTicks as { bar, lab }, j (j)}
			<line x1={bar.x1} y1={bar.y1} x2={bar.x2} y2={bar.y2} class="fence" />
			<text x={lab[0]} y={lab[1]} class="sign" class:neg={k < 0} style="font-size:{14 * kz}px">{k > 0 ? '+1' : '−1'}</text>
		{/each}

		<!-- the fence on Y, draggable -->
		<line x1={tf.x1} y1={tf.y1} x2={tf.x2} y2={tf.y2} class="fence" />
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<circle
			cx={handle[0]}
			cy={handle[1]}
			r={10 * Math.min(kz, 1.4)}
			class="handle"
			role="slider"
			tabindex="0"
			aria-label={t('Position of the fence on Y, in degrees', 'جای پرچین روی Y، برحسبِ درجه')}
			aria-valuenow={Math.round((fenceAngle * 180) / Math.PI)}
			onpointerdown={down}
			onpointermove={move}
			onpointerup={up}
			onpointercancel={up}
			onkeydown={key}
		/>
		<SvgTeX x={phiAt[0]} y={phiAt[1]} tex={'\\varphi'} size={17 * kz} color="var(--teal)" w={30 * kz} h={26 * kz} />

		<!-- the moving point and its image -->
		<circle cx={P[0]} cy={P[1]} r="7" class="pt" />
		<circle cx={Q[0]} cy={Q[1]} r="7" class="pt" />
		<SvgTeX x={zAt[0]} y={zAt[1]} tex="z" size={15 * kz} color="var(--gold-bright)" w={30 * kz} h={24 * kz} />
		<SvgTeX x={fzAt[0]} y={fzAt[1]} tex="f(z)" size={15 * kz} color="var(--gold-bright)" w={60 * kz} h={24 * kz} />
	</Svg>
</div>
<Controls>
	<div class="row">
		<span class="ui lbl">{t('How many times round: k', 'چند بار دور بزند: k')}</span>
		<Segmented
			bind:value={k}
			options={[
				{ value: -1, label: '\u2066−1\u2069' },
				{ value: 0, label: '0' },
				{ value: 1, label: '1' },
				{ value: 2, label: '2' },
				{ value: 3, label: '3' }
			]}
			label={t('How many times the map wraps', 'نگاشت چند بار دور می‌پیچد')}
		/>
		<Toggle bind:checked={playing} label={t('Move the point', 'نقطه راه بیفتد')} />
	</div>
	<div class="read">
		<span class="gold"><TeX tex={fwd} /></span>
		<span class="teal"><TeX tex={back} /></span>
		<span class="pair"><TeX tex={pairing} /></span>
	</div>
</Controls>

<style>
	.cv {
		padding: 0.4rem 0.6rem 0.2rem;
	}
	.circ {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 3;
		opacity: 0.85;
	}
	.arr {
		fill: none;
		stroke-width: 2.2;
	}
	.arr.gold {
		stroke: var(--gold-bright);
	}
	.arr.teal {
		stroke: var(--teal);
	}
	.mini {
		font-family: var(--font-ui);
		font-size: 12px !important;
		fill: var(--ink-dim) !important;
		text-anchor: middle;
	}
	.mini.big {
		font-size: 20px !important;
	}
	.fence {
		stroke: var(--teal);
		stroke-width: 3.6;
		stroke-linecap: round;
	}
	.sign {
		font-family: var(--font-ui);
		font-weight: 700;
		fill: var(--ink-bright) !important;
		text-anchor: middle;
		dominant-baseline: central;
		direction: ltr;
	}
	.sign.neg {
		fill: var(--rose) !important;
	}
	.handle {
		fill: rgba(95, 214, 207, 0.22);
		stroke: var(--teal);
		stroke-width: 1.5;
		cursor: grab;
		touch-action: none;
	}
	.handle:focus-visible {
		outline: none;
		stroke-width: 3;
	}
	.pt {
		fill: #fff3d6;
		filter: drop-shadow(0 0 6px rgba(242, 208, 143, 0.95));
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1rem;
		width: 100%;
	}
	.lbl {
		font-size: 0.8rem;
		color: var(--ink-dim);
	}
	.read {
		width: 100%;
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1.6rem;
		border-top: 1px solid var(--line-faint);
		padding-top: 0.6rem;
		font-size: 1rem;
	}
	.gold {
		color: var(--gold-bright);
	}
	.teal {
		color: var(--teal);
	}
	.pair {
		color: var(--ink-bright);
	}
</style>
