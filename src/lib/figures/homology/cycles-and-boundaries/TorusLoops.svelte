<script lang="ts">
	// Figure 3.1.6 — loops on a torus. A small loop bounds a disk (teal) and can
	// shrink away; the meridian, the longitude and every (p, q) loop with
	// p and q coprime bound nothing: cutting along them leaves the torus in one
	// piece, which opens as in the first film. If g = gcd(p, q) > 1 the loop runs
	// g times around a simpler one, and mod 2 only the parity of g counts. A loop
	// can also be drawn as one line that finds its way round (the film again).
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { glassMesh, glowPoint, glowTube, growTube, faceMaterial, color, setGlowFade } from '$lib/three/materials';
	import { clamp, ease, lin, seg } from '$lib/three/motion';
	import { torus, surfaceGeometry, SurfaceCurve, surfaceNormal } from '$lib/three/surfaces';
	import { patchGeometry, fitOnNarrow } from './three-extras';
	import { clearOfTorus, CutOpen, drawn, OpenTorus, wander } from './openTorus';
	import { gcd } from './graphs';
	import { isFa, num, t } from '$lib/i18n';
	import type * as THREE_NS from 'three';

	type Kind = 'small' | 'meridian' | 'longitude' | 'diag' | 'pq';
	let kind = $state<Kind>('meridian');
	let p = $state(2);
	let q = $state(3);
	let cut = $state(false);

	// the (p, q) actually drawn for each kind: p turns around the hole, q around the tube
	const pq = $derived<[number, number]>(
		kind === 'meridian' ? [0, 1] : kind === 'longitude' ? [1, 0] : kind === 'diag' ? [1, 1] : kind === 'pq' ? [p, q] : [0, 0]
	);
	const g = $derived(gcd(pq[0], pq[1]));
	const degenerate = $derived(kind === 'pq' && p === 0 && q === 0);
	/** the loop once round, without the repetition */
	const prim = $derived<[number, number]>(g ? [pq[0] / g, pq[1] / g] : [0, 0]);
	const cancels = $derived(g > 0 && g % 2 === 0);
	const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
	const bar = (n: number) => (n === 0 ? 'صفر بار' : `${num(n)} بار`);

	interface Api {
		show(kind: Kind, p: number, q: number, cut: boolean): void;
		draw(): void;
	}
	let api = $state.raw<Api | null>(null);

	/** the line on its way: how many times it has been round the hole and round the tube, or null */
	let laps = $state<[number, number] | null>(null);
	/** the last counts, kept while they fade */
	let seen = $state<[number, number]>([0, 0]);
	$effect(() => {
		if (laps) seen = laps;
	});

	const U0 = 0.14;
	const V0 = 0.25;
	const R = 1.6;
	const r = 0.62;
	const LIFT = 0.016;

	function setup(ctx: SceneContext) {
		const { scene, THREE, invalidate, onFrame, reducedMotion } = ctx;
		fitOnNarrow(ctx, 1.55);
		const f = torus(R, r);
		const geo = surfaceGeometry(f, 180, 72);
		const glass = glassMesh(geo, { opacity: 0.8, grid: [48, 16] });
		scene.add(glass);

		// small loop: a family of shrinking loops (built once), plus the disk it bounds
		const du = 0.034;
		const dv = 0.088;
		const FRAMES = 28;
		const small: THREE_NS.Group[] = [];
		for (let k = 0; k < FRAMES; k++) {
			const s = 1 - (k / (FRAMES - 1)) * 0.94;
			const curve = new SurfaceCurve(f, (a) => [U0 + s * du * Math.cos(2 * Math.PI * a), V0 + s * dv * Math.sin(2 * Math.PI * a)], 0.016);
			const tube = glowTube(curve, { color: 'teal', closed: true, radius: 0.026 - 0.008 * (k / FRAMES), segments: 96 });
			tube.visible = false;
			small.push(tube);
			scene.add(tube);
		}
		const disk = new THREE.Mesh(patchGeometry(f, U0, V0, du, dv, 0.009), faceMaterial('teal', 0.5));
		disk.renderOrder = 4;
		scene.add(disk);
		// the "hole" left behind when the disk is lifted off (cut mode)
		const holeMat = new THREE.MeshBasicMaterial({ color: color(0x03050b), transparent: true, opacity: 0.92, depthWrite: false, side: THREE.DoubleSide });
		const hole = new THREE.Mesh(patchGeometry(f, U0, V0, du, dv, 0.006), holeMat);
		hole.renderOrder = 3;
		scene.add(hole);
		const lifted = new THREE.Group();
		const liftedDisk = new THREE.Mesh(patchGeometry(f, U0, V0, du, dv, 0.009), faceMaterial('teal', 0.6));
		const liftedRim = glowTube(
			new SurfaceCurve(f, (a) => [U0 + du * Math.cos(2 * Math.PI * a), V0 + dv * Math.sin(2 * Math.PI * a)], 0.016),
			{ color: 'teal', closed: true, radius: 0.022, segments: 96 }
		);
		lifted.add(liftedDisk, liftedRim);
		const nrm = surfaceNormal(f, U0, V0, new THREE.Vector3()).multiplyScalar(f.normalSign ?? 1); // outwards
		scene.add(lifted);

		lifted.visible = hole.visible = false;

		// essential loops, and the torus cut open along each, built on demand and cached
		interface Line {
			tube: THREE_NS.Group;
			curve: SurfaceCurve;
			open?: OpenTorus;
		}
		const lines = new Map<string, Line>();
		const lineFor = (pp: number, qq: number): Line => {
			const k = `${pp},${qq}`;
			if (!lines.has(k)) {
				const curve = new SurfaceCurve(f, (a) => [U0 + pp * a, V0 + qq * a], LIFT);
				curve.arcLengthDivisions = 200 * (pp + qq);
				const tube = glowTube(curve, { color: 'rose', closed: true, radius: 0.026, segments: 160 * (pp + qq) });
				tube.visible = false;
				lines.set(k, { tube, curve });
				scene.add(tube);
			}
			return lines.get(k)!;
		};
		const openFor = (pp: number, qq: number): OpenTorus => {
			const line = lineFor(pp, qq);
			if (!line.open) {
				line.open = new OpenTorus(new CutOpen(R, r, pp, qq, U0, V0), { color: 'rose', radius: 0.026, lift: LIFT, opacity: 0.8, grid: [48, 16] });
				line.open.group.visible = false;
				scene.add(line.open.group);
			}
			return line.open;
		};

		// the light on the tip of a line that is being drawn: never cut by a rim, it dims as a whole behind the glass
		const light = glowPoint([0, 0, 0], { color: 'rose', size: 0.05, halo: 8, xray: 0 });
		for (const m of light.children) ((m as THREE_NS.Mesh).material as THREE_NS.Material).depthTest = false;
		light.visible = false;
		scene.add(light);

		type What = { kind: Kind; p: number; q: number };
		/** '' for no loop at all, 's' for the small one, else the loop once round */
		const name = (w: What) => (w.kind === 'small' ? 's' : w.p || w.q ? `${w.p / gcd(w.p, w.q)},${w.q / gcd(w.p, w.q)}` : '');
		let want: What & { cut: boolean } = { kind, p: pq[0], q: pq[1], cut };
		let now: What = want;
		let here = 1; // how much of the loop is there, 0 to 1
		let opened = cut ? 1 : 0; // how far the cut has opened (or the disk has been lifted), 0 to 1
		let shrink = 0; // the clock of the small loop
		let pen = -1; // the clock of the line being drawn, or -1
		let after = 0; // how long the line has been finished
		let order = false; // the reader has asked for the line
		let still = false; // the line stays as it was drawn, until something else is asked for
		let fresh = false; // the drawn line does not belong to what is asked for now

		/** One thing after the other: close, let the old loop go, bring the new one, open. True if anything moved. */
		function step(dt: number): boolean | void {
			const go = (x: number, to: number, seconds: number) => (reducedMotion ? to : x < to ? Math.min(to, x + dt / seconds) : Math.max(to, x - dt / seconds));
			const other = name(want) !== name(now);
			const redo = other || order || ((still || pen >= 0) && (want.cut || fresh));
			if (redo) {
				if (opened > 0) return ((opened = go(opened, 0, 1.4)), true);
				if (here > 0) return ((here = go(here, 0, 0.3)), true);
				now = want;
				[pen, still, fresh, shrink, after] = [-1, false, false, 0, 0];
				laps = null;
				if (order && name(now) !== '' && now.kind !== 'small') {
					pen = 0;
					here = 1;
				}
				order = false;
				return true;
			}
			now = want; // (the same loop, perhaps wound another number of times)
			if (pen >= 0) {
				const winding = now.p + now.q;
				const seconds = winding <= 2 ? 2.6 : 10 * Math.pow(Math.hypot(now.p * R, now.q * r) / Math.hypot(2 * R, 3 * r), 0.6);
				if (pen < 1) return ((pen = go(pen, 1, seconds)), true);
				still = true;
				if (after < 0.7) return ((after += reducedMotion ? 1 : dt), true);
				pen = -1;
				return true;
			}
			if (here < 1) return ((here = go(here, 1, 0.4)), true);
			if (now.kind === 'small') {
				// the disk is lifted off when the loop is back at its rim
				if (want.cut && size(shrink) > 0) {
					shrink = shrink < 2.4 ? go(shrink, 0.5, 0.35) : go(shrink, T, 0.6);
					if (shrink === T || reducedMotion) shrink = 0;
					return true;
				}
				const was = opened;
				opened = go(opened, want.cut ? 1 : 0, 1.3);
				if (opened > 0) shrink = 0;
				else if (!want.cut && !reducedMotion) shrink = (shrink + dt) % T;
				if (want.cut || was !== opened) return was !== opened;
				return reducedMotion ? false : undefined; // it goes on for ever: ambient motion
			}
			if (name(now) === '') return false;
			const was = opened;
			opened = go(opened, want.cut ? 1 : 0, want.cut ? 3 : 1.8);
			return was !== opened;
		}
		/** the small loop: how far it has shrunk at a moment of its clock */
		const T = 3.6;
		const size = (x: number) => (x < 0.5 ? 0 : x < 2.4 ? ease((x - 0.5) / 1.9) : x < 3 ? 1 : 1 - ease((x - 3) / 0.6));

		const tip = new THREE.Vector3();
		function paint() {
			const w = name(now);
			const isSmall = w === 's';
			const g = w && !isSmall ? gcd(now.p, now.q) : 1;
			const x = ease(opened);
			const k = ease(here);
			// the small loop, its disk, and the disk lifted off
			small.forEach((l) => (l.visible = false));
			if (isSmall && opened === 0) setGlowFade(small[Math.round(size(shrink) * (FRAMES - 1))], k);
			setGlowFade(disk, isSmall && opened === 0 ? k : 0);
			lifted.visible = isSmall && opened > 0;
			lifted.position.copy(nrm).multiplyScalar(0.55 * x);
			setGlowFade(hole, isSmall ? lin(x, 0, 0.25) : 0);
			// the loops
			let cutting = false;
			for (const [key, line] of lines) {
				const on = key === w;
				const open = on && opened > 0;
				if (open) cutting = true;
				line.tube.visible = false;
				if (line.open) line.open.group.visible = open;
				if (!on || open) continue;
				setGlowFade(line.tube, k);
				if (pen >= 0 || still) {
					const at = g * wander(pen < 0 ? 1 : pen, now.p + now.q);
					const [from, to] = drawn(at);
					growTube(line.tube, to, from);
				} else growTube(line.tube, 1);
			}
			if (cutting) openFor(now.p / g, now.q / g).open(x);
			glass.visible = !cutting;
			// the light on the tip
			if (pen >= 0 && w && !isSmall) {
				const at = g * wander(pen, now.p + now.q);
				lineFor(now.p / g, now.q / g).curve.getPointAt(at - Math.min(Math.floor(at), g - 1), tip);
				light.position.copy(tip);
				setGlowFade(light, k * lin(pen, 0, 0.05) * (1 - seg(after, 0, 0.7)) * clearOfTorus(ctx.camera.position, tip, R, r));
				const round: [number, number] = [Math.floor((at / g) * now.p + 1e-6), Math.floor((at / g) * now.q + 1e-6)];
				if (!laps || laps[0] !== round[0] || laps[1] !== round[1]) laps = round;
			} else light.visible = false;
		}

		onFrame((_, dt) => {
			const moved = step(Math.min(dt, 0.05));
			if (moved !== false) paint();
			return moved;
		});

		api = {
			show(kind, p, q, cut) {
				const w = { kind, p, q, cut };
				// the line that was drawn is not this one, or went round another number of times
				if (w.p !== want.p || w.q !== want.q || cut) [fresh, order] = [still || pen >= 0, false];
				want = w;
				const g = gcd(p, q);
				if (kind !== 'small' && g) cut ? openFor(p / g, q / g) : lineFor(p / g, q / g);
				paint();
				invalidate();
			},
			draw() {
				order = true;
				invalidate();
			}
		};
		paint();
		return {
			dispose() {
				api = null;
				laps = null;
			}
		};
	}

	function draw() {
		cut = false;
		api?.draw();
	}

	$effect(() => {
		const k = kind,
			[p0, q0] = pq,
			c = cut;
		api?.show(k, p0, q0, c);
	});
</script>

<div class="wrap">
	<Scene3D
		{setup}
		height={430}
		animate
		controls={{ autoRotate: true, autoRotateSpeed: 0.35 }}
		camera={{ position: [0, 3.3, 6.0], fov: 38 }}
		label={t(
			'A see-through torus with one highlighted loop: a small loop on top that shrinks to a point, a meridian around the tube, a longitude around the hole, or a (p, q) loop winding around both. In cut mode the torus is cut along the loop and opens.',
			'یک چنبرهٔ شفاف با یک حلقهٔ درخشان: حلقه‌ای کوچک در بالا که جمع می‌شود تا یک نقطه شود، نصف‌النهاری دورِ لوله، حلقه‌ای طولی دورِ سوراخ، یا یک حلقهٔ (p, q) که دورِ هر دو می‌پیچد. در حالتِ برش، چنبره از روی همان حلقه بریده و باز می‌شود.'
		)}
	>
		<div class="laps ui" class:on={laps}>
			{#if pq[0]}<span>{t('around the hole', 'دورِ سوراخ')} <b>{num(seen[0])}</b> {t('of', 'از')} {num(pq[0])}</span>{/if}
			{#if pq[1]}<span>{t('around the tube', 'دورِ لوله')} <b>{num(seen[1])}</b> {t('of', 'از')} {num(pq[1])}</span>{/if}
		</div>
	</Scene3D>

	<div class="readout ui" aria-live="polite">
		{#if degenerate}
			<p>{t('Choose p and q not both zero.', 'p و q نباید هر دو صفر باشند.')}</p>
		{:else if isFa()}
			{#if kind === 'small'}
				<p>
					<span class="badge teal">مرز است</span> این حلقه لبهٔ قرصِ فیروزه‌ای است. روی همان قرص سُر می‌خورد و جمع می‌شود تا یک نقطه شود.
					{#if cut}از روی آن که ببُرید <b>دو</b> تکه می‌شود: قرص از جایش کنده می‌شود.{/if}
				</p>
			{:else}
				<p>
					{#if cancels}<span class="badge blue">دورِ صفر</span>{:else}<span class="badge rose">مرزِ هیچ چیز نیست</span>{/if}
					{#if kind === 'meridian'}نصف‌النهار یک بار دورِ لوله می‌گردد.
					{:else if kind === 'longitude'}حلقهٔ طولی یک بار دورِ سوراخ می‌گردد.
					{:else}این حلقه <b>{bar(pq[0])}</b> دورِ سوراخ و <b>{bar(pq[1])}</b> دورِ لوله می‌گردد{#if kind === 'diag'}: یک نصف‌النهار و یک حلقهٔ طولی که یکی شده‌اند{/if}.
					{/if}
					{#if g > 1}
						چون <TeX tex={String.raw`\gcd(${pq[0]},${pq[1]}) = ${g}`} />، این مسیر {bar(g)} از روی حلقهٔ ساده‌ترِ <TeX tex={`(${prim.join(',')})`} /> رد می‌شود.
						{#if cancels}
							وقتی به پیمانهٔ ۲ می‌شماریم، {bar(g)} رد شدن از همان یال‌ها یعنی هیچ: همه حذف می‌شوند و دورِ صفر می‌ماند.
						{:else}
							وقتی به پیمانهٔ ۲ می‌شماریم، {bar(g)} رد شدن با یک بار رد شدن فرقی ندارد، و هیچ ناحیه‌ای از چنبره نیست که لبه‌اش همین حلقه باشد و بس.
						{/if}
					{:else}
						هیچ ناحیه‌ای از چنبره نیست که لبه‌اش همین حلقه باشد و بس.
					{/if}
					{#if cut}
						{g > 1 ? 'از روی حلقهٔ ساده‌تر ببُریدش' : 'از روی آن ببُریدش'}: چنبره <b>یک‌تکه</b> می‌ماند و
						{#if kind === 'meridian' || prim[0] === 0}یک لوله می‌شود. دو سرِ صورتیِ لوله همان دو لبهٔ برش‌اند.
						{:else if kind === 'longitude' || prim[1] === 0}یک لولهٔ کوتاه و خیلی گشاد می‌شود. دو لبهٔ صورتی‌اش همان دو لبهٔ برش‌اند.
						{:else}نوارِ درازی می‌شود که سرش به تهش رسیده. دو لبهٔ صورتی‌اش همان دو لبهٔ برش‌اند.{/if}
					{/if}
				</p>
			{/if}
		{:else if kind === 'small'}
			<p>
				<span class="badge teal">boundary</span> This loop is the rim of the teal disk. It can shrink to a point, sweeping across the disk.
				{#if cut}Cutting along it splits the torus into <b>two</b> pieces: the disk lifts right off.{/if}
			</p>
		{:else}
			<p>
				{#if cancels}<span class="badge blue">zero cycle</span>{:else}<span class="badge rose">bounds nothing</span>{/if}
				{#if kind === 'meridian'}The meridian goes once around the tube.
				{:else if kind === 'longitude'}The longitude goes once around the hole.
				{:else}This loop goes <b>{pq[0] === 0 ? 'zero times' : times(pq[0])}</b> around the hole and <b>{pq[1] === 0 ? 'zero times' : times(pq[1])}</b> around
					the tube{#if kind === 'diag'}: a meridian and a longitude rolled into one{/if}.
				{/if}
				{#if g > 1}
					Since <TeX tex={String.raw`\gcd(${pq[0]},${pq[1]}) = ${g}`} />, the path runs {times(g)} along the simpler <TeX tex={`(${prim.join(',')})`} /> loop.
					{#if cancels}
						Counted mod 2, running {times(g)} along the same edges is nothing at all: they cancel, and the zero cycle is left.
					{:else}
						Counted mod 2, that is the same as once, and no region of the torus has that loop as its whole rim.
					{/if}
				{:else}
					No region of the torus has it as its whole rim.
				{/if}
				{#if cut}
					Cut along {g > 1 ? 'the simpler loop' : 'it'}: the torus stays in <b>one</b> piece,
					{#if kind === 'meridian' || prim[0] === 0}a tube whose two ends, both rose, are the two edges of the cut.
					{:else if kind === 'longitude' || prim[1] === 0}a wide, short tube whose two rims, both rose, are the two edges of the cut.
					{:else}a long band that closes up on itself, with the two edges of the cut, both rose, as its rims.{/if}
				{/if}
			</p>
		{/if}
	</div>

	<Controls>
		<Segmented
			bind:value={kind}
			label={t('Which loop', 'کدام حلقه؟')}
			options={[
				{ value: 'small', label: t('Small loop', 'حلقهٔ کوچک') },
				{ value: 'meridian', label: t('Around the tube', 'دورِ لوله') },
				{ value: 'longitude', label: t('Around the hole', 'دورِ سوراخ') },
				{ value: 'diag', label: t('Both: (1, 1)', 'هر دو: (1, 1)') },
				{ value: 'pq', label: t('Any (p, q)', 'دلخواه: (p, q)') }
			]}
		/>
		<Toggle bind:checked={cut} label={t('Cut along it', 'از رویش ببُرید')} />
		{#if kind !== 'small'}<Button onclick={draw} disabled={degenerate}>{t('Draw it', 'رسمش کنید')}</Button>{/if}
		{#if kind === 'pq'}
			<div class="sliders">
				<Stepper bind:value={p} min={0} max={4} label={t('p: around the hole', 'p: دورِ سوراخ')} />
				<Stepper bind:value={q} min={0} max={4} label={t('q: around the tube', 'q: دورِ لوله')} />
			</div>
		{/if}
	</Controls>
</div>

<style>
	.readout {
		padding: 0.3rem 1.2rem 0.6rem;
		font-size: 0.86rem;
		color: var(--ink-dim);
		min-height: 5rem;
	}
	.readout p {
		margin: 0;
		line-height: 1.6;
	}
	.readout b {
		color: var(--ink-bright);
	}
	.badge {
		font-size: 0.68rem;
		font-weight: 650;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		padding: 0.15rem 0.5rem;
		border-radius: 999px;
		margin-inline-end: 0.35rem;
	}
	.badge.teal {
		color: var(--teal);
		background: color-mix(in srgb, var(--teal) 15%, transparent);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--teal) 50%, transparent);
	}
	.badge.blue {
		color: var(--blue);
		background: color-mix(in srgb, var(--blue) 15%, transparent);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--blue) 50%, transparent);
	}
	.badge.rose {
		color: var(--rose);
		background: color-mix(in srgb, var(--rose) 15%, transparent);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--rose) 50%, transparent);
	}
	.laps {
		position: absolute;
		inset-inline: 0;
		bottom: 0.7rem;
		display: flex;
		justify-content: center;
		gap: 0.3rem 1.4rem;
		font-size: 0.8rem;
		color: var(--ink-dim);
		opacity: 0;
		transition: opacity 0.4s;
		pointer-events: none;
	}
	.laps.on {
		opacity: 1;
	}
	/* above the buttons in the corner */
	@media (max-width: 640px) {
		.laps {
			bottom: 3.4rem;
		}
	}
	.laps b {
		color: var(--rose);
		font-variant-numeric: tabular-nums;
	}
	.sliders {
		display: flex;
		flex-wrap: wrap;
		gap: 0.8rem 1.4rem;
		width: 100%;
	}
</style>
