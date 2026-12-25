<script lang="ts">
	import { t } from '$lib/i18n';
	const items = $derived([
		{ c: 'var(--gold-bright)', name: t('Gold', 'طلایی'), role: t('cycles — the loops and surfaces we are measuring; the main highlight', 'دورها، یعنی حلقه‌ها و سطح‌هایی که اندازه می‌گیریم؛ هر چیزی که باید به چشم بیاید') },
		{ c: 'var(--teal)', name: t('Teal', 'فیروزه‌ای'), role: t('boundaries and exact things — “this one bounds”', 'مرزها و چیزهای دقیق: «این یکی مرزِ چیزی است»') },
		{ c: 'var(--violet)', name: t('Violet', 'بنفش'), role: t('chains and general elements — whatever you have selected', 'زنجیرها و عضوهای دلخواه: هر چیزی که خودتان انتخاب کرده‌اید') },
		{ c: 'var(--rose)', name: t('Rose', 'صورتی'), role: t('holes, obstructions and non-trivial classes', 'حفره‌ها، مانع‌ها و رده‌های نابدیهی') },
		{ c: 'var(--blue)', name: t('Blue', 'آبی'), role: t('neutral structure and examples', 'چیزهای معمولیِ شکل، و مثال‌ها') },
		{ c: 'var(--green)', name: t('Green', 'سبز'), role: t('exercises, and anything consistent or solved', 'تمرین‌ها، و هر چیزی که جور درآمده یا حل شده') }
	]);
</script>

<ul class="legend">
	{#each items as it (it.c)}
		<li style="--c:{it.c}">
			<span class="sw" aria-hidden="true"></span>
			<span class="nm ui">{it.name}</span>
			<span class="role">{it.role}</span>
		</li>
	{/each}
</ul>

<style>
	.legend {
		list-style: none;
		margin: 0;
		padding: 1.2rem 1.4rem 1rem !important;
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.7rem 1.6rem;
	}
	@container figure (max-width: 36rem) {
		.legend {
			grid-template-columns: 1fr;
		}
	}
	.legend li {
		display: grid;
		grid-template-columns: 2.2rem 4.2rem 1fr;
		align-items: center;
		gap: 0.6rem;
		margin: 0;
	}
	.legend li::before {
		display: none;
	}
	.sw {
		width: 2.2rem;
		height: 0.55rem;
		border-radius: 999px;
		background: var(--c);
		box-shadow: 0 0 14px -2px var(--c);
	}
	.nm {
		font-size: 0.74rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--c);
		font-weight: 650;
	}
	.role {
		font-size: 0.92rem;
		color: var(--ink-dim);
		line-height: 1.4;
	}
</style>
