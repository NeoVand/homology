<script lang="ts">
	// Mayer–Vietoris on the gluing square: the torus as two cylinders, the Klein
	// bottle as two Möbius bands. U = middle strip, V = top + bottom strips (glued
	// along a), U ∩ V = two thin strips: two circles for the torus, but one circle
	// running around twice for the Klein bottle.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import GluingSquare from '$lib/components/svg/GluingSquare.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import MVTable, { type MVRow } from './MVTable.svelte';
	import { isFa, t } from '$lib/i18n';

	let kind = $state<'torus' | 'klein'>('klein');
	let step = $state(0);
	const labels = $derived([
		t('The square', 'مربع'),
		t('U: the middle strip', '\u2066U\u2069: نوارِ وسط'),
		t('V: top and bottom strips', '\u2066V\u2069: نوارهای بالا و پایین'),
		t('U ∩ V: the overlap', '\u2066U ∩ V\u2069: قسمتِ مشترک'),
		t('Fill in the groups', 'گروه‌ها را بنویسیم'),
		t('The key map Φ', 'نگاشتِ اصلی، \u2066Φ\u2069'),
		t('Read off the answer', 'جواب را بخوانیم')
	]);

	const X0 = 70;
	const Y0 = 40;
	const S = 220;
	// y measured upwards from the bottom of the square, as a fraction
	const sy = (f: number) => Y0 + S * (1 - f);
	const K = $derived(kind === 'klein');
	// the side a becomes the core of V once V is shown
	const sides = $derived.by(() => {
		const a = { label: 'a', dir: 1 as const, marks: 1 as const, color: step >= 2 ? 'var(--violet)' : 'var(--ink-bright)' };
		return { bottom: a, top: a };
	});

	const rows = $derived<MVRow[]>(
		K
			? [
					{ n: 2, cells: [{ tex: '0', shown: step >= 4 }, { tex: '0', shown: step >= 4 }, { tex: '0', shown: step >= 6, hl: step >= 6 ? 'green' : undefined }] },
					{
						n: 1,
						cells: [
							{ tex: '\\mathbb Z', shown: step >= 3, hl: step === 5 ? 'gold' : step === 3 ? 'gold' : undefined },
							{ tex: step === 1 ? '\\mathbb Z\\oplus {?}' : '\\mathbb Z^2', shown: step >= 1, hl: step === 5 ? 'gold' : step === 1 ? 'blue' : step === 2 ? 'violet' : undefined },
							{ tex: '\\mathbb Z\\oplus\\mathbb Z/2', shown: step >= 6, hl: step >= 6 ? 'green' : undefined }
						]
					},
					{ n: 0, cells: [{ tex: '\\mathbb Z', shown: step >= 3 }, { tex: step === 1 ? '\\mathbb Z\\oplus {?}' : '\\mathbb Z^2', shown: step >= 1 }, { tex: '\\mathbb Z', shown: step >= 4 }] }
				]
			: [
					{ n: 2, cells: [{ tex: '0', shown: step >= 4 }, { tex: '0', shown: step >= 4 }, { tex: '\\mathbb Z', shown: step >= 6, hl: step >= 6 ? 'green' : undefined }] },
					{
						n: 1,
						cells: [
							{ tex: '\\mathbb Z^2', shown: step >= 3, hl: step === 5 || step === 3 ? 'gold' : undefined },
							{ tex: step === 1 ? '\\mathbb Z\\oplus {?}' : '\\mathbb Z^2', shown: step >= 1, hl: step === 5 ? 'gold' : step === 1 ? 'blue' : step === 2 ? 'violet' : undefined },
							{ tex: '\\mathbb Z^2', shown: step >= 6, hl: step >= 6 ? 'green' : undefined }
						]
					},
					{ n: 0, cells: [{ tex: '\\mathbb Z^2', shown: step >= 3 }, { tex: step === 1 ? '\\mathbb Z\\oplus {?}' : '\\mathbb Z^2', shown: step >= 1 }, { tex: '\\mathbb Z', shown: step >= 4 }] }
				]
	);

	const showU = $derived(step >= 1);
	const showV = $derived(step >= 2);
	const showW = $derived(step >= 3);
	const focusU = $derived(step === 1);
	const focusV = $derived(step === 2);
	const focusW = $derived(step === 3 || step === 5);

	// an arrowhead pointing right, on the overlap circles
	const chev = (x: number, y: number) => `M ${x - 6} ${y - 6} L ${x + 3} ${y} L ${x - 6} ${y + 6}`;
</script>

<div class="mvsq">
	<div class="top">
		<div class="pic">
			<Svg viewBox="0 0 360 300" maxHeight={330} label={t('A gluing square divided into a middle strip U, top and bottom strips V, and two thin overlap strips', 'مربعی که از سه قسمت درست شده: نوارِ وسط، U؛ نوارهای بالا و پایین، V؛ و دو نوارِ باریک که در هر دو هستند')}>
				<!-- strips -->
				{#if showV}
					<rect x={X0} y={sy(0.3)} width={S} height={S * 0.3} class="v" class:focus={focusV} />
					<rect x={X0} y={sy(1)} width={S} height={S * 0.3} class="v" class:focus={focusV} />
				{/if}
				{#if showU}
					<rect x={X0} y={sy(0.8)} width={S} height={S * 0.6} class="u" class:focus={focusU} />
				{/if}
				{#if showW}
					<rect x={X0} y={sy(0.3)} width={S} height={S * 0.1} class="w" class:focus={focusW} />
					<rect x={X0} y={sy(0.8)} width={S} height={S * 0.1} class="w" class:focus={focusW} />
				{/if}
				<GluingSquare preset={kind} {sides} x={X0} y={Y0} size={S} fill={!showU} corners />
				<!-- cores -->
				{#if showU}
					<line x1={X0} y1={sy(0.5)} x2={X0 + S} y2={sy(0.5)} class="core" />
					<text x={X0 + 16} y={sy(0.5) - 8} class="lbl start blue">{t('core of U', 'دایرهٔ مرکزی \u2066U\u2069')}</text>
				{/if}
				{#if showV}
					<text x={X0 + 16} y={sy(0) - 9} class="lbl start violet">{t('core of V', 'دایرهٔ مرکزی \u2066V\u2069')}</text>
				{/if}
				{#if showW}
					<!-- overlap circles -->
					{#each [0.25, 0.75] as f, i (f)}
						<line x1={X0} y1={sy(f)} x2={X0 + S} y2={sy(f)} class="ov" class:focus={focusW} />
						<path d={chev(X0 + S * 0.86, sy(f))} class="ovch" />
						<text x={X0 + S / 2} y={sy(f) - 17} class="lbl gold">
							{K ? (i ? t('second lap', 'دور دوم') : t('first lap', 'دور اول')) : i ? t('second circle', 'دایرهٔ دوم') : t('first circle', 'دایرهٔ اول')}
						</text>
					{/each}
					{#if K}
						<!-- the flip: matching dots are the same point of K -->
						<circle cx={X0 + S} cy={sy(0.25)} r="4.5" class="jdot" />
						<circle cx={X0} cy={sy(0.75)} r="4.5" class="jdot" />
						<circle cx={X0 + S} cy={sy(0.75)} r="4.5" class="jdot two" />
						<circle cx={X0} cy={sy(0.25)} r="4.5" class="jdot two" />
					{/if}
				{/if}
				<!-- legend letters -->
				{#if showU}<SvgTeX x={X0 - 54} y={sy(0.5)} tex={'U'} size={17} color="var(--blue)" w={24} h={24} />{/if}
				{#if showV}
					<SvgTeX x={X0 - 54} y={sy(0.12)} tex={'V'} size={17} color="var(--violet)" w={24} h={24} />
					<SvgTeX x={X0 - 54} y={sy(0.88)} tex={'V'} size={17} color="var(--violet)" w={24} h={24} />
				{/if}
			</Svg>
		</div>
		<div class="side ui">
			<div class="k">{K ? t('Klein bottle', 'بطری کلاین') : t('Torus', 'چنبره')}</div>
			<div class="pieces">
				<div><span class="sw u"></span><TeX tex={'U'} />: {K ? t('a Möbius band', 'یک نوار موبیوس') : t('a cylinder', 'یک استوانه')}</div>
				<div><span class="sw v"></span><TeX tex={'V'} />: {K ? t('a Möbius band', 'یک نوار موبیوس') : t('a cylinder', 'یک استوانه')}</div>
				<div><span class="sw w"></span><TeX tex={'U\\cap V'} />: {K ? t('one annulus', 'یک تاج دایره') : t('two annuli', 'دو تاج دایره')}</div>
			</div>
			{#if step >= 5}
				<div class="phi">
					<TeX tex={K ? '\\Phi_1\\colon \\mathbb Z\\to\\mathbb Z^2,\\ 1\\mapsto(2,-2)' : '\\Phi_1\\colon \\mathbb Z^2\\to\\mathbb Z^2,\\ (x,y)\\mapsto(x+y,-x-y)'} />
				</div>
			{/if}
		</div>
	</div>
	<MVTable {rows} heads={['H_n(U\\cap V)', 'H_n(U)\\oplus H_n(V)', K ? 'H_n(K)' : 'H_n(T^2)']} maps={['\\Phi', '\\Psi']} hlConnect={step >= 6 && !K ? 1 : null} />
	<div class="note">
		{#if isFa()}
			{#if step === 0}
				{K ? 'بالا و پایین صاف به هم چسبیده‌اند، چپ و راست برعکس.' : 'هر دو جفت ضلعِ روبه‌رو صاف به هم چسبیده‌اند.'}
			{:else if step === 1}
				{#if K}دو سرِ نوارِ وسط برعکس به هم چسبیده‌اند، پس نوار موبیوس است: \(U \simeq S^1\).{:else}دو سرِ نوارِ وسط صاف به هم چسبیده‌اند، پس استوانه است: \(U \simeq S^1\).{/if}
			{:else if step === 2}
				{#if K}نوارهای بالا و پایین از روی \(a\) به هم می‌چسبند و یک نوار موبیوسِ دیگر می‌سازند: \(V \simeq S^1\).{:else}نوارهای بالا و پایین از روی \(a\) به هم می‌چسبند و یک استوانهٔ دیگر می‌سازند: \(V \simeq S^1\).{/if}
			{:else if step === 3}
				{#if K}چون ضلع‌ها برعکس چسبیده‌اند، دو نوارِ باریک به هم وصل می‌شوند و <em>یک</em> تاج دایره می‌سازند: \(U\cap V \simeq S^1\).{:else}دو تاج دایرهٔ باریک، جدا از هم: \(U\cap V \simeq S^1 \sqcup S^1\).{/if}
			{:else if step === 4}
				حالا فقط ستونِ آخر مانده است. پایین‌ترین خانه‌اش را هم می‌دانیم، چون سطح همبند است.
			{:else if step === 5}
				{#if K}دایرهٔ مشترک دورِ هر کدام از دو دایرهٔ مرکزی <em>دو بار</em> می‌گردد: \(\Phi_1(1) = (2,-2)\).{:else}هر دایرهٔ مشترک دورِ هر کدام از دو دایرهٔ مرکزی یک بار می‌گردد: \(\Phi_1(x,y) = (x+y,\,-x-y)\).{/if}
			{:else if K}
				\(H_2(K) \cong \ker\Phi_1 = 0\) و \(H_1(K) \cong \Z^2/\langle(2,-2)\rangle \cong \Z\oplus\Z/2\).
			{:else}
				\(H_2(T^2) \cong \ker\Phi_1 \cong \Z\) و از \(0\to\operatorname{coker}\Phi_1\to H_1(T^2)\to\ker\Phi_0\to 0\) درمی‌آید \(H_1(T^2)\cong\Z^2\).
			{/if}
		{:else if step === 0}
			{K ? 'Top and bottom are glued straight, left and right with a flip.' : 'Both pairs of opposite sides are glued straight.'}
		{:else if step === 1}
			{#if K}The middle strip, its ends glued with a flip, is a Möbius band: \(U \simeq S^1\).{:else}The middle strip, its ends glued, is a cylinder: \(U \simeq S^1\).{/if}
		{:else if step === 2}
			{#if K}The top and bottom strips, glued along \(a\), form another Möbius band: \(V \simeq S^1\).{:else}The top and bottom strips, glued along \(a\), form another cylinder: \(V \simeq S^1\).{/if}
		{:else if step === 3}
			{#if K}The flip joins the two thin strips into <em>one</em> annulus: \(U\cap V \simeq S^1\).{:else}Two separate thin annuli: \(U\cap V \simeq S^1 \sqcup S^1\).{/if}
		{:else if step === 4}
			Now only the last column is unknown, except for its bottom entry: the surface is connected.
		{:else if step === 5}
			{#if K}The overlap circle goes <em>twice</em> around each core: \(\Phi_1(1) = (2,-2)\).{:else}Each overlap circle goes once around each core: \(\Phi_1(x,y) = (x+y,\,-x-y)\).{/if}
		{:else if K}
			\(H_2(K) \cong \ker\Phi_1 = 0\) and \(H_1(K) \cong \Z^2/\langle(2,-2)\rangle \cong \Z\oplus\Z/2\).
		{:else}
			\(H_2(T^2) \cong \ker\Phi_1 \cong \Z\), and \(0\to\operatorname{coker}\Phi_1\to H_1(T^2)\to\ker\Phi_0\to 0\) gives \(H_1(T^2)\cong\Z^2\).
		{/if}
	</div>
	<Controls>
		<Segmented
			bind:value={kind}
			label={t('Surface', 'سطح')}
			options={[
				{ value: 'torus', label: t('Torus', 'چنبره') },
				{ value: 'klein', label: t('Klein bottle', 'بطری کلاین') }
			]}
		/>
		<StepControls bind:step count={labels.length} {labels} interval={3400} />
	</Controls>
</div>

<style>
	.top {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0 1.2rem;
		padding: 0.6rem 0.8rem 0;
	}
	.pic {
		flex: 1 1 280px;
		max-width: 400px;
	}
	.side {
		flex: 1 1 200px;
		max-width: 280px;
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		font-size: 0.82rem;
		color: var(--ink-dim);
	}
	.side .k {
		font-size: 0.7rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--gold);
		font-weight: 650;
	}
	.pieces {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}
	.sw {
		display: inline-block;
		width: 0.8rem;
		height: 0.8rem;
		border-radius: 3px;
		margin-inline-end: 0.45rem;
		vertical-align: -0.1rem;
	}
	.sw.u {
		background: rgba(116, 169, 255, 0.55);
	}
	.sw.v {
		background: rgba(164, 147, 255, 0.55);
	}
	.sw.w {
		background: rgba(244, 215, 156, 0.75);
	}
	.phi {
		color: var(--gold-bright);
		font-size: 0.95rem;
	}
	.u {
		fill: rgba(116, 169, 255, 0.16);
		transition: fill 0.4s;
	}
	.u.focus {
		fill: rgba(116, 169, 255, 0.34);
	}
	.v {
		fill: rgba(164, 147, 255, 0.14);
		transition: fill 0.4s;
	}
	.v.focus {
		fill: rgba(164, 147, 255, 0.34);
	}
	.w {
		fill: rgba(244, 215, 156, 0.16);
		transition: fill 0.4s;
	}
	.w.focus {
		fill: rgba(244, 215, 156, 0.32);
	}
	.core {
		stroke: var(--blue);
		stroke-width: 2;
		stroke-dasharray: 6 5;
	}
	.ov {
		stroke: rgba(244, 215, 156, 0.8);
		stroke-width: 2;
	}
	.ov.focus {
		stroke: var(--gold-bright);
		stroke-width: 3;
		filter: drop-shadow(0 0 4px rgba(244, 215, 156, 0.75));
	}
	.ovch {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.jdot {
		fill: var(--gold-bright);
	}
	.jdot.two {
		fill: #fff;
		stroke: var(--gold-bright);
		stroke-width: 1.4;
	}
	.note {
		text-align: center;
		padding: 0 1rem 0.7rem;
		min-height: 3.6rem;
		font-size: 0.96rem;
		color: var(--ink-bright);
	}
	.lbl {
		font-family: var(--font-ui);
		font-size: 12.5px;
		text-anchor: middle;
		pointer-events: none;
	}
	.lbl.start {
		text-anchor: start;
	}
	.lbl.blue {
		fill: var(--blue) !important;
	}
	.lbl.violet {
		fill: var(--violet) !important;
	}
	.lbl.gold {
		fill: var(--gold-bright) !important;
	}
</style>
