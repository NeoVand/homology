<script lang="ts">
	// Figure: a magnetic monopole and the two patches of Wu and Yang. The field lines leave the
	// monopole and cross every sphere around it. The vector potential can be defined on the northern
	// patch and on the southern patch, but not on both at once; on the overlap the two descriptions
	// differ by a phase e^{inφ}. The phase is drawn as an arrow that turns as φ runs east around the
	// equator, sweeping out a ribbon, and on a row of clocks. If n is not a whole number the arrow
	// comes home pointing the wrong way, and the ribbon is torn.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { laidLine, on } from '$lib/three/lay';
	import { glassMesh, glowPoint, glowTube, color } from '$lib/three/materials';
	import { surfaceGeometry, type SurfaceFn } from '$lib/three/surfaces';
	import { tex } from '$lib/katex/render';
	import { num, t } from '$lib/i18n';
	import type * as THREE_NS from 'three';
	import { east, phaseMismatch, phaseTip } from './geometry';
	import { dec } from './say';

	let n = $state(1);
	let free = $state(false);
	const integer = $derived(phaseMismatch(n) < 1e-9);

	const RS = 1.25; // the sphere around the monopole
	const RE = 1.62; // the circle that carries the phase
	const LEN = 0.27; // the length of the arrow
	const TAU = Math.PI * 2;
	const deg = Math.PI / 180;

	let api: { update(): void } | null = null;
	function setup(ctx: SceneContext) {
		const { scene, THREE, invalidate, reducedMotion, label } = ctx;
		// on a narrow (portrait) canvas, step back so the sphere and its band stay in frame
		const unfit = fitCamera(ctx, 1.5, 0.8);
		// the two patches
		const cap =
			(a: number, b: number): SurfaceFn =>
			(u, v, target) => {
				const th = a + (b - a) * v;
				const [x, , z] = east(TAU * u);
				target.set(RS * Math.sin(th) * x, RS * Math.cos(th), RS * Math.sin(th) * z);
			};
		scene.add(glassMesh(surfaceGeometry(cap(0, 112 * deg), 120, 40), { opacity: 0.34, grid: [24, 10], gridStrength: 0.18, tint: 'violet', tintMix: 0.6 }));
		scene.add(glassMesh(surfaceGeometry(cap(68 * deg, 180 * deg), 120, 40), { opacity: 0.34, grid: [24, 10], gridStrength: 0.18, tint: 'teal', tintMix: 0.6 }));
		const ring = (r: number, y: number, o: object) =>
			glowTube(
				new THREE.CatmullRomCurve3(
					Array.from({ length: 128 }, (_, i) => {
						const [x, , z] = east((TAU * i) / 128);
						return new THREE.Vector3(r * x, y, r * z);
					}),
					true
				),
				{ closed: true, segments: 160, halo: false, ...o }
			);
		// the edges of the two patches lie in them, and stop where they stop
		scene.add(laidLine(on(cap(0, 112 * deg)), (x) => [x, 1], { color: 'violet', width: 0.019, n: 180, least: 0.6, hidden: 1.2, border: (_, v) => 1 - v }));
		scene.add(laidLine(on(cap(68 * deg, 180 * deg)), (x) => [x, 0], { color: 'teal', width: 0.019, n: 180, least: 0.6, hidden: 1.2, border: (_, v) => v }));
		scene.add(ring(RE, 0, { color: 'ivory', radius: 0.008 }));
		const tags = [
			label([0, RS + 0.3, 0], tex('U_N'), { className: 'violet' }),
			label([0, -RS - 0.3, 0], tex('U_S'), { className: 'teal' }),
			label([RE + 0.62, -0.16, 0], tex('\\varphi = 0'), { className: 'small' })
		];
		scene.add(glowPoint([0, 0, 0], { color: 'gold', size: 0.1, halo: 10 }));

		const dyn = new THREE.Group();
		scene.add(dyn);
		function clear() {
			for (const c of [...dyn.children]) {
				dyn.remove(c);
				c.traverse((o) => {
					const m = o as THREE_NS.Mesh;
					m.geometry?.dispose();
					(m.material as THREE_NS.Material | undefined)?.dispose?.();
				});
			}
		}
		const cone = (at: THREE_NS.Vector3, dir: THREE_NS.Vector3, r: number, h: number, c: number) => {
			const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), new THREE.MeshBasicMaterial({ color: color(c) }));
			m.position.copy(at);
			m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
			return m;
		};
		/** The arrow of the phase at longitude φ (which may run past 2π). */
		const arrow = (ph: number, color: 'gold' | 'rose' | 'ivory', radius: number) => {
			const [x, , z] = east(ph);
			const a = new THREE.Vector3(RE * x, 0, RE * z);
			const b = new THREE.Vector3(...phaseTip(n, ph, RE, LEN));
			const d = b.clone().sub(a).normalize();
			dyn.add(glowTube(new THREE.LineCurve3(a, b.clone().addScaledVector(d, -0.05)), { color, radius, segments: 1, halo: false, intensity: 1.2, xray: 0.12 }));
			dyn.add(cone(b.clone().addScaledVector(d, -0.03), d, radius * 2.7, 0.08, color === 'gold' ? 0xf2cd87 : color === 'rose' ? 0xf28db6 : 0xfff6dc));
		};
		function update() {
			clear();
			// field lines: their number grows with |n|; they run inwards when n < 0
			const count = Math.round(Math.abs(n) * 14);
			const ga = Math.PI * (3 - Math.sqrt(5));
			const col = n > 0 ? 'gold' : 'blue';
			for (let i = 0; i < count; i++) {
				const y = 1 - (2 * (i + 0.5)) / count;
				const r = Math.sqrt(1 - y * y);
				const d = new THREE.Vector3(r * Math.cos(ga * i), y, r * Math.sin(ga * i));
				const ends = [d.clone().multiplyScalar(0.16), d.clone().multiplyScalar(2.2)];
				if (n < 0) ends.reverse();
				dyn.add(
					glowTube(new THREE.LineCurve3(ends[0], ends[1]), {
						color: col,
						radius: 0.009,
						segments: 1,
						intensity: 0.75,
						haloScale: 2.5,
						xray: 0.1,
						...(reducedMotion ? {} : { flow: 0.7 })
					})
				);
				dyn.add(cone(d.clone().multiplyScalar(1.98), n > 0 ? d : d.clone().negate(), 0.032, 0.11, n > 0 ? 0xf2cd87 : 0x8db8ff));
			}
			// the phase on the overlap: the ribbon swept by the arrow, and the arrow every 15°
			const ribbon: SurfaceFn = (u, v, target) => {
				const [x, , z] = east(TAU * u);
				const [p, q, r] = phaseTip(n, TAU * u, RE, LEN);
				target.set(RE * x + v * (p - RE * x), v * q, RE * z + v * (r - RE * z));
			};
			dyn.add(glassMesh(surfaceGeometry(ribbon, 360, 2), { opacity: 0.6, grid: [0, 0], tint: integer ? 'gold' : 'rose', tintMix: 0.8, brightness: 1.05 }));
			for (let k = 1; k < 24; k++) arrow((TAU * k) / 24, integer ? 'gold' : 'rose', 0.011);
			arrow(0, 'ivory', 0.018);
			if (!integer) arrow(TAU, 'rose', 0.018);
			invalidate();
		}
		api = { update };
		update();
		return {
			dispose() {
				unfit();
				api = null;
				for (const h of tags) h.remove();
			}
		};
	}
	$effect(() => {
		void n;
		api?.update();
	});
	$effect(() => {
		if (!free) n = Math.round(n);
	});

	// ── the same phase on a row of clocks ──
	let width = $state(700);
	const narrow = $derived(width < 480);
	const W = $derived(narrow ? 380 : 640);
	const STEPS = $derived(narrow ? 8 : 16);
	const X = (k: number) => 30 + (k * (W - 60)) / STEPS;
	const clocks = $derived(Array.from({ length: STEPS + 1 }, (_, k) => ({ x: X(k), a: (-n * 360 * k) / STEPS, last: k === STEPS, first: k === 0 })));
	const ticks = ['0', '\\pi/2', '\\pi', '3\\pi/2', '2\\pi'];

	const fmtN = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2)).replace('-', '−');
	// v·sym written the way a person would: iφ, −iφ, 2iφ, 0.45iφ
	const times = (v: number, sym: string) => (v === 0 ? '0' : v === 1 ? sym : v === -1 ? `-${sym}` : `${Number.isInteger(v) ? v : v.toFixed(2)}${sym}`);
	const phaseTeX = $derived(n === 0 ? '1' : `e^{${times(n, 'i\\varphi')}}`);
	const fluxTeX = $derived(n === 0 ? '0' : times(2 * n, '\\pi\\hbar/q'));
	// how far the arrow is from where it started, after one turn
	const off = $derived((((n % 1) + 1) % 1) * 360);
</script>

<div bind:clientWidth={width}>
	<Scene3D
		{setup}
		height={440}
		animate
		camera={{ position: [2.9, 2.1, 4.1], target: [0, 0, 0], fov: 40 }}
		controls={{ autoRotate: true, autoRotateSpeed: -0.35 }}
		label={t(
			'A magnetic monopole at the centre of a sphere, with field lines streaming out. The sphere is covered by a northern and a southern patch which overlap in a band. Around the equator an arrow turns n times, showing the phase that relates the two patches.',
			'یک تک‌قطبیِ مغناطیسی وسطِ کره، با خط‌های میدان که از آن بیرون می‌زنند. وصلهٔ شمالی و وصلهٔ جنوبی کره را می‌پوشانند و در یک نوار هم‌پوشانی دارند. دورِ استوا پیکانی n بار می‌چرخد و فازی را نشان می‌دهد که دو وصله را به هم وصل می‌کند.'
		)}
	/>
	<Svg
		viewBox="0 0 {W} 78"
		maxHeight={104}
		label={t('The phase drawn as an arrow on a row of clocks, from longitude 0 to longitude 2π.', 'فاز، مثل عقربه‌ای روی ردیفی از ساعت‌ها، از طول جغرافیاییِ ۰ تا \u20662π\u2069.')}
	>
		<line x1={X(0)} x2={X(STEPS)} y1="26" y2="26" stroke="rgba(235,229,213,0.25)" />
		{#each clocks as c, k (k)}
			{@const col = c.first ? '#fff6dc' : integer ? 'var(--gold-bright)' : 'var(--rose)'}
			<g transform="translate({c.x} 26)">
				<circle r="14" fill="#0a0f1c" stroke={c.first || c.last ? col : 'rgba(235,229,213,0.3)'} stroke-width={c.first || c.last ? 2 : 1} />
				{#if c.last && !integer}
					<line x2="10" y2="0" stroke="#fff6dc" stroke-width="1.6" stroke-dasharray="2.5 2.5" />
				{/if}
				<g transform="rotate({c.a})">
					<line x2="9.5" y2="0" stroke={col} stroke-width="2.2" stroke-linecap="round" />
					<path d="M6 -3.6 L10.5 0 L6 3.6" fill="none" stroke={col} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
				</g>
			</g>
		{/each}
		{#each ticks as s, i (i)}
			<SvgTeX x={X((i * STEPS) / 4)} y={60} tex={i === 0 ? '\\varphi = 0' : s} size={14} color="var(--ink-dim)" w={60} h={26} />
		{/each}
	</Svg>

	<div class="readout ui" aria-live="polite">
		<div class="row">
			<TeX tex={`g_{NS}(\\varphi) = ${phaseTeX}`} />
			{#if integer}
				<TeX tex={`c_1 = ${n}`} />
				<TeX tex={`4\\pi g = ${fluxTeX}`} />
			{/if}
		</div>
		<div class={integer ? 'ok' : 'bad'}>
			{#if n === 0}
				{t('No monopole: the two patches agree on the overlap, and one potential serves the whole sphere.', 'تک‌قطبی نداریم: دو وصله در هم‌پوشانی فرقی ندارند و یک پتانسیل برای همهٔ کره کافی است.')}
			{:else if integer}
				{t(
					`The arrow makes ${Math.abs(n)} full turn${Math.abs(n) === 1 ? '' : 's'}${n < 0 ? ' backwards' : ''} and comes home as it left, so the two patches fit together. The Chern number is ${fmtN(n)}.`,
					`پیکان ${Math.abs(n) === 1 ? 'یک' : num(Math.abs(n))} دورِ کامل ${n < 0 ? 'برعکس ' : ''}می‌زند و همان‌طور که رفته بود برمی‌گردد؛ پس دو وصله با هم جور می‌شوند. عدد چرن ${dec(n, 0)} است.`
				)}
			{:else}
				{t(
					`After one trip around the equator the arrow is ${off.toFixed(0)}° away from where it started: the phase has two values at one point. Quantum mechanics forbids this charge.`,
					`پیکان بعد از یک دور گشتن روی استوا \u2066${num(off.toFixed(0))}°\u2069 با جای اولش فاصله دارد: فاز در یک نقطه دو مقدار دارد. مکانیک کوانتومی چنین باری را قبول نمی‌کند.`
				)}
			{/if}
		</div>
	</div>

	<Controls>
		<Slider bind:value={n} min={-3} max={3} step={free ? 0.05 : 1} format={(v) => fmtN(v)}>
			{#snippet labelSnippet()}<TeX tex="n" />{/snippet}
		</Slider>
		<Toggle bind:checked={free} label={t('Let n be any number', 'n هر عددی باشد')} />
	</Controls>
</div>

<style>
	.readout {
		padding: 0.4rem 1.2rem 0.8rem;
		display: grid;
		gap: 0.4rem;
		font-size: 0.86rem;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1.8rem;
		color: var(--ink-bright);
	}
	.ok {
		color: var(--ink);
	}
	.bad {
		color: var(--rose);
	}
</style>
