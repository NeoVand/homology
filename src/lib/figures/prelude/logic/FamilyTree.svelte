<script lang="ts">
	// A family tree of statements: click one and see everything that it stands on; take one away and see what falls. The trees are in tree.ts.
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { chapterById } from '$lib/content/toc';
	import { num, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';
	import { chapterHref } from '$lib/util/paths';
	import { above, below, trees, type Kind, type Tree } from './tree';

	const all = $derived(trees());
	let which = $state<Tree['id']>('angles');
	let at = $state('sum');
	/** the statement that has been taken away */
	let gone = $state<string | null>(null);
	const tree = $derived(all.find((x) => x.id === which)!);
	const nodes = $derived(tree.rows.flat());
	const node = $derived(nodes.find((n) => n.id === at)!);
	const base = $derived(below(nodes, at));
	const fallen = $derived(gone ? above(nodes, gone) : new Set<string>());
	const where = $derived(node.where ? chapterById.get(node.where) : undefined);
	const word = $derived<Record<Kind, string>>({
		axiom: t('axiom', 'اصل موضوع'),
		definition: t('definition', 'تعریف'),
		lemma: t('lemma', 'لم'),
		proposition: t('proposition', 'گزاره'),
		theorem: t('theorem', 'قضیه'),
		corollary: t('corollary', 'نتیجه')
	});

	let W = $state(720);
	const narrow = $derived(W < 540);
	const [ROW, BOX] = $derived(narrow ? [74, 50] : [78, 50]);
	const H = $derived(tree.rows.length * ROW - (ROW - BOX) + 8);
	/** where every box stands, in px, the ground at the bottom */
	const place = $derived.by(() => {
		const out: Record<string, { x: number; y: number; w: number }> = {};
		tree.rows.forEach((row, r) => {
			const w = Math.min(0.235 * W, 170);
			row.forEach((n) => (out[n.id] = { x: Math.min(W - 3 - w / 2, Math.max(3 + w / 2, n.x * W)), y: H - 4 - BOX - r * ROW, w }));
		});
		return out;
	});
	const threads = $derived(
		nodes.flatMap((n) =>
			n.on.map((m) => {
				const [a, b] = [place[m], place[n.id]];
				const [y0, y1] = [a.y, b.y + BOX];
				const k = (y0 - y1) / 2;
				return { key: `${m} ${n.id}`, d: `M${a.x} ${y0}C${a.x} ${y0 - k} ${b.x} ${y1 + k} ${b.x} ${y1}`, on: (base.has(n.id) || n.id === at) && base.has(m), cut: fallen.has(n.id) || n.id === gone };
			})
		)
	);
	function choose(v: Tree['id']) {
		which = v;
		at = v === 'angles' ? 'sum' : 'differ';
		gone = null;
	}
	const says = $derived(
		gone
			? fallen.size
				? t(`Without it, ${fallen.size === 1 ? 'one statement falls' : `${fallen.size} statements fall`}. The others stand as before.`, `بدونِ آن ${num(fallen.size)} حرف فرو می‌ریزد. بقیه سرِ جایشان هستند.`)
				: t('Nothing else falls: no other statement here stands on it.', 'هیچ چیزِ دیگری فرو نمی‌ریزد: اینجا حرفِ دیگری روی آن نایستاده است.')
			: base.size
				? t(`Stands on ${base.size} other${base.size > 1 ? 's' : ''}, all the way down.`, `تا آن پایین روی ${num(base.size)} حرفِ دیگر ایستاده است.`)
				: t('Stands on nothing. Here the asking ends.', 'روی هیچ چیز نایستاده است. سؤال کردن همین‌جا تمام می‌شود.')
	);
</script>

<div class="tree">
	<div class="stage" bind:clientWidth={W} style="height:{H}px">
		<svg viewBox="0 0 {W} {H}" aria-hidden="true">
			{#each threads as l (which + l.key)}<path d={l.d} class="thread" class:on={l.on && !l.cut} class:cut={l.cut} />{/each}
		</svg>
		{#each nodes as n (which + n.id)}
			{@const p = place[n.id]}
			<button
				type="button"
				class="node {n.kind}"
				class:here={n.id === at}
				class:base={base.has(n.id)}
				class:fallen={fallen.has(n.id)}
				class:gone={n.id === gone}
				style="left:{p.x - p.w / 2}px;top:{p.y}px;width:{p.w}px;height:{BOX}px"
				aria-pressed={n.id === at}
				aria-label="{word[n.kind]}: {n.name}{fallen.has(n.id) ? t(' (has fallen)', ' (فرو ریخته)') : ''}"
				onclick={() => (at = n.id)}><span class="k ui">{word[n.kind]}</span><span class="n">{n.name}</span></button
			>
		{/each}
	</div>
	<div class="card" aria-live="polite">
		<p class="what"><span class="k ui">{word[node.kind]}</span> {@html renderMathInText(node.says)}</p>
		{#if node.why}<p class="why">{@html renderMathInText(node.why)}</p>{/if}
		<p class="foot ui"><span>{says}</span>{#if where}<a href={chapterHref(where.id)}>§{num(where.num)}</a>{/if}</p>
	</div>
	<Controls>
		<Segmented bind:value={() => which, choose} label={t('Which tree', 'کدام درخت')} options={all.map((x) => ({ value: x.id, label: x.label }))} />
		<Button variant="gold" onclick={() => (gone = gone === at ? null : at)}>{gone === at ? t('Put it back', 'بگذارید سرِ جایش') : t('Take it away', 'این را حذف کنید')}</Button>
		<Button variant="subtle" onclick={() => (gone = null)} disabled={!gone || gone === at}>{t('Everything back', 'همه را برگردانید')}</Button>
	</Controls>
</div>

<style>
	.stage {
		position: relative;
		direction: ltr;
		max-width: 46rem;
		margin: 0.9rem auto 0;
	}
	.stage svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.thread {
		fill: none;
		stroke: var(--line-strong, var(--line));
		stroke-width: 1.4;
		transition: opacity 0.4s var(--ease);
	}
	.thread.on {
		stroke: var(--gold-bright);
		stroke-width: 2.4;
	}
	.thread.cut {
		opacity: 0.15;
		stroke-dasharray: 3 5;
	}
	.node {
		--c: var(--blue);
		position: absolute;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.1rem;
		padding: 0 0.3rem;
		border: 1px solid color-mix(in srgb, var(--c) 55%, transparent);
		border-radius: 10px;
		background: var(--panel-solid);
		color: var(--ink-dim);
		font: inherit;
		line-height: 1.1;
		cursor: pointer;
		transition: opacity 0.5s var(--ease), transform 0.6s var(--ease), background-color 0.25s var(--ease);
	}
	.axiom {
		--c: var(--rose);
	}
	.definition {
		--c: var(--blue);
	}
	.lemma,
	.proposition {
		--c: var(--violet);
	}
	.theorem {
		--c: var(--gold);
	}
	.corollary {
		--c: var(--teal);
	}
	.node .k {
		font-size: 0.66rem;
		color: var(--c);
	}
	.n {
		font-size: 0.92rem;
	}
	.node:hover,
	.node.base {
		background: color-mix(in srgb, var(--c) 14%, var(--panel-solid));
		color: var(--ink-bright);
	}
	.node.here {
		background: color-mix(in srgb, var(--c) 24%, var(--panel-solid));
		border-color: var(--c);
		box-shadow: 0 0 0 1.5px var(--c);
		color: var(--ink-bright);
	}
	.node.fallen {
		opacity: 0.45;
		transform: translateY(9px) rotate(-3deg);
		border-style: dashed;
	}
	.node.gone {
		opacity: 0.3;
		border-style: dashed;
	}
	.card {
		max-width: 44rem;
		min-height: 9.4rem;
		margin: 1rem auto 0.8rem;
		padding: 0.8rem 1.2rem;
		border-top: 1px solid var(--line-faint);
	}
	.card p {
		margin: 0 0 0.4rem !important;
		text-indent: 0;
		line-height: 1.55;
	}
	.what {
		color: var(--ink-bright);
	}
	.what .k {
		margin-inline-end: 0.4rem;
		font-size: 0.74rem;
		font-weight: 650;
		color: var(--gold);
	}
	.why {
		font-size: 0.94rem;
		color: var(--ink-dim);
	}
	.foot {
		display: flex;
		gap: 1rem;
		font-size: 0.8rem;
		color: var(--ink-faint);
	}
	.foot a {
		color: var(--gold);
	}
	@container figure (max-width: 38rem) {
		.stage {
			margin-inline: 0.4rem;
		}
		.n {
			font-size: 0.8rem;
		}
		.node .k {
			font-size: 0.6rem;
		}
		.card {
			min-height: 15rem;
			padding: 0.8rem 1rem;
		}
	}
</style>
