<script lang="ts">
	import { onMount } from 'svelte';
	import { tex } from '$lib/katex/render';
	let q = $state('');
	onMount(() => { (window as any).show = (s: string) => { q = s; }; });
</script>
<!-- '|' in the source cuts the formula into the pieces that come in one by one -->
<div id="eq">{@html tex(q.split('|').map((x, i) => `\\htmlClass{piece p${i}}{${x}}`).join(''), true)}</div>
<style>
	:global(html), :global(body) { background: none !important; }
	:global(body *) { visibility: hidden; }
	#eq, #eq :global(*) { visibility: visible !important; }
	#eq { position: fixed; left: 0; top: 0; z-index: 9999; padding: 60px; font-size: 60px; color: var(--ink-bright); white-space: nowrap; background: none; }
	#eq :global(.katex-display) { margin: 0; overflow: visible !important; }
</style>
