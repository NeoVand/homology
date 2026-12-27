<script lang="ts">
	// Three boxes with the numbers of vertices, edges and faces.
	import { num, t } from '$lib/i18n';
	let { c }: { c: { V: number; E: number; F: number } } = $props();
</script>

<div class="counts ui">
	<div><span class="n v">{num(c.V)}</span><span class="k">{t('vertices', 'رأس')}</span></div>
	<div><span class="n e">{num(c.E)}</span><span class="k">{t('edges', 'یال')}</span></div>
	<div><span class="n f">{num(c.F)}</span><span class="k">{t('faces', 'وجه')}</span></div>
</div>

<style>
	.counts {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0.45rem;
	}
	.counts > div {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 0.45rem 0.2rem;
		border-radius: 10px;
		background: rgba(255, 255, 255, 0.03);
		border: 1px solid var(--line-faint);
	}
	.n {
		font-size: 1.5rem;
		font-weight: 650;
		font-variant-numeric: tabular-nums;
	}
	.n.v {
		color: #f2d08f;
	}
	.n.e {
		color: #5fd6cf;
	}
	.n.f {
		color: #a493ff;
	}
	.k {
		font-size: 0.66rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}
</style>
