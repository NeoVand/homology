<script lang="ts">
	// Figure: the de Rham map. Integrate a 1-form over each (straight, oriented)
	// edge of a triangulated annulus to get a 1-cochain. The level lines of a closed
	// form are drawn faintly: an edge collects one step for every line it crosses.
	// Click a triangle or a loop to add up the numbers around it: a closed form gives
	// a cocycle (every triangle sums to 0); dθ still gives one full turn around the hole.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { fmt, type Vec2 } from '$lib/figures/cohomology/differential-forms/calc';
	import { isolateMath, t } from '$lib/i18n';
	import {
		TAU,
		annulusEdges,
		annulusPos,
		annulusTris,
		deRhamCochain,
		inAnnulus,
		innerLoop,
		onEdge,
		outerLoop,
		type EdgeForm
	} from './derham';

	const S = 118;
	const X0 = 320;
	const Y0 = 312;
	const px = (p: Vec2): Vec2 => [X0 + p[0] * S, Y0 - p[1] * S];
	const names = ['a_0', 'a_1', 'a_2', 'b_0', 'b_1', 'b_2'];

	let form = $state<EdgeForm>('angle');
	type Pick = { kind: 'tri' | 'inner' | 'outer'; path: number[] };
	let selected = $state<Pick>({ kind: 'inner', path: innerLoop });

	const cochain = $derived(deRhamCochain(form));

	/** a value in whole turns, as a fraction */
	function fracTeX(v: number): string {
		const turns = v / TAU;
		for (const d of [1, 2, 3, 6]) {
			const n = Math.round(turns * d);
			if (Math.abs(turns * d - n) < 1e-9) {
				if (n === 0) return '0';
				const sign = n < 0 ? '-' : '';
				const a = Math.abs(n);
				return d === 1 ? `${sign}${a}` : `${sign}\\tfrac{${a}}{${d}}`;
			}
		}
		return fmt(turns, 3);
	}
	const valueTeX = (v: number) => (form === 'angle' ? fracTeX(v) : fmt(v, 2).replace('−', '-').replace(/^-?0\.00$/, '0'));

	const terms = $derived(selected.path.map((a, k) => onEdge(cochain, a, selected.path[(k + 1) % selected.path.length])));
	const total = $derived(terms.reduce((s, v) => s + v, 0));
	const sumTeX = $derived.by(() => {
		const parts = terms.map((v, k) => {
			const s = valueTeX(v);
			return k === 0 ? s : s.startsWith('-') ? ` - ${s.slice(1)}` : ` + ${s}`;
		});
		// rounded values need not add up in the last place
		return parts.join('') + `${form === 'xdy' ? '\\approx' : '='} ${valueTeX(total)}`;
	});
	const pathTeX = $derived([...selected.path, selected.path[0]].map((v) => names[v]).join('\\to '));

	const edgeOn = (i: number, j: number) =>
		selected.path.some((a, k) => {
			const b = selected.path[(k + 1) % selected.path.length];
			return (a === i && b === j) || (a === j && b === i);
		});

	const points = (ids: number[]) => ids.map((v) => px(annulusPos[v]).join(',')).join(' ');
	const lerp = (i: number, j: number, f: number): Vec2 => {
		const a = px(annulusPos[i]);
		const b = px(annulusPos[j]);
		return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
	};
	function arrowhead(i: number, j: number) {
		const m = lerp(i, j, i < 3 && j < 3 ? 0.86 : 0.77);
		const a = px(annulusPos[i]);
		const b = px(annulusPos[j]);
		const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
		const ux = (b[0] - a[0]) / L;
		const uy = (b[1] - a[1]) / L;
		const s = 7;
		return `M ${m[0] - ux * s - uy * s} ${m[1] - uy * s + ux * s} L ${m[0]} ${m[1]} L ${m[0] - ux * s + uy * s} ${m[1] - uy * s - ux * s}`;
	}

	// The level lines of a closed form, cut to the annulus. dθ: one ray every 1/24 of a
	// turn; d(½r²): one circle every 0.3. The third form is not closed and has none.
	const lines = $derived.by(() => {
		if (form === 'xdy') return '';
		const curves: Vec2[][] = [];
		if (form === 'angle')
			for (let k = 0; k < 24; k++) {
				const a = (TAU * (k + 0.5)) / 24;
				curves.push(Array.from({ length: 121 }, (_, i) => [(i / 50) * Math.cos(a), (i / 50) * Math.sin(a)] as Vec2));
			}
		else
			for (let k = 1; k * 0.3 < 2.9; k++) {
				const r = Math.sqrt(2 * k * 0.3);
				curves.push(Array.from({ length: 361 }, (_, i) => [r * Math.cos((TAU * i) / 360), r * Math.sin((TAU * i) / 360)] as Vec2));
			}
		let d = '';
		for (const c of curves) {
			let pen = false;
			for (const p of c) {
				if (!inAnnulus(p)) {
					pen = false;
					continue;
				}
				const q = px(p);
				d += `${pen ? 'L' : 'M'} ${q[0].toFixed(1)} ${q[1].toFixed(1)} `;
				pen = true;
			}
		}
		return d;
	});

	// which way the chosen triangle is walked: a small turning arrow in its middle
	const turning = $derived.by(() => {
		if (selected.kind !== 'tri') return null;
		const v = selected.path.map((i) => annulusPos[i]);
		const g: Vec2 = [(v[0][0] + v[1][0] + v[2][0]) / 3, (v[0][1] + v[1][1] + v[2][1]) / 3];
		const ccw = (v[1][0] - v[0][0]) * (v[2][1] - v[0][1]) - (v[1][1] - v[0][1]) * (v[2][0] - v[0][0]) > 0;
		const q = px(g);
		const R = 10;
		const at = (deg: number) => `${(q[0] + R * Math.cos((deg * Math.PI) / 180)).toFixed(1)} ${(q[1] - R * Math.sin((deg * Math.PI) / 180)).toFixed(1)}`;
		const end = ccw ? 230 : -50;
		// the arrowhead at the end of the arc
		const e = [q[0] + R * Math.cos((end * Math.PI) / 180), q[1] - R * Math.sin((end * Math.PI) / 180)];
		const dir = ((end + (ccw ? 90 : -90) - (ccw ? -14 : 14)) * Math.PI) / 180;
		const u = [Math.cos(dir), -Math.sin(dir)];
		const h = 5;
		return {
			arc: `M ${at(ccw ? -40 : 220)} A ${R} ${R} 0 1 ${ccw ? 0 : 1} ${at(end)}`,
			head: `M ${e[0] - u[0] * h - u[1] * h} ${e[1] - u[1] * h + u[0] * h} L ${e[0] + u[0] * 1.5} ${e[1] + u[1] * 1.5} L ${e[0] - u[0] * h + u[1] * h} ${e[1] - u[1] * h - u[0] * h}`
		};
	});

	const pickTri = (k: number) => (selected = { kind: 'tri', path: [...annulusTris[k]] });
	const triName = (ids: number[]) => ids.map((v) => names[v].replace('_', '')).join(' ');
</script>

<div class="derham">
	<Svg
		viewBox="34 -16 572 504"
		maxHeight={520}
		label={t(
			'A triangulated annulus around a missing point; each edge is labelled with the integral of a 1-form along it.',
			'تاج دایره‌ای مثلث‌بندی‌شده دورِ یک نقطهٔ برداشته‌شده؛ کنار هر یال انتگرالِ یک ۱-فرم روی همان یال نوشته شده است.'
		)}
	>
		{#each annulusTris as ids, k (k)}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<polygon
				points={points(ids)}
				class="tri"
				class:sel={selected.kind === 'tri' && selected.path.join() === ids.join()}
				role="button"
				tabindex="0"
				aria-label={t(`Triangle ${triName(ids)}`, isolateMath(`مثلث ${triName(ids)}`))}
				onclick={() => pickTri(k)}
				onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pickTri(k))}
			/>
		{/each}
		{#if lines}<path d={lines} class="levels" />{/if}
		{#if turning}
			<path d={turning.arc} class="turn" />
			<path d={turning.head} class="turn" />
		{/if}
		<circle cx={X0} cy={Y0} r="7" class="hole" />
		{#each annulusEdges as [i, j], k (k)}
			{@const a = px(annulusPos[i])}
			{@const b = px(annulusPos[j])}
			{@const on = edgeOn(i, j)}
			{#if on}
				<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} class="edge-halo" />
			{/if}
			<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} class="edge" class:on />
			<path d={arrowhead(i, j)} class="arrowhead" class:on />
		{/each}
		{#each annulusEdges as [i, j], k (k)}
			{@const on = edgeOn(i, j)}
			{@const m = lerp(i, j, 0.47)}
			{@const wide = form === 'angle' ? (cochain[k] < 0 ? 48 : 36) : 60}
			<rect x={m[0] - wide / 2} y={m[1] - 18} width={wide} height="36" rx="18" class="plate" class:on />
			<SvgTeX x={m[0]} y={m[1]} tex={valueTeX(cochain[k])} color={on ? 'var(--gold-bright)' : 'var(--ink)'} size={form === 'angle' ? 17 : 16.5} w={64} h={32} />
		{/each}
		{#each annulusPos as p, v (v)}
			{@const q = px(p)}
			{@const rr = Math.hypot(p[0], p[1])}
			{@const out = v < 3 ? 23 : 26}
			<circle cx={q[0]} cy={q[1]} r="7" class="vtx" />
			<SvgTeX x={q[0] + (p[0] / rr) * out} y={q[1] - (p[1] / rr) * out} tex={names[v]} color="var(--ink-bright)" size={v < 3 ? 17 : 20} w={34} h={24} />
		{/each}
	</Svg>
	<Controls>
		<Segmented
			bind:value={form}
			label={t('The 1-form', '۱-فرم')}
			options={[
				{ value: 'angle', label: 'dθ' },
				{ value: 'xdy', label: 'x dy' },
				{ value: 'exact', label: '\u2066d(½(x²+y²))\u2069' }
			]}
		/>
		<Button variant="subtle" onclick={() => (selected = { kind: 'inner', path: innerLoop })}>{t('Inner loop', 'حلقهٔ داخلی')}</Button>
		<Button variant="subtle" onclick={() => (selected = { kind: 'outer', path: outerLoop })}>{t('Outer loop', 'حلقهٔ بیرونی')}</Button>
	</Controls>
	<div class="readout">
		<div class="cap ui">
			{selected.kind === 'tri'
				? t('Adding up around the triangle', 'جمع زدن دورِ مثلث')
				: selected.kind === 'inner'
					? t('Adding up around the inner loop', 'جمع زدن دورِ حلقهٔ داخلی')
					: t('Adding up around the outer loop', 'جمع زدن دورِ حلقهٔ بیرونی')}{form === 'angle' ? t(' (in turns)', ' (بر حسب دور)') : ''}
		</div>
		<div class="sum" class:zero={Math.abs(total) < 1e-9}><TeX tex={`${pathTeX}\\colon\\quad ${sumTeX}`} /></div>
		<p class="note">
			{#if form === 'angle'}
				{t(
					'Each edge carries the angle it covers as seen from the missing point, as a fraction of a full turn. The faint rays are 1/24 of a turn apart. Every triangle sums to 0 (the cochain is a cocycle, because dθ is closed), yet each loop around the hole sums to one whole turn.',
					isolateMath('از نقطهٔ برداشته‌شده که نگاه کنیم، هر یال کسری از یک دورِ کامل را می‌گیرد؛ عددِ یال همین کسر است. پرتوهای کم‌رنگ یک‌بیست‌وچهارمِ دور با هم فاصله دارند. جمعِ دورِ هر مثلث صفر است (این هم‌زنجیر هم‌دور است، چون dθ بسته است)، ولی جمعِ دورِ هر حلقه‌ای که حفره را دور می‌زند یک دورِ کامل می‌شود.')
				)}
			{:else if form === 'xdy'}
				{t(
					'x dy is not closed, and its cochain is not a cocycle: each triangle sums to its own signed area, positive when it is walked anticlockwise (Stokes: the integral of dx∧dy over the triangle).',
					isolateMath('x dy بسته نیست و هم‌زنجیرش هم هم‌دور نیست: جمعِ دورِ هر مثلث مساحتِ علامت‌دارِ همان مثلث است، مثبت وقتی پادساعتگرد دورش بگردیم (استوکس: انتگرالِ dx∧dy روی مثلث).')
				)}
			{:else}
				{t(
					'The exact form df, with f = ½(x² + y²), gives the coboundary of the vertex values of f: each edge carries the difference of f between its ends. The faint circles are level curves of f, 0.3 apart. Every closed path, even around the hole, sums to 0.',
					isolateMath('فرم دقیقِ df، با f = ½(x² + y²)، هم‌مرزِ مقدارهای f در رأس‌ها را می‌دهد: عددِ هر یال اختلافِ f در دو سرِ آن است. دایره‌های کم‌رنگ خط‌های ترازِ f هستند، با فاصلهٔ ۰٫۳. جمعِ هر مسیرِ بسته‌ای صفر است، حتی اگر حفره را دور بزند.')
				)}
			{/if}
		</p>
	</div>
</div>

<style>
	.tri {
		fill: rgba(116, 169, 255, 0.07);
		stroke: none;
		cursor: pointer;
		transition: fill 0.2s;
		outline: none;
	}
	.tri:hover,
	.tri:focus-visible {
		fill: rgba(164, 147, 255, 0.16);
	}
	.tri.sel {
		fill: rgba(164, 147, 255, 0.26);
	}
	.levels {
		fill: none;
		stroke: rgba(95, 214, 207, 0.36);
		stroke-width: 1.1;
		pointer-events: none;
	}
	.turn {
		fill: none;
		stroke: var(--violet);
		stroke-width: 2.2;
		stroke-linecap: round;
		stroke-linejoin: round;
		pointer-events: none;
	}
	.hole {
		fill: #0a0f22;
		stroke: var(--rose);
		stroke-width: 2.2;
	}
	.edge {
		stroke: rgba(220, 210, 185, 0.55);
		stroke-width: 1.8;
		stroke-linecap: round;
		pointer-events: none;
	}
	.edge.on {
		stroke: var(--gold-bright);
		stroke-width: 3;
	}
	.edge-halo {
		stroke: var(--gold-bright);
		stroke-width: 10;
		opacity: 0.16;
		stroke-linecap: round;
		pointer-events: none;
	}
	.arrowhead {
		fill: none;
		stroke: rgba(220, 210, 185, 0.85);
		stroke-width: 1.9;
		stroke-linecap: round;
		stroke-linejoin: round;
		pointer-events: none;
	}
	.arrowhead.on {
		stroke: #fff4da;
		stroke-width: 2.4;
	}
	.plate {
		fill: rgba(9, 14, 27, 0.94);
		stroke: rgba(220, 210, 185, 0.3);
		stroke-width: 1;
		pointer-events: none;
	}
	.plate.on {
		stroke: var(--gold-bright);
	}
	.vtx {
		fill: url(#vertex-fill);
		stroke: #060912;
		stroke-width: 1.5;
		pointer-events: none;
	}
	.readout {
		padding: 0.8rem 1.2rem 0.4rem;
		border-top: 1px solid var(--line-faint);
		font-size: 1.05rem;
	}
	.cap {
		font-size: 0.66rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--gold);
		margin-bottom: 0.2rem;
	}
	.sum {
		color: var(--gold-bright);
		overflow-x: auto;
		padding-block: 0.15rem;
	}
	.sum.zero {
		color: var(--green);
	}
	.note {
		margin: 0.4rem 0 0.4rem;
		font-size: 0.92rem;
		color: var(--ink-dim);
	}
</style>
