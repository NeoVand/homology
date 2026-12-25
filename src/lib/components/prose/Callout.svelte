<script lang="ts" module>
	import { both } from '$lib/theme';
	import {
		AheadIcon,
		ConjectureIcon,
		DefinitionIcon,
		ExampleIcon,
		HistoryIcon,
		IntuitionIcon,
		KeyIdeaIcon,
		NotationIcon,
		QuestionIcon,
		RecapIcon,
		RemarkIcon,
		TheoremIcon,
		WarningIcon
	} from '$lib/icons';

	export type CalloutKind =
		| 'definition'
		| 'theorem'
		| 'proposition'
		| 'lemma'
		| 'corollary'
		| 'example'
		| 'intuition'
		| 'key'
		| 'warning'
		| 'remark'
		| 'history'
		| 'recap'
		| 'question'
		| 'notation'
		| 'ahead'
		| 'conjecture'
		| 'proof';

	type IconNode = typeof RemarkIcon;

	export const calloutMeta: Record<CalloutKind, { label: string; fa: string; color: string; icon: IconNode | null }> = {
		definition: { label: 'Definition', fa: 'تعریف', color: 'var(--gold)', icon: DefinitionIcon },
		theorem: { label: 'Theorem', fa: 'قضیه', color: 'var(--violet)', icon: TheoremIcon },
		proposition: { label: 'Proposition', fa: 'گزاره', color: 'var(--violet)', icon: TheoremIcon },
		lemma: { label: 'Lemma', fa: 'لم', color: 'var(--violet)', icon: TheoremIcon },
		corollary: { label: 'Corollary', fa: 'نتیجه', color: 'var(--violet)', icon: TheoremIcon },
		example: { label: 'Example', fa: 'مثال', color: 'var(--blue)', icon: ExampleIcon },
		intuition: { label: 'Intuition', fa: 'شهود', color: 'var(--teal)', icon: IntuitionIcon },
		key: { label: 'Key idea', fa: 'ایدهٔ کلیدی', color: 'var(--gold-bright)', icon: KeyIdeaIcon },
		warning: { label: 'Careful', fa: 'حواستان باشد', color: 'var(--amber)', icon: WarningIcon },
		remark: { label: 'Remark', fa: 'نکته', color: 'var(--ink-faint)', icon: RemarkIcon },
		history: { label: 'A little history', fa: 'کمی تاریخ', color: both('#c9a77a'), icon: HistoryIcon },
		recap: { label: 'Recap', fa: 'خلاصه', color: 'var(--gold)', icon: RecapIcon },
		question: { label: 'Pause and ponder', fa: 'یک لحظه فکر کنید', color: 'var(--rose)', icon: QuestionIcon },
		notation: { label: 'Notation', fa: 'نمادگذاری', color: 'var(--blue)', icon: NotationIcon },
		ahead: { label: 'Where this is going', fa: 'این راه به کجا می‌رسد؟', color: 'var(--teal)', icon: AheadIcon },
		conjecture: { label: 'Conjecture', fa: 'حدس', color: 'var(--rose)', icon: ConjectureIcon },
		proof: { label: 'Proof', fa: 'اثبات', color: 'var(--ink-dim)', icon: null }
	};
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { t } from '$lib/i18n';

	let {
		kind = 'remark',
		title = '',
		label,
		head,
		id,
		children
	}: {
		kind?: CalloutKind;
		/** plain-text title (use the `head` snippet if the title contains math) */
		title?: string;
		/** override the label, e.g. "Theorem (Euler)" */
		label?: string;
		head?: Snippet;
		id?: string;
		children: Snippet;
	} = $props();

	const meta = $derived(calloutMeta[kind]);
</script>

<aside class="callout k-{kind}" style="--c:{meta.color}" {id}>
	<div class="c-head ui">
		{#if meta.icon}<Icon icon={meta.icon} size={17} class="c-icon" />{/if}
		<span class="label">{label ?? t(meta.label, meta.fa)}</span>
		{#if head || title}
			<span class="title">
				{#if head}{@render head()}{:else}{title}{/if}
			</span>
		{/if}
	</div>
	<div class="c-body">
		{@render children()}
	</div>
</aside>

<style>
	.callout {
		position: relative;
		margin: 1.8rem 0;
		padding-block: 1.05rem 0.35rem;
		padding-inline: 1.35rem 1.3rem;
		border-radius: var(--radius-sm);
		background:
			linear-gradient(var(--toward-end), color-mix(in srgb, var(--c) 9%, transparent), transparent 55%),
			rgba(10, 15, 29, 0.72);
		border: 1px solid color-mix(in srgb, var(--c) 26%, transparent);
		box-shadow: 0 10px 40px -24px rgba(0, 0, 0, 0.9);
	}
	/* phones: give the text, and its formulas, the width */
	@media (max-width: 30rem) {
		.callout {
			padding-inline: 1rem 0.95rem;
		}
	}
	.callout::before {
		content: '';
		position: absolute;
		inset-inline-start: -1px;
		top: 0.9rem;
		bottom: 0.9rem;
		width: 2px;
		border-radius: 2px;
		background: var(--c);
		box-shadow: 0 0 12px color-mix(in srgb, var(--c) 60%, transparent);
	}
	.c-head {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 0.25rem 0.6rem;
		margin-bottom: 0.55rem;
	}
	.c-head :global(.c-icon) {
		align-self: center;
		color: var(--c);
	}
	.label {
		font-size: 0.72rem;
		font-weight: 650;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--c);
	}
	.title {
		font-family: var(--font-elegant);
		font-size: 1.18rem;
		font-weight: 600;
		color: var(--ink-bright);
		letter-spacing: 0.005em;
	}
	.c-body {
		font-size: 0.985em;
	}
	.c-body :global(> p:last-child),
	.c-body :global(> ul:last-child),
	.c-body :global(> ol:last-child) {
		margin-bottom: 0.85em;
	}
	.c-body :global(.math-block) {
		margin: 0.7em 0 0.9em;
	}

	/* theorem-like statements: slightly more formal */
	.k-theorem .c-body,
	.k-proposition .c-body,
	.k-lemma .c-body,
	.k-corollary .c-body {
		font-style: italic;
	}
	.k-theorem .c-body :global(.katex),
	.k-proposition .c-body :global(.katex),
	.k-lemma .c-body :global(.katex),
	.k-corollary .c-body :global(.katex) {
		font-style: normal;
	}

	.k-key {
		background:
			radial-gradient(120% 140% at var(--start) 0%, rgba(242, 208, 143, 0.13), transparent 60%),
			rgba(12, 17, 32, 0.8);
		border-color: rgba(242, 208, 143, 0.42);
	}
	.k-key .c-body {
		font-size: 1.04em;
		color: var(--ink-bright);
	}

	.k-history {
		background:
			linear-gradient(180deg, rgba(201, 167, 122, 0.08), rgba(201, 167, 122, 0.02)),
			rgba(14, 14, 20, 0.75);
	}
	.k-history .c-body {
		font-family: var(--font-elegant);
		font-size: 1.1em;
		line-height: 1.6;
		color: #e2d6bf;
	}

	/* an open question: a faint glow from the summit not yet climbed */
	.k-conjecture {
		background:
			radial-gradient(110% 120% at var(--end) 0%, rgba(242, 141, 182, 0.09), transparent 60%),
			linear-gradient(var(--toward-end), color-mix(in srgb, var(--c) 7%, transparent), transparent 55%),
			rgba(12, 14, 30, 0.78);
	}

	.k-remark,
	.k-proof {
		background: rgba(10, 15, 29, 0.45);
		border-color: rgba(255, 255, 255, 0.06);
	}
	.k-proof::before {
		display: none;
	}
	/* the end mark closes the last line, also when that line is a list item; when
	   the line is full it takes the next one, inside the box */
	.k-proof .c-body :global(> :is(p, ul, ol):last-child) {
		display: flow-root;
	}
	.k-proof .c-body :global(> :last-child:not(ul, ol)::after),
	.k-proof .c-body :global(> :is(ul, ol):last-child > li:last-child::after) {
		content: '∎';
		float: inline-end;
		color: var(--gold);
		margin-inline-start: 1em;
	}
</style>
