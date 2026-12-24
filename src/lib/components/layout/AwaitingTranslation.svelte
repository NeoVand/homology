<script lang="ts">
	// A chapter of the Persian edition that has not been translated yet: the
	// English chapter, set in its own direction, under a short note.
	import type { Snippet } from 'svelte';
	let { children }: { children: Snippet } = $props();
</script>

<p class="note ui">ترجمهٔ فارسی این فصل در دست آماده‌سازی است. فعلاً می‌توانید متن انگلیسی آن را بخوانید.</p>
<div lang="en" dir="ltr">
	{@render children()}
</div>

<style>
	.note {
		margin: 0 0 2rem;
		padding: 0.7rem 1rem;
		border: 1px solid var(--line);
		border-radius: var(--radius-sm);
		background: var(--gold-soft);
		color: var(--gold-pale);
		font-size: 0.9rem;
		line-height: 1.8;
		text-align: center;
	}
</style>
