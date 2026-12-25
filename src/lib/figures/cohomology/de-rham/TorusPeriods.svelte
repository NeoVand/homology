<script lang="ts">
	// Figure: the periods of a closed 1-form on the torus. ω = p dx + q dy + dg is
	// drawn by the level lines of its many-valued potential, on the unit square and
	// on the round torus. The two loops can be dragged and the form can be wobbled by
	// the differential of a function: ∮ω over a and over b stay p and q. Picking a
	// point (p, q) of the plane of periods picks a class of H¹(T²) ≅ ℝ².
	import { theme } from '$lib/theme';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isFa, t } from '$lib/i18n';
	import { tex } from '$lib/katex/render';
	import { disposeTree, glowTube, dayDefine } from '$lib/three/materials';
	import { surfaceGeometry } from '$lib/three/surfaces';
	import { fovFitter, liftPoint, orientedTorus } from '$lib/figures/cohomology/cup-product/bands3d';
	import { F, H_GLSL, LINES, alongA, alongB, omega } from './periods';

	const MAX = 2;
	let p = $state(1);
	let q = $state(1);
	let s = $state(0.5);
	/** the loop a sits at the height ya of the square, the loop b at the place xb */
	let ya = $state(0.28);
	let xb = $state(0.18);

	const intA = $derived(alongA(p, q, s, ya));
	const intB = $derived(alongB(p, q, s, xb));
	const num2 = (v: number) => (Math.abs(v) < 5e-7 ? 0 : v).toFixed(3);
	const omegaTeX = $derived.by(() => {
		const part = (c: number, d: string) => (c === 0 ? '' : `${c < 0 ? '-' : '+'}${Math.abs(c) === 1 ? '' : Math.abs(c)}\\,${d}`);
		const body = part(p, 'dx') + part(q, 'dy') + (s > 0 ? '+dg' : '');
		return `\\omega = ${body.replace(/^\+/, '') || '0'}`;
	});

	// ── the square ──
	const SQ = 300;
	const M = 40;
	const PX = 300; // canvas pixels
	let canvas: HTMLCanvasElement | undefined = $state();
	$effect(() => {
		const [p1, q1, s1, day] = [p, q, s, theme.day];
		const g = canvas?.getContext('2d');
		if (!g) return;
		const img = g.createImageData(PX, PX);
		for (let j = 0; j < PX; j++)
			for (let i = 0; i < PX; i++) {
				const x = (i + 0.5) / PX;
				const y = 1 - (j + 0.5) / PX;
				const f = F(p1, q1, s1, x, y) * LINES;
				const [P, Q] = omega(p1, q1, s1, x, y);
				const grad = Math.hypot(P, Q) * LINES;
				const step = f - Math.floor(f);
				// distance to the nearest line, in pixels
				const d = (Math.min(step, 1 - step) * PX) / Math.max(grad, 1e-6);
				// the zero form has no lines at all
				const line = grad < 1e-6 ? 0 : Math.max(0, Math.min(1, 1.6 - d));
				// between two lines the shade brightens uphill
				const shade = grad < 1e-6 ? 0.25 : step;
				const o = 4 * (j * PX + i);
				if (day) {
					const at = (a: number, b: number, ink: number) => (a + (b - a) * shade) * (1 - 0.8 * line) + ink * 0.8 * line;
					img.data[o] = at(196, 238, 32);
					img.data[o + 1] = at(218, 246, 70);
					img.data[o + 2] = at(234, 250, 112);
				} else {
					img.data[o] = 16 + 34 * shade + 150 * line;
					img.data[o + 1] = 24 + 62 * shade + 145 * line;
					img.data[o + 2] = 56 + 74 * shade + 120 * line;
				}
				img.data[o + 3] = 255;
			}
		g.putImageData(img, 0, 0);
	});

	let svg: SVGSVGElement | undefined = $state();
	let drag: 'a' | 'b' | null = null;
	const clamp01 = (v: number) => Math.min(0.96, Math.max(0.04, v));
	function pointer(e: PointerEvent) {
		const w = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg!.getScreenCTM()!.inverse());
		return { x: (w.x - M) / SQ, y: 1 - (w.y - M) / SQ };
	}
	function grab(e: PointerEvent, which: 'a' | 'b') {
		drag = which;
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
		e.preventDefault();
	}
	function move(e: PointerEvent) {
		if (!drag) return;
		const w = pointer(e);
		if (drag === 'a') ya = clamp01(w.y);
		else xb = clamp01(w.x);
	}
	function key(e: KeyboardEvent, which: 'a' | 'b') {
		const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
		if (!d) return;
		e.preventDefault();
		if (which === 'a') ya = clamp01(ya + 0.02 * d);
		else xb = clamp01(xb + 0.02 * d);
	}

	// ── the plane of periods ──
	const cell = 24;
	const spots = Array.from({ length: (2 * MAX + 1) ** 2 }, (_, i) => [(i % (2 * MAX + 1)) - MAX, MAX - Math.floor(i / (2 * MAX + 1))]);
	function keyPeriods(e: KeyboardEvent) {
		const d = ({ ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] } as Record<string, number[]>)[e.key];
		if (!d) return;
		e.preventDefault();
		p = Math.max(-MAX, Math.min(MAX, p + d[0]));
		q = Math.max(-MAX, Math.min(MAX, q + d[1]));
	}

	// ── the round torus ──
	const f3 = orientedTorus(1.6, 0.66);
	let api: { form(p: number, q: number, s: number): void; loops(ya: number, xb: number): void } | null = null;
	function setup(ctx: SceneContext) {
		const { THREE, scene, label, invalidate } = ctx;
		const mat = new THREE.ShaderMaterial({
			defines: dayDefine(),
			uniforms: { uP: { value: 1 }, uQ: { value: 1 }, uS: { value: 0 } },
			side: THREE.DoubleSide,
			vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vW;
				void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
			fragmentShader: `uniform float uP; uniform float uQ; uniform float uS; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
				${H_GLSL}
				void main() {
					vec3 V = normalize(cameraPosition - vW);
					vec3 N = normalize(vN); if (dot(N, V) < 0.0) N = -N;
					float f = ${LINES}.0 * (uP * vUv.x + uQ * vUv.y + uS * wobble(vUv));
					float w = length(vec2(dFdx(f), dFdy(f)));
					float step1 = fract(f);
					float d = min(step1, 1.0 - step1) / max(w, 1e-5);
					float line = w < 1e-5 ? 0.0 : clamp(1.7 - d, 0.0, 1.0);
					float shade = w < 1e-5 ? 0.25 : step1;
					float fres = pow(1.0 - max(dot(N, V), 0.0), 2.0);
					float lit = 0.55 + 0.45 * max(dot(N, normalize(vec3(0.3, 0.9, 0.5))), 0.0);
					vec3 col = (vec3(0.05, 0.08, 0.2) + vec3(0.13, 0.24, 0.3) * shade) * lit;
					col += vec3(0.6, 0.66, 0.68) * line * (0.6 + 0.4 * lit);
					col += vec3(0.4, 0.55, 0.95) * fres * 0.45;
					#ifdef DAY
					col = mix(vec3(0.77, 0.855, 0.917), vec3(0.933, 0.965, 0.98), shade) * (0.62 + 0.4 * lit);
					col = mix(col, vec3(0.13, 0.28, 0.42), 0.75 * line);
					col = mix(col, vec3(0.42, 0.5, 0.8), 0.55 * fres);
					#endif
					gl_FragColor = vec4(col, 1.0);
				}`
		});
		const mesh = new THREE.Mesh(surfaceGeometry(f3, 220, 110), mat);
		scene.add(mesh);
		const curves = new THREE.Group();
		scene.add(curves);
		const la = label([0, 0, 0], tex('a'), { className: 'gold' });
		const lb = label([0, 0, 0], tex('b'), { className: 'teal' });
		const loop = (at: (u: number) => [number, number], color: 'gold' | 'teal') => {
			const c = new THREE.CatmullRomCurve3(
				Array.from({ length: 160 }, (_, i) => liftPoint(f3, ...at(i / 160), 0.025).P),
				true
			);
			return glowTube(c, { color, radius: 0.028, closed: true, segments: 320, flow: 0.45 });
		};
		api = {
			form(p1, q1, s1) {
				mat.uniforms.uP.value = p1;
				mat.uniforms.uQ.value = q1;
				mat.uniforms.uS.value = s1;
				invalidate();
			},
			loops(y1, x1) {
				disposeTree(curves);
				curves.clear();
				curves.add(loop((u) => [u, y1], 'gold'), loop((u) => [x1, u], 'teal'));
				const A = liftPoint(f3, 0.02, y1, 0.3);
				la.position.copy(A.P);
				const B = liftPoint(f3, x1, 0.02, 0.3);
				lb.position.copy(B.P);
				invalidate();
			}
		};
		api.form(p, q, s);
		api.loops(ya, xb);
		const fit = fovFitter(ctx.camera, 36);
		const off = ctx.onFrame(() => {
			if (fit()) invalidate();
			return false;
		});
		return {
			dispose() {
				off();
				api = null;
			}
		};
	}
	$effect(() => {
		// read the state first: `api?.` would short-circuit and skip subscribing
		const [p1, q1, s1] = [p, q, s];
		api?.form(p1, q1, s1);
	});
	$effect(() => {
		const [y1, x1] = [ya, xb];
		api?.loops(y1, x1);
	});
	let innerWidth = $state(1000);
</script>

<svelte:window bind:innerWidth />

<div class="periods">
	<div class="row">
		<div class="square">
			<canvas bind:this={canvas} width={PX} height={PX} aria-hidden="true"></canvas>
			<svg
				bind:this={svg}
				viewBox="0 0 {SQ + 2 * M} {SQ + 2 * M}"
				role="group"
				aria-label={t(
					'The torus as a square with opposite sides glued, crossed by the level lines of a closed 1-form and by the loops a and b.',
					'چنبره به شکلِ مربعی که ضلع‌های روبه‌رویش به هم چسبیده‌اند، با خط‌های ترازِ یک ۱-فرم بسته و دو حلقهٔ a و b.'
				)}
			>
				<g class="side a">
					<line x1={M} y1={M} x2={M + SQ} y2={M} />
					<line x1={M} y1={M + SQ} x2={M + SQ} y2={M + SQ} />
					<path d="M {M + SQ / 2 - 5} {M - 7} l 9 7 l -9 7 M {M + SQ / 2 - 5} {M + SQ - 7} l 9 7 l -9 7" />
				</g>
				<g class="side b">
					<line x1={M} y1={M} x2={M} y2={M + SQ} />
					<line x1={M + SQ} y1={M} x2={M + SQ} y2={M + SQ} />
					<path d="M {M - 7} {M + SQ / 2 + 8} l 7 -9 l 7 9 M {M - 7} {M + SQ / 2 + 16} l 7 -9 l 7 9 M {M + SQ - 7} {M + SQ / 2 + 8} l 7 -9 l 7 9 M {M + SQ - 7} {M + SQ / 2 + 16} l 7 -9 l 7 9" />
				</g>
				<g
					class="loop a"
					role="slider"
					tabindex="0"
					aria-label={t('The loop a (arrow keys move it)', 'حلقهٔ a (با کلیدهای جهت‌دار جابه‌جا می‌شود)')}
					aria-valuenow={ya}
					aria-valuemin={0}
					aria-valuemax={1}
					onpointerdown={(e) => grab(e, 'a')}
					onpointermove={move}
					onpointerup={() => (drag = null)}
					onpointercancel={() => (drag = null)}
					onkeydown={(e) => key(e, 'a')}
				>
					<line x1={M} y1={M + SQ * (1 - ya)} x2={M + SQ} y2={M + SQ * (1 - ya)} class="hit" />
					<line x1={M} y1={M + SQ * (1 - ya)} x2={M + SQ} y2={M + SQ * (1 - ya)} class="under" />
					<line x1={M} y1={M + SQ * (1 - ya)} x2={M + SQ} y2={M + SQ * (1 - ya)} class="ln" />
					<path d="M {M + SQ * 0.86 - 6} {M + SQ * (1 - ya) - 7} l 9 7 l -9 7" class="ln" />
				</g>
				<g
					class="loop b"
					role="slider"
					tabindex="0"
					aria-label={t('The loop b (arrow keys move it)', 'حلقهٔ b (با کلیدهای جهت‌دار جابه‌جا می‌شود)')}
					aria-valuenow={xb}
					aria-valuemin={0}
					aria-valuemax={1}
					onpointerdown={(e) => grab(e, 'b')}
					onpointermove={move}
					onpointerup={() => (drag = null)}
					onpointercancel={() => (drag = null)}
					onkeydown={(e) => key(e, 'b')}
				>
					<line x1={M + SQ * xb} y1={M} x2={M + SQ * xb} y2={M + SQ} class="hit" />
					<line x1={M + SQ * xb} y1={M} x2={M + SQ * xb} y2={M + SQ} class="under" />
					<line x1={M + SQ * xb} y1={M} x2={M + SQ * xb} y2={M + SQ} class="ln" />
					<path d="M {M + SQ * xb - 7} {M + SQ * 0.14 + 6} l 7 -9 l 7 9" class="ln" />
				</g>
				<SvgTeX x={M - 20} y={M + SQ * (1 - ya)} tex="a" color="var(--gold-bright)" size={21} w={30} h={26} />
				<SvgTeX x={M + SQ * xb} y={M + SQ + 21} tex="b" color="var(--teal)" size={21} w={30} h={26} />
				<SvgTeX x={M + SQ + 6} y={M + SQ + 20} tex="x\to" color="var(--ink-faint)" size={15} w={50} h={24} />
				<SvgTeX x={M - 14} y={M - 16} tex="y\uparrow" color="var(--ink-faint)" size={15} w={40} h={24} />
			</svg>
		</div>
		<div class="solid">
			<Scene3D
				{setup}
				height={innerWidth < 760 ? 290 : 372}
				camera={{ position: [0.4, 3.5, 5.0], target: [0, -0.05, 0], fov: 36 }}
				controls={{ minPolarAngle: 0.2, maxPolarAngle: 2.9 }}
				label={t(
					'The same torus in space, with the level lines of the form, a gold loop a round its tube and a teal loop b round its hole.',
					'همان چنبره در فضا، با خط‌های ترازِ فرم، حلقهٔ طلاییِ a دورِ لوله و حلقهٔ فیروزه‌ایِ b دورِ سوراخ.'
				)}
			/>
		</div>
	</div>
	<Controls>
		<Slider
			bind:value={s}
			min={0}
			max={1}
			step={0.01}
			label={t('Add an exact form dg', 'فرم دقیقِ dg را اضافه کنید')}
		/>
	</Controls>
	<div class="readout">
		<div class="plane">
			<svg
				viewBox="-64 -64 128 128"
				role="slider"
				tabindex="0"
				aria-label={t('The two periods p and q (arrow keys change them)', 'دو دورهٔ p و q (با کلیدهای جهت‌دار عوض می‌شوند)')}
				aria-valuenow={p}
				aria-valuetext={`p = ${p}, q = ${q}`}
				onkeydown={keyPeriods}
			>
				<line x1="-60" y1="0" x2="60" y2="0" class="axis" />
				<line x1="0" y1="60" x2="0" y2="-60" class="axis" />
				{#each spots as [i, j], k (k)}
					<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
					<g class="spot" class:on={i === p && j === q} onclick={() => ((p = i), (q = j))}>
						<rect x={i * cell - cell / 2} y={-j * cell - cell / 2} width={cell} height={cell} />
						<circle cx={i * cell} cy={-j * cell} r={i === p && j === q ? 6 : 2.6} />
					</g>
				{/each}
				<text x="58" y="-5" class="ax">p</text>
				<text x="6" y="-54" class="ax">q</text>
			</svg>
			<p class="ui" dir={isFa() ? 'rtl' : 'ltr'}>{t('Pick the periods: every point of this plane is a class', 'دوره‌ها را انتخاب کنید: هر نقطهٔ این صفحه یک رده است')}</p>
		</div>
		<div class="eqs">
			<div><TeX tex={omegaTeX} /></div>
			<div class="ga"><TeX tex={String.raw`\oint_a \omega = ${num2(intA)}`} /><span class="ui">{t('round the tube', 'دورِ لوله')}</span></div>
			<div class="te"><TeX tex={String.raw`\oint_b \omega = ${num2(intB)}`} /><span class="ui">{t('round the hole', 'دورِ سوراخ')}</span></div>
			<p class="note">
				{#if p === 0 && q === 0}
					{t(
						'Both periods are 0, so ω is exact: its lines are the level curves of a genuine function on the torus, and every closed loop crosses as many of them uphill as downhill.',
						'هر دو دوره صفرند، پس ω دقیق است: خط‌هایش خط‌های ترازِ یک تابعِ واقعی روی چنبره‌اند، و هر حلقهٔ بسته هر چند خط را که سربالایی رد کند، همان‌قدر را هم سرازیری رد می‌کند.'
					)}
				{:else}
					{t(
						'Move the loops, change g: the lines bend, but the two integrals, computed along the loops, do not change.',
						'حلقه‌ها را جابه‌جا کنید و g را عوض کنید: خط‌ها خم می‌شوند، ولی دو انتگرال، که روی خودِ حلقه‌ها حساب می‌شوند، عوض نمی‌شوند.'
					)}
				{/if}
			</p>
		</div>
	</div>
</div>

<style>
	.row {
		direction: ltr;
		display: grid;
		grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
		align-items: center;
	}
	.square {
		position: relative;
		aspect-ratio: 1;
		width: 100%;
		max-width: 26rem;
		margin: 0 auto;
	}
	.square canvas {
		position: absolute;
		left: calc(100% * 40 / 380);
		top: calc(100% * 40 / 380);
		width: calc(100% * 300 / 380);
		height: calc(100% * 300 / 380);
	}
	.square svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.side {
		fill: none;
		stroke-width: 2.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.side.a {
		stroke: rgba(242, 196, 108, 0.75);
	}
	.side.b {
		stroke: rgba(95, 214, 207, 0.75);
	}
	.loop {
		outline: none;
		touch-action: none;
	}
	.loop.a {
		cursor: ns-resize;
		--c: var(--gold-bright);
	}
	.loop.b {
		cursor: ew-resize;
		--c: var(--teal);
	}
	.loop .hit {
		stroke: transparent;
		stroke-width: 26;
	}
	.loop .under {
		stroke: rgba(4, 6, 14, 0.75);
		stroke-width: 8;
		stroke-linecap: round;
	}
	.loop .ln {
		fill: none;
		stroke: var(--c);
		stroke-width: 4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.loop:focus-visible .ln {
		stroke: #fff;
	}
	.readout {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.6rem 1.8rem;
		align-items: center;
		padding: 0.9rem 1.2rem 0.6rem;
		border-top: 1px solid var(--line-faint);
	}
	.plane {
		width: 11rem;
		text-align: center;
	}
	.plane svg {
		width: 9.5rem;
		height: 9.5rem;
		outline: none;
		touch-action: manipulation;
	}
	.plane svg:focus-visible {
		outline: 2px solid var(--gold-bright);
		border-radius: 0.5rem;
	}
	.plane p {
		margin: 0.2rem 0 0;
		font-size: 0.72rem;
		line-height: 1.45;
		color: var(--ink-dim);
	}
	.axis {
		stroke: rgba(235, 229, 213, 0.28);
		stroke-width: 1;
	}
	.ax {
		fill: var(--ink-dim);
		font-family: var(--font-body);
		font-style: italic;
		font-size: 11px;
	}
	.spot {
		cursor: pointer;
	}
	.spot rect {
		fill: transparent;
	}
	.spot circle {
		fill: var(--ink-faint);
	}
	.spot:hover circle {
		fill: var(--gold-pale);
	}
	.spot.on circle {
		fill: var(--rose);
		stroke: #090e1b;
		stroke-width: 1.5;
	}
	.eqs {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		font-size: 1.05rem;
	}
	.eqs > div {
		display: flex;
		align-items: baseline;
		gap: 0.9rem;
	}
	.eqs .ui {
		font-size: 0.76rem;
		color: var(--ink-faint);
	}
	.ga {
		color: var(--gold-bright);
	}
	.te {
		color: var(--teal);
	}
	.note {
		margin: 0.1rem 0 0;
		min-height: 4.6em;
		font-size: 0.92rem;
		color: var(--ink-dim);
	}
	@container figure (max-width: 640px) {
		.row {
			grid-template-columns: minmax(0, 1fr);
		}
		.square {
			max-width: 21rem;
		}
		.readout {
			grid-template-columns: 1fr;
			justify-items: center;
		}
		.eqs {
			width: 100%;
		}
	}
</style>
