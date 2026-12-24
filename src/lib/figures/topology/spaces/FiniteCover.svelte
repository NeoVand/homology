<script lang="ts">
	// Compactness: the patches U_n = (1/n, 1) cover the open interval (0, 1), but
	// U_2, …, U_N alone leave out (0, 1/N]. A lens that keeps pace with N shows the
	// gap at the same size for ever. On the closed interval [0, 1] any open cover
	// must also have a patch around 0; it reaches some way to the right, and then
	// finitely many patches are enough.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isFa, num, t } from '$lib/i18n';

	let space = $state<'open' | 'closed'>('open');
	let N = $state(8);
	let eps = $state(0.08);
	let cw = $state(800);
	const narrow = $derived(cw < 520);

	const w = $derived(narrow ? 360 : 640);
	const x0 = $derived(narrow ? 26 : 50);
	const x1 = $derived(narrow ? 334 : 590);
	const X = (v: number) => x0 + v * (x1 - x0);
	const LENS = 44; // height of the lens strip
	const AXIS = 122; // height of the space itself
	const TOP = 162; // the first patch
	const ROOM = 160; // the patches share this much height

	// the lens shows [0, 3/N], whatever N is
	const span = $derived(3 / N);
	const Z = (v: number) => x0 + (Math.min(v, span) / span) * (x1 - x0);
	const step = $derived(Math.min(23, ROOM / Math.max(1, N - 1)));
	const rows = $derived(Array.from({ length: N - 1 }, (_, i) => ({ n: i + 2, y: TOP + i * step })));

	const closed = $derived(space === 'closed');
	const RIGHT = 0.92; // the patch around 1 is (0.92, 1]
	/** where the uncovered stretch begins, if there is one */
	const from = $derived(closed ? eps : 0);
	const covered = $derived(closed && 1 / N < eps);
	// the first N for which 1/N < ε
	const need = $derived(Math.floor(1 / eps + 1e-9) + 1);
</script>

<!-- the space, seen through a scale: covered parts teal, the gap rose, the end patches violet -->
{#snippet strip(S: (v: number) => number, y: number, end: number, big: boolean)}
	{@const h = big ? 7 : 5}
	<line x1={S(1 / N)} y1={y} x2={S(end)} y2={y} stroke="var(--teal)" stroke-width={h} />
	{#if !covered}
		<line x1={S(from)} y1={y} x2={S(1 / N)} y2={y} stroke="var(--rose)" stroke-width={h} />
		<line x1={S(from)} y1={y} x2={S(1 / N)} y2={y} stroke="var(--rose)" stroke-opacity="0.22" stroke-width={h + 11} />
		<!-- the point 1/N is itself left out: U_N is an open interval -->
		<circle cx={S(1 / N)} cy={y} r={big ? 5 : 3.4} fill="var(--rose)" />
	{/if}
	{#if closed}
		<line x1={S(0)} y1={y} x2={S(eps)} y2={y} stroke="var(--violet)" stroke-width={h} />
		<circle cx={S(0)} cy={y} r="5.5" fill="var(--violet)" stroke="#0b1020" stroke-width="1.4" />
	{:else}
		<circle cx={S(0)} cy={y} r="5" fill="#0b1020" stroke="var(--ink)" stroke-width="2" />
	{/if}
{/snippet}

<div class="fc" bind:clientWidth={cw}>
	<Svg
		viewBox="0 0 {w} 346"
		maxHeight={400}
		label={t(
			'The interval from 0 to 1 and the open patches from 1 over n to 1 stacked below it. A lens shows what the patches kept so far leave uncovered next to 0',
			'بازهٔ ۰ تا ۱ و وصله‌های بازِ ۱ روی n تا ۱ که زیر آن روی هم چیده شده‌اند. یک ذره‌بین نشان می‌دهد وصله‌هایی که نگه داشته‌ایم در کنار صفر چه چیزی را نمی‌پوشانند'
		)}
	>
		<!-- the lens: the first three N-ths of the interval, drawn as wide as the whole -->
		<path d="M{x0 - 8} {LENS + 16} L{X(0) - 3} {AXIS - 10} H{X(span) + 3} L{x1 + 8} {LENS + 16}" fill="rgba(155,184,255,0.05)" stroke="rgba(155,184,255,0.22)" stroke-width="1" />
		<rect x={x0 - 8} y={LENS - 26} width={x1 - x0 + 16} height="42" rx="9" fill="rgba(155,184,255,0.07)" stroke="rgba(155,184,255,0.3)" stroke-width="1" />
		{@render strip(Z, LENS - 11, span, true)}
		<SvgTeX x={Z(1 / N)} y={LENS + 32} tex={`\\tfrac1{${N}}`} size={15} w={40} h={26} color={covered ? 'var(--teal)' : 'var(--rose)'} />
		<text x={x1} y={LENS + 10} text-anchor="end" style="font-size: 11px; fill: var(--ink-faint)">{t(`the same, ${num(+(N / 3).toFixed(1))}× larger`, `همان‌جا، ${num(+(N / 3).toFixed(1))} برابر بزرگ‌تر`)}</text>

		<!-- the space -->
		{@render strip(X, AXIS, 1, false)}
		{#if closed}
			<line x1={X(RIGHT)} y1={AXIS} x2={X(1)} y2={AXIS} stroke="var(--violet)" stroke-width="5" />
			<circle cx={X(1)} cy={AXIS} r="5.5" fill="var(--violet)" stroke="#0b1020" stroke-width="1.4" />
		{:else}
			<circle cx={X(1)} cy={AXIS} r="5" fill="#0b1020" stroke="var(--ink)" stroke-width="2" />
		{/if}
		<SvgTeX x={X(0)} y={AXIS + 19} tex="0" size={14} w={18} h={18} />
		<SvgTeX x={X(1)} y={AXIS + 19} tex="1" size={14} w={18} h={18} />

		<!-- the patches kept: their left ends run down towards 0 -->
		{#each rows as r (r.n)}
			<line x1={X(1 / r.n)} y1={r.y} x2={X(1)} y2={r.y} stroke="var(--teal)" stroke-opacity={step > 8 ? 0.6 : 0.35} stroke-width={Math.max(0.8, Math.min(4, step * 0.4))} />
			<circle cx={X(1 / r.n)} cy={r.y} r={Math.max(1.2, Math.min(3.4, step * 0.3))} fill="#0b1020" stroke="var(--teal)" stroke-width="1.4" />
			<circle cx={X(1)} cy={r.y} r={Math.max(1.2, Math.min(3.4, step * 0.3))} fill="#0b1020" stroke="var(--teal)" stroke-width="1.4" />
		{/each}
		<SvgTeX x={X(1 / 2) - (step > 9 ? 22 : 0)} y={step > 9 ? TOP : TOP - 14} tex={'\\bdy{U_2}'} size={14} w={30} h={20} />
		{#if N > 2}
			<SvgTeX x={X(1 / N) + (N < 5 ? -24 : 24)} y={TOP + (N - 2) * step + (N < 5 ? 0 : 14)} tex={`\\bdy{U_{${N}}}`} size={14} w={36} h={20} />
		{/if}
	</Svg>

	<div class="panel ui">
		<div class="row">
			<Segmented
				bind:value={space}
				label={t('The space to be covered', 'فضایی که باید پوشانده شود')}
				options={[
					{ value: 'open', label: t('Open interval', 'بازهٔ باز') },
					{ value: 'closed', label: t('Closed interval', 'بازهٔ بسته') }
				]}
			/>
		</div>
		<div class="row">
			<div class="sl">
				<Slider bind:value={N} min={2} max={100} step={1} label={t('Patches kept, up to N', 'وصله‌ها تا N')} format={(v) => String(v)} />
			</div>
			{#if closed}
				<div class="sl"><Slider bind:value={eps} min={0.02} max={0.3} step={0.01} label={t('Reach of the patch at 0', 'بُردِ وصلهٔ کنار صفر')} /></div>
			{/if}
		</div>
		<p class="read" aria-live="polite">
			{#if isFa()}
				{#if !closed}
					<strong class="rose">باز هم جا می‌ماند.</strong> وصله‌های <TeX tex={'U_2'} /> تا <TeX tex={`U_{${N}}`} /> روی هم فقط <TeX tex={`(\\tfrac1{${N}},1)`} /> را می‌پوشانند؛
					<TeX tex={`(0,\\tfrac1{${N}}]`} /> بیرون می‌ماند.
				{:else if covered}
					<strong class="ok">همه‌جا پوشیده شد.</strong> وصلهٔ کنارِ صفر از <TeX tex={`\\tfrac1{${N}}`} /> رد شده است، پس همین سه وصله بس است: <TeX tex={`[0,\\,${eps.toFixed(2)})`} />،
					<TeX tex={`(\\tfrac1{${N}},1)`} /> و <TeX tex={`(${RIGHT},\\,1]`} />.
				{:else}
					<strong class="rose">هنوز نه.</strong> وصلهٔ کنار صفر تا <TeX tex={eps.toFixed(2)} /> می‌رسد و بازهٔ <TeX tex={`[${eps.toFixed(2)},\\,\\tfrac1{${N}}]`} /> بیرون مانده است.
					از <TeX tex={`N=${need}`} /> به بعد، شکاف بسته می‌شود.
				{/if}
			{:else}
				{#if !closed}
					<strong class="rose">Something is always left.</strong> Together, <TeX tex={'U_2'} /> to <TeX tex={`U_{${N}}`} /> cover only <TeX tex={`(\\tfrac1{${N}},1)`} />;
					<TeX tex={`(0,\\tfrac1{${N}}]`} /> stays out.
				{:else if covered}
					<strong class="ok">All covered.</strong> The patch at <TeX tex="0" /> reaches past <TeX tex={`\\tfrac1{${N}}`} />, so three patches are enough: <TeX tex={`[0,\\,${eps.toFixed(2)})`} />,
					<TeX tex={`(\\tfrac1{${N}},1)`} /> and <TeX tex={`(${RIGHT},\\,1]`} />.
				{:else}
					<strong class="rose">Not yet.</strong> The patch at <TeX tex="0" /> reaches <TeX tex={eps.toFixed(2)} />, and <TeX tex={`[${eps.toFixed(2)},\\,\\tfrac1{${N}}]`} /> is left out.
					From <TeX tex={`N=${need}`} /> on, the gap is closed.
				{/if}
			{/if}
		</p>
	</div>
</div>

<style>
	.fc {
		padding: 0.5rem 0.5rem 0;
	}
	.panel {
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
		padding: 0.8rem 0.9rem 0.9rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
		font-size: 0.85rem;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1.2rem;
	}
	.sl {
		flex: 1 1 14rem;
		min-width: 0;
	}
	.read {
		margin: 0;
		min-height: 1.8em;
		line-height: 1.8;
		color: var(--ink-dim);
	}
	.ok {
		color: var(--green);
	}
	.rose {
		color: var(--rose);
	}
</style>
