<script lang="ts">
	import { onMount } from 'svelte';
	const all = import.meta.glob(['/src/lib/figures/**/*.svelte', '/src/lib/components/home/*.svelte']);
	let C = $state<any>(null);
	let props = $state<any>({});
	onMount(async () => {
		const q = new URLSearchParams(location.search);
		props = JSON.parse(q.get('p') ?? '{}');
		C = ((await all[q.get('c')!]()) as any).default;
	});
</script>
<div class="studio" id="studio">{#if C}<figure style="margin:0"><C {...props} /></figure>{/if}</div>
<style>
	.studio { width: 1160px; margin: 0 auto; padding-top: 90px; }
</style>
