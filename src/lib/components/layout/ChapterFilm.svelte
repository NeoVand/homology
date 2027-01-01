<script lang="ts">
	// The film that goes with a chapter: a quiet card below its title. YouTube is only asked when the reader
	// presses play, so the page stays fast, and nobody is followed who only wants to read.
	import { asset } from '$app/paths';
	import { isFa, num, t } from '$lib/i18n';
	import { posterOf, type Film } from '$lib/content/films';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { PlayIcon } from '$lib/icons';

	let { films }: { films: Film[] } = $props();
	let playing = $state<string | null>(null);
	const length = (s: number) => `${num(Math.floor(s / 60))}:${num(String(s % 60).padStart(2, '0'))}`;
</script>

{#if films.length}
	<section class="films" class:open={playing} aria-label={t('The film of this chapter', 'فیلمِ این فصل')}>
		{#each films as f (f.id)}
			{#if playing === f.id}
				<div class="screen">
					<iframe
						src="https://www.youtube-nocookie.com/embed/{f.id}?autoplay=1&rel=0"
						title={f.title}
						allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
						allowfullscreen
					></iframe>
				</div>
			{:else}
				<button type="button" class="card" onclick={() => (playing = f.id)}>
					<span class="poster">
						<img src={asset(posterOf(f))} width="1120" height="630" alt="" loading="lazy" decoding="async" />
					</span>
					<span class="text">
						<span class="kind ui"><Icon icon={PlayIcon} size={15} stroke={2} />{t('Watch it as a film', 'تماشا به صورتِ فیلم')}</span>
						<span class="name">{f.title}</span>
						<span class="len ui nums"><bdi>{length(f.seconds)}</bdi>{#if isFa()}<span>· به زبانِ انگلیسی</span>{/if}</span>
					</span>
				</button>
			{/if}
		{/each}
	</section>
{/if}

<style>
	.films {
		display: grid;
		gap: 0.9rem;
		max-width: var(--measure, 42rem);
		margin: 0 auto 2.6rem;
		transition: max-width 0.4s var(--ease);
	}
	.films.open {
		max-width: min(var(--plate), 100%);
	}
	.card {
		display: grid;
		grid-template-columns: minmax(0, 15.5rem) minmax(0, 1fr);
		align-items: center;
		gap: 1.3rem;
		width: 100%;
		padding: 0.6rem;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: var(--day, rgba(255, 253, 248, 0.8)) var(--night, rgba(13, 19, 36, 0.6));
		color: inherit;
		font: inherit;
		text-align: start;
		cursor: pointer;
		transition:
			border-color 0.25s var(--ease),
			background 0.25s var(--ease);
	}
	.card:hover,
	.card:focus-visible {
		border-color: var(--gold);
	}
	.poster {
		position: relative;
		display: block;
		overflow: hidden;
		aspect-ratio: 16 / 9;
		border-radius: calc(var(--radius) - 4px);
	}
	.poster img {
		display: block;
		width: 100%;
		height: 100%;
		margin: 0;
		object-fit: cover;
		transition: transform 0.6s var(--ease);
	}
	.card:hover .poster img {
		transform: scale(1.025);
	}
	.text {
		display: grid;
		gap: 0.35rem;
		padding-inline-end: 0.8rem;
	}
	.kind {
		display: inline-flex;
		align-items: center;
		gap: 0.45em;
		font-size: 0.78rem;
		letter-spacing: 0.06em;
		color: var(--gold);
	}
	.name {
		font-family: var(--font-elegant);
		font-size: 1.22rem;
		line-height: 1.32;
		color: var(--ink-bright);
		text-wrap: balance;
	}
	.len {
		display: inline-flex;
		gap: 0.5em;
		font-size: 0.8rem;
		color: var(--ink-faint);
	}
	.screen {
		aspect-ratio: 16 / 9;
		overflow: hidden;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: #05070e;
	}
	iframe {
		display: block;
		width: 100%;
		height: 100%;
		border: 0;
	}
	@media (max-width: 40rem) {
		.card {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.7rem;
		}
		.text {
			padding: 0 0.4rem 0.4rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.poster img,
		.films {
			transition: none;
		}
	}
</style>
