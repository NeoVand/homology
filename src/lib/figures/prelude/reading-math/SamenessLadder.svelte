<script lang="ts">
	// Levels of sameness. Choose a pair of things and see which of =, ≅, ≃ hold
	// between them: whatever passes a strict test passes the looser ones too.
	// The signs := and ∼, which do different jobs, stand apart below.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Mark from '$lib/components/ui/Mark.svelte';
	import { t } from '$lib/i18n';
	import { renderMathInText, tex } from '$lib/katex/render';
	import { pairs, type ShapeName } from './sameness';

	let pid = $state('mug');
	const all = $derived(pairs());
	const pair = $derived(all.find((p) => p.id === pid) ?? all[0]);
	/** index of the strictest sign that holds; 3 when none does */
	const first = $derived([...pair.holds, true].indexOf(true));

	const rungs = $derived([
		{
			sym: '=',
			name: t('equal', 'برابر'),
			say: t('equals', 'برابر است با'),
			text: t('Literally the same object, perhaps written in two ways.', 'درست همان چیز، که شاید به دو شکل نوشته شده باشد.')
		},
		{
			sym: '\\cong',
			name: t('isomorphic / homeomorphic', 'یک‌ریخت / همسان‌ریخت'),
			say: t('is isomorphic to', 'یک‌ریخت است با'),
			text: t(
				'Matched up perfectly by a reversible map that respects the structure.',
				'نگاشتی وارون‌پذیر که ساختار را نگه می‌دارد، همه‌چیزِ این دو را با هم جفت می‌کند.'
			)
		},
		{
			sym: '\\simeq',
			name: t('homotopy equivalent', 'هم‌ارز هموتوپی'),
			say: t('is homotopy equivalent to', 'هم‌ارز هموتوپی است با'),
			text: t('The same once continuous squashing is allowed as well.', 'یکسان، اگر جمع کردن و له کردنِ پیوسته را هم مجاز بدانیم.')
		}
	]);
	const others = $derived([
		{
			sym: ':=',
			name: t('is defined to be', 'بنا به تعریف برابر است با'),
			text: t(
				'Not a claim at all, but an act of naming: the left side is a new name for the right side.',
				'این اصلاً ادعا نیست، نام‌گذاری است: سمت چپ نام تازه‌ای است برای سمت راست.'
			),
			ex: '\\(f(x) := x^2\\)'
		},
		{
			sym: '\\sim',
			name: t('is equivalent to (under a chosen rule)', 'هم‌ارز است با (طبق قاعده‌ای که برگزیده‌ایم)'),
			text: t(
				'Declared the same by an equivalence relation you choose. The subject of §1.2.',
				'رابطهٔ هم‌ارزی‌ای که خودتان برمی‌گزینید این دو را یکسان اعلام می‌کند. موضوعِ §۱.۲.'
			),
			ex: t('\\(3\\sim7\\) (same parity), \\(\\tfrac12\\sim\\tfrac24\\)', '\\(3\\sim7\\) (هر دو فردند)، \\(\\tfrac12\\sim\\tfrac24\\)')
		}
	]);
	const verdict = $derived(
		first === 3
			? t('None of the three signs may stand here.', 'هیچ‌یک از این سه نماد نمی‌تواند اینجا بنشیند.')
			: t(`The strictest sign that may stand here: “${rungs[first].say}”.`, `سخت‌گیرترین نمادی که می‌تواند اینجا بنشیند: «${rungs[first].say}».`)
	);
</script>

{#snippet shape(s: ShapeName, x: number)}
	<g transform="translate({x} 86)">
		{#if s === 'set12' || s === 'set21'}
			<SvgTeX x={0} y={0} tex={s === 'set12' ? '\\{1,\\,2\\}' : '\\{2,\\,1\\}'} size={34} color="var(--ink-bright)" w={150} h={60} />
		{:else if s === 'mug'}
			<path d="M 34 -26 C 82 -34 82 34 30 26" class="handle" />
			<path d="M 34 -26 C 82 -34 82 34 30 26" class="handle-in" />
			<path d="M -46 -42 L -40 40 A 40 11 0 0 0 40 40 L 46 -42 Z" class="under" />
			<path d="M -46 -42 L -40 40 A 40 11 0 0 0 40 40 L 46 -42 Z" class="body" />
			<ellipse cx="0" cy="-42" rx="46" ry="13" class="rim" />
			<path d="M -39 -40 A 39 9 0 0 0 39 -40 A 42 11 0 0 0 -39 -40 Z" class="coffee" />
		{:else if s === 'doughnut'}
			<ellipse cx="0" cy="0" rx="78" ry="48" class="body" />
			<path d="M -32 -7 Q 0 18 32 -7" class="crease" />
			<path d="M -24 -1.5 Q 0 -20 24 -1.5 Q 0 13 -24 -1.5 Z" class="hole" />
		{:else if s === 'ring'}
			<path d="M -58 0 A 58 58 0 1 0 58 0 A 58 58 0 1 0 -58 0 Z M -28 0 A 28 28 0 1 1 28 0 A 28 28 0 1 1 -28 0 Z" class="flat" fill-rule="evenodd" />
			<circle r="43" class="core" />
		{:else if s === 'circle'}
			<circle r="43" class="curve" />
		{:else if s === 'disk'}
			<circle r="50" class="flat" />
		{:else}
			<circle r="6" class="pt" />
		{/if}
	</g>
{/snippet}

<div class="ladder">
	<div class="pick">
		<Segmented bind:value={pid} options={all.map((p) => ({ value: p.id, label: p.label }))} label={t('Choose a pair', 'یک جفت انتخاب کنید')} />
	</div>
	<Svg viewBox="0 0 560 172" maxHeight={230} label={t(`${pair.names[0]}; ${pair.names[1]}. ${verdict}`, `${pair.names[0]}؛ ${pair.names[1]}. ${verdict}`)}>
		<defs>
			<linearGradient id="sl-body" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" stop-color="#8fb8ff" stop-opacity="0.75" />
				<stop offset="0.5" stop-color="#8d7df0" stop-opacity="0.55" />
				<stop offset="1" stop-color="#4b3aa8" stop-opacity="0.6" />
			</linearGradient>
		</defs>
		{@render shape(pair.a, 128)}
		{@render shape(pair.b, 432)}
		{#if first < 3}
			<SvgTeX x={280} y={84} tex={rungs[first].sym} size={46} color="var(--gold-bright)" w={90} h={70} />
		{:else}
			<SvgTeX x={280} y={84} tex={'\\not\\simeq'} size={46} color="var(--rose)" w={90} h={70} />
		{/if}
		<text x="128" y="166" class="nm" text-anchor="middle">{pair.names[0]}</text>
		<text x="432" y="166" class="nm" text-anchor="middle">{pair.names[1]}</text>
	</Svg>

	<div class="spectrum ui" aria-hidden="true">
		<span>{t('strict', 'سخت‌گیر')}</span>
		<span class="bar"></span>
		<span>{t('loose', 'آسان‌گیر')}</span>
	</div>
	<div class="rungs" aria-live="polite">
		{#each rungs as r, i (r.sym)}
			<div class="rung" class:pass={pair.holds[i]}>
				<div class="top">
					<span class="sym">{@html tex(r.sym)}</span>
					<span class="mark"><Mark ok={pair.holds[i]} size={14} label={pair.holds[i] ? t('yes', 'بله') : t('no', 'نه')} /></span>
				</div>
				<div class="name">{r.name}</div>
				<div class="say ui">{t(`say “${r.say}”`, `بخوانید «${r.say}»`)}</div>
				<p class="text">{r.text}</p>
				<p class="why">{pair.why[i]}</p>
			</div>
		{/each}
	</div>
	<div class="others">
		{#each others as o (o.sym)}
			<div class="other">
				<span class="sym small">{@html tex(o.sym)}</span>
				<div>
					<div class="name">{o.name}</div>
					<p class="text">{o.text} <span class="ex">{@html renderMathInText(o.ex)}</span></p>
				</div>
			</div>
		{/each}
	</div>
</div>

<style>
	.ladder {
		padding: 1rem 1.1rem 1.1rem;
	}
	.pick {
		display: flex;
		justify-content: center;
		margin-bottom: 0.9rem;
	}
	.body {
		fill: url(#sl-body);
		stroke: #cdd8ff;
		stroke-width: 1.8;
	}
	.under {
		fill: #0b1122;
	}
	.rim {
		fill: #26305a;
		stroke: #cdd8ff;
		stroke-width: 1.8;
	}
	.coffee {
		fill: #7a5232;
	}
	.handle,
	.handle-in {
		fill: none;
		stroke: #cdd8ff;
		stroke-width: 15;
		stroke-linecap: round;
	}
	.handle-in {
		stroke: #6d64c4;
		stroke-width: 11.6;
	}
	.crease {
		fill: none;
		stroke: #cdd8ff;
		stroke-width: 1.8;
		stroke-linecap: round;
	}
	.hole {
		fill: #0b1122;
		stroke: #cdd8ff;
		stroke-width: 1.4;
	}
	.flat {
		fill: rgba(116, 169, 255, 0.3);
		stroke: #a9c8ff;
		stroke-width: 2;
	}
	.core {
		fill: none;
		stroke: rgba(228, 238, 255, 0.5);
		stroke-width: 1.4;
		stroke-dasharray: 3 5;
	}
	.curve {
		fill: none;
		stroke: #a9c8ff;
		stroke-width: 3.2;
		filter: drop-shadow(0 0 5px rgba(116, 169, 255, 0.7));
	}
	.pt {
		fill: #a9c8ff;
		filter: drop-shadow(0 0 6px rgba(116, 169, 255, 0.9));
	}
	.nm {
		font-family: var(--font-ui);
		font-size: 14px !important;
		fill: var(--ink-dim) !important;
	}
	@container figure (max-width: 34rem) {
		.nm {
			font-size: 21px !important;
		}
	}
	.spectrum {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		font-size: 0.68rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--ink-faint);
		margin: 1.1rem 0.4rem 0.7rem;
	}
	.bar {
		flex: 1;
		height: 3px;
		border-radius: 3px;
		background: linear-gradient(90deg, var(--gold-bright), var(--teal), var(--violet));
		box-shadow: 0 0 12px rgba(164, 147, 255, 0.35);
	}
	.bar:dir(rtl) {
		background: linear-gradient(270deg, var(--gold-bright), var(--teal), var(--violet));
	}
	.rungs {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.6rem;
	}
	.rung {
		padding: 0.8rem 0.9rem 0.7rem;
		border-radius: 12px;
		border: 1px solid var(--line-faint);
		background: rgba(255, 255, 255, 0.02);
		transition:
			border-color 0.3s var(--ease),
			background 0.3s var(--ease);
	}
	.rung.pass {
		border-color: rgba(132, 217, 162, 0.55);
		background: rgba(132, 217, 162, 0.07);
	}
	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.sym {
		font-size: 2.1rem;
		color: var(--gold-bright);
		line-height: 1;
	}
	.rung:not(.pass) .sym {
		color: var(--ink-faint);
	}
	.sym.small {
		font-size: 1.6rem;
		min-width: 2.6rem;
	}
	.mark {
		display: grid;
		place-items: center;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 50%;
		background: var(--rose);
		color: #1a0d14;
	}
	.pass .mark {
		background: var(--green);
		color: #07140c;
	}
	.name {
		margin-top: 0.4rem;
		font-family: var(--font-elegant);
		font-size: 1.12rem;
		font-weight: 600;
		line-height: 1.25;
		color: var(--ink-bright);
	}
	.say {
		font-size: 0.74rem;
		color: var(--gold);
		letter-spacing: 0.03em;
	}
	.text {
		margin: 0.35rem 0 0.25rem !important;
		font-size: 0.88rem;
		line-height: 1.45;
		color: var(--ink-dim);
	}
	.why {
		margin: 0.45rem 0 0 !important;
		padding-top: 0.45rem;
		border-top: 1px solid var(--line-faint);
		font-size: 0.88rem;
		line-height: 1.45;
		color: var(--ink);
	}
	.ex {
		white-space: nowrap;
		color: var(--ink);
	}
	.others {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.6rem;
		margin-top: 0.7rem;
	}
	.other {
		display: flex;
		gap: 0.8rem;
		align-items: flex-start;
		padding: 0.7rem 0.9rem;
		border-radius: 12px;
		border: 1px dashed var(--line);
		background: rgba(116, 169, 255, 0.03);
	}
	.other .name {
		margin-top: 0;
	}
	@container figure (max-width: 34rem) {
		.rungs,
		.others {
			grid-template-columns: 1fr;
		}
		/* on a phone each rung is a row: sign and verdict beside the words */
		.rung {
			display: grid;
			grid-template-columns: 3.2rem 1fr;
			column-gap: 0.7rem;
			padding: 0.7rem 0.8rem;
		}
		.top {
			grid-row: 1 / span 4;
			flex-direction: column;
			justify-content: flex-start;
			gap: 0.7rem;
			padding-top: 0.2rem;
		}
		.name {
			margin-top: 0;
		}
	}
</style>
