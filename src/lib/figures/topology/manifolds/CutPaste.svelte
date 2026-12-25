<script lang="ts">
	// Cut-and-paste moves on a polygon with glued edges. Each move cuts along a
	// chord (a new letter), turns one piece over, glues it back along an old
	// letter, and redraws the result as a regular polygon. One move turns abab⁻¹,
	// the Klein bottle, into two cross-caps; four moves prove Dyck’s theorem.
	import { both } from '$lib/theme';
	import { onDestroy, untrack } from 'svelte';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import { tex } from '$lib/katex/render';
	import { isolateMath, t } from '$lib/i18n';
	import { apply, crossCaps, dyckStory, kleinStory, words, type Edge, type Glued, type Word } from './cutpaste';

	type P = [number, number];
	type Key = 'klein' | 'dyck';
	const stories = { klein: kleinStory, dyck: dyckStory };
	let key = $state<Key>('klein');
	let step = $state(0);
	/** where the animation is; it runs after `step` */
	let at = $state(0);

	const story = $derived(stories[key]);
	const moves = $derived(story.moves);
	const all = $derived(words(story));

	// ── the running animation ──
	let raf = 0;
	const still = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	$effect(() => {
		const to = step;
		cancelAnimationFrame(raf);
		const from = untrack(() => at);
		if (from === to) return;
		if (still() || Math.abs(to - from) > 1.01) {
			at = to;
			return;
		}
		const ms = Math.min(from, to) % 2 < 1 ? 600 : 2000;
		const t0 = performance.now();
		const tick = (now: number) => {
			const x = Math.min(1, (now - t0) / ms);
			at = x < 1 ? from + (to - from) * x : to;
			if (x < 1) raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
	});
	onDestroy(() => typeof cancelAnimationFrame !== 'undefined' && cancelAnimationFrame(raf));
	function choose(k: Key) {
		cancelAnimationFrame(raf);
		key = k;
		at = 0;
		step = 0;
	}

	// ── geometry (corner radius 1, y up) ──
	const sm = (x: number) => {
		const c = Math.min(1, Math.max(0, x));
		return c * c * (3 - 2 * c);
	};
	const mix = (a: P, b: P, k: number): P => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
	const corner = (n: number, i: number): P => {
		const a = -Math.PI / 2 - Math.PI / n + (i * 2 * Math.PI) / n;
		return [Math.cos(a), Math.sin(a)];
	};
	/** the glued pieces of one move: corners of the moving piece, carried part of the way (k = 0 cut, 1 glued) */
	function carry(g: Glued, F: P[], M: P[], k: number): P[] {
		const a = M[g.iMoving];
		const b = M[(g.iMoving + 1) % M.length];
		const c = F[g.iFixed];
		const d = F[(g.iFixed + 1) % F.length];
		const [o1, e1] = g.flip ? [c, d] : [d, c];
		const th0 = Math.atan2(b[1] - a[1], b[0] - a[0]);
		let dt = Math.atan2(e1[1] - o1[1], e1[0] - o1[0]) - th0;
		while (dt > Math.PI) dt -= 2 * Math.PI;
		while (dt < -Math.PI) dt += 2 * Math.PI;
		const th = th0 + dt * k;
		const s = g.flip ? Math.cos(Math.PI * k) : 1;
		const o = mix(a, o1, k);
		const [cx, sx] = [Math.cos(th), Math.sin(th)];
		return M.map((q) => {
			const u = (q[0] - a[0]) * Math.cos(th0) + (q[1] - a[1]) * Math.sin(th0);
			const v = (-(q[0] - a[0]) * Math.sin(th0) + (q[1] - a[1]) * Math.cos(th0)) * s;
			return [o[0] + u * cx - v * sx, o[1] + u * sx + v * cx] as P;
		});
	}

	/** Where each word’s polygon stands: how far it is turned, so that redrawing moves the corners as little as possible. */
	const turns = $derived.by(() => {
		const out = [0];
		let w = story.start;
		for (const m of story.moves) {
			const g = apply(w, m);
			const n = w.length;
			const rot = out[out.length - 1];
			const F = g.fixed.corners.map((i) => corner(n, i + rot));
			const M = carry(g, F, g.moving.corners.map((i) => corner(n, i + rot)), 1);
			const pts = g.corners.map((c) => (c.from === 'f' ? F[c.i] : M[c.i]));
			const mid: P = [pts.reduce((s, p) => s + p[0], 0) / n, pts.reduce((s, p) => s + p[1], 0) / n];
			let best = 0;
			let cost = Infinity;
			for (let r = 0; r < n; r++) {
				const c = pts.reduce((s, p, i) => {
					const q = corner(n, i + r);
					return s + (p[0] - mid[0] - q[0]) ** 2 + (p[1] - mid[1] - q[1]) ** 2;
				}, 0);
				if (c < cost - 1e-9) [cost, best] = [c, r];
			}
			out.push(best);
			w = g.word;
		}
		return out;
	});

	interface Shape {
		pts: P[];
		/** inner: 1 = the letter stands inside the piece (the two sides of a fresh cut), 0 = outside */
		edges: { edge: Edge; hide: number; inner: number }[];
		tint: number;
		/** < 0 when the piece lies face down */
		face: number;
	}
	const GAP = 0.24;
	const scene = $derived.by(() => {
		const last = 2 * moves.length;
		const x = Math.min(last, Math.max(0, at));
		const k = Math.min(moves.length - 1, Math.floor(x / 2));
		const f = x - 2 * k; // 0..1 cutting, 1..2 gluing and redrawing
		const w = all[k];
		const n = w.length;
		const g = apply(w, moves[k]);
		const rot = turns[k];
		const at0 = (i: number) => corner(n, i + rot);
		if (f <= 0) return { whole: { word: w, pts: w.map((_, i) => at0(i)) }, shapes: [] as Shape[], seam: null, seamOut: 0 };
		if (f >= 2) return { whole: { word: g.word, pts: g.word.map((_, i) => corner(n, i + turns[k + 1])) }, shapes: [] as Shape[], seam: null, seamOut: 1 };
		const open = sm(f);
		const glue = sm((f - 1) / 0.6);
		const round = sm((f - 1.62) / 0.38);
		// the pieces drift apart across the cut
		const p = at0(moves[k].p);
		const q = at0(moves[k].q);
		const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
		const nrm: P = [-(q[1] - p[1]) / L, (q[0] - p[0]) / L]; // to the left of p → q: the side of the second piece
		const side = g.fixed.corners[0] === moves[k].q ? 1 : -1;
		const d = GAP * open;
		const F0 = g.fixed.corners.map((i) => {
			const c = at0(i);
			return [c[0] + side * d * (1 - glue) * nrm[0], c[1] + side * d * (1 - glue) * nrm[1]] as P;
		});
		const M0 = g.moving.corners.map((i) => {
			const c = at0(i);
			return [c[0] - side * d * nrm[0], c[1] - side * d * nrm[1]] as P;
		});
		const M1 = glue > 0 ? carry(g, F0, M0, glue) : M0;
		// redraw as a regular polygon
		const T = g.corners.map((_, i) => corner(n, i + turns[k + 1]));
		const tf = new Map(g.corners.flatMap((c, i) => (c.from === 'f' ? [[c.i, T[i]] as const] : [])));
		const tm = new Map(g.corners.flatMap((c, i) => (c.from === 'm' ? [[c.i, T[i]] as const] : [])));
		const nf = F0.length;
		const nm = M0.length;
		const [ma, mb] = g.flip ? [g.iFixed, (g.iFixed + 1) % nf] : [(g.iFixed + 1) % nf, g.iFixed];
		tm.set(g.iMoving, tf.get(ma)!);
		tm.set((g.iMoving + 1) % nm, tf.get(mb)!);
		const F = F0.map((c, i) => mix(c, tf.get(i)!, round));
		const M = M1.map((c, i) => mix(c, tm.get(i)!, round));
		const hide = sm((glue - 0.8) / 0.2);
		const inner = (e: Edge) => (e.l === moves[k].cut ? 1 - round : 0);
		const shapes: Shape[] = [
			{ pts: F, edges: g.fixed.edges.map((edge, i) => ({ edge, hide: i === g.iFixed ? hide : 0, inner: inner(edge) })), tint: 0, face: 1 },
			{ pts: M, edges: g.moving.edges.map((edge, i) => ({ edge, hide: i === g.iMoving ? hide : 0, inner: inner(edge) })), tint: 1 - round, face: g.flip ? Math.cos(Math.PI * glue) : 1 }
		];
		return { whole: null, shapes, seam: hide > 0 ? ([F[g.iFixed], F[(g.iFixed + 1) % nf]] as [P, P]) : null, seamOut: round };
	});

	// ── drawing ──
	let cw = $state(0);
	const narrow = $derived(cw > 0 && cw < 560);
	const VW = $derived(narrow ? 340 : 600);
	const VH = $derived(narrow ? 310 : 330);
	const fit = $derived.by(() => {
		const pts = scene.whole ? scene.whole.pts : scene.shapes.flatMap((s) => s.pts);
		const xs = pts.map((p) => p[0]);
		const ys = pts.map((p) => p[1]);
		const [x0, x1, y0, y1] = [Math.min(...xs, -0.9), Math.max(...xs, 0.9), Math.min(...ys, -0.9), Math.max(...ys, 0.9)];
		const s = Math.min(122, (VW - 90) / (x1 - x0), (VH - 84) / (y1 - y0));
		return { s, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
	});
	const X = (p: P): P => [VW / 2 + fit.s * (p[0] - fit.cx), VH / 2 - fit.s * (p[1] - fit.cy)];
	const poly = (pts: P[]) => pts.map((p) => X(p).map((v) => v.toFixed(1)).join(',')).join(' ');

	const COLOURS: Record<string, string> = { a: both('#f2d08f'), b: both('#5fd6cf'), c: both('#a493ff'), d: both('#74a9ff'), e: both('#f28db6'), f: both('#84d9a2'), g: both('#f4b55f') };
	interface Drawn {
		id: string;
		a: P;
		b: P;
		tip: string;
		at: P;
		letter: string;
		o: number;
	}
	function drawEdge(id: string, A: P, B: P, edge: Edge, o: number, middle: P, inside = 0): Drawn {
		const a = X(A);
		const b = X(B);
		const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
		const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
		const u: P = [((b[0] - a[0]) / L) * edge.e, ((b[1] - a[1]) / L) * edge.e];
		const v: P = [-u[1], u[0]];
		const c = X(middle);
		const out = v[0] * (m[0] - c[0]) + v[1] * (m[1] - c[1]) >= 0 ? 1 : -1;
		const off = out * 17 * (1 - 2 * inside);
		const pt = (s: number, r: number) => `${(m[0] + s * u[0] + r * v[0]).toFixed(1)} ${(m[1] + s * u[1] + r * v[1]).toFixed(1)}`;
		return { id, a, b, tip: `M${pt(-6, -6)}L${pt(6, 0)}L${pt(-6, 6)}`, at: [m[0] + off * v[0], m[1] + off * v[1]], letter: edge.l, o };
	}
	const mean = (pts: P[]): P => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
	const edges = $derived.by(() => {
		if (scene.whole) {
			const { word, pts } = scene.whole;
			return word.map((e, i) => drawEdge(`w${i}`, pts[i], pts[(i + 1) % pts.length], e, 1, [0, 0]));
		}
		return scene.shapes.flatMap((s, k) => s.edges.map((e, i) => drawEdge(`${k}-${i}`, s.pts[i], s.pts[(i + 1) % s.pts.length], e.edge, 1 - e.hide, mean(s.pts), e.inner)));
	});

	// ── the words, in TeX ──
	const coloured = (e: Edge) => `\\textcolor{${COLOURS[e.l]}}{${e.l}${e.e < 0 ? '^{-1}' : ''}}`;
	/** the last word is read from the start of a pair */
	function reading(w: Word): Word {
		if (crossCaps(w) === null || (w[0].l === w[1].l && w[0].e === w[1].e)) return w;
		return [...w.slice(1), w[0]];
	}
	const history = $derived(all.map((w) => reading(w).map(coloured).join('')));
	const now = $derived(Math.floor(step / 2));

	const gather = (l: string) =>
		t(
			`Turn one piece over and glue it back along ${l}.`,
			`یک تکه را پشت‌ورو کنید و در امتداد ${isolateMath(l)} بچسبانید.`
		);
	const labels = $derived.by(() => {
		const out = [
			key === 'klein'
				? t('The Klein bottle. Its two edges a run the same way round.', `بطری کلاین. دو یالِ ${isolateMath('a')} در آن هم‌سو می‌چرخند.`)
				: t('A torus with a cross-cap: a handle, then the pair cc.', `چنبره‌ای با یک کلاهک ضربدری: یک دسته، و بعد جفتِ ${isolateMath('cc')}.`)
		];
		moves.forEach((m, i) => {
			out.push(t(`Cut from corner to corner, along a new edge ${m.cut}.`, `از گوشه‌ای تا گوشه‌ای دیگر، در امتداد یال تازهٔ ${isolateMath(m.cut)}، ببُرید.`));
			out.push(
				i < moves.length - 1
					? gather(m.glue)
					: key === 'klein'
						? t('Turn one piece over and glue it back along a. Two cross-caps are left.', `یک تکه را پشت‌ورو کنید و در امتداد ${isolateMath('a')} بچسبانید. دو کلاهک ضربدری می‌ماند.`)
						: t('One last turn, glued along d. Three cross-caps are left.', `یک بار دیگر، این بار در امتداد ${isolateMath('d')}. سه کلاهک ضربدری می‌ماند.`)
			);
		});
		return out;
	});
</script>

<div class="wrap" bind:clientWidth={cw}>
	<Svg
		viewBox="0 0 {VW} {VH}"
		maxHeight={360}
		label={t(
			'A polygon with lettered edges is cut along a chord, one piece is turned over and glued back along another edge, and the result is redrawn as a polygon',
			'چندضلعی‌ای با یال‌های حرف‌دار در امتداد یک وتر بریده می‌شود، یک تکه پشت‌ورو می‌شود و از یال دیگری می‌چسبد، و حاصل دوباره به شکل چندضلعی کشیده می‌شود'
		)}
	>
		{#if scene.whole}
			<polygon points={poly(scene.whole.pts)} class="piece" />
		{:else}
			{#each scene.shapes as s, k (k)}
				<polygon points={poly(s.pts)} class="piece" />
				{#if k === 1}<polygon points={poly(s.pts)} class="over {s.face < 0 ? 'down' : 'up'}" style="opacity:{s.tint}" />{/if}
			{/each}
		{/if}
		{#if scene.seam}
			{@const a = X(scene.seam[0])}
			{@const b = X(scene.seam[1])}
			<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} class="seam" style="opacity:{0.7 * (1 - scene.seamOut)}" />
		{/if}
		{#each edges as e (e.id)}
			{#if e.o > 0.02}
				<g style="opacity:{e.o}; --c:{COLOURS[e.letter]}">
					<line x1={e.a[0]} y1={e.a[1]} x2={e.b[0]} y2={e.b[1]} class="edge" />
					<path d={e.tip} class="tip" />
					<SvgTeX x={e.at[0]} y={e.at[1]} tex={e.letter} size={16} color={COLOURS[e.letter]} w={22} h={22} />
				</g>
			{/if}
		{/each}
	</Svg>
	<div class="words" aria-live="polite">
		{#each history as h, i (i)}
			<span class="item" class:off={i > now}>
				{#if i}<span class="to" aria-hidden="true">→</span>{/if}
				<span class="word" class:on={i === now}>{@html tex(h)}</span>
			</span>
		{/each}
		<span class="sum" class:off={now < all.length - 1}>
			{@html tex(key === 'klein' ? 'K \\cong \\RP^2 \\mathbin{\\#} \\RP^2' : 'T^2 \\mathbin{\\#} \\RP^2 \\cong \\RP^2 \\mathbin{\\#} \\RP^2 \\mathbin{\\#} \\RP^2')}
		</span>
	</div>
	<Controls>
		<Segmented
			value={key}
			options={[
				{ value: 'klein', label: t('Klein bottle', 'بطری کلاین') },
				{ value: 'dyck', label: t('Handle beside a cross-cap', 'دسته کنار کلاهک ضربدری') }
			]}
			label={t('Which surface', 'کدام رویه')}
			onchange={choose}
		/>
		{#key key}
			<StepControls bind:step count={labels.length} {labels} interval={2700} />
		{/key}
	</Controls>
</div>

<style>
	.piece {
		fill: rgba(116, 169, 255, 0.13);
	}
	.over.up {
		fill: rgba(164, 147, 255, 0.16);
	}
	/* the piece shows its other side */
	.over.down {
		fill: rgba(244, 181, 95, 0.2);
	}
	.seam {
		stroke: var(--ink-dim);
		stroke-width: 1.4;
		stroke-dasharray: 3 5;
	}
	.edge {
		stroke: var(--c);
		stroke-width: 2.8;
		stroke-linecap: round;
	}
	.tip {
		fill: none;
		stroke: var(--c);
		stroke-width: 2.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.words {
		direction: ltr;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 0.3rem 0.35rem;
		padding: 0.7rem 1rem 0.8rem;
		border-top: 1px solid var(--line-faint);
		font-size: 0.94rem;
	}
	.item {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		transition: opacity 0.3s;
	}
	.word {
		padding: 0.15rem 0.4rem;
		border-radius: 8px;
		border: 1px solid transparent;
	}
	.word.on {
		border-color: var(--line);
		background: rgba(255, 255, 255, 0.04);
	}
	.to {
		color: var(--ink-faint);
	}
	/* what is still to come is only hinted at */
	.off {
		opacity: 0.2;
	}
	.sum {
		flex-basis: 100%;
		text-align: center;
		color: var(--gold-bright);
	}
</style>
