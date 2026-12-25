<script lang="ts">
	// Figure: a 1-cocycle on the torus drawn as a fence, on the glued square and on
	// the rolled-up torus at once. Its value on a closed loop is the number of times
	// the loop crosses the fence, counted with sign; the teeth of a fence point the
	// way that counts +1. Wiggling the fence (adding a coboundary) or sliding the
	// loop can add crossings, but only in cancelling pairs; a fence round a disk
	// measures 0 on every loop.
	import Scene3D, { type SceneContext, type LabelHandle } from '$lib/components/three/Scene3D.svelte';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import GluingSquare from '$lib/components/svg/GluingSquare.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import type * as THREE_NS from 'three';
	import { glassMesh, glowTube, glowPoint, disposeTree, color, type PaletteName } from '$lib/three/materials';
	import { surfaceGeometry, SurfaceCurve } from '$lib/three/surfaces';
	import { tex } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { fovFitter, liftPoint, orientedTorus } from '$lib/figures/cohomology/cup-product/bands3d';
	import {
		crossings,
		fencePathOf,
		loopPathOf,
		sweptPatch,
		teeth,
		wrapArcs,
		MAX_WIGGLE,
		type Crossing,
		type FenceKind,
		type LoopKind,
		type Path,
		type UV
	} from './torusFences';

	let fence = $state<FenceKind>('alpha');
	let loop = $state<LoopKind>('a');
	let wiggle = $state(0);
	/** how far the loop has been slid from its first place */
	let off = $state<UV>([0, 0]);

	const COLOR: Record<FenceKind, PaletteName> = { alpha: 'gold', beta: 'teal', small: 'blue' };
	const CSS: Record<FenceKind, string> = { alpha: 'var(--gold-bright)', beta: 'var(--teal)', small: 'var(--blue)' };
	const NAME: Record<FenceKind, string> = { alpha: '\\alpha', beta: '\\beta', small: '\\delta g' };
	const CLASS: Record<LoopKind, string> = { a: 'a', b: 'b', ab: 'a + b', '2a-b': '2a - b', small: '0' };

	const spec = $derived({ kind: fence, A: fence === 'small' ? 0 : MAX_WIGGLE * wiggle });
	const fencePath = $derived(fencePathOf(spec));
	const loopPath = $derived(loopPathOf(loop, off));
	const X = $derived(crossings(spec, loopPath));
	const total = $derived(X.reduce((s, x) => s + x.sign, 0));
	const sumTeX = $derived(
		`\\langle ${NAME[fence]}, \\gamma \\rangle = ` + (X.length ? X.map((x) => (x.sign > 0 ? '(+1)' : '(-1)')).join(' + ') + ' = ' : '') + total
	);
	const loopWords = $derived(
		{
			a: t('once round the tube', 'یک بار دورِ لوله'),
			b: t('once round the hole', 'یک بار دورِ سوراخ'),
			ab: t('once round the tube and once round the hole', 'یک بار دورِ لوله و یک بار دورِ سوراخ'),
			'2a-b': t('twice round the tube, and once round the hole against the arrows of b', 'دو بار دورِ لوله، و یک بار دورِ سوراخ برخلافِ جهتِ پیکان‌های b'),
			small: t('round a little disk, which it bounds', 'دورِ یک قرصِ کوچک، که حلقه مرزِ آن است')
		}[loop]
	);
	const fenceWords = $derived(
		{
			alpha: t('α runs round the hole, and counts trips round the tube.', 'پرچینِ α دورِ سوراخ می‌گردد و دورهای دورِ لوله را می‌شمارد.'),
			beta: t('β runs round the tube, and counts trips round the hole.', 'پرچینِ β دورِ لوله می‌گردد و دورهای دورِ سوراخ را می‌شمارد.'),
			small: t('This fence encloses a disk: whatever goes in must come out.', 'این پرچین دورِ یک قرص است: هر حلقه‌ای که داخل برود باید بیرون هم بیاید.')
		}[fence]
	);

	// ── the square ──
	const S = 212;
	const X0 = 44;
	const Y0 = 32;
	const px = ([x, y]: UV): UV => [X0 + S * x, Y0 + S * (1 - y)];
	const line = (arc: UV[]) => 'M ' + arc.map((p) => px(p).map((v) => v.toFixed(2)).join(' ')).join(' L ');
	const inside = ([x, y]: UV): UV => [x - Math.floor(x), y - Math.floor(y)];
	const toothPaths = $derived(
		teeth(fencePath, fence === 'small' ? 11 : 22, 8, S, S).map(({ foot, tip }) => {
			const c: UV = [Math.floor(foot[0]), Math.floor(foot[1])];
			const f = px([foot[0] - c[0], foot[1] - c[1]]);
			const e = px([tip[0] - c[0], tip[1] - c[1]]);
			const n: UV = [((e[1] - f[1]) / 8) * 3.4, (-(e[0] - f[0]) / 8) * 3.4];
			return `M ${f[0] - n[0]} ${f[1] - n[1]} L ${e[0]} ${e[1]} L ${f[0] + n[0]} ${f[1] + n[1]} Z`;
		})
	);
	/** where on the loop its arrow and its name are drawn */
	const ARROW: Record<LoopKind, number> = { a: 0.55, b: 0.55, ab: 0.5, '2a-b': 0.68, small: 0.9 };
	const arrow = $derived.by(() => {
		const s = ARROW[loop];
		const [a, b] = [px(loopPath(s - 1e-3)), px(loopPath(s + 1e-3))];
		const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
		const u: UV = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
		const [x, y] = px(inside(loopPath(s)));
		return {
			d: `M ${x - u[0] * 7 - u[1] * 6} ${y - u[1] * 7 + u[0] * 6} L ${x + u[0] * 5} ${y + u[1] * 5} L ${x - u[0] * 7 + u[1] * 6} ${y - u[1] * 7 - u[0] * 6}`,
			at: [x + u[1] * -17, y + u[0] * 17] as UV
		};
	});
	// each sign stands where it is clearest of the fence, the loop and the other signs
	const signs = $derived.by(() => {
		const sample = (p: Path) => Array.from({ length: 200 }, (_, i) => px(inside(p(i / 200))));
		const ink = [...sample(fencePath), ...sample(loopPath)];
		const dots = X.map((x) => px(inside(x.p)));
		const taken: UV[] = [];
		return X.map((x, i) => {
			let best: UV = dots[i];
			let top = -Infinity;
			for (let k = 0; k < 16; k++) {
				const a = ((k + 0.5) * Math.PI) / 8;
				const q: UV = [dots[i][0] + 19 * Math.cos(a), dots[i][1] - 16 * Math.sin(a)];
				// a sign is wider than tall
				const gap = (r: UV) => Math.hypot((q[0] - r[0]) * 0.8, q[1] - r[1]);
				let clear = Math.min(...ink.map(gap));
				for (const r of dots) clear = Math.min(clear, gap(r));
				for (const r of taken) clear = Math.min(clear, gap(r) - 6);
				if (q[0] < X0 + 10 || q[0] > X0 + S - 10) clear -= 8;
				if (clear > top + 1e-6) ((top = clear), (best = q));
			}
			taken.push(best);
			return { x: best[0], y: best[1], cx: dots[i][0], cy: dots[i][1], sign: x.sign };
		});
	});
	const fenceName = $derived.by<UV>(() => {
		if (fence === 'alpha') return [px(fencePath(0))[0], Y0 + S + 22];
		if (fence === 'beta') return [X0 + S + 20, px(fencePath(1))[1]];
		return [X0 + S * 0.32, Y0 + S * 0.62];
	});

	// ── sliding the loop with the pointer or the arrow keys ──
	let grab: { x: number; y: number; off: UV; scale: number } | null = null;
	function down(e: PointerEvent) {
		const ctm = (e.currentTarget as SVGGraphicsElement).ownerSVGElement?.getScreenCTM();
		grab = { x: e.clientX, y: e.clientY, off, scale: S * (ctm?.a ?? 1) };
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
		e.preventDefault();
	}
	function move(e: PointerEvent) {
		if (!grab) return;
		off = [grab.off[0] + (e.clientX - grab.x) / grab.scale, grab.off[1] - (e.clientY - grab.y) / grab.scale];
	}
	const up = () => (grab = null);
	function key(e: KeyboardEvent) {
		const d = ({ ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, UV>)[e.key];
		if (!d) return;
		e.preventDefault();
		off = [off[0] + 0.02 * d[0], off[1] + 0.02 * d[1]];
	}

	// ── the torus ──
	type State = { kind: FenceKind; fence: Path; loop: Path; arrow: number; xs: Crossing[] };
	let api = $state.raw<{ update(s: State): void } | null>(null);
	const F = orientedTorus(1.6, 0.62);

	function setup(ctx: SceneContext) {
		const { THREE, scene, label } = ctx;
		scene.add(glassMesh(surfaceGeometry(F, 180, 72), { opacity: 0.62, grid: [12, 32], gridStrength: 0.18, film: 1.1, brightness: 0.85 }));
		// the sides a and b of the square, now seams of the torus
		for (const [path, col] of [
			[(s: number) => [s, 0] as UV, 'gold'],
			[(s: number) => [0, s] as UV, 'teal']
		] as [Path, PaletteName][])
			scene.add(glowTube(new SurfaceCurve(F, path, 0.004), { color: col, radius: 0.007, halo: false, segments: 200, closed: true }));

		const at = (p: UV, lift: number) => liftPoint(F, p[0], p[1], lift);

		/** A translucent fence standing on the surface along a closed path, with a glowing top rail and teeth. */
		function fenceRibbon(path: Path, col: PaletteName, many: number) {
			const g = new THREE.Group();
			const n = 260;
			const pos: number[] = [];
			const top: THREE_NS.Vector3[] = [];
			const idx: number[] = [];
			for (let i = 0; i <= n; i++) {
				const p = path(i / n);
				const foot = at(p, 0.006).P;
				const head = at(p, 0.17).P;
				pos.push(foot.x, foot.y, foot.z, head.x, head.y, head.z);
				if (i < n) {
					top.push(head);
					const a = 2 * i;
					idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
				}
			}
			const sheet = (positions: number[], index: number[] | null, opacity: number) => {
				const geo = new THREE.BufferGeometry();
				geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
				if (index) geo.setIndex(index);
				const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: color(col), transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false }));
				m.renderOrder = 3;
				return m;
			};
			g.add(sheet(pos, idx, 0.34));
			g.add(glowTube(new THREE.CatmullRomCurve3(top, true), { color: col, radius: 0.014, haloScale: 3, segments: 260 }));
			g.add(glowTube(new SurfaceCurve(F, path, 0.008), { color: col, radius: 0.01, halo: false, segments: 260, closed: true }));
			const tri: number[] = [];
			const [sx, sy] = [2 * Math.PI * 0.62, 2 * Math.PI * 2];
			for (const { foot, tip } of teeth(path, many, 0.15, sx, sy)) {
				const e: UV = [tip[0] - foot[0], tip[1] - foot[1]];
				const w: UV = [(-e[1] * sy * 0.36) / sx, (e[0] * sx * 0.36) / sy];
				for (const p of [[foot[0] - w[0], foot[1] - w[1]], tip, [foot[0] + w[0], foot[1] + w[1]]] as UV[]) {
					const q = at(p, 0.012).P;
					tri.push(q.x, q.y, q.z);
				}
			}
			g.add(sheet(tri, null, 0.8));
			return g;
		}

		let parts: THREE_NS.Group | null = null;
		let labels: LabelHandle[] = [];
		let latest: State | null = null;
		const eye = new THREE.Vector3();

		/** a place for the fence's name: above the rail where it faces the camera, clear of the loop and the signs */
		function nameSpot(path: Path, ink: { x: number; y: number }[]) {
			const wall = Array.from({ length: 120 }, (_, i) => ctx.project(at(path(i / 120), 0.12).P));
			const [w, h] = [ctx.canvas.clientWidth, ctx.canvas.clientHeight];
			let best = at(path(0), 0.36);
			let top = -Infinity;
			for (let i = 0; i < 80; i++) {
				const p = path(i / 80);
				const l = at(p, 0.36);
				const facing = l.N.dot(eye.copy(ctx.camera.position).sub(l.P).normalize());
				if (facing < 0.2) continue;
				const q = ctx.project(l.P);
				if (q.x < 24 || q.y < 24 || q.x > w - 24 || q.y > h - 24) continue;
				let clear = 60;
				for (const k of ink) clear = Math.min(clear, Math.hypot(k.x - q.x, k.y - q.y));
				for (const k of wall) clear = Math.min(clear, 26 + Math.hypot(k.x - q.x, k.y - q.y));
				const score = clear + 14 * facing;
				if (score > top) ((top = score), (best = l));
			}
			return best;
		}

		function rebuild() {
			if (!latest) return;
			const s = latest;
			if (parts) {
				scene.remove(parts);
				disposeTree(parts);
			}
			for (const l of labels) l.remove();
			labels = [];
			parts = new THREE.Group();
			parts.add(fenceRibbon(s.fence, COLOR[s.kind], s.kind === 'small' ? 14 : s.kind === 'alpha' ? 40 : 18));
			parts.add(glowTube(new SurfaceCurve(F, s.loop, 0.022), { color: 'violet', radius: 0.028, closed: true, segments: 320 }));
			// two arrowheads along the loop
			for (const s0 of [s.arrow, s.arrow + 0.5]) {
				const tip = at(s.loop(s0 + 1e-3), 0.03);
				const dir = tip.P.clone().sub(at(s.loop(s0 - 1e-3), 0.03).P).normalize();
				const cone = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 20), new THREE.MeshBasicMaterial({ color: color('violet') }));
				cone.position.copy(tip.P);
				cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
				parts.add(cone);
			}
			ctx.camera.updateMatrixWorld();
			const ink = Array.from({ length: 160 }, (_, i) => ctx.project(at(s.loop(i / 160), 0.03).P));
			for (const x of s.xs) {
				const { P, N } = at(x.p, 0.03);
				parts.add(glowPoint(P, { color: x.sign > 0 ? 'ivory' : 'rose', size: 0.05, halo: 6 }));
				const lp = at(x.p, 0.34).P;
				labels.push(label(lp, x.sign > 0 ? '+1' : '−1', { className: `sign3d ${x.sign > 0 ? 'plus' : 'minus'}`, normal: N }));
				ink.push(ctx.project(lp));
			}
			const n = nameSpot(s.fence, ink);
			labels.push(label(n.P, tex(NAME[s.kind]), { className: COLOR[s.kind], normal: n.N }));
			scene.add(parts);
			ctx.invalidate();
		}
		api = {
			update(s) {
				latest = s;
				rebuild();
			}
		};
		const fit = fovFitter(ctx.camera, 38);
		const stop = ctx.onFrame(() => fit());
		return {
			dispose() {
				stop();
				api = null;
			}
		};
	}

	$effect(() => {
		api?.update({ kind: fence, fence: fencePath, loop: loopPath, arrow: ARROW[loop], xs: X });
	});
</script>

<div class="tf">
	<div class="round">
		<Scene3D
			{setup}
			height={350}
			camera={{ position: [0.3, 3.3, 5.1], target: [0, -0.1, 0], fov: 38 }}
			controls={{ zoom: false }}
			label={t(
				'A torus with a glowing fence standing on it and a violet loop. The number of times the loop crosses the fence, counted with sign, is the value of the cocycle on the loop.',
				'چنبره‌ای که یک پرچینِ درخشان رویش ایستاده و یک حلقهٔ بنفش رویش کشیده شده است. تعداد دفعه‌هایی که حلقه از پرچین رد می‌شود، با علامت، مقدارِ هم‌دور روی حلقه است.'
			)}
		/>
	</div>
	<div class="flat">
		<Svg
			viewBox="0 0 300 278"
			maxHeight={340}
			label={t('The same fence and the same loop on the square whose opposite sides are glued', 'همان پرچین و همان حلقه، روی مربعی که ضلع‌های روبه‌رویش به هم چسبیده‌اند')}
		>
			<GluingSquare preset="torus" x={X0} y={Y0} size={S} />
			{#if fence !== 'small' && wiggle > 0.02}
				<path d="{line(sweptPatch(spec))} Z" class="swept" style="fill:{CSS[fence]}" />
				<path d={line(wrapArcs(fencePathOf({ kind: fence, A: 0 }))[0])} class="was" style="stroke:{CSS[fence]}" />
			{/if}
			{#each toothPaths as d, i (i)}<path {d} style="fill:{CSS[fence]}" />{/each}
			{#each wrapArcs(fencePath) as arc, i (i)}<path d={line(arc)} class="fence" style="stroke:{CSS[fence]}" />{/each}
			<SvgTeX x={fenceName[0]} y={fenceName[1]} tex={NAME[fence]} size={19} color={CSS[fence]} w={50} h={28} />
			<g
				class="loop"
				role="slider"
				tabindex="0"
				aria-label={t('The loop: slide it with the arrow keys', 'حلقه: با کلیدهای جهت‌دار جابه‌جایش کنید')}
				aria-valuenow={total}
				onpointerdown={down}
				onpointermove={move}
				onpointerup={up}
				onpointercancel={up}
				onkeydown={key}
			>
				{#each wrapArcs(loopPath) as arc, i (i)}
					<path d={line(arc)} class="grip" />
					<path d={line(arc)} class="gamma" />
				{/each}
				<path d={arrow.d} class="gamma" />
			</g>
			<SvgTeX x={arrow.at[0]} y={arrow.at[1]} tex="\gamma" size={18} color="var(--violet)" w={30} h={26} />
			{#each signs as g, i (i)}
				<circle cx={g.cx} cy={g.cy} r="4.6" class="dot" class:minus={g.sign < 0} />
			{/each}
			{#each signs as g, i (i)}
				<text x={g.x} y={g.y} class="sign" class:minus={g.sign < 0}>{g.sign > 0 ? '+1' : '−1'}</text>
			{/each}
		</Svg>
	</div>
</div>
<div class="readout" aria-live="polite">
	<div class="sum"><TeX tex={sumTeX} /></div>
	<p class="words ui">
		<span class="gam"><TeX tex={`[\\gamma] = ${CLASS[loop]}`} />{t(':', '،')} {loopWords}.</span>
		<span>{fenceWords}</span>
	</p>
</div>
<Controls>
	<div class="row">
		<span class="lbl ui">{t('Fence', 'پرچین')}</span>
		<Segmented
			bind:value={fence}
			options={[
				{ value: 'alpha', label: t('α, parallel to b', 'α، موازیِ b') },
				{ value: 'beta', label: t('β, parallel to a', 'β، موازیِ a') },
				{ value: 'small', label: t('round a disk', 'دورِ یک قرص') }
			]}
			label={t('Which fence', 'کدام پرچین')}
		/>
	</div>
	<div class="row">
		<span class="lbl ui">{t('Loop', 'حلقه')}</span>
		<Segmented
			bind:value={loop}
			options={[
				{ value: 'a', label: 'a' },
				{ value: 'b', label: 'b' },
				{ value: 'ab', label: 'a + b' },
				{ value: '2a-b', label: '2a − b' },
				{ value: 'small', label: t('a small loop', 'یک حلقهٔ کوچک') }
			]}
			label={t('Which loop', 'کدام حلقه')}
			onchange={() => (off = [0, 0])}
		/>
	</div>
	{#if fence !== 'small'}
		<div class="row">
			<Timeline
				bind:value={wiggle}
				from={t('straight', 'صاف')}
				to={t('wiggled', 'پُرپیچ‌وتاب')}
				duration={3}
				label={t('Wiggling the fence (adding a coboundary)', 'پیچ‌وتاب دادن به پرچین (یک هم‌مرز اضافه می‌شود)')}
			/>
		</div>
	{/if}
</Controls>

<style>
	.tf {
		display: grid;
		grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
		align-items: center;
	}
	.flat {
		padding: 0.4rem 0.8rem 0.4rem 0.4rem;
	}
	@container figure (max-width: 640px) {
		.tf {
			grid-template-columns: minmax(0, 1fr);
		}
		.flat {
			padding: 0.4rem 1rem 0.8rem;
		}
	}
	.tf :global(.lbl3d.sign3d) {
		font-family: 'Inter Variable', var(--font-ui); /* always Latin digits; the Persian font would seat them too high */
		font-weight: 700;
		font-size: 0.82rem;
		padding: 0.05rem 0.4rem;
		border-radius: 999px;
		color: var(--ink-bright);
		background: rgba(9, 14, 27, 0.78);
		border: 1px solid rgba(235, 229, 213, 0.5);
		text-shadow: none;
	}
	.tf :global(.lbl3d.sign3d.minus) {
		color: var(--rose);
		border-color: rgba(242, 141, 182, 0.6);
	}
	.fence {
		fill: none;
		stroke-width: 3.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.was {
		fill: none;
		stroke-width: 1.4;
		stroke-dasharray: 3 5;
		opacity: 0.7;
	}
	.swept {
		opacity: 0.13;
	}
	.loop {
		cursor: grab;
		touch-action: none;
		outline: none;
	}
	.loop:active {
		cursor: grabbing;
	}
	.gamma {
		fill: none;
		stroke: var(--violet);
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.grip {
		fill: none;
		stroke: transparent;
		stroke-width: 24;
		pointer-events: stroke;
	}
	.loop:focus-visible .grip {
		stroke: rgba(164, 147, 255, 0.2);
	}
	.dot {
		fill: #fffaf0;
		stroke: #060912;
		stroke-width: 1.4;
		pointer-events: none;
	}
	.dot.minus {
		fill: var(--rose);
	}
	.sign {
		font-family: var(--font-ui);
		font-size: 14px !important;
		font-weight: 700;
		fill: var(--ink-bright) !important;
		stroke: rgba(9, 14, 27, 0.9);
		stroke-width: 4px;
		paint-order: stroke;
		text-anchor: middle;
		dominant-baseline: central;
		pointer-events: none;
		direction: ltr;
	}
	.sign.minus {
		fill: var(--rose) !important;
	}
	.readout {
		border-top: 1px solid var(--line-faint);
		padding: 0.7rem 1.25rem 0.75rem;
	}
	.sum {
		font-size: 1.05rem;
		color: var(--ink-bright);
	}
	.words {
		display: flex;
		flex-wrap: wrap;
		gap: 0.1rem 1.2rem;
		margin: 0.25rem 0 0;
		font-size: 0.82rem;
		line-height: 1.6;
		color: var(--ink-dim);
	}
	.gam :global(.katex) {
		color: var(--violet);
		font-size: 1.1em;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 0.8rem;
		width: 100%;
	}
	.lbl {
		font-size: 0.78rem;
		color: var(--ink-faint);
		min-width: 3.2rem;
	}
</style>
