<script lang="ts">
	// The llama that three people see from the train (the end of the eighth film). First one sits behind them in the carriage; then one gets off,
	// and walks round the llama on the moor. The llama and the moor are $lib/three/llama; they are only loaded when somebody gets off.
	import { asset } from '$app/paths';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { num, t } from '$lib/i18n';
	import { llama, moor, rise } from '$lib/three/llama';
	import { Follow, clamp, ease } from '$lib/three/motion';
	import ModelCredit from './ModelCredit.svelte';

	/** we have got off the train; and everything that is out there has been loaded */
	let out = $state(false);
	let ready = $state(false);
	let failed = $state(false);
	/** how far we have walked round it, in degrees; 0: where the train was */
	let way = $state(0);
	const from = $derived(Math.cos((way * Math.PI) / 180));
	const sees = $derived(
		!out
			? t('From the train one sees a black llama.', 'از توی قطار یک لامای سیاه می‌بینیم.')
			: from > 0.94
				? t('From here one sees a black llama.', 'از اینجا یک لامای سیاه می‌بینیم.')
				: from < -0.94
					? t('From here one sees a white llama.', 'از اینجا یک لامای سفید می‌بینیم.')
					: t('From here one sees both of its sides.', 'از اینجا هر دو طرفش را می‌بینیم.')
	);

	let W = $state(760);
	const H = $derived(Math.round(clamp((W * 9) / 16, 270, 470)));

	let walk: { at: number; to: number; t: number } | null = null;
	let wake: (() => void) | null = null;
	function across() {
		const at = way;
		walk = { at, to: at < 180 ? 180 : 360, t: 0 };
		wake?.();
	}
	$effect(() => {
		void way;
		wake?.();
	});
	function off() {
		out = true;
		[way, walk] = [0, null];
	}
	function back() {
		[out, ready] = [false, false];
		wake = null;
	}

	async function setup(ctx: SceneContext) {
		const { scene, camera, canvas, container, invalidate, reducedMotion } = ctx;
		const small = container.clientWidth < 560;
		try {
			const [L, M] = await Promise.all([llama(small ? 13 : 18), moor(small ? 1500 : 2200)]);
			// it looks to the right, and its right side is turned to the train
			L.root.rotation.y = Math.PI / 2;
			L.root.position.y = rise(0, 0);
			scene.add(M.root, L.root);
			const look = new Follow(0, 3);
			let seen = '';
			let last: number | null = null;
			const grab = (e: PointerEvent) => {
				if (e.button) return;
				last = e.clientX;
				walk = null;
				canvas.setPointerCapture(e.pointerId);
			};
			const pull = (e: PointerEvent) => {
				if (last === null) return;
				way = (((way - 0.42 * (e.clientX - last)) % 360) + 360) % 360;
				last = e.clientX;
			};
			const drop = () => (last = null);
			canvas.style.touchAction = 'pan-y';
			canvas.style.cursor = 'grab';
			canvas.addEventListener('pointerdown', grab);
			canvas.addEventListener('pointermove', pull);
			canvas.addEventListener('pointerup', drop);
			canvas.addEventListener('pointercancel', drop);
			wake = invalidate;
			ready = true;
			return {
				update(_t: number, dt: number) {
					if (walk) {
						walk.t = reducedMotion ? 1 : Math.min(1, walk.t + Math.min(dt, 0.05) / (Math.abs(walk.to - walk.at) / 42));
						way = (walk.at + (walk.to - walk.at) * ease(walk.t)) % 360;
						if (walk.t >= 1) walk = null;
					}
					const a = (way * Math.PI) / 180;
					// whoever stands in front of it is looked at
					const before = Math.PI / 2 - a;
					const near = Math.atan2(Math.sin(before), Math.cos(before));
					const goal = Math.abs(near) < 1.15 ? -0.75 * near * (1 - (Math.abs(near) / 1.15) ** 4) : 0;
					const turned = look.step(goal, Math.min(dt, 0.05), reducedMotion);
					const key = `${way.toFixed(2)} ${container.clientWidth} ${container.clientHeight}`;
					if (key === seen && !turned) return !!walk;
					seen = key;
					L.turn(look.x);
					const y = rise(0, 0);
					const r = camera.aspect < 1.5 ? 7 : 6.3;
					// (from the side one stoops a little, so as not to look over its back)
					camera.position.set(r * Math.sin(a), y + 1.7 - 0.38 * Math.cos(a) ** 8, r * Math.cos(a));
					camera.near = 0.3;
					camera.far = 400;
					camera.updateProjectionMatrix();
					camera.lookAt(0, y + 1.06, 0);
					M.see(camera);
					return true;
				},
				dispose() {
					wake = null;
				}
			};
		} catch (e) {
			console.warn(e);
			failed = true;
		}
	}
</script>

<div class="os">
	<div class="pic" bind:clientWidth={W} style="height:{H}px">
		{#if out && !failed}
			<div class="moor">
				<Scene3D {setup} height={H} controls={false} camera={{ fov: 27, position: [0, 1.9, 6.3], target: [0, 1.2, 0] }} label={t('A llama on a moor at dusk. One can walk round it: one of its sides is black, the other one is white', 'لامایی روی دشت در غروب. می‌شود دورش راه رفت: یک طرفش سیاه است و طرفِ دیگرش سفید')} />
			</div>
		{/if}
		<img
			src={asset('/pictures/logic/cabin.webp')}
			width="1280"
			height="720"
			class:gone={out && ready}
			loading="lazy"
			decoding="async"
			aria-hidden={out && ready}
			alt={t('Three people in the compartment of an old train, seen from behind. Through the window they look at a black llama on a moor at dusk.', 'سه نفر در کوپهٔ یک قطارِ قدیمی، از پشتِ سر. از پنجره به لامای سیاهی نگاه می‌کنند که در غروب روی دشت ایستاده است.')}
		/>
		{#if out && !ready && !failed}<span class="wait ui">{t('Just a moment …', 'یک لحظه…')}</span>{/if}
	</div>
	<p class="sees" aria-live="polite">{failed ? t('The llama in three dimensions could not be loaded here.', 'لامای سه‌بعدی اینجا بار نشد.') : sees}</p>
	<div class="bt">
		{#if !out}
			<Button variant="gold" onclick={off}>{t('Get off the train', 'از قطار پیاده شوید')}</Button>
		{:else}
			<Slider bind:value={() => Math.round(way) % 360, (v) => ((walk = null), (way = v))} min={0} max={359} step={1} label={t('Walk round it', 'دورش راه بروید')} format={(v) => `${num(v)}°`} />
			<Button onclick={across} disabled={!ready}>{t('To the other side', 'بروید آن طرف')}</Button>
			<Button variant="subtle" onclick={back}>{t('Back into the train', 'برگردید توی قطار')}</Button>
		{/if}
	</div>
	<ModelCredit />
</div>

<style>
	.os {
		margin: 1.1rem 0;
	}
	/* an evening on the moor, by day too: it is a picture in a frame */
	/* same by day */
	.pic {
		position: relative;
		overflow: hidden;
		border-radius: 12px;
		background: #0c0a16;
		box-shadow: 0 0 0 1px rgba(216, 178, 110, 0.35);
	}
	.moor {
		position: absolute;
		inset: 0;
	}
	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		margin: 0;
		border-radius: 0;
		transition: opacity 0.9s var(--ease);
		pointer-events: none;
	}
	img.gone {
		opacity: 0;
	}
	.wait {
		position: absolute;
		inset-inline: 0;
		bottom: 0.9rem;
		text-align: center;
		font-size: 0.8rem;
		color: #fbf6e8;
		text-shadow: 0 0 8px #000;
	}
	/* /same by day */
	.sees {
		margin: 0.6rem 0 0.5rem !important;
		text-align: center;
		text-indent: 0;
		color: var(--ink-bright);
	}
	.bt {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 0.6rem 1.1rem;
	}
	.os :global(.credit) {
		text-align: center;
		padding-bottom: 0;
	}
</style>
