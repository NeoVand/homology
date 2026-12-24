<script lang="ts">
	// Excision by hand: X is a triangulated disk, A a wide collar around its rim.
	// Relative homology counts only the simplices outside A. Cut away triangles of
	// A, as many as you like: the count, and with it H(X, A), does not move.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { groupTeX } from '$lib/math/homology';
	import { isFa, num, t } from '$lib/i18n';
	import { cuts, frontier, inCollar, relativeCount, triangles, vertices } from './excision';

	const EDGE = 40;
	const px = (v: { x: number; y: number }) => [180 + EDGE * v.x, 152 - EDGE * v.y];
	const pts = (vs: { x: number; y: number }[]) => vs.map((v) => px(v).map((c) => c.toFixed(1)).join(',')).join(' ');
	const tiles = triangles.map((s) => ({ d: pts(s.map((v) => vertices[v])), A: inCollar(s) }));

	let cut = $state(new Set<number>());
	const R = $derived(relativeCount(cut));
	const cutOutside = $derived([...cut].filter((i) => !tiles[i].A).length);
	const cutInside = $derived(cut.size - cutOutside);

	// press and drag with a mouse to cut (or put back) many triangles; tap with a finger
	let brush: 'cut' | 'restore' | null = null;
	function apply(i: number) {
		const next = new Set(cut);
		if (brush === 'cut') next.add(i);
		else next.delete(i);
		cut = next;
	}
	function down(e: PointerEvent, i: number) {
		if (e.pointerType !== 'mouse') return; // a finger scrolls the page unless it taps (onclick below)
		brush = cut.has(i) ? 'restore' : 'cut';
		apply(i);
	}
	let lastPointer = 'mouse';
	function click(i: number) {
		if (lastPointer === 'mouse') return;
		brush = cut.has(i) ? 'restore' : 'cut';
		apply(i);
		brush = null;
	}
	const same = (z: Set<number>) => z.size === cut.size && [...z].every((i) => cut.has(i));
</script>

<svelte:window onpointerup={() => (brush = null)} onpointerdowncapture={(e) => (lastPointer = e.pointerType)} />

<div class="exc">
	<div class="pic">
		<Svg
			viewBox="0 0 360 304"
			maxHeight={360}
			label={t(
				'A triangulated disk X: a blue hexagon in the middle, and around it a wide teal collar A whose triangles can be cut away',
				'قرصی مثلث‌بندی‌شده به نام X: یک شش‌ضلعی آبی در وسط، و دورش حاشیهٔ پهن و فیروزه‌ایِ A که مثلث‌هایش را می‌شود برید'
			)}
		>
			{#each tiles as tile, i (i)}
				<!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
				<polygon points={tile.d} class="tile" class:A={tile.A} class:cut={cut.has(i)} onpointerdown={(e) => down(e, i)} onpointerenter={() => brush && apply(i)} onclick={() => click(i)} />
			{/each}
			<!-- the inner edge of A: the boundary of the sum of all the blue triangles -->
			<polygon points={pts(frontier)} class="rim" class:broken={cutOutside > 0} />
			{#if cutInside < cuts.all.size}
				<rect x="166" y="16" width="28" height="24" rx="8" class="tag" />
				<SvgTeX x={180} y={28} tex={'A'} size={19} color="var(--teal)" w={30} h={26} />
			{:else}
				<SvgTeX x={180} y={66} tex={'A\\setminus Z'} size={18} color="var(--gold-bright)" w={80} h={26} />
			{/if}
			<rect x="148" y="139" width="64" height="26" rx="9" class="tag" />
			<SvgTeX x={180} y={152} tex={'X\\setminus A'} size={18} color="var(--blue)" w={80} h={26} />
		</Svg>
	</div>
	<div class="side ui">
		<div class="row">
			<span class="k">{t('counted: simplices outside', 'شمرده می‌شوند: سادک‌های بیرون از')} <TeX tex={'A'} /></span>
			<span class="v" class:bad={cutOutside > 0}>
				{t(
					`${R.counted[0]} vertices · ${R.counted[1]} edges · ${R.counted[2]} triangles`,
					`${num(R.counted[0])} رأس · ${num(R.counted[1])} یال · ${num(R.counted[2])} مثلث`
				)}
			</span>
		</div>
		<div class="row">
			<span class="k">{t('cut away from', 'بریده‌شده از')} <TeX tex={'A'} /></span>
			<span class="v rose">{t(`${cutInside} of ${cuts.all.size} triangles`, `${num(cutInside)} مثلث از ${num(cuts.all.size)} تا`)}</span>
		</div>
		<div class="groups">
			{#each [2, 1, 0] as n (n)}
				<span class="g" class:gold={R.H[n].rank > 0}><TeX tex={`H_{${n}}(X\\setminus Z,\\,A\\setminus Z) ${R.H[n].rank ? '\\cong' : '='} ${groupTeX(R.H[n])}`} /></span>
			{/each}
		</div>
		<p class="msg" class:bad={cutOutside > 0}>
			{#if cutOutside > 0}
				{t(
					'You cut something that was being counted. The gold rim no longer bounds the whole blue region, and the class is gone.',
					'چیزی را بریدید که شمرده می‌شد. لبهٔ طلایی دیگر مرزِ تمام ناحیهٔ آبی نیست و رده از دست رفت.'
				)}
			{:else if cutInside === 0}
				{#if isFa()}
					مثلث‌های آبی با هم دورِ نسبی می‌سازند: مرزشان، یعنی لبهٔ طلایی، در \(A\) است.
				{:else}
					Together the blue triangles form a relative cycle: their boundary, the gold rim, lies in \(A\).
				{/if}
			{:else if cutInside === cuts.all.size}
				{t(
					'Of the collar only the gold rim is left: a disk relative to its boundary circle, the pair you crushed to a sphere.',
					'از حاشیه فقط لبهٔ طلایی مانده است: قرصی نسبت به دایرهٔ مرزی‌اش، همان جفتی که آن را فشردید و کره شد.'
				)}
			{:else}
				{t('Nothing that is counted has changed, so the groups cannot change either.', 'هیچ‌یک از چیزهایی که شمرده می‌شوند تغییر نکرد، پس گروه‌ها هم نمی‌توانند تغییر کنند.')}
			{/if}
		</p>
	</div>
</div>
<Controls>
	<Button active={same(cuts.hole)} onclick={() => (cut = new Set(cuts.hole))}>{t('Punch a hole', 'سوراخ کردن')}</Button>
	<Button active={same(cuts.outside)} onclick={() => (cut = new Set(cuts.outside))}>{t('Trim the outside', 'بریدن دورِ بیرونی')}</Button>
	<Button active={same(cuts.all)} onclick={() => (cut = new Set(cuts.all))}>{t('Cut as much as possible', 'بریدن تا جای ممکن')}</Button>
	<Button variant="subtle" disabled={cut.size === 0} onclick={() => (cut = new Set())}>{t('Put it back', 'برگرداندن')}</Button>
</Controls>

<style>
	.exc {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.4rem 1.4rem;
		padding: 0.6rem 1rem 0.9rem;
	}
	.pic {
		flex: 1 1 300px;
		max-width: 420px;
	}
	.tile {
		fill: rgba(116, 169, 255, 0.3);
		stroke: rgba(116, 169, 255, 0.75);
		stroke-width: 1;
		cursor: pointer;
		transition:
			fill 0.25s var(--ease),
			stroke 0.25s;
	}
	.tile.A {
		fill: rgba(95, 214, 207, 0.13);
		stroke: rgba(95, 214, 207, 0.5);
	}
	.tile.cut {
		fill: rgba(5, 8, 16, 0.75);
		stroke: rgba(242, 141, 182, 0.3);
		stroke-dasharray: 2 4;
	}
	@media (hover: hover) {
		.tile:hover {
			fill: rgba(242, 141, 182, 0.4);
		}
	}
	.rim {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 3.2;
		stroke-linejoin: round;
		filter: url(#glow);
		pointer-events: none;
	}
	.rim.broken {
		stroke-dasharray: 3 7;
		opacity: 0.6;
	}
	.tag {
		fill: rgba(9, 14, 27, 0.78);
		pointer-events: none;
	}
	.side {
		flex: 1 1 240px;
		max-width: 330px;
		display: flex;
		flex-direction: column;
		gap: 0.7rem;
		font-size: 0.84rem;
	}
	.row {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
	}
	.k {
		color: var(--ink-dim);
	}
	.v {
		color: var(--blue);
		font-weight: 600;
	}
	.v.rose,
	.v.bad {
		color: var(--rose);
	}
	.groups {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: 0.3rem;
		font-size: 0.98rem;
	}
	.g {
		color: var(--ink-dim);
	}
	.g.gold {
		color: var(--gold-bright);
	}
	.msg {
		margin: 0;
		min-height: 4.6em;
		line-height: 1.5;
		color: var(--ink);
	}
	.msg.bad {
		color: var(--rose);
	}
</style>
