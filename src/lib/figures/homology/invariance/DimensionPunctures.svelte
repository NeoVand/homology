<script lang="ts">
	// Figure 3.5.9 — remove a point from ℝ, ℝ² and ℝ³. Every remaining point slides along
	// its ray to distance 1 from the puncture, r ↦ r^(1−s), and what is left is a
	// sphere of one dimension less: two points, a circle, a 2-sphere.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import { t } from '$lib/i18n';

	let s = $state(0);
	const at = (r: number) => Math.pow(r, 1 - s);
	const near = 0.16;
	const far = 2.95;
	const shells = [0.3, 0.6, 1.45, 2, 2.6];
	const dirs = Array.from({ length: 20 }, (_, i) => (i * Math.PI) / 10);

	// space: directions spread evenly over the sphere (a golden spiral), seen slightly from above
	const TILT = 0.42;
	const rays3 = Array.from({ length: 34 }, (_, i) => {
		const y = 1 - (2 * (i + 0.5)) / 34;
		const r = Math.sqrt(1 - y * y);
		const a = i * 2.399963;
		const x = r * Math.cos(a);
		const z = r * Math.sin(a);
		return { x, y: y * Math.cos(TILT) - z * Math.sin(TILT), depth: y * Math.sin(TILT) + z * Math.cos(TILT) };
	});
	const CX = 110;
	const CY = 84;
	const U = 27; // pixels for distance 1
	const names = [
		{ tex: '\\R\\setminus\\{0\\}\\simeq S^0', h: '\\tilde H_0 \\cong \\Z', say: () => t('A line without a point shrinks onto two points', 'خطِ بدون یک نقطه روی دو نقطه جمع می‌شود') },
		{ tex: '\\R^2\\setminus\\{0\\}\\simeq S^1', h: '\\tilde H_1 \\cong \\Z', say: () => t('A plane without a point shrinks onto a circle', 'صفحهٔ بدون یک نقطه روی یک دایره جمع می‌شود') },
		{ tex: '\\R^3\\setminus\\{0\\}\\simeq S^2', h: '\\tilde H_2 \\cong \\Z', say: () => t('Space without a point shrinks onto a sphere', 'فضای بدون یک نقطه روی یک کره جمع می‌شود') }
	];
</script>

<div class="three" dir="ltr">
	{#each names as n, d (d)}
		<div class="one">
			<Svg viewBox="0 0 220 226" maxHeight={250} label={n.say()}>
				{#if d === 0}
					{#each [-1, 1] as e (e)}
						<line x1={CX + e * U * at(near)} y1={CY} x2={CX + e * U * at(far)} y2={CY} class="half" />
						{#each shells as r (r)}
							<circle cx={CX + e * U * at(r)} cy={CY} r="2.6" class="bead" />
						{/each}
						<circle cx={CX + e * U} cy={CY} r="6.5" class="core" />
					{/each}
				{:else if d === 1}
					{#each dirs as a (a)}
						{@const [cx, sy] = [U * Math.cos(a), 0.5 * U * Math.sin(a)]}
						<line x1={CX + cx * at(near)} y1={CY + sy * at(near)} x2={CX + cx * at(far)} y2={CY + sy * at(far)} class="ray" />
					{/each}
					{#each shells as r (r)}
						<ellipse cx={CX} cy={CY} rx={U * at(r)} ry={0.5 * U * at(r)} class="shell" />
					{/each}
					<ellipse cx={CX} cy={CY} rx={U} ry={0.5 * U} class="ring" />
				{:else}
					<defs>
						<radialGradient id="dp-ball" cx="38%" cy="32%" r="72%">
							<stop offset="0" stop-color="#fff1d0" stop-opacity="0.6" />
							<stop offset="0.45" stop-color="#f2d08f" stop-opacity="0.24" />
							<stop offset="1" stop-color="#a493ff" stop-opacity="0.14" />
						</radialGradient>
					</defs>
					{#each rays3.filter((q) => q.depth <= 0) as q, i (i)}
						<line x1={CX + U * q.x * at(near)} y1={CY - U * q.y * at(near)} x2={CX + U * q.x * at(far)} y2={CY - U * q.y * at(far)} class="ray back" />
					{/each}
					{#each shells as r (r)}
						<circle cx={CX} cy={CY} r={U * at(r)} class="shell" />
						<ellipse cx={CX} cy={CY} rx={U * at(r)} ry={Math.sin(TILT) * U * at(r)} class="shell thin" />
					{/each}
					<circle cx={CX} cy={CY} r={U} fill="url(#dp-ball)" class="ring" />
					<path d="M {CX - U} {CY} A {U} {Math.sin(TILT) * U} 0 0 0 {CX + U} {CY}" class="equator" />
					{#each rays3.filter((q) => q.depth > 0) as q, i (i)}
						<line x1={CX + U * q.x * at(1)} y1={CY - U * q.y * at(1)} x2={CX + U * q.x * at(far)} y2={CY - U * q.y * at(far)} class="ray" />
					{/each}
				{/if}
				<circle cx={CX} cy={CY} r="4.6" class="gap" />
				<SvgTeX x={CX} y={176} tex={n.tex} size={17} color="var(--ink-bright)" w={200} h={30} />
				<SvgTeX x={CX} y={206} tex={n.h} size={15} color="var(--gold-bright)" w={200} h={26} />
			</Svg>
		</div>
	{/each}
</div>
<Controls>
	<Timeline
		bind:value={s}
		from={t('one point removed', 'یک نقطه برداشته شده')}
		to={t('a sphere', 'یک کره')}
		label={t('Sliding every point along its ray to distance 1', 'لغزاندنِ هر نقطه روی پرتوِ خودش تا فاصلهٔ ۱')}
		duration={2.8}
	/>
</Controls>

<style>
	.three {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.2rem 0.6rem;
		padding: 0.8rem 0.6rem 0.4rem;
	}
	.one {
		flex: 1 1 170px;
		max-width: 250px;
	}
	.half {
		stroke: var(--blue);
		stroke-width: 3.4;
		stroke-linecap: round;
	}
	.bead {
		fill: #cfe0ff;
	}
	.core {
		fill: var(--gold-bright);
		filter: drop-shadow(0 0 5px rgba(244, 215, 156, 0.8));
	}
	.ray {
		stroke: rgba(140, 175, 245, 0.42);
		stroke-width: 1.1;
		stroke-linecap: round;
	}
	.ray.back {
		stroke: rgba(140, 175, 245, 0.18);
	}
	.shell {
		fill: none;
		stroke: rgba(140, 175, 245, 0.34);
		stroke-width: 1.1;
	}
	.shell.thin {
		stroke: rgba(140, 175, 245, 0.17);
	}
	.ring {
		stroke: var(--gold-bright);
		stroke-width: 2.8;
		filter: drop-shadow(0 0 5px rgba(244, 215, 156, 0.7));
	}
	ellipse.ring {
		fill: none;
	}
	.equator {
		fill: none;
		stroke: rgba(244, 215, 156, 0.6);
		stroke-width: 1.3;
	}
	.gap {
		fill: #070b15;
		stroke: var(--rose);
		stroke-width: 2.2;
	}
</style>
