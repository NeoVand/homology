<script lang="ts">
	// Figure: Cauchy's proof of Euler's formula, on a cube that the reader can turn. Take one face away, pull the
	// hole open and lay the rest flat. Cut it into triangles, take the triangles away from the outside, and
	// V − E + F never changes. Afterwards the reader can take them away in any order, and find out what goes
	// wrong when the network falls apart (removal.ts). The picture is made in cauchy3d.ts.
	import { tick } from 'svelte';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isolateMath, num, t } from '$lib/i18n';
	import { cubeEdges, triangles, removalOrder } from './cauchy';
	import { cauchyScene, type CauchyScene } from './cauchy3d';
	import { network, take } from './removal';

	const order = removalOrder();
	const nSteps = 3 + order.length + 1;
	let mode = $state<'proof' | 'free'>('proof');
	let step = $state(0);
	/** the triangles the reader has taken away, in order */
	let taken = $state<number[]>([]);
	let hot = $state<number | null>(null);
	let cw = $state(640);
	const narrow = $derived(cw < 560);

	const flat = $derived(mode === 'free' || step >= 1);
	const ek = (a: number, b: number) => (a < b ? `${a},${b}` : `${b},${a}`);

	interface View {
		/** 0–4 in the order of cubeFaces, 5 the front one */
		faces: number[];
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
			return { faces: step === 0 ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4], tris: [], edges: cubeEdges, verts: [0, 1, 2, 3, 4, 5, 6, 7], ghost: null, V: 8, E: 12, F: step === 0 ? 6 : 5 };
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
	// the triangles that can go, as buttons for the keyboard
	let keys: HTMLElement | undefined = $state();
	async function removeByKey(i: number) {
		remove(i);
		await tick();
		keys?.querySelector('button')?.focus();
	}
	function choose(m: 'proof' | 'free') {
		taken = [];
		hot = null;
		if (m === 'proof') step = 2;
	}

	const say = (en: string, fa: string) => t(en, isolateMath(fa)).replaceAll('V − E + F', 'V\u00a0−\u00a0E\u00a0+\u00a0F');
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
				'Take the front face away, pull the hole wide open and lay the other five faces flat. Only one face is gone, so now V − E + F = 2 − 1 = 1. The missing face has become the outside.',
				'وجه جلویی را بردارید، دهانهٔ باز را از هر طرف بکشید و پنج وجهِ دیگر را روی صفحه پهن کنید. تنها یک وجه کم شده، پس حالا V − E + F = 2 − 1 = 1 است. وجهِ برداشته‌شده به بیرونِ شبکه تبدیل شده است.'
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

	let picture = $state.raw<CauchyScene | null>(null);
	$effect(() => {
		const s = { flat, faces: view.faces, tris: view.tris, edges: view.edges.map(([a, b]) => ek(a, b)), verts: view.verts, ghost: view.ghost, loose, hot };
		picture?.show(s);
	});
	function setup(ctx: SceneContext) {
		const p = cauchyScene(
			ctx,
			{ front: () => (step = 1), tri: remove, hover: (i) => (hot = i) },
			{ front: t('take me away', 'مرا بردارید'), outside: t('outside = the missing face', 'بیرون = وجهِ برداشته‌شده') }
		);
		picture = p;
		return {
			update: (_: number, dt: number) => p.update(dt),
			dispose() {
				p.dispose();
				picture = null;
			}
		};
	}
	// the front face looks a little to the right
	const [FAR, YAW, PITCH] = [8, 0.62, 0.42];
	const from: [number, number, number] = [-FAR * Math.sin(YAW) * Math.cos(PITCH), FAR * Math.sin(PITCH), FAR * Math.cos(YAW) * Math.cos(PITCH)];
</script>

<div class="wrap" bind:clientWidth={cw}>
	<Scene3D
		{setup}
		height={narrow ? 422 : 410}
		camera={{ position: from, target: [0, 0, 0], fov: 19.3 }}
		label={t("Cauchy's proof of Euler's formula carried out on a cube that can be turned", 'اثبات کوشی برای فرمول اویلر، روی مکعبی که می‌توان آن را چرخاند')}
	/>
	{#if loose.length}
		<div class="sr-only" bind:this={keys}>
			{#each loose as i (i)}
				<button type="button" onfocus={() => (hot = i)} onblur={() => (hot = null)} onclick={() => removeByKey(i)}>{t(`Take triangle ${i + 1} away`, `برداشتن مثلث ${num(i + 1)}`)}</button>
			{/each}
		</div>
	{/if}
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
		position: relative;
		padding: 0.4rem 0 0;
	}
	.wrap :global(.cauchy-word) {
		font-family: var(--font-ui);
		font-size: 0.84rem;
		letter-spacing: 0.04em;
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
