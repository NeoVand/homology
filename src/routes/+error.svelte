<script lang="ts">
	import { num, t } from '$lib/i18n';
	import { page } from '$app/state';
	import { href } from '$lib/util/paths';
	import Ornament from '$lib/components/layout/Ornament.svelte';
</script>

<svelte:head><title>{t('Lost in space · Homology & Cohomology', 'گم‌شده در فضا · همولوژی و کوهمولوژی')}</title></svelte:head>

<main class="err">
	<p class="eyebrow">{num(String(page.status))}</p>
	<h1 class="gold-text">{t('This page is a hole', 'این صفحه یک حفره است')}</h1>
	<p class="sub">
		{t(
			'A cycle with nothing inside it. The page you were looking for does not exist — but every chapter is one click away.',
			'دوری که درونش خالی است. صفحه‌ای که دنبالش بودید وجود ندارد — اما همهٔ فصل‌ها فقط یک کلیک با شما فاصله دارند.'
		)}
	</p>
	<Ornament width={200} />
	<p class="links ui">
		<a href={href('/')}>{t('Home', 'خانه')}</a>
		<span>·</span>
		<a href={href('/map/')}>{t('Map of the journey', 'نقشهٔ سفر')}</a>
		<span>·</span>
		<a href={href('/glossary/')}>{t('Glossary', 'واژه‌نامه')}</a>
	</p>
</main>

<style>
	.err {
		max-width: 40rem;
		margin: 0 auto;
		padding: 8rem 1.25rem;
		text-align: center;
	}
	h1 {
		font-family: var(--font-display);
		font-size: clamp(2.2rem, 1.6rem + 2.6vw, 3.4rem);
		margin: 0.6rem 0 1rem;
	}
	.sub {
		font-family: var(--font-elegant);
		font-style: italic;
		font-size: 1.3rem;
		color: var(--ink-dim);
		margin-bottom: 1.6rem;
	}
	.err :global(.ornament) {
		margin: 0 auto 1.6rem;
	}
	.links {
		display: flex;
		justify-content: center;
		gap: 0.7rem;
		font-size: 0.9rem;
		color: var(--ink-faint);
	}
	.links a {
		color: var(--gold-bright);
		text-decoration: none;
	}
</style>
