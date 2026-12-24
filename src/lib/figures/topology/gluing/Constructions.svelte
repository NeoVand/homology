<script lang="ts">
	// Three ways to build new spaces by gluing: wedge sums, cones and suspensions.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { t } from '$lib/i18n';

	type Kind = 'wedge' | 'cone' | 'susp';
	type XId = 's0' | 'i' | 's1';
	let kind = $state<Kind>('cone');
	let X = $state<XId>('s1');
	let wedgeWith = $state<'circle' | 'sphere'>('circle');
	let at = $state(0.75); // how far the gluing has got
	const top = 70;
	const bot = 250;
	const cx = 300;
	const half = 82;
	const ry = 20;
	// on narrow plates the drawing shrinks to about half size, so its labels grow
	let cw = $state(800);
	const k = $derived(cw < 520 ? 1.55 : 1);
	const mix = (a: number, b: number, s: number) => a + (b - a) * s;

	// how much the top (and, for the suspension, the bottom) has shrunk
	const sTop = $derived(kind === 'wedge' ? 0 : at);
	const sBot = $derived(kind === 'susp' ? at : 0);
	const wTop = $derived(half * (1 - sTop));
	const wBot = $derived(half * (1 - sBot));
	// the heights of the two ends, X × {1} and X × {0}, and of the middle copy X × {½}:
	// a cone narrows in a straight line, a suspension pinches both ends and
	// keeps its middle, so it becomes a double cone
	const yTop = top;
	const yBot = bot;
	const yMid = (top + bot) / 2;
	const wMid = $derived(kind === 'susp' ? half : (wTop + wBot) / 2);
	const side = (sg: number) => `M ${cx + sg * wBot} ${yBot} L ${cx + sg * wMid} ${yMid} L ${cx + sg * wTop} ${yTop}`;

	const resultTeX = $derived.by(() => {
		// until the points meet, or an end has shrunk to a point, it is still the old space
		const done = at > 0.97;
		if (kind === 'wedge') {
			const Y = wedgeWith === 'circle' ? 'S^1' : 'S^2';
			return `${done ? '' : `S^1\\sqcup ${Y}\\;\\longrightarrow\\;`}S^1\\vee ${Y}`;
		}
		const name = { s0: 'S^0', i: 'I', s1: 'S^1' }[X];
		const before = done ? '' : `${name}\\times I\\;\\longrightarrow\\;`;
		if (kind === 'cone') return `${before}C${name} \\cong ${{ s0: 'I', i: 'D^2', s1: 'D^2' }[X]}`;
		return `${before}\\Sigma ${name} \\cong ${{ s0: 'S^1', i: 'D^2', s1: 'S^2' }[X]}`;
	});

	// wedge: two shapes slide together until their base points meet
	const gapW = $derived(mix(150, 0, at));
	const R = 66;
	// above the two shapes, where the space between them is wide enough for the names of the points
	const labelY = 100;
</script>

<div class="cons" bind:clientWidth={cw}>
	<Svg viewBox="0 0 600 320" maxHeight={340} label={t('Building new spaces: a cylinder over a space whose top (and bottom) shrink to points, or two spaces sliding together until two chosen points touch', 'ساختن فضاهای تازه: استوانه‌ای روی یک فضا که بالای آن (و پایینش) به یک نقطه جمع می‌شود، یا دو فضا که به هم نزدیک می‌شوند تا دو نقطهٔ برگزیده‌شان به هم برسند')}>
		{#if kind === 'wedge'}
			{@const lx = cx - R - gapW / 2}
			{@const rx = cx + R + gapW / 2}
			<circle cx={lx} cy={165} r={R} fill="none" stroke="var(--blue)" stroke-width="3" />
			{#if wedgeWith === 'circle'}
				<circle cx={rx} cy={165} r={R} fill="none" stroke="var(--blue)" stroke-width="3" />
			{:else}
				<defs>
					<radialGradient id="cons-sph" cx="38%" cy="35%" r="70%">
						<stop offset="0" stop-color="#bcd6ff" stop-opacity="0.55" />
						<stop offset="0.6" stop-color="#5c6fd6" stop-opacity="0.35" />
						<stop offset="1" stop-color="#1c2550" stop-opacity="0.5" />
					</radialGradient>
				</defs>
				<circle cx={rx} cy={165} r={R} fill="url(#cons-sph)" stroke="var(--blue)" stroke-width="2.4" />
				<ellipse cx={rx} cy={165} rx={R} ry={R * 0.28} fill="none" stroke="rgba(188,214,255,0.5)" stroke-dasharray="5 5" />
			{/if}
			<circle cx={lx + R} cy={165} r="7" fill="url(#vertex-fill)" stroke="#060912" filter="url(#glow)" />
			<circle cx={rx - R} cy={165} r="7" fill="url(#vertex-fill)" stroke="#060912" filter="url(#glow)" />
			{#if at <= 0.97}
				{@const apart = Math.max(0, 15 * k - gapW / 2)}
				<SvgTeX x={lx + R - apart} y={labelY} tex="x_0" size={15 * k} w={30 * k} h={20 * k} color="var(--gold-bright)" />
				<SvgTeX x={rx - R + apart} y={labelY} tex="y_0" size={15 * k} w={30 * k} h={20 * k} color="var(--gold-bright)" />
			{:else}
				<SvgTeX x={cx} y={labelY} tex={'x_0=y_0'} size={15 * k} w={70 * k} h={20 * k} color="var(--gold-bright)" />
			{/if}
		{:else if X === 's0'}
			<!-- two points × I: two segments; their tops (and bottoms) are pulled together -->
			<path d={side(-1)} fill="none" stroke="var(--blue)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
			<path d={side(1)} fill="none" stroke="var(--blue)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
		{:else if X === 'i'}
			<path
				d="M {cx - wBot} {yBot} L {cx + wBot} {yBot} L {cx + wMid} {yMid} L {cx + wTop} {yTop} L {cx - wTop} {yTop} L {cx - wMid} {yMid} Z"
				fill="rgba(116,169,255,0.14)"
				stroke="var(--blue)"
				stroke-width="2.4"
				stroke-linejoin="round"
			/>
		{:else}
			<!-- a circle × I: a cylinder whose end circles shrink -->
			<path
				d="M {cx - wBot} {yBot} L {cx - wMid} {yMid} L {cx - wTop} {yTop} A {wTop} {ry * (wTop / half)} 0 0 1 {cx + wTop} {yTop} L {cx + wMid} {yMid} L {cx + wBot} {yBot} A {wBot} {ry * (wBot / half)} 0 0 1 {cx - wBot} {yBot} Z"
				fill="rgba(116,169,255,0.12)"
			/>
			{#if kind === 'susp'}
				<!-- the middle circle X × {½}, which the suspension keeps -->
				<ellipse cx={cx} cy={yMid} rx={half} ry={ry} fill="none" stroke="rgba(116,169,255,0.45)" stroke-width="1.6" stroke-dasharray="5 5" />
			{/if}
			<path d={side(-1)} fill="none" stroke="var(--blue)" stroke-width="2.6" stroke-linejoin="round" />
			<path d={side(1)} fill="none" stroke="var(--blue)" stroke-width="2.6" stroke-linejoin="round" />
			<ellipse cx={cx} cy={yBot} rx={Math.max(0.01, wBot)} ry={Math.max(0.01, ry * (wBot / half))} fill="none" stroke={kind === 'susp' ? 'var(--gold-bright)' : 'var(--blue)'} stroke-width="2.6" />
			<ellipse cx={cx} cy={yTop} rx={Math.max(0.01, wTop)} ry={Math.max(0.01, ry * (wTop / half))} fill="none" stroke="var(--gold-bright)" stroke-width="2.6" filter="url(#glow)" />
		{/if}
		{#if kind !== 'wedge'}
			<!-- the end(s) being collapsed -->
			{#if X !== 's1'}
				{#if X === 'i'}
					<line x1={cx - wTop} y1={yTop} x2={cx + wTop} y2={yTop} stroke="var(--gold-bright)" stroke-width="4" stroke-linecap="round" filter="url(#glow)" />
					{#if kind === 'susp'}
						<line x1={cx - wBot} y1={yBot} x2={cx + wBot} y2={yBot} stroke="var(--gold-bright)" stroke-width="4" stroke-linecap="round" filter="url(#glow)" />
					{/if}
				{:else}
					<circle cx={cx - wTop} cy={yTop} r="6" fill="var(--gold-bright)" />
					<circle cx={cx + wTop} cy={yTop} r="6" fill="var(--gold-bright)" />
					{#if kind === 'susp'}
						<circle cx={cx - wBot} cy={yBot} r="6" fill="var(--gold-bright)" />
						<circle cx={cx + wBot} cy={yBot} r="6" fill="var(--gold-bright)" />
					{/if}
				{/if}
			{/if}
			{#if sTop > 0.97}
				<circle cx={cx} cy={yTop} r="8" fill="url(#vertex-fill)" stroke="#060912" filter="url(#glow-strong)" />
			{/if}
			{#if sBot > 0.97}
				<circle cx={cx} cy={yBot} r="8" fill="url(#vertex-fill)" stroke="#060912" filter="url(#glow-strong)" />
			{/if}
			<SvgTeX x={cx + half + 52 * k} y={yTop} tex={'X\\times\\{1\\}'} size={14 * k} w={90 * k} h={22 * k} color="var(--gold-bright)" />
			<SvgTeX x={cx + half + 52 * k} y={yBot} tex={'X\\times\\{0\\}'} size={14 * k} w={90 * k} h={22 * k} color={kind === 'susp' ? 'var(--gold-bright)' : 'var(--ink-dim)'} />
		{/if}
		<SvgTeX x={cx} y={298} tex={resultTeX} size={18 * k} w={420 * k} h={30 * k} color="var(--ink-bright)" />
	</Svg>
</div>
<div class="bar ui">
	<div class="row">
		<Segmented
			bind:value={kind}
			options={[
				{ value: 'wedge', label: t('Wedge sum', 'جمع گوه‌ای') },
				{ value: 'cone', label: t('Cone', 'مخروط') },
				{ value: 'susp', label: t('Suspension', 'تعلیق') }
			]}
			label={t('Construction', 'ساخت')}
		/>
		{#if kind === 'wedge'}
			<Segmented
				bind:value={wedgeWith}
				options={[
					{ value: 'circle', label: t('circle + circle', 'دایره + دایره') },
					{ value: 'sphere', label: t('circle + sphere', 'دایره + کره') }
				]}
				label={t('Spaces', 'فضاها')}
			/>
		{:else}
			<Segmented
				bind:value={X}
				options={[
					{ value: 's0', label: t('X = two points', 'X = دو نقطه') },
					{ value: 'i', label: t('X = interval', 'X = بازه') },
					{ value: 's1', label: t('X = circle', 'X = دایره') }
				]}
				label="X"
			/>
		{/if}
	</div>
	<Timeline
		bind:value={at}
		duration={2.4}
		from={kind === 'wedge' ? t('apart', 'جدا') : t('cylinder', 'استوانه')}
		to={kind === 'wedge' ? t('wedged', 'چسبیده') : kind === 'cone' ? t('cone', 'مخروط') : t('suspension', 'تعلیق')}
		label={kind === 'wedge'
			? t('Bringing the base points together', 'رساندن دو نقطهٔ برگزیده به هم')
			: kind === 'cone'
				? t('Collapsing the top to a point', 'فروکاستن بالا به یک نقطه')
				: t('Collapsing the top and the bottom, each to a point', 'فروکاستن بالا و پایین، هر یک به یک نقطه')}
	/>
</div>

<style>
	.cons {
		padding: 0.6rem 0.6rem 0;
	}
	.bar {
		display: grid;
		gap: 0.7rem;
		padding: 0.85rem 1.2rem 1rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1rem;
	}
</style>
