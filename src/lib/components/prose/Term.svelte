<script lang="ts">
	// A glossary term: hover (or tap) to see its definition.
	import { num, t } from '$lib/i18n';
	import type { Snippet } from 'svelte';
	import { loadGlossary, type GlossaryPopEntry } from '$lib/content/glossary-client';
	import { chapterHref, href } from '$lib/util/paths';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { ArrowRightIcon } from '$lib/icons';

	let { t: key, children }: { t: string; children?: Snippet } = $props();
	const popId = $props.id();

	let open = $state(false);
	let entry = $state<GlossaryPopEntry | null>(null);
	let missing = $state(false);
	let root: HTMLSpanElement;
	let pop = $state<HTMLSpanElement>();
	let shift = $state(0);
	let below = $state(false);
	let hideTimer: ReturnType<typeof setTimeout> | undefined;

	async function show() {
		clearTimeout(hideTimer);
		open = true;
		if (!entry && !missing) {
			const g = await loadGlossary();
			entry = g[key] ?? null;
			missing = !entry;
		}
		requestAnimationFrame(place);
	}
	function hideSoon() {
		clearTimeout(hideTimer);
		hideTimer = setTimeout(() => (open = false), 160);
	}
	function place() {
		if (!pop || !root) return;
		const r = root.getBoundingClientRect();
		const w = pop.offsetWidth;
		const cx = r.left + r.width / 2;
		const margin = 12;
		const left = cx - w / 2;
		const right = cx + w / 2;
		shift = left < margin ? margin - left : right > window.innerWidth - margin ? window.innerWidth - margin - right : 0;
		below = r.top < pop.offsetHeight + 80;
	}
	// Keyboard focus opens the card; a tap or click focuses the trigger too, but
	// there the click decides (otherwise a tap would open and at once close it).
	function onFocusIn(e: FocusEvent) {
		if ((e.target as HTMLElement).matches(':focus-visible')) show();
		else clearTimeout(hideTimer);
	}
	function onKey(e: KeyboardEvent) {
		if (e.key === 'Escape') open = false;
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			if (open) open = false;
			else show();
		}
	}
</script>

<!-- The definition card is a sibling of the trigger, not inside it: a
     role="button" element may not contain links. Pointer and focus handlers sit
     on the wrapper so that moving into the card keeps it open. -->
<span
	class="term-wrap"
	onpointerenter={(e) => e.pointerType === 'mouse' && show()}
	onpointerleave={(e) => e.pointerType === 'mouse' && hideSoon()}
	onfocusin={onFocusIn}
	onfocusout={hideSoon}
	role="presentation"
	><span
		class="term"
		bind:this={root}
		role="button"
		tabindex="0"
		aria-expanded={open}
		aria-controls={open ? popId : undefined}
		onclick={() => (open ? (open = false) : show())}
		onkeydown={onKey}>{#if children}{@render children()}{:else}{key}{/if}</span
	>{#if open}<span
			class="pop ui"
			class:below
			id={popId}
			bind:this={pop}
			role="group"
			aria-label={entry ? t(`Definition of ${entry.term}`, `تعریفِ ${entry.term}`) : t('Definition', 'تعریف')}
			style="--shift:{shift}px"
		>
			{#if entry}
				<span class="p-term">{entry.term}{#if entry.en}<bdi class="p-en" lang="en">{entry.en}</bdi>{/if}</span>
				<span class="p-def">{@html entry.html}</span>
				<span class="p-links">
					{#if entry.num}
						<a href={chapterHref(entry.chapter, entry.anchor)}
							>{t('Introduced in', 'اولین بار در')} {num(entry.num)} {entry.title}<Icon icon={ArrowRightIcon} size={13} stroke={1.8} /></a
						>
					{/if}
					<a href={href('/glossary/') + '#' + key}>{t('Glossary', 'واژه‌نامه')}</a>
				</span>
			{:else if missing}
				<span class="p-def">{t('See the glossary.', 'در واژه‌نامه ببینید.')}</span>
			{:else}
				<span class="p-def">…</span>
			{/if}
		</span>{/if}</span
>

<style>
	.term-wrap {
		position: relative;
	}
	.term {
		cursor: help;
		text-decoration: underline dotted;
		text-decoration-color: rgba(244, 215, 156, 0.6);
		text-decoration-thickness: 1.5px;
		text-underline-offset: 0.22em;
		/* room for the tint on both sides, also where a term breaks over two lines, without moving the words */
		padding: 0.06em 0.18em;
		margin: 0 -0.18em;
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
		border-radius: 0.22em;
		transition: background 0.2s var(--ease);
	}
	.term:hover,
	.term[aria-expanded='true'] {
		background: rgba(216, 178, 110, 0.1);
		text-decoration-color: var(--gold-bright);
	}
	.pop {
		position: absolute;
		z-index: 40;
		bottom: calc(100% + 10px);
		left: 50%;
		transform: translateX(calc(-50% + var(--shift)));
		width: min(23rem, 86vw);
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		padding: 0.9rem 1rem 0.8rem;
		background: linear-gradient(180deg, #121a31, #0b1122);
		border: 1px solid var(--line-strong);
		border-radius: 12px;
		box-shadow:
			0 20px 50px -14px rgba(0, 0, 0, 0.95),
			0 0 0 1px rgba(0, 0, 0, 0.4);
		text-align: start;
		font-size: 0.86rem;
		line-height: 1.5;
		color: var(--ink);
		font-style: normal;
		font-weight: 400;
		letter-spacing: 0;
		text-transform: none;
		cursor: default;
		animation: pop-in 0.16s var(--ease);
	}
	.pop.below {
		bottom: auto;
		top: calc(100% + 10px);
	}
	@keyframes pop-in {
		from {
			opacity: 0;
			translate: 0 4px;
		}
	}
	.p-term {
		font-family: var(--font-display);
		font-size: 0.95rem;
		font-weight: 600;
		letter-spacing: 0.05em;
		color: var(--gold-bright);
	}
	.p-en {
		margin-inline-start: 0.6em;
		font-family: var(--font-ui);
		font-size: 0.8em;
		font-weight: 400;
		color: var(--ink-faint);
	}
	.p-def {
		font-family: var(--font-body);
		font-size: 0.98rem;
	}
	.p-links {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.3rem 1rem;
		font-size: 0.74rem;
		padding-top: 0.45rem;
		border-top: 1px solid var(--line-faint);
	}
	.p-links a {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		color: var(--gold);
		text-decoration: none;
	}
	.p-links a:hover {
		color: var(--gold-pale);
		text-decoration: underline;
	}
</style>
