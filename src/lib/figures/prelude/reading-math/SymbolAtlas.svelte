<script lang="ts">
	// A filterable dictionary of the book's symbols (or of its Greek letters),
	// each with how to say it aloud and what it means.
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { isFa, num, t } from '$lib/i18n';
	import { renderMathInText, tex } from '$lib/katex/render';
	import { chapterById } from '$lib/content/toc';
	import { chapterHref } from '$lib/util/paths';
	import { categories, greek, symbols, type Cat } from './symbols';

	let { mode = 'symbols' }: { mode?: 'symbols' | 'greek' } = $props();
	let cat = $state<Cat | 'all'>('all');
	const all = $derived(symbols());
	const shown = $derived(cat === 'all' ? all : all.filter((s) => s.cat === cat));
</script>

{#if mode === 'symbols'}
	<div class="grid">
		{#each shown as s (s.tex)}
			{@const ch = s.where ? chapterById.get(s.where) : undefined}
			<div class="cell">
				<div class="glyph">{@html tex(s.tex)}</div>
				<div class="say">{t(`“${s.say}”`, `«${s.say}»`)}</div>
				<div class="mean">{@html renderMathInText(s.mean)}</div>
				{#if ch}<a class="where ui" href={chapterHref(ch.id)}>§{num(ch.num)}</a>{/if}
			</div>
		{/each}
	</div>
	<Controls>
		<Segmented bind:value={cat} options={categories()} label={t('Filter symbols', 'کدام نمادها')} />
		<span class="count ui">{t(`${shown.length} symbols`, `${num(shown.length)} نماد`)}</span>
	</Controls>
{:else}
	<div class="grid greek">
		{#each greek() as g (g.name)}
			<div class="cell" class:unused={!g.used}>
				<div class="glyph big">
					{@html tex(g.lower)}<span
						class="up"
						class:latin={g.latin}
						title={g.latin
							? t(`Capital ${g.name}: drawn exactly like the Latin ${g.latin}`, `شکلِ بزرگِ ${g.title}: درست مثل ${g.latin} لاتین`)
							: t(`Capital ${g.name}`, `شکلِ بزرگِ ${g.title}`)}
						>{@html tex(g.upper)}</span
					>
					{#if g.latin}<span class="tag ui" title={t('This capital is drawn exactly like a Latin letter', 'شکل بزرگِ این حرف درست مثل یک حرف لاتین است')}
							><bdi dir={isFa() ? 'rtl' : 'ltr'}>= {g.latin}</bdi></span>{/if}
					{#if g.variants}<span class="var ui">{t('also', 'یا')} {@html g.variants.map((v) => tex(v)).join(' ')}</span>{/if}
				</div>
				<div class="say">
					<span class="nm">{g.title}</span>{#if g.say}{t(' · ', '، ')}{g.say}{/if}{#if isFa()}{' · '}<bdi lang="en">{g.name}</bdi>{/if}
				</div>
				<div class="mean">{@html renderMathInText(g.role)}</div>
			</div>
		{/each}
	</div>
{/if}

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(11.5rem, 1fr));
		gap: 0.55rem;
		padding: 1.1rem 1.1rem 1rem;
	}
	.grid.greek {
		grid-template-columns: repeat(auto-fill, minmax(12.5rem, 1fr));
	}
	.cell {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		padding: 0.7rem 0.8rem 0.65rem;
		border-radius: 12px;
		border: 1px solid var(--line-faint);
		background: linear-gradient(180deg, rgba(255, 255, 255, 0.035), rgba(255, 255, 255, 0.01));
		transition:
			border-color 0.2s var(--ease),
			transform 0.2s var(--ease);
	}
	.cell:hover {
		border-color: var(--line-strong);
		transform: translateY(-1px);
	}
	.glyph {
		font-size: 1.45rem;
		color: var(--gold-bright);
		min-height: 2.1rem;
		display: flex;
		align-items: center;
		gap: 0.7rem;
	}
	.glyph.big {
		font-size: 2rem;
	}
	.up {
		font-size: 0.8em;
		color: var(--gold);
	}
	/* a capital identical to a Latin letter: shown, but faded, because hardly anybody uses it */
	.up.latin {
		opacity: 0.38;
	}
	.var {
		margin-inline-start: auto;
		align-self: flex-start;
		font-size: 0.68rem;
		color: var(--ink-faint);
		white-space: nowrap;
	}
	.var :global(.katex) {
		font-size: 1.35rem;
		color: var(--gold-pale);
	}
	.tag {
		margin-inline-start: -0.35rem;
		align-self: flex-end;
		padding-bottom: 0.35rem;
		font-size: 0.66rem;
		letter-spacing: 0.04em;
		color: var(--ink-faint);
	}
	.unused .glyph {
		color: color-mix(in srgb, var(--gold-bright) 60%, var(--ink-faint));
	}
	.unused .mean {
		font-style: italic;
	}
	.say {
		font-family: var(--font-elegant);
		font-size: 1.05rem;
		font-style: italic;
		color: var(--ink-bright);
		line-height: 1.3;
	}
	.nm {
		font-style: normal;
		font-weight: 600;
	}
	.mean {
		font-size: 0.86rem;
		line-height: 1.45;
		color: var(--ink-dim);
	}
	/* on a phone each symbol is a row, glyph beside words, which halves the length of the list */
	@container figure (max-width: 34rem) {
		.grid,
		.grid.greek {
			grid-template-columns: 1fr;
			gap: 0.4rem;
			padding: 0.9rem 0.7rem 0.8rem;
		}
		.cell {
			display: grid;
			grid-template-columns: 6.6rem 1fr;
			column-gap: 0.7rem;
			row-gap: 0.1rem;
			padding: 0.5rem 0.7rem;
		}
		.glyph {
			grid-row: 1 / span 2;
			flex-wrap: wrap;
			align-content: center;
			gap: 0 0.6rem;
			font-size: 1.25rem;
		}
		.glyph.big {
			font-size: 1.7rem;
		}
		.greek .cell {
			grid-template-columns: 5.6rem 1fr;
		}
		.glyph :global(.katex) {
			white-space: nowrap;
		}
		.say {
			padding-inline-end: 2rem;
		}
		.var {
			margin-inline-start: 0;
			align-self: center;
		}
		.var :global(.katex) {
			font-size: 1.15rem;
		}
	}
	.where {
		position: absolute;
		top: 0.55rem;
		inset-inline-end: 0.65rem;
		font-size: 0.66rem;
		color: var(--ink-faint);
		text-decoration: none;
		letter-spacing: 0.04em;
	}
	.where:hover {
		color: var(--gold);
	}
	.count {
		font-size: 0.74rem;
		color: var(--ink-faint);
		margin-inline-start: auto;
	}
</style>
