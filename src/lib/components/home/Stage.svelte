<script lang="ts">
	// One scene of the landing page: a picture across the whole width, and a few words on it.
	import type { Snippet } from 'svelte';
	let { art, children, words = 'below', name }: { art: Snippet; children: Snippet; words?: 'below' | 'start' | 'end'; name: string } = $props();
</script>

<section class="stage {words} {name}">
	<div class="art">{@render art()}</div>
	<div class="words"><div class="box">{@render children()}</div></div>
</section>

<style>
	.stage {
		position: relative;
		display: grid;
		min-height: 100vh;
		min-height: 100svh;
	}
	.art {
		position: absolute;
		inset: 0;
		/* the picture has no edge: it fades into the night above and below */
		mask-image: linear-gradient(transparent, #000 14%, #000 86%, transparent);
	}
	.art :global(.scene3d) {
		height: 100% !important;
		max-height: none;
	}
	/* the words let drags through to the picture */
	.words {
		position: relative;
		z-index: 1;
		pointer-events: none;
		display: grid;
		align-items: center;
		width: min(100%, 82rem);
		margin-inline: auto;
		padding: 5rem 1.5rem 3rem;
	}
	.words :global(a),
	.words :global(button) {
		pointer-events: auto;
	}
	.box {
		width: min(100%, 27rem);
	}
	.end .box {
		justify-self: end;
	}
	.below .words {
		align-items: end;
		justify-items: center;
		text-align: center;
		padding-bottom: 6vh;
	}
	.below .box {
		width: min(100%, 46rem);
	}
	.words :global(h2) {
		font-family: var(--font-display);
		font-weight: 600;
		font-size: clamp(2rem, 1.2rem + 2.8vw, 3.4rem);
		line-height: 1.1;
		letter-spacing: 0.03em;
		color: var(--gold-bright);
		margin: 0 0 1.1rem;
	}
	.words :global(p) {
		margin: 0 0 1.5rem;
	}
	:global(html[lang='fa']) .words :global(h2) {
		line-height: 1.35;
	}
	/* a pool of night behind the words */
	.start .words::before,
	.end .words::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset-block: 12%;
		inset-inline: -14rem 45%;
		background: radial-gradient(closest-side, var(--day, rgba(253, 250, 243, 0.86)) var(--night, rgba(5, 8, 15, 0.82)) 20%, var(--day, rgba(253, 250, 243, 0.55)) var(--night, rgba(5, 8, 15, 0.5)) 60%, transparent);
	}
	.end .words::before {
		content: none;
	}
	/* on a phone the words stand over the picture, not beside it */
	@media (max-width: 859px) {
		.start .words,
		.end .words {
			align-items: start;
			padding-top: calc(var(--topbar-h) + 3.5rem);
		}
		.box {
			width: 100%;
		}
		.start .words::before {
			content: none;
		}
	}
</style>
