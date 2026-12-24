<script lang="ts">
	import Glossary from '$lib/pages/Glossary.svelte';
	let { data } = $props();
</script>

<Glossary {data} />
