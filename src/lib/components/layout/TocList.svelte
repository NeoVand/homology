<script lang="ts">
	import { num, partNumeral, t } from '$lib/i18n';
	import { chapterById, parts, type Part } from '$lib/content/toc';
	import { chapterHref } from '$lib/util/paths';
	import { progress } from '$lib/stores/progress.svelte';
	import { ui, smoothNextJump } from '$lib/stores/ui.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { ChevronDownIcon } from '$lib/icons';

	let { current = '' }: { current?: string } = $props();

	let nav: HTMLElement | undefined = $state();

	// One part lies open: the one being read, or else the one read last. The reader
	// can open and close the others.
	const lastRead = $derived.by(() => {
		let best = '';
		let at = 0;
		for (const [id, when] of Object.entries(progress.visited)) if (when > at && chapterById.has(id)) [best, at] = [id, when];
		return best;
	});
	const here = $derived(chapterById.get(current || lastRead)?.part.id ?? parts[0].id);
	let chosen = $state<Record<string, boolean>>({});
	const isOpen = (p: Part) => chosen[p.id] ?? p.id === here;
	const read = (p: Part) => p.chapters.filter((c) => progress.visited[c.id]).length / p.chapters.length;
	/** no folding movement while the list is held still under the pointer */
	let still = $state(false);

	// When a chapter is chosen here, the previous chapter's section list folds
	// away above it. Keep the chosen link under the pointer instead of letting
	// the list jump.
	let anchor: { id: string; top: number } | null = null;

	function choose(e: MouseEvent, id: string) {
		ui.navOpen = false;
		still = true;
		anchor = { id, top: (e.currentTarget as HTMLElement).getBoundingClientRect().top };
	}

	function scroller(el: HTMLElement): HTMLElement | null {
		for (let p = el.parentElement; p; p = p.parentElement) {
			const oy = getComputedStyle(p).overflowY;
			if ((oy === 'auto' || oy === 'scroll') && p.scrollHeight > p.clientHeight) return p;
		}
		return null;
	}

	$effect(() => {
		const id = current;
		if (!anchor || anchor.id !== id || !nav) return;
		const a = nav.querySelector<HTMLElement>('a[aria-current="page"]');
		const box = a && scroller(a);
		if (a && box) box.scrollTop += a.getBoundingClientRect().top - anchor.top;
		anchor = null;
		const frame = requestAnimationFrame(() => (still = false));
		return () => cancelAnimationFrame(frame);
	});
</script>

<nav class="toc ui" class:still aria-label={t('Table of contents', 'فهرست مطالب')} bind:this={nav}>
	{#each parts as part (part.id)}
		{@const open = isOpen(part)}
		<section class="part" class:open style="--pc:{part.color}">
			<button class="part-head" aria-expanded={open} aria-controls="toc-{part.id}" onclick={() => (chosen[part.id] = !open)}>
				<span class="emblem">
					<svg viewBox="0 0 32 32" aria-hidden="true">
						<circle class="ring" cx="16" cy="16" r="14.5" />
						<!-- how much of the part has been read -->
						<circle class="done" cx="16" cy="16" r="14.5" pathLength="1" style="stroke-dasharray:{read(part)} 1" class:none={!read(part)} />
					</svg>
					<span>{partNumeral(part.numeral)}</span>
				</span>
				<span class="part-title">{part.title}</span>
				<Icon icon={ChevronDownIcon} size={16} class="chev" />
			</button>
			<div class="fold" id="toc-{part.id}" inert={!open}>
				<ol>
					{#each part.chapters as ch (ch.id)}
						<li class:here={current === ch.id}>
							<a
								href={chapterHref(ch.id)}
								class="ch"
								class:active={current === ch.id}
								class:seen={!!progress.visited[ch.id]}
								aria-current={current === ch.id ? 'page' : undefined}
								onclick={(e) => choose(e, ch.id)}
							>
								<span class="stop" aria-hidden="true"></span>
								<span class="num nums">{num(ch.num)}</span>
								<span class="t">{ch.title}</span>
								{#if progress.visited[ch.id] && current !== ch.id}<span class="sr-only">{t('(visited)', '(خوانده‌شده)')}</span>{/if}
							</a>
							{#if current === ch.id && ui.sections.length}
								<ul class="sections">
									{#each ui.sections as s (s.id)}
										<li>
											<a
												href={'#' + s.id}
												class="sec"
												class:on={ui.activeSection === s.id}
												aria-current={ui.activeSection === s.id ? 'location' : undefined}
												onclick={() => {
													ui.navOpen = false;
													smoothNextJump();
												}}>{@html s.html}</a
											>
										</li>
									{/each}
								</ul>
							{/if}
						</li>
					{/each}
				</ol>
			</div>
		</section>
	{/each}
</nav>

<style>
	.toc {
		--rail: 1.55rem; /* the trail that joins the stops of a part, measured from the edge */
		font-size: 0.88rem;
		line-height: 1.35;
	}
	.part + .part {
		margin-top: 0.15rem;
	}
	.part-head {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		width: 100%;
		padding: 0.42rem 0.6rem;
		border: 0;
		border-radius: 12px;
		background: transparent;
		color: var(--ink-dim);
		text-align: start;
		cursor: pointer;
		transition:
			background 0.2s var(--ease),
			color 0.2s var(--ease);
	}
	.part-head:hover {
		color: var(--ink-bright);
		background: rgba(255, 255, 255, 0.035);
	}
	.emblem {
		position: relative;
		display: grid;
		place-items: center;
		flex: none;
		width: 1.9rem;
		height: 1.9rem;
		border-radius: 50%;
		font-family: var(--font-display);
		font-weight: 600;
		font-size: 0.76rem;
		color: var(--pc);
		background: color-mix(in srgb, var(--pc) 9%, transparent);
		transition: background 0.25s var(--ease);
	}
	.open .emblem {
		background: color-mix(in srgb, var(--pc) 20%, transparent);
	}
	.emblem svg {
		position: absolute;
		inset: 0;
		rotate: -90deg;
	}
	:global([dir='rtl']) .emblem svg {
		scale: 1 -1;
	}
	circle {
		fill: none;
		stroke: var(--pc);
		stroke-width: 1.2;
	}
	.ring {
		opacity: 0.25;
	}
	.done {
		stroke-width: 1.8;
		stroke-linecap: round;
		transition: stroke-dasharray 0.6s var(--ease);
	}
	.done.none {
		stroke: none;
	}
	.part-title {
		flex: 1;
		font-family: var(--font-display);
		font-size: 0.92rem;
		font-weight: 600;
		letter-spacing: 0.05em;
	}
	.open .part-title {
		color: var(--ink-bright);
	}
	.part-head :global(.chev) {
		opacity: 0.45;
		transition: rotate 0.3s var(--ease);
	}
	.open .part-head :global(.chev) {
		rotate: 180deg;
	}

	/* folding: the row grows from nothing to its own height */
	.fold {
		display: grid;
		grid-template-rows: 0fr;
		visibility: hidden;
		opacity: 0;
		transition:
			grid-template-rows 0.34s var(--ease),
			opacity 0.25s var(--ease),
			visibility 0s 0.34s;
	}
	.open .fold {
		grid-template-rows: 1fr;
		visibility: visible;
		opacity: 1;
		transition:
			grid-template-rows 0.34s var(--ease),
			opacity 0.34s var(--ease),
			visibility 0s;
	}
	.still .fold {
		transition: none;
	}
	ol,
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	ol {
		position: relative;
		overflow: hidden;
		min-height: 0;
	}
	/* the trail */
	ol::before {
		content: '';
		position: absolute;
		inset-block: 0 0.9rem;
		inset-inline-start: calc(var(--rail) - 0.5px);
		width: 1px;
		background: linear-gradient(color-mix(in srgb, var(--pc) 55%, transparent), color-mix(in srgb, var(--pc) 18%, transparent));
	}
	ol > li:last-child {
		padding-bottom: 0.6rem;
	}
	a {
		position: relative;
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
		padding-block: 0.36rem;
		padding-inline: calc(var(--rail) + 0.95rem) 0.6rem;
		border-radius: 10px;
		color: var(--ink-dim);
		text-decoration: none;
		transition:
			background 0.18s var(--ease),
			color 0.18s var(--ease);
	}
	a:hover {
		color: var(--ink-bright);
	}
	a.active {
		color: var(--gold-pale);
		font-weight: 550;
	}
	/* a stop on the trail: hollow, filled once read, alight where the reader is */
	.stop {
		position: absolute;
		inset-inline-start: calc(var(--rail) - 4px);
		top: 0.72rem;
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--bg-1);
		border: 1.5px solid color-mix(in srgb, var(--pc) 55%, var(--bg-1));
		transition:
			scale 0.25s var(--ease),
			background 0.25s var(--ease);
	}
	.seen .stop {
		background: var(--pc);
		border-color: var(--pc);
	}
	a:hover .stop {
		scale: 1.35;
	}
	.active .stop {
		scale: 1.35;
		background: var(--gold-pale);
		border-color: var(--gold-bright);
		box-shadow: 0 0 12px 2px var(--gold-glow);
	}
	.num {
		flex: none;
		min-width: 1.45rem;
		color: var(--ink-faint);
		font-size: 0.74rem;
	}
	a.active .num {
		color: var(--gold);
	}
	.t {
		flex: 1;
		min-width: 0;
	}
	.sections {
		margin-block: 0 0.5rem;
	}
	a.sec {
		display: block;
		padding-block: 0.24rem;
		padding-inline-start: calc(var(--rail) + 2.9rem);
		font-size: 0.8rem;
		color: var(--ink-faint);
	}
	a.sec:hover {
		color: var(--ink-bright);
	}
	a.sec :global(.katex) {
		font-size: 1em;
	}
	a.sec::before {
		content: '';
		position: absolute;
		inset-inline-start: calc(var(--rail) - 1px);
		inset-block: 0.2rem;
		width: 2px;
		border-radius: 2px;
		background: var(--gold-bright);
		scale: 1 0;
		transition: scale 0.25s var(--ease);
	}
	a.sec.on {
		color: var(--gold-bright);
	}
	a.sec.on::before {
		scale: 1 1;
	}
</style>
