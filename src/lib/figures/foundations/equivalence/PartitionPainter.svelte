<script lang="ts">
	// The partition painter. Choose an equivalence relation and go through the
	// chapter's recipe in three stages: every element painted in the colour of its
	// class, the elements gathered into piles, and every pile collapsed to a single
	// point of the quotient set X/∼. In the last stage gold arrows show where the
	// projection q sends the elements of one class.
	import { both } from '$lib/theme';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { num, t } from '$lib/i18n';
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import { classColor, rampColor, scatter } from './palette';
	import { hexPile, pileRadius } from './pack';
	import { mod } from './relations';

	type Mode = 'mod' | 'colour' | 'distance';
	type Pt = [number, number];
	type Shape = 'circle' | 'square' | 'triangle' | 'diamond';
	interface El {
		label: string;
		cls: number;
		home: Pt;
		/** its place in the pile of its class */
		pile: Pt;
		shape: Shape;
		/** polar coordinates (distance mode only) */
		r: number;
		phi: number;
	}
	interface Cls {
		tex: string;
		color: string;
		members: number[];
		shape: Shape;
		/** where the pile gathers and the class ends up as a point, and how wide the pile is */
		pos: Pt;
		pileR: number;
		/** the label of the pile, and of the point */
		pileLbl: Pt;
		lbl: Pt;
	}
	interface Model {
		W: number;
		H: number;
		els: El[];
		classes: Cls[];
		heads: { x: number; y: number; tex: string }[];
		/** radius of a class as a point, of an element, and of an element in its pile */
		tokenR: number;
		elR: number;
		pileElR: number;
		/** the clock face */
		clock?: { c: Pt; R: number };
		/** the origin and the scale of the distance picture */
		polar?: { O: Pt; s: number; end: number };
	}

	let mode = $state<Mode>('mod');
	let n = $state(3);
	let stage = $state(0);
	let sel = $state<number | null>(null);
	let width = $state(720);
	const narrow = $derived(width < 560);

	// 0: painted, 1: in piles, 2: one point per class
	const at = new Tween(0, { duration: 950, easing: cubicInOut });

	const colourName = (k: number) => [t('gold', 'طلایی'), t('teal', 'فیروزه‌ای'), t('violet', 'بنفش'), t('rose', 'صورتی')][k];
	const colourHex = [both('#f2d08f'), both('#5fd6cf'), both('#a493ff'), both('#f28db6')];
	const colourShapes: Shape[] = ['circle', 'square', 'triangle', 'diamond'];
	const colourCounts = [5, 4, 4, 3];
	// squared distances from (0, 0) of the points with −2 ≤ x, y ≤ 2
	const r2s = [0, 1, 2, 4, 5, 8];
	const rTeX = ['0', '1', '\\sqrt2', '2', '\\sqrt5', '2\\sqrt2'];

	const membersOf = (els: El[], k: number) => els.flatMap((e, i) => (e.cls === k ? [i] : []));

	/** put the members of every class into a round pile around the place of the class */
	function gather(els: El[], pos: Pt[], d: number, chipR: number): number[] {
		return pos.map((p, k) => {
			const idx = membersOf(els, k);
			const spots = hexPile(idx.length, d);
			idx.forEach((i, j) => (els[i].pile = [p[0] + spots[j][0], p[1] + spots[j][1]]));
			return pileRadius(spots) + chipR + 7;
		});
	}

	function build(mode: Mode, n: number, narrow: boolean): Model {
		const none = { pile: [0, 0] as Pt, r: 0, phi: 0 };
		if (mode === 'mod') {
			const W = narrow ? 360 : 640;
			const H = narrow ? 566 : 376;
			const cols = 8;
			const [gx, gdx, gy, gdy] = narrow ? [40, 40, 82, 50] : [42, 37, 146, 62];
			const els: El[] = Array.from({ length: 24 }, (_, i) => {
				const v = i - 8;
				return { ...none, label: v < 0 ? '−' + -v : String(v), cls: mod(v, n), home: [gx + (i % cols) * gdx, gy + Math.floor(i / cols) * gdy], shape: 'circle' };
			});
			const c: Pt = narrow ? [180, 402] : [492, 208];
			const R = n === 1 ? 0 : 100;
			const dirs = Array.from({ length: n }, (_, k) => -Math.PI / 2 + (2 * Math.PI * k) / n).map((a) => [Math.cos(a), Math.sin(a)] as Pt);
			const pos = dirs.map(([x, y]) => [c[0] + R * x, c[1] + R * y] as Pt);
			const pileR = gather(els, pos, 26.5, 12);
			const classes: Cls[] = pos.map((p, k) => {
				// the name of a pile stands on the inner side, towards the centre of the clock
				const off = n === 1 ? pileR[k] + 15 : R - pileR[k] - 14;
				const pileLbl: Pt = n === 1 ? [c[0], c[1] + off] : [c[0] + off * dirs[k][0], c[1] + off * dirs[k][1]];
				return { tex: `[${k}]`, color: classColor(k), members: membersOf(els, k), shape: 'circle', pos: p, pileR: pileR[k], pileLbl, lbl: p };
			});
			const X = `X=\\Z\\ \\ \\text{(${t('a window of it', 'فقط بخشی از آن')})}`;
			const heads = [
				{ x: narrow ? 180 : 171, y: narrow ? 38 : 30, tex: X },
				{ x: narrow ? 180 : 492, y: narrow ? 224 : 30, tex: `X/{\\sim}\\;=\\;\\Z/${n}` }
			];
			return { W, H, els, classes, heads, tokenR: 20, elR: narrow ? 15 : 14, pileElR: 12, clock: { c, R } };
		}
		if (mode === 'colour') {
			const W = narrow ? 360 : 640;
			const H = narrow ? 566 : 376;
			const pts = scatter(16, narrow ? [40, 78, 320, 222] : [46, 92, 318, 330], narrow ? 42 : 56, 23);
			const els: El[] = [];
			colourCounts.forEach((cnt, k) => {
				for (let j = 0; j < cnt; j++) els.push({ ...none, label: '', cls: k, home: pts[els.length], shape: colourShapes[k] });
			});
			const pos: Pt[] = narrow
				? [
						[98, 326],
						[262, 326],
						[98, 460],
						[262, 460]
					]
				: [
						[430, 124],
						[560, 124],
						[430, 278],
						[560, 278]
					];
			const pileR = gather(els, pos, 31, 13);
			const classes: Cls[] = pos.map((p, k) => ({
				tex: `[\\text{${colourName(k)}}]`,
				color: colourHex[k],
				members: membersOf(els, k),
				shape: colourShapes[k],
				pos: p,
				pileR: pileR[k],
				pileLbl: [p[0], p[1] + pileR[k] + 14],
				lbl: [p[0], p[1] + 46]
			}));
			const heads = [
				{ x: narrow ? 180 : 182, y: narrow ? 38 : 30, tex: `X=\\text{${t('a bag of 16 marbles', 'یک کیسه با ۱۶ تیله')}}` },
				{ x: narrow ? 180 : 495, y: narrow ? 554 : 30, tex: `X/{\\sim}\\;=\\;\\text{${t('the colours', 'رنگ‌ها')}}` }
			];
			return { W, H, els, classes, heads, tokenR: 25, elR: 13, pileElR: 13 };
		}
		// distance from the origin, on the points with whole-number coordinates −2 ≤ x, y ≤ 2
		const W = narrow ? 360 : 640;
		const H = narrow ? 396 : 376;
		const O: Pt = narrow ? [160, 200] : [290, 208];
		const s = narrow ? 45 : 53;
		const els: El[] = [];
		for (let y = 2; y >= -2; y--)
			for (let x = -2; x <= 2; x++) {
				const home: Pt = [O[0] + s * x, O[1] - s * y];
				els.push({
					label: `(${x < 0 ? '−' + -x : x}, ${y < 0 ? '−' + -y : y})`,
					cls: r2s.indexOf(x * x + y * y),
					home,
					pile: home,
					shape: 'circle',
					r: Math.hypot(x, y),
					phi: Math.atan2(y, x)
				});
			}
		const classes: Cls[] = r2s.map((r2, k) => {
			const p: Pt = [O[0] + s * Math.sqrt(r2), O[1]];
			// neighbouring distances are close together: their names stand below and above the ray in turn
			const l: Pt = [p[0] + (k === 0 ? -8 : k === 4 ? 13 : 0), p[1] + (k % 2 === 0 && k > 0 ? -21 : 21)];
			return { tex: rTeX[k], color: rampColor(k / (r2s.length - 1)), members: membersOf(els, k), shape: 'circle', pos: p, pileR: 0, pileLbl: l, lbl: l };
		});
		const heads = [
			{ x: narrow ? 180 : 108, y: narrow ? 34 : 30, tex: t('X=\\text{25 points }(x,y)', 'X=\\text{شبکه‌ای از ۲۵ نقطه}') },
			{ x: narrow ? 180 : 532, y: narrow ? 366 : 30, tex: `X/{\\sim}\\;=\\;\\text{${t('the distances', 'فاصله‌ها')}}` }
		];
		return { W, H, els, classes, heads, tokenR: 8, elR: 8, pileElR: 8, polar: { O, s, end: narrow ? 338 : 600 } };
	}

	const M = $derived(build(mode, n, narrow));
	const g = $derived(Math.min(1, at.current)); // how far the piles have gathered
	const u = $derived(Math.max(0, at.current - 1)); // how far they have collapsed

	/** in the last stage one class is always picked out, with its arrows */
	const someClass = $derived(mode === 'mod' ? Math.min(1, n - 1) : mode === 'colour' ? 0 : 4);
	function go(st: number) {
		stage = st;
		if (st === 2 && sel === null) sel = someClass;
		at.set(st, { duration: prefersReducedMotion.current ? 0 : 950 });
	}
	function restart() {
		sel = stage === 2 ? someClass : null;
	}
	function pick(k: number) {
		sel = sel === k && stage < 2 ? null : k;
	}

	/** the name of a class without TeX, for screen readers */
	const spoken = (tex: string) => tex.replace(/\\text\{([^}]*)\}/g, '$1').replace(/\\sqrt/g, '√');

	const mix = (a: number, b: number, f: number) => a + (b - a) * f;
	/** a gentle arc from a to b */
	function arc(a: Pt, b: Pt, f: number): Pt {
		const dx = b[0] - a[0];
		const dy = b[1] - a[1];
		const lift = 0.5 * f * (1 - f);
		return [a[0] + dx * f - dy * lift, a[1] + dy * f + dx * lift];
	}
	function posAt(e: El): Pt {
		const to = M.classes[e.cls].pos;
		if (M.polar) {
			const phi = e.phi * (1 - u);
			return [M.polar.O[0] + M.polar.s * e.r * Math.cos(phi), M.polar.O[1] - M.polar.s * e.r * Math.sin(phi)];
		}
		if (u > 0) return [mix(e.pile[0], to[0], u), mix(e.pile[1], to[1], u)];
		return arc(e.home, e.pile, g);
	}

	/** the arrow of q, from an element to the point that is its class */
	function arrowPath(e: El): string | null {
		const to = M.classes[e.cls].pos;
		if (M.polar) {
			if (e.r === 0 || Math.abs(e.phi) < 1e-9) return null;
			const { O, s } = M.polar;
			const R = s * e.r;
			const sg = Math.sign(e.phi);
			const start = e.phi - (sg * (M.elR + 1)) / R;
			const stop = (sg * (M.tokenR + 5)) / R;
			const p = (a: number) => `${O[0] + R * Math.cos(a)} ${O[1] - R * Math.sin(a)}`;
			return `M ${p(start)} A ${R} ${R} 0 0 ${sg > 0 ? 1 : 0} ${p(stop)}`;
		}
		const [x, y] = e.home;
		if (M.clock) return busPath(x, y, to, M.clock.c);
		const c: Pt = narrow ? [mix(x, to[0], 0.2), mix(y, to[1], 0.65)] : [mix(x, to[0], 0.62), mix(y, to[1], 0.3)];
		const from = Math.hypot(c[0] - x, c[1] - y) || 1;
		const into = Math.hypot(to[0] - c[0], to[1] - c[1]) || 1;
		const k = M.tokenR + 7;
		return `M ${x + ((c[0] - x) / from) * M.elR} ${y + ((c[1] - y) / from) * M.elR} Q ${c[0]} ${c[1]} ${to[0] - ((to[0] - c[0]) / into) * k} ${to[1] - ((to[1] - c[1]) / into) * k}`;
	}
	/** From a number to its point on the clock: the arrows run between the rows, so that they cross no other number, and merge on the way. */
	function busPath(x: number, y: number, to: Pt, c: Pt): string {
		const end = (via: Pt) => {
			const d = Math.hypot(to[0] - via[0], to[1] - via[1]) || 1;
			const k = M.tokenR + 5;
			return `${via[0]} ${via[1]}, ${to[0] - ((to[0] - via[0]) / d) * k} ${to[1] - ((to[1] - via[1]) / d) * k}`;
		};
		if (narrow) {
			const left = to[0] < c[0] - 5;
			const gx = left ? 6 : 354;
			const sg = left ? -1 : 1;
			const ly = y + 25;
			const start = `M ${x} ${y + M.elR} Q ${x} ${ly} ${x + sg * 10} ${ly} L ${gx - sg * 10} ${ly} Q ${gx} ${ly} ${gx} ${ly + 10} L ${gx} 240`;
			// the lowest point of a crowded clock is reached from below
			if (n > 4 && Math.abs(to[0] - c[0]) < 5 && to[1] > c[1]) return `${start} L ${gx} 480 C ${gx} 556, ${end([to[0] + 72, to[1] + 48])}`;
			return `${start} C ${gx} ${Math.max(290, to[1] - 40)}, ${end([to[0] + sg * 62, to[1] - 8])}`;
		}
		const ly = y - 31;
		const start = `M ${x} ${y - M.elR} Q ${x} ${ly} ${x + 14} ${ly} L 326 ${ly}`;
		if (to[0] < c[0] - 5 || n < 4) {
			const via: Pt = to[0] > c[0] + 5 ? [c[0] - 6, c[1] - 52] : [to[0] - 66, to[1] + (ly - to[1]) * 0.12];
			return `${start} C ${to[0] > c[0] + 5 ? 400 : 356} ${ly}, ${end(via)}`;
		}
		// the points on the far side are reached through the gap between two points on the near side
		const gaps = Array.from({ length: n }, (_, k) => -90 + (360 * (k + 0.5)) / n);
		const a = (gaps.reduce((p, q) => (Math.abs(q - 195) < Math.abs(p - 195) ? q : p)) * Math.PI) / 180;
		const G: Pt = [c[0] + M.clock!.R * Math.cos(a), c[1] + M.clock!.R * Math.sin(a)];
		const slope = (to[1] - G[1]) / Math.max(60, to[0] - G[0]) / 3;
		return `${start} C 356 ${ly}, ${G[0] - 34} ${G[1] - 34 * slope}, ${G[0]} ${G[1]} C ${G[0] + 40} ${G[1] + 40 * slope}, ${end([c[0] + (to[0] - c[0]) * 0.25, c[1] + (to[1] - c[1]) * 0.25])}`;
	}

	function shapePath(shape: Shape, r: number): string {
		if (shape === 'square') {
			const h = r * 0.86;
			return `M ${-h} ${-h} H ${h} V ${h} H ${-h} Z`;
		}
		if (shape === 'triangle') {
			const h = r * 1.12;
			return `M 0 ${-h} L ${h * 0.95} ${h * 0.62} L ${-h * 0.95} ${h * 0.62} Z`;
		}
		if (shape === 'diamond') {
			const h = r * 1.15;
			return `M 0 ${-h} L ${h} 0 L 0 ${h} L ${-h} 0 Z`;
		}
		return `M ${-r} 0 a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0`;
	}

	// ── the two lines under the picture ──
	const m = (tex: string) => `\\(${tex}\\)`;
	const readout = $derived.by((): { rule: string; detail: string } => {
		if (mode === 'mod') {
			const Zn = `\\Z/${n}`;
			if (sel === null) {
				const list = Array.from({ length: n }, (_, k) => `[${k}]`).join(',');
				return {
					rule: t(
						`${m('x\\sim y')} exactly when ${m('x')} and ${m('y')} leave the same remainder on division by ${m(`${n}`)}.`,
						`${m('x\\sim y')} اگر و تنها اگر باقی‌ماندهٔ تقسیمِ ${m('x')} و ${m('y')} بر ${m(`${n}`)} یکی باشد.`
					),
					detail:
						n === 1
							? t('Every remainder is 0: all the integers are in one pile.', 'همهٔ باقی‌مانده‌ها صفر است، پس همهٔ عددهای صحیح یک دسته می‌شوند.')
							: t(`Tap a number to light up its class. There are ${n}: ${m(list)}.`, `روی هر عددی بزنید رده‌اش روشن می‌شود. ${num(n)} رده داریم: ${m(list)}.`)
				};
			}
			const five = [-2, -1, 0, 1, 2].map((j) => sel! + j * n);
			const names = m(`[${sel}]=[${sel + n}]=[${sel - n}]=\\cdots`);
			return {
				rule: stage === 2 ? m(`\\cdots=${five.map((v) => `q(${v})`).join('=')}=\\cdots=[${sel}]`) : m(`[${sel}] = \\{\\dots,\\ ${five.join(',\\ ')},\\ \\dots\\}`),
				detail:
					stage === 2
						? t(`One element of ${m(Zn)}, with infinitely many names: ${names}`, `یک عضوِ ${m(Zn)} که بی‌نهایت اسم دارد: ${names}`)
						: t('One class: all the integers that are equivalent to one another.', 'این یک رده است: همهٔ عددهای صحیحی که با هم هم‌ارزند.')
			};
		}
		if (mode === 'colour') {
			if (sel === null)
				return {
					rule: t(`${m('x\\sim y')} exactly when ${m('x')} and ${m('y')} have the same colour.`, `${m('x\\sim y')} اگر و تنها اگر ${m('x')} و ${m('y')} هم‌رنگ باشند.`),
					detail: t('16 marbles, 4 classes. Tap a marble to light up its class.', '۱۶ تیله داریم و ۴ رده. روی هر تیله‌ای بزنید رده‌اش روشن می‌شود.')
				};
			const c = colourCounts[sel];
			const name = colourName(sel);
			const cls = m(`[\\text{${name}}]`);
			return {
				rule:
					stage === 2
						? t(`${m('q')} sends all ${c} ${name} marbles to the one point ${cls}.`, `${m('q')} هر ${num(c)} تیلهٔ ${name} را به یک نقطه می‌برد: ${cls}.`)
						: t(`${cls} is the set of the ${c} ${name} marbles.`, `${cls} یعنی مجموعهٔ همین ${num(c)} تیلهٔ ${name}.`),
				detail:
					stage === 2
						? t(`Four colours, so ${m('X/{\\sim}')} has four elements.`, `چهار رنگ داریم، پس ${m('X/{\\sim}')} چهار عضو دارد.`)
						: t(`A pile of ${c} marbles, but a single element of ${m('X/{\\sim}')}.`, `${num(c)} تیله در یک دسته، ولی فقط یک عضوِ ${m('X/{\\sim}')}.`)
			};
		}
		if (sel === null)
			return {
				rule: t(
					`${m("(x,y)\\sim(x',y')")} exactly when ${m("x^2+y^2 = x'^2+y'^2")}: the same distance from ${m('0')}.`,
					`${m("(x,y)\\sim(x',y')")} اگر و تنها اگر ${m("x^2+y^2 = x'^2+y'^2")}، یعنی فاصلهٔ هر دو از ${m('0')} یکی باشد.`
				),
				detail: t(
					`25 points, 6 classes, one for each distance ${m('0,1,\\sqrt2,2,\\sqrt5,2\\sqrt2')}.`,
					`۲۵ نقطه داریم و ۶ رده، یکی برای هر فاصله: ${m('0,1,\\sqrt2,2,\\sqrt5,2\\sqrt2')}.`
				)
			};
		const cnt = M.classes[sel]?.members.length ?? 0;
		const D = m(rTeX[sel]);
		return {
			rule:
				cnt === 1
					? t(`Distance ${D}: only the point ${m('(0,0)')} itself.`, `فاصلهٔ ${D}: فقط خودِ نقطهٔ ${m('(0,0)')}.`)
					: t(`Distance ${D}: ${cnt} points, all on the circle ${m(`x^2+y^2=${r2s[sel]}`)}.`, `فاصلهٔ ${D}: ${num(cnt)} نقطه، همه روی دایرهٔ ${m(`x^2+y^2=${r2s[sel]}`)}.`),
			detail:
				stage === 2
					? t(`${m('q')} swings every point along its circle to the ray ${m('[0,\\infty)')}.`, `${m('q')} هر نقطه را روی دایرهٔ خودش می‌چرخاند تا به نیم‌خطِ ${m('[0,\\infty)')} برسد.`)
					: cnt === 1
						? t('A pile with a single member.', 'این دسته فقط یک عضو دارد.')
						: t('The points of a pile lie on one circle.', 'نقطه‌های هر دسته روی یک دایره‌اند.')
		};
	});

	const modeOptions = $derived<{ value: Mode; label: string }[]>([
		{ value: 'mod', label: t('Same remainder', 'باقی‌ماندهٔ برابر') },
		{ value: 'colour', label: t('Same colour', 'هم‌رنگ') },
		{ value: 'distance', label: t('Same distance', 'هم‌فاصله') }
	]);
	const stageOptions = $derived([
		{ value: 0, label: t('Paint', 'رنگ کردن') },
		{ value: 1, label: t('Gather', 'دسته کردن') },
		{ value: 2, label: t('Collapse', 'یک نقطه کردن') }
	]);
	const describe = (e: El) => {
		const c = spoken(M.classes[e.cls].tex);
		return mode === 'colour' ? t(`${colourName(e.cls)} marble`, `تیلهٔ ${colourName(e.cls)}`) : t(`${e.label}, in the class ${c}`, `${e.label}، در ردهٔ ${c}`);
	};
</script>

<div class="pp" bind:clientWidth={width}>
	<Svg
		viewBox="0 0 {M.W} {M.H}"
		maxHeight={narrow ? 660 : 480}
		label={t('Elements painted by equivalence class; they gather into piles, and each pile collapses into a single point', 'هر عضو به رنگِ ردهٔ خودش است؛ عضوها دسته‌دسته دور هم جمع می‌شوند و آخرش هر دسته یک نقطه می‌شود')}
	>
		{#if M.clock && M.clock.R > 0}
			<circle cx={M.clock.c[0]} cy={M.clock.c[1]} r={M.clock.R} class="ring" style="opacity:{0.35 + 0.55 * u}" />
		{/if}
		{#if M.polar}
			{@const O = M.polar.O}
			{@const s = M.polar.s}
			{#each r2s as r2, k (r2)}
				{#if r2 > 0}
					<circle
						cx={O[0]}
						cy={O[1]}
						r={s * Math.sqrt(r2)}
						class="orbit"
						style="stroke:{M.classes[k].color}; stroke-width:{1 + 0.9 * g * (1 - u)}; opacity:{(sel === null || sel === k ? 0.25 + 0.6 * g : 0.12) * (1 - 0.65 * u)}"
					/>
				{/if}
			{/each}
			<!-- the ray [0, ∞), where the quotient lives -->
			<line x1={O[0]} y1={O[1]} x2={M.polar.end - 12} y2={O[1]} class="ray-halo" style="opacity:{0.2 * u}" />
			<line x1={O[0]} y1={O[1]} x2={M.polar.end - 4} y2={O[1]} class="ray" style="opacity:{0.3 + 0.7 * u}" marker-end="url(#arrow-gold)" />
			<g style="opacity:{u}"><SvgTeX x={M.polar.end} y={O[1] + (narrow ? -20 : 22)} tex={'[0,\\infty)'} size={14} color="var(--gold)" w={60} h={24} anchor="end" /></g>
		{/if}
		{#each M.heads as h, i (i)}
			<g style="opacity:{i === 0 ? 1 : 0.35 + 0.65 * u}">
				<SvgTeX x={h.x} y={h.y} tex={h.tex} size={narrow ? 15 : 16} color="var(--ink-dim)" w={240} h={30} />
			</g>
		{/each}
		{#if mode === 'mod'}
			<text x={M.els[0].home[0] - (narrow ? 24 : 27)} y={M.els[0].home[1] + 4} class="dots">…</text>
			<text x={M.els[23].home[0] + (narrow ? 24 : 27)} y={M.els[23].home[1] + 4} class="dots">…</text>
		{/if}

		<!-- where the piles will gather -->
		{#if !M.polar}
			{#each M.classes as c, k (k)}
				<g style="opacity:{(0.45 + 0.4 * g) * (1 - u) * (sel === null || sel === k ? 1 : 0.4)}">
					<circle cx={c.pos[0]} cy={c.pos[1]} r={c.pileR} class="slot" style="stroke:{c.color}; fill:{c.color}; fill-opacity:{0.02 + 0.07 * g}" />
				</g>
			{/each}
		{/if}

		<!-- the elements stay in X as a pale copy, so that one can see where each of them went -->
		{#if g > 0.01}
			<g style="opacity:{g}">
				{#each M.els as e, i (i)}
					{@const hot = sel === e.cls}
					<g
						class="el"
						transform="translate({e.home[0]} {e.home[1]})"
						style="opacity:{M.polar && u < 0.01 ? 0 : hot ? mix(0.4, 0.92, u) : 0.26}"
						role="button"
						tabindex="-1"
						aria-label={describe(e)}
						onclick={() => pick(e.cls)}
						onkeydown={null}
					>
						<path d={shapePath(e.shape, M.elR)} style="fill:{M.classes[e.cls].color}" class="body" />
						{#if mode === 'mod'}<text y="4" class="num">{e.label}</text>{/if}
					</g>
				{/each}
			</g>
		{/if}
		{#if u > 0.01 && sel !== null}
			<g style="opacity:{u * u}">
				{#each M.classes[sel]?.members ?? [] as i (i)}
					{@const d = arrowPath(M.els[i])}
					{#if d}<path {d} class="q-arrow" marker-end="url(#arrow-gold)" />{/if}
				{/each}
			</g>
		{/if}

		<!-- the elements themselves, on their way to their class -->
		{#if u < 0.995}
			{#each M.els as e, i (i)}
				{@const p = posAt(e)}
				{@const dim = sel !== null && sel !== e.cls}
				{@const k = mix(1, M.pileElR / M.elR, g) * (1 - 0.35 * u)}
				<g
					class="el"
					transform="translate({p[0]} {p[1]}) scale({k})"
					style="opacity:{(dim ? 0.22 : 1) * (1 - u * u)}"
					role="button"
					tabindex="-1"
					aria-label={describe(e)}
					onclick={() => pick(e.cls)}
					onkeydown={null}
				>
					<path d={shapePath(e.shape, M.elR + 6)} class="hit" />
					<path d={shapePath(e.shape, M.elR)} style="fill:{M.classes[e.cls].color}" class="body" />
					{#if mode === 'mod'}<text y="4" class="num">{e.label}</text>{/if}
				</g>
			{/each}
		{/if}

		<!-- the classes, as single points of the quotient -->
		{#each M.classes as c, k (k)}
			{@const hot = sel === k}
			{#if u > 0.01}
				<g
					class="token"
					class:hot
					transform="translate({c.pos[0]} {c.pos[1]})"
					style="opacity:{u}"
					role="button"
					tabindex="0"
					aria-label={t(`the class ${spoken(c.tex)}`, `ردهٔ ${spoken(c.tex)}`)}
					onclick={() => pick(k)}
					onkeydown={(ev) => (ev.key === 'Enter' || ev.key === ' ') && (ev.preventDefault(), pick(k))}
				>
					<path d={shapePath(c.shape, M.tokenR + (M.polar ? 4 : 9))} class="halo" style="fill:{c.color}" />
					<path d={shapePath(c.shape, M.tokenR)} class="tok" style="fill:{c.color}" />
				</g>
			{/if}
			{#if mode === 'mod'}
				{#if u > 0.01}
					<g style="opacity:{u}"><SvgTeX x={c.pos[0]} y={c.pos[1]} tex={c.tex} size={15} color="#120d05" w={44} h={24} /></g>
				{/if}
				<g style="opacity:{g * (1 - u) * (sel === null || hot ? 1 : 0.35)}"><SvgTeX x={c.pileLbl[0]} y={c.pileLbl[1]} tex={c.tex} size={15} color={c.color} w={44} h={24} /></g>
			{:else}
				<g style="opacity:{(M.polar ? u : g) * (sel === null || hot ? 1 : M.polar ? 0.8 : 0.45)}">
					<SvgTeX x={c.lbl[0]} y={mix(c.pileLbl[1], c.lbl[1], u)} tex={c.tex} size={M.polar ? 14 : 15} color={c.color} w={110} h={24} />
				</g>
			{/if}
		{/each}
	</Svg>

	<div class="readout" aria-live="polite">
		<div class="line main">{@html renderMathInText(readout.rule)}</div>
		<div class="line sub">{@html renderMathInText(readout.detail)}</div>
	</div>

	<Controls align="between">
		<div class="which">
			<Segmented bind:value={mode} options={modeOptions} label={t('Choose the relation', 'یک رابطه انتخاب کنید')} onchange={restart} />
			{#if mode === 'mod'}
				<Stepper bind:value={n} min={1} max={8} label="n" onchange={restart} />
			{/if}
		</div>
		<Segmented value={stage} options={stageOptions} label={t('Stage', 'مرحله')} onchange={go} />
	</Controls>
</div>

<style>
	.pp {
		position: relative;
	}
	.pp > :global(svg) {
		padding: 0.6rem 0.6rem 0;
	}
	.which {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1.1rem;
	}
	.ring {
		fill: none;
		stroke: rgba(216, 178, 110, 0.35);
		stroke-width: 1.2;
		stroke-dasharray: 2 5;
	}
	.orbit {
		fill: none;
	}
	.ray {
		stroke: var(--gold-bright);
		stroke-width: 2;
	}
	.ray-halo {
		stroke: var(--gold-bright);
		stroke-width: 10;
		stroke-linecap: round;
	}
	.dots {
		fill: var(--ink-faint) !important;
		font-size: 18px !important;
		text-anchor: middle;
	}
	.el {
		cursor: pointer;
	}
	.el:focus {
		outline: none;
	}
	.el .hit {
		fill: transparent;
	}
	.el .body {
		stroke: rgba(6, 9, 18, 0.85);
		stroke-width: 1.4;
	}
	.el:hover .body {
		stroke: #fff;
	}
	.num {
		font-family: var(--font-ui);
		font-size: 11px !important;
		font-weight: 650;
		fill: #120d05 !important;
		text-anchor: middle;
		pointer-events: none;
	}
	.slot {
		stroke-width: 1.2;
		stroke-dasharray: 3 4;
	}
	.q-arrow {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 1.5;
		opacity: 0.85;
	}
	.token {
		cursor: pointer;
	}
	.token .halo {
		opacity: 0.16;
	}
	.token .tok {
		stroke: rgba(9, 14, 27, 0.95);
		stroke-width: 2;
	}
	.token.hot .halo {
		opacity: 0.38;
	}
	.token.hot .tok,
	.token:hover .tok,
	.token:focus-visible .tok {
		stroke: #fff;
		stroke-width: 2.2;
	}
	.token:focus {
		outline: none;
	}
	.readout {
		padding: 0.35rem 1.2rem 0.8rem;
		min-height: 4.4rem;
		text-align: center;
	}
	.line {
		padding: 0.1rem 0;
		line-height: 1.55;
	}
	.main {
		color: var(--ink-bright);
		font-size: 1rem;
	}
	.sub {
		color: var(--ink-dim);
		font-size: 0.9rem;
	}
	/* on phones the numbers grow a little */
	@container figure (max-width: 34rem) {
		.num {
			font-size: 13.5px !important;
			transform: translateY(1px);
		}
		.dots {
			font-size: 14px !important;
		}
	}
</style>
