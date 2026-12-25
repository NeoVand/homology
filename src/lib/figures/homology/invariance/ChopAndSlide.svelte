<script lang="ts">
	// Figure 3.5.4 — why triangulations miss nothing. A wiggly loop in a triangulated
	// ring is cut where its nearest corner changes; then every point slides, inside its
	// own triangle, towards that corner, and the loop comes to rest on the edges.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import { ShuffleIcon } from '$lib/icons';
	import { num, t } from '$lib/i18n';
	import { windingNumber } from './maps';
	import { chainOfWalk, cornerWalk, latticeRing, locate, nearest, slid, wigglyLoop, type Placed, type Pt } from './singular';

	const CX = 230;
	const CY = 178;
	const STEP = 62;
	const R = latticeRing(CX, CY, STEP);

	let kind = $state<'round' | 'not'>('round');
	const round = $derived(kind === 'round');
	let seed = $state(5);
	let s = $state(0);

	const loop = $derived(wigglyLoop(CX, CY, STEP, round, seed));
	const placed = $derived(loop.map((p) => locate(R, p)!) as Placed[]);
	const walk = $derived(cornerWalk(placed));
	const chain = $derived([...chainOfWalk(walk)].map(([k, c]) => ({ e: k.split(',').map(Number) as [number, number], c })));
	const power = $derived(1 / (1 - 0.985 * s));
	const now = $derived(s === 0 ? loop : placed.map((q) => slid(R, q, power)));
	const done = $derived(s > 0.985);

	const line = (ps: Pt[]) => ps.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
	const at = (ids: readonly number[]) => line(ids.map((i) => R.points[i]));

	/** the pieces of the loop, one for each stretch with the same nearest corner */
	const pieces = $derived.by(() => {
		const n = placed.length;
		const near = placed.map(nearest);
		let start = near.findIndex((v, i) => v !== near[(i + n - 1) % n]);
		if (start < 0) return [{ corner: near[0], from: 0, to: n }];
		const out: { corner: number; from: number; to: number }[] = [];
		for (let k = 0; k < n; k++) {
			const i = (start + k) % n;
			const last = out[out.length - 1];
			if (!last || last.corner !== near[i]) out.push({ corner: near[i], from: start + k, to: start + k + 1 });
			else last.to = start + k + 1;
		}
		return out;
	});
	const drawn = $derived(
		pieces.map((p, k) => {
			const n = now.length;
			const pts: Pt[] = [];
			for (let i = p.from; i <= p.to; i++) pts.push(now[i % n]);
			return { pts: line(pts), cut: now[p.from % n], tone: k % 2 };
		})
	);

	/** the triangles the final cycle bounds, when it goes round no hole */
	const filled = $derived(
		round
			? []
			: R.triangles.filter((tri) => {
					const c = [0, 1].map((k) => tri.reduce((a, i) => a + R.points[i][k], 0) / 3) as Pt;
					return walk.length > 2 && windingNumber(walk.map((i) => R.points[i]), c) !== 0;
				})
	);

	const said = $derived.by(() => {
		if (s < 0.015)
			return t(
				`A singular cycle that ignores the triangulation. Cut it wherever its nearest corner changes: ${pieces.length} pieces.`,
				`یک دورِ تکین که کاری به مثلث‌بندی ندارد. هر جا که نزدیک‌ترین گوشه عوض می‌شود، حلقه را ببُرید: ${num(pieces.length)} تکه.`
			);
		if (!done)
			return t(
				'Every point slides towards the nearest corner of its own triangle. No point leaves its triangle, so nothing jumps across the hole.',
				'هر نقطه به طرفِ نزدیک‌ترین گوشهٔ مثلثِ خودش سُر می‌خورد. هیچ نقطه‌ای از مثلثش بیرون نمی‌رود، پس چیزی از روی حفره رد نمی‌شود.'
			);
		if (!chain.length)
			return t(
				'Everything has cancelled: the loop has become 0. It went round no hole, so that is as it should be.',
				'همه‌چیز با هم خط خورد و از حلقه ۰ ماند. حلقه دورِ حفره نمی‌گشت، پس باید هم همین‌طور می‌شد.'
			);
		if (!round)
			return t(
				`A cycle made of ${chain.length} edges. It bounds the teal triangles, so no hole has been invented.`,
				`دوری با ${num(chain.length)} یال. مرزِ مثلث‌های فیروزه‌ای است، پس حفره‌ای از خودمان درنیاورده‌ایم.`
			);
		return t(
			`A simplicial cycle made of ${chain.length} edges, homologous to the loop we began with. The hole has not been lost.`,
			`یک دورِ سادکی با ${num(chain.length)} یال، همولوگ با حلقه‌ای که با آن شروع کردیم. حفره گم نشده است.`
		);
	});
	function chevron(a: Pt, b: Pt, size = 6.5): string {
		const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
		const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
		const [ux, uy] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
		return `M ${m[0] - ux * size - uy * size * 0.8} ${m[1] - uy * size + ux * size * 0.8} L ${m[0] + ux * size * 0.6} ${m[1] + uy * size * 0.6} L ${m[0] - ux * size + uy * size * 0.8} ${m[1] - uy * size - ux * size * 0.8}`;
	}
</script>

<div class="chop">
	<Svg viewBox="28 6 404 344" maxHeight={420} label={t('A triangulated ring with a wiggly loop that slides onto its edges', 'یک تاجِ مثلث‌بندی‌شده و حلقه‌ای کج‌وکوله که سُر می‌خورد و روی یال‌ها می‌نشیند')}>
		{#each R.triangles as tri, i (i)}
			<polygon points={at(tri)} class="tri" />
		{/each}
		{#each filled as tri, i (i)}
			<polygon points={at(tri)} class="fill" class:show={done} />
		{/each}
		<polygon points={at(R.inner)} class="hole" />
		{#if s > 0}<polygon points={line(loop)} class="ghost" />{/if}
		{#if !done}
			{#each drawn as p, i (i)}
				<polyline points={p.pts} class="piece" class:odd={p.tone} />
			{/each}
			{#if pieces.length > 1}
				{#each drawn as p, i (i)}
					<circle cx={p.cut[0]} cy={p.cut[1]} r="3.1" class="cut" style="opacity:{1 - s}" />
				{/each}
			{/if}
		{:else}
			{#each chain as { e, c } (e.join())}
				{@const a = R.points[e[c > 0 ? 0 : 1]]}
				{@const b = R.points[e[c > 0 ? 1 : 0]]}
				<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} class="edge" />
				<path d={chevron(a, b)} class="chev" />
			{/each}
		{/if}
		{#each R.points as p, i (i)}
			<circle cx={p[0]} cy={p[1]} r={walk.includes(i) ? 4.6 : 3} class="dot" class:on={walk.includes(i)} />
		{/each}
	</Svg>
	<p class="said" aria-live="polite">{said}</p>
</div>
<Controls>
	<Segmented
		bind:value={() => kind, (v) => ((kind = v), (s = 0))}
		label={t('Which loop', 'کدام حلقه')}
		options={[
			{ value: 'round', label: t('Round the hole', 'دورِ حفره') },
			{ value: 'not', label: t('Not round it', 'کنارِ حفره') }
		]}
	/>
	<Button icon={ShuffleIcon} onclick={() => ((seed += 1), (s = 0))}>{t('Another loop', 'یک حلقهٔ دیگر')}</Button>
	<Timeline bind:value={s} from={t('wiggly', 'کج‌وکوله')} to={t('on the edges', 'روی یال‌ها')} label={t('Sliding the loop onto the edges', 'سُر دادنِ حلقه تا روی یال‌ها')} duration={3.4} />
</Controls>

<style>
	.chop {
		padding: 0.7rem 0.8rem 0;
	}
	.tri {
		fill: rgba(116, 169, 255, 0.075);
		stroke: rgba(150, 180, 240, 0.34);
		stroke-width: 1;
		stroke-linejoin: round;
	}
	.fill {
		fill: rgba(95, 214, 207, 0.4);
		opacity: 0;
		transition: opacity 0.5s var(--ease);
	}
	.fill.show {
		opacity: 1;
	}
	.hole {
		fill: rgba(4, 6, 14, 0.75);
		stroke: rgba(242, 141, 182, 0.6);
		stroke-width: 1.5;
		stroke-dasharray: 4 4;
	}
	.ghost {
		fill: none;
		stroke: rgba(244, 215, 156, 0.28);
		stroke-width: 1.4;
	}
	.piece {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 3.2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.piece.odd {
		stroke: #e0913f;
	}
	.cut {
		fill: #0b1020;
		stroke: #fff6dc;
		stroke-width: 1.5;
	}
	.edge {
		stroke: var(--gold-bright);
		stroke-width: 4;
		stroke-linecap: round;
		filter: drop-shadow(0 0 5px rgba(244, 215, 156, 0.6));
	}
	.chev {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 2.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.dot {
		fill: rgba(170, 190, 235, 0.75);
	}
	.dot.on {
		fill: var(--ink-bright);
		stroke: #0b1020;
		stroke-width: 1.2;
	}
	.said {
		margin: 0.2rem auto 0.6rem;
		max-width: 36rem;
		min-height: 3.1em;
		padding: 0 0.6rem;
		text-align: center;
		font-size: 0.92rem;
		line-height: 1.55;
		color: var(--ink-dim);
	}
</style>
