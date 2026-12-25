<script lang="ts">
	// The integers, coloured by their coset of nℤ: sort them into rows (each a
	// shifted copy of nℤ), then collapse every row into a single dot. The n dots
	// that remain ARE the group ℤ/nℤ. Pick representatives to see that adding
	// cosets does not depend on which representatives you pick. On the number line,
	// gold hops of length n run through the subgroup nℤ.
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import { t, isFa, num, isolateMath } from '$lib/i18n';
	import { residueColor, mod, fmtInt } from '../groups/zn';

	let n = $state(3);
	let stage = $state<0 | 1 | 2>(0);
	let cw = $state(700);
	let a = $state<number | null>(null);
	let b = $state<number | null>(null);

	const s = new Tween(0, { duration: 900, easing: cubicInOut });
	$effect(() => {
		s.set(stage, { duration: prefersReducedMotion.current ? 0 : 900 });
	});

	const narrow = $derived(cw < 560);
	const W = $derived(narrow ? 340 : 680);
	const K = $derived(narrow ? 5 : 9);
	const H = 290;
	// the row labels of stage 2 need room on the left; the bare number line is centred
	const x0L = $derived(narrow ? 30 : 48);
	const x1L = $derived(narrow ? 76 : 112);
	const x1R = $derived(W - (narrow ? 16 : 28));
	const ints = $derived(Array.from({ length: 2 * K + 1 }, (_, i) => i - K));
	const step1 = $derived((x1R - x1L) / (2 * K));
	const x0Of = (k: number) => x0L + ((k + K) * (W - 2 * x0L)) / (2 * K);
	const x1Of = (k: number) => x1L + (k + K) * step1;
	const rowY = (r: number) => H / 2 + (r - (n - 1) / 2) * Math.min(48, 200 / Math.max(1, n - 1));
	const ringR = $derived(narrow ? 74 : 92);
	const tokenPos = (r: number): [number, number] => {
		const ang = -Math.PI / 2 + (2 * Math.PI * r) / n;
		return [W / 2 + ringR * Math.cos(ang), H / 2 + ringR * Math.sin(ang)];
	};
	const ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
	function pos(k: number, sv: number): [number, number] {
		const r = mod(k, n);
		const p0: [number, number] = [x0Of(k), H / 2];
		const p1: [number, number] = [x1Of(k), rowY(r)];
		const p2 = tokenPos(r);
		if (sv <= 1) {
			const u = ease(Math.max(0, sv));
			return [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u];
		}
		const u = ease(Math.min(1, sv - 1));
		return [p1[0] + (p2[0] - p1[0]) * u, p1[1] + (p2[1] - p1[1]) * u];
	}

	const sv = $derived(s.current);
	const labelOpacity = $derived(Math.max(0, 1 - Math.max(0, sv - 1) * 2.2));
	const rowLabelOpacity = $derived(Math.max(0, Math.min(1, sv) - Math.max(0, sv - 1) * 2.5));
	const tokenOpacity = $derived(Math.max(0, (sv - 1.55) / 0.45));

	// keep selections meaningful when n or the range changes
	$effect(() => {
		void n;
		void K;
		a = null;
		b = null;
	});

	function pick(k: number) {
		if (a === null || b !== null) {
			a = k;
			b = null;
		} else b = k;
	}
	function pickPile(r: number) {
		// in the collapsed view: choose a random representative of the pile
		const reps = ints.filter((k) => mod(k, n) === r);
		pick(reps[Math.floor(Math.random() * reps.length)]);
	}
	function reroll() {
		if (a === null) return;
		const ra = mod(a, n);
		const repsA = ints.filter((k) => mod(k, n) === ra && k !== a);
		a = repsA[Math.floor(Math.random() * repsA.length)] ?? a;
		if (b !== null) {
			const rb = mod(b, n);
			const repsB = ints.filter((k) => mod(k, n) === rb && k !== b);
			b = repsB[Math.floor(Math.random() * repsB.length)] ?? b;
		}
	}

	const sum = $derived(a !== null && b !== null ? a + b : null);
	// a sum beyond the integers drawn here is named at the end of the number line
	const offSum = $derived(sum !== null && Math.abs(sum) > K ? sum : null);
	// the hops of length n through the subgroup nℤ
	const hops = $derived(ints.filter((k) => mod(k, n) === 0 && k + n <= K));
	const hopOpacity = $derived(Math.max(0, 1 - sv * 2.2));
	const sumTeX = $derived(sum === null ? '' : `${a} + ${b! < 0 ? `(${b})` : b} = ${sum}`);
	const bracketed = (r: number) => (r === 0 ? cosetTeX(r) : `(${cosetTeX(r)})`);
	const cosetTeX = (r: number) => (r === 0 ? `${n}\\mathbb{Z}` : `${r} + ${n}\\mathbb{Z}`);
</script>

<div class="cc" bind:clientWidth={cw}>
	<Svg viewBox="0 0 {W} {H}" maxHeight={360} label={t(
			'The integers coloured by coset of nZ, sorted into rows and collapsed into the n elements of Z/nZ',
			isolateMath('عددهای صحیح به رنگ هم‌دسته‌شان نسبت به nZ؛ در سطرها مرتب می‌شوند و بعد هر سطر یک نقطه می‌شود، یعنی یکی از n عضوِ Z/nZ')
		)}>
		<defs>
			<radialGradient id="cc-glow" cx="50%" cy="50%" r="50%">
				<stop offset="0" stop-color="#2b2f6e" stop-opacity="0.5" />
				<stop offset="1" stop-color="#0a0f1e" stop-opacity="0" />
			</radialGradient>
		</defs>
		<ellipse cx={W / 2} cy={H / 2} rx={W / 2} ry={H / 2} fill="url(#cc-glow)" opacity={0.4 + 0.6 * tokenOpacity} />

		<!-- the number line (stage 0) -->
		<g opacity={Math.max(0, 1 - sv * 1.6)}>
			<line x1={x0L - 16} y1={H / 2} x2={W - x0L + 16} y2={H / 2} stroke="rgba(235,229,213,0.25)" stroke-width="1.2" />
			<text x={x0L - 19} y={H / 2 + 4} text-anchor="end" class="ell">⋯</text>
			<text x={W - x0L + 19} y={H / 2 + 4} text-anchor="start" class="ell">⋯</text>
		</g>
		{#if hopOpacity > 0}
			<g opacity={hopOpacity}>
				{#each hops as k (k)}
					{@const xa = x0Of(k)}
					{@const xb = x0Of(k + n)}
					{@const h = Math.min(70, (xb - xa) * 0.5)}
					<path
						d="M {xa + 3} {H / 2 - 11} C {xa + (xb - xa) * 0.2} {H / 2 - 11 - h}, {xb - (xb - xa) * 0.2} {H / 2 - 11 - h}, {xb - 3} {H / 2 - 11}"
						fill="none"
						stroke="var(--gold-bright)"
						stroke-opacity="0.55"
						stroke-width="1.5"
						marker-end="url(#arrow-gold)"
					/>
					{#if narrow ? k === 0 : k === 0 || k === -n}
						<SvgTeX x={(xa + xb) / 2} y={H / 2 - 24 - h * 0.75} tex={`+${n}`} size={narrow ? 13 : 14} color="var(--gold-bright)" w={40} h={22} />
					{/if}
				{/each}
			</g>
		{/if}

		<!-- row guides and labels (stage 1) -->
		{#each Array.from({ length: n }, (_, r) => r) as r (r)}
			{@const hit = sum !== null && mod(sum, n) === r}
			<g opacity={rowLabelOpacity}>
				<line
					x1={x1L - 10}
					y1={rowY(r)}
					x2={x1R + 10}
					y2={rowY(r)}
					stroke={residueColor(r, n)}
					stroke-opacity={hit ? 0.75 : 0.18}
					stroke-width={hit ? 2 : 1}
				/>
				<SvgTeX x={x1L - 16} y={rowY(r)} tex={cosetTeX(r)} size={narrow ? 12.5 : 14} color={residueColor(r, n, 86)} w={110} h={24} anchor="end" />
			</g>
		{/each}

		<!-- the collapsed group (stage 2) -->
		<g opacity={tokenOpacity}>
			{#each Array.from({ length: n }, (_, r) => r) as r (r)}
				{@const a0 = -Math.PI / 2 + (2 * Math.PI * r) / n + 0.3}
				{@const a1 = -Math.PI / 2 + (2 * Math.PI * (r + 1)) / n - 0.3}
				<path
					d="M {W / 2 + ringR * Math.cos(a0)} {H / 2 + ringR * Math.sin(a0)} A {ringR} {ringR} 0 {a1 - a0 > Math.PI ? 1 : 0} 1 {W / 2 + ringR * Math.cos(a1)} {H / 2 + ringR * Math.sin(a1)}"
					fill="none"
					stroke="rgba(235,229,213,0.35)"
					stroke-width="1.3"
					marker-end="url(#arrow-ivory)"
				/>
			{/each}
			{#each Array.from({ length: n }, (_, r) => r) as r (r)}
				{@const p = tokenPos(r)}
				{@const dx = p[0] - W / 2}
				{@const dy = p[1] - H / 2}
				{@const L = Math.hypot(dx, dy) || 1}
				<circle cx={p[0]} cy={p[1]} r="22" fill={residueColor(r, n)} fill-opacity="0.16" />
				<SvgTeX
					x={p[0] + (dx / L) * (narrow ? 44 : 58)}
					y={p[1] + (dy / L) * (narrow ? 36 : 40)}
					tex={cosetTeX(r)}
					size={narrow ? 13 : 15}
					color={residueColor(r, n, 88)}
					w={120}
					h={26}
				/>
			{/each}
			<!-- one step around the ring adds 1 + nℤ -->
			<SvgTeX
				x={W / 2 + (ringR - 20) * Math.cos(-Math.PI / 2 + Math.PI / n)}
				y={H / 2 + (ringR - 20) * Math.sin(-Math.PI / 2 + Math.PI / n)}
				tex="+1"
				size={narrow ? 12 : 13}
				color="var(--ink-dim)"
				w={36}
				h={20}
			/>
			<SvgTeX x={W / 2} y={H / 2} tex={`\\mathbb{Z}/${n}\\mathbb{Z}`} size={narrow ? 15 : 18} color="var(--ink-bright)" w={100} h={30} />
		</g>

		<!-- the integers -->
		{#each ints as k (k)}
			{@const [x, y] = pos(k, sv)}
			{@const r = mod(k, n)}
			{@const sel = k === a || k === b}
			{@const isSum = sum !== null && k === sum}
			<g
				class="dot"
				role="button"
				tabindex="0"
				aria-label={t(`integer ${k}, in the coset ${r} + ${n}Z`, isolateMath(`عدد صحیح ${num(k)}، در هم‌دستهٔ ${r} + ${n}Z`))}
				onclick={() => (sv > 1.5 ? pickPile(r) : pick(k))}
				onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (sv > 1.5 ? pickPile(r) : pick(k))}
			>
				<circle cx={x} cy={y} r={Math.max(12, step1 / 2)} fill="transparent" />
				{#if sel || isSum}
					<circle cx={x} cy={y} r={sv > 1.5 ? 17 : 11} fill="none" stroke={isSum ? '#fff8e6' : '#fbf6e8'} stroke-width="1.8" stroke-dasharray={isSum ? '3 3' : 'none'} />
				{/if}
				<circle cx={x} cy={y} r={sv > 1.5 ? 12 : narrow ? 6 : 7} fill={residueColor(r, n)} stroke="#0b1020" stroke-width="1" filter={sv > 1.5 ? 'url(#glow)' : undefined} />
				<text x={x} y={y + (narrow ? 22 : 24)} text-anchor="middle" class="num" opacity={labelOpacity}>{fmtInt(k)}</text>
				{#if sel && sv <= 1.5}
					<text x={x} y={y - 14} text-anchor="middle" class="tag">{k === a && k === b ? 'a=b' : k === a ? 'a' : 'b'}</text>
				{/if}
				{#if isSum && sv <= 1.5 && !sel}
					<text x={x} y={y - 14} text-anchor="middle" class="tag">a+b</text>
				{/if}
			</g>
		{/each}

		<!-- a sum that lies outside the picture -->
		{#if offSum !== null && stage === 0}
			{@const right = offSum > 0}
			<text x={right ? W - x0L + 14 : x0L - 14} y={H / 2 + 46} text-anchor={right ? 'end' : 'start'} class="tag" opacity={hopOpacity}
				>{right ? `a+b = ${offSum} →` : `← a+b = ${fmtInt(offSum)}`}</text
			>
		{/if}
	</Svg>

	<div class="read ui" aria-live="polite">
		{#if a === null}
			<span class="dim">
				{#if isFa()}
					{#if stage === 2}
						روی دو نقطه از \(\Z/n\Z\) بزنید تا جمعشان را ببینید.
					{:else}
						{#if stage === 0}طلایی‌ها زیرگروهِ <TeX tex={`${n}\\mathbb{Z}`} /> هستند.{/if}
						روی یک عدد بزنید تا \(a\) باشد، بعد روی یکی دیگر تا \(b\) باشد.
					{/if}
				{:else if stage === 2}
					Tap two of the dots of \(\Z/n\Z\) to add them.
				{:else}
					{#if stage === 0}Gold: the subgroup <TeX tex={`${n}\\mathbb{Z}`} />.{/if}
					Tap an integer to choose \(a\), then another to choose \(b\).
				{/if}
			</span>
		{:else if b === null}
			<span
				><TeX tex={`a = ${a} \\in ${cosetTeX(mod(a, n))}`} />. {t('Now choose', 'حالا')} <TeX tex="b" />{t('.', ' را انتخاب کنید.')}</span
			>
		{:else if sum !== null}
			{#if stage === 2}
				<span class="sumline"
					><TeX tex={`${bracketed(mod(a, n))} + ${bracketed(mod(b, n))} = ${cosetTeX(mod(sum, n))}`} /></span
				>
				<span class="dim">{t('computed with the representatives', 'حسابش با نماینده‌های')} <TeX tex={`${a}`} /> {t('and', 'و')} <TeX tex={`${b}`} />: <TeX class="nb" tex={sumTeX} /></span>
			{:else}
				<span class="sumline"><TeX tex={`a + b = ${sumTeX} \\in ${cosetTeX(mod(sum, n))}`} /></span>
				<span class="dim">
					{stage === 0
						? t('Pick other integers of the same two colours: the answer’s colour never changes.', 'از همین دو رنگ عددهای دیگری بردارید: رنگِ جواب همان می‌ماند.')
						: t('Pick other representatives of the same two rows: the answer’s row never changes.', 'از همین دو سطر نماینده‌های دیگری بردارید: سطرِ جواب همان می‌ماند.')}
				</span>
			{/if}
		{/if}
	</div>
</div>
<Controls>
	<Segmented
		bind:value={stage}
		options={[
			{ value: 0, label: narrow ? t('1 · Line', '۱ · خط') : t('1 · Number line', '۱ · خط عددها') },
			{ value: 1, label: narrow ? t('2 · Cosets', '۲ · هم‌دسته‌ها') : t('2 · Sort into cosets', '۲ · هر هم‌دسته در یک سطر') },
			{ value: 2, label: t('3 · Collapse', '۳ · یک نقطه') }
		]}
		label={t('Stage', 'مرحله')}
	/>
	<Stepper bind:value={n} min={2} max={5} label="n" />
	<button class="again ui" onclick={reroll} disabled={a === null}>{t('Other representatives', 'نماینده‌های دیگر')}</button>
</Controls>

<style>
	.cc {
		padding: 0.6rem 0.8rem 0.2rem;
	}
	.num {
		font-family: var(--font-ui);
		font-size: 12px !important;
		fill: var(--ink-faint) !important;
		pointer-events: none;
	}
	.tag {
		font-family: var(--font-ui);
		font-size: 11px !important;
		font-weight: 700;
		fill: var(--ink-bright) !important;
		pointer-events: none;
	}
	.ell {
		font-size: 16px !important;
		fill: var(--ink-faint) !important;
	}
	.dot {
		cursor: pointer;
		outline: none;
	}
	.dot:focus-visible circle:first-child {
		stroke: var(--gold-bright);
		stroke-width: 1.5;
	}
	.read {
		min-height: 4.1rem;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.2rem;
		text-align: center;
		font-size: 0.86rem;
		color: var(--ink);
		padding: 0 0.5rem 0.6rem;
	}
	.sumline {
		font-size: 1.02rem;
		color: var(--gold-bright);
	}
	.dim {
		color: var(--ink-faint);
		font-size: 0.8rem;
	}
	.read :global(.nb) {
		white-space: nowrap;
	}
	.again {
		background: none;
		border: 1px solid var(--line);
		color: var(--gold-bright);
		border-radius: 9px;
		padding: 0.4rem 0.8rem;
		font-size: 0.76rem;
		cursor: pointer;
		min-height: 2rem;
	}
	.again:disabled {
		opacity: var(--off, 0.35);
		cursor: default;
	}
	/* phones: the drawing is at about 100%, but its numbers are small; one size up */
	@container figure (max-width: 34rem) {
		.num {
			font-size: 13.5px !important;
		}
		.read {
			min-height: 5.4rem;
		}
	}
</style>
