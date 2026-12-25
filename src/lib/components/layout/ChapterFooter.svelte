<script lang="ts">
	import { num, t } from '$lib/i18n';
	import { neighbours } from '$lib/content/toc';
	import { chapterHref, href } from '$lib/util/paths';
	import Ornament from './Ornament.svelte';
	import DuoIcon from '$lib/components/ui/DuoIcon.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { mapItem } from '$lib/content/shelf';
	import { ArrowLeftIcon, ArrowRightIcon } from '$lib/icons';

	let { id }: { id: string } = $props();
	const nb = $derived(neighbours(id));
</script>

<footer class="ch-foot ui">
	<Ornament width={200} class="orn" />
	{#if nb.next}
		<a class="next panel" href={chapterHref(nb.next.id)}>
			<span class="eyebrow">{t('Continue the journey', 'ادامهٔ سفر')}</span>
			<span class="nnum nums">{t('Chapter', 'فصل')} {num(nb.next.num)}</span>
			<span class="ntitle gold-text">{nb.next.title}</span>
			<span class="nblurb">{nb.next.blurb}</span>
			<Icon icon={ArrowRightIcon} size={26} stroke={1.3} class="arrow" />
		</a>
	{:else}
		<a class="next panel" href={href('/map/')}>
			<span class="eyebrow">{t('You have reached the end', 'رسیدید به آخرش!')}</span>
			<span class="ntitle gold-text">{t('Look back over the map', 'یک نگاهِ دیگر به نقشه')}</span>
			<span class="nblurb">{t('See how every idea in the book connects — and where to go next.', 'ببینید همه‌چیزِ این کتاب چطور به هم وصل می‌شود و از اینجا به کجا می‌شود رفت.')}</span>
			<Icon icon={ArrowRightIcon} size={26} stroke={1.3} class="arrow" />
		</a>
	{/if}
	<div class="row">
		{#if nb.prev}
			<a class="prev" href={chapterHref(nb.prev.id)}
				><Icon icon={ArrowLeftIcon} size={15} /><span class="nums">{num(nb.prev.num)}</span> {nb.prev.title}</a
			>
		{:else}
			<a class="prev" href={href('/')}><Icon icon={ArrowLeftIcon} size={15} />{t('Home', 'خانه')}</a>
		{/if}
		<a class="prev" href={href(mapItem.path)}><DuoIcon duo={mapItem.duo} size={18} />{mapItem.name}</a>
	</div>
</footer>

<style>
	.ch-foot {
		max-width: var(--measure);
		margin: 5rem auto 4rem;
	}
	.ch-foot :global(.orn) {
		margin: 0 auto 2.2rem;
	}
	.next {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		padding-block: 1.6rem;
		padding-inline: 1.7rem 3.6rem;
		text-decoration: none;
		color: var(--ink);
		transition:
			border-color 0.25s var(--ease),
			transform 0.25s var(--ease);
	}
	.next:hover {
		border-color: var(--line-strong);
		transform: translateY(-2px);
	}
	.nnum {
		font-size: 0.75rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--ink-faint);
		margin-top: 0.3rem;
	}
	.ntitle {
		font-family: var(--font-display);
		font-size: 1.55rem;
		font-weight: 600;
		letter-spacing: 0.03em;
	}
	.nblurb {
		font-family: var(--font-body);
		color: var(--ink-dim);
		font-size: 0.98rem;
		line-height: 1.55;
	}
	.next :global(.arrow) {
		position: absolute;
		inset-inline-end: 1.3rem;
		top: 50%;
		transform: translateY(-50%);
		color: var(--gold);
		transition: transform 0.25s var(--ease);
	}
	.next:hover :global(.arrow) {
		transform: translate(4px, -50%);
	}
	/* icons keep their own left-to-right direction, so the arrow's place is spelled out for a right-to-left page */
	:global([dir='rtl']) .next :global(.arrow) {
		inset-inline: auto;
		left: 1.3rem;
		right: auto;
		transform: translateY(-50%);
	}
	:global([dir='rtl']) .next:hover :global(.arrow) {
		transform: translate(-4px, -50%);
	}
	.row {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 1.1rem;
		font-size: 0.84rem;
	}
	.prev {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		color: var(--ink-faint);
		text-decoration: none;
	}
	.prev:hover {
		color: var(--gold-bright);
	}
</style>
