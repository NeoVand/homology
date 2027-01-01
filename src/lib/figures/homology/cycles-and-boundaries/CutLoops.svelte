<script lang="ts">
	// Cut along a loop. On a sphere a piece always comes off; on a torus there are two loops along which one can cut,
	// even along both at once, and it stays in one piece. What is left then is a flat sheet, and there every loop cuts a
	// piece off again: so there is no third. From the eighth film (scene `loops`).
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { ease, Follow } from '$lib/three/motion';
	import { isFa, num, t } from '$lib/i18n';
	import { fitOnNarrow } from './three-extras';
	import { pieces, Pose, sizeAt, type Kind, type Surface } from './cutLoops';
	import { CutSphere, CutTorus } from './cutLoops3d';

	/** what the figure shows first */
	let { start = 'sphere', loop = 'tube' }: { start?: Surface; loop?: Kind } = $props();

	// svelte-ignore state_referenced_locally
	let surface = $state<Surface>(start);
	// svelte-ignore state_referenced_locally
	let kind = $state<Kind>(loop);
	/** where the loop on the sphere is, from one pole (0) to the other (1) */
	let at = $state(0.3);
	let wiggly = $state(false);
	let cut = $state(false);
	let third = $state(false);

	const count = $derived(pieces({ surface, kind: cut ? kind : 'small', third, at: sizeAt(at), wiggle: wiggly ? 1 : 0 }));
	const shown = $derived(cut ? count : 1);
	const bounds = $derived(cut && count === 2);

	// another loop: first it is a question again
	function ask() {
		cut = third = false;
	}

	interface Want {
		surface: Surface;
		kind: Kind;
		at: number;
		wiggle: number;
		cut: boolean;
		third: boolean;
	}
	let api = $state.raw<{ set(w: Want): void } | null>(null);

	function setup(ctx: SceneContext) {
		const { scene, camera, invalidate, onFrame, reducedMotion } = ctx;
		const pose = new Pose(camera.position, [3.12, 1.95]);
		fitOnNarrow(ctx, 1.5);
		const sphere = new CutSphere();
		const torus = new CutTorus(pose);
		scene.add(sphere.group, torus.group);

		let want: Want = { surface, kind, at, wiggle: wiggly ? 1 : 0, cut, third };
		let now = want;
		/** the clocks, each from 0 to 1: the surface, the loop on it, the cut, the third loop and its cut */
		const c = { there: 1, drawn: 1, open: cut ? 1 : 0, drawn3: third ? 1 : 0, open3: third ? 1 : 0 };
		const where = new Follow(at, 9);
		const wave = new Follow(want.wiggle, 6);
		let stale = true;

		/** One step of a clock towards its goal; true while it runs. */
		function go(k: keyof typeof c, to: 0 | 1, seconds: number, dt: number) {
			if (c[k] === to) return false;
			const d = reducedMotion ? 1 : dt / seconds;
			c[k] = to ? Math.min(1, c[k] + d) : Math.max(0, c[k] - d);
			return true;
		}
		/** One thing after the other: what is open closes, the old loop goes, the new one is drawn, then it is cut. */
		function step(dt: number): boolean {
			const long = now.kind === 'both' ? 4.2 : 1.9;
			if (want.surface !== now.surface) {
				if (go('there', 0, 0.35, dt)) return true;
				[now, c.drawn, c.open, c.drawn3, c.open3] = [want, 0, 0, 0, 0];
				return true;
			}
			if (go('there', 1, 0.45, dt)) return true;
			const other = want.surface === 'torus' && want.kind !== now.kind;
			if (other || !want.third) {
				if (go('open3', 0, other ? 0.5 : 1, dt) || go('drawn3', 0, 0.3, dt)) return true;
			}
			if (other || !want.cut) {
				if (go('open', 0, other ? 0.55 * long : long, dt)) return true;
			}
			if (other) {
				if (go('drawn', 0, 0.35, dt)) return true;
			}
			now = want;
			if (go('drawn', 1, now.kind === 'both' && now.surface === 'torus' ? 1.7 : 0.9, dt)) return true;
			if (now.cut && go('open', 1, long, dt)) return true;
			return now.third && (go('drawn3', 1, 0.9, dt) || go('open3', 1, 1.3, dt));
		}
		function paint() {
			const look = { there: ease(c.there), drawn: ease(c.drawn), open: ease(c.open), wiggle: wave.x };
			if (now.kind === 'both') look.open = c.open; // (it has soft starts of its own)
			const onSphere = now.surface === 'sphere';
			sphere.draw({ ...look, open: ease(c.open), there: onSphere ? look.there : 0, at: sizeAt(where.x) });
			torus.draw({ ...look, there: onSphere ? 0 : look.there, kind: now.kind, third: { drawn: ease(c.drawn3), open: ease(c.open3) } });
		}
		onFrame((_, dt) => {
			const d = Math.min(dt, 0.05);
			const a = where.step(want.at, d, reducedMotion);
			const b = wave.step(want.wiggle, d, reducedMotion);
			const moved = step(d) || a || b || stale;
			if (moved) paint();
			stale = false;
			return moved;
		});
		api = {
			set(w) {
				want = w;
				stale = true;
				invalidate();
			}
		};
		paint();
		return { dispose: () => (api = null) };
	}
	$effect(() => {
		const w: Want = { surface, kind, at, wiggle: wiggly ? 1 : 0, cut, third };
		api?.set(w);
	});
</script>

<div class="wrap">
	<Scene3D
		{setup}
		height={430}
		controls={{ autoRotate: false }}
		camera={{ position: [0, 3.3, 6], fov: 38 }}
		label={t(
			'A sphere or a torus of glass with a golden loop on it. Cut along the loop, the sphere falls into a cap and the rest. The torus falls apart along a small loop only; cut around the tube or around the hole it opens and stays in one piece, and cut along both of these loops it becomes a flat sheet.',
			'یک کره یا یک چنبرهٔ شیشه‌ای که حلقه‌ای طلایی رویش کشیده شده است. کره را که از روی حلقه ببُرید، یک کلاهک از آن جدا می‌شود. چنبره فقط با حلقهٔ کوچک دو تکه می‌شود؛ از دورِ لوله یا دورِ سوراخ که ببُرید باز می‌شود ولی یک‌تکه می‌ماند، و از روی هر دو که ببُرید یک ورقِ تخت می‌شود.'
		)}
	/>

	<div class="readout ui" aria-live="polite">
		<p class="count" class:two={bounds} class:one={cut && !bounds}>
			<b class="nums">{num(shown)}</b>
			{t(shown === 1 ? 'piece' : 'pieces', 'تکه')}
		</p>
		<p class="says">
			{#if isFa()}
				{#if !cut}
					{#if surface === 'sphere'}یک حلقه روی کره.
					{:else if kind === 'small'}یک حلقهٔ کوچک روی چنبره.
					{:else if kind === 'tube'}حلقه‌ای که یک بار دورِ لوله می‌گردد.
					{:else if kind === 'long'}حلقه‌ای که یک بار دورِ سوراخ می‌گردد.
					{:else}هر دو حلقه با هم: یکی دورِ لوله، یکی دورِ سوراخ.{/if}
					اگر از روی {surface === 'torus' && kind === 'both' ? 'هر دو' : 'آن'} ببُرید، تکه‌ای جدا می‌شود؟
				{:else if surface === 'sphere'}
					<span class="badge teal">مرز است</span> یک تکه جدا می‌شود و این حلقه لبهٔ کاملِ آن است. جای حلقه را عوض کنید، به آن موج بدهید: روی کره هر حلقه‌ای همین‌طور
					است، پس <TeX tex="b_1(S^2)=0" />.
				{:else if kind === 'small'}
					<span class="badge teal">مرز است</span> یک تکه جدا می‌شود، مثل کره. این حلقه لبهٔ کاملِ همان تکه است.
				{:else if kind === 'tube'}
					<span class="badge rose">مرزِ هیچ چیز نیست</span> هیچ تکه‌ای جدا نمی‌شود؛ چنبره فقط باز می‌شود و یک لولهٔ خمیده به دست می‌آید. پس هیچ ناحیه‌ای نیست که لبه‌اش همین
					حلقه باشد و بس.
				{:else if kind === 'long'}
					<span class="badge rose">مرزِ هیچ چیز نیست</span> این بار هم هیچ تکه‌ای جدا نمی‌شود. چنبره دورتادور باز می‌شود، مثل نانِ گردی که دورش را چاک داده باشید، و یک‌تکه می‌ماند.
				{:else if !third}
					<span class="badge rose">مرزِ هیچ چیز نیستند</span> دو بار بریدیم و هنوز یک‌تکه است. پس مجموعِ این دو حلقه هم لبهٔ هیچ ناحیه‌ای نیست: واقعاً دو تا هستند، نه
					یکی که دو بار دیده باشیم. حالا یک ورقِ تخت داریم.
				{:else}
					<span class="badge teal">مرز است</span> از یک ورقِ تخت، هر حلقه‌ای یک تکه جدا می‌کند. پس حلقهٔ سومی نیست که بشود به آن دو اضافه کرد:
					<TeX tex="b_1(T^2)=2" />.
				{/if}
			{:else if !cut}
				{#if surface === 'sphere'}A loop on the sphere.
				{:else if kind === 'small'}A small loop on the torus.
				{:else if kind === 'tube'}A loop that goes once around the tube.
				{:else if kind === 'long'}A loop that goes once around the hole.
				{:else}Both loops at once, the one around the tube and the one around the hole.{/if}
				Will a piece come off if you cut along {surface === 'torus' && kind === 'both' ? 'them' : 'it'}?
			{:else if surface === 'sphere'}
				<span class="badge teal">boundary</span> A piece comes off, and the loop is its whole rim. Slide the loop, wiggle it: on a sphere every loop ends like this, so
				<TeX tex="b_1(S^2)=0" />.
			{:else if kind === 'small'}
				<span class="badge teal">boundary</span> A piece comes off, as on the sphere. This loop is its whole rim.
			{:else if kind === 'tube'}
				<span class="badge rose">bounds nothing</span> No piece comes off. The torus only opens, into a bent tube. So there is no region of the torus that has this loop as
				its whole rim.
			{:else if kind === 'long'}
				<span class="badge rose">bounds nothing</span> Again no piece comes off. The torus opens all the way round, like a bagel slit with a knife, and stays in one piece.
			{:else if !third}
				<span class="badge rose">bounds nothing</span> Two cuts, and still one piece. So the two loops together are not the rim of any region either: they really are two, not
				one seen twice. What is left of the torus is a flat sheet.
			{:else}
				<span class="badge teal">boundary</span> From a flat sheet every loop cuts a piece off. So no third loop can join the other two:
				<TeX tex="b_1(T^2)=2" />.
			{/if}
		</p>
	</div>

	<Controls>
		<Segmented
			bind:value={surface}
			onchange={ask}
			label={t('Which surface', 'کدام سطح؟')}
			options={[
				{ value: 'sphere', label: t('Sphere', 'کره') },
				{ value: 'torus', label: t('Torus', 'چنبره') }
			]}
		/>
		{#if surface === 'torus'}
			<Segmented
				bind:value={kind}
				onchange={ask}
				label={t('Which loop', 'کدام حلقه؟')}
				options={[
					{ value: 'small', label: t('Small loop', 'حلقهٔ کوچک') },
					{ value: 'tube', label: t('Around the tube', 'دورِ لوله') },
					{ value: 'long', label: t('Around the hole', 'دورِ سوراخ') },
					{ value: 'both', label: t('Both', 'هر دو') }
				]}
			/>
		{/if}
		{#if surface === 'sphere'}
			<Timeline bind:value={at} loop duration={5} from={t('small', 'کوچک')} to={t('far side', 'آن طرف')} label={t('Sliding the loop over the sphere', 'سُر دادنِ حلقه روی کره')} />
		{/if}
		<div class="do">
			<Button variant="gold" onclick={() => (cut ? ask() : (cut = true))}>{cut ? t('Put it back', 'دوباره بچسبانید') : t('Cut', 'ببُرید')}</Button>
			{#if surface === 'torus' && kind === 'both' && cut}
				<Button onclick={() => (third = !third)} active={third}>{t('A third loop?', 'حلقهٔ سوم؟')}</Button>
			{/if}
			<Toggle bind:checked={wiggly} label={t('Wiggle it', 'به حلقه موج بدهید')} />
		</div>
	</Controls>
</div>

<style>
	/* always a row of its own, so that nothing jumps when a button changes its name */
	.do {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1.1rem;
		width: 100%;
	}
	.readout {
		display: flex;
		gap: 1.1rem;
		align-items: flex-start;
		padding: 0.4rem 1.25rem 0.75rem;
		font-size: 0.86rem;
		color: var(--ink-dim);
		min-height: 5.4rem;
	}
	/* on a phone the longest answer needs five lines, and the buttons should stay where they are */
	@container figure (max-width: 30rem) {
		.readout {
			min-height: 8.9rem;
		}
	}
	.readout p {
		margin: 0;
		line-height: 1.6;
	}
	.count {
		flex: none;
		width: 3.6rem;
		text-align: center;
		font-size: 0.76rem;
	}
	.count b {
		display: block;
		font-family: var(--font-display, inherit);
		font-size: 2.3rem;
		font-weight: 500;
		line-height: 1.05;
		color: var(--ink-bright);
	}
	.count.two b {
		color: var(--teal);
	}
	.count.one b {
		color: var(--rose);
	}
	.badge {
		font-size: 0.68rem;
		font-weight: 650;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		padding: 0.15rem 0.5rem;
		border-radius: 999px;
		margin-inline-end: 0.35rem;
		white-space: nowrap;
	}
	.badge.teal {
		color: var(--teal);
		background: color-mix(in srgb, var(--teal) 15%, transparent);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--teal) 50%, transparent);
	}
	.badge.rose {
		color: var(--rose);
		background: color-mix(in srgb, var(--rose) 15%, transparent);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--rose) 50%, transparent);
	}
</style>
