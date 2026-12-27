<script lang="ts">
	// The ten boundary matrices of a ten-dimensional sphere, side by side as in the first film, and one of them seen
	// from nearer. Every dot is an entry: gold for +1, violet for −1.
	import { onMount } from 'svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { prepare } from '$lib/figures/homology/persistence/draw';
	import { isFa, num, t } from '$lib/i18n';
	import { clamp, lerp, lin, seg } from '$lib/three/motion';
	import { now, theme } from '$lib/theme';
	import { arrange, betti, count, DIM, rank, table, type Table } from './tenTables';

	const TIME = 7;
	const ALL = Array.from({ length: DIM }, (_, i) => i + 1);
	let tables = $state.raw<Table[]>([]);
	let played = $state(TIME);
	let k = $state(5);
	let column = $state(344);
	let W = $state(0);
	let nearW = $state(0);
	let wide: HTMLCanvasElement | undefined = $state();
	let near: HTMLCanvasElement | undefined = $state();

	const all = $derived(arrange(Math.max(W, 280), W < 560));
	const T = $derived(tables[k - 1]);
	const col = $derived(T ? Math.min(column, T.cols - 1) : 0);
	onMount(() => (tables = ALL.map(table)));

	const PLUS = '#e8b45c';
	const MINUS = '#9585fa';
	const PAPER = 'rgba(150, 170, 255, 0.05)';
	const FRAME = 'rgba(160, 180, 255, 0.28)';

	function sheet(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, chosen = false) {
		c.beginPath();
		c.roundRect(x - 2.5, y - 2.5, w + 5, h + 5, 3);
		c.fillStyle = now(PAPER);
		c.fill();
		c.lineWidth = chosen ? 1.4 : 0.8;
		c.strokeStyle = now(chosen ? '#f2d08f' : FRAME);
		c.stroke();
	}

	// the ten together: they fill column by column, and then a light goes over them
	$effect(() => {
		void theme.day;
		if (!wide || !tables.length || W < 10) return;
		const c = prepare(wide, W, all.height);
		if (!c) return;
		const wave = played < TIME ? lerp(-0.15 * W, 1.15 * W, lin(played, 1.35, TIME)) : -1e4;
		const reach = 0.12 * W;
		const colours = [now(PLUS), now(MINUS)];
		const least = theme.day ? 0.75 : 0.7;
		for (const [q, p] of all.places.entries()) {
			const from = 0.2 * q;
			const on = seg(played, from, from + 0.5);
			// (before its turn a table is empty, but it is there)
			c.globalAlpha = lerp(0.6, 1, on);
			sheet(c, p.x, p.y, p.w, p.h, p.k === k);
			if (!on) continue;
			const { cols, rows, entries } = tables[q];
			const [cw, ch] = [p.w / cols, p.h / rows];
			const dot = clamp(Math.max(cw, ch) * 0.85, 0.85, 3.4);
			for (let j = 0; j < cols; j++) {
				const u = j / cols;
				const a = seg(played, from + 0.1 + 0.9 * u, from + 0.5 + 0.9 * u);
				if (!a) continue;
				const x = p.x + (j + 0.5) * cw;
				const light = Math.exp(-(((x - wave) / reach) ** 2));
				const d = dot * (1 + 0.45 * light);
				c.globalAlpha = a * lerp(least, 1, light);
				for (const [i, v] of entries[j]) {
					c.fillStyle = colours[v > 0 ? 0 : 1];
					c.fillRect(x - d / 2, p.y + (i + 0.5) * ch - d / 2, d, d);
				}
			}
		}
		c.globalAlpha = 1;
	});

	// one of them, in its true proportions
	const HIGH = $derived(W < 560 ? 270 : 320);
	const cell = $derived(T ? Math.min((nearW - 6) / T.cols, HIGH / T.rows, 24) : 1);
	const size = $derived(T ? { w: cell * T.cols, h: cell * T.rows } : { w: 0, h: 0 });
	$effect(() => {
		void theme.day;
		if (!near || !T || nearW < 10) return;
		const c = prepare(near, size.w + 6, size.h + 6);
		if (!c) return;
		c.translate(3, 3);
		sheet(c, 0, 0, size.w, size.h);
		if (cell > 4.5) {
			c.beginPath();
			for (let j = 1; j < T.cols; j++) (c.moveTo(j * cell, 0), c.lineTo(j * cell, size.h));
			for (let i = 1; i < T.rows; i++) (c.moveTo(0, i * cell), c.lineTo(size.w, i * cell));
			c.lineWidth = 0.6;
			c.strokeStyle = now('rgba(160, 180, 255, 0.12)');
			c.stroke();
		}
		const colours = [now(PLUS), now(MINUS)];
		const d = cell > 3 ? cell * 0.78 : clamp(cell * 1.1, 1, 2.4);
		const put = (j: number, r: number) => {
			for (const [i, v] of T.entries[j]) {
				c.fillStyle = colours[v > 0 ? 0 : 1];
				c.beginPath();
				c.roundRect((j + 0.5) * cell - r / 2, (i + 0.5) * cell - r / 2, r, r, r * 0.2);
				c.fill();
			}
		};
		c.globalAlpha = 0.62;
		for (let j = 0; j < T.cols; j++) if (j !== col) put(j, d);
		// the chosen column
		c.globalAlpha = 1;
		c.fillStyle = now('rgba(255, 246, 220, 0.16)');
		const wide = Math.max(cell, 1.5);
		c.fillRect((col + 0.5) * cell - wide / 2, 0, wide, size.h);
		put(col, Math.max(d, 5));
	});
	function pick(e: PointerEvent) {
		if (!near || !T) return;
		const r = near.getBoundingClientRect();
		column = Math.round(clamp((e.clientX - r.left - 3) / cell - 0.5, 0, T.cols - 1));
	}
	function choose(n: number) {
		// stay at about the same place of the table
		const at = T ? (col + 0.5) / T.cols : 0.4;
		k = n;
		column = Math.floor(at * tables[n - 1].cols);
	}
	let group: HTMLElement | undefined = $state();
	function turn(e: KeyboardEvent) {
		const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
		if (!d) return;
		e.preventDefault();
		choose(((k - 1 + d + DIM) % DIM) + 1);
		group?.querySelectorAll<HTMLElement>('[role="radio"]')[k - 1]?.focus();
	}
	const full = $derived(T ? (100 * (k + 1)) / T.rows : 0);
	const percent = $derived(num(Number(full.toFixed(full < 10 ? 1 : 0))));
</script>

<div class="ten">
	<div class="all" bind:clientWidth={W} style:height="{all.height}px" dir="ltr" role="radiogroup" aria-label={t('Which matrix', 'کدام ماتریس؟')} bind:this={group}>
		<canvas bind:this={wide} aria-hidden="true"></canvas>
		{#if tables.length}
			{#each all.places as p (p.k)}
				{@const w = Math.max(p.w + 10, 26)}
				<button
					type="button"
					role="radio"
					class:on={k === p.k}
					aria-checked={k === p.k}
					tabindex={k === p.k ? 0 : -1}
					aria-label={t(`Matrix ${p.k}: ${count(p.k - 1)} rows, ${count(p.k)} columns`, `ماتریس ${num(p.k)}: ${num(count(p.k - 1))} سطر و ${num(count(p.k))} ستون`)}
					style:left="{p.x + p.w / 2 - w / 2}px"
					style:top="{p.y - 5}px"
					style:width="{w}px"
					style:height="{p.foot - p.y + 33}px"
					onclick={() => choose(p.k)}
					onkeydown={turn}><TeX tex={`\\partial_{${p.k}}`} /></button
				>
			{/each}
		{/if}
	</div>
	<div class="one">
		<div
			class="near"
			bind:clientWidth={nearW}
			style:min-height="{HIGH + 6}px"
			role="img"
			aria-label={t(`The boundary matrix number ${k}, seen from nearer`, `ماتریس مرزیِ شمارهٔ ${num(k)} از نزدیک`)}
		>
			<canvas
				bind:this={near}
				style:width="{size.w + 6}px"
				style:height="{size.h + 6}px"
				aria-hidden="true"
				onpointerdown={(e) => {
					near?.setPointerCapture(e.pointerId);
					pick(e);
				}}
				onpointermove={(e) => (e.pointerType === 'mouse' || e.buttons) && pick(e)}
			></canvas>
		</div>
		{#if T}
			<div class="tell ui">
				<div class="map"><TeX tex={`\\partial_{${k}}\\colon C_{${k}} \\to C_{${k - 1}}`} /></div>
				<p>
					{#if isFa()}{num(T.rows)} سطر و {num(T.cols)} ستون. {percent} درصدِ درایه‌ها صفر نیست.{:else}{T.rows} rows and {T.cols} columns. {percent}% of the entries are not zero.{/if}
				</p>
				<p class="what">{t(`Column ${col + 1} is the simplex on these corners:`, `ستونِ ${num(col + 1)} سادکی است با این رأس‌ها:`)}</p>
				<div class="corners" class:right={isFa()} dir="ltr">
					{#each T.simplices[col] as v, m (m)}
						<span class="corner"><b class="nums">{v}</b><i class:minus={m % 2 === 1}>{m % 2 ? '−' : '+'}</i></span>
					{/each}
				</div>
				<p>{t('Leave one corner out, and you have the row of a face. Its sign stands under that corner.', 'یکی از رأس‌ها را که بردارید، سطرِ یک وجه پیدا می‌شود. علامتِ آن وجه زیرِ همان رأس نوشته شده.')}</p>
				<div class="sum"><TeX tex={`b_{${k}} = ${count(k)} - ${rank(k)} - ${rank(k + 1)} = ${betti(k)}`} /></div>
			</div>
		{/if}
	</div>
	<Controls>
		<div class="play"><Timeline bind:value={played} max={TIME} duration={TIME} from={t('empty', 'خالی')} to={t('full', 'پُر')} label={t('Filling the ten tables', 'پُر شدنِ ده جدول')} /></div>
		{#if T}
			<Slider bind:value={() => col, (v) => (column = v)} min={0} max={T.cols - 1} step={1} label={t('Column', 'ستون')} format={(v) => num(v + 1)} />
		{/if}
	</Controls>
</div>

<style>
	.all {
		position: relative;
		margin: 1.1rem 1.1rem 0.4rem;
	}
	.all canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.all button {
		position: absolute;
		display: flex;
		align-items: flex-end;
		justify-content: center;
		padding: 0;
		border: 0;
		border-radius: 6px;
		background: none;
		color: var(--ink-dim);
		font-size: 0.95rem;
		cursor: pointer;
		transition: color 0.2s;
	}
	.all button:hover,
	.all button.on {
		color: var(--gold-bright);
	}
	.one {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.6rem 1.8rem;
		padding: 0.8rem 1.1rem 1rem;
	}
	.near {
		flex: 1 1 380px;
		min-width: 0;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.near canvas {
		display: block;
		cursor: crosshair;
		touch-action: pan-y;
	}
	.tell {
		flex: 0 1 270px;
		font-size: 0.84rem;
		line-height: 1.6;
		color: var(--ink-dim);
	}
	.tell p {
		margin: 0.45rem 0;
	}
	.tell .what {
		color: var(--ink);
	}
	.map,
	.sum {
		font-size: 1.05rem;
		color: var(--ink-bright);
	}
	.sum {
		margin-top: 0.7rem;
	}
	.corners {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem;
		min-height: 2.9rem;
	}
	.corners.right {
		justify-content: flex-end;
	}
	.corner {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 1.35rem;
	}
	.corner b {
		font-weight: 600;
		color: var(--ink-bright);
	}
	.corner i {
		font-style: normal;
		line-height: 1;
		color: var(--gold);
	}
	.corner i.minus {
		color: var(--violet);
	}
	.play {
		display: flex;
		flex: 1 1 260px;
	}
	@media (max-width: 640px) {
		.all {
			margin-inline: 0.8rem;
		}
		.tell {
			flex-basis: 100%;
		}
	}
</style>
