<script lang="ts">
	// Why the skin of a ball is 4πR² (from the fifth film): a ring of the ball covers as much as the ring of the same height on the cylinder
	// around it. Higher up it is shorter around, but it leans more, by exactly the same factor.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { num, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';

	let view = $state<'one' | 'all'>('one');
	let z = $state(0.62);
	let W = $state(760);
	const narrow = $derived(W < 600);

	const [E, TAU, HALF] = [0.3, 2 * Math.PI, 0.1]; // the eye looks down a little; half the height of a ring
	const [ce, se] = [Math.cos(E), Math.sin(E)];
	const u = $derived(narrow ? Math.min(W / 3.1, 118) : Math.min(W / 5.6, 135)); // the radius of the ball in the left picture
	const PH = $derived(2.75 * u);
	const H = $derived(narrow ? PH + (view === 'one' ? 1.95 * u + 34 : 1.35 * u + 30) : PH);
	const cx = $derived(narrow ? W / 2 : W * 0.27);
	const cy = $derived(PH / 2);

	type P = [number, number];
	const f = (p: P) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
	/** a point at the height z, r away from the axis, turned by a (0 is towards the reader) */
	const at = (r: number, h: number, a: number): P => [cx + u * r * Math.sin(a), cy - u * (h * ce - r * Math.cos(a) * se)];
	const rho = (h: number) => Math.sqrt(Math.max(0, 1 - h * h));
	/** how far round one can see the ball at the height h */
	const rim = (h: number) => Math.acos(Math.max(-1, Math.min(1, (-h * se) / Math.max(1e-6, rho(h) * ce))));
	const run = (a: number, b: number, n = 40) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
	const poly = (p: P[], close = true) => `M ${p.map(f).join(' L ')}${close ? ' Z' : ''}`;
	/** the part of a ring of the ball that can be seen, or the one behind */
	function onBall(a: number, b: number, front: boolean): string {
		const edge = (h: number, s: number) => at(rho(h), h, front ? s * rim(h) : Math.PI + s * (Math.PI - rim(h)));
		const arc = (h: number, s: number) => run(-s, s).map((q) => (front ? at(rho(h), h, q * rim(h)) : at(rho(h), h, Math.PI + q * (Math.PI - rim(h)))));
		return poly([...arc(a, 1), ...run(a, b, 8).map((h) => edge(h, 1)), ...arc(b, -1), ...run(b, a, 8).map((h) => edge(h, -1))]);
	}
	/** its outline: the two circles as far as one sees them, and the rim of the ball between them */
	function outline(a: number, b: number, front: boolean): string {
		const circle = (h: number) => {
			const s = front ? rim(h) : Math.PI - rim(h);
			return s < 0.01 || rho(h) < 0.01
				? ''
				: poly(
						run(-s, s, 60).map((q) => at(rho(h), h, front ? q : Math.PI + q)),
						false
					);
		};
		const seen = run(a, b, 12).filter((h) => rim(h) > 0.01 && rim(h) < Math.PI - 0.01);
		const side = (s: number) =>
			seen.length > 1
				? poly(
						seen.map((h) => at(rho(h), h, s * rim(h))),
						false
					)
				: '';
		return [circle(a), circle(b), side(1), side(-1)].join(' ');
	}
	const onWall = (a: number, b: number, front: boolean) => {
		const [p, q] = front ? [-Math.PI / 2, Math.PI / 2] : [Math.PI / 2, (3 * Math.PI) / 2];
		return poly([...run(p, q).map((s) => at(1, a, s)), ...run(q, p).map((s) => at(1, b, s))]);
	};
	const arcOf = (h: number, p: number, q: number) =>
		poly(
			run(p, q).map((s) => at(1, h, s)),
			false
		);
	const rings = $derived(
		view === 'one'
			? [[z - HALF, z + HALF]]
			: run(-1, 1, 10)
					.slice(0, -1)
					.map((a) => [a, a + 2 * HALF])
	);
	const shade = (i: number) => (view === 'one' ? '' : i % 2 ? ' odd' : '');

	// the picture on the right: the section through the axis, a quarter of it
	const w2 = $derived(narrow ? 1.62 * u : Math.min(1.75 * u, W * 0.33));
	const ox = $derived(narrow ? W / 2 - w2 / 2 - 8 : W * 0.61);
	const oy = $derived(narrow ? PH + w2 + 18 : cy + w2 / 2);
	const s2 = (x: number, h: number): P => [ox + w2 * x, oy - w2 * h];
	const a = $derived(Math.asin(z)); // how far up the radius points
	const foot = $derived(s2(rho(z), z));
	const D = 0.3; // the small triangle, enlarged
	const small = $derived.by(() => {
		// along the ring from its lower to its upper edge: the direction (-z, rho)
		const k = D / Math.max(rho(z), 0.35);
		const [dx, dy] = [(-z * k) / 2, (rho(z) * k) / 2];
		return [s2(rho(z) - dx, z - dy), s2(rho(z) + dx, z + dy), s2(rho(z) - dx, z + dy)] as P[];
	});
	const mid = (p: P, q: P): P => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
	// the cylinder rolled out
	const flat = $derived.by(() => {
		const w = narrow ? Math.min(W - 70, 3.05 * u) : Math.min(W * 0.4, 2.6 * u);
		const h = w / Math.PI;
		return { w, h, x: narrow ? (W - w) / 2 + 12 : W * 0.55, y: narrow ? PH + 6 : cy - h / 2 };
	});

	const eq = $derived(view === 'one' ? '\\(\\bdy{2\\pi\\rho}\\cdot\\cyc{s} = 2\\pi\\rho\\cdot\\cyc{\\tfrac{R}{\\rho}\\,h} = 2\\pi R\\cdot h\\)' : '\\(2\\pi R\\cdot 2R = 4\\pi R^2\\)');
	const two = (x: number) => num(x.toFixed(2));
	const sub = $derived(
		view === 'all'
			? t(
					'Ring by ring the ball covers as much as the cylinder, and the cylinder can be rolled out.',
					'حلقه به حلقه، پوستِ توپ درست به اندازهٔ استوانه است، و استوانه را می‌شود باز کرد و پهن کرد.'
				)
			: z < 0.02
				? t('In the middle the two rings lie on each other.', 'در وسط، دو حلقه روی هم می‌افتند.')
				: t(
						`The ring on the ball is only ${two(rho(z))} times as long as the one on the cylinder, but ${two(1 / rho(z))} times as wide.`,
						`طولِ حلقهٔ روی توپ فقط ${two(rho(z))} برابرِ حلقهٔ روی استوانه است، ولی پهنایش ${two(1 / rho(z))} برابر است.`
					)
	);
</script>

<div class="pic" bind:clientWidth={W} style="height:{H}px">
	<Svg
		viewBox="0 0 {W} {H}"
		maxHeight={H}
		label={t('A ball inside a cylinder; a ring of the ball and the ring of the cylinder at the same height', 'توپی داخلِ یک استوانه؛ یک حلقه از توپ و حلقه‌ای از استوانه در همان ارتفاع')}
	>
		<defs>
			<radialGradient id="ball-skin" cx="0.36" cy="0.3" r="0.8">
				<stop offset="0" class="lit" />
				<stop offset="1" class="dark" />
			</radialGradient>
		</defs>
		<!-- the back of the cylinder, then the ball, then the front of the cylinder -->
		<path d={onWall(-1, 1, false)} class="wall" />
		{#each rings as [p, q], i (i)}<path d={onWall(p, q, false)} class="ring wall-ring back{shade(i)}" />{/each}
		<path d={arcOf(-1, Math.PI / 2, (3 * Math.PI) / 2)} class="rim back" />
		<circle {cx} {cy} r={u} fill="url(#ball-skin)" class="ball" />
		{#if view === 'one'}<path d={onBall(rings[0][0], rings[0][1], false)} class="fill back" /><path d={outline(rings[0][0], rings[0][1], false)} class="edge back" />{/if}
		{#each rings as [p, q], i (i)}<path d={onBall(p, q, true)} class="fill{shade(i)}" /><path d={outline(p, q, true)} class="edge" />{/each}
		{#each rings as [p, q], i (i)}<path d={onWall(p, q, true)} class="ring wall-ring{shade(i)}" />{/each}
		<path d={arcOf(1, 0, TAU)} class="rim" />
		<path d={arcOf(-1, -Math.PI / 2, Math.PI / 2)} class="rim" />
		<path d="M {f(at(1, -1, Math.PI / 2))} L {f(at(1, 1, Math.PI / 2))} M {f(at(1, -1, -Math.PI / 2))} L {f(at(1, 1, -Math.PI / 2))}" class="rim" />

		{#if view === 'one'}
			<path d="M {f(s2(0, 1.02))} L {f(s2(0, 0))} L {f(s2(1, 0))}" class="axis" />
			<path d="M {f(s2(1, 0))} A {w2} {w2} 0 0 0 {f(s2(0, 1))}" class="section" />
			<path d="M {f(s2(1, 0))} L {f(s2(1, 1.02))}" class="cyl" />
			<path d={poly([s2(0, 0), foot, s2(0, z)])} class="tri" />
			<path d={poly(small)} class="tri" />
			<path d="M {f(s2(0, z))} L {f(foot)}" class="line teal" />
			<path d="M {f(s2(0, 0))} L {f(foot)}" class="line gold" />
			<path d="M {f(small[0])} L {f(small[1])}" class="line gold thick" />
			<path d="M {f(small[0])} L {f(small[2])}" class="line teal thick" />
			<path d="M {f(s2(1, z - D / 2))} L {f(s2(1, z + D / 2))}" class="line teal thick" />
			<SvgTeX x={mid(s2(0, z), foot)[0]} y={foot[1] + (z > 0.7 ? 15 : -15)} tex="\rho" size={19} color="var(--teal)" w={26} />
			<SvgTeX x={mid(s2(0, 0), foot)[0] + 13 * Math.sin(a)} y={z < 0.3 ? s2(0, 0)[1] + 14 : mid(s2(0, 0), foot)[1] + 13} tex="R" size={19} color="var(--gold-bright)" w={26} />
			<SvgTeX x={small[1][0] - 13 * rho(z)} y={small[1][1] - 13 * z} tex="s" size={19} color="var(--gold-bright)" w={22} />
			<SvgTeX x={s2(1, z)[0] + 15} y={s2(1, z)[1]} tex="h" size={19} color="var(--teal)" w={22} />
		{:else}
			{#each rings as [p], i (i)}
				<rect x={flat.x} y={flat.y + flat.h * (0.5 - (p + 2 * HALF) / 2)} width={flat.w} height={flat.h * HALF} class="ring wall-ring{shade(i)}" />
			{/each}
			<rect x={flat.x} y={flat.y} width={flat.w} height={flat.h} class="rim" />
			<SvgTeX x={flat.x + flat.w / 2} y={flat.y + flat.h + 18} tex="2\pi R" size={19} color="var(--ink)" />
			<SvgTeX x={flat.x - 20} y={flat.y + flat.h / 2} tex="2R" size={19} color="var(--ink)" w={34} />
		{/if}
	</Svg>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(eq)}</div>
	<div class="sub">{sub}</div>
</div>
<Controls>
	<Segmented
		bind:value={view}
		label={t('Show', 'نشان بده')}
		options={[
			{ value: 'one', label: t('One ring', 'یک حلقه') },
			{ value: 'all', label: t('All of them', 'همهٔ حلقه‌ها') }
		]}
	/>
	{#if view === 'one'}<Slider bind:value={z} min={0} max={0.88} step={0.01} label={t('How far up', 'چقدر بالا')} format={(v) => `${num(Math.round(v * 100))}%`} />{/if}
</Controls>

<style>
	.pic {
		direction: ltr;
		margin: 0.8rem 0 0;
	}
	path,
	circle,
	rect {
		vector-effect: non-scaling-stroke;
	}
	.lit {
		stop-color: color-mix(in srgb, var(--violet) 34%, var(--panel-solid));
	}
	.dark {
		stop-color: color-mix(in srgb, var(--violet) 9%, var(--panel-solid));
	}
	.ball {
		stroke: color-mix(in srgb, var(--violet) 70%, transparent);
		stroke-width: 1.4;
	}
	.wall {
		fill: color-mix(in srgb, var(--blue) 7%, transparent);
	}
	.rim {
		fill: none;
		stroke: color-mix(in srgb, var(--blue) 75%, transparent);
		stroke-width: 1.4;
	}
	.rim.back {
		stroke-dasharray: 2 5;
	}
	.ring {
		stroke-width: 1.3;
	}
	.fill {
		fill: color-mix(in srgb, var(--gold) 62%, transparent);
	}
	.edge {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 1.3;
	}
	.wall-ring {
		fill: color-mix(in srgb, var(--teal) 26%, transparent);
		stroke: var(--teal);
	}
	.odd.fill {
		fill: color-mix(in srgb, var(--gold) 22%, transparent);
	}
	.odd.wall-ring {
		fill: color-mix(in srgb, var(--teal) 7%, transparent);
	}
	.ring.back,
	.edge.back,
	.fill.back {
		stroke-dasharray: 2 4;
		stroke-opacity: 0.75;
		fill-opacity: 0.25;
	}
	.axis {
		fill: none;
		stroke: var(--ink-faint);
		stroke-width: 1.2;
	}
	.section {
		fill: none;
		stroke: color-mix(in srgb, var(--violet) 85%, transparent);
		stroke-width: 2;
	}
	.cyl {
		stroke: color-mix(in srgb, var(--blue) 80%, transparent);
		stroke-width: 2;
	}
	.tri {
		fill: color-mix(in srgb, var(--gold) 14%, transparent);
	}
	.line {
		fill: none;
		stroke-width: 2;
		stroke-linecap: round;
	}
	.thick {
		stroke-width: 4;
	}
	.teal {
		stroke: var(--teal);
	}
	.gold {
		stroke: var(--gold-bright);
	}
	.readout {
		text-align: center;
		padding: 0.2rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.12rem;
		color: var(--ink);
	}
	.sub {
		margin-top: 0.35rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		min-height: 1.5em;
		text-wrap: balance;
	}
	@container (max-width: 480px) {
		.sub {
			min-height: 3.1em;
		}
	}
</style>
