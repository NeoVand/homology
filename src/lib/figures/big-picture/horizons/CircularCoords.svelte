<script lang="ts">
	// Figure: circular coordinates from cohomology. A noisy circle of points;
	// at a scale where the Rips complex has b₁ = 1, cohomology hands us an
	// integer cocycle α (a "fence"), least squares smooths it to the harmonic
	// cocycle ᾱ = α + δf, and θ = f mod 1 is an angle for every data point.
	// The smoothing slider shows α + s·δf and θ = s·f mod 1 for s from 0 to 1:
	// the jump, all of it on the fence at first, spreads round the whole loop.
	import { both } from '$lib/theme';
	import { isFa, num, t } from '$lib/i18n';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { ripsComplex, betti, generatingCocycle, circularCoordinate, loopData, goodScale } from './circular';

	let seed = $state(17);
	const points = $derived(loopData(seed));
	let r = $state(goodScale(loopData(17)) ?? 0.25);
	let root = $state(0);
	let smooth = $state(1);

	function newData() {
		seed += 1;
		r = goodScale(points) ?? r;
	}
	const K = $derived(ripsComplex(points, r));
	const B = $derived(betti(K));
	const ok = $derived(B[0] === 1 && B[1] === 1);
	const result = $derived.by(() => {
		if (!ok) return null;
		const alpha = generatingCocycle(K, root % points.length);
		if (!alpha) return null;
		const { f, bar } = circularCoordinate(K, alpha);
		// f is only known up to a constant; start it at 0 so that the plot starts at the fence
		const low = Math.min(...f);
		return { alpha, bar, f: f.map((x) => x - low) };
	});
	// the angles after a share `smooth` of the smoothing, and what is left on each edge
	const theta = $derived(result ? result.f.map((x) => (((smooth * x + 1e-9) % 1) + 1) % 1) : null);
	const jump = $derived(result ? result.alpha.map((a, i) => Math.abs(a + smooth * (result.bar[i] - a))) : []);
	const fenceSize = $derived(result ? result.alpha.filter((x) => x !== 0).length : 0);

	const S = 120;
	const C = 170;
	const X = (x: number) => C + x * S;
	const Y = (y: number) => C - y * S;
	const hue = (h: number) => both(`hsl(${Math.round(360 * h)}, 78%, 66%)`);
	const trueAngle = (p: [number, number]) => (Math.atan2(p[1], p[0]) / (2 * Math.PI) + 1) % 1;
</script>

<div class="cc">
	<div class="cols">
		<div>
			<Svg
				viewBox="10 22 320 292"
				maxHeight={380}
				label={t(
					'Data points scattered round a circle, with their Rips complex; the colour of a point shows the angle found for it from cohomology',
					'نقطه‌های نویزدار دورِ یک دایره، با همبافت ریپسشان؛ رنگِ هر نقطه زاویه‌ای را نشان می‌دهد که از کوهمولوژی برایش پیدا شده'
				)}
			>
				<!-- the Rips complex -->
				{#each K.simplices[2] ?? [] as tri, i (i)}
					<polygon points={tri.map((v) => `${X(points[v][0])},${Y(points[v][1])}`).join(' ')} class="tri" />
				{/each}
				{#each K.simplices[1] ?? [] as e, i (i)}
					<line x1={X(points[e[0]][0])} y1={Y(points[e[0]][1])} x2={X(points[e[1]][0])} y2={Y(points[e[1]][1])} class="edge" />
				{/each}
				<!-- the jump that each edge carries: rose, thicker for more -->
				{#if result}
					{#each K.simplices[1] ?? [] as e, i (i)}
						{#if jump[i] > 0.01}
							<line
								x1={X(points[e[0]][0])}
								y1={Y(points[e[0]][1])}
								x2={X(points[e[1]][0])}
								y2={Y(points[e[1]][1])}
								class="fence"
								stroke-width={0.8 + 2.6 * Math.min(1, jump[i])}
								opacity={Math.min(1, 0.16 + 0.95 * jump[i])}
							/>
						{/if}
					{/each}
				{/if}
				{#each points as p, i (i)}
					<circle cx={X(p[0])} cy={Y(p[1])} r="5.5" class="pt" style={theta ? `fill:${hue(theta[i])}` : ''} />
				{/each}
			</Svg>
		</div>
		<div class="plot">
			<Svg
				viewBox="4 8 292 298"
				maxHeight={330}
				label={t("For each point, the angle found from cohomology against its true angle", 'برای هر نقطه، زاویه‌ای که از کوهمولوژی پیدا شده در برابرِ زاویهٔ واقعی‌اش')}
			>
				<rect x="40" y="20" width="240" height="240" class="frame" />
				{#each [0.25, 0.5, 0.75] as g (g)}
					<line x1={40 + 240 * g} y1="20" x2={40 + 240 * g} y2="260" class="grid" />
					<line x1="40" y1={260 - 240 * g} x2="280" y2={260 - 240 * g} class="grid" />
				{/each}
				{#if theta}
					{#each points as p, i (i)}
						<circle cx={40 + 240 * trueAngle(p)} cy={260 - 240 * theta[i]} r="4.5" style="fill:{hue(theta[i])}" class="dot" />
					{/each}
				{:else}
					<text x="160" y="136" text-anchor="middle" class="axis">{t('no angle to be found', 'در این مقیاس')}</text>
					<text x="160" y="156" text-anchor="middle" class="axis">{t('at this scale', 'زاویه‌ای پیدا نمی‌شود')}</text>
				{/if}
				<text x="160" y="294" text-anchor="middle" class="axis">{t('true angle of the point (1 = a whole turn)', 'زاویهٔ واقعیِ نقطه (۱ یعنی یک دور کامل)')}</text>
				<SvgTeX x={20} y={140} tex={'\\theta'} size={18} color="var(--ink)" w={20} h={20} />
				<SvgTeX x={40} y={272} tex="0" size={12} color="var(--ink-dim)" w={16} h={14} />
				<SvgTeX x={280} y={272} tex="1" size={12} color="var(--ink-dim)" w={16} h={14} />
				<SvgTeX x={30} y={20} tex="1" size={12} color="var(--ink-dim)" w={16} h={14} />
			</Svg>
		</div>
	</div>
	<div class="readout ui" aria-live="polite">
		<span>{t('scale', 'مقیاس')} <TeX tex={`r = ${r.toFixed(2)}`} />{isFa() ? '،' : ':'} <TeX tex={`b_0 = ${B[0]},\\; b_1 = ${B[1]}`} /></span>
		{#if result}
			<span class="ok">
				{#if smooth < 0.02}
					{#if isFa()}
						قبل از هموار کردن: کلِ پرش روی {num(fenceSize)} یالِ پرچینِ <TeX tex={'\\alpha'} /> جمع شده و زاویهٔ همهٔ نقطه‌ها یکی است.
					{:else}
						Before smoothing: the whole jump sits on the {fenceSize} edges of the fence <TeX tex={'\\alpha'} />, and every point has the same angle.
					{/if}
				{:else if smooth < 0.98}
					{#if isFa()}
						وسطِ راه: پرشِ روی پرچین کوچک‌تر شده، بقیه‌اش روی یال‌های دیگر پخش شده، و زاویه‌ها دارند از هم باز می‌شوند.
					{:else}
						On the way: the jump at the fence has shrunk, the rest of it is spread over the other edges, and the angles are fanning out.
					{/if}
				{:else if isFa()}
					هموار شد: پرش یکدست دورِ حلقه پخش شده، و <TeX tex={'\\theta'} /> می‌گوید هر نقطه کجای دایره نشسته است. نقطه‌های نمودار یک نوارِ صاف می‌سازند که یک بار دور می‌زند.
				{:else}
					Smoothed: the jump is spread evenly round the loop, and <TeX tex={'\\theta'} /> tells where on the circle each point sits. In the plot the points form a straight band that wraps round once.
				{/if}
			</span>
		{:else if B[0] > 1}
			<span class="warn">{t('The complex is not yet connected: increase the scale.', 'همبافت هنوز همبند نیست: مقیاس را بیشتر کنید.')}</span>
		{:else}
			<span class="warn">
				{#if isFa()}
					در این مقیاس <TeX tex={`b_1 = ${B[1]}`} /> است؛ یعنی یک حلقهٔ تک نداریم که رویش زاویه بگذاریم. مقیاسِ دیگری را امتحان کنید.
				{:else}
					At this scale <TeX tex={`b_1 = ${B[1]}`} />, so there is no single loop to put angles on. Try another scale.
				{/if}
			</span>
		{/if}
	</div>
	<Controls>
		<Slider bind:value={smooth} min={0} max={1} step={0.01} label={t('Smoothing', 'هموار کردن')} format={(v) => t(`${Math.round(100 * v)}%`, `${num(Math.round(100 * v))}٪`)} />
		<Slider bind:value={r} min={0.04} max={0.42} step={0.01} label={t('Scale r (ball radius)', 'مقیاس r (شعاع گوی‌ها)')} format={(v) => v.toFixed(2)} />
		<Button variant="ghost" onclick={() => (root += 7)}>{t('Pick another cocycle', 'یک هم‌دورِ دیگر')}</Button>
		<Button variant="subtle" onclick={newData}>{t('New data', 'داده‌های جدید')}</Button>
	</Controls>
</div>

<style>
	.cc {
		padding-top: 0.8rem;
	}
	.cols {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		gap: 0.6rem 1rem;
		padding: 0 1rem;
		align-items: center;
	}
	@media (max-width: 640px) {
		.cols {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.tri {
		fill: rgba(116, 169, 255, 0.05);
	}
	.edge {
		stroke: rgba(191, 228, 255, 0.16);
		stroke-width: 1;
	}
	.fence {
		stroke: #f28db6;
		stroke-linecap: round;
	}
	.pt {
		fill: rgba(235, 229, 213, 0.75);
		stroke: rgba(6, 9, 18, 0.9);
		stroke-width: 1.2;
	}
	.frame {
		fill: rgba(5, 9, 18, 0.45);
		stroke: rgba(216, 178, 110, 0.25);
	}
	.grid {
		stroke: rgba(191, 228, 255, 0.07);
	}
	.axis {
		font-family: var(--font-ui);
		font-size: 12.5px !important;
		fill: var(--ink-dim) !important;
	}
	.dot {
		stroke: rgba(6, 9, 18, 0.8);
		stroke-width: 1;
	}
	.readout {
		display: grid;
		gap: 0.25rem;
		justify-items: center;
		text-align: center;
		font-size: 0.8rem;
		color: var(--ink-dim);
		padding: 0.4rem 1.2rem 0.7rem;
	}
	.ok {
		color: var(--ink);
		max-width: 42rem;
		min-height: 2.6em;
	}
	.warn {
		color: var(--amber);
	}
</style>
