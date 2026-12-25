<script lang="ts">
	// Orientation of the plane. Drag two vectors u and v. The matrix with columns
	// u and v carries the letter F of the unit square into the parallelogram: if
	// turning u towards v the short way is anticlockwise, det(u, v) > 0 and the F
	// is still an F; if clockwise, det(u, v) < 0 and the F is mirrored; if they lie
	// on one line, they are not a basis at all.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Handle from '$lib/components/svg/Handle.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isFa, t } from '$lib/i18n';

	type P = [number, number];
	let cw = $state(0);
	const narrow = $derived(cw > 0 && cw < 560);
	const S = 46; // pixels per unit
	const VW = $derived(narrow ? 340 : 640);
	const VH = 300;
	const C = $derived<P>([VW / 2, VH / 2]);
	const LIM = 2.75;

	let u = $state<P>([2, 0.5]);
	let v = $state<P>([0.75, 1.75]);

	const X = (x: number) => C[0] + S * x;
	const Y = (y: number) => C[1] - S * y;
	const det = $derived(u[0] * v[1] - u[1] * v[0]);
	const kind = $derived(Math.abs(det) < 0.06 ? 'flat' : det > 0 ? 'pos' : 'neg');

	const snap = (x: number) => Math.round(Math.max(-LIM, Math.min(LIM, x)) * 4) / 4;
	function set(which: 'u' | 'v', w: P) {
		w = [snap(w[0]), snap(w[1])];
		if (w[0] === 0 && w[1] === 0) return;
		if (which === 'u') u = w;
		else v = w;
	}
	const drag = (which: 'u' | 'v') => (q: P) => set(which, [(q[0] - C[0]) / S, (C[1] - q[1]) / S]);
	const key = (which: 'u' | 'v') => (dx: number, dy: number) => {
		const w = which === 'u' ? u : v;
		set(which, [w[0] + 0.25 * dx, w[1] - 0.25 * dy]);
	};

	// the turning arc from u towards v, the short way round
	const arc = $derived.by(() => {
		const a = Math.atan2(u[1], u[0]);
		let d = Math.atan2(v[1], v[0]) - a;
		while (d > Math.PI) d -= 2 * Math.PI;
		while (d < -Math.PI) d += 2 * Math.PI;
		const r = 0.62;
		const n = 28;
		const pts: string[] = [];
		for (let i = 0; i <= n; i++) {
			const b = a + (d * i) / n;
			pts.push(`${i ? 'L' : 'M'}${X(r * Math.cos(b)).toFixed(1)} ${Y(r * Math.sin(b)).toFixed(1)}`);
		}
		return pts.join(' ');
	});
	/** the point (a, b) of the unit square, carried by the matrix with columns u and v */
	const carry = (a: number, b: number) => `${X(a * u[0] + b * v[0]).toFixed(1)} ${Y(a * u[1] + b * v[1]).toFixed(1)}`;
	const para = $derived(`M${carry(0, 0)}L${carry(1, 0)}L${carry(1, 1)}L${carry(0, 1)}Z`);
	const letter = $derived(`M${carry(0.42, 0.26)}L${carry(0.42, 0.84)}L${carry(0.76, 0.84)}M${carry(0.42, 0.57)}L${carry(0.68, 0.57)}`);
	const f = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(2).replace(/0$/, ''));
	const entry = (x: number) => (x < 0 ? `(${f(x)})` : f(x));
	/** a label just beyond the tip of a vector */
	const beyond = (w: P): P => {
		const n = Math.hypot(w[0], w[1]);
		return [X(w[0] + (0.42 * w[0]) / n), Y(w[1] + (0.42 * w[1]) / n)];
	};
	const cols = $derived(Array.from({ length: 2 * Math.floor(VW / 2 / S) + 1 }, (_, i) => i - Math.floor(VW / 2 / S)).filter((k) => k));
</script>

<div class="wrap" bind:clientWidth={cw}>
	<Svg
		viewBox="0 0 {VW} {VH}"
		maxHeight={380}
		label={t(
			'Two draggable arrows u and v from the origin, the parallelogram they span with a letter F drawn in it, and a curved arrow turning from u to v',
			'دو پیکانِ u و v که از مبدأ شروع می‌شوند و می‌شود نوکشان را کشید، متوازی‌الاضلاعی که می‌سازند و حرف F داخلش، و پیکانی خمیده که از u به طرفِ v می‌چرخد'
		)}
	>
		{#each cols as k (k)}<line x1={X(k)} y1="0" x2={X(k)} y2={VH} class="grid" />{/each}
		{#each [-3, -2, -1, 1, 2, 3] as k (k)}<line x1="0" y1={Y(k)} x2={VW} y2={Y(k)} class="grid" />{/each}
		<line x1="0" y1={Y(0)} x2={VW} y2={Y(0)} class="axis" />
		<line x1={X(0)} y1="0" x2={X(0)} y2={VH} class="axis" />
		<path d={para} class="para {kind}" />
		{#if kind !== 'flat'}
			<path d={letter} class="letter {kind}" />
			<path d={arc} class="turn {kind}" marker-end={kind === 'pos' ? 'url(#arrow-green)' : 'url(#arrow-rose)'} />
		{/if}
		<line x1={X(0)} y1={Y(0)} x2={X(u[0])} y2={Y(u[1])} class="vec gold" />
		<line x1={X(0)} y1={Y(0)} x2={X(v[0])} y2={Y(v[1])} class="vec teal" />
		<Handle x={X(u[0])} y={Y(u[1])} r={8} label={t('The tip of u', 'نوکِ بردار u')} valuetext={`(${f(u[0])}, ${f(u[1])})`} ondrag={drag('u')} onkey={key('u')} />
		<Handle
			x={X(v[0])}
			y={Y(v[1])}
			r={8}
			color="var(--teal)"
			label={t('The tip of v', 'نوکِ بردار v')}
			valuetext={`(${f(v[0])}, ${f(v[1])})`}
			ondrag={drag('v')}
			onkey={key('v')}
		/>
		<SvgTeX x={beyond(u)[0]} y={beyond(u)[1]} tex="u" size={17} color="var(--gold-bright)" w={22} h={22} />
		<SvgTeX x={beyond(v)[0]} y={beyond(v)[1]} tex="v" size={17} color="var(--teal)" w={22} h={22} />
	</Svg>
	<div class="readout ui {kind}" aria-live="polite">
		<span>
			<TeX tex={`\\det(u, v) = ${entry(u[0])} \\cdot ${entry(v[1])} - ${entry(u[1])} \\cdot ${entry(v[0])} = ${String(det)}`} />
		</span>
		<span class="verdict">
			{#if kind === 'pos'}
				{#if isFa()}از \(u\) به \(v\) پادساعتگرد می‌چرخیم: پایهٔ <strong>مثبت</strong>.{:else}From \(u\) to \(v\) is anticlockwise: a <strong>positive</strong> basis.{/if}
			{:else if kind === 'neg'}
				{#if isFa()}از \(u\) به \(v\) ساعتگرد می‌چرخیم: پایهٔ <strong>منفی</strong>، و F آینه‌ای شده است.{:else}From \(u\) to \(v\) is clockwise: a <strong>negative</strong> basis, and the F is mirrored.{/if}
			{:else}
				{#if isFa()}\(u\) و \(v\) روی یک خط افتاده‌اند: نه پایه‌اند، نه جهتی دارند.{:else}\(u\) and \(v\) lie on one line: they are not a basis, and have no orientation.{/if}
			{/if}
		</span>
	</div>
	<Controls>
		<Button onclick={() => ([u, v] = [v, u])}>{t('Swap u and v', 'عوض کردنِ جای u و v')}</Button>
		<Button onclick={() => (v = [-v[0], -v[1]])}>{t('Reverse v', 'برعکس کردنِ v')}</Button>
		<Button onclick={() => ((u = [u[0], -u[1]]), (v = [v[0], -v[1]]))}>{t('Reflect in the horizontal axis', 'بازتاب نسبت به محور افقی')}</Button>
		<Button onclick={() => ((u = [-u[1], u[0]]), (v = [-v[1], v[0]]))}>{t('Turn by 90°', '۹۰ درجه چرخاندن')}</Button>
	</Controls>
</div>

<style>
	.grid {
		stroke: rgba(235, 229, 213, 0.06);
		stroke-width: 1;
	}
	.axis {
		stroke: var(--ink-faint);
		stroke-width: 1.2;
	}
	.para {
		stroke-width: 1.2;
		transition: fill 0.2s;
	}
	.para.pos {
		fill: rgba(132, 217, 162, 0.13);
		stroke: rgba(132, 217, 162, 0.35);
	}
	.para.neg {
		fill: rgba(242, 141, 182, 0.13);
		stroke: rgba(242, 141, 182, 0.35);
	}
	.para.flat {
		fill: none;
		stroke: none;
	}
	.letter {
		fill: none;
		stroke-width: 6;
		stroke-linecap: round;
		stroke-linejoin: round;
		opacity: 0.85;
	}
	.turn {
		fill: none;
		stroke-width: 2.2;
	}
	.letter.pos,
	.turn.pos {
		stroke: var(--green);
	}
	.letter.neg,
	.turn.neg {
		stroke: var(--rose);
	}
	.vec {
		stroke-width: 2.8;
		stroke-linecap: round;
	}
	.vec.gold {
		stroke: var(--gold-bright);
	}
	.vec.teal {
		stroke: var(--teal);
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.3rem 1.2rem;
		padding: 0.55rem 1.2rem 0.7rem;
		font-size: 0.88rem;
		color: var(--ink-dim);
		border-top: 1px solid var(--line-faint);
	}
	.verdict {
		flex-basis: 100%;
	}
	.readout.pos strong {
		color: var(--green);
	}
	.readout.neg strong {
		color: var(--rose);
	}
	@container figure (max-width: 30rem) {
		.readout {
			min-height: 5.8rem;
			align-content: start;
		}
	}
</style>
