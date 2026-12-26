<script lang="ts">
	// Figure: a small category as dots and arrows. Click arrows head-to-tail to
	// compose them; a third arrow checks associativity; identity loops check the
	// unit laws.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isolateMath, num, t } from '$lib/i18n';
	import { presets, type SmallCategory, type CatArrow } from './smallcats';
	import { arrow, beside, loop, quad, animate, type Pt } from './diagram';

	type PresetId = keyof typeof presets;
	let presetId = $state<PresetId>('path');
	let cat = $derived<SmallCategory>(presets[presetId]());
	let path = $state<string[]>([]);
	let revealed = $state<Set<string>>(new Set());
	/** the two objects that do not match, after a click that cannot be composed */
	let clash = $state<{ ends: string; starts: string } | null>(null);
	let draw = $state(1); // 0 → 1 while the composite arrow draws itself
	let turned = $state(0); // how far the triangle of the third tab has turned (degrees, anticlockwise)
	let cancel: (() => void) | null = null;
	let cancelTurn: (() => void) | null = null;
	// On a narrow plate the drawing is cropped and scaled down; the labels are scaled up (ls ≥ 1)
	// so that they stay readable (ls ≈ 1.7 for the widest drawing on a phone).
	let width = $state(660);
	const narrow = $derived(width > 0 && width < 520);

	const objById = $derived(new Map(cat.objects.map((o) => [o.id, o])));
	const rank = { comp: 0, id: 1, gen: 2 } as const;
	const drawOrder = $derived([...cat.arrows].sort((a, b) => rank[a.kind] - rank[b.kind]));
	const arrById = $derived(new Map(cat.arrows.map((a) => [a.id, a])));

	function geom(a: CatArrow): { d: string; label: Pt; badge: Pt } {
		const from = objById.get(a.src)!;
		const to = objById.get(a.tgt)!;
		if (a.src === a.tgt) {
			const ang = a.bend ?? -Math.PI / 2;
			const g = loop([from.x, from.y], ang, a.loopR ?? 16, 0.55, presetId === 'rotations' ? 26 : 19);
			const push = (ls - 1) * 12; // a larger label sits a little further out
			return { ...g, label: [g.label[0] + push * Math.cos(ang), g.label[1] + push * Math.sin(ang)] };
		}
		const bend = a.bend ?? 0;
		const off = 15 * Math.min(ls, 1.45);
		const wide = presetId === 'divisors' ? 1.35 : 1; // "4 | 12" is wider than "f"
		const g = arrow([from.x, from.y], [to.x, to.y], bend, 24, 26, off);
		const side = a.side ?? (bend >= 0 ? 1 : -1);
		return { d: g.d, label: beside(g, a.at ?? 0.5, side * off * wide), badge: quad(g.start, g.ctrl, g.end, (a.at ?? 0.5) < 0.45 ? 0.7 : 0.24) };
	}

	function fold(p: string[]): string | null {
		let acc: string | null = p[0] ?? null;
		for (let i = 1; i < p.length && acc; i++) acc = cat.compose(p[i], acc);
		return acc;
	}
	const result = $derived(path.length >= 2 ? fold(path) : null);

	const degrees = (id: string) => 120 * Number(id.slice(1));
	function turnTo(from: number, to: number) {
		cancelTurn?.();
		cancelTurn = animate(800, (u) => (turned = from + (to - from) * u));
	}

	function pick(id: string) {
		cancel?.();
		const a = arrById.get(id)!;
		const last = path.length ? arrById.get(path[path.length - 1])! : null;
		const fits = !!last && path.length < 3 && last.tgt === a.src;
		clash = last && path.length < 3 && !fits ? { ends: last.tgt, starts: a.src } : null;
		const before = fits ? path : [];
		path = [...before, id];
		if (presetId === 'rotations') {
			const done = before.reduce((s, x) => s + degrees(x), 0);
			turnTo(done, done + degrees(id));
		}
		const r = path.length >= 2 ? fold(path) : null;
		if (r) {
			draw = 0;
			cancel = animate(800, (u) => (draw = u), () => {
				revealed = new Set([...revealed, r]);
			});
		}
	}

	function reset() {
		cancel?.();
		cancelTurn?.();
		path = [];
		clash = null;
		draw = 1;
		turned = 0;
	}
	function changePreset() {
		reset();
		revealed = new Set();
	}

	// ── readout ────────────────────────────────────────────────────────────
	const tx = (id: string) => arrById.get(id)?.tex ?? id;
	const objTex = (id: string) => objById.get(id)?.tex ?? id;
	const objText = (id: string) => (id === '*' ? '★' : presetId === 'divisors' ? num(+id) : id);
	const paren = (s: string) => (/\\circ|\\mid/.test(s) ? `(${s})` : s);

	/** join with “=”, dropping a term that only repeats the previous one */
	function chain(parts: string[], first = ' = '): string {
		const norm = (s: string) => s.replace(/[\s{}]/g, '').replace(/\\left|\\right/g, '');
		const out: string[] = [];
		for (const p of parts) if (!out.length || norm(out[out.length - 1]) !== norm(p)) out.push(p);
		return out[0] + (out.length > 1 ? first + out.slice(1).join(' = ') : '');
	}

	const readout = $derived.by(() => {
		if (path.length === 0) return '';
		const a0 = arrById.get(path[0])!;
		if (path.length === 1) return `${paren(tx(a0.id))}\\colon ${objTex(a0.src)} \\to ${objTex(a0.tgt)}`;
		if (path.length === 2 && result) {
			const [f, g] = path;
			const r = arrById.get(result)!;
			return `${chain([`${paren(tx(g))}\\circ ${paren(tx(f))}`, tx(result)])}\\colon ${objTex(r.src)}\\to ${objTex(r.tgt)}`;
		}
		if (path.length === 3 && result) {
			const [f, g, h] = path.map((x) => paren(tx(x)));
			const hg = paren(tx(cat.compose(path[2], path[1])!));
			const gf = paren(tx(cat.compose(path[1], path[0])!));
			// one line for each way of bracketing
			const short = narrow && presetId === 'divisors'; // no room for the step in between
			const one = chain([`(${h}\\circ ${g})\\circ ${f}`, ...(short ? [] : [`${hg}\\circ ${f}`]), tx(result)], ' &= ');
			const two = chain([`${h}\\circ(${g}\\circ ${f})`, ...(short ? [] : [`${h}\\circ ${gf}`]), tx(result)], ' &= ');
			return `\\begin{aligned}${one}\\\\ ${two}\\end{aligned}`;
		}
		return '';
	});

	/** the turns of the chosen rotations, added up: 120° + 240° = 360°, the same as 0° */
	const turns = $derived.by(() => {
		if (presetId !== 'rotations' || !path.length) return '';
		const each = path.map(degrees);
		const sum = each.reduce((a, b) => a + b, 0);
		const deg = (x: number) => `${x}^\\circ`;
		return (each.length > 1 ? `${each.map(deg).join('+')} = ` : '') + deg(sum) + (sum >= 360 ? `\\,\\equiv\\,${deg(sum % 360)}` : '');
	});

	const prompt = $derived.by(() => {
		if (clash) {
			const [e, s] = [objText(clash.ends), objText(clash.starts)];
			return isolateMath(
				t(
					`These two do not compose: the arrow before ended at ${e}, but this one starts at ${s}. A new path begins here.`,
					`این دو ترکیب نمی‌شوند: پیکان قبلی در ${e} تمام شد، ولی این یکی از ${s} شروع می‌شود. از همین‌جا یک مسیر تازه شروع کردیم.`
				)
			);
		}
		if (path.length === 0) return t('Click an arrow to start a path.', 'روی یک پیکان بزنید تا مسیر شروع شود.');
		const last = arrById.get(path[path.length - 1])!;
		if (path.length === 1) {
			const at = objText(last.tgt);
			return isolateMath(t(`Now click an arrow that starts where this one ends, at ${at}.`, `حالا روی پیکانی بزنید که از آخر این یکی شروع می‌شود، یعنی از ${at}.`));
		}
		if (path.length === 2) {
			const r = arrById.get(result!)!;
			if (path.some((p) => arrById.get(p)!.kind === 'id')) return t('Composing with an identity changes nothing. This is the unit law.', 'ترکیب با پیکان همانی چیزی را عوض نمی‌کند. این همان قانون همانی است.');
			if (presetId === 'divisors') {
				const [a, b] = path[0].split('|').map((x) => num(+x));
				const c = num(+path[1].split('|')[1]);
				return t(
					`${a} divides ${b} and ${b} divides ${c}, so ${a} divides ${c}. Add a third arrow to test associativity.`,
					`${a} عدد ${b} را عاد می‌کند و ${b} عدد ${c} را، پس ${a} عدد ${c} را عاد می‌کند. پیکان سومی اضافه کنید و شرکت‌پذیری را امتحان کنید.`
				);
			}
			if (r.kind === 'comp') return t('The composite is an arrow of the category in its own right. Add a third arrow to test associativity.', 'این ترکیب خودش هم یکی از پیکان‌های رسته است. پیکان سومی اضافه کنید و شرکت‌پذیری را امتحان کنید.');
			return t('One rotation after another is again a rotation, an arrow that was already there. Add a third to test associativity.', 'دو دوران پشت سر هم باز یک دوران است، پیکانی که از قبل داشتیم. پیکان سومی اضافه کنید و شرکت‌پذیری را امتحان کنید.');
		}
		return t('Both ways of bracketing give the same arrow: composition is associative.', 'پرانتز را هر جا بگذارید همان پیکان به دست می‌آید: ترکیب شرکت‌پذیر است.');
	});

	/** the places of an arrow in the path: "1", or "1, 2" when it was taken twice */
	const places = (id: string) => path.flatMap((p, i) => (p === id ? [i + 1] : []));
	const viewBoxes: Record<PresetId, [number, number, number, number]> = {
		path: [0, 4, 660, 276],
		divisors: [0, 0, 660, 398],
		rotations: [0, 62, 660, 282]
	};
	// on a narrow plate, crop to the drawing (the wide boxes keep the desktop sizes equal)
	const crops: Record<PresetId, [number, number]> = { path: [0, 660], divisors: [0, 612], rotations: [95, 515] };
	const vb = $derived.by(() => {
		const [x, y, w, h] = viewBoxes[presetId];
		return narrow ? ([crops[presetId][0], y, crops[presetId][1], h] as const) : ([x, y, w, h] as const);
	});
	const ls = $derived(Math.min(1.75, Math.max(1, (0.9 * vb[2]) / (width || 660))));
	const lo = $derived(Math.min(ls, 1.3));
	// room for the larger labels
	const viewBox = $derived(`${vb[0]} ${vb[1] - (ls - 1) * 22} ${vb[2]} ${vb[3] + (ls - 1) * 44}`);
	const arrowName = (id: string) => (id === 'r0' ? 'e' : id === 'r1' ? 'r' : id === 'r2' ? 'r²' : id);
</script>

<div class="explorer" bind:clientWidth={width}>
	<Svg {viewBox} maxHeight={470} label={t('A small category drawn as dots and arrows; click arrows to compose them', 'رسته‌ای کوچک که با نقطه و پیکان کشیده شده؛ برای ترکیب پیکان‌ها رویشان بزنید')}>
		<!-- faint backdrop -->
		<defs>
			<radialGradient id="ce-node" cx="40%" cy="35%" r="70%">
				<stop offset="0" stop-color="#2a3762" />
				<stop offset="1" stop-color="#0d1426" />
			</radialGradient>
		</defs>

		<!-- arrows (composites underneath, generators on top so their hit areas win) -->
		{#each drawOrder as a (a.id)}
			{@const g = geom(a)}
			{@const nth = places(a.id)}
			{@const isResult = result === a.id && path.length >= 2}
			{@const hidden = a.kind === 'comp' && !revealed.has(a.id) && !isResult}
			{@const color = isResult ? 'gold' : nth.length ? 'violet' : a.kind === 'id' ? 'dim' : a.kind === 'comp' ? 'blue' : 'ivory'}
			<g class="arr" class:hidden class:sel={nth.length} class:res={isResult}>
				{#if isResult}
					<path d={g.d} class="glow" pathLength="1" stroke-dasharray="1" stroke-dashoffset={1 - draw} />
				{/if}
				<path
					d={g.d}
					class="stroke {color}"
					marker-end={hidden ? undefined : `url(#arrow-${color})`}
					pathLength={isResult ? 1 : undefined}
					stroke-dasharray={isResult ? '1' : a.kind === 'comp' && !revealed.has(a.id) ? '4 6' : undefined}
					stroke-dashoffset={isResult ? 1 - draw : undefined}
				/>
				{#if nth.length && !isResult && draw < 1}
					<path d={g.d} class="comet" pathLength="1" stroke-dasharray="0.12 1" stroke-dashoffset={-(draw * 0.9)} />
				{/if}
				{#if !hidden || isResult}
					<SvgTeX x={g.label[0]} y={g.label[1]} tex={a.tex} size={(a.kind !== 'id' || presetId === 'rotations' ? 15 : narrow ? 13 : 12) * ls} color={isResult ? 'var(--gold-bright)' : nth.length ? 'var(--violet)' : a.kind === 'id' ? 'var(--ink-faint)' : a.kind === 'comp' ? 'var(--blue)' : 'var(--ink)'} w={110 * ls} h={26 * ls} />
				{/if}
				{#if nth.length}
					<g transform="translate({g.badge[0]} {g.badge[1]})">
						{#each nth as i, j (i)}
							{@const x = 15 * lo * (j - (nth.length - 1) / 2)}
							<circle cx={x} r={9 * lo} class="badge" />
							<text {x} text-anchor="middle" dy={4 * lo} class="badge-t" style="font-size:{11 * lo}px">{i}</text>
						{/each}
					</g>
				{/if}
				<!-- generous invisible hit area -->
				<path
					d={g.d}
					class="hit"
					role="button"
					tabindex={hidden ? -1 : 0}
					aria-label={isolateMath(t(`arrow ${arrowName(a.id)} from ${objText(a.src)} to ${objText(a.tgt)}`, `پیکان ${arrowName(a.id)} از ${objText(a.src)} به ${objText(a.tgt)}`))}
					onclick={() => pick(a.id)}
					onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(a.id))}
				/>
			</g>
		{/each}

		<!-- objects -->
		{#each cat.objects as o (o.id)}
			<g class="obj" transform="translate({o.x} {o.y})">
				<circle r="24" class="halo" />
				<circle r="17" fill="url(#ce-node)" class="node" />
				<SvgTeX x={0} y={0} tex={o.tex} size={(presetId === 'divisors' ? 15 : 18) * lo} color="var(--gold-pale)" w={40 * lo} h={30 * lo} />
			</g>
		{/each}

		{#if presetId === 'rotations'}
			<!-- the triangle being turned: anticlockwise, as in the chapter on groups -->
			<g transform="translate(460 196)">
				<circle r="86" class="disc" />
				<polygon points="0,-70 60.6,35 -60.6,35" class="start" />
				<g transform="rotate({-turned})">
					<polygon points="0,-70 60.6,35 -60.6,35" class="tri" />
					<circle cx="0" cy="-70" r="8" class="mark" />
				</g>
				{#if turns}
					<SvgTeX x={0} y={112 + 6 * (ls - 1)} tex={turns} size={14 * ls} color="var(--gold-pale)" w={260} h={26 * ls} />
				{:else}
					<text y={116 + 4 * (ls - 1)} text-anchor="middle" class="t-ui" style="font-size:{12 * ls}px">{t('one corner is marked', 'یک گوشه علامت دارد')}</text>
				{/if}
			</g>
		{/if}
	</Svg>
	<div class="readout ui" aria-live="polite">
		{#if readout}<div class="formula"><TeX tex={readout} /></div>{/if}
		<div class="prompt" class:warn={!!clash}>{prompt}</div>
	</div>
	<Controls align="between">
		<Segmented
			bind:value={presetId}
			onchange={changePreset}
			label={t('Which category', 'کدام رسته')}
			options={[
				{ value: 'path', label: t('A small category', 'یک رستهٔ کوچک') },
				{ value: 'divisors', label: t('Divisors of 12', 'مقسوم‌علیه‌های ۱۲') },
				{ value: 'rotations', label: t('A group', 'یک گروه') }
			]}
		/>
		<Button variant="subtle" onclick={reset}>{t('Clear path', 'پاک کردن مسیر')}</Button>
	</Controls>
</div>

<style>
	.explorer {
		padding-top: 0.6rem;
	}
	.arr .stroke {
		fill: none;
		stroke-width: 2.2;
		stroke-linecap: round;
		transition: stroke 0.25s var(--ease), opacity 0.25s;
	}
	.stroke.ivory {
		stroke: #ebe5d5;
	}
	.stroke.dim {
		stroke: rgba(139, 134, 118, 0.7);
		stroke-width: 1.5;
	}
	.stroke.blue {
		stroke: #74a9ff;
	}
	.stroke.violet {
		stroke: #a493ff;
		stroke-width: 3;
	}
	.stroke.gold {
		stroke: #f2d08f;
		stroke-width: 3.2;
	}
	.arr.hidden .stroke {
		opacity: 0.24;
	}
	.arr.hidden .hit {
		pointer-events: none;
	}
	/* glows are wide translucent strokes, not filters: straight arrows have zero-area bounding boxes */
	.glow {
		fill: none;
		stroke: #f2d08f;
		stroke-width: 11;
		stroke-linecap: round;
		opacity: 0.22;
	}
	.comet {
		fill: none;
		stroke: #fff6dc;
		stroke-width: 5;
		stroke-linecap: round;
		opacity: 0.95;
	}
	.hit {
		fill: none;
		stroke: transparent;
		stroke-width: 26;
		cursor: pointer;
		pointer-events: stroke;
	}
	.arr:hover .stroke {
		stroke-width: 3.4;
	}
	.hit:focus-visible {
		outline: none;
		stroke: rgba(242, 208, 143, 0.18);
	}
	.badge {
		fill: #a493ff;
		stroke: #0b1122;
		stroke-width: 2;
	}
	.badge-t {
		font-family: var(--font-ui);
		font-size: 11px;
		font-weight: 700;
		fill: #0b1122 !important;
	}
	.halo {
		fill: rgba(242, 208, 143, 0.08);
		stroke: rgba(242, 208, 143, 0.3);
		stroke-width: 1;
	}
	.node {
		stroke: #f2d08f;
		stroke-width: 1.6;
		filter: url(#glow);
	}
	.disc {
		fill: rgba(116, 169, 255, 0.06);
		stroke: rgba(116, 169, 255, 0.25);
		stroke-dasharray: 3 5;
	}
	.start {
		fill: none;
		stroke: rgba(235, 229, 213, 0.28);
		stroke-width: 1.4;
		stroke-dasharray: 3 5;
	}
	.tri {
		fill: rgba(164, 147, 255, 0.22);
		stroke: #a493ff;
		stroke-width: 2;
		stroke-linejoin: round;
	}
	.mark {
		fill: #f2d08f;
		filter: url(#glow);
	}
	.readout {
		min-height: 6.6rem;
		padding: 0.4rem 1.2rem 0.9rem;
		text-align: center;
	}
	.formula {
		font-size: 1.05rem;
		color: var(--ink-bright);
		overflow-x: auto;
		padding: 0.2rem 0 0.35rem;
	}
	.prompt {
		font-size: 0.82rem;
		color: var(--ink-dim);
	}
	.prompt.warn {
		color: var(--amber);
	}
</style>
