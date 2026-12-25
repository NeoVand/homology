<script lang="ts">
	// Figure 3.5.3 — a singular 2-simplex. The standard triangle on one side, its
	// image under a continuous map σ on the other. Drag the corners and the middles
	// of the sides; presets show how far "any continuous map" goes: folded, squashed
	// onto a curve, squashed onto one point.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import { isFa, t } from '$lib/i18n';
	import { onDestroy } from 'svelte';
	import { lerp, patchAt, shapeOf, smallTriangles, type Patch, type Pt } from './singular';

	const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);
	const flat = (a: Pt, b: Pt, c: Pt): Patch => [a, b, c, mid(a, b), mid(b, c), mid(a, c)];
	/** everything lands on one arc γ: the corners at the times 0, 1 and 0.74 */
	const onCurve = (() => {
		const g: [Pt, Pt, Pt] = [[70, 170], [190, 20], [330, 190]];
		const at = (s: number, u: number): Pt => [0, 1].map((k) => (1 - s) * (1 - u) * g[0][k] + (s * (1 - u) + u * (1 - s)) * g[1][k] + s * u * g[2][k]) as Pt;
		const l = [0, 1, 0.74];
		return [at(l[0], l[0]), at(l[1], l[1]), at(l[2], l[2]), at(l[0], l[1]), at(l[1], l[2]), at(l[0], l[2])] as Patch;
	})();
	/** (u, v) ↦ (260 − 110u² + 40v, 190 + 35u − 130v): the halves u < 0 and u > 0 land on top of each other */
	const folded: Patch = [[150, 155], [150, 225], [300, 60], [370, 190], [280, 142.5], [280, 107.5]];
	const presets: { name: () => string; patch: Patch }[] = [
		{ name: () => t('Laid flat', 'صاف'), patch: flat([115, 205], [290, 205], [203, 58]) },
		{ name: () => t('Bent', 'خم‌شده'), patch: [[80, 180], [305, 215], [225, 48], [195, 120], [350, 110], [80, 60]] },
		{ name: () => t('Folded', 'تاخورده'), patch: folded },
		{ name: () => t('Squashed onto a curve', 'له‌شده روی یک منحنی'), patch: onCurve },
		{ name: () => t('All on one point', 'همه روی یک نقطه'), patch: flat([200, 140], [200, 140], [200, 140]) }
	];

	let P = $state.raw<Patch>(presets[1].patch);
	let chosen = $state<number | null>(1);

	let raf = 0;
	function glide(k: number) {
		cancelAnimationFrame(raf);
		chosen = k;
		const from = P;
		const to = presets[k].patch;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return void (P = to);
		const t0 = performance.now();
		const step = (now: number) => {
			const x = Math.min(1, (now - t0) / 700);
			const e = x * x * (3 - 2 * x);
			P = from.map((p, i) => lerp(p, to[i], e)) as Patch;
			if (x < 1) raf = requestAnimationFrame(step);
		};
		raf = requestAnimationFrame(step);
	}
	onDestroy(() => typeof window !== 'undefined' && cancelAnimationFrame(raf));

	const N = 9;
	const cells = smallTriangles(N);
	const E: Pt[] = [[30, 172], [190, 172], [110, 33]];
	const inDomain = (c: [number, number, number]): Pt => [0, 1].map((k) => c.reduce((s, x, i) => s + x * E[i][k], 0)) as Pt;
	const poly = (ps: Pt[]) => ps.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
	const tiles = $derived(
		cells.map((c) => {
			const q = c.map((b) => patchAt(P, ...b));
			const s = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]);
			return { home: poly(c.map(inDomain)), image: poly(q), turned: s > 1e-6 };
		})
	);
	const shape = $derived(shapeOf(P));

	// the three sides: which corners, which handle, colour, sign in ∂σ
	const sides = [
		{ a: 0, b: 2, h: 5, c: 'rose', w: 5.4 },
		{ a: 0, b: 1, h: 3, c: 'teal', w: 3.6 },
		{ a: 1, b: 2, h: 4, c: 'gold', w: 2.6 }
	] as const;
	const colour = { rose: 'var(--rose)', teal: 'var(--teal)', gold: 'var(--gold-bright)' };
	const sidePath = (s: (typeof sides)[number]) => `M ${P[s.a]} Q ${P[s.h]} ${P[s.b]}`;
	/** the middle of a side of the image: the point one can take hold of */
	const middle = (s: (typeof sides)[number]): Pt => [0, 1].map((k) => (P[s.a][k] + 2 * P[s.h][k] + P[s.b][k]) / 4) as Pt;
	function chevron(at: Pt, dir: Pt, size = 6.5): string {
		const L = Math.hypot(...dir);
		if (L < 6) return '';
		const [ux, uy] = [dir[0] / L, dir[1] / L];
		return `M ${at[0] - ux * size - uy * size * 0.8} ${at[1] - uy * size + ux * size * 0.8} L ${at[0] + ux * size * 0.6} ${at[1] + uy * size * 0.6} L ${at[0] - ux * size + uy * size * 0.8} ${at[1] - uy * size - ux * size * 0.8}`;
	}
	/** a chevron at one third of the side, clear of the handle in its middle */
	const sideChevron = (s: (typeof sides)[number]) => {
		const u = 0.3;
		const at = [0, 1].map((k) => (1 - u) ** 2 * P[s.a][k] + 2 * u * (1 - u) * P[s.h][k] + u * u * P[s.b][k]) as Pt;
		const dir = [0, 1].map((k) => (1 - u) * (P[s.h][k] - P[s.a][k]) + u * (P[s.b][k] - P[s.h][k])) as Pt;
		return chevron(at, [2 * dir[0], 2 * dir[1]]);
	};

	// ── dragging ──
	let svg = $state<SVGSVGElement>();
	let held: { kind: 'corner' | 'side'; i: number } | null = null;
	/** X is a rounded patch; every control point stays in it, hence so does the whole image */
	const keep = (p: Pt): Pt => {
		const x = (p[0] - 200) / 178;
		const y = (p[1] - 140) / 118;
		const r = (x ** 4 + y ** 4) ** 0.25;
		return r <= 1 ? p : [200 + (178 * x) / r, 140 + (118 * y) / r];
	};
	function put(kind: 'corner' | 'side', i: number, to: Pt) {
		cancelAnimationFrame(raf);
		chosen = null;
		const Q = P.map((p) => [...p]) as Patch;
		if (kind === 'corner') {
			const p = keep(to);
			const d = [p[0] - P[i][0], p[1] - P[i][1]];
			Q[i] = p;
			// the two sides that meet here follow, and keep their bend
			for (const s of sides) if (s.a === i || s.b === i) Q[s.h] = keep([P[s.h][0] + d[0] / 2, P[s.h][1] + d[1] / 2]);
		} else {
			const s = sides[i];
			Q[s.h] = keep([0, 1].map((k) => 2 * to[k] - (P[s.a][k] + P[s.b][k]) / 2) as Pt);
		}
		P = Q;
	}
	function local(e: PointerEvent): Pt {
		const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg!.getScreenCTM()!.inverse());
		return [q.x, q.y];
	}
	function down(e: PointerEvent, kind: 'corner' | 'side', i: number) {
		held = { kind, i };
		(e.currentTarget as Element).setPointerCapture?.(e.pointerId);
		e.preventDefault();
	}
	const move = (e: PointerEvent) => held && put(held.kind, held.i, local(e));
	const up = () => (held = null);
	function key(e: KeyboardEvent, kind: 'corner' | 'side', i: number) {
		const d = ({ ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] } as Record<string, Pt>)[e.key];
		if (!d) return;
		e.preventDefault();
		const p = kind === 'corner' ? P[i] : middle(sides[i]);
		put(kind, i, [p[0] + d[0], p[1] + d[1]]);
	}

	const said = $derived(
		{
			plain: t(
				'No folds here. The boundary is made of the images of the three sides, with their signs.',
				'اینجا چیزی تا نخورده است. مرزش از نگاره‌های سه ضلع ساخته می‌شود، با علامت‌هایشان.'
			),
			folded: t(
				'Folded: the rose part lies upside down, on top of the rest. That is allowed, because σ only has to be continuous.',
				'تا خورده است: قسمتِ صورتی پشت‌ورو روی بقیه افتاده. اشکالی هم ندارد، چون σ فقط باید پیوسته باشد.'
			),
			curve: t(
				'Squashed onto a curve. No area is left, yet it is still a singular triangle, and it still has three sides.',
				'روی یک منحنی له شده است. مساحتی از آن نمانده، ولی هنوز یک مثلثِ تکین است و هنوز سه ضلع دارد.'
			),
			point: t(
				'The constant map: the whole triangle sits on one point. It counts as a singular triangle too.',
				'نگاشتِ ثابت: همهٔ مثلث روی یک نقطه افتاده است. این هم یک مثلثِ تکین حساب می‌شود.'
			)
		}[shape]
	);
	const cornerName = (i: number) => t(`the image of corner e${i}: drag it, or use the arrow keys`, `نگارهٔ گوشهٔ e${i}: آن را بکشید یا از کلیدهای جهت‌دار استفاده کنید`);
	const sideName = t('the middle of a side: drag it, or use the arrow keys', 'وسطِ یک ضلع: آن را بکشید یا از کلیدهای جهت‌دار استفاده کنید');
	/** where to write σ(e_i): away from the middle of the image */
	const tag = (i: number): Pt => {
		if (shape === 'curve') return [P[i][0], P[i][1] + (i === 2 ? -23 : 23)];
		const c = patchAt(P, 1 / 3, 1 / 3, 1 / 3);
		const d: Pt = [P[i][0] - c[0], P[i][1] - c[1]];
		const L = Math.hypot(...d);
		const [ux, uy] = L < 4 ? [[-0.9, 0.5], [0.9, 0.5], [0, -1]][i] : [d[0] / L, d[1] / L];
		return [P[i][0] + ux * 27, P[i][1] + uy * 21];
	};
</script>

<div class="panes" dir="ltr">
	<div class="pane home">
		<Svg viewBox="0 0 220 210" maxHeight={250} label={t('The standard triangle with corners e0, e1, e2', 'مثلث استاندارد با گوشه‌های e0، e1 و e2')}>
			{#each tiles as c, i (i)}
				<polygon points={c.home} class="tile" class:turned={c.turned && shape === 'folded'} />
			{/each}
			{#each sides as s (s.h)}
				{@const p = E[s.a]}
				{@const q = E[s.b]}
				<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={colour[s.c]} class="side" />
				<path d={chevron(lerp(p, q, 0.5), [q[0] - p[0], q[1] - p[1]])} stroke={colour[s.c]} class="chev" />
			{/each}
			{#each E as p, i (i)}
				<circle cx={p[0]} cy={p[1]} r="6" class="vdot" />
				<SvgTeX x={p[0] + [-14, 14, 0][i]} y={p[1] + [18, 18, -18][i]} tex={`e_${i}`} size={17} color="var(--ink)" w={36} h={26} />
			{/each}
			<SvgTeX x={110} y={126} tex={'\\Delta^2'} size={19} color="var(--ink-bright)" w={50} h={30} />
		</Svg>
	</div>
	<div class="arrow" aria-hidden="true">
		<TeX tex={'\\sigma'} />
		<svg class="h" viewBox="0 0 60 20" width="54" height="18"><path d="M2 10 H54 M46 4 L55 10 L46 16" /></svg>
		<svg class="v" viewBox="0 0 20 44" width="18" height="40"><path d="M10 2 V38 M4 30 L10 39 L16 30" /></svg>
	</div>
	<div class="pane space">
		<Svg
			bind:svg
			viewBox="0 0 400 280"
			maxHeight={330}
			label={t('The image of the triangle in a space X; its corners and the middles of its sides can be dragged', 'نگارهٔ مثلث در فضای X؛ گوشه‌ها و وسطِ ضلع‌هایش را می‌شود کشید')}
			onpointermove={move}
			onpointerup={up}
		>
			<path d="M 14 140 C 14 30 60 16 200 14 C 340 16 388 30 388 140 C 388 250 340 266 200 266 C 60 266 14 250 14 140 Z" class="blob" />
			<SvgTeX x={54} y={50} tex="X" size={20} color="var(--ink-dim)" w={40} h={30} />
			{#each tiles as c, i (i)}
				<polygon points={c.image} class="tile" class:turned={c.turned && shape === 'folded'} />
			{/each}
			{#each sides as s (s.h)}
				<path d={sidePath(s)} stroke={colour[s.c]} style="stroke-width:{s.w}" class="side" />
			{/each}
			{#each sides as s (s.h)}
				<path d={sideChevron(s)} stroke={colour[s.c]} class="chev" />
			{/each}
			{#if shape !== 'point'}
				{#each sides as s, i (s.h)}
					{@const m = middle(s)}
					<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
					<g class="grip" role="button" tabindex="0" aria-label={sideName} onpointerdown={(e) => down(e, 'side', i)} onkeydown={(e) => key(e, 'side', i)}>
						<circle cx={m[0]} cy={m[1]} r="15" fill="transparent" />
						<circle cx={m[0]} cy={m[1]} r="5" class="knob" style="stroke:{colour[s.c]}" />
					</g>
				{/each}
			{/if}
			{#each [0, 1, 2] as i (i)}
				{@const g = tag(i)}
				<g class="grip" role="button" tabindex="0" aria-label={cornerName(i)} onpointerdown={(e) => down(e, 'corner', i)} onkeydown={(e) => key(e, 'corner', i)}>
					<circle cx={P[i][0]} cy={P[i][1]} r="17" fill="transparent" />
					<circle cx={P[i][0]} cy={P[i][1]} r="7.5" class="vdot" />
				</g>
				<SvgTeX x={g[0]} y={g[1]} tex={`\\sigma(e_${i})`} size={14} color="var(--ink)" w={54} h={24} />
			{/each}
		</Svg>
	</div>
</div>

<div class="read">
	<p class="formula">
		<TeX tex={'\\partial\\sigma \\;=\\; \\textcolor{#f4d79c}{\\sigma|_{[e_1,e_2]}} \\;-\\; \\textcolor{#f28db6}{\\sigma|_{[e_0,e_2]}} \\;+\\; \\textcolor{#5fd6cf}{\\sigma|_{[e_0,e_1]}}'} />
	</p>
	<p class="said" dir={isFa() ? 'rtl' : 'ltr'} aria-live="polite">{said}</p>
</div>
<Controls>
	{#each presets as p, k (k)}
		<Button active={chosen === k} onclick={() => glide(k)}>{p.name()}</Button>
	{/each}
</Controls>

<style>
	.panes {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0 0.6rem;
		padding: 0.8rem 0.8rem 0;
	}
	.home {
		flex: 0 1 200px;
	}
	.space {
		flex: 1 1 300px;
		max-width: 460px;
		min-width: 0;
	}
	.space :global(svg) {
		touch-action: none;
	}
	.arrow {
		display: flex;
		flex-direction: column;
		align-items: center;
		color: var(--gold-bright);
		font-size: 1.1rem;
	}
	.arrow path {
		fill: none;
		stroke: var(--gold);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.arrow .v {
		display: none;
	}
	@container figure (max-width: 620px) {
		.home {
			flex-basis: 150px;
		}
		.arrow {
			flex-basis: 20%;
		}
		.space {
			flex-basis: 100%;
			max-width: 420px;
		}
	}
	.blob {
		fill: rgba(116, 169, 255, 0.07);
		stroke: rgba(116, 169, 255, 0.4);
		stroke-width: 1.4;
	}
	.tile {
		fill: rgba(164, 147, 255, 0.24);
		stroke: rgba(214, 206, 255, 0.34);
		stroke-width: 0.7;
		stroke-linejoin: round;
	}
	.tile.turned {
		fill: rgba(242, 141, 182, 0.34);
		stroke: rgba(255, 214, 230, 0.42);
	}
	.side {
		fill: none;
		stroke-width: 3;
		stroke-linecap: round;
	}
	.chev {
		fill: none;
		stroke-width: 2.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.vdot {
		fill: url(#vertex-fill);
		stroke: #060912;
		stroke-width: 1.4;
	}
	.grip {
		cursor: grab;
	}
	.grip:active {
		cursor: grabbing;
	}
	.knob {
		fill: #0b1020;
		stroke-width: 2.4;
	}
	.grip:hover .knob,
	.grip:focus-visible .knob,
	.grip:hover .vdot,
	.grip:focus-visible .vdot {
		stroke: #fff;
		stroke-width: 2.6;
	}
	.read {
		text-align: center;
		padding: 0.2rem 1.2rem 0.8rem;
	}
	.formula {
		margin: 0;
		color: var(--ink-bright);
	}
	.said {
		margin: 0.4rem auto 0;
		max-width: 34rem;
		min-height: 3.1em;
		font-size: 0.92rem;
		line-height: 1.55;
		color: var(--ink-dim);
	}
</style>
