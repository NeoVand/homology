<script lang="ts">
	// Figure: no retraction of the disk onto its rim, by functoriality.
	// The commutative triangle S¹ → D² → S¹ (= identity) is sent by H₁ to
	// ℤ → 0 → ℤ (= identity), which cannot exist.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isolateMath, t } from '$lib/i18n';
	import { animate, lerp, type Pt } from './diagram';

	let step = $state(0);
	const labels = $derived([
		t('The rim sits inside the disk', 'لبه داخل قرص نشسته است'),
		isolateMath(t('Suppose a retraction r exists', 'فرض کنید یک درون‌بری r داشته باشیم')),
		isolateMath(t('Then r ∘ i is the identity', 'پس r ∘ i نگاشت همانی است')),
		isolateMath(t('Apply the functor H₁', 'تابعگون H₁ را به کار ببرید')),
		t('Follow the generator 1', 'مولد ۱ را دنبال کنید'),
		t('Contradiction: no retraction', 'تناقض: درون‌بری نداریم')
	]);
	const texts = $derived<{ tex: string; text: string }[]>([
		{ tex: 'i\\colon S^1 \\hookrightarrow D^2', text: isolateMath(t('The inclusion i puts the circle into the disk as its rim.', 'نگاشت شمول i دایره را روی لبهٔ قرص می‌گذارد.')) },
		{
			tex: `r\\colon D^2 \\to S^1,\\quad r(x) = x ${t('\\text{ for } x\\in S^1', '\\quad\\text{برای هر $x\\in S^1$}')}`,
			text: t('A retraction would push every point of the disk onto the rim continuously, keeping rim points where they are.', 'درون‌بری باید همهٔ نقطه‌های قرص را پیوسته روی لبه ببرد و به نقطه‌های خود لبه دست نزند.')
		},
		{ tex: 'r\\circ i = \\id_{S^1}', text: t('Going into the disk and then back out to the rim does nothing at all: the triangle commutes.', 'از لبه داخل قرص برویم و دوباره به لبه برگردیم، انگار کاری نکرده‌ایم: مثلث جابه‌جا می‌شود.') },
		{ tex: 'H_1(r)\\circ H_1(i) = H_1(r\\circ i) = H_1(\\id_{S^1}) = \\id_{\\Z}', text: t('A functor turns the commuting triangle of spaces into a commuting triangle of groups.', 'تابعگون از این مثلث فضاها یک مثلث از گروه‌ها می‌سازد که آن هم جابه‌جا می‌شود.') },
		{
			tex: '1 \\;\\mapsto\\; i_*(1) = 0 \\;\\mapsto\\; r_*(0) = 0',
			text: t('In the disk the rim shrinks to a point, so its class is 0, and a homomorphism sends 0 to 0. But the identity sends 1 to 1.', 'لبه داخل قرص جمع می‌شود و به یک نقطه می‌رسد، پس رده‌اش ۰ است، و هم‌ریختی ۰ را به ۰ می‌برد. ولی نگاشت همانی ۱ را به ۱ می‌برد.')
		},
		{ tex: `0 \\neq 1 \\;\\Longrightarrow\\; \\text{${t('no retraction', 'درون‌بری نداریم')}}`, text: isolateMath(t('So r cannot exist. From here Brouwer’s fixed point theorem is one short step away.', 'پس چنین نگاشتی وجود ندارد. از اینجا تا قضیهٔ نقطهٔ ثابت براوئر یک قدم کوتاه مانده است.')) }
	]);

	const SL: Pt = [150, 190];
	const SD: Pt = [320, 82];
	const SR: Pt = [490, 190];
	const GL: Pt = [140, 442];
	const GD: Pt = [320, 338];
	const GR: Pt = [500, 442];
	const RD = 46; // radius of the disk

	// until the functor arrives there is only the triangle of spaces: it fills the plate, then makes room
	let room = $state(0);
	let tok = $state(0); // 0 → 1 along i_*, 1 → 2 along r_*
	let cancel: (() => void) | null = null;
	let cancelRoom: (() => void) | null = null;
	$effect(() => {
		const s = step;
		cancelRoom?.();
		const from = lastRoom;
		const to = s >= 3 ? 1 : 0;
		if (from !== to) cancelRoom = animate(700, (u) => (room = lastRoom = from + (to - from) * u));
		cancel?.();
		if (s === 4) {
			tok = 0;
			cancel = animate(3200, (u) => (tok = u * 2));
		} else tok = s > 4 ? 2 : 0;
	});
	let lastRoom = 0;
	const big = $derived(1.42 - 0.42 * room);
	const spaces = $derived(`translate(${(1 - big) * 320} ${(1 - room) * 78}) scale(${big})`);

	const above = (p: Pt): Pt => [p[0], p[1] - 40];
	const tokA = $derived(tok <= 1 ? lerp(above(GL), above(GD), tok) : lerp(above(GD), above(GR), tok - 1));
	const tokB = $derived(lerp([GL[0], GL[1] + 42], [GR[0], GR[1] + 42], Math.min(1, tok / 2)));
	const tokAValue = $derived(tok < 0.97 ? '1' : '0');
	const shrink = $derived(step >= 4 ? Math.max(0, 1 - tok) : 1);

	function seg(a: Pt, b: Pt, gapA: number, gapB = gapA): string {
		const dx = b[0] - a[0];
		const dy = b[1] - a[1];
		const L = Math.hypot(dx, dy);
		const ux = dx / L;
		const uy = dy / L;
		return `M ${a[0] + ux * gapA} ${a[1] + uy * gapA} L ${b[0] - ux * gapB} ${b[1] - uy * gapB}`;
	}
	// On a narrow plate the drawing is scaled down; scale the labels up (k ≥ 1) so they stay readable.
	let width = $state(640);
	const k = $derived(Math.min(1.6, Math.max(1, (0.9 * 640) / (width || 640))));
	const kn = $derived(Math.min(k, 1.35)); // labels inside the group boxes
	const boxW = $derived(112 * kn);

	const pushArrows = Array.from({ length: 10 }, (_, j) => {
		const a = (j / 10) * 2 * Math.PI + 0.2;
		return { x1: SD[0] + 13 * Math.cos(a), y1: SD[1] + 13 * Math.sin(a), x2: SD[0] + (RD - 7) * Math.cos(a), y2: SD[1] + (RD - 7) * Math.sin(a) };
	});
</script>

<div class="brouwer" bind:clientWidth={width}>
	<Svg viewBox="0 0 640 520" maxHeight={560} label={t('The triangle of spaces S¹ to D² to S¹, and its image under H₁: ℤ to 0 to ℤ', 'مثلث فضاها از S¹ به D² و بعد به S¹، و چیزی که H₁ از آن می‌سازد: از ℤ به گروه صفر و بعد به ℤ')}>
		<defs>
			<radialGradient id="bt-disk" cx="45%" cy="40%" r="65%">
				<stop offset="0" stop-color="#5fd6cf" stop-opacity="0.34" />
				<stop offset="1" stop-color="#5fd6cf" stop-opacity="0.1" />
			</radialGradient>
		</defs>
		<text x="16" y="26" class="t-ui" style="font-size:{12 * k}px">{t('SPACES', 'فضاها')}</text>
		{#if step >= 3}<text x="16" y="290" class="t-ui" style="font-size:{12 * k}px" opacity={room}>{t('GROUPS', 'گروه‌ها')}</text>{/if}

		<!-- ── spaces ── -->
		<g transform={spaces}>
			<circle cx={SL[0]} cy={SL[1]} r="32" class="ring" />
			<SvgTeX x={SL[0]} y={SL[1]} tex="S^1" size={17 * k} w={40 * k} h={24 * k} />
			<circle cx={SR[0]} cy={SR[1]} r="32" class="ring" />
			<SvgTeX x={SR[0]} y={SR[1]} tex="S^1" size={17 * k} w={40 * k} h={24 * k} />

			<circle cx={SD[0]} cy={SD[1]} r={RD} fill="url(#bt-disk)" />
			<circle cx={SD[0]} cy={SD[1]} r={RD} class="ring" class:faint={shrink < 1} />
			{#if shrink < 1}
				<!-- the rim, shrinking inside the disk -->
				<circle cx={SD[0]} cy={SD[1]} r={Math.max(3.5, RD * shrink)} class="ring" class:point={shrink < 0.08} />
			{/if}
			<SvgTeX x={SD[0] + RD + 22 + 6 * (k - 1)} y={SD[1] - 22} tex="D^2" size={17 * k} w={40 * k} h={24 * k} />

			{#if step === 1 || step === 2}
				{#each pushArrows as a, j (j)}
					<line x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} class="push" marker-end="url(#arrow-rose)" />
				{/each}
				<text x={SD[0]} y={SD[1] + 6.5} text-anchor="middle" class="q">{t('?', '؟')}</text>
			{/if}

			<path d={seg(SL, SD, 42, RD + 8)} class="map" marker-end="url(#arrow-ivory)" />
			<SvgTeX x={(SL[0] + SD[0]) / 2 - 18 * k} y={(SL[1] + SD[1]) / 2 - 14 * k} tex="i" size={16 * k} w={30 * k} h={24 * k} />

			{#if step >= 1}
				<path d={seg(SD, SR, RD + 8, 42)} class="map retr" class:dead={step >= 5} marker-end="url(#arrow-rose)" />
				<SvgTeX x={(SR[0] + SD[0]) / 2 + 20 * k} y={(SR[1] + SD[1]) / 2 - 16 * k} tex="r" size={16 * k} color="var(--rose)" w={30 * k} h={24 * k} />
				{#if step >= 5}
					<g transform="translate({(SR[0] + SD[0]) / 2} {(SR[1] + SD[1]) / 2})" class="cross">
						<line x1="-11" y1="-11" x2="11" y2="11" />
						<line x1="-11" y1="11" x2="11" y2="-11" />
					</g>
				{/if}
			{/if}
			{#if step >= 2}
				<path d={seg(SL, SR, 42)} class="map idm" marker-end="url(#arrow-gold)" />
				<SvgTeX x={320} y={SL[1] + 17 + 5 * (k - 1)} tex={'\\id_{S^1}'} size={15 * k} color="var(--gold-bright)" w={70 * k} h={24 * k} />
				{#if step < 5}<text x="320" y={SL[1] - 14} text-anchor="middle" class="t-ui good" style="font-size:{12 * k}px">{t('commutes', 'جابه‌جا می‌شود')}</text>{/if}
			{/if}
		</g>

		{#if step >= 3}
			<g opacity={room}>
				<!-- ── the functor ── -->
				<path d="M 320 {SL[1] + 38 + 6 * (k - 1)} L 320 {GD[1] - 32 * kn}" class="beam" marker-end="url(#arrow-gold)" />
				<rect x={320 - 20 * k} y={258 - 13 * k} width={40 * k} height={26 * k} rx={13 * k} class="pill" />
				<SvgTeX x={320} y={258} tex="H_1" size={15 * k} color="var(--gold-bright)" w={40 * k} h={24 * k} />

				<!-- ── groups ── -->
				{#each [{ P: GL, tex: 'H_1(S^1)\\cong\\Z' }, { P: GD, tex: 'H_1(D^2)=0' }, { P: GR, tex: 'H_1(S^1)\\cong\\Z' }] as g, i (i)}
					<g transform="translate({g.P[0]} {g.P[1]})">
						<rect x={-boxW / 2} y={-20 * kn} width={boxW} height={40 * kn} rx="12" class="gnode" class:zero={i === 1} />
						<SvgTeX x={0} y={0} tex={g.tex} size={16 * kn} color={i === 1 ? 'var(--rose)' : 'var(--ink-bright)'} w={boxW} h={28 * kn} />
					</g>
				{/each}
				<path d={seg(GL, GD, 44 * kn, 46 * kn)} class="map" marker-end="url(#arrow-ivory)" />
				<SvgTeX x={(GL[0] + GD[0]) / 2 - 20 * k} y={(GL[1] + GD[1]) / 2 - 12 * k} tex="i_*" size={15 * k} w={36 * k} h={24 * k} />
				<path d={seg(GD, GR, 46 * kn, 44 * kn)} class="map" marker-end="url(#arrow-rose)" />
				<SvgTeX x={(GR[0] + GD[0]) / 2 + 22 * k} y={(GR[1] + GD[1]) / 2 - 12 * k} tex="r_*" size={15 * k} color="var(--rose)" w={36 * k} h={24 * k} />
				<path d={seg(GL, GR, boxW / 2 + 8)} class="map idm" marker-end="url(#arrow-gold)" />
				<SvgTeX x={320} y={GL[1] + 18 + 5 * (k - 1)} tex={'\\id_{\\Z}'} size={15 * k} color="var(--gold-bright)" w={60 * k} h={24 * k} />

				{#if tok >= 2}
					<g transform="translate(320 {GL[1] - 34})">
						<rect x={-44 * kn} y={-15 * kn} width={88 * kn} height={30 * kn} rx={15 * kn} class="clash" />
						<SvgTeX x={0} y={0} tex={'0 \\neq 1'} size={17 * kn} color="#2a0a18" w={86 * kn} h={26 * kn} />
					</g>
				{/if}
			</g>
		{/if}

		{#if step >= 4}
			{@const kt = Math.min(k, 1.3)}
			<g transform="translate({tokA[0]} {tokA[1]})">
				<circle r={13 * kt} class="token" class:crushed={tokAValue === '0'} />
				<text text-anchor="middle" dy={5 * kt} class="tok-t" style="font-size:{14 * kt}px">{tokAValue}</text>
			</g>
			<g transform="translate({tokB[0]} {tokB[1]})">
				<circle r={13 * kt} class="token" />
				<text text-anchor="middle" dy={5 * kt} class="tok-t" style="font-size:{14 * kt}px">1</text>
			</g>
		{/if}
	</Svg>

	<div class="explain">
		<TeX tex={texts[step].tex} display />
		<p class="ui">{texts[step].text}</p>
	</div>
	<Controls>
		<StepControls bind:step count={labels.length} {labels} interval={3600} />
	</Controls>
</div>

<style>
	.brouwer {
		padding-top: 0.6rem;
	}
	.ring {
		fill: none;
		stroke: #f2d08f;
		stroke-width: 3;
		filter: url(#glow);
	}
	.ring.faint {
		opacity: 0.3;
	}
	.ring.point {
		fill: #f2d08f;
	}
	.push {
		stroke: #f28db6;
		stroke-width: 1.6;
		opacity: 0.85;
	}
	.q {
		fill: #f28db6 !important;
		font-size: 18px !important;
		font-weight: 700;
	}
	.good {
		fill: #84d9a2 !important;
	}
	.map {
		fill: none;
		stroke: #ebe5d5;
		stroke-width: 2;
	}
	.retr {
		stroke: #f28db6;
		stroke-dasharray: 7 5;
	}
	.retr.dead {
		opacity: 0.35;
	}
	.cross line {
		stroke: #f28db6;
		stroke-width: 3.5;
		stroke-linecap: round;
	}
	.idm {
		stroke: #f2d08f;
		stroke-width: 2.4;
	}
	.beam {
		stroke: rgba(242, 208, 143, 0.55);
		stroke-width: 2;
		stroke-dasharray: 2 6;
		stroke-linecap: round;
	}
	.pill {
		fill: #0b1122;
		stroke: rgba(242, 208, 143, 0.6);
	}
	.gnode {
		fill: rgba(18, 26, 47, 0.95);
		stroke: rgba(242, 208, 143, 0.55);
		stroke-width: 1.4;
	}
	.gnode.zero {
		stroke: rgba(242, 141, 182, 0.7);
	}
	.token {
		fill: #f2d08f;
		filter: url(#glow-strong);
		transition: fill 0.3s;
	}
	.token.crushed {
		fill: #f28db6;
	}
	.tok-t {
		font-family: var(--font-ui);
		font-weight: 700;
		font-size: 14px;
		fill: #1a1206 !important;
	}
	.clash {
		fill: #f28db6;
		filter: url(#glow);
	}
	.explain {
		padding: 0 1.2rem 0.4rem;
		text-align: center;
		min-height: 7.5rem;
	}
	.explain p {
		margin: -0.3rem 0 0.4rem;
		font-size: 0.84rem;
		color: var(--ink-dim);
	}
	@container figure (max-width: 30rem) {
		.explain {
			min-height: 8.6rem;
		}
	}
</style>
