<script lang="ts">
	// Figure: the Hopf fibration S³ → S². Each point of the 2-sphere has a whole
	// circle of S³ above it; stereographic projection draws those circles in
	// space. Circles over one circle of latitude fill a torus; any two are linked.
	// The gold and the teal point of the little base sphere can be dragged: their
	// circles follow, and their linking number, computed on the spot, stays 1.
	import { both } from '$lib/theme';
	import { isFa, num, t } from '$lib/i18n';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import { glowTube, glassMesh, disposeTree } from '$lib/three/materials';
	import { surfaceGeometry } from '$lib/three/surfaces';
	import { fibrePoint, fibrePolyline, basePoint, fibreCurve, linkingNumber } from './hopf';
	import type * as THREE_NS from 'three';

	let perCircle = $state(12);
	let circles = $state(2);
	let showTori = $state(false);
	type Base = { theta: number; phi: number };
	/** the two chosen points of the base sphere (polar angle and longitude) */
	let chosen = $state<[Base, Base]>([
		{ theta: 0.34 * Math.PI, phi: -0.45 },
		{ theta: 0.58 * Math.PI, phi: -2.35 }
	]);
	let api: { rebuild(n: number, c: number, tori: boolean): void; pair(a: Base, b: Base): void } | null = null;

	const SCALE = 0.95;
	const latitudes = (L: number) =>
		L === 0 ? [] : L === 1 ? [0.46 * Math.PI] : Array.from({ length: L }, (_, k) => (0.24 + (0.33 * k) / (L - 1)) * Math.PI);
	const phiOffset = (k: number) => k * 0.37;

	function hsl(h: number, s: number, l: number): [number, number, number] {
		const a = s * Math.min(l, 1 - l);
		const f = (n: number) => {
			const k = (n + h * 12) % 12;
			return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
		};
		return [f(0), f(8), f(4)];
	}
	function fibreColor(k: number, j: number, n: number) {
		const h = (j / n + k * 0.11) % 1;
		const [r, g, b] = hsl(h, 0.72, 0.68);
		return {
			hex: (Math.round(r * 255) << 16) | (Math.round(g * 255) << 8) | Math.round(b * 255),
			css: both(`rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`)
		};
	}

	function setup({ THREE, scene, camera, invalidate }: SceneContext) {
		// on narrow (portrait) screens, step back so the outer circles stay in view
		if (camera.aspect < 1.2) camera.position.multiplyScalar(Math.min(1.9, 1.2 / camera.aspect));
		const curveOf = (theta: number, phi: number) => fibreCurve(THREE, theta, phi, SCALE);
		const torusFn = (theta: number) => (u: number, v: number, t: THREE_NS.Vector3) => {
			const [x, y, z] = fibrePoint(theta, 2 * Math.PI * u, 2 * Math.PI * v);
			t.set(x * SCALE, z * SCALE, y * SCALE);
		};

		// the fibres over the two poles: the flat unit circle, and the vertical axis (a circle through infinity)
		const poles = new THREE.Group();
		poles.add(glowTube(curveOf(0, 0), { color: 0xe6ecff, radius: 0.012, closed: true, halo: false, segments: 160, radialSegments: 6, intensity: 0.6 }));
		poles.add(
			glowTube(new THREE.LineCurve3(new THREE.Vector3(0, -9, 0), new THREE.Vector3(0, 9, 0)), {
				color: 0xe6ecff,
				radius: 0.012,
				halo: false,
				segments: 8,
				radialSegments: 6,
				intensity: 0.6
			})
		);
		scene.add(poles);

		// two highlighted fibres, linked once
		let two = new THREE.Group();
		function pair(a: Base, b: Base) {
			scene.remove(two);
			disposeTree(two);
			two = new THREE.Group();
			two.add(glowTube(curveOf(a.theta, a.phi), { color: 'gold', radius: 0.042, closed: true, segments: 260, haloScale: 3 }));
			two.add(glowTube(curveOf(b.theta, b.phi), { color: 'teal', radius: 0.042, closed: true, segments: 260, haloScale: 3 }));
			scene.add(two);
			invalidate();
		}

		let group = new THREE.Group();
		scene.add(group);

		function rebuild(n: number, c: number, tori: boolean) {
			scene.remove(group);
			disposeTree(group);
			group = new THREE.Group();
			latitudes(c).forEach((theta, k) => {
				for (let j = 0; j < n; j++) {
					const phi = (2 * Math.PI * j) / n + phiOffset(k);
					const col = fibreColor(k, j, n);
					group.add(
						glowTube(curveOf(theta, phi), {
							color: col.hex,
							radius: 0.014,
							closed: true,
							halo: false,
							segments: 150,
							radialSegments: 6,
							intensity: 0.7
						})
					);
				}
				if (tori)
					group.add(
						glassMesh(surfaceGeometry(torusFn(theta), 96, 48), {
							opacity: 0.1,
							grid: [24, 12],
							gridStrength: 0.12,
							rim: 0.35,
							film: 1.2,
							hue: k * 0.15
						})
					);
			});
			scene.add(group);
			invalidate();
		}
		api = { rebuild, pair };
		rebuild(perCircle, circles, showTori);
		pair(chosen[0], chosen[1]);
		return {
			dispose() {
				api = null;
			}
		};
	}

	$effect(() => {
		const n = perCircle;
		const c = circles;
		const tori = showTori;
		api?.rebuild(n, c, tori);
	});
	$effect(() => {
		const [a, b] = chosen;
		api?.pair(a, b);
	});

	// the base sphere, drawn as an inset
	const R = 46;
	const TILT = 0.45; // seen from slightly above, like the 3D view: the north pole leans towards us
	function project(theta: number, phi: number) {
		const [x, y, z] = basePoint(theta, phi);
		const up = z * Math.cos(TILT) + y * Math.sin(TILT);
		const towards = z * Math.sin(TILT) - y * Math.cos(TILT);
		return { x: 60 + R * x, y: 58 - R * up, front: towards > -0.08 };
	}
	/** the point of the front of the sphere under a point of the inset (or the nearest point of its outline) */
	function unproject(px: number, py: number): Base {
		let x = (px - 60) / R;
		let up = (58 - py) / R;
		const m = Math.hypot(x, up);
		if (m > 0.999) [x, up] = [(0.999 * x) / m, (0.999 * up) / m];
		const towards = Math.sqrt(1 - x * x - up * up);
		const z = up * Math.cos(TILT) + towards * Math.sin(TILT);
		const y = up * Math.sin(TILT) - towards * Math.cos(TILT);
		return { theta: Math.acos(Math.max(-1, Math.min(1, z))), phi: Math.atan2(y, x) };
	}
	const baseDots = $derived(
		latitudes(circles).flatMap((theta, k) =>
			Array.from({ length: perCircle }, (_, j) => {
				const phi = (2 * Math.PI * j) / perCircle + phiOffset(k);
				return { ...project(theta, phi), color: fibreColor(k, j, perCircle).css };
			})
		)
	);
	const poleDots = [project(0, 0), project(Math.PI, 0)];
	const pairColors = [both('#f2d08f'), both('#5fd6cf')];
	const pairDots = $derived(chosen.map((c) => project(c.theta, c.phi)));

	let inset: SVGSVGElement | undefined = $state();
	let held = $state<0 | 1 | null>(null);
	/** angle between two points of the base sphere */
	function apart(a: Base, b: Base) {
		const p = basePoint(a.theta, a.phi);
		const q = basePoint(b.theta, b.phi);
		return Math.acos(Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2])));
	}
	/** Move one of the two points; it stays clear of the other one and of the south pole, whose fibre runs through infinity. */
	function move(i: 0 | 1, to: Base) {
		const p = { theta: Math.max(0.12, Math.min(0.8 * Math.PI, to.theta)), phi: to.phi };
		if (apart(p, chosen[1 - i]) < 0.3) return;
		chosen = i === 0 ? [p, chosen[1]] : [chosen[0], p];
	}
	function at(e: PointerEvent): [number, number] {
		const box = inset!.getBoundingClientRect();
		return [((e.clientX - box.left) / box.width) * 120, ((e.clientY - box.top) / box.height) * 124];
	}
	function grab(e: PointerEvent) {
		if (!inset) return;
		const [x, y] = at(e);
		const d = pairDots.map((p) => Math.hypot(p.x - x, p.y - y));
		held = d[0] <= d[1] ? 0 : 1;
		inset.setPointerCapture(e.pointerId);
		e.preventDefault();
		move(held, unproject(x, y));
	}
	function drag(e: PointerEvent) {
		if (held !== null) move(held, unproject(...at(e)));
	}
	function key(e: KeyboardEvent, i: 0 | 1) {
		const step = 0.12;
		const by = { ArrowUp: [-step, 0], ArrowDown: [step, 0], ArrowLeft: [0, -step], ArrowRight: [0, step] }[e.key];
		if (!by) return;
		e.preventDefault();
		move(i, { theta: chosen[i].theta + by[0], phi: chosen[i].phi + by[1] });
	}
	const degrees = (x: number) => Math.round((180 * x) / Math.PI);

	// Gauss's double integral for the two chosen fibres
	const lk = $derived(linkingNumber(fibrePolyline(chosen[0].theta, chosen[0].phi, 150), fibrePolyline(chosen[1].theta, chosen[1].phi, 150)));
</script>

<div class="hopf">
	<Scene3D
		{setup}
		height={480}
		animate
		camera={{ position: [0, 4.6, 7.2], fov: 38 }}
		controls={{ autoRotate: true, autoRotateSpeed: 0.5, zoom: true, minDistance: 4, maxDistance: 18 }}
		label={t(
			'The Hopf fibration: circles in space, each one sitting over a single point of the 2-sphere; circles over a circle of latitude fill a torus, and any two circles are linked',
			'تاربندی هوپف: دایره‌هایی در فضا که هر کدام بالای یک نقطه از کرهٔ دوبعدی نشسته است؛ دایره‌های بالای هر مدار چنبره‌ای را پُر می‌کنند و هر دو دایره به هم حلقه شده‌اند'
		)}
	>
		<div class="inset">
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<svg
				bind:this={inset}
				viewBox="0 0 120 124"
				class:held={held !== null}
				onpointerdown={grab}
				onpointermove={drag}
				onpointerup={() => (held = null)}
				onpointercancel={() => (held = null)}
			>
				<circle cx="60" cy="58" r={R} class="sph" />
				<ellipse cx="60" cy="58" rx={R} ry={R * 0.43} class="eq" />
				{#each baseDots as d, i (i)}
					<circle cx={d.x} cy={d.y} r="2.4" fill={d.color} opacity={d.front ? 0.9 : 0.25} />
				{/each}
				{#each poleDots as d, i (i)}
					<circle cx={d.x} cy={d.y} r="3" fill="#e6ecff" opacity={d.front ? 1 : 0.45} />
				{/each}
				{#each pairDots as d, i (i)}
					<circle
						cx={d.x}
						cy={d.y}
						r="5.2"
						fill={pairColors[i]}
						class="own"
						role="slider"
						tabindex="0"
						aria-valuemin={0}
						aria-valuemax={180}
						aria-valuenow={degrees(chosen[i].theta)}
						aria-label={i === 0
							? t('Gold point of the base sphere: angle from the north pole, in degrees', 'نقطهٔ طلاییِ کرهٔ پایه: زاویه از قطب شمال، به درجه')
							: t('Teal point of the base sphere: angle from the north pole, in degrees', 'نقطهٔ فیروزه‌ایِ کرهٔ پایه: زاویه از قطب شمال، به درجه')}
						onkeydown={(e) => key(e, i as 0 | 1)}
					/>
				{/each}
				<text x="60" y="119" text-anchor="middle" class="cap">{t('the base S²', 'کرهٔ پایه، \u2066S²\u2069')}</text>
			</svg>
		</div>
	</Scene3D>
	<p class="readout ui" aria-live="polite">
		{#if isFa()}
			عدد پیوندیِ دایرهٔ <b class="g">طلایی</b> و دایرهٔ <b class="c">فیروزه‌ای</b>: <strong>{num(Math.round(Math.abs(lk)))}</strong>
		{:else}
			linking number of the <b class="g">gold</b> and the <b class="c">teal</b> circle: <strong>{Math.round(Math.abs(lk))}</strong>
		{/if}
	</p>
	<Controls>
		<Segmented
			bind:value={perCircle}
			label={t('Circles over each latitude', 'تعداد دایره‌های بالای هر مدار')}
			options={[
				{ value: 6, label: t('6 circles', '۶ دایره') },
				{ value: 12, label: num(12) },
				{ value: 24, label: num(24) }
			]}
		/>
		<Stepper bind:value={circles} min={0} max={4} label={t('Latitudes on S²', 'تعداد مدارهای \u2066S²\u2069')} format={(v) => num(v)} />
		<Toggle bind:checked={showTori} label={t('Show the tori they fill', 'نشان دادنِ چنبره‌هایی که پُر می‌کنند')} />
	</Controls>
</div>

<style>
	.inset {
		position: absolute;
		left: 0.8rem;
		top: 0.6rem;
		padding: 0.3rem;
		border-radius: 12px;
		background: rgba(6, 10, 20, 0.55);
		border: 1px solid var(--line-faint);
		backdrop-filter: blur(4px);
	}
	.inset svg {
		display: block;
		width: 132px;
		height: auto;
		touch-action: none;
		cursor: grab;
	}
	.inset svg.held {
		cursor: grabbing;
	}
	.own {
		stroke: #0b1122;
		stroke-width: 1.2;
		outline: none;
	}
	.own:hover,
	.own:focus-visible,
	.held .own {
		stroke: #fff6dc;
	}
	.readout {
		margin: 0;
		padding: 0.6rem 1rem 0.7rem;
		text-align: center;
		font-size: 0.84rem;
		color: var(--ink-dim);
	}
	.readout strong {
		color: var(--ink-bright);
		font-size: 1.05rem;
	}
	.readout .g {
		color: var(--gold-bright);
	}
	.readout .c {
		color: var(--teal);
	}
	.sph {
		fill: rgba(116, 169, 255, 0.08);
		stroke: rgba(191, 228, 255, 0.4);
		stroke-width: 1;
	}
	.eq {
		fill: none;
		stroke: rgba(191, 228, 255, 0.2);
		stroke-dasharray: 2 3;
	}
	.cap {
		font-family: var(--font-ui);
		font-size: 10.5px;
		fill: var(--ink-dim);
		letter-spacing: 0.02em;
	}
</style>
