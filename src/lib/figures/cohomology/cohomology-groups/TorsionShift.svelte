<script lang="ts">
	// Figure: the projective plane, homology and cohomology side by side. The
	// same "2" that makes H₁ = ℤ/2 reappears one degree higher as H² = ℤ/2.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import GluingSquare from '$lib/components/svg/GluingSquare.svelte';
	import MatrixView from '$lib/components/prose/MatrixView.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import { rp2Delta, cobd, bd } from './cells';
	import { t, isFa, isolateMath } from '$lib/i18n';

	let step = $state(0);
	const labels = $derived([
		t('The complex', 'همبافت'),
		t('Homology', 'همولوژی'),
		t('H⁰ and H¹', isolateMath('H⁰ و H¹')),
		'H² = ℤ/2',
		t('The shift', 'جابه‌جاییِ تاب'),
		t('With ℤ/2 coefficients', `با ضرایب ${isolateMath('ℤ/2')}`)
	]);

	const x0 = 74;
	const y0 = 34;
	const S = 200;
	const BL: [number, number] = [x0, y0 + S];
	const BR: [number, number] = [x0 + S, y0 + S];
	const TR: [number, number] = [x0 + S, y0];
	const TL: [number, number] = [x0, y0];

	const d2 = bd(rp2Delta, 2);
	const d1T = cobd(rp2Delta, 1);
	const mod2 = $derived(step === 5);
	const hom = $derived(step >= 1 ? (mod2 ? ['\\Z/2', '\\Z/2', '\\Z/2'] : ['\\Z', '\\Z/2', '0']) : ['?', '?', '?']);
	const coh = $derived(
		mod2 ? ['\\Z/2', '\\Z/2', '\\Z/2'] : [step >= 2 ? '\\Z' : '?', step >= 2 ? '0' : '?', step >= 3 ? '\\Z/2' : '?']
	);
	const isTorsion = (g: string) => g === '\\Z/2' && !mod2;
	const cols = [150, 245, 340];
	const rowY = [62, 162];
	// On a narrow plate the table is scaled down; its small labels grow (kl ≥ 1).
	let lw = $state(400);
	const kl = $derived(Math.min(1.4, Math.max(1, 400 / (lw || 400))));
</script>

<div class="ts">
	<div class="pic">
		<Svg viewBox="30 0 300 280" maxHeight={300} label={t('The projective plane as a square with opposite sides glued with a twist, cut into two triangles', 'صفحهٔ تصویری: مربعی که ضلع‌های روبه‌رویش با پیچ‌خوردگی به هم چسبیده‌اند، بریده به دو مثلث')}>
			<GluingSquare
				preset="rp2"
				x={x0}
				y={y0}
				size={S}
				fill={false}
				sides={{ left: { label: 'b', dir: 1, marks: 2, color: 'var(--teal)' }, right: { label: 'b', dir: -1, marks: 2, color: 'var(--teal)' } }}
			/>
			<polygon points="{BL.join(',')} {BR.join(',')} {TL.join(',')}" class="tri" class:hot={step === 1 || step === 3} />
			<polygon points="{TR.join(',')} {BR.join(',')} {TL.join(',')}" class="tri" class:hot={step === 1 || step === 3} />
			<line x1={BR[0]} y1={BR[1]} x2={TL[0]} y2={TL[1]} class="diag" class:hot={step === 1 || step === 4} />
			<path d="M {x0 + S / 2 + 7} {y0 + S / 2 - 3} L {x0 + S / 2 - 3} {y0 + S / 2 - 3} L {x0 + S / 2 - 3} {y0 + S / 2 + 7}" class="chev" />
			<SvgTeX x={x0 + S / 2 + 24} y={y0 + S / 2} tex="c" size={18} color="var(--violet)" w={30} h={26} />
			<SvgTeX x={x0 + S * 0.3} y={y0 + S * 0.7} tex={'T_1'} size={17} color="var(--ink-dim)" w={40} h={26} />
			<SvgTeX x={x0 + S * 0.7} y={y0 + S * 0.3} tex={'T_2'} size={17} color="var(--ink-dim)" w={40} h={26} />
			{#each [BL, TR] as c, i (i)}
				<circle cx={c[0]} cy={c[1]} r="7.5" class="v" />
			{/each}
			{#each [BR, TL] as c, i (i)}
				<circle cx={c[0]} cy={c[1]} r="7.5" class="w" />
			{/each}
			<SvgTeX x={BL[0] - 16} y={BL[1] + 14} tex="v" size={15} color="var(--gold-bright)" w={24} h={22} />
			<SvgTeX x={TR[0] + 16} y={TR[1] - 12} tex="v" size={15} color="var(--gold-bright)" w={24} h={22} />
			<SvgTeX x={BR[0] + 16} y={BR[1] + 14} tex="w" size={15} color="var(--teal)" w={24} h={22} />
			<SvgTeX x={TL[0] - 16} y={TL[1] - 12} tex="w" size={15} color="var(--teal)" w={24} h={22} />
		</Svg>
		<!-- the matrices at work in this step -->
		<div class="mats">
			{#if step === 1 || step === 4}
				<MatrixView M={d2} rowLabels={step === 4 ? undefined : ['a', 'b', 'c']} colLabels={step === 4 ? undefined : ['T_1', 'T_2']} caption={'\\partial_2 ='} />
			{/if}
			{#if step >= 2}
				<MatrixView M={mod2 ? d1T.map((r) => r.map(Math.abs)) : d1T} rowLabels={step === 4 ? undefined : ['T_1', 'T_2']} colLabels={step === 4 ? undefined : ['a', 'b', 'c']} caption={mod2 ? '\\delta_1 \\equiv' : '\\delta_1 ='} />
			{/if}
		</div>
	</div>
	<div class="ladder" bind:clientWidth={lw}>
		<Svg viewBox="0 0 400 220" maxHeight={230} label={t('Homology and cohomology groups of the projective plane in degrees 0, 1, 2', 'گروه‌های همولوژی و کوهمولوژیِ صفحهٔ تصویری در درجه‌های ۰ و ۱ و ۲')}>
			{#each cols as x, k (k)}
				<SvgTeX {x} y={20} tex={`k = ${k}`} size={13 * kl} color="var(--ink-faint)" w={60 * kl} h={22 * kl} />
			{/each}
			<SvgTeX x={52} y={rowY[0]} tex={mod2 ? 'H_k(\\,\\cdot\\,;\\Z/2)' : 'H_k'} size={17 * (mod2 ? 1 : kl)} color="var(--violet)" w={100} h={30} />
			<SvgTeX x={52} y={rowY[1]} tex={mod2 ? 'H^k(\\,\\cdot\\,;\\Z/2)' : 'H^k'} size={17 * (mod2 ? 1 : kl)} color="var(--gold-bright)" w={100} h={30} />
			{#if step >= 4 && !mod2}
				<path d="M {cols[1] + 22} {rowY[0] + 20} C {cols[1] + 60} {rowY[0] + 70}, {cols[2] - 50} {rowY[1] - 70}, {cols[2] - 20} {rowY[1] - 22}" class="shift" marker-end="url(#arrow-rose)" />
				<text x={cols[1] - 34} y={(rowY[0] + rowY[1]) / 2 + 1} class="moves" style="font-size:{13 * kl}px">{t('torsion moves up', 'تاب یک درجه بالا می‌رود')}</text>
			{/if}
			{#each [0, 1, 2] as k (k)}
				<rect x={cols[k] - 34} y={rowY[0] - 20} width="68" height="40" rx="10" class="cell" class:tor={isTorsion(hom[k])} />
				<SvgTeX x={cols[k]} y={rowY[0]} tex={hom[k]} size={18} color={isTorsion(hom[k]) ? 'var(--rose)' : 'var(--ink-bright)'} w={68} h={36} />
				<rect x={cols[k] - 34} y={rowY[1] - 20} width="68" height="40" rx="10" class="cell" class:tor={isTorsion(coh[k])} />
				<SvgTeX x={cols[k]} y={rowY[1]} tex={coh[k]} size={18} color={isTorsion(coh[k]) ? 'var(--rose)' : 'var(--ink-bright)'} w={68} h={36} />
			{/each}
		</Svg>
	</div>
	<div class="text">
		{#if isFa()}
			{#if step === 0}
				<p>
					ضلع‌های روبه‌روی یک مربع را با پیچ‌خوردگی به هم بچسبانید: \(a\) به \(a\) و \(b\) به \(b\)، پیکان روی پیکان. از گوشه‌ها دو رأس
					می‌ماند، \(v\) و \(w\)؛ یال‌ها \(a\) و \(b\) هستند (از \(v\) به \(w\)) و قطرِ \(c\) (از \(w\) به \(w\))؛ و دو مثلث داریم با
				</p>
				<p class="eq">\(\partial T_1 = a - b + c, \qquad \partial T_2 = -a + b + c.\)</p>
			{:else if step === 1}
				<p>
					مرزِ هیچ ترکیبی از \(T_1\) و \(T_2\) صفر نیست، پس \(H_2 = 0\). دورهای درجهٔ \(1\) ترکیب‌های \(c\) و \(a - b\) هستند، و \(\partial T_1\)
					می‌گوید \(a - b\) با \(-c\) همولوگ است. پس \(c\) گروه \(H_1\) را تولید می‌کند؛ و چون \(\partial(T_1 + T_2) = 2c\)، دو برابرِ \(c\) مرز است، ولی
					خودِ \(c\) مرز نیست. نتیجه: \(H_1 = \Z/2\).
				</p>
			{:else if step === 2}
				<p>
					برای اینکه \(\varphi\) یک \(1\)-هم‌دور باشد باید \(\varphi(a) - \varphi(b) + \varphi(c) = 0\) و \(-\varphi(a) + \varphi(b) + \varphi(c) = 0\). جمعشان
					می‌شود \(2\varphi(c) = 0\)، پس در \(\Z\) داریم \(\varphi(c) = 0\) و \(\varphi(a) = \varphi(b)\). این‌ها درست همان هم‌مرزهای
					\(\delta f = (s, s, 0)\) هستند، با \(s = f(w) - f(v)\). پس \(H^0 = \Z\) و \(H^1 = 0\): هیچ اندازه‌گیری‌ای با عدد صحیح طوقهٔ پیچ‌خورده را نمی‌بیند.
				</p>
			{:else if step === 3}
				<p>
					هر \(2\)-هم‌زنجیر جفتی \((p, q)\) از مقدارها روی \(T_1\) و \(T_2\) است. هر هم‌مرزِ \(\delta\varphi\) به شکلِ
					\((x - y + z,\; -x + y + z)\) است و مجموعِ دو مقدارش، \(2z\)، همیشه زوج. هر جفتی که در آن \(p + q\) زوج باشد به دست می‌آید، و زوجیتِ \(p + q\) را هم
					نمی‌شود عوض کرد:
				</p>
				<p class="eq">\(H^2 = \Z^2 / \im \delta_1 \cong \Z/2,\)</p>
				<p class="eq">\([(p, q)] \mapsto p + q \bmod 2.\)</p>
			{:else if step === 4}
				<p>
					همان یک \(2\) هر دو کار را کرده است. در همولوژی، در \(\partial_2\) نشسته است و در \(H_1\) تاب می‌سازد؛ ترانهاده که بگیریم، در \(\delta_1\)
					نشسته است و در \(H^2\) تاب می‌سازد. به‌طور کلی، بخش‌های آزادِ \(H_k\) و \(H^k\) یکی‌اند، و تابِ \(H_{k-1}\) یک درجه بالا می‌رود و به \(H^k\) می‌رسد.
				</p>
			{:else}
				<p>
					با ضرایب \(\Z/2\)، معادلهٔ \(2\varphi(c) = 0\) برای هر \(\varphi(c)\) برقرار است. پس \(\varphi = (1, 0, 1)\) هم‌دوری است که هم‌مرز نیست:
					\(H^1(\RP^2; \Z/2) = \Z/2\). همهٔ گروه‌ها \(\Z/2\) می‌شوند، هم در همولوژی و هم در کوهمولوژی.
				</p>
			{/if}
		{:else}
			{#if step === 0}
				<p>
					Glue opposite sides of a square with a twist: \(a\) to \(a\) and \(b\) to \(b\), with the arrows. The corners become two vertices
					\(v\) and \(w\); the edges are \(a, b\) (from \(v\) to \(w\)) and the diagonal \(c\) (from \(w\) to \(w\)); the faces are two triangles
					with
				</p>
				<p class="eq">\(\partial T_1 = a - b + c, \qquad \partial T_2 = -a + b + c.\)</p>
			{:else if step === 1}
				<p>
					No combination of \(T_1, T_2\) has boundary \(0\), so \(H_2 = 0\). The cycles in degree 1 are the combinations of \(c\) and \(a - b\), and
					\(\partial T_1\) says that \(a - b\) is homologous to \(-c\). So \(c\) generates \(H_1\); and since \(\partial(T_1 + T_2) = 2c\), twice \(c\)
					bounds, while \(c\) itself does not. That gives \(H_1 = \Z/2\).
				</p>
			{:else if step === 2}
				<p>
					A 1-cocycle \(\varphi\) needs \(\varphi(a) - \varphi(b) + \varphi(c) = 0\) and \(-\varphi(a) + \varphi(b) + \varphi(c) = 0\). Adding:
					\(2\varphi(c) = 0\), so in \(\Z\) we get \(\varphi(c) = 0\) and \(\varphi(a) = \varphi(b)\). Those are exactly the coboundaries
					\(\delta f = (s, s, 0)\) with \(s = f(w) - f(v)\). So \(H^0 = \Z\) and \(H^1 = 0\): no integer measurement can see the twisted loop.
				</p>
			{:else if step === 3}
				<p>
					A 2-cochain is a pair \((p, q)\) of values on \(T_1, T_2\). A coboundary \(\delta\varphi\) is
					\((x - y + z,\; -x + y + z)\), whose sum \(2z\) is always even. Every pair with \(p + q\) even is reached, and the parity of \(p + q\)
					cannot be changed:
				</p>
				<p class="eq">\(H^2 = \Z^2 / \im \delta_1 \cong \Z/2,\)</p>
				<p class="eq">\([(p, q)] \mapsto p + q \bmod 2.\)</p>
			{:else if step === 4}
				<p>
					The same \(2\) did both jobs. In homology it sits in \(\partial_2\) and makes torsion in \(H_1\); transposed, it sits in
					\(\delta_1\) and makes torsion in \(H^2\). In general the free parts of \(H_k\) and \(H^k\) agree, and the torsion of \(H_{k-1}\) moves up to
					\(H^k\).
				</p>
			{:else}
				<p>
					With coefficients in \(\Z/2\) the equation \(2\varphi(c) = 0\) holds for every \(\varphi(c)\), so \(\varphi = (1, 0, 1)\) is a cocycle that
					is not a coboundary: \(H^1(\RP^2; \Z/2) = \Z/2\). Every group becomes \(\Z/2\), in homology and in cohomology alike.
				</p>
			{/if}
		{/if}
	</div>
</div>
<Controls>
	<StepControls bind:step count={6} {labels} interval={4200} />
</Controls>

<style>
	.ts {
		display: grid;
		grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
		grid-template-areas: 'pic ladder' 'pic text';
		grid-template-rows: auto 1fr;
		gap: 0.2rem 1.2rem;
		padding: 0.8rem 1.1rem 0.6rem;
		align-items: start;
	}
	.pic {
		grid-area: pic;
		align-self: start;
	}
	.mats {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 0.4rem 0.8rem;
		min-height: 8.2rem;
		direction: ltr;
	}
	.ladder {
		grid-area: ladder;
	}
	.text {
		grid-area: text;
		font-size: 0.95rem;
		line-height: 1.6;
	}
	@media (max-width: 760px) {
		.ts {
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas: 'pic' 'ladder' 'text';
			grid-template-rows: none;
		}
		.mats {
			min-height: 0;
		}
	}
	.text p {
		margin: 0 0 0.6em;
	}
	.eq {
		text-align: center;
		color: var(--ink-bright);
	}
	.tri {
		fill: rgba(116, 169, 255, 0.07);
		transition: fill 0.3s;
	}
	.tri.hot {
		fill: rgba(164, 147, 255, 0.2);
	}
	.diag {
		stroke: var(--violet);
		stroke-width: 2.4;
		stroke-linecap: round;
		transition: filter 0.3s;
	}
	.diag.hot {
		stroke: var(--rose);
		filter: drop-shadow(0 0 5px rgba(242, 141, 182, 0.8));
	}
	.chev {
		fill: none;
		stroke: var(--violet);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.v {
		fill: url(#vertex-fill);
		stroke: #060912;
		stroke-width: 1.3;
	}
	.w {
		fill: var(--teal);
		stroke: #060912;
		stroke-width: 1.3;
	}
	.cell {
		fill: rgba(10, 15, 29, 0.8);
		stroke: var(--line);
		stroke-width: 1;
		transition: stroke 0.3s;
	}
	.cell.tor {
		stroke: var(--rose);
		fill: rgba(242, 141, 182, 0.1);
	}
	.moves {
		fill: var(--rose) !important;
		font-family: var(--font-ui);
		text-anchor: middle;
		dominant-baseline: central;
	}
	.shift {
		fill: none;
		stroke: var(--rose);
		stroke-width: 2.2;
		stroke-dasharray: 5 4;
	}
</style>
