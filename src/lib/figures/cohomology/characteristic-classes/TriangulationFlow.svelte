<script lang="ts">
	// The vector field that proves Poincaré–Hopf, on a patch of a triangulated surface: everything
	// flows away from the vertices (sources, index +1), past the middles of the edges (saddles,
	// index −1) and into the middles of the triangles (sinks, index +1). The curves are true
	// streamlines of the downhill flow in lattice.ts. Every vertex has the same surroundings, so one
	// star of streamlines is drawn and repeated.
	import Svg from '$lib/components/svg/Svg.svelte';
	import { t } from '$lib/i18n';
	import { centres, midpoints, streamline, type P } from './lattice';

	const A = 152; // edge length in the drawing
	const W = 640;
	const H = 404;
	const at = ([x, y]: P): P => [A * x, -A * y];
	const f1 = (v: number) => v.toFixed(1);
	const path = (pts: P[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${f1(p[0])} ${f1(p[1])}`).join('');

	// ── one star ──
	const lines = Array.from({ length: 24 }, (_, k) => {
		const s = streamline(((k + 0.5) * Math.PI) / 12);
		return path(s.filter((_, i) => i % 3 === 0 || i === s.length - 1).map(at));
	});
	const piece = (a: P, b: P, da: number, db: number): [P, P] => {
		const [p, q] = [at(a), at(b)];
		const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
		const u: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
		return [
			[p[0] + u[0] * da, p[1] + u[1] * da],
			[q[0] - u[0] * db, q[1] - u[1] * db]
		];
	};
	const toMid = midpoints.map((m) => piece([0, 0], m, 15, 18.5));
	// each vertex answers for three of its six edges, so that no edge is drawn twice
	const toCentre = [0, 1, 2].flatMap((k) => [piece(midpoints[k], centres[k], 17, 14), piece(midpoints[k], centres[(k + 5) % 6], 17, 14)]);

	// ── the lattice in the window ──
	const vertices: P[] = [];
	for (let j = -2; j <= 2; j++)
		for (let i = -4; i <= 4; i++) {
			const x = W / 2 + A * (i + j / 2 - Math.floor(j / 2));
			const y = H / 2 - (A * j * Math.sqrt(3)) / 2;
			if (x > -A && x < W + A && y > -A && y < H + A) vertices.push([x, y]);
		}
	let width = $state(640);
	const narrow = $derived(width > 0 && width < 520);
	// marks are drawn only where the picture has not faded out
	const inside = ([x, y]: P) => Math.abs(x - W / 2) < (narrow ? 178 : 268) && Math.abs(y - H / 2) < 168;
	const plus = (v: P, p: P): P => [v[0] + at(p)[0], v[1] + at(p)[1]];
	const edgeMarks = $derived(vertices.flatMap((v) => [0, 1, 2].map((k) => plus(v, midpoints[k]))).filter(inside));
	const faceMarks = $derived(vertices.flatMap((v) => [0, 1].map((k) => plus(v, centres[k]))).filter(inside));
</script>

<div bind:clientWidth={width}>
	<Svg
		viewBox={narrow ? `${W / 2 - 200} 0 400 ${H}` : `0 0 ${W} ${H}`}
		maxHeight={470}
		label={t(
			'A patch of a triangulated surface with a flow drawn on it: sources at the vertices, saddles at the midpoints of the edges, sinks at the centres of the triangles.',
			'تکه‌ای از یک سطحِ مثلث‌بندی‌شده که جریانی رویش کشیده‌ایم: روی رأس‌ها چشمه، وسطِ یال‌ها زین و وسطِ مثلث‌ها چاه.'
		)}
	>
		<defs>
			<radialGradient id="tf-hill"><stop offset="0" stop-color="#f2c877" stop-opacity="0.34" /><stop offset="1" stop-color="#f2c877" stop-opacity="0" /></radialGradient>
			<radialGradient id="tf-pit"><stop offset="0" stop-color="#8f7bff" stop-opacity="0.42" /><stop offset="1" stop-color="#8f7bff" stop-opacity="0" /></radialGradient>
			<radialGradient id="tf-fade" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate({W / 2} {H / 2}) scale({narrow ? 215 : 330} 214)">
				<stop offset="0.72" stop-color="#fff" /><stop offset="1" stop-color="#000" />
			</radialGradient>
			<mask id="tf-window" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}><rect width={W} height={H} fill="url(#tf-fade)" /></mask>
			<g id="tf-star">
				<circle r={A * 0.42} fill="url(#tf-hill)" />
				<circle cx={at(centres[0])[0]} cy={at(centres[0])[1]} r={A * 0.3} fill="url(#tf-pit)" />
				<circle cx={at(centres[1])[0]} cy={at(centres[1])[1]} r={A * 0.3} fill="url(#tf-pit)" />
				{#each lines as d, k (k)}
					<path {d} class="stream" />
					<path {d} class="run" style="animation-delay:{(-(k * 7) % 24) / 8}s" />
				{/each}
				{#each toMid as [p, q], k (k)}
					<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} class="edge" marker-end="url(#arrow-gold)" />
				{/each}
				{#each toCentre as [p, q], k (k)}
					<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} class="fall" marker-end="url(#arrow-violet)" />
				{/each}
			</g>
		</defs>

		<g mask="url(#tf-window)">
			{#each vertices as [x, y], i (i)}<use href="#tf-star" {x} {y} />{/each}
		</g>

		{#each vertices.filter(inside) as [x, y], i (i)}
			<circle cx={x} cy={y} r="14" fill="#0a0f1c" stroke="var(--gold-bright)" stroke-width="2.2" />
			<text {x} {y} dy="0.36em" text-anchor="middle" class="lab" style="fill:var(--gold-bright)">+1</text>
		{/each}
		{#each edgeMarks as [x, y], i (i)}
			<rect x={x - 12} y={y - 12} width="24" height="24" rx="5" fill="#0a0f1c" stroke="var(--teal)" stroke-width="2" transform="rotate(45 {x} {y})" />
			<text {x} {y} dy="0.36em" text-anchor="middle" class="lab" style="fill:var(--teal)">−1</text>
		{/each}
		{#each faceMarks as [x, y], i (i)}
			<circle cx={x} cy={y} r="13" fill="#1a1838" stroke="var(--violet)" stroke-width="2" />
			<text {x} {y} dy="0.36em" text-anchor="middle" class="lab" style="fill:#d4ccff">+1</text>
		{/each}
	</Svg>
	<div class="legend ui">
		<span><i class="mk src"></i>{t('vertex: source, +1', 'رأس: چشمه، \u2066+1\u2069')}</span>
		<span><i class="mk sad"></i>{t('edge: saddle, −1', 'یال: زین، \u2066−1\u2069')}</span>
		<span><i class="mk snk"></i>{t('face: sink, +1', 'وجه: چاه، \u2066+1\u2069')}</span>
	</div>
</div>

<style>
	.stream {
		fill: none;
		stroke: rgba(214, 205, 255, 0.34);
		stroke-width: 1.1;
	}
	.run {
		fill: none;
		stroke: rgba(255, 244, 214, 0.95);
		stroke-width: 1.7;
		stroke-linecap: round;
		stroke-dasharray: 7 200;
		stroke-dashoffset: 7;
		animation: tf-run 3s linear infinite;
	}
	@keyframes tf-run {
		to {
			stroke-dashoffset: -110;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.run {
			display: none;
		}
	}
	.edge {
		stroke: var(--gold);
		stroke-width: 2.4;
	}
	.fall {
		stroke: var(--violet);
		stroke-width: 2.2;
	}
	.lab {
		font-family: var(--font-ui);
		font-size: 10.5px;
		font-weight: 700;
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.35rem 1.6rem;
		padding: 0.5rem 0.9rem 0.8rem;
		font-size: 0.8rem;
		color: var(--ink-dim);
	}
	.legend span {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
	}
	.mk {
		display: inline-block;
		width: 0.75rem;
		height: 0.75rem;
		border: 2px solid;
		border-radius: 50%;
	}
	.mk.src {
		border-color: var(--gold-bright);
	}
	.mk.sad {
		border-color: var(--teal);
		border-radius: 2px;
		transform: rotate(45deg) scale(0.85);
	}
	.mk.snk {
		border-color: var(--violet);
	}
</style>
