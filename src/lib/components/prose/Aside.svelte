<script lang="ts">
	import type { Snippet } from 'svelte';
	let { children }: { children: Snippet } = $props();
</script>

<div class="aside">{@render children()}</div>

<style>
	.aside {
		margin: 1.4rem 0;
		padding-block: 0.2rem;
		padding-inline: 1rem 0;
		border-inline-start: 1px solid var(--line-strong);
		font-size: 0.92em;
		color: var(--ink-dim);
	}
	.aside :global(p:last-child) {
		margin-bottom: 0;
	}
</style>
