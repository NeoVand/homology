<script lang="ts">
	// Figure 3.5.8 — a map of the room, dropped on the floor of that room. The map
	// shows the map lying on it, which shows the map lying on that, and so on; the
	// copies close in on the one spot that lies exactly on its own picture.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import { ShuffleIcon } from '$lib/icons';
	import { num, t } from '$lib/i18n';
	import { drop, dropFixed, keepInside, type Drop, type Pt } from './singular';

	const W = 480;
	const H = 320;
	const DEG = Math.PI / 180;

	let scale = $state(0.44);
	let turn = $state(28); // degrees
	let c = $state.raw<Pt>([70, -30]);
	let zoom = $state(0);

	const M = $derived<Drop>(keepInside({ scale, angle: turn * DEG, c }, W, H));
	const p = $derived(dropFixed(M));
	const copy = $derived(`translate(${M.c[0].toFixed(3)} ${M.c[1].toFixed(3)}) rotate(${turn}) scale(${scale})`);
	/** enough copies that the last one is a speck even when we have zoomed in */
	const DEPTH = $derived(Math.ceil(3 + Math.log(W / 2.5) / Math.log(1 / scale)));
	// zooming in by one map: turn back, grow, and bring the fixed point to the middle
	const camera = $derived.by(() => {
		const k = Math.pow(1 / scale, zoom);
		const e = Math.min(1, zoom) ** 2 * (3 - 2 * Math.min(1, zoom));
		return `translate(${(p[0] * (1 - e)).toFixed(3)} ${(p[1] * (1 - e)).toFixed(3)}) rotate(${(-turn * zoom).toFixed(3)}) scale(${k.toFixed(4)}) translate(${(-p[0]).toFixed(3)} ${(-p[1]).toFixed(3)})`;
	});
	const pin = $derived.by<Pt>(() => {
		const e = Math.min(1, zoom) ** 2 * (3 - 2 * Math.min(1, zoom));
		return [p[0] * (1 - e), p[1] * (1 - e)];
	});

	let svg = $state<SVGSVGElement>();
	let grab: Pt | null = null;
	function local(e: PointerEvent): Pt {
		const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg!.getScreenCTM()!.inverse());
		return [q.x, q.y];
	}
	function down(e: PointerEvent) {
		if (zoom > 0.02) return;
		const q = local(e);
		grab = [q[0] - M.c[0], q[1] - M.c[1]];
		(e.currentTarget as Element).setPointerCapture?.(e.pointerId);
		e.preventDefault();
	}
	function move(e: PointerEvent) {
		if (!grab) return;
		const q = local(e);
		c = keepInside({ ...M, c: [q[0] - grab[0], q[1] - grab[1]] }, W, H).c;
	}
	const up = () => (grab = null);
	function key(e: KeyboardEvent) {
		const d = ({ ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] } as Record<string, Pt>)[e.key];
		if (!d) return;
		e.preventDefault();
		c = keepInside({ ...M, c: [M.c[0] + d[0], M.c[1] + d[1]] }, W, H).c;
	}
	function again() {
		zoom = 0;
		scale = Math.round((0.3 + 0.24 * Math.random()) * 100) / 100;
		turn = Math.round(-170 + 340 * Math.random());
		c = keepInside({ scale, angle: turn * DEG, c: [(Math.random() - 0.5) * W, (Math.random() - 0.5) * H] }, W, H).c;
	}
	// a second point, to compare: what the middle of the map lies on, and what it shows
	const middle = $derived(drop(M, [0, 0]));
</script>

<!-- the room; `paper` draws it the way a map would -->
{#snippet room(paper: boolean)}
	<g class={paper ? 'paper' : 'floor'}>
		<rect x={-W / 2} y={-H / 2} width={W} height={H} rx="4" class="ground" />
		{#each [1, 2, 3, 4, 5, 6, 7] as i (i)}
			<line x1={-W / 2} x2={W / 2} y1={-H / 2 + i * 40} y2={-H / 2 + i * 40} class="plank" />
		{/each}
		<!-- rug -->
		<ellipse cx="20" cy="36" rx="98" ry="66" class="rug" />
		<ellipse cx="20" cy="36" rx="78" ry="49" class="rugline" />
		<!-- bed -->
		<rect x="-228" y="-148" width="96" height="148" rx="8" class="bed" />
		<rect x="-218" y="-140" width="76" height="32" rx="8" class="pillow" />
		<path d="M -228 -78 H -132" class="ink" />
		<!-- desk, with a chair and a lamp -->
		<rect x="104" y="-152" width="128" height="52" rx="4" class="desk" />
		<circle cx="168" cy="-76" r="17" class="chair" />
		<circle cx="212" cy="-132" r="10" class="lamp" />
		<!-- shelf -->
		<rect x="-72" y="-154" width="126" height="22" rx="2" class="desk" />
		<path d="M -54 -154 v 22 M -36 -154 v 22 M -10 -154 v 22 M 14 -154 v 22 M 34 -154 v 22" class="ink" />
		<!-- plants -->
		<g transform="translate(204 122)">
			{#each [0, 60, 120, 180, 240, 300] as a (a)}
				<ellipse cx="0" cy="-15" rx="7" ry="15" transform="rotate({a})" class="leaf" />
			{/each}
		</g>
		<!-- door -->
		<path d="M -150 160 v -66 a 66 66 0 0 1 66 66 Z" class="door" />
		<!-- a round stool -->
		<circle cx="-172" cy="62" r="20" class="chair" />
		<rect x={-W / 2} y={-H / 2} width={W} height={H} rx="4" class="wall" />
	</g>
{/snippet}
{#snippet copies(k: number)}
	<g transform={copy}>
		{@render room(true)}
		{#if k > 1}{@render copies(k - 1)}{/if}
	</g>
{/snippet}

<div class="floorplan">
	<Svg
		bind:svg
		viewBox="-250 -170 500 340"
		maxHeight={430}
		label={t('A room seen from above, with a small map of the same room lying on its floor', 'اتاقی که از بالا می‌بینیم، با نقشهٔ کوچکی از همان اتاق که کفِ آن افتاده است')}
		onpointermove={move}
		onpointerup={up}
	>
		<defs>
			<clipPath id="mf-view"><rect x="-250" y="-170" width="500" height="340" rx="10" /></clipPath>
		</defs>
		<g clip-path="url(#mf-view)">
			<g transform={camera}>
				{@render room(false)}
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<g
					class="map"
					class:still={zoom > 0.02}
					role="button"
					tabindex="0"
					aria-label={t('the map: drag it, or use the arrow keys', 'نقشه: آن را بکشید یا از کلیدهای جهت‌دار استفاده کنید')}
					onpointerdown={down}
					onkeydown={key}
				>
					{@render copies(DEPTH)}
				</g>
			</g>
			<circle cx={pin[0]} cy={pin[1]} r="13" class="ring" />
			<circle cx={pin[0]} cy={pin[1]} r="3.4" class="pin" />
		</g>
	</Svg>
	<p class="said" aria-live="polite">
		{#if zoom > 0.02}
			{t(
				'Map upon map upon map, and all of them agree about one spot: there the map lies exactly on the place it shows.',
				'نقشه روی نقشه روی نقشه، و همه سرِ یک نقطه هم‌نظرند: آنجا نقشه دقیقاً روی همان جایی افتاده که نشانش می‌دهد.'
			)}
		{:else if Math.hypot(middle[0] - p[0], middle[1] - p[1]) < 6}
			{t(
				'Just now the spot is the middle of the map, lying on the middle of the room.',
				'فعلاً آن نقطه وسطِ نقشه است، که درست روی وسطِ اتاق افتاده.'
			)}
		{:else}
			{t(
				'Drag the map, turn it, take a smaller one. The marked spot moves, but it is always there, and with a flat map there is only one.',
				'نقشه را بکشید، بچرخانید، یکی کوچک‌تر بردارید. نقطه‌ای که علامت زده‌ایم جابه‌جا می‌شود، ولی همیشه هست؛ و تا وقتی نقشه صاف باشد، فقط یکی است.'
			)}
		{/if}
	</p>
</div>
<Controls>
	<Slider bind:value={turn} min={-180} max={180} step={1} label={t('Turn', 'چرخش')} format={(v) => num(v) + '°'} />
	<Slider bind:value={scale} min={0.25} max={0.55} step={0.01} label={t('Size', 'اندازه')} format={(v) => num(Math.round(100 * v)) + t('%', '٪')} />
	<Button icon={ShuffleIcon} onclick={again}>{t('Drop it again', 'دوباره بیندازید')}</Button>
	<Timeline bind:value={zoom} max={3} from={t('the room', 'اتاق')} to={t('closer', 'نزدیک‌تر')} label={t('Zooming in on the fixed point', 'نزدیک شدن به نقطهٔ ثابت')} duration={6} />
</Controls>

<style>
	.floorplan {
		padding: 0.8rem 0.8rem 0;
	}
	.floorplan :global(svg) {
		touch-action: none;
	}
	.ground {
		fill: var(--day, #dfe5f3) var(--night, #161d38);
	}
	.plank {
		stroke: rgba(150, 170, 230, 0.13);
		stroke-width: 1;
	}
	.rug {
		fill: rgba(143, 124, 247, 0.32);
	}
	.rugline {
		fill: none;
		stroke: rgba(190, 178, 255, 0.6);
		stroke-width: 2;
	}
	.bed {
		fill: #2c4d86;
	}
	.pillow {
		fill: #a9c4ee;
	}
	.desk {
		fill: #8a6238;
	}
	.chair {
		fill: #a35274;
	}
	.lamp {
		fill: #f4d79c;
	}
	.leaf {
		fill: #4c9a72;
	}
	.door {
		fill: rgba(235, 229, 213, 0.09);
		stroke: rgba(235, 229, 213, 0.55);
		stroke-width: 1.6;
	}
	.ink {
		fill: none;
		stroke: rgba(10, 14, 28, 0.6);
		stroke-width: 1.6;
	}
	.wall {
		fill: none;
		stroke: rgba(235, 229, 213, 0.75);
		stroke-width: 3;
	}
	/* the same room as printed on the map: paper, so */
	/* same by day */
	.paper .ground {
		fill: #efe4c9;
	}
	.paper .plank {
		stroke: rgba(120, 96, 50, 0.18);
	}
	.paper .rug {
		fill: #cbbdf0;
	}
	.paper .rugline {
		stroke: #8b78cf;
	}
	.paper .bed {
		fill: #9cbce8;
	}
	.paper .pillow {
		fill: #e8f0fb;
	}
	.paper .desk {
		fill: #d2a56c;
	}
	.paper .chair {
		fill: #e3a0bb;
	}
	.paper .lamp {
		fill: #f0c152;
	}
	.paper .leaf {
		fill: #86bf9b;
	}
	.paper .door {
		fill: rgba(90, 70, 40, 0.1);
		stroke: #6a5433;
	}
	.paper .ink {
		stroke: rgba(70, 52, 24, 0.65);
	}
	.paper .wall {
		stroke: #54421f;
		stroke-width: 4;
	}
	/* /same by day */
	.map {
		cursor: grab;
		filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.55));
	}
	.map:active {
		cursor: grabbing;
	}
	.map.still {
		cursor: default;
		filter: none;
	}
	.ring {
		fill: none;
		stroke: #e2407f;
		stroke-width: 2.6;
		pointer-events: none;
	}
	.pin {
		fill: #e2407f;
		stroke: #fff;
		stroke-width: 1.2;
		pointer-events: none;
	}
	.said {
		margin: 0.4rem auto 0.6rem;
		max-width: 36rem;
		min-height: 3.1em;
		padding: 0 0.6rem;
		text-align: center;
		font-size: 0.92rem;
		line-height: 1.55;
		color: var(--ink-dim);
	}
</style>
