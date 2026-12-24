<script lang="ts">
	// Portraits for a history box: large gold-line drawings side by side at the
	// top of the box, fading down into it, each with its name and dates beneath.
	// Every portrait has a frame of its own, inside the box, and is laid into it
	// so that people side by side have heads of the same size at the same height
	// (the numbers are in $lib/content/portraits; people who share a box were drawn
	// together by scripts/portrait-plates.py). The drawings are on black and
	// blend with the screen mode, so the black vanishes and only the gold shows.
	import { t } from '$lib/i18n';
	import { asset } from '$app/paths';
	import { people, biographyLink } from '$lib/content/people';
	import { FRAME, heads, place } from '$lib/content/portraits';

	let { keys }: { keys: string[] } = $props();

	const list = $derived(
		keys.map((k) => {
			const p = people[k];
			if (!p) throw new Error(`[Portraits] unknown person "${k}"`);
			const at = place(heads[k], keys.length > 1);
			const css = `width:${100 * at.size}%;left:${100 * at.left}%;top:${(100 * at.top) / FRAME.height}%`;
			return { ...p, css };
		})
	);
</script>

<div class="pt" class:many={list.length > 1} style="--n:{list.length}">
	{#each list as p (p.key)}
		<div class="col">
			<div class="frame" style="aspect-ratio:1 / {FRAME.height}">
				<img
					src={asset(`/portraits/${p.key}.webp`)}
					alt={t(`Drawing of ${p.name}${p.imagined ? ', after a later imagined likeness' : ''}`, `نقاشیِ چهرهٔ ${p.name}${p.imagined ? '، از روی چهره‌ای خیالی متعلق به دوره‌های بعد' : ''}`)}
					style={p.css}
					width="560"
					height="560"
					loading="lazy"
					decoding="async"
				/>
			</div>
			<a class="who" href={biographyLink(p)} target="_blank" rel="noopener" title={t(`Biography of ${p.name}`, `زندگی‌نامهٔ ${p.name}`)}>
				<span class="nm">{p.name}</span>
				<span class="dt ui">{p.dates}</span>
			</a>
		</div>
	{/each}
</div>

<style>
	/* the row never leaves the text column of the box */
	.pt {
		display: grid;
		grid-template-columns: repeat(var(--n), minmax(0, 17rem));
		justify-content: center;
		margin-block: -0.4rem 1rem;
	}
	.col {
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	/* the blend is on the frame, not on the picture: a mask closes off what is inside it */
	.frame {
		position: relative;
		width: 100%;
		overflow: hidden;
		mix-blend-mode: screen;
		--fade: linear-gradient(to right, transparent, #000 13%, #000 87%, transparent), linear-gradient(to bottom, #000 62%, transparent 97%);
		-webkit-mask-image: var(--fade);
		mask-image: var(--fade);
		-webkit-mask-composite: source-in;
		mask-composite: intersect;
	}
	/* people drawn together as one plate already dissolve into black at the sides */
	.many .frame {
		--fade: linear-gradient(to bottom, #000 62%, transparent 97%);
	}
	/* a shoulder or a sleeve cut off by the edge of the picture fades out before it */
	.frame img {
		position: absolute;
		max-width: none;
		height: auto;
		aspect-ratio: 1;
		--fade: linear-gradient(to right, transparent, #000 12%, #000 88%, transparent), linear-gradient(to bottom, #000 74%, transparent 99%);
		-webkit-mask-image: var(--fade);
		mask-image: var(--fade);
		-webkit-mask-composite: source-in;
		mask-composite: intersect;
	}
	.many img {
		-webkit-mask-image: none;
		mask-image: none;
	}
	.who {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
		margin-top: -2.4rem;
		padding-inline: 0.5rem;
		text-align: center;
		text-decoration: none;
		color: inherit;
		text-shadow: 0 2px 14px rgba(4, 6, 12, 0.95);
	}
	.nm {
		font-family: var(--font-elegant);
		font-size: 1.85rem;
		line-height: 1.05;
		font-weight: 500;
		color: var(--gold-pale);
		text-wrap: balance;
		transition: color 0.2s var(--ease);
	}
	.many .nm {
		font-size: 1.45rem;
	}
	.who:hover .nm,
	.who:focus-visible .nm {
		color: var(--gold-bright);
	}
	.dt {
		font-size: 0.74rem;
		letter-spacing: 0.16em;
		color: var(--ink-faint);
		font-variant-numeric: tabular-nums;
	}
	/* phones: one portrait a little smaller; two or three share the width */
	@media (max-width: 30rem) {
		.pt:not(.many) {
			grid-template-columns: 13.5rem;
		}
		.who {
			margin-top: -1.8rem;
			padding-inline: 0.2rem;
		}
		.nm {
			font-size: 1.5rem;
		}
		.many .nm {
			font-size: 1.05rem;
		}
		.many .dt {
			font-size: 0.62rem;
			letter-spacing: 0.08em;
		}
	}
</style>
