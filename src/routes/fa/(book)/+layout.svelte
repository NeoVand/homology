<script lang="ts">
	import BookLayout from '$lib/components/layout/BookLayout.svelte';
	let { children, data } = $props();
</script>

<BookLayout cited={data.cited}>{@render children()}</BookLayout>
