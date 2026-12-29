<script lang="ts">
	// One quiet line at the foot of a figure, for a sign that the book teaches only later: what the sign is called, and
	// the chapter that teaches it. Put it inside <Figure>, after the figure itself, and only where the reader would otherwise
	// meet a sign without a name.
	//   <SignNote to="topology/euler-characteristic">\(V - E + F\) is called the Euler characteristic.</SignNote>
	// `to` may name two chapters, separated by a space, and a place in a chapter, as in "prelude/remainders#sigma".
	import type { Snippet } from 'svelte';
	import { num, t } from '$lib/i18n';
	import { chapterById } from '$lib/content/toc';
	import { chapterHref } from '$lib/util/paths';

	let { to, children }: { to: string; children: Snippet } = $props();
	const chapters = $derived(
		to.split(' ').map((x) => {
			const [id, hash] = x.split('#');
			return { ch: chapterById.get(id)!, href: chapterHref(id, hash) };
		})
	);
</script>

<p class="note">
	{@render children()}
	<span class="where"
		>{chapters.length > 1 ? t('Chapters', 'فصل‌های') : t('Chapter', 'فصل')}
		{#each chapters as { ch, href }, i (href)}{#if i}{t(' and ', ' و ')}{/if}<a {href} title={ch.title}>{num(ch.num)}</a>{/each}</span
	>
</p>

<style>
	.note {
		position: relative;
		margin: 0;
		padding: 0.75rem 1.5rem 1.1rem;
		font-size: 0.86rem;
		line-height: 1.55;
		color: var(--ink-dim);
	}
	/* the short rule above a footnote */
	.note::before {
		content: '';
		position: absolute;
		top: 0.3rem;
		inset-inline-start: 1.5rem;
		width: 2.6rem;
		border-top: 1px solid var(--gold);
		opacity: 0.6;
	}
	.where {
		white-space: nowrap;
		color: var(--gold);
	}
	:global([lang='en']) .where {
		font-style: italic;
	}
	a {
		color: var(--gold-bright);
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 35%, transparent);
		text-underline-offset: 0.18em;
	}
	a:hover {
		text-decoration-color: currentColor;
	}
	@container figure (max-width: 34rem) {
		.note {
			padding-inline: 1rem;
		}
		.note::before {
			inset-inline-start: 1rem;
		}
	}
</style>
