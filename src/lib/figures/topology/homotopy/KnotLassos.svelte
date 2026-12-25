<script lang="ts">
	// The space around a trefoil, through its loops, in 3D. The knot lies on a
	// table with the basepoint high above it. Each arc of the drawing has a
	// lasso: a loop that comes down from the basepoint, goes round that arc once
	// and climbs back. Slide a lasso along its strand, under a crossing: its
	// tail now has to pass beneath the strand on top, so the lassos obey one
	// relation per crossing. Then send each lasso to a flip of the triangle
	// (Chapter 1.3): if every crossing's relation holds there, the flips are a
	// faithful picture of the loops, and flips do not commute.
	import { both } from '$lib/theme';
	import type * as THREE_NS from 'three';
	import Scene3D, { type LabelHandle, type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Mark from '$lib/components/ui/Mark.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { fovFitter } from '$lib/figures/cohomology/cup-product/bands3d';
	import { ResetIcon } from '$lib/icons';
	import { isFa, num, t } from '$lib/i18n';
	import { tex } from '$lib/katex/render';
	import { knotGaps } from '$lib/three/gaps';
	import { arrowHead, disposeTree, glowCore, glowPoint, glowTube, setGlowColor } from '$lib/three/materials';
	import { curveOf } from '$lib/three/surfaces';
	import { outgoing, slid } from './lasso';
	import { arcs, BASE, crossings, HOOP, knot, lassoOf, middle, travelling, type Lasso } from './trefoil';

	const names = ['x', 'y', 'z'];

	// the flips of the triangle, as in Chapter 1.3: f₁ (vertical axis), f₂, f₃
	const flips = [
		{ tex: 'f_1', color: '#5fd6cf', angle: 90 },
		{ tex: 'f_2', color: '#a493ff', angle: 210 },
		{ tex: 'f_3', color: '#f28db6', angle: 330 }
	];
	/** f_a f_b f_a in D₃: f_b itself if a = b, otherwise the third flip */
	const conj = (a: number, b: number) => (a === b ? b : 3 - a - b);

	let mode = $state<'lassos' | 'flips'>('lassos');
	let picked = $state(0);
	/** how far the travelling lasso has been slid under the picked crossing, 0 … 1 */
	let slide = $state(0);
	let assign = $state<number[]>([0, 1, 2]);

	function pick(n: number) {
		picked = n;
		slide = 0;
	}
	const relation = (n: number) => {
		const c = crossings[n];
		return outgoing(names[c.over], names[c.in], names[c.out], c.sign);
	};
	const afterSlide = $derived.by(() => {
		const c = crossings[picked];
		return slid(names[c.over], names[c.in], names[c.out], c.sign);
	});
	const holds = (n: number) => {
		const c = crossings[n];
		return assign[c.out] === conj(assign[c.over], assign[c.in]);
	};
	/** what a crossing asks of the three flips (a flip is its own inverse) */
	const check = (n: number) => {
		const c = crossings[n];
		const [o, a, b] = [c.over, c.in, c.out].map((i) => flips[assign[i]].tex);
		return `${b} ${holds(n) ? '=' : '\\ne'} ${o}\\,${a}\\,${o}`;
	};
	const allHold = $derived(crossings.every((_, n) => holds(n)));
	const distinct = $derived(new Set(assign).size);
	function cycle(i: number) {
		assign = assign.map((f, j) => (j === i ? (f + 1) % 3 : f));
	}

	/** a small triangle with its mirror axis */
	const axisOf = (f: number) => {
		const a = (flips[f].angle * Math.PI) / 180;
		return { x1: 19 * Math.cos(a), y1: -19 * Math.sin(a), x2: -12 * Math.cos(a), y2: 12 * Math.sin(a) };
	};
	const corners = [90, 210, 330].map((a) => [15 * Math.cos((a * Math.PI) / 180), -15 * Math.sin((a * Math.PI) / 180)].map((v) => v.toFixed(1)).join(',')).join(' ');

	let cw = $state(800);
	const narrow = $derived(cw < 560);
	let paint: (() => void) | null = null;
	$effect(() => {
		void [mode, picked, slide, assign];
		paint?.();
	});

	function setup(ctx: SceneContext) {
		const { THREE, scene, camera, canvas, label, invalidate } = ctx;
		const STRING = 0xe9dfc6;
		const gaps = knotGaps(ctx);

		/** a lasso as three things to look at: rope, loop, and an arrowhead on the loop */
		function rope(l: Lasso, colour: 'teal' | 'goldBright') {
			const g = new THREE.Group();
			const loop = curveOf((s, p) => l.loop(s, p));
			g.add(
				glowTube(curveOf((s, p) => l.tail(s, p)), { color: colour, radius: 0.013, segments: 90, haloScale: 3.4, xray: 0.4 }),
				glowTube(loop, { color: colour, radius: 0.022, segments: 72, closed: true, xray: 0.4 }),
				arrowHead(loop, 0.86, { color: colour, size: 0.17, xray: 0.3 })
			);
			return g;
		}

		// the knot, one tube for each arc of the drawing, with an arrowhead showing which way it is run
		const strings = arcs.map(({ from, to }) => {
			const c = curveOf((s, p) => p.copy(knot(from + (to - from) * s)));
			const g = new THREE.Group();
			g.add(glowTube(c, { color: STRING, radius: 0.052, segments: 240, haloScale: 2, xray: 0.16, gaps }), arrowHead(c, 0.3, { color: STRING, size: 0.27, xray: 0.1 }));
			scene.add(g);
			return g;
		});

		// the lassos in place, each with its name outside the loop
		const lassos = arcs.map((_, i) => {
			const g = rope(lassoOf(i), 'teal');
			scene.add(g);
			const m = knot(middle(i));
			const out = Math.hypot(m.x, m.z);
			const k = (out + HOOP + 0.24) / out;
			return { g, name: label([m.x * k, m.y, m.z * k], tex(names[i]), { className: 'teal lasso-name' }) };
		});
		const base = glowPoint(BASE, { color: 'goldBright', size: 0.055, halo: 9 });
		scene.add(base);
		label(BASE.clone().add(new THREE.Vector3(0, 0.24, 0)), t('basepoint', 'نقطهٔ پایه'), { className: 'gold small' });

		// the crossings: a ring that faces the reader, and a mark in the second view
		const spots = crossings.map((c) => {
			const at = new THREE.Vector3(c.at[0], 0, -c.at[1]);
			const ring = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.011, 8, 56), glowCore('goldPale', 0.9, 0.3));
			ring.renderOrder = 10;
			ring.position.copy(at);
			const hit = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), new THREE.MeshBasicMaterial({ visible: false }));
			hit.position.copy(at);
			scene.add(ring, hit);
			const mark: LabelHandle = label(at, '', { className: 'check' });
			return { ring, hit, mark };
		});

		const mover = new THREE.Group();
		scene.add(mover);
		paint = () => {
			const first = mode === 'lassos';
			disposeTree(mover);
			mover.clear();
			if (first) mover.add(rope(travelling(picked, slide), 'goldBright'));
			strings.forEach((g, i) => setGlowColor(g, first ? STRING : flips[assign[i]].color));
			lassos.forEach(({ g, name }, i) => {
				setGlowColor(g, first ? 'teal' : flips[assign[i]].color);
				name.el.style.color = first ? '' : both(flips[assign[i]].color);
			});
			spots.forEach(({ ring, mark }, n) => {
				const m = ring.material as THREE_NS.ShaderMaterial;
				const on = first && n === picked;
				ring.visible = first;
				ring.scale.setScalar(on ? 1.06 : 1);
				setGlowColor(ring, on ? 'goldBright' : 'goldPale');
				if (m.uniforms.uOpacity) m.uniforms.uOpacity.value = on ? 1 : 0.3;
				mark.show(!first);
				mark.set(holds(n) ? '✓' : '✗');
				mark.el.classList.toggle('good', holds(n));
			});
			invalidate();
		};
		paint();

		// tap a crossing to slide the lasso there
		let down: [number, number] | null = null;
		const under = (e: PointerEvent) => {
			const h = mode === 'lassos' ? ctx.pick(e, spots.map((s) => s.hit)) : [];
			return h.length ? spots.findIndex((s) => s.hit === h[0].object) : -1;
		};
		const press = (e: PointerEvent) => (down = [e.clientX, e.clientY]);
		const release = (e: PointerEvent) => {
			if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
			const n = under(e);
			if (n >= 0) pick(n);
		};
		const move = (e: PointerEvent) => {
			if (e.pointerType === 'mouse' && !e.buttons) canvas.style.cursor = under(e) >= 0 ? 'pointer' : '';
		};
		canvas.addEventListener('pointerdown', press);
		canvas.addEventListener('pointerup', release);
		canvas.addEventListener('pointermove', move);

		const fit = fovFitter(camera, 27, 1.02);
		return {
			update() {
				const moved = fit();
				for (const s of spots) s.ring.quaternion.copy(camera.quaternion);
				return moved;
			},
			dispose() {
				gaps.dispose();
				paint = null;
				canvas.removeEventListener('pointerdown', press);
				canvas.removeEventListener('pointerup', release);
				canvas.removeEventListener('pointermove', move);
			}
		};
	}
</script>

<div class="kl" bind:clientWidth={cw}>
	<Scene3D
		{setup}
		height={narrow ? 340 : 430}
		animate
		camera={{ position: [0, 7.5, 6.1], target: [0, 0.42, 0], fov: 27 }}
		controls={{ autoRotate: false, maxPolarAngle: 1.75 }}
		label={t(
			'A trefoil knot in space, seen from above and in front, with a basepoint high over it. From the basepoint three teal lassos x, y and z come down, one round each arc of the knot. A gold lasso can be slid under the strand on top at each of the three crossings. In the second view each lasso is sent to a flip of a triangle, and each crossing shows whether its relation holds.',
			'گرهِ سه‌پَر در فضا، از بالا و روبه‌رو، با نقطهٔ پایه‌ای خیلی بالاتر از گره. از این نقطه سه کمندِ فیروزه‌ای به اسم x و y و z پایین می‌آیند و هر کدام دور یکی از کمان‌های گره می‌پیچد. کمندِ طلایی را می‌شود در هر سه تقاطع از زیرِ رشتهٔ رویی رد کرد. در نمای دوم برای هر کمند یک جور پشت‌ورو کردنِ مثلث گذاشته‌ایم و کنار هر تقاطع معلوم است که رابطه‌اش برقرار است یا نه.'
		)}
	/>

	{#if mode === 'lassos'}
		{@const c = crossings[picked]}
		<div class="slide">
			<Timeline
				bind:value={slide}
				duration={2.6}
				from={t(`round ${names[c.in]}`, `دور ${names[c.in]}`)}
				to={t(`round ${names[c.out]}`, `دور ${names[c.out]}`)}
				label={t('Sliding the lasso under the crossing', 'رد کردنِ کمند از زیر تقاطع')}
			/>
		</div>
	{/if}
	<div class="read ui" aria-live="polite">
		{#if mode === 'lassos'}
			{@const c = crossings[picked]}
			{#if isFa()}
				{#if slide < 0.5}
					<p>
						این کمندِ <TeX tex={names[c.in]} /> است: از نقطهٔ پایه پایین می‌آید، یک بار دور رشته می‌پیچد و برمی‌گردد. حالا از زیر رشتهٔ
						<TeX tex={names[c.over]} /> ردش کنید.
					</p>
				{:else}
					<p>
						همان کمند است، بعد از رد شدن. نخش را دنبال کنید و بخوانید: از زیر <TeX tex={names[c.over]} />، دور <TeX tex={names[c.out]} />، دوباره از زیر
						<TeX tex={names[c.over]} /> و برگشت به خانه. پس
						<span class="nw"><TeX tex={afterSlide} />،</span> یعنی همان رابطهٔ <span class="nw rel"><TeX tex={relation(picked)} />.</span>
					</p>
				{/if}
			{:else if slide < 0.5}
				<p>
					This is the lasso <TeX tex={names[c.in]} />: down from the basepoint, once round the strand, and back. Slide it under the strand
					<span class="nw"><TeX tex={names[c.over]} />.</span>
				</p>
			{:else}
				<p>
					The same lasso after the slide. Read along it: beneath <TeX tex={names[c.over]} />, round <span class="nw"><TeX tex={names[c.out]} />,</span> beneath
					<TeX tex={names[c.over]} /> again and home. So <span class="nw"><TeX tex={afterSlide} />,</span> which is the relation
					<span class="nw rel"><TeX tex={relation(picked)} />.</span>
				</p>
			{/if}
		{:else if !allHold}
			<p class="bad">
				{t('At least one crossing breaks its relation, so these flips cannot stand in for the lassos.', 'دست‌کم در یک تقاطع رابطه برقرار نیست، پس نمی‌شود این حرکت‌ها را به‌جای کمندها گذاشت.')}
			</p>
		{:else if distinct === 1}
			<p>
				{t(
					'Every crossing checks out, but with the same flip everywhere this proves nothing: that works for every knot, and for a plain circle too.',
					'همهٔ تقاطع‌ها درست درآمدند، ولی وقتی هر سه حرکت یکی باشد چیزی ثابت نمی‌شود: این کار با هر گرهی می‌شود، حتی با یک دایرهٔ ساده.'
				)}
			</p>
		{:else if isFa()}
			<p class="good">
				همهٔ تقاطع‌ها درست درآمدند، و در پشت‌ورو کردن ترتیب مهم است: <span class="nw"><TeX tex={`${flips[0].tex}${flips[1].tex} \\ne ${flips[1].tex}${flips[0].tex}`} />.</span> پس
				کمندها هم با هم جابه‌جا نمی‌شوند: <span class="nw"><TeX tex="xy \ne yx" />.</span> ولی دور دایره‌ای که گره نخورده، هر حلقه توانی از یک کمند است و
				همه با هم جابه‌جا می‌شوند. پس گرهِ سه‌پَر واقعاً گره خورده است.
			</p>
		{:else}
			<p class="good">
				Every crossing checks out, and the flips do not commute: <span class="nw"><TeX tex={`${flips[0].tex}${flips[1].tex} \\ne ${flips[1].tex}${flips[0].tex}`} />.</span> So
				the lassos cannot commute either: <span class="nw"><TeX tex="xy \ne yx" />.</span> Around an unknotted circle every loop is a power of one lasso, and they all
				commute. The trefoil is really knotted.
			</p>
		{/if}
	</div>

	<div class="chips ui" role="group" aria-label={mode === 'lassos' ? t('The three crossings', 'سه تقاطع') : t('Where each lasso goes', 'به‌جای هر کمند چه گذاشته‌ایم')} dir="ltr">
		{#if mode === 'lassos'}
			{#each crossings as _, n (n)}
				<button type="button" class="chip" class:on={picked === n} aria-pressed={picked === n} onclick={() => pick(n)}>
					<TeX tex={relation(n)} />
				</button>
			{/each}
		{:else}
			{#each names as name, i (i)}
				{@const f = assign[i]}
				{@const b = axisOf(f)}
				<button
					type="button"
					class="chip flip"
					aria-label={t(`Lasso ${name} goes to the flip f${f + 1}; press to change it`, `به‌جای کمند ${name} پشت‌ورو کردنِ f${num(f + 1)} را گذاشته‌ایم؛ بزنید تا عوض شود`)}
					onclick={() => cycle(i)}
				>
					<TeX tex={`${name}\\mapsto ${flips[f].tex}`} />
					<svg viewBox="-20 -20 40 36" aria-hidden="true">
						<polygon points={corners} class="tri" />
						<line {...b} style="stroke:{both(flips[f].color)}" class="axis" />
					</svg>
				</button>
			{/each}
		{/if}
	</div>
	{#if mode === 'flips'}
		<div class="checks" dir="ltr">
			{#each crossings as _, n (n)}
				<span class:bad={!holds(n)}><TeX tex={check(n)} /> <Mark ok={holds(n)} size={13} label={holds(n) ? t('yes', 'بله') : t('no', 'نه')} /></span>
			{/each}
		</div>
	{/if}

	<div class="ctl ui">
		<Segmented
			bind:value={mode}
			label={t('What to show', 'چه چیزی را نشان بدهیم')}
			options={[
				{ value: 'lassos', label: t('Lassos and relations', 'کمندها و رابطه‌ها') },
				{ value: 'flips', label: t('Send them to the triangle', 'امتحان با مثلث') }
			]}
		/>
		{#if mode === 'flips'}
			<Button icon={ResetIcon} onclick={() => (assign = [0, 1, 2])}>{t('Reset', 'از نو')}</Button>
		{/if}
	</div>
</div>

<style>
	.kl {
		display: grid;
	}
	.kl :global(.lbl3d.lasso-name) {
		font-size: 1.35rem;
	}
	.kl :global(.lbl3d.check) {
		font-family: var(--font-ui);
		font-size: 1.3rem;
		font-weight: 700;
		color: var(--rose);
	}
	.kl :global(.lbl3d.check.good) {
		color: var(--green);
	}
	.slide {
		display: flex;
		margin: 0.7rem 1.2rem 0;
	}
	.rel {
		color: var(--gold-bright);
	}
	.chips,
	.checks {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		justify-content: center;
		padding: 0.5rem 0.9rem 0.4rem;
	}
	.checks {
		gap: 0.3rem 1.5rem;
		font-size: 0.95rem;
		color: var(--ink);
	}
	.checks span {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
	}
	.checks .bad {
		color: var(--rose);
	}
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		min-height: 2.2rem;
		padding: 0.2rem 0.95rem;
		border-radius: 999px;
		border: 1px solid var(--line-faint);
		background-color: transparent;
		font-size: 0.92rem;
		color: var(--ink-dim);
		cursor: pointer;
		transition:
			color 0.15s var(--ease),
			border-color 0.15s var(--ease),
			background-color 0.15s var(--ease);
	}
	.chip:hover {
		color: var(--ink-bright);
		border-color: var(--line);
	}
	.chip.on {
		color: var(--gold-bright);
		border-color: color-mix(in srgb, var(--gold-bright) 60%, transparent);
		background-color: color-mix(in srgb, var(--gold-bright) 10%, transparent);
	}
	.chip.flip {
		color: var(--ink-bright);
	}
	@media (max-width: 560px) {
		.chips {
			gap: 0.35rem;
			padding-inline: 0.4rem;
		}
		.chip {
			padding: 0.2rem 0.6rem;
			gap: 0.35rem;
			font-size: 0.85rem;
		}
		.checks {
			gap: 0.3rem 0.9rem;
			font-size: 0.85rem;
			padding-inline: 0.4rem;
		}
	}
	.chip svg {
		width: 2rem;
		height: 1.8rem;
	}
	.tri {
		fill: rgba(244, 215, 156, 0.08);
		stroke: #e9dfc6;
		stroke-width: 1.4;
	}
	.axis {
		stroke-width: 2.6;
		stroke-linecap: round;
	}
	.read {
		min-height: 4.4rem;
		margin: 0 1.1rem;
		font-size: 0.88rem;
		color: var(--ink-dim);
		text-align: center;
	}
	.read p {
		margin: 0.3rem 0;
	}
	.nw {
		white-space: nowrap;
	}
	.read .good {
		color: #c5f0d4;
	}
	.read .bad {
		color: var(--rose);
	}
	.ctl {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		justify-content: center;
		padding: 0.4rem 0 0.9rem;
	}
</style>
