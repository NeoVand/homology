<script lang="ts">
	// Figure 3.2.4 — orientation and signs. One panel: an oriented edge; flipping
	// it negates it, and ∂ = head − tail. The other: an oriented triangle written
	// in any of its six vertex orders, times an integer c; the boundary formula
	// gives arrows that always run around the triangle in its sense of rotation.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import GraphCanvas from '../cycles-and-boundaries/GraphCanvas.svelte';
	import { isolateMath, t } from '$lib/i18n';
	import Spin from './Spin.svelte';
	import { orderedBoundary, orderedBoundaryTerms, permSign } from './chains';

	// one edge
	const ePos: [number, number][] = [
		[44, 158],
		[196, 158]
	];
	let flipped = $state(false);
	const head = $derived(flipped ? 0 : 1);
	const tail = $derived(flipped ? 1 : 0);

	// one triangle, 0 bottom left, 1 bottom right, 2 top
	const tPos: [number, number][] = [
		[322, 252],
		[522, 252],
		[422, 78]
	];
	const tEdges: [number, number][] = [
		[0, 1],
		[0, 2],
		[1, 2]
	];
	const orders = [
		[0, 1, 2],
		[1, 2, 0],
		[2, 0, 1],
		[1, 0, 2],
		[0, 2, 1],
		[2, 1, 0]
	];
	let w = $state([0, 1, 2]);
	let c = $state(1);

	const sign = $derived(permSign(w));
	const bd = $derived(orderedBoundary(w)); // sorted edge key → ±1
	const coef = (i: number) => c * (bd.get(tEdges[i].join(',')) ?? 0);
	const eff = $derived(sign * Math.sign(c)); // +1: anticlockwise on screen
	const cx = (tPos[0][0] + tPos[1][0] + tPos[2][0]) / 3;
	const cy = (tPos[0][1] + tPos[1][1] + tPos[2][1]) / 3;

	const wTeX = $derived(`[${w.join(',')}]`);
	const mag = (n: number) => (n === 1 ? '' : n === -1 ? '-' : String(n));
	const equals = $derived(c === 0 ? '0' : `${mag(sign * c)}\\chn{[0,1,2]}`);
	const termsTeX = $derived(
		orderedBoundaryTerms(w)
			.map((x, i) => `${i === 0 ? '' : x.sign > 0 ? ' + ' : ' - '}[${x.face.join(',')}]`)
			.join('')
	);
	const fmt = (n: number) => (n > 0 ? `+${n}` : `${n}`);
	const normTeX = $derived.by(() => {
		const parts: string[] = [];
		for (const [i, e] of tEdges.entries()) {
			const k = coef(i);
			if (!k) continue;
			const m = Math.abs(k) === 1 ? '' : String(Math.abs(k));
			parts.push(`${parts.length === 0 ? (k < 0 ? '-' : '') : k < 0 ? ' - ' : ' + '}${m}\\bdy{[${e.join(',')}]}`);
		}
		return parts.length ? parts.join('') : '0';
	});
	const standard = $derived(w.join('') === '012');

	/** a list of labels keeps its order inside a Persian line */
	const ltr = (list: string) => String.fromCharCode(0x2066) + list + String.fromCharCode(0x2069);
</script>

<div class="wrap">
	<div class="panels">
		<div class="pane edgepane">
			<Svg
				viewBox="0 50 240 200"
				maxHeight={260}
				label={t('An edge between vertices 0 and 1 with an arrow; its head is marked plus and its tail minus.', 'یالی بین رأس‌های ۰ و ۱ با یک پیکان؛ انتهایش علامت مثبت دارد و ابتدایش علامت منفی.')}
			>
				<GraphCanvas
					pos={ePos}
					edges={[[0, 1]]}
					edgeLook={() => ({ color: 'var(--violet)', width: 4, glow: true, arrow: flipped ? -1 : 1 })}
					vertexLook={(v) => ({
						label: String(v),
						labelOffset: [0, 28],
						ring: v === head ? 'var(--teal)' : 'var(--rose)',
						glow: true
					})}
				/>
				<SvgTeX x={ePos[head][0]} y={120} tex="+" size={22} color="var(--teal)" w={30} />
				<SvgTeX x={ePos[tail][0]} y={120} tex="-" size={22} color="var(--rose)" w={30} />
				<SvgTeX x={120} y={72} tex={flipped ? String.raw`\chn{[1,0]} = -[0,1]` : String.raw`\chn{[0,1]}`} size={18} w={220} />
				<SvgTeX
					x={120}
					y={228}
					tex={flipped ? String.raw`\partial[1,0] = \bdy{[0]} - \hole{[1]}` : String.raw`\partial[0,1] = \bdy{[1]} - \hole{[0]}`}
					size={18}
					w={220}
				/>
			</Svg>
			<Button variant="ghost" onclick={() => (flipped = !flipped)}>{t('Flip the edge', 'یال را برگردانید')}</Button>
		</div>
		<div class="pane tripane">
			<Svg
				viewBox="280 40 290 260"
				maxHeight={300}
				label={t('A triangle 0 1 2 with arrows and coefficients on its edges and a circular arrow showing its orientation.', 'مثلث ۰-۱-۲؛ روی هر یالش یک پیکان و یک ضریب هست، و پیکانِ گردِ وسط جهتِ مثلث را نشان می‌دهد.')}
			>
				<polygon points={tPos.map((p) => p.join(',')).join(' ')} class="tri" style="fill-opacity:{Math.min(0.5, 0.16 + 0.11 * Math.abs(c))}" />
				{#if c !== 0}<Spin x={cx} y={cy} r={30} dir={eff > 0 ? 1 : -1} color="#cfc5ff" width={2.2} />{/if}
				<GraphCanvas
					pos={tPos}
					edges={tEdges}
					edgeLook={(i) => {
						const k = coef(i);
						return k
							? { color: 'var(--teal)', width: 2.6 + 1.1 * Math.abs(k), glow: true, arrow: k > 0 ? 1 : -1, label: fmt(k), labelColor: 'var(--teal)', labelSide: i === 1 ? -1 : 1 }
							: { color: 'rgba(206,198,176,0.35)', width: 2 };
					}}
					vertexLook={(v) => ({ label: String(v), labelOffset: v === 2 ? [0, -24] : v === 0 ? [-20, 14] : [20, 14] })}
				/>
			</Svg>
		</div>
	</div>

	<div class="readout ui" aria-live="polite">
		<div class="line">
			<TeX tex={String.raw`${mag(c)}\chn{${wTeX}} = ${equals}`} />
			<span class="note">
				{#if standard}
					{t('the standard order: no swaps', isolateMath('ترتیبِ استاندارد: بدونِ جابه‌جایی'))}
				{:else}
					{t(`the order ${w.join(', ')} is`, `ترتیبِ ${ltr(w.join(', '))} با`)}
					<b>{sign > 0 ? t('two swaps', 'دو جابه‌جایی') : t('one swap', 'یک جابه‌جایی')}</b>
					{sign > 0 ? t('from 0, 1, 2: the same orientation', `از ${ltr('0, 1, 2')} به دست می‌آید: همان جهت`) : t('from 0, 1, 2: the opposite orientation', `از ${ltr('0, 1, 2')} به دست می‌آید: جهتِ مخالف`)}
				{/if}
			</span>
		</div>
		<div class="line">
			<TeX tex={String.raw`\partial${wTeX} = ${termsTeX}`} />
			<span class="note">{t('the formula, term by term', 'خودِ فرمول، جمله‌به‌جمله')}</span>
		</div>
		<div class="line">
			<TeX tex={(c === 1 ? String.raw`\partial${wTeX}` : String.raw`\partial\bigl(${mag(c)}${wTeX}\bigr)`) + ` = ${normTeX}`} />
			<span class="note">{t('every edge rewritten in increasing order', 'همهٔ یال‌ها به ترتیب صعودی نوشته شده‌اند')}</span>
		</div>
	</div>

	<Controls>
		<div class="orders" role="group" aria-label={t('Vertex order of the triangle', 'ترتیبِ رأس‌های مثلث')}>
			{#each orders as o (o.join(''))}
				<button type="button" class="chip" class:on={o.join('') === w.join('')} class:odd={permSign(o) < 0} aria-pressed={o.join('') === w.join('')} onclick={() => (w = o)}
					>[{o.join(',')}]</button
				>
			{/each}
		</div>
		<Stepper bind:value={c} min={-3} max={3} label={t('Multiply by c', 'ضرب در c')} format={(v) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0')} />
	</Controls>
</div>

<style>
	.wrap {
		padding-top: 0.6rem;
	}
	.panels {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 0.6rem 1.5rem;
		padding: 0 0.8rem;
	}
	.edgepane {
		flex: 1 1 200px;
		max-width: 260px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.3rem;
	}
	.tripane {
		flex: 1 1 240px;
		max-width: 330px;
	}
	.tri {
		fill: var(--violet);
		stroke: none;
	}
	.readout {
		display: grid;
		gap: 0.3rem;
		padding: 0.6rem 1.2rem 0.8rem;
	}
	.line {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.1rem 0.8rem;
		font-size: 1rem;
		color: var(--ink-bright);
	}
	.note {
		font-size: 0.8rem;
		color: var(--ink-dim);
	}
	.note b {
		color: var(--ink-bright);
	}
	.orders {
		direction: ltr;
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
	}
	.chip {
		min-height: 2.1rem;
		padding: 0.15rem 0.6rem;
		border-radius: 8px;
		border: 1px solid rgba(164, 147, 255, 0.4);
		background: rgba(164, 147, 255, 0.07);
		color: var(--violet);
		font-family: var(--font-mono);
		font-size: 0.78rem;
		cursor: pointer;
	}
	.chip.odd {
		border-style: dashed;
	}
	.chip.on {
		background: color-mix(in srgb, var(--violet) 22%, transparent);
		color: var(--violet);
		border-color: color-mix(in srgb, var(--violet) 75%, transparent);
		font-weight: 700;
	}
</style>
