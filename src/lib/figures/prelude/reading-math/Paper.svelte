<script lang="ts">
	// A piece of an old page: a scan, black on white, laid on paper of its own colour, with places marked by a marker pen. The ink lies above
	// the marks, as it would on a real page. The scans come from the seventh film; what each of them is stands where it is used.
	import { asset } from '$app/paths';
	import type { Snippet } from 'svelte';

	let {
		src,
		alt,
		size,
		marks = [],
		children,
		caption
	}: {
		/** file name in static/pictures/pages, without .webp */
		src: string;
		alt: string;
		/** width and height of the picture */
		size: readonly [number, number];
		/** places to mark, [left, top, right, bottom] in percent of the picture; `on` lets one wait */
		marks?: { at: readonly [number, number, number, number]; on?: boolean }[];
		/** what lies on the page */
		children?: Snippet;
		caption?: Snippet;
	} = $props();
</script>

{#snippet page()}
	<span class="paper" style="aspect-ratio:{size[0]} / {size[1]}">
		{#each marks as { at: [x0, y0, x1, y1], on = true }, i (i)}
			<i class:on style="left:{x0}%;top:{y0}%;width:{x1 - x0}%;height:{y1 - y0}%"></i>
		{/each}
		<img src={asset(`/pictures/pages/${src}.webp`)} {alt} width={size[0]} height={size[1]} loading="lazy" decoding="async" />
		{@render children?.()}
	</span>
{/snippet}

{#if caption}
	<div class="plate">
		{@render page()}
		<div class="cap ui">{@render caption()}</div>
	</div>
{:else}
	{@render page()}
{/if}

<style>
	.paper {
		position: relative;
		display: block;
		width: 100%;
		isolation: isolate;
		overflow: hidden;
		border-radius: 3px;
		background: var(--day, #fbf1d8) var(--night, #d8c298);
		box-shadow:
			0 0 0 1px var(--day, rgba(120, 84, 24, 0.22)) var(--night, rgba(255, 236, 190, 0.14)),
			0 10px 26px -14px var(--day, rgba(92, 66, 22, 0.45)) var(--night, rgba(0, 0, 0, 0.9));
	}
	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		mix-blend-mode: multiply;
	}
	i {
		position: absolute;
		border-radius: 0.35em 0.2em 0.4em 0.25em;
		background: var(--day, rgba(246, 178, 40, 0.55)) var(--night, rgba(240, 150, 20, 0.5));
		opacity: 0;
		transform: scaleX(0.2);
		transform-origin: 0 50%;
		transition:
			opacity 0.25s var(--ease),
			transform 0.5s var(--ease);
	}
	i.on {
		opacity: 1;
		transform: none;
	}
	.plate {
		direction: ltr;
		margin: 0.4rem 0 1.2rem;
	}
	.cap {
		margin-top: 0.6rem;
		text-align: center;
		text-wrap: balance;
		font-size: 0.78rem;
		line-height: 1.5;
		color: var(--ink-dim);
	}
	:global(html[lang='fa']) .cap {
		direction: rtl;
	}
</style>
