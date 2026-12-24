<script lang="ts">
	// S¹ × S¹: a point of the torus is an ordered pair of points, one on each circle.
	// Turn the two dials; the gold circle (θ varies) and the teal circle (φ varies)
	// are the "row" and "column" through the chosen pair, exactly as in the grid A × B.
	// The little square beside the dials is that grid: θ across, φ up. As everywhere in
	// the book, across (gold) goes round the tube and up (teal) round the hole. The φ dial
	// is the torus seen from above, so its knob and the point move together.
	import * as THREE from 'three';
	import Scene3D, { type SceneContext, type LabelHandle } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import { glassMesh, glowTube, glowPoint, disposeTree } from '$lib/three/materials';
	import { torus, surfaceGeometry, SurfaceCurve } from '$lib/three/surfaces';
	import { tex } from '$lib/katex/render';
	import { t, num } from '$lib/i18n';

	let theta = $state(48); // degrees, on the first circle, round the tube (upper, outer side)
	let phi = $state(300); // degrees, on the second circle, round the hole (270° faces the camera)

	let api: { set(th: number, ph: number): void } | null = null;

	function setup(ctx: SceneContext) {
		const { scene, invalidate, label, camera, container } = ctx;
		if (container.clientWidth < 520) {
			// phones: widen the view so the whole torus fits
			camera.fov = 54;
			camera.updateProjectionMatrix();
		}
		const f = torus(1.6, 0.62);
		scene.add(glassMesh(surfaceGeometry(f, 160, 64), { opacity: 0.55, grid: [36, 16], gridStrength: 0.22 }));

		let rowTube: THREE.Object3D | null = null;
		let colTube: THREE.Object3D | null = null;
		const dot = glowPoint([0, 0, 0], { color: 'ivory', size: 0.08 });
		scene.add(dot);
		const lbl: LabelHandle = label([0, 0, 0], '', {});
		const p = new THREE.Vector3();
		const nrm = new THREE.Vector3();

		function set(th: number, ph: number) {
			const u = 1 - ph / 360; // anticlockwise as the camera sees it from above
			const v = th / 360;
			for (const old of [rowTube, colTube]) {
				if (old) {
					scene.remove(old);
					disposeTree(old);
				}
			}
			rowTube = glowTube(new SurfaceCurve(f, (s) => [u, s], 0.014), { color: 'gold', closed: true, radius: 0.026, segments: 90 });
			colTube = glowTube(new SurfaceCurve(f, (s) => [s, v], 0.014), { color: 'teal', closed: true, radius: 0.026, segments: 180 });
			scene.add(rowTube, colTube);
			f(u, v, p);
			dot.position.copy(p);
			// put the label just outside the surface
			const R = 1.6;
			nrm.set(Math.cos(2 * Math.PI * u), 0, Math.sin(2 * Math.PI * u));
			const out = new THREE.Vector3().copy(p).sub(nrm.clone().multiplyScalar(R)).normalize();
			lbl.position.copy(p).addScaledVector(out, 0.5);
			lbl.position.y += 0.16;
			lbl.normal = out;
			lbl.set(tex(String.raw`(\theta,\varphi)`));
			invalidate();
		}
		api = { set };
		set(theta, phi);
		return { dispose: () => (api = null) };
	}

	$effect(() => {
		const th = theta;
		const ph = phi;
		api?.set(th, ph);
	});

	// ── dials ──
	function dialPointer(e: PointerEvent, which: 'theta' | 'phi') {
		const el = e.currentTarget as SVGSVGElement;
		if (e.type === 'pointerdown') el.setPointerCapture(e.pointerId);
		if (e.type === 'pointermove' && !el.hasPointerCapture(e.pointerId)) return;
		const r = el.getBoundingClientRect();
		const x = e.clientX - (r.left + r.width / 2);
		const y = e.clientY - (r.top + r.height / 2);
		let deg = (Math.atan2(-y, x) * 180) / Math.PI;
		if (deg < 0) deg += 360;
		if (which === 'theta') theta = Math.round(deg) % 360;
		else phi = Math.round(deg) % 360;
	}
	function dialKey(e: KeyboardEvent, which: 'theta' | 'phi') {
		const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 5 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -5 : 0;
		if (!d) return;
		e.preventDefault();
		if (which === 'theta') theta = (theta + d + 360) % 360;
		else phi = (phi + d + 360) % 360;
	}
	// ── the square of all pairs (θ, φ) ──
	const S = 64; // its side
	function squarePointer(e: PointerEvent) {
		const el = e.currentTarget as SVGSVGElement;
		if (e.type === 'pointerdown') el.setPointerCapture(e.pointerId);
		if (e.type === 'pointermove' && !el.hasPointerCapture(e.pointerId)) return;
		const r = el.getBoundingClientRect();
		const along = (v: number) => Math.max(0, Math.min(359, Math.round(((v * 80 - (80 - S) / 2) / S) * 360)));
		theta = along((e.clientX - r.left) / r.width);
		phi = along((r.bottom - e.clientY) / r.height);
	}
	function squareKey(e: KeyboardEvent) {
		dialKey(e, e.key === 'ArrowLeft' || e.key === 'ArrowRight' ? 'theta' : 'phi');
	}
	const across = $derived(-S / 2 + (theta / 360) * S);
	const up = $derived(S / 2 - (phi / 360) * S);
	const rad = (d: number) => (d * Math.PI) / 180;
</script>

<div class="tp">
	<Scene3D
		{setup}
		height={400}
		controls={{ autoRotate: false }}
		camera={{ position: [0, 3.4, 5.6], target: [0, -0.1, 0] }}
		animate
		label={t(
			'A torus. A gold circle and a teal circle cross at one bright point, which corresponds to a pair of angles (theta, phi).',
			'یک چنبره. دایره‌ای طلایی و دایره‌ای فیروزه‌ای در نقطه‌ای روشن از هم می‌گذرند؛ این نقطه متناظر با یک زوج زاویه، تتا و فی، است.'
		)}
	/>
	<Controls align="center">
		<div class="row">
			{#each [{ k: 'theta' as const, v: theta, c: 'var(--gold-bright)', sym: '\\theta', name: t('around the tube', 'دور لوله') }, { k: 'phi' as const, v: phi, c: 'var(--teal)', sym: '\\varphi', name: t('around the hole', 'دور حفره') }] as d (d.k)}
				<div class="dial">
					<svg
						viewBox="-40 -40 80 80"
						width="84"
						height="84"
						role="slider"
						tabindex="0"
						aria-label={t('angle', 'زاویهٔ') + ' ' + d.name}
						aria-valuemin={0}
						aria-valuemax={359}
						aria-valuenow={d.v}
						onpointerdown={(e) => dialPointer(e, d.k)}
						onpointermove={(e) => dialPointer(e, d.k)}
						onkeydown={(e) => dialKey(e, d.k)}
					>
						<circle r="28" class="track" style="stroke:{d.c}" />
						<line x1="0" y1="0" x2="28" y2="0" class="zero" />
						<line x1="0" y1="0" x2={28 * Math.cos(rad(d.v))} y2={-28 * Math.sin(rad(d.v))} class="spoke" />
						<circle cx={28 * Math.cos(rad(d.v))} cy={-28 * Math.sin(rad(d.v))} r="7" class="knob" style="fill:{d.c}" />
					</svg>
					<span class="tx">{@html tex(`${d.sym} = ${d.v}^\\circ`)}</span>
					<span class="nm">{d.name}</span>
				</div>
			{/each}
			<div class="dial">
				<svg
					viewBox="-40 -40 80 80"
					width="84"
					height="84"
					role="slider"
					tabindex="0"
					aria-label={t('the pair of angles as a point of a square, theta across and phi up', 'زوجِ زاویه‌ها به شکل نقطه‌ای از یک مربع: تتا در راستای افقی و فی در راستای عمودی')}
					aria-valuenow={theta}
					aria-valuetext={t(`${theta}°, ${phi}°`, `${num(theta)} درجه و ${num(phi)} درجه`)}
					onpointerdown={squarePointer}
					onpointermove={squarePointer}
					onkeydown={squareKey}
				>
					<rect x={-S / 2} y={-S / 2} width={S} height={S} rx="3" class="square" />
					<line x1={-S / 2} x2={S / 2} y1={up} y2={up} class="line gold" />
					<line x1={across} x2={across} y1={-S / 2} y2={S / 2} class="line teal" />
					<circle cx={across} cy={up} r="4.6" class="point" />
				</svg>
				<span class="tx">{@html tex(String.raw`(\theta,\varphi)`)}</span>
				<span class="nm">{t('the pair', 'زوج')}</span>
			</div>
		</div>
	</Controls>
</div>

<style>
	.row {
		display: flex;
		justify-content: center;
		gap: 0.4rem 2.6rem;
	}
	.dial {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 6.6rem;
		text-align: center;
	}
	@container figure (max-width: 30rem) {
		.row {
			gap: 0.2rem;
		}
	}
	.dial svg {
		cursor: grab;
		touch-action: none;
		overflow: visible;
	}
	.dial svg:focus {
		outline: none;
	}
	.dial svg:focus-visible :is(.track, .square) {
		stroke-width: 3.5;
	}
	.track {
		fill: rgba(255, 255, 255, 0.03);
		stroke-width: 2.2;
	}
	.zero {
		stroke: rgba(235, 229, 213, 0.22);
		stroke-width: 1;
		stroke-dasharray: 2 3;
	}
	.square {
		fill: rgba(255, 255, 255, 0.03);
		stroke: rgba(200, 192, 170, 0.45);
		stroke-width: 1.4;
	}
	.line {
		stroke-width: 2.2;
	}
	.line.gold {
		stroke: var(--gold-bright);
	}
	.line.teal {
		stroke: var(--teal);
	}
	.point {
		fill: #fffdf6;
		stroke: #060912;
		stroke-width: 1.2;
		filter: drop-shadow(0 0 5px rgba(255, 250, 230, 0.9));
	}
	.spoke {
		stroke: rgba(235, 229, 213, 0.35);
		stroke-width: 1.2;
	}
	.knob {
		stroke: #060912;
		stroke-width: 1.5;
		filter: drop-shadow(0 0 6px rgba(255, 255, 255, 0.35));
	}
	.tx {
		color: var(--ink-bright);
		font-size: 1rem;
	}
	.nm {
		font-size: 0.72rem;
		color: var(--ink-faint);
		letter-spacing: 0.06em;
	}
</style>
