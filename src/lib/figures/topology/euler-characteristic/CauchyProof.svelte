<script lang="ts">
	// Figure: Cauchy's proof of Euler's formula, on a cube. Take one face away and look in through the hole from
	// close by: the rest lies flat. Cut it into triangles, take the triangles away from the outside, and
	// V − E + F never changes. Afterwards the reader can take them away in any order, and find out what goes
	// wrong when the network falls apart (removal.ts).
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import { Tween } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import Svg from '$lib/components/svg/Svg.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { num, t } from '$lib/i18n';
	import { isolateSums } from './names';
	import { cubeFaces, cubeEdges, removedFace, triangles, removalOrder } from './cauchy';
	import { cubeView } from './cube';
	import { network, take } from './removal';

	const order = removalOrder();
	const nSteps = 3 + order.length + 1;
	let mode = $state<'proof' | 'free'>('proof');
	let step = $state(0);
	/** the triangles the reader has taken away, in order */
	let taken = $state<number[]>([]);
	let hot = $state<number | null>(null);
	let cw = $state(640);
	const k = $derived(cw < 560 ? 1.6 : 1);
	let reduced = $state(false);
	onMount(() => (reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches));
	const ms = (x: number) => (reduced ? 0 : x);

	const flat = $derived(mode === 'free' || step >= 1);
	const camera = new Tween(0, { duration: 1500, easing: cubicInOut });
	$effect(() => {
		camera.set(flat ? 1 : 0, { duration: ms(1500) });
	});

	const S = 150;
	const pos = $derived(cubeView(camera.current).map(([x, y]) => [300 + x * S, 205 - y * S] as [number, number]));
	const ek = (a: number, b: number) => (a < b ? `${a},${b}` : `${b},${a}`);
	const own = new Set(cubeEdges.map(([a, b]) => ek(a, b)));
	/** the corner at the back that no visible face touches: its edges are drawn faintly until the cube opens */
	const BACK = 5;

	interface View {
		faces: number[][];
		tris: number[];
		edges: [number, number][];
		verts: number[];
		/** the triangle that has just gone, with the edges and corners that went with it */
		ghost: { tri: number; edges: [number, number][]; corners: number[] } | null;
		V: number;
		E: number;
		F: number;
	}
	const cut = (gone: number[]): View => {
		const last = gone[gone.length - 1];
		const tris = triangles.map((_, i) => i).filter((i) => !gone.includes(i));
		const es = new Map<string, [number, number]>();
		for (const i of tris) triangles[i].forEach((a, j) => es.set(ek(a, triangles[i][(j + 1) % 3]), [a, triangles[i][(j + 1) % 3]]));
		const n = network(tris.map((i) => triangles[i]));
		const before = [...tris, last].filter((i) => i !== undefined);
		const loss = last === undefined ? null : take(before.map((i) => triangles[i]), before.length - 1);
		return { faces: [], tris, edges: [...es.values()], verts: [...new Set(tris.flatMap((i) => triangles[i]))], ghost: loss ? { tri: last, ...loss } : null, V: n.V, E: n.E, F: n.F };
	};
	const view = $derived.by((): View => {
		if (mode === 'free') return cut(taken);
		if (step <= 1)
			return { faces: step === 0 ? [...cubeFaces, removedFace] : cubeFaces, tris: [], edges: cubeEdges, verts: [0, 1, 2, 3, 4, 5, 6, 7], ghost: null, V: 8, E: 12, F: step === 0 ? 6 : 5 };
		const gone = order.slice(0, step - 2).map((r) => r.tri);
		const v = cut(gone);
		return step === nSteps - 1 ? { ...v, ghost: null } : v;
	});
	const chi = $derived(view.V - view.E + view.F);

	// the reader's own order
	const now = $derived(network(view.tris.map((i) => triangles[i])));
	const loose = $derived(mode === 'free' && view.tris.length > 1 ? view.tris.filter((_, j) => take(view.tris.map((i) => triangles[i]), j)) : []);
	function remove(i: number) {
		if (!loose.includes(i)) return;
		taken = [...taken, i];
		hot = null;
	}
	function choose(m: 'proof' | 'free') {
		taken = [];
		hot = null;
		if (m === 'proof') step = 2;
	}

	const say = (en: string, fa: string) => t(en, isolateSums(fa)).replaceAll('V − E + F', 'V\u00a0−\u00a0E\u00a0+\u00a0F');
	const labels = $derived([
		t('A cube', 'یک مکعب'),
		t('Remove one face; stretch the rest flat', 'یک وجه را بردارید و بقیه را پهن کنید'),
		t('Cut every face into triangles', 'هر وجه را به مثلث تقسیم کنید'),
		...order.map((r, i) =>
			t(
				`Remove triangle ${i + 1} of 9 (${r.kind === 'one' ? 'one outer edge' : 'two outer edges'})`,
				`برداشتن مثلث ${num(i + 1)} از ۹ (${r.kind === 'one' ? 'با یک یال بیرونی' : 'با دو یال بیرونی'})`
			)
		),
		t('One triangle is left', 'یک مثلث مانده است')
	]);
	const message = $derived.by(() => {
		if (mode === 'free') {
			if (now.pieces > 1)
				return say(
					`The network has fallen into ${now.pieces} pieces, and V − E + F = ${chi}: it has begun to count the pieces. This is the trap in the proof. Undo, and keep the network in one piece.`,
					`شبکه ${num(now.pieces)} تکه شده و V − E + F = ${chi} است: حالا دارد تکه‌ها را می‌شمارد. دامِ اثبات همین است. به عقب برگردید و شبکه را یک‌تکه نگه دارید.`
				);
			if (now.pinched)
				return say(
					'Careful! V − E + F is still 1, but two parts now hang together at a single corner. Take away the wrong triangle at that corner, and the network falls apart.',
					'مواظب باشید: V − E + F هنوز ۱ است، ولی حالا دو بخشِ شبکه فقط از یک گوشه به هم آویزان‌اند. اگر در آن گوشه مثلثِ نادرستی را بردارید، شبکه از هم جدا می‌شود.'
				);
			if (view.F === 1)
				return say('One triangle is left, and 3 − 3 + 1 = 1. Your order works too. Try another one!', 'یک مثلث مانده و 3 − 3 + 1 = 1 است. ترتیبِ شما هم جواب داد. یکی دیگر را امتحان کنید!');
			const g = view.ghost;
			if (!g) return say('Tap a triangle that has an edge on the outside, and take the network apart. Can you make V − E + F change?', 'روی مثلثی بزنید که یالی رو به بیرون دارد، و شبکه را کم‌کم بردارید. می‌توانید کاری کنید که V − E + F عوض شود؟');
			return g.corners.length === 0
				? say('You lost one edge and one triangle: no change.', 'یک یال و یک مثلث کم شد: V − E + F عوض نشد.')
				: g.corners.length === 1
					? say('You lost two edges, the corner between them and one triangle: −1 + 2 − 1 = 0, no change.', 'دو یال، گوشهٔ میانشان و یک مثلث کم شد: −1 + 2 − 1 = 0، پس V − E + F عوض نشد.')
					: g.corners.length === 2
						? say('You lost three edges, two corners and one triangle: −2 + 3 − 1 = 0, no change.', 'سه یال، دو گوشه و یک مثلث کم شد: −2 + 3 − 1 = 0، پس V − E + F عوض نشد.')
						: say('That was a whole piece: three corners, three edges and one triangle. V − E + F is back to 1.', 'این یک تکهٔ کامل بود: سه گوشه، سه یال و یک مثلث. V − E + F دوباره ۱ شد.');
		}
		if (step === 0)
			return say(
				'A cube has 8 vertices, 12 edges and 6 faces. We will show that V\u00a0−\u00a0E\u00a0+\u00a0F\u00a0=\u00a02 by taking the front face away and then changing what is left in steps that never change V\u00a0−\u00a0E\u00a0+\u00a0F.',
				'مکعب ۸ رأس، ۱۲ یال و ۶ وجه دارد. برای نشان دادنِ اینکه V − E + F = 2 است، وجه جلویی را برمی‌داریم و باقی‌مانده را گام به گام طوری تغییر می‌دهیم که V − E + F هرگز عوض نشود.'
			);
		if (step === 1)
			return say(
				'Take the front face away and look in through the hole from close by: the other five faces lie spread out flat. Only one face is gone, so now V − E + F = 2 − 1 = 1. The missing face has become the outside.',
				'وجه جلویی را بردارید و از نزدیک به درونِ دریچه نگاه کنید: پنج وجهِ دیگر پهن شده‌اند. تنها یک وجه کم شده، پس حالا V − E + F = 2 − 1 = 1 است. وجهِ برداشته‌شده به بیرونِ شبکه تبدیل شده است.'
			);
		if (step === 2)
			return say(
				'Draw one diagonal across each face. Every diagonal adds one edge and splits one face into two: E goes up by 1 and F goes up by 1, so V − E + F does not change.',
				'در هر وجه یک قطر بکشید. هر قطر یک یال اضافه می‌کند و یک وجه را دو تا می‌کند: E یکی بیشتر می‌شود و F هم یکی، پس V − E + F عوض نمی‌شود.'
			);
		if (step < nSteps - 1)
			return order[step - 3].kind === 'one'
				? say(
						'Remove a triangle with one edge on the outside: we lose that edge and the triangle. E and F both go down by 1 — no change to V − E + F.',
						'مثلثی را بردارید که یک یالش رو به بیرون است: همان یال و خودِ مثلث کم می‌شوند. E و F هر کدام یکی کمتر می‌شوند و V − E + F عوض نمی‌شود.'
					)
				: say(
						'Remove a triangle with two edges on the outside: we lose those two edges, the corner where they meet, and the triangle. V goes down by 1, E by 2 and F by 1, so V − E + F changes by −1 + 2 − 1 = 0.',
						'مثلثی را بردارید که دو یالش رو به بیرون است: آن دو یال، گوشه‌ای که در آن به هم می‌رسند و خودِ مثلث کم می‌شوند. V یکی، E دو تا و F یکی کمتر می‌شود، پس تغییرِ V − E + F برابر است با −1 + 2 − 1 = 0.'
					);
		return say(
			'One triangle is left: 3 − 3 + 1 = 1. Every step kept V − E + F the same, so the flat network had V − E + F = 1 all along, and the cube, with its face put back, has V − E + F = 1 + 1 = 2.',
			'یک مثلث مانده است: 3 − 3 + 1 = 1. هیچ گامی V − E + F را عوض نکرد، پس مقدار آن برای شبکهٔ پهن‌شده از همان اول ۱ بود، و برای مکعب، وقتی وجهش را سر جایش برگردانیم، V − E + F = 1 + 1 = 2 است.'
		);
	});
	const poly = (ids: number[]) => ids.map((v) => pos[v].map((x) => x.toFixed(1)).join(',')).join(' ');
</script>

<div class="wrap" bind:clientWidth={cw}>
	<Svg viewBox="40 0 520 410" maxHeight={430} label={t("Cauchy's proof of Euler's formula carried out on a cube", 'اثبات کوشی برای فرمول اویلر، روی یک مکعب')}>
		{#if flat}
			<g transition:fade={{ duration: ms(900) }}>
				<rect x="72" y="12" width="456" height="386" rx="22" class="outside" />
				<text x={k > 1 ? 300 : 90} y={k > 1 ? 36 : 35} text-anchor={k > 1 ? 'middle' : 'start'} class="outlbl" style="font-size:{12.5 * k}px !important"
					>{t('outside = the missing face', 'بیرون = وجهِ برداشته‌شده')}</text
				>
			</g>
		{/if}
		{#each view.faces as f (f.join(','))}
			<polygon points={poly(f)} class="face" class:front={step === 0 && f === removedFace} transition:fade={{ duration: ms(600) }} />
		{/each}
		{#each view.tris as i (i)}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<polygon
				points={poly(triangles[i])}
				class="tri"
				class:loose={loose.includes(i)}
				class:hot={hot === i}
				role={loose.includes(i) ? 'button' : undefined}
				tabindex={loose.includes(i) ? 0 : undefined}
				aria-label={loose.includes(i) ? t('Take this triangle away', 'برداشتن این مثلث') : undefined}
				onclick={() => remove(i)}
				onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), remove(i))}
				onpointerenter={() => loose.includes(i) && (hot = i)}
				onpointerleave={() => (hot = null)}
				out:fade={{ duration: ms(500) }}
				in:fade={{ duration: ms(400) }}
			/>
		{/each}
		{#if view.ghost}
			<g class="passive">
				<polygon points={poly(triangles[view.ghost.tri])} class="ghost" />
				{#each view.ghost.edges as [a, b] (ek(a, b))}
					<line x1={pos[a][0]} y1={pos[a][1]} x2={pos[b][0]} y2={pos[b][1]} class="ghost-edge" />
				{/each}
				{#each view.ghost.corners as v (v)}
					<circle cx={pos[v][0]} cy={pos[v][1]} r="10" class="ghost-v" />
				{/each}
			</g>
		{/if}
		{#each view.edges as [a, b] (ek(a, b))}
			<line
				x1={pos[a][0]}
				y1={pos[a][1]}
				x2={pos[b][0]}
				y2={pos[b][1]}
				class="edge"
				class:diag={!own.has(ek(a, b))}
				style={a === BACK || b === BACK ? `stroke-opacity:${0.28 + 0.57 * camera.current}` : ''}
				in:fade={{ duration: ms(400) }}
				out:fade={{ duration: ms(400) }}
			/>
		{/each}
		{#each view.verts as v (v)}
			<circle cx={pos[v][0]} cy={pos[v][1]} r={6 * Math.sqrt(k)} class="v" style={v === BACK ? `opacity:${0.45 + 0.55 * camera.current}` : ''} out:fade={{ duration: ms(400) }} />
		{/each}
		{#if mode === 'proof' && step === 0}
			<text
				x={(pos[0][0] + pos[2][0]) / 2}
				y={(pos[0][1] + pos[2][1]) / 2 + 5}
				text-anchor="middle"
				class="tag"
				style="font-size:{14 * Math.min(k, 1.25)}px !important"
				out:fade={{ duration: ms(200) }}>{t('take me away', 'مرا بردارید')}</text
			>
		{/if}
	</Svg>
	<div class="readout ui" aria-live="polite">
		<div class="eq">
			<TeX
				tex={`\\textcolor{#f2d08f}{V} - \\textcolor{#5fd6cf}{E} + \\textcolor{#a493ff}{F} = ${view.V} - ${view.E} + ${view.F} = ${chi === 1 || !flat ? chi : `\\textcolor{#f28db6}{${chi}}`}`}
			/>
			{#if flat && chi === 1}<span class="plus"
					>{t('with the missing face,', 'با وجهِ برداشته‌شده،')} <TeX tex="1 + 1 = 2" /></span
				>{/if}
		</div>
		<p class="msg">{message}</p>
	</div>
</div>
<div class="bar ui">
	<Segmented
		bind:value={mode}
		onchange={choose}
		options={[
			{ value: 'proof', label: t('Follow the proof', 'گام‌های اثبات') },
			{ value: 'free', label: t('Remove them yourself', 'خودتان بردارید') }
		]}
		label={t('How to go through the proof', 'شیوهٔ پیش رفتن در اثبات')}
	/>
	{#if mode === 'proof'}
		<StepControls bind:step count={nSteps} {labels} interval={2600} />
	{:else}
		<div class="btns">
			<Button variant="ghost" disabled={!taken.length} onclick={() => (taken = taken.slice(0, -1))}>{t('Undo', 'یک گام به عقب')}</Button>
			<Button variant="subtle" disabled={!taken.length} onclick={() => (taken = [])}>{t('Start again', 'از نو')}</Button>
		</div>
	{/if}
</div>

<style>
	.wrap {
		padding: 0.6rem 0.8rem 0;
	}
	.outside {
		fill: rgba(242, 141, 182, 0.055);
		stroke: rgba(242, 141, 182, 0.35);
		stroke-width: 1.2;
		stroke-dasharray: 3 6;
	}
	.outlbl,
	.tag {
		font-family: var(--font-ui);
		fill: var(--rose) !important;
		letter-spacing: 0.04em;
	}
	.tag {
		paint-order: stroke;
		stroke: #1b1526;
		stroke-width: 5px;
		stroke-linejoin: round;
	}
	.face {
		fill: rgba(164, 147, 255, 0.13);
		stroke: none;
	}
	.face.front {
		fill: rgba(242, 141, 182, 0.3);
	}
	.tri {
		fill: #1a1c3b;
		stroke: rgba(164, 147, 255, 0.25);
		stroke-width: 1;
		outline: none;
		transition: fill 0.15s;
	}
	.tri.loose {
		cursor: pointer;
		fill: #242551;
	}
	.tri.hot,
	.tri.loose:focus-visible {
		fill: #56386a;
	}
	.passive,
	.edge,
	.v {
		pointer-events: none;
	}
	.ghost {
		fill: rgba(242, 141, 182, 0.1);
		stroke: var(--rose);
		stroke-opacity: 0.35;
		stroke-width: 1.2;
		stroke-dasharray: 5 5;
	}
	.ghost-edge {
		stroke: var(--rose);
		stroke-width: 2.6;
		stroke-dasharray: 6 5;
	}
	.ghost-v {
		fill: none;
		stroke: var(--rose);
		stroke-width: 2;
		stroke-dasharray: 4 3;
	}
	.edge {
		stroke: #5fd6cf;
		stroke-opacity: 0.85;
		stroke-width: 2.2;
		stroke-linecap: round;
	}
	.edge.diag {
		stroke-opacity: 0.6;
	}
	.v {
		fill: #f2d08f;
		stroke: #060912;
		stroke-width: 1.3;
	}
	.readout {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.3rem;
		padding: 0.3rem 1.2rem 0.8rem;
		text-align: center;
	}
	.eq {
		font-size: 1.12rem;
		color: var(--ink-bright);
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: center;
		gap: 0.2rem 1.1rem;
	}
	.plus {
		font-size: 0.82rem;
		color: var(--rose);
	}
	.msg {
		font-size: 0.84rem;
		color: var(--ink-dim);
		max-width: 40rem;
		margin: 0 !important;
		min-height: 4.6em;
		line-height: 1.55;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.7rem 1.4rem;
		padding: 0.75rem 1.2rem 0.9rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
	}
	.btns {
		display: flex;
		gap: 0.4rem;
	}
</style>
