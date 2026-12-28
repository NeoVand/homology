<script lang="ts">
	// A picture for the history box, from the second film: the round city of Baghdad. Its plan is drawn in fire, and
	// the walls rise from it. It can be turned, and the plan can be set on fire again.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { roundCity } from '$lib/three/roundCity';
	import { frame, turnable } from '$lib/three/touch';
	import { seg } from '$lib/three/motion';
	import { t } from '$lib/i18n';
	import type { Snippet } from 'svelte';

	let { children }: { children?: Snippet } = $props();

	const END = 4.6;
	let done = $state(false);
	let replay = $state.raw<(() => void) | null>(null);
	let played = 0;
	let W = $state(700);

	function setup(ctx: SceneContext) {
		const { scene, reducedMotion, onFrame, beforeRender } = ctx;
		const city = roundCity();
		scene.add(city.G);
		const hand = turnable(ctx, { side: -0.1, up: 0.68, low: 0.3, high: 1.35 });
		let time = reducedMotion ? END : played;
		const pose = () => {
			city.at(seg(time, 0.1, 1.9), seg(time, 1.2, 4.4));
			city.G.rotation.set(hand.up, hand.side, 0);
			hand.cursor();
			// the roads and the river run on past the edge of the picture
			frame(ctx, { w: W < 480 ? 7.4 : 9.6, h: 5.1, y: 0.02 });
		};
		pose();
		if (time >= END) done = true;
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			if (time < END) {
				time = played = Math.min(END, time + dt);
				if (time >= END) done = true;
				return true;
			}
			if (!reducedMotion && !hand.held) hand.side += 0.03 * dt;
			return reducedMotion ? hand.held : undefined;
		});
		beforeRender(pose);
		replay = () => {
			time = played = 0;
			done = false;
			ctx.invalidate();
		};
		return { dispose: () => (replay = null) };
	}
</script>

<div class="city" bind:clientWidth={W}>
	<div class="view">
		<Scene3D
			{setup}
			height={W < 480 ? 230 : 310}
			camera={{ position: [0, 0, 14], fov: 24 }}
			controls={false}
			animate
			label={t('The round city of Baghdad: two round walls, four gates, and the palace with its green dome in the middle', 'شهرِ گردِ بغداد: دو دیوارِ گرد، چهار دروازه، و در وسط کاخ با گنبدِ سبزش')}
		/>
	</div>
	<div class="cap ui">
		<span>{@render children?.()}</span>
		<Button disabled={!done} onclick={() => replay?.()}>{t('Light the plan', 'نقشه را روشن کنید')}</Button>
	</div>
</div>

<style>
	.city {
		margin: 0.6rem 0 1.5rem;
	}
	.view {
		mask-image: linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent), linear-gradient(transparent, #000 12%, #000 88%, transparent);
		mask-composite: intersect;
	}
	.cap {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.5rem 1rem;
		text-align: center;
		font-size: 0.82rem;
		line-height: 1.5;
		color: var(--ink-dim);
	}
</style>
