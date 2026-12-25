<script lang="ts">
	// The ε–δ game: the Sceptic picks ε (a band around f(a)); you answer with δ
	// (a window around a). You win if the whole graph over the window stays in the band.
	// a, ε and δ are all dragged in the picture: a along the x-axis, ε by an edge of
	// the band on the y-axis, δ by an edge of the window along the top.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Handle from '$lib/components/svg/Handle.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isFa, t } from '$lib/i18n';

	type FnId = 'smooth' | 'jump' | 'steep';
	let fn = $state<FnId>('jump');
	let a = $state(2);
	let eps = $state(0.3);
	let delta = $state(0.35);

	const fns: Record<FnId, (x: number) => number> = {
		smooth: (x) => 1 + 0.55 * Math.sin(1.3 * x) + 0.12 * x,
		jump: (x) => (x < 2 ? 0.55 : 1.6) + 0.18 * Math.sin(1.5 * x),
		steep: (x) => 1.1 + 0.75 * Math.tanh(5 * (x - 2))
	};
	const F = $derived(fns[fn]);

	// plot frame: x ∈ [0, 4] → [60, 580], y ∈ [−0.2, 2.4] → [330, 20];
	// on narrow plates the frame is narrower (x → [60, 380]), so the drawing is not shrunk as much
	let cw = $state(800);
	const narrow = $derived(cw < 520);
	const X0 = 60,
		Y0 = 330,
		Y1 = 20;
	const X1 = $derived(narrow ? 380 : 580);
	// label scale: the narrow drawing is still shown at under 90%
	const lk = $derived(narrow ? 1.3 : 1);
	const sx = (x: number) => X0 + ((X1 - X0) * x) / 4;
	const sy = (y: number) => Y0 + ((Y1 - Y0) * (y + 0.2)) / 2.6;
	const ux = (px: number) => ((px - X0) * 4) / (X1 - X0);
	const uy = (py: number) => ((py - Y0) * 2.6) / (Y1 - Y0) - 0.2;
	const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
	const snap = (v: number, step: number) => Math.round(v / step) * step;

	const fa = $derived(F(a));

	// each handle rides the edge with more room, so it never leaves the frame:
	// ε on the top edge of the band when f(a) is low, the bottom edge when it is high;
	// δ on the right edge of the window when a is left of centre, the left edge otherwise
	const epsUp = $derived(fa <= 1.1);
	const deltaRight = $derived(a <= 2);
	const epsY = $derived(sy(epsUp ? fa + eps : fa - eps));
	const deltaX = $derived(sx(deltaRight ? a + delta : a - delta));
	// the band and the window, cut off at the edges of the frame
	const bandTop = $derived(Math.max(Y1, sy(fa + eps)));
	const bandBot = $derived(Math.min(Y0, sy(fa - eps)));
	const winL = $derived(sx(Math.max(0, a - delta)));
	const winR = $derived(sx(Math.min(4, a + delta)));
	// the ε label sits just outside the band, at the end of the frame away from the
	// window, unless the graph or a window edge runs through it there
	const epsLabel = $derived.by(() => {
		const y = epsY + (epsUp ? -12 : 12) * lk;
		const clearance = (px0: number, px1: number) => {
			let m = Infinity;
			for (let px = px0; px <= px1; px += 3) m = Math.min(m, Math.abs(sy(F(ux(px))) - y));
			for (const e of [a - delta, a + delta]) if (sx(e) > px0 - 6 && sx(e) < px1 + 6) m = 0;
			return m;
		};
		const right = { x: X1 - 14, anchor: 'end' as const, y, c: clearance(X1 - 64, X1 - 14) };
		const left = { x: X0 + 18, anchor: 'start' as const, y, c: clearance(X0 + 18, X0 + 68) };
		const [pref, other] = deltaRight ? [right, left] : [left, right];
		return pref.c > 13 || pref.c >= other.c ? pref : other;
	});
	const setA = (v: number) => (a = clamp(snap(v, 0.01), 0.3, 3.7));
	const setEps = (v: number) => (eps = clamp(snap(v, 0.01), 0.05, 0.8));
	const setDelta = (v: number) => (delta = clamp(snap(v, 0.005), 0.01, 1));

	// sample the graph in pieces (break the curve at the jump)
	const curve = $derived.by(() => {
		const segs: [number, number][][] = [[]];
		let prev = F(0);
		for (let i = 0; i <= 400; i++) {
			const x = (4 * i) / 400;
			const y = F(x);
			if (Math.abs(y - prev) > 0.3) segs.push([]);
			segs[segs.length - 1].push([sx(x), sy(y)]);
			prev = y;
		}
		return segs;
	});

	// the part of the graph over the δ-window, split into "inside the band" and "escaped".
	// Sampled finely, and right up to the edges of the (open) window, so a jump just
	// inside an edge is never missed.
	const windowPts = $derived.by(() => {
		let worst = 0;
		const lo = Math.max(0, a - delta);
		const hi = Math.min(4, a + delta);
		const n = Math.max(160, Math.ceil((hi - lo) / 0.002));
		let cur: [number, number][] = [];
		const runs: { ok: boolean; pts: [number, number][] }[] = [];
		let curOk: boolean | null = null;
		let prevY = F(lo);
		for (let i = 0; i <= n; i++) {
			const x = i === 0 ? lo + 1e-6 : i === n ? hi - 1e-6 : lo + ((hi - lo) * i) / n;
			const y = F(x);
			const ok = Math.abs(y - fa) < eps;
			worst = Math.max(worst, Math.abs(y - fa));
			// start a new run when the colour changes, or across the jump
			if (curOk === null || ok !== curOk || Math.abs(y - prevY) > 0.3) {
				if (cur.length) runs.push({ ok: curOk!, pts: cur });
				cur = [];
				curOk = ok;
			}
			cur.push([sx(x), sy(y)]);
			prevY = y;
		}
		if (cur.length) runs.push({ ok: curOk!, pts: cur });
		return { runs, worst, ok: worst < eps };
	});

	// the largest δ that works: walk out from a on each side to the first input whose
	// value leaves the band. The window is open, so δ may reach (just short of) it;
	// rounded down to the 0.005 grid δ moves on. Infinity if the graph never leaves.
	const bestDelta = $derived.by(() => {
		const h = 0.001;
		let reach = Infinity;
		for (const dir of [-1, 1]) {
			for (let k = 1; (k - 1) * h < reach; k++) {
				const x = a + dir * k * h;
				if (x < 0 || x > 4) break;
				if (Math.abs(F(x) - fa) >= eps) {
					// halve the last step again and again, to find where the graph leaves
					let near = (k - 1) * h;
					let far = k * h;
					for (let i = 0; i < 30; i++) {
						const m = (near + far) / 2;
						if (Math.abs(F(a + dir * m) - fa) >= eps) far = m;
						else near = m;
					}
					reach = Math.min(reach, far);
					break;
				}
			}
		}
		return reach === Infinity ? reach : Math.floor(reach / 0.005 + 1e-6) * 0.005;
	});

	function challenge() {
		eps = Math.max(0.05, Math.round(eps * 0.6 * 100) / 100);
	}
</script>

<div class="ed" bind:clientWidth={cw}>
	<Svg viewBox={narrow ? '0 0 400 374' : '0 0 600 374'} maxHeight={410} label={t('The graph of a function with a horizontal epsilon band around f(a) and a vertical delta window around a', 'نمودار یک تابع، با یک نوار افقی که از هر طرفِ f(a) به اندازهٔ اپسیلون جا دارد، و یک پنجرهٔ عمودی که از هر طرفِ a به اندازهٔ دلتا جا دارد')}>
		<!-- axes -->
		<line x1={X0} y1={Y0} x2={X1 + 8} y2={Y0} stroke="rgba(200,192,170,0.45)" stroke-width="1.4" marker-end="url(#arrow-dim)" />
		<line x1={X0} y1={Y0} x2={X0} y2={Y1 - 6} stroke="rgba(200,192,170,0.45)" stroke-width="1.4" marker-end="url(#arrow-dim)" />
		{#each [0, 1, 2, 3, 4] as k (k)}
			<line x1={sx(k)} y1={Y0} x2={sx(k)} y2={Y0 + 5} stroke="rgba(200,192,170,0.5)" />
			<text x={sx(k)} y={Y0 + 20} text-anchor="middle" class="t-ui">{k}</text>
		{/each}
		<!-- ε band -->
		<rect x={X0} y={bandTop} width={X1 - X0} height={bandBot - bandTop} fill="rgba(95,214,207,0.1)" />
		{#each [fa + eps, fa - eps] as edge (edge)}
			{#if sy(edge) >= Y1 && sy(edge) <= Y0}
				<line x1={X0} y1={sy(edge)} x2={X1} y2={sy(edge)} stroke="var(--teal)" stroke-dasharray="6 5" stroke-width="1.4" />
			{/if}
		{/each}
		<!-- δ window -->
		<rect x={winL} y={Y1} width={winR - winL} height={Y0 - Y1} fill="rgba(164,147,255,0.1)" />
		{#each [a - delta, a + delta] as edge (edge)}
			{#if edge >= 0 && edge <= 4}
				<line x1={sx(edge)} y1={Y1} x2={sx(edge)} y2={Y0} stroke="var(--violet)" stroke-dasharray="6 5" stroke-width="1.4" />
			{/if}
		{/each}
		<!-- the graph -->
		{#each curve as seg, i (i)}
			<polyline points={seg.map((p) => p.join(',')).join(' ')} fill="none" stroke="rgba(235,229,213,0.55)" stroke-width="2.2" />
		{/each}
		{#each windowPts.runs as run, i (i)}
			<polyline
				points={run.pts.map((p) => p.join(',')).join(' ')}
				fill="none"
				stroke={run.ok ? 'var(--green)' : 'var(--rose)'}
				stroke-width="4"
				stroke-linecap="round"
				filter="url(#glow)"
			/>
		{/each}
		{#if fn === 'jump'}
			<circle cx={sx(2)} cy={sy(F(1.9999))} r="4.5" fill="#0b1020" stroke="rgba(235,229,213,0.8)" stroke-width="1.6" />
			<circle cx={sx(2)} cy={sy(F(2))} r="4.5" fill="rgba(235,229,213,0.9)" />
		{/if}
		<!-- the point (a, f(a)) -->
		<line x1={sx(a)} y1={Y0} x2={sx(a)} y2={sy(fa)} stroke="rgba(244,215,156,0.4)" stroke-dasharray="2 4" />
		<line x1={X0} y1={sy(fa)} x2={sx(a)} y2={sy(fa)} stroke="rgba(244,215,156,0.4)" stroke-dasharray="2 4" />
		<circle cx={sx(a)} cy={sy(fa)} r="6.5" fill="url(#vertex-fill)" stroke="#060912" stroke-width="1.4" filter="url(#glow)" />
		<SvgTeX x={sx(a)} y={Y0 + 34} tex="a" color="var(--gold-bright)" size={16 * lk} w={30 * lk} h={22 * lk} />
		<SvgTeX x={X0 - 32} y={sy(fa)} tex="f(a)" color="var(--gold-bright)" size={15 * lk} w={46 * lk} h={22 * lk} />
		<SvgTeX
			x={epsLabel.x}
			y={epsLabel.y}
			tex={epsUp ? 'f(a)+\\varepsilon' : 'f(a)-\\varepsilon'}
			color="var(--teal)"
			size={13 * lk}
			w={80 * lk}
			h={20 * lk}
			anchor={epsLabel.anchor}
		/>
		<SvgTeX x={deltaX + (deltaRight ? 16 : -16)} y={Y1} tex={deltaRight ? 'a+\\delta' : 'a-\\delta'} color="var(--violet)" size={13 * lk} w={50 * lk} h={20 * lk} anchor={deltaRight ? 'start' : 'end'} />
		<!-- the three handles -->
		<Handle
			x={X0}
			y={epsY}
			r={7.5}
			color="var(--teal)"
			label={t('ε, the Sceptic’s tolerance: drag the edge of the band up or down, or use the arrow keys', 'ε، رواداریِ شکاک: لبهٔ نوار را بالا و پایین بکشید یا کلیدهای جهت‌دار را بزنید')}
			valuetext={`ε = ${eps.toFixed(2)}`}
			ondrag={([, py]) => setEps(Math.abs(uy(py) - fa))}
			onkey={(_, dy) => setEps(eps + (epsUp ? -dy : dy) * 0.01)}
		/>
		<Handle
			x={deltaX}
			y={Y1}
			r={7.5}
			color="var(--violet)"
			label={t('δ, your window: drag the edge of the window left or right, or use the arrow keys', 'δ، پنجرهٔ شما: لبهٔ پنجره را به چپ و راست بکشید یا کلیدهای جهت‌دار را بزنید')}
			valuetext={`δ = ${delta.toFixed(3)}`}
			ondrag={([px]) => setDelta(Math.abs(ux(px) - a))}
			onkey={(dx) => setDelta(delta + (deltaRight ? dx : -dx) * 0.005)}
		/>
		<Handle
			x={sx(a)}
			y={Y0}
			r={7.5}
			label={t('The point a: drag it along the x-axis, or use the arrow keys', 'نقطهٔ a: آن را روی محور افقی بکشید یا کلیدهای جهت‌دار را بزنید')}
			valuetext={`a = ${a.toFixed(2)}`}
			ondrag={([px]) => setA(ux(px))}
			onkey={(dx) => setA(a + dx * 0.01)}
		/>
	</Svg>
</div>
<div class="bar ui">
	<div class="row">
		<Segmented bind:value={fn} options={[
				{ value: 'smooth', label: t('Smooth', 'هموار') },
				{ value: 'jump', label: t('With a jump', 'با پرش') },
				{ value: 'steep', label: t('Steep but unbroken', 'تند، ولی بدون پرش') }
			]} label={t('Function', 'تابع')} />
		<Button variant="ghost" onclick={challenge}>{t('Sceptic: smaller ε!', 'شکاک: ε کوچک‌تر!')}</Button>
		<span class="vals nums" aria-hidden="true">
			<span><i class="a">a</i> = {a.toFixed(2)}</span>
			<span><i class="e">ε</i> = {eps.toFixed(2)}</span>
			<span><i class="d">δ</i> = {delta.toFixed(3)}</span>
		</span>
	</div>
	<p class="verdict" aria-live="polite">
		{#if isFa()}
			{#if windowPts.ok}
				<strong class="ok">این دور را بردید:</strong> هر ورودی‌ای که فاصله‌اش از <TeX tex="a" /> کمتر از <TeX tex={'\\delta'} /> باشد، خروجی‌اش هم فاصله‌ای کمتر از
				<TeX tex={'\\varepsilon'} /> با <TeX tex="f(a)" /> دارد.
			{:else}
				<strong class="no">این <TeX tex={'\\delta'} /> نشد:</strong> تکه‌ای از نمودار که در پنجره است از نوار بیرون می‌زند (صورتی).
			{/if}
			{#if bestDelta === Infinity}
				<span class="hint">اینجا هر <TeX tex={'\\delta'} />‌ای کار می‌کند: کلِ نمودار توی نوار می‌ماند.</span>
			{:else if bestDelta > 0}
				<span class="hint">بزرگ‌ترین <TeX tex={'\\delta'} />‌ای که اینجا کار می‌کند تقریباً <TeX tex={bestDelta.toFixed(3)} /> است.</span>
			{:else}
				<span class="hint bad">برای این <TeX tex={'\\varepsilon'} /> هیچ <TeX tex={'\\delta'} />‌ای کار نمی‌کند: هرقدر هم به <TeX tex="a" /> نزدیک شوید، نمودار باز هم می‌پرد. تابع در <TeX tex="a" /> پیوسته نیست.</span>
			{/if}
		{:else}
			{#if windowPts.ok}
				<strong class="ok">You win this round:</strong> every input within <TeX tex={'\\delta'} /> of <TeX tex="a" /> lands within
				<TeX tex={'\\varepsilon'} /> of <TeX tex="f(a)" />.
			{:else}
				<strong class="no">Not this <TeX tex={'\\delta'} />:</strong> part of the graph over the window escapes the band (shown in rose).
			{/if}
			{#if bestDelta === Infinity}
				<span class="hint">Any <TeX tex={'\\delta'} /> works here: the whole graph stays inside the band.</span>
			{:else if bestDelta > 0}
				<span class="hint">The largest <TeX tex={'\\delta'} /> that works here is about <TeX tex={bestDelta.toFixed(3)} />.</span>
			{:else}
				<span class="hint bad">No <TeX tex={'\\delta'} /> at all works for this <TeX tex={'\\varepsilon'} />: arbitrarily close to <TeX tex="a" /> the graph jumps away. The function is not continuous at <TeX tex="a" />.</span>
			{/if}
		{/if}
	</p>
</div>

<style>
	.ed {
		padding: 0.6rem 0.6rem 0;
	}
	.bar {
		padding: 0.85rem 1.2rem 1rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
		font-size: 0.85rem;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1rem;
		margin-bottom: 0.6rem;
	}
	.vals {
		direction: ltr;
		display: flex;
		gap: 1.1rem;
		margin-inline-start: auto;
		color: var(--ink-dim);
		white-space: nowrap;
	}
	.vals i {
		font-family: var(--font-body);
		font-size: 1.08em;
	}
	.vals .a {
		color: var(--gold-bright);
	}
	.vals .e {
		color: var(--teal);
	}
	.vals .d {
		color: var(--violet);
	}
	.verdict {
		margin: 0.2rem 0 0;
		color: var(--ink-dim);
		line-height: 1.55;
	}
	.ok {
		color: var(--green);
	}
	.no {
		color: var(--rose);
	}
	.hint {
		display: block;
		margin-top: 0.25rem;
		color: var(--ink-faint);
	}
	.hint.bad {
		color: var(--rose);
	}
	@container figure (max-width: 34rem) {
		.ed text.t-ui {
			font-size: 13px;
		}
	}
</style>
