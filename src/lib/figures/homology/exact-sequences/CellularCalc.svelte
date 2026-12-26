<script lang="ts">
	// A cellular homology calculator. Mode 1: type a polygon word (one 2-cell glued
	// along it); see the polygon, the vertex classes, the cellular chain complex and
	// H₀, H₁, H₂. Mode 2: the cell ladders of ℝPⁿ, ℂPⁿ and Sⁿ.
	import { both } from '$lib/theme';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import MatrixView from '$lib/components/prose/MatrixView.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import { groupTeX, type HomologyGroup } from '$lib/math/homology';
	import { isFa, num, t } from '$lib/i18n';
	import { chevron, polygonGeometry } from './polygon';
	import { identifySurface, ladder, ladderHomology, parseWord, polygonComplex, polygonHomology, wordTeX, type LadderSpace } from './cellular';

	let mode = $state<'word' | 'ladder'>('word');
	let input = $state('abab^-1');
	const presets = $derived([
		{ label: t('Torus', 'چنبره'), word: 'aba^-1b^-1' },
		{ label: t('Klein bottle', 'بطری کلاین'), word: 'abab^-1' },
		{ label: 'ℝP² (aa)', word: 'aa' },
		{ label: 'ℝP² (abab)', word: 'abab' },
		{ label: t('Sphere', 'کره'), word: 'aa^-1' },
		{ label: t('Genus 2', 'گونهٔ ۲'), word: 'a1b1a1^-1b1^-1a2b2a2^-1b2^-1' },
		{ label: t('Three cross-caps', 'سه کلاهک ضربدری'), word: 'aabbcc' },
		{ label: t('Dunce cap', 'کلاه بوقی'), word: 'aaa^-1' },
		{ label: t('Möbius band', 'نوار موبیوس'), word: 'abcb' }
	]);

	const parsed = $derived(parseWord(input));
	const P = $derived(parsed.error ? null : polygonComplex(parsed.letters));
	const H = $derived(P ? polygonHomology(P) : null);
	const info = $derived(P ? identifySurface(P) : null);

	const edgeColors = [both('#f4d79c'), both('#5fd6cf'), both('#a493ff'), both('#f28db6'), both('#74a9ff'), both('#84d9a2'), both('#f4b55f'), both('#ebe5d5')];
	const vertexColors = [both('#fff1d0'), both('#74a9ff'), both('#f28db6'), both('#84d9a2'), both('#a493ff'), both('#5fd6cf'), both('#f4b55f'), both('#ebe5d5')];
	const vName = (i: number) => 'PQRSTUVWXYZ'[i] ?? `v_{${i}}`;
	const isZero = (g: HomologyGroup) => g.rank === 0 && g.torsion.length === 0;
	const power = (n: number) => (n === 1 ? '\\mathbb Z' : `\\mathbb Z^{${n}}`);
	const eTeX = (name: string) => {
		const m = name.match(/^([a-z])(\d*)$/);
		return m ? m[1] + (m[2] ? `_{${m[2]}}` : '') : name;
	};

	// ── the polygon ──
	const CX = 180;
	const CY = 172;
	const geom = $derived(P ? polygonGeometry(P.letters.length, CX, CY, P.letters.length <= 2 ? 108 : 128) : null);

	// ── ladder mode ──
	let space = $state<LadderSpace>('RP');
	let n = $state(4);
	let mod2 = $state(false);
	const maxN = $derived(space === 'CP' ? 4 : 8);
	$effect(() => {
		if (n > maxN) n = maxN;
	});
	const L = $derived(ladder(space, Math.min(n, maxN)));
	const LH = $derived(ladderHomology(L, mod2));
	const spaceTeX = $derived(space === 'RP' ? `\\RP^{${n}}` : space === 'CP' ? `\\CP^{${n}}` : `S^{${n}}`);
	const ks = $derived(Array.from({ length: L.top + 1 }, (_, i) => L.top - i));
</script>

<div class="calc">
	<div class="modebar">
		<Segmented
			bind:value={mode}
			label={t('Calculator mode', 'حالتِ ماشین‌حساب')}
			options={[
				{ value: 'word', label: t('Polygon words', 'کلمه و چندضلعی') },
				{ value: 'ladder', label: 'ℝPⁿ, ℂPⁿ, Sⁿ' }
			]}
		/>
	</div>

	{#if mode === 'word'}
		<div class="inrow ui">
			<label class="in">
				<span class="lbl">{t('word', 'کلمه')}</span>
				<input type="text" dir="ltr" bind:value={input} spellcheck="false" autocomplete="off" aria-label={t('edge word, e.g. aba^-1b^-1', 'کلمه‌ای از حرفِ یال‌ها، مثلاً aba^-1b^-1')} />
			</label>
			<span class="hintx"
				>{t('inverse:', 'وارون:')} <code>a^-1</code>{t(',', '،')} <code>a'</code>{t(',', '،')} <code>a⁻¹</code> {t('or', 'یا')} <code>A</code> · {t('subscripts:', 'اندیس:')} <code>a1</code></span
			>
		</div>
		<div class="presets">
			{#each presets as p (p.word)}
				<Button variant="ghost" active={input === p.word} onclick={() => (input = p.word)}>{p.label}</Button>
			{/each}
		</div>

		{#if parsed.error || !P || !geom || !H || !info}
			<p class="err ui">{parsed.error}</p>
		{:else}
			<div class="body">
				<div class="poly">
					<Svg viewBox="0 0 360 344" maxHeight={360} label={t('The polygon with its sides labelled by the word', 'چندضلعی‌ای که حرف‌های کلمه روی ضلع‌هایش نوشته شده')}>
						<path d={geom.outline} class="face" />
						<SvgTeX x={CX} y={CY} tex={'e^2'} size={20} color="var(--violet)" w={40} h={30} />
						{#each P.letters as l, i (i)}
							{@const e = geom.sides[i]}
							{@const col = edgeColors[P.edges.indexOf(l.name) % edgeColors.length]}
							<path d={e.d} fill="none" stroke={col} stroke-width="3" stroke-linecap="round" class="side" />
							<path d={chevron(e.mid, e.tan, l.exp)} fill="none" stroke={col} stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
							<SvgTeX x={e.mid[0] + e.out[0] * 22} y={e.mid[1] + e.out[1] * 22} tex={eTeX(l.name)} size={P.letters.length > 12 ? 14 : 18} color={col} w={40} h={24} />
						{/each}
						{#each geom.corners as c, i (i)}
							{@const vc = P.cornerClass[i]}
							<circle cx={c[0]} cy={c[1]} r="10.5" fill={vertexColors[vc % vertexColors.length]} stroke="#060912" stroke-width="1.5" />
							<text x={c[0]} y={c[1]} dy="0.36em" text-anchor="middle" class="vl">{vName(vc)}</text>
						{/each}
					</Svg>
					<div class="wordtex"><TeX tex={wordTeX(P.letters)} /></div>
				</div>
				<div class="alg">
					<div class="cells ui">
						<span><b>{num(P.nVertices)}</b> {t(P.nVertices === 1 ? 'vertex' : 'vertices', 'رأس')}</span>
						<span><b>{num(P.edges.length)}</b> {t(P.edges.length === 1 ? 'edge' : 'edges', 'یال')}</span>
						<span><b>{num(1)}</b> {t('face', 'وجه')}</span>
						<span class="chi"><TeX tex={`\\chi = ${P.nVertices} - ${P.edges.length} + 1 = ${info.chi}`} /></span>
					</div>
					<div class="cx">
						<TeX tex={`0\\to\\mathbb Z \\xrightarrow{\\ d_2\\ } ${power(P.edges.length)} \\xrightarrow{\\ d_1\\ } ${power(P.nVertices)} \\to 0`} />
					</div>
					<div class="mats">
						<div class="mat">
							<MatrixView M={P.d2} rowLabels={P.edges.map(eTeX)} colLabels={['e^2']} caption={'d_2 ='} cellClass={() => 'gold'} />
							<div class="why ui">{t('exponent sum of each letter', 'جمع نماهای هر حرف')}</div>
						</div>
						<div class="mat">
							<MatrixView M={P.d1} rowLabels={Array.from({ length: P.nVertices }, (_, i) => vName(i))} colLabels={P.edges.map(eTeX)} caption={'d_1 ='} />
							<div class="why ui">{t('end − start of each edge', 'آخر منهای اولِ هر یال')}</div>
						</div>
					</div>
					<div class="res">
						{#each [0, 1, 2] as k (k)}
							<div class="hk" class:tors={H[k].torsion.length > 0}>
								<TeX tex={`H_{${k}} ${isZero(H[k]) ? '=' : '\\cong'} ${groupTeX(H[k])}`} />
							</div>
						{/each}
					</div>
					<div class="ident ui">
						{#if isFa()}
							{#if info.closed}
								یک سطح بسته: <b>{info.name}</b>
								{#if info.tex}<TeX tex={`(${info.tex})`} />{/if}، {info.orientable ? 'جهت‌پذیر' : 'جهت‌ناپذیر'}.
							{:else}
								بعضی از حرف‌ها دقیقاً دو بار نیامده‌اند: این <b>{info.name}</b> است.
							{/if}
						{:else if info.closed}
							A closed surface: <b>{info.name}</b>
							{#if info.tex}<TeX tex={`(${info.tex})`} />{/if}, {info.orientable ? 'orientable' : 'non-orientable'}.
						{:else}
							Not every letter occurs twice: this is <b>{info.name}</b>.
						{/if}
					</div>
				</div>
			</div>
		{/if}
	{:else}
		<div class="ladder">
			<div class="lhead">
				<TeX tex={spaceTeX} />
				<span class="ui sub">
					{space === 'RP'
						? t(`one cell in each dimension from 0 to ${n}`, `در هر بُعد از ۰ تا ${num(n)} یک سلول`)
						: space === 'CP'
							? t(`one cell in each even dimension from 0 to ${2 * n}`, `در هر بُعدِ زوج از ۰ تا ${num(2 * n)} یک سلول`)
							: t(`one 0-cell and one ${n}-cell`, `یک ۰-سلول و یک ${num(n)}-سلول`)}
				</span>
			</div>
			<div class="chips">
				<span class="zero"><TeX tex={'0\\to'} /></span>
				{#each ks as k, i (k)}
					<div class="chip" class:empty={!L.cells[k]}>
						<div class="c"><TeX tex={L.cells[k] ? `C_{${k}} = ${mod2 ? '\\mathbb Z/2' : '\\mathbb Z'}` : `C_{${k}} = 0`} /></div>
						<div class="h" class:t={LH[k].torsion.length > 0} class:z={isZero(LH[k])}>
							<TeX tex={`H_{${k}} ${isZero(LH[k]) ? '=' : '\\cong'} ${groupTeX(LH[k], mod2 ? 'Z2' : 'Z')}`} />
						</div>
					</div>
					{#if i < ks.length - 1}
						{@const d = L.degrees[k]}
						<span class="dk" class:two={d !== null && (mod2 ? d % 2 !== 0 : d !== 0)}>
							<TeX tex={d === null ? '\\to' : `\\xrightarrow{\\times ${mod2 ? d % 2 : d}}`} />
						</span>
					{/if}
				{/each}
				<span class="zero"><TeX tex={'\\to 0'} /></span>
			</div>
			<p class="explain ui">
				{#if isFa()}
					{#if space === 'RP'}
						مرزِ \(k\)-سلول دو بار دورِ \(\RP^{k-1}\) می‌پیچد: یک بار با نگاشت همانی و یک بار با نگاشت متقاطر، که درجه‌اش \((-1)^k\) است. پس \(d_k = 1 + (-1)^k\)، یعنی وقتی \(k\) زوج است \(\times 2\) و وقتی فرد است \(0\). به پیمانهٔ \(2\) همه صفر می‌شوند.
					{:else if space === 'CP'}
						در بُعدهای فرد سلولی نداریم، پس هر نگاشت مرزی یا از \(0\) می‌آید یا به \(0\) می‌رود. همه صفرند، و به هر سلول یک گروه همولوژی می‌رسد که فقط مالِ خودش است.
					{:else}
						فقط یک \(0\)-سلول داریم و یک \(n\)-سلول، پس مرز جایی ندارد که برود (برای \(n = 1\) دو سرِ یال یک رأس‌اند، پس \(d_1 = 0\)).
					{/if}
				{:else if space === 'RP'}
					The boundary of the \(k\)-cell wraps twice around \(\RP^{k-1}\): once by the identity, once by the antipodal map, of degree \((-1)^k\). So \(d_k = 1 + (-1)^k\): it is \(\times 2\) when \(k\) is even and \(0\) when \(k\) is odd. Modulo \(2\) all of them vanish.
				{:else if space === 'CP'}
					There are no cells in odd dimensions, so every boundary map goes to or from \(0\). All of them vanish, and every cell gets a homology group of its own.
				{:else}
					With only a \(0\)-cell and an \(n\)-cell there is nothing for the boundary to hit (for \(n = 1\) the edge’s two ends are the same vertex, so \(d_1 = 0\)).
				{/if}
			</p>
		</div>
		<Controls>
			<Segmented
				bind:value={space}
				label={t('Space', 'فضا')}
				options={[
					{ value: 'RP', label: 'ℝPⁿ' },
					{ value: 'CP', label: 'ℂPⁿ' },
					{ value: 'S', label: 'Sⁿ' }
				]}
			/>
			<Stepper bind:value={n} min={1} max={maxN} label="n" />
			<Toggle bind:checked={mod2} label={t('Coefficients ℤ/2', 'ضریب‌های \u2066ℤ/2\u2069')} />
		</Controls>
	{/if}
</div>

<style>
	.modebar {
		display: flex;
		justify-content: center;
		padding: 0.9rem 1rem 0.2rem;
	}
	.inrow {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.5rem 1rem;
		padding: 0.6rem 1rem 0.3rem;
	}
	.in {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
	}
	.in .lbl {
		font-size: 0.7rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}
	.in input {
		font-family: var(--font-mono);
		font-size: 1rem;
		padding: 0.45rem 0.7rem;
		min-width: 14rem;
		max-width: 70vw;
		border-radius: 9px;
		border: 1px solid var(--line);
		background: rgba(5, 8, 16, 0.7);
		color: var(--gold-pale);
		outline: none;
	}
	.in input:focus {
		border-color: var(--gold);
		box-shadow: 0 0 0 3px rgba(216, 178, 110, 0.15);
	}
	.hintx {
		font-size: 0.72rem;
		color: var(--ink-faint);
	}
	.hintx code {
		font-size: 0.85em;
		padding: 0.05em 0.3em;
	}
	.presets {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.35rem;
		padding: 0.3rem 0.8rem 0.4rem;
	}
	.err {
		text-align: center;
		color: var(--amber);
		font-size: 0.85rem;
		padding: 1rem;
	}
	.body {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1.4rem;
		align-items: center;
		justify-content: center;
		padding: 0.2rem 0.9rem 1rem;
	}
	.poly {
		flex: 1 1 260px;
		max-width: 360px;
	}
	.wordtex {
		text-align: center;
		color: var(--ink-bright);
		font-size: 1.05rem;
		margin-top: -0.4rem;
		overflow-x: auto;
	}
	.face {
		fill: rgba(143, 124, 247, 0.14);
	}
	.side {
		transition: stroke 0.3s;
	}
	.vl {
		font-family: var(--font-ui);
		font-size: 12px;
		font-weight: 700;
		fill: #0b1020 !important;
	}
	.alg {
		flex: 1 1 300px;
		max-width: 460px;
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		min-width: 0;
	}
	.cells {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 0.9rem;
		font-size: 0.8rem;
		color: var(--ink-dim);
		align-items: baseline;
	}
	.cells b {
		color: var(--ink-bright);
	}
	.cells .chi {
		color: var(--ink-bright);
	}
	.cx {
		color: var(--ink-bright);
		overflow-x: auto;
	}
	.mats {
		direction: ltr;
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1rem;
		align-items: flex-start;
	}
	:global([dir='rtl']) .mats {
		justify-content: flex-end;
	}
	.mat {
		min-width: 0;
		max-width: 100%;
	}
	.mat :global(th .katex) {
		font-size: 1.2em;
	}
	.why {
		font-size: 0.68rem;
		color: var(--ink-faint);
		text-align: center;
	}
	.res {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 0.6rem;
	}
	.hk {
		padding: 0.35rem 0.7rem;
		border-radius: 9px;
		border: 1px solid rgba(244, 215, 156, 0.35);
		background: rgba(216, 178, 110, 0.08);
		color: var(--gold-bright);
		font-size: 1.02rem;
	}
	.hk.tors {
		border-color: rgba(242, 141, 182, 0.55);
		background: rgba(242, 141, 182, 0.09);
		color: var(--rose);
	}
	.ident {
		font-size: 0.82rem;
		color: var(--ink-dim);
	}
	.ident b {
		color: var(--ink-bright);
	}
	.ladder {
		padding: 0.6rem 1rem 0.2rem;
	}
	.lhead {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: center;
		gap: 0.3rem 0.9rem;
		font-size: 1.3rem;
		color: var(--ink-bright);
	}
	.lhead .sub {
		font-size: 0.78rem;
		color: var(--ink-faint);
	}
	.chips {
		direction: ltr;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.6rem 0.3rem;
		padding: 0.9rem 0;
	}
	.chip {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
		padding: 0.45rem 0.55rem;
		border-radius: 10px;
		border: 1px solid var(--line);
		background: rgba(255, 255, 255, 0.025);
		font-size: 0.86rem;
		min-width: 4.6rem;
	}
	.chip.empty {
		opacity: 0.45;
		border-style: dashed;
	}
	.chip .c {
		color: var(--ink-dim);
	}
	.chip .h {
		color: var(--gold-bright);
		font-size: 0.95rem;
	}
	.chip .h.t {
		color: var(--rose);
	}
	.chip .h.z {
		color: var(--ink-faint);
	}
	.dk {
		color: var(--ink-faint);
		font-size: 0.85rem;
	}
	.dk.two {
		color: var(--violet);
	}
	.zero {
		color: var(--ink-faint);
	}
	.explain {
		text-align: center;
		font-size: 0.84rem;
		color: var(--ink-dim);
		max-width: 40rem;
		margin: 0 auto 0.6rem;
	}
</style>
