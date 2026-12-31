<script lang="ts">
	// The llama that three people see from the train, and the other side of it. From the end of the eighth film.
	import { asset } from '$app/paths';
	import Button from '$lib/components/ui/Button.svelte';
	import { t } from '$lib/i18n';
	let other = $state(false);
</script>

<div class="os">
	<div class="pic">
		<img src={asset('/pictures/logic/train.webp')} width="1200" height="675" loading="lazy" decoding="async" alt={t('Through the window of an old train one sees a black llama on a meadow, from the side.', 'از پنجرهٔ یک قطارِ قدیمی، لامای سیاهی را از پهلو روی علفزار می‌بینیم.')} />
		<img
			class="b"
			class:on={other}
			src={asset('/pictures/logic/llama.webp')}
			width="1200"
			height="675"
			loading="lazy"
			decoding="async"
			aria-hidden={!other}
			alt={other ? t('The same llama from the other side, with the train far behind it. This side is white.', 'همان لاما از طرفِ دیگر، و قطار دورتر پشتِ سرش. این طرفش سفید است.') : ''}
		/>
	</div>
	<div class="bt"><Button variant="ghost" onclick={() => (other = !other)}>{other ? t('Back into the train', 'برگرد توی قطار') : t('Look at it from the other side', 'از آن طرف نگاهش کن')}</Button></div>
</div>

<style>
	.os {
		margin: 1.1rem 0;
	}
	.pic {
		position: relative;
		overflow: hidden;
		border-radius: 12px;
		aspect-ratio: 16 / 9;
		box-shadow: 0 0 0 1px var(--day, rgba(120, 84, 24, 0.25)) var(--night, rgba(255, 236, 190, 0.14));
	}
	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		margin: 0;
	}
	.b {
		opacity: 0;
		transition: opacity 0.9s var(--ease);
	}
	.b.on {
		opacity: 1;
	}
	.bt {
		display: flex;
		justify-content: center;
		padding-top: 0.7rem;
	}
</style>
