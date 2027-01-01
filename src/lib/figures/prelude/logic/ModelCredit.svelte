<script lang="ts">
	// The credit that belongs to every picture made from the 3D model of the llama (CC BY 4.0). `head`: only its head is in the picture.
	import { t } from '$lib/i18n';
	let { head = false }: { head?: boolean } = $props();
	const MODEL = 'https://skfb.ly/pMQYt';
	const LICENCE = 'http://creativecommons.org/licenses/by/4.0/';
</script>

<p class="credit ui">
	{head ? t('The alpaca is made from', 'آلپاکا از روی این مدلِ سه‌بعدی ساخته شده:') : t('The llama is made from', 'لاما از روی این مدلِ سه‌بعدی ساخته شده:')}
	<a href={MODEL} target="_blank" rel="noopener noreferrer"><bdi lang="en">“Golden Alpaca LLama 3d model free”</bdi></a>
	{t('by', 'از')} <bdi lang="en">iRahulRajput</bdi>{t(', ', '، ')}<a href={LICENCE} target="_blank" rel="noopener noreferrer license"><bdi lang="en">CC BY 4.0</bdi></a>{t('; changed by us.', '؛ ما در آن دست برده‌ایم.')}
</p>

<style>
	.credit {
		margin: 0 !important;
		padding: 0.5rem 1.25rem 0.7rem;
		text-indent: 0;
		font-size: 0.68rem;
		line-height: 1.5;
		color: var(--ink-faint);
	}
	a {
		color: inherit;
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
		text-underline-offset: 0.18em;
	}
	a:hover {
		color: var(--gold-bright);
	}
</style>
