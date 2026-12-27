<script lang="ts">
	// Figure: cut a cube finer, by hand one move at a time, or all of it again and again until it swells into a
	// sphere. V − E + F is 2 all the way.
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { t } from '$lib/i18n';
	import CubeToSphere from './CubeToSphere.svelte';
	import SubdivideByHand from './SubdivideByHand.svelte';

	let how = $state<'hand' | 'all'>('hand');
</script>

<div class="how ui">
	<Segmented
		bind:value={how}
		options={[
			{ value: 'hand', label: t('One move at a time', 'قدم‌به‌قدم') },
			{ value: 'all', label: t('From cube to sphere', 'از مکعب تا کره') }
		]}
		label={t('How to cut', 'چطور ببُریم')}
	/>
</div>
{#if how === 'hand'}
	<SubdivideByHand />
{:else}
	<CubeToSphere />
{/if}

<style>
	.how {
		display: flex;
		justify-content: center;
		padding: 0.2rem 1rem 0.3rem;
	}
</style>
