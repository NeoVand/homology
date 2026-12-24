<script lang="ts">
	// Figure: Mayer–Vietoris for the circle, seen as a gluing problem. The circle
	// lies on the floor; over each of two overlapping arcs U (the back) and V (the
	// front) one 1-form ω has a potential, drawn as a ramp. Over the two overlaps
	// W₁, W₂ the ramps differ by constants c₁, c₂. Raising the ramp over V moves
	// both gaps together, so c₂ − c₁, which is ∮ω, is the obstruction to a single
	// potential. Below the picture stands the exact sequence that says the same.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isFa, isolateMath, t } from '$lib/i18n';
	import { ARC_U, ARC_V, circleForms, jumps, potU, potV, type CircleForm } from './derham';

	let form = $state<CircleForm>('angle');
	let b = $state(0);
	// on a narrow figure the drawing is scaled down, and its lettering grows a little
	let width = $state(640);
	const kz = $derived(Math.min(1.3, Math.max(1, 600 / (width || 600))));

	// ── the drawing: a circle seen from above and in front ──
	const W = 640;
	const H = 400;
	const cx = W / 2;
	const cy = 306; // the floor
	const RX = 196;
	const RY = 62;
	const UP = 92; // height of one whole turn
	const BASE = 1.05; // the floor stands for this many turns below 0
	const rad = Math.PI / 180;
	/** the point of the picture above the angle `deg`, at height h (in turns) */
	const at = (deg: number, h: number): [number, number] => [cx + RX * Math.cos(deg * rad), cy - RY * Math.sin(deg * rad) - (h + BASE) * UP];
	const floor = (deg: number): [number, number] => at(deg, -BASE);
	const path = (pts: [number, number][]) => 'M ' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ');
	const range = (a0: number, a1: number, n = 90) => Array.from({ length: n + 1 }, (_, i) => a0 + ((a1 - a0) * i) / n);

	function ramp(arc: [number, number], posts: number[], f: (deg: number) => number) {
		const ds = range(...arc);
		const top = ds.map((d) => at(d, f(d)));
		const bottom = ds.map(floor);
		return {
			top: path(top),
			wall: path([...top, ...bottom.toReversed()]) + ' Z',
			posts: [arc[0], ...posts, arc[1]].map((d) => ({ p: floor(d), q: at(d, f(d)) }))
		};
	}
	const U = $derived(ramp(ARC_U, range(36, 144, 6), (d) => potU(form, d)));
	const V = $derived(ramp(ARC_V, range(216, 324, 6), (d) => potV(form, d, b)));
	const gaps = $derived(jumps(form, 0, b));
	const closed = $derived(gaps.map((g) => Math.abs(g) < 1e-9));
	const turn = $derived(gaps[1] - gaps[0]);

	const W1 = path(range(145, 215, 30).map(floor));
	const W2 = path(range(-35, 35, 30).map(floor));
	const ring = path(range(0, 360, 120).map(floor));

	// the gap over W₁ stands at the angle 180° (the far left), the one over W₂ at 0°
	const marks = $derived([
		{ x: at(180, 0)[0], y0: at(180, potU(form, 180))[1], y1: at(180, potV(form, 180, b))[1], c: gaps[0], side: -1, name: 'c_1' },
		{ x: at(0, 0)[0], y0: at(0, potU(form, 0))[1], y1: at(360, potV(form, 360, b))[1], c: gaps[1], side: 1, name: 'c_2' }
	]);
	const val = (v: number) => {
		const r = Math.round(v * 100) / 100;
		return r === 0 ? '0' : r > 0 ? `+${r}` : `${r}`;
	};

	// the sequence, one card per group
	const cards = $derived([
		{
			tex: String.raw`H^0(S^1)`,
			dim: '1',
			what: t('one constant, the same all the way round', 'یک ثابت، که در سرتاسر دایره یکی است')
		},
		{
			tex: String.raw`H^0(U)\oplus H^0(V)`,
			dim: '2',
			what: t('a constant a added to the ramp over U, and b to the ramp over V', isolateMath('ثابتِ a که به سطح شیب‌دارِ روی U و ثابتِ b که به سطح شیب‌دارِ روی V افزوده می‌شود'))
		},
		{
			tex: String.raw`H^0(U\cap V)`,
			dim: '2',
			what: t('the change of the two gaps: always (b\u00a0−\u00a0a, b\u00a0−\u00a0a)', isolateMath('تغییرِ دو شکاف: همیشه (b\u00a0−\u00a0a, b\u00a0−\u00a0a)'))
		},
		{
			tex: String.raw`H^1(S^1)`,
			dim: '1',
			tone: 'rose',
			what: t('what no such change can touch: c₂\u00a0−\u00a0c₁', isolateMath('آنچه این تغییرها به آن دست نمی‌زنند: c₂\u00a0−\u00a0c₁'))
		}
	]);
</script>

<div class="mv" bind:clientWidth={width}>
	<Svg
		viewBox="0 26 {W} {H - 50}"
		maxHeight={430}
		label={t(
			'A circle on the floor covered by two arcs U and V. Above each arc stands a ramp, a potential of the same 1-form. Over the two overlaps the ramps differ by constant gaps c1 and c2.',
			isolateMath('دایره‌ای روی کف که دو کمانِ U و V آن را پوشانده‌اند. بالای هر کمان سطح شیب‌داری ایستاده است: پتانسیلی از همان یک ۱-فرم. روی دو هم‌پوشانی، دو سطح به اندازهٔ شکاف‌های ثابتِ c₁ و c₂ با هم فاصله دارند.')
		)}
	>
		<path d={ring} class="ring" />
		<!-- the ramp over U stands at the back -->
		<path d={U.wall} class="wall u" />
		{#each U.posts as p, i (i)}
			<line x1={p.p[0]} y1={p.p[1]} x2={p.q[0]} y2={p.q[1]} class="post u" />
		{/each}
		<path d={U.top} class="top u" />
		<path d={W1} class="w" />
		<path d={W2} class="w" />
		<!-- the ramp over V stands in front -->
		<path d={V.wall} class="wall v" />
		{#each V.posts as p, i (i)}
			<line x1={p.p[0]} y1={p.p[1]} x2={p.q[0]} y2={p.q[1]} class="post v" />
		{/each}
		<path d={V.top} class="top v" />

		{#each marks as m, i (i)}
			{#if closed[i]}
				<circle cx={m.x} cy={m.y0} r="11" class="ok" />
			{:else}
				<line x1={m.x} y1={m.y0} x2={m.x} y2={m.y1} class="gap" />
				<circle cx={m.x} cy={m.y0} r="4" class="gapdot" />
				<circle cx={m.x} cy={m.y1} r="4" class="gapdot" />
			{/if}
			<SvgTeX
				x={m.x + m.side * 18}
				y={(m.y0 + m.y1) / 2}
				tex={`${m.name} = ${val(m.c)}`}
				color={closed[i] ? 'var(--green)' : 'var(--violet)'}
				size={19 * kz}
				w={96}
				h={28}
				anchor={m.side > 0 ? 'start' : 'end'}
			/>
		{/each}
		<SvgTeX x={at(90, 0)[0]} y={at(90, potU(form, 90))[1] - 20} tex="U" color="var(--gold-bright)" size={21 * kz} w={40} h={28} />
		<SvgTeX x={at(270, 0)[0]} y={at(270, potV(form, 270, b))[1] - 20} tex="V" color="var(--teal)" size={21 * kz} w={40} h={28} />
		<SvgTeX x={floor(180)[0] - 26} y={floor(180)[1] + 14} tex="W_1" color="var(--violet)" size={18 * kz} w={44} h={26} />
		<SvgTeX x={floor(0)[0] + 26} y={floor(0)[1] + 14} tex="W_2" color="var(--violet)" size={18 * kz} w={44} h={26} />
	</Svg>

	<Controls>
		<Segmented
			bind:value={form}
			label={t('The 1-form', '۱-فرم')}
			options={[
				{ value: 'angle', label: 'dθ' },
				{ value: 'cos', label: 'cos θ dθ' },
				{ value: 'both', label: '\u2066(1 + cos θ) dθ\u2069' }
			]}
		/>
		<Slider
			bind:value={b}
			min={-1.2}
			max={0.2}
			step={0.05}
			label={t('Raise the ramp over V', isolateMath('سطحِ روی V را بالا و پایین ببرید'))}
			format={(v) => (Math.abs(v) < 1e-9 ? '0' : v.toFixed(2).replace('-', '−'))}
		/>
	</Controls>

	<div class="readout">
		<div class="eq">
			<TeX tex={String.raw`c_2 - c_1 = ${val(turn).replace('+', '')} = \frac{1}{2\pi}\oint ${circleForms[form].tex}`} />
		</div>
		<div class="btns">
			<Button variant="subtle" onclick={() => (b = 0)}>{t('Close the gap over W₁', isolateMath('شکافِ روی W₁ را ببندید'))}</Button>
			<Button variant="subtle" onclick={() => (b = +(-potV(form, 360) + potU(form, 0)).toFixed(6) + 0)}>{t('Close the gap over W₂', isolateMath('شکافِ روی W₂ را ببندید'))}</Button>
		</div>
		<p class="note" class:good={closed[0] && closed[1]}>
			{#if closed[0] && closed[1]}
				{t(
					'Both gaps are closed: the two ramps join into one potential on the whole circle. The form is exact.',
					'هر دو شکاف بسته‌اند: دو سطح به هم می‌پیوندند و یک پتانسیل روی همهٔ دایره می‌سازند. فرم دقیق است.'
				)}
			{:else if Math.abs(turn) < 1e-9}
				{t(
					'The two gaps are equal, so one lift of the ramp over V closes both.',
					isolateMath('دو شکاف برابرند، پس با یک بار جابه‌جا کردنِ سطحِ روی V هر دو بسته می‌شوند.')
				)}
			{:else if closed[0] || closed[1]}
				{t(
					'One gap is closed, and the other is a whole turn. They move together, so they never close at once: this form has no potential on the circle.',
					'یک شکاف بسته شده و دیگری یک دورِ کامل است. این دو با هم بالا و پایین می‌روند، پس هیچ‌وقت با هم بسته نمی‌شوند: این فرم روی دایره پتانسیل ندارد.'
				)}
			{:else}
				{t(
					'Heights are in whole turns. Raising the ramp changes both gaps by the same amount; their difference stays.',
					'ارتفاع‌ها بر حسب دور کامل‌اند. بالا بردنِ سطح هر دو شکاف را به یک اندازه عوض می‌کند؛ اختلافشان سر جایش می‌ماند.'
				)}
			{/if}
		</p>
	</div>

	<div class="seq" role="list" aria-label={t('The Mayer–Vietoris sequence of the circle', 'دنبالهٔ مایر–ویتوریسِ دایره')}>
		{#each cards as c, i (i)}
			<div class="arrow" aria-hidden="true">
				<span class="across"><TeX tex={i === 0 ? String.raw`0\to` : i === 3 ? String.raw`\xrightarrow{\ \delta\ }` : String.raw`\longrightarrow`} /></span>
				<span class="down"><TeX tex={i === 0 ? String.raw`0\ \downarrow` : i === 3 ? String.raw`\downarrow\ \delta` : String.raw`\downarrow`} /></span>
			</div>
			<div class="card {c.tone ?? ''}" role="listitem">
				<div class="gd">
					<span class="g"><TeX tex={c.tex} /></span>
					<span class="d"><TeX tex={String.raw`\cong ${c.dim === '1' ? String.raw`\R` : String.raw`\R^2`}`} /></span>
				</div>
				<p class="ui" dir={isFa() ? 'rtl' : 'ltr'}>{c.what}</p>
			</div>
		{/each}
		<div class="arrow" aria-hidden="true">
			<span class="across"><TeX tex={String.raw`\to 0`} /></span>
			<span class="down"><TeX tex={String.raw`\downarrow\ 0`} /></span>
		</div>
	</div>
	<p class="sum"><TeX tex="1 - 2 + 2 - 1 = 0" /><TeX tex={String.raw`\dim H^1_{\dR}(S^1) = 2 - 1 = 1`} /></p>
</div>

<style>
	.ring {
		fill: rgba(116, 169, 255, 0.05);
		stroke: rgba(235, 229, 213, 0.4);
		stroke-width: 1.6;
	}
	.wall {
		stroke: none;
	}
	.wall.u {
		fill: rgba(242, 196, 108, 0.1);
	}
	.wall.v {
		fill: rgba(95, 214, 207, 0.1);
	}
	.post {
		stroke-width: 1;
		opacity: 0.32;
	}
	.post.u,
	.top.u {
		stroke: var(--gold-bright);
	}
	.post.v,
	.top.v {
		stroke: var(--teal);
	}
	.top {
		fill: none;
		stroke-width: 4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.w {
		fill: none;
		stroke: var(--violet);
		stroke-width: 5;
		stroke-linecap: round;
	}
	.gap {
		stroke: var(--violet);
		stroke-width: 3;
		stroke-dasharray: 2 6;
		stroke-linecap: round;
	}
	.gapdot {
		fill: var(--violet);
		stroke: #090e1b;
		stroke-width: 1.5;
	}
	.ok {
		fill: none;
		stroke: var(--green);
		stroke-width: 2.4;
	}
	.readout {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		gap: 0.4rem 1.6rem;
		padding: 0.8rem 1.2rem 0.3rem;
		border-top: 1px solid var(--line-faint);
	}
	.eq {
		font-size: 1.05rem;
		color: var(--rose);
		overflow-x: auto;
	}
	.btns {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 0.8rem;
		justify-content: flex-end;
	}
	.note {
		grid-column: 1 / -1;
		min-height: 3.1em;
		margin: 0.1rem 0 0.3rem;
		font-size: 0.92rem;
		color: var(--ink-dim);
	}
	.note.good {
		color: var(--green);
	}
	.seq {
		direction: ltr;
		display: flex;
		align-items: stretch;
		justify-content: center;
		gap: 0.35rem;
		padding: 0.9rem 1rem 0.2rem;
		border-top: 1px solid var(--line-faint);
	}
	.arrow {
		align-self: center;
		flex: none;
		color: var(--ink-faint);
		font-size: 0.95rem;
	}
	.down {
		display: none;
	}
	.card {
		flex: 1 1 0;
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
		padding: 0.55rem 0.5rem;
		border: 1px solid var(--line-faint);
		border-radius: 0.6rem;
		background: rgba(255, 255, 255, 0.02);
		text-align: center;
	}
	.card.rose {
		border-color: rgba(242, 141, 182, 0.45);
	}
	.gd {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
	}
	.g {
		color: var(--ink-bright);
		font-size: 0.98rem;
		white-space: nowrap;
	}
	.d {
		color: var(--gold-bright);
		font-size: 0.98rem;
	}
	.card.rose .g,
	.card.rose .d {
		color: var(--rose);
	}
	.card p {
		margin: 0.15rem 0 0;
		font-size: 0.72rem;
		line-height: 1.45;
		color: var(--ink-dim);
	}
	.sum {
		direction: ltr;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.2rem 2.2rem;
		margin: 0.5rem 0 0.7rem;
		padding-inline: 1.4rem;
		color: var(--ink-dim);
		font-size: 0.98rem;
		overflow-x: auto;
	}
	@container figure (max-width: 640px) {
		.readout {
			grid-template-columns: 1fr;
		}
		.btns {
			justify-content: flex-start;
		}
		.seq {
			flex-direction: column;
			align-items: center;
			gap: 0.25rem;
		}
		.card {
			flex: none;
			width: min(20rem, 100%);
			gap: 0;
			padding: 0.35rem 0.6rem;
		}
		.gd {
			flex-direction: row;
			gap: 0.4rem;
		}
		.across {
			display: none;
		}
		.down {
			display: inline;
		}
	}
</style>
