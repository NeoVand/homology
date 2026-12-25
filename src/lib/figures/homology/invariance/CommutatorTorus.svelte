<script lang="ts">
	// A torus with a hole punched in it. The loop a·b·a⁻¹·b⁻¹ (running around the
	// edge of the gluing square) slides down onto the rim of the hole. At every stage
	// it is the boundary of the shaded surface — so it is 0 in H₁ — yet it can never
	// be shrunk to a point: the hole is in the way, and in π₁ it is aba⁻¹b⁻¹ ≠ 1.
	// Drag the loop itself to slide it, on the torus or on the flat square beside it.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { glassMesh, glowTube, glowPoint, iridescent, disposeTree } from '$lib/three/materials';
	import { outwardNormal, torus, SurfaceCurve } from '$lib/three/surfaces';
	import { tex } from '$lib/katex/render';
	import { num, t as say } from '$lib/i18n';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import type * as THREE_NS from 'three';
	import { onMount } from 'svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import { windingNumber, type Pt } from './maps';
	import { fitCamera, isNarrow } from './three-fit';

	let slide = $state(0.35); // 0: the edge of the square, 1: the rim of the hole
	let showAB = $state(true);
	let narrow = $state(false);
	onMount(() => {
		narrow = isNarrow();
	});
	let api: { setSlide(v: number): void; setAB(on: boolean): void } | null = null;

	const R = 1.6;
	const r = 0.62;
	// The hole is on the outside, facing the reader; a and b then run along the inner
	// wall and the far side, where the reader can see them across the opening.
	const UC = 0.75;
	const VC = 0.06;
	const RU = 0.7; // half the width and half the height of the hole on the surface
	const RV = 0.44;
	const TAU = Math.PI * 2;
	const wC = R + r * Math.cos(TAU * VC);
	const DU = RU / (TAU * wC);
	const DV = RV / (TAU * r);

	/** point of the punctured square: s = 0 on the rim of the hole, s = 1 on the edge of the square */
	function uvAt(s: number, phi: number): [number, number] {
		const c = Math.cos(phi);
		const sn = Math.sin(phi);
		const m = Math.max(Math.abs(c), Math.abs(sn));
		// across the square is round the tube (a), up the square is round the hole of the
		// doughnut (b), as in chapters 2.2 and 2.3
		const x = (0.5 * c) / m;
		const y = (0.5 * sn) / m;
		return [UC + (1 - s) * DU * sn + s * y, VC + (1 - s) * DV * c + s * x];
	}
	const S_MAX = 0.985;
	const level = (t: number) => S_MAX - S_MAX * t;
	const PHI0 = (5 * Math.PI) / 4; // start at the bottom-left corner, run counterclockwise

	// ── the same picture on the gluing square ──
	const SQ = 156; // side of the square in the drawing
	const Q0: Pt = [105, 100];
	const flat = (s: number, phi: number): Pt => {
		const [u, v] = uvAt(s, phi);
		return [Q0[0] + SQ * (v - VC), Q0[1] - SQ * (u - UC)];
	};
	const ring = (s: number, n = 160): Pt[] => Array.from({ length: n }, (_, i) => flat(s, PHI0 + (TAU * i) / n));
	const path = (ps: Pt[]) => 'M ' + ps.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ') + ' Z';
	const square = path(ring(1));
	const hole = path(ring(0));
	const loopPath = $derived(path(ring(level(slide))));
	let phase = $state(0.12); // where the bead is, 0 … 1
	const beadAt = $derived(flat(level(slide), PHI0 + TAU * phase));
	/** the slide at which the loop passes through a point of the drawing */
	function slideThrough(q: Pt): number {
		let lo = 0;
		let hi = S_MAX;
		for (let i = 0; i < 18; i++) {
			const m = (lo + hi) / 2;
			if (windingNumber(ring(m, 96), q)) hi = m;
			else lo = m;
		}
		return 1 - (lo + hi) / 2 / S_MAX;
	}
	let svg = $state<SVGSVGElement>();
	let pulling = false;
	function pull(e: PointerEvent) {
		if (!pulling || !svg) return;
		const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
		slide = slideThrough([q.x, q.y]);
	}
	function grab(e: PointerEvent) {
		pulling = true;
		(e.currentTarget as Element).setPointerCapture?.(e.pointerId);
		pull(e);
		e.preventDefault();
	}

	function setup(ctx: SceneContext) {
		const { scene, THREE, invalidate, label, onFrame, reducedMotion, canvas, controls, camera, project } = ctx;
		const unfit = fitCamera(ctx, 1.7);
		const f = torus(R, r);
		const tmp = new THREE.Vector3();
		const nrm = new THREE.Vector3();

		/** a mesh over s ∈ [s0, s1], φ ∈ [0, 2π) with positions refreshable in place */
		function patch(ns: number, nphi: number, opts: Parameters<typeof iridescent>[0], lift: number) {
			const pos = new Float32Array((ns + 1) * (nphi + 1) * 3);
			const uv = new Float32Array((ns + 1) * (nphi + 1) * 2);
			const idx: number[] = [];
			for (let i = 0; i < ns; i++)
				for (let j = 0; j < nphi; j++) {
					const a = i * (nphi + 1) + j;
					const b = a + nphi + 1;
					idx.push(a, b, a + 1, b, b + 1, a + 1);
				}
			const geo = new THREE.BufferGeometry();
			geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
			geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
			geo.setIndex(idx);
			const mesh = new THREE.Mesh(geo, iridescent(opts));
			const fill = (s0: number, s1: number) => {
				let k = 0;
				let q = 0;
				for (let i = 0; i <= ns; i++) {
					const s = s0 + ((s1 - s0) * i) / ns;
					for (let j = 0; j <= nphi; j++) {
						const phi = PHI0 + (TAU * j) / nphi;
						let [u, v] = uvAt(s, phi);
						u = ((u % 1) + 1) % 1;
						v = ((v % 1) + 1) % 1;
						f(u, v, tmp);
						if (lift) {
							outwardNormal(f, u, v, nrm);
							tmp.addScaledVector(nrm, lift);
						}
						pos[k++] = tmp.x;
						pos[k++] = tmp.y;
						pos[k++] = tmp.z;
						uv[q++] = s;
						uv[q++] = j / nphi;
					}
				}
				geo.attributes.position.needsUpdate = true;
				geo.computeVertexNormals();
				geo.computeBoundingSphere();
			};
			return { mesh, fill };
		}

		// the punctured torus, as a glass shell: only its nearest layer is drawn
		const shell = patch(36, 220, {}, 0);
		shell.fill(0, 1);
		scene.add(glassMesh(shell.mesh.geometry, { opacity: 0.42, grid: [10, 32], gridStrength: 0.16, brightness: 0.75 }));

		// the shaded surface bounded by the loop
		const shade = patch(30, 220, { opacity: 0.6, tint: 'teal', tintMix: 0.88, grid: [6, 32], gridStrength: 0.3, gridColor: 'teal', depthWrite: false, rim: 0.25, side: THREE.DoubleSide }, 0.008);
		shade.mesh.renderOrder = 3;
		scene.add(shade.mesh);

		// the rim of the hole
		scene.add(glowTube(new SurfaceCurve(f, (t) => uvAt(0, PHI0 + TAU * t), 0.008), { color: 'rose', closed: true, radius: 0.016, intensity: 0.85 }));
		const holeP = new THREE.Vector3();
		f(UC, VC, holeP);
		label(holeP, say('hole', 'سوراخ'), { className: 'rose small' });

		// a and b
		const aLoop = glowTube(new SurfaceCurve(f, (t) => [UC + 0.5, t], 0.014), { color: 'gold', closed: true, radius: 0.017, intensity: 0.95, haloScale: 2.6 });
		const bLoop = glowTube(new SurfaceCurve(f, (t) => [t, VC + 0.5], 0.014), { color: 'violet', closed: true, radius: 0.017, intensity: 0.95, haloScale: 2.6 });
		scene.add(aLoop, bLoop);
		const pa = new THREE.Vector3();
		f(UC + 0.5 + 0.13, VC + 0.5, pa);
		const lb = label(pa.clone().multiplyScalar(0.8), tex('b'), { className: 'violet' });
		f(UC + 0.5, 0.25, pa);
		const la = label(pa.clone().add(new THREE.Vector3(0, 0.22, 0)), tex('a'), { className: 'gold' });

		let loop: THREE_NS.Object3D | null = null;
		const bead = glowPoint([0, 0, 0], { color: 'ivory', size: 0.05 });
		scene.add(bead);
		let sLevel = level(slide);
		let hot = false; // pointer over the loop, or dragging it

		function buildLoop() {
			if (loop) {
				scene.remove(loop);
				disposeTree(loop);
			}
			loop = glowTube(new SurfaceCurve(f, (q) => uvAt(sLevel, PHI0 + TAU * q), 0.024), { color: 'teal', closed: true, radius: hot ? 0.036 : 0.03, segments: 260, intensity: hot ? 1.8 : 1.4 });
			scene.add(loop);
			invalidate();
		}
		function setSlide(t: number) {
			sLevel = level(t);
			shade.fill(sLevel, 1);
			buildLoop();
		}
		function setAB(on: boolean) {
			aLoop.visible = on;
			bLoop.visible = on;
			la.show(on);
			lb.show(on);
			invalidate();
		}
		setSlide(slide);
		setAB(showAB);
		api = { setSlide, setAB };

		// ── drag the loop: track the grabbed point (s, φ) of the punctured square,
		// searching only near it so the loop never jumps to another stretch that
		// crosses it on screen ──
		const sp = new THREE.Vector3();
		const out = new THREE.Vector3();
		const view = new THREE.Vector3();
		const at = (e: PointerEvent) => {
			const r = canvas.getBoundingClientRect();
			return [e.clientX - r.left, e.clientY - r.top];
		};
		const screenDist2 = (s: number, phi: number, x: number, y: number) => {
			let [u, v] = uvAt(s, phi);
			u = ((u % 1) + 1) % 1;
			v = ((v % 1) + 1) % 1;
			f(u, v, sp);
			const p = project(sp);
			if (p.behind) return Infinity;
			// favour the side of the tube that faces the camera: where the loop folds
			// over a silhouette it then comes back on the visible side, instead of
			// slipping round underneath
			out.set(R * Math.cos(TAU * u), 0, R * Math.sin(TAU * u)).subVectors(sp, out);
			const facing = out.dot(view.subVectors(camera.position, sp)) > 0;
			return (p.x - x) ** 2 + (p.y - y) ** 2 + (facing ? 0 : 100);
		};
		/** the angle φ of the point of the loop nearest the pointer, if it is within reach */
		const grabAt = (e: PointerEvent): number | null => {
			const [x, y] = at(e);
			let best = Infinity;
			let phi = 0;
			for (let i = 0; i < 240; i++) {
				const ph = PHI0 + (TAU * i) / 240;
				const d = screenDist2(sLevel, ph, x, y);
				if (d < best) {
					best = d;
					phi = ph;
				}
			}
			return best < 16 * 16 ? phi : null;
		};
		const heat = (on: boolean) => {
			if (on === hot) return;
			hot = on;
			buildLoop();
		};
		let grabbed: number | null = null;
		let controlsWere = true;
		const onDown = (e: PointerEvent) => {
			if (e.button !== 0) return;
			grabbed = grabAt(e);
			if (grabbed === null) return;
			controlsWere = controls?.enabled ?? false;
			if (controls) controls.enabled = false;
			canvas.setPointerCapture(e.pointerId);
			canvas.style.cursor = 'grabbing';
			heat(true);
		};
		const onMove = (e: PointerEvent) => {
			if (grabbed === null) {
				// the canvas already shows a grab cursor for orbiting, so the loop lights up
				if (e.pointerType === 'mouse') heat(!e.buttons && grabAt(e) !== null);
				return;
			}
			const [x, y] = at(e);
			let best = Infinity;
			let bs = sLevel;
			let bphi = grabbed;
			for (let i = -24; i <= 24; i++) {
				const s = Math.min(S_MAX, Math.max(0, sLevel + i * 0.004));
				for (let j = -12; j <= 12; j++) {
					const ph = grabbed + j * 0.03;
					const d = screenDist2(s, ph, x, y);
					if (d < best) {
						best = d;
						bs = s;
						bphi = ph;
					}
				}
			}
			grabbed = bphi;
			slide = 1 - bs / S_MAX;
		};
		const onUp = () => {
			if (grabbed === null) return;
			grabbed = null;
			if (controls) controls.enabled = controlsWere;
			canvas.style.cursor = '';
			heat(false);
		};
		const onLeave = () => grabbed === null && heat(false);
		// capture phase: runs before OrbitControls, which then finds itself disabled
		canvas.addEventListener('pointerdown', onDown, { capture: true });
		canvas.addEventListener('pointermove', onMove);
		canvas.addEventListener('pointerup', onUp);
		canvas.addEventListener('pointercancel', onUp);
		canvas.addEventListener('pointerleave', onLeave);

		let clock = 0.12 * 7;
		const stop = onFrame((_t, dt) => {
			if (!reducedMotion) clock += dt;
			const q = (clock / 7) % 1;
			phase = q;
			let [u, v] = uvAt(sLevel, PHI0 + TAU * q);
			u = ((u % 1) + 1) % 1;
			v = ((v % 1) + 1) % 1;
			f(u, v, tmp);
			outwardNormal(f, u, v, nrm);
			bead.position.copy(tmp).addScaledVector(nrm, 0.03);
		});
		return {
			dispose: () => {
				unfit();
				stop();
				api = null;
				canvas.removeEventListener('pointerdown', onDown, { capture: true });
				canvas.removeEventListener('pointermove', onMove);
				canvas.removeEventListener('pointerup', onUp);
				canvas.removeEventListener('pointercancel', onUp);
				canvas.removeEventListener('pointerleave', onLeave);
			}
		};
	}

	$effect(() => {
		// read the state first: `api?.f(x)` would skip reading x while api is null,
		// and the effect would then never re-run
		const v = slide;
		api?.setSlide(v);
	});
	$effect(() => {
		// read the state first: `api?.f(x)` would skip reading x while api is null,
		// and the effect would then never re-run
		const v = showAB;
		api?.setAB(v);
	});

	// the keyboard way to slide the loop: focus the picture and use the arrow keys
	function key(e: KeyboardEvent) {
		const step = e.shiftKey ? 0.1 : 0.02;
		const d: Record<string, number> = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, Home: -1, End: 1 };
		if (!(e.key in d)) return;
		e.preventDefault();
		slide = Math.min(1, Math.max(0, slide + d[e.key]));
	}
	const where = $derived(
		slide < 0.02
			? say('on the edge of the square, running a, b, a⁻¹, b⁻¹', 'روی لبهٔ مربع: a، بعد b، بعد a⁻¹، بعد b⁻¹')
			: slide > 0.98
				? say('on the rim of the hole', 'روی لبهٔ سوراخ')
				: say(`${Math.round(slide * 100)}% of the way to the rim of the hole`, `${num(Math.round(slide * 100))}٪ از راهِ لبهٔ سوراخ را رفته است`)
	);
</script>

<div class="pair">
<div class="stage">
	<Scene3D
		{setup}
		height={narrow ? 320 : 420}
		animate
		controls={{ autoRotate: false }}
		camera={{ position: [-0.7, 4.5, -5.0], target: [0, -0.15, 0] }}
		label={say(
			'A torus with a hole. The teal loop, which runs a, then b, then a backwards, then b backwards, can be dragged down onto the rim of the hole; it always bounds the teal surface but never shrinks to a point',
			'چنبره‌ای که یک سوراخ دارد. حلقهٔ فیروزه‌ای a را می‌رود، بعد b را، بعد a را برعکس و بعد b را برعکس. می‌شود آن را تا لبهٔ سوراخ کشید؛ همیشه مرزِ سطحِ فیروزه‌ای است، ولی هیچ‌وقت به یک نقطه جمع نمی‌شود'
		)}
	/>
	<div
		class="keys"
		role="slider"
		tabindex="0"
		aria-label={say('The teal loop: arrow keys slide it towards the hole', 'حلقهٔ فیروزه‌ای: با کلیدهای جهت‌دار آن را به طرفِ سوراخ سُر بدهید')}
		aria-valuemin={0}
		aria-valuemax={100}
		aria-valuenow={Math.round(slide * 100)}
		aria-valuetext={where}
		onkeydown={key}
	></div>
</div>
<div class="flat">
	<svg
		bind:this={svg}
		viewBox="0 0 210 200"
		role="img"
		aria-label={say(
			'The same torus cut open along a and b into a square with a hole in the middle; the teal loop runs just inside the edge of the square',
			'همان چنبره که از روی a و b بریده‌ایم و باز کرده‌ایم: مربعی با یک سوراخ در وسط. حلقهٔ فیروزه‌ای درست کنارِ لبهٔ مربع می‌گردد'
		)}
		onpointerdown={grab}
		onpointermove={pull}
		onpointerup={() => (pulling = false)}
		onpointercancel={() => (pulling = false)}
	>
		<path d={square + ' ' + hole} class="sheet" />
		<path d={square + ' ' + loopPath} class="shade" />
		<path d={hole} class="hole" />
		{#each [1, -1] as e (e)}
			{@const y = Q0[1] + (e * SQ) / 2}
			{@const x = Q0[0] - (e * SQ) / 2}
			<path d="M {Q0[0] - SQ / 2} {y} H {Q0[0] + SQ / 2} M {Q0[0] - 4} {y - 5} l 7 5 l -7 5" class="side a" />
			<path d="M {x} {Q0[1] + SQ / 2} V {Q0[1] - SQ / 2} M {x - 5} {Q0[1] + 4} l 5 -7 l 5 7" class="side b" />
			<SvgTeX x={Q0[0]} y={y + 14 * e} tex="a" size={15} color="var(--gold-bright)" w={24} h={20} />
			<SvgTeX x={x - 14 * e} y={Q0[1]} tex="b" size={15} color="var(--violet)" w={24} h={20} />
		{/each}
		<path d={loopPath} class="grip" />
		<path d={loopPath} class="loop" />
		<circle cx={beadAt[0]} cy={beadAt[1]} r="4" class="bead" />
	</svg>
</div>
</div>
<Controls>
	<Toggle bind:checked={showAB} label={say('Show a and b', 'نمایشِ a و b')} />
	<div class="read">
		<div><span class="tag">{say('homology', 'همولوژی')}</span> <TeX tex={say(String.raw`[\text{loop}] = [\partial(\text{shaded})] = 0 \in H_1`, String.raw`[\text{حلقه}] = [\partial(\text{سطح})] = 0 \in H_1`)} /></div>
		<div><span class="tag">{say('homotopy', 'هموتوپی')}</span> <TeX tex={say(String.raw`\text{loop} \simeq aba^{-1}b^{-1} \neq 1 \in \pi_1`, String.raw`\text{حلقه} \simeq aba^{-1}b^{-1} \neq 1 \in \pi_1`)} /></div>
	</div>
</Controls>

<style>
	.pair {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
	}
	.stage {
		position: relative;
		flex: 1 1 400px;
		min-width: 0;
	}
	.flat {
		flex: 0 1 220px;
		padding: 0.4rem 0.9rem;
	}
	.flat svg {
		display: block;
		width: 100%;
		touch-action: none;
	}
	.sheet {
		fill: rgba(116, 169, 255, 0.12);
		fill-rule: evenodd;
	}
	.shade {
		fill: rgba(95, 214, 207, 0.42);
		fill-rule: evenodd;
	}
	.hole {
		fill: rgba(4, 6, 14, 0.8);
		stroke: var(--rose);
		stroke-width: 2.2;
	}
	.side {
		fill: none;
		stroke-width: 2.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.side.a {
		stroke: var(--gold-bright);
	}
	.side.b {
		stroke: var(--violet);
	}
	.loop {
		fill: none;
		stroke: #8ff5ee;
		stroke-width: 3;
		pointer-events: none;
	}
	.grip {
		fill: none;
		stroke: transparent;
		stroke-width: 18;
		cursor: grab;
	}
	.bead {
		fill: #fff;
		stroke: #0b1020;
		stroke-width: 1;
		pointer-events: none;
	}
	.keys {
		position: absolute;
		inset: 0;
		pointer-events: none;
		outline: none;
	}
	.keys:focus-visible {
		outline: 2px solid var(--gold-bright);
		outline-offset: -4px;
	}
	.read {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		font-size: 0.92rem;
		color: var(--ink-bright);
	}
	.tag {
		display: inline-block;
		min-width: 5.6rem;
		font-size: 0.66rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}
</style>
