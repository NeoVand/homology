<script lang="ts">
	// Figure: the Gauss–Bonnet sculptor. A triangulated sphere (or torus) that
	// the reader deforms. Each vertex is coloured by its curvature (angle defect
	// divided by its share of area): warm gold where the surface is curved like a
	// ball, cool teal where it is curved like a saddle, a bright line where it is
	// flat. However wildly the colours change, the total angle defect stays
	// exactly 2π·χ: 4π for the sphere, 0 for the torus.
	import { dayDefine } from '$lib/three/materials';
	import { onMount } from 'svelte';
	import { t } from '$lib/i18n';
	import { dec } from './say';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { PauseIcon, PlayIcon, ResetIcon } from '$lib/icons';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import type * as THREE_NS from 'three';
	import { angleDefects, eulerCharacteristic, icosphere, shapeSphere, shapeTorus, torusGrid, vertexAreas, type Bump } from './mesh';

	type Mode = 'sphere' | 'torus';
	let mode = $state<Mode>('sphere');
	// one deformation, played like a film: from the round surface bumps grow, ripples spread, the
	// whole squashes one way and the other and twists — the total stays put
	let deform = $state(0.5);
	const strength = $derived(1.4 * deform);
	const waves = $derived(0.2 * deform);
	const squash = $derived(1 - 0.45 * Math.sin(2 * Math.PI * deform));
	const twist = $derived(1.3 * deform);
	let clickMode = $state<'pull' | 'push'>('pull');
	let wobble = $state(false);
	let clicks = $state<Bump[]>([]);
	// counts for the default sphere (icosphere level 5), so the readout is right before WebGL starts
	let stats = $state({ total: 2, pos: 2, neg: 0, V: 10242, E: 30720, F: 20480 });
	let live = $state(false);

	const TAU = Math.PI * 2;
	const dir = (lon: number, lat: number): [number, number, number] => [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)];
	const presetBumps: Record<Mode, Bump[]> = {
		sphere: [
			{ at: dir(0.5, 0.75), amp: 0.62, width: 0.34 },
			{ at: dir(3.4, -0.35), amp: -0.42, width: 0.42 },
			{ at: dir(2.0, 0.2), amp: 0.4, width: 0.24 },
			{ at: dir(5.1, -0.9), amp: 0.3, width: 0.3 }
		],
		torus: [
			{ at: [0.9, 0.3, 0], amp: 0.75, width: 0.32 },
			{ at: [3.6, 2.8, 0], amp: -0.4, width: 0.4 },
			{ at: [5.2, 0.9, 0], amp: 0.45, width: 0.26 }
		]
	};

	const vert = /* glsl */ `
		attribute float aK;
		varying vec3 vN;
		varying vec3 vW;
		varying float vK;
		void main() {
			vK = aK;
			vec4 w = modelMatrix * vec4(position, 1.0);
			vW = w.xyz;
			vN = normalize(mat3(modelMatrix) * normal);
			gl_Position = projectionMatrix * viewMatrix * w;
		}
	`;
	const frag = /* glsl */ `
		uniform float uTime;
		varying vec3 vN;
		varying vec3 vW;
		varying float vK;
		vec3 warm(float t) {
			return mix(vec3(0.97, 0.82, 0.50), vec3(0.98, 0.50, 0.58), smoothstep(0.6, 1.0, t));
		}
		vec3 cool(float t) {
			return mix(vec3(0.33, 0.85, 0.81), vec3(0.42, 0.58, 1.0), smoothstep(0.6, 1.0, t));
		}
		void main() {
			vec3 N = normalize(vN);
			if (!gl_FrontFacing) N = -N;
			vec3 V = normalize(cameraPosition - vW);
			float ndv = clamp(dot(N, V), 0.0, 1.0);
			float t = clamp(vK, -1.0, 1.0);
			vec3 neutral = vec3(0.17, 0.18, 0.40);
			vec3 base = t >= 0.0 ? mix(neutral, warm(t), smoothstep(0.0, 0.6, t)) : mix(neutral, cool(-t), smoothstep(0.0, 0.6, -t));
			vec3 L1 = normalize(vec3(0.5, 0.9, 0.6));
			vec3 L2 = normalize(vec3(-0.7, 0.25, -0.5));
			float diff = 0.32 + 0.62 * max(dot(N, L1), 0.0) + 0.22 * max(dot(N, L2), 0.0);
			float spec = pow(max(dot(N, normalize(L1 + V)), 0.0), 64.0);
			float fres = pow(1.0 - ndv, 3.0);
			// a thin-film sheen at grazing angles, as on the book's other surfaces
			vec3 sheen = 0.52 + 0.48 * cos(6.28318 * (0.9 * (1.0 - ndv) + 0.05 * uTime + vec3(0.02, 0.36, 0.62)));
			vec3 col = base * diff + vec3(1.0, 0.97, 0.9) * spec * 0.45 + sheen * fres * 0.35;
			// the parabolic line, where the curvature changes sign
			float w = max(fwidth(t), 1e-4);
			float line = 1.0 - smoothstep(0.0, 1.6 * w, abs(t));
			col = mix(col, vec3(1.0, 0.97, 0.88), line * 0.85);
			// faint contour lines of curvature
			float c = abs(fract(t * 5.0 + 0.5) - 0.5) / max(fwidth(t * 5.0), 1e-4);
			col += vec3(0.07) * (1.0 - smoothstep(0.0, 1.0, c));
			#ifdef DAY
			// porcelain, with the curvature washed into it
			neutral = vec3(0.93, 0.93, 0.965);
			vec3 hot = mix(vec3(0.97, 0.78, 0.36), vec3(0.93, 0.42, 0.5), smoothstep(0.6, 1.0, t));
			vec3 cold = mix(vec3(0.42, 0.83, 0.8), vec3(0.4, 0.56, 0.96), smoothstep(0.6, 1.0, -t));
			base = t >= 0.0 ? mix(neutral, hot, smoothstep(0.0, 0.6, t)) : mix(neutral, cold, smoothstep(0.0, 0.6, -t));
			col = base * (0.66 + 0.36 * max(dot(N, L1), 0.0) + 0.1 * max(dot(N, L2), 0.0));
			col = mix(col, sheen * vec3(0.6, 0.58, 0.72), 0.5 * fres);
			col = mix(col, vec3(0.15, 0.18, 0.34), line * 0.85);
			col *= 1.0 - 0.1 * (1.0 - smoothstep(0.0, 1.0, abs(fract(t * 5.0 + 0.5) - 0.5) / max(fwidth(t * 5.0), 1e-4)));
			col += (1.0 - col) * spec * 0.7;
			#endif
			gl_FragColor = vec4(col, 1.0);
		}
	`;

	let api: { rebuild(): void; reshape(): void } | null = null;
	let wobbleApi: ((on: boolean) => void) | null = null;
	let wobblePhase = 0;

	function setup(ctx: SceneContext) {
		const { scene, THREE, invalidate, canvas, pick, onFrame } = ctx;
		// on a narrow (portrait) canvas, step back so the sculpted surface stays in frame
		const unfit = fitCamera(ctx, 1.5);
		const material = new THREE.ShaderMaterial({
			defines: dayDefine(),
			vertexShader: vert,
			fragmentShader: frag,
			uniforms: { uTime: { value: 0 } },
			side: THREE.DoubleSide
		});
		let mesh: THREE_NS.Mesh | null = null;
		let geo: THREE_NS.BufferGeometry | null = null;
		let tri: Uint32Array = new Uint32Array();
		let basePos: Float64Array = new Float64Array(); // unit icosphere (sphere mode)
		let uv: Float64Array = new Float64Array(); // grid angles (torus mode)
		let pos: Float64Array = new Float64Array();
		let defects: Float64Array = new Float64Array();
		let areas: Float64Array = new Float64Array();
		let builtMode: Mode | null = null;

		function build() {
			if (mesh) {
				scene.remove(mesh);
				geo?.dispose();
			}
			if (mode === 'sphere') {
				const m = icosphere(5);
				basePos = m.pos;
				tri = m.tri;
			} else {
				const g = torusGrid(200, 72);
				uv = g.uv;
				tri = g.tri;
			}
			const n = mode === 'sphere' ? basePos.length / 3 : uv.length / 2;
			pos = new Float64Array(n * 3);
			defects = new Float64Array(n);
			areas = new Float64Array(n);
			geo = new THREE.BufferGeometry();
			geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
			geo.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(n), 1));
			geo.setIndex(new THREE.BufferAttribute(tri, 1));
			mesh = new THREE.Mesh(geo, material);
			scene.add(mesh);
			builtMode = mode;
			const E = (tri.length / 3) * 1.5;
			stats.V = n;
			stats.E = E;
			stats.F = tri.length / 3;
			void eulerCharacteristic; // (V − E + F is computed from these counts; tested in charclasses.test.ts)
		}

		function reshape() {
			if (!geo) return;
			const s = strength;
			// while wobbling, each bump breathes in and out with its own phase
			const wob = (i: number) => (wobble ? 0.45 * Math.sin(wobblePhase + 1.9 * i) : 0);
			const bumps = [...presetBumps[mode].map((b, i) => ({ ...b, amp: b.amp * (s + Math.max(s, 0.6) * wob(i)) })), ...clicks];
			if (mode === 'sphere') shapeSphere(basePos, pos, { R: 1.3, bumps, waves, squash, twist });
			else shapeTorus(uv, pos, { R: 1.45, r: 0.55, bumps, waves, squash, twist });
			angleDefects({ pos, tri }, defects);
			vertexAreas({ pos, tri }, areas);
			const P = geo.attributes.position as THREE_NS.BufferAttribute;
			const K = geo.attributes.aK as THREE_NS.BufferAttribute;
			const pa = P.array as Float32Array;
			const ka = K.array as Float32Array;
			const kScale = mode === 'sphere' ? 1.15 : 1.6;
			let total = 0;
			let tp = 0;
			let tn = 0;
			for (let i = 0; i < defects.length; i++) {
				const d = defects[i];
				total += d;
				if (d > 0) tp += d;
				else tn += d;
				ka[i] = Math.tanh(d / Math.max(areas[i], 1e-9) / kScale);
			}
			for (let i = 0; i < pos.length; i++) pa[i] = pos[i];
			P.needsUpdate = true;
			K.needsUpdate = true;
			geo.computeVertexNormals();
			geo.computeBoundingSphere();
			stats.total = total / TAU;
			stats.pos = tp / TAU;
			stats.neg = tn / TAU;
			live = true;
			invalidate();
		}

		api = {
			rebuild() {
				if (builtMode !== mode) build();
				reshape();
			},
			reshape
		};
		api.rebuild();

		// click (without dragging) to push or pull the surface there
		let down: { x: number; y: number; t: number } | null = null;
		const onDown = (e: PointerEvent) => (down = { x: e.clientX, y: e.clientY, t: performance.now() });
		const onUp = (e: PointerEvent) => {
			if (!down || !mesh) return;
			const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
			const quick = performance.now() - down.t < 400;
			down = null;
			if (moved > 6 || !quick) return;
			const hit = pick(e, [mesh])[0];
			if (!hit || hit.face == null) return;
			const vi = hit.face.a;
			let at: [number, number, number];
			if (builtMode === 'sphere') at = [basePos[3 * vi], basePos[3 * vi + 1], basePos[3 * vi + 2]];
			else at = [uv[2 * vi], uv[2 * vi + 1], 0];
			const b: Bump = { at, amp: clickMode === 'pull' ? 0.42 : -0.3, width: builtMode === 'sphere' ? 0.22 : 0.24 };
			clicks = [...clicks.slice(-9), b];
		};
		canvas.addEventListener('pointerdown', onDown);
		canvas.addEventListener('pointerup', onUp);

		// wobbling animates the bumps (only while switched on)
		let offFrame: (() => void) | null = null;
		const setWobble = (on: boolean) => {
			if (on && !offFrame)
				offFrame = onFrame((now) => {
					wobblePhase = now * 1.3;
					material.uniforms.uTime.value = now;
					reshape();
				});
			if (!on && offFrame) {
				offFrame();
				offFrame = null;
				reshape();
			}
		};
		wobbleApi = setWobble;
		// the toggle may have been switched before the scene existed
		setWobble(wobble);

		return {
			dispose() {
				unfit();
				api = null;
				offFrame?.();
				wobbleApi = null;
				canvas.removeEventListener('pointerdown', onDown);
				canvas.removeEventListener('pointerup', onUp);
				material.dispose();
			}
		};
	}

	$effect(() => {
		// read the state before the optional call, so the effect tracks it even while the scene does not exist yet
		const on = wobble;
		wobbleApi?.(on);
	});
	$effect(() => {
		void mode;
		void strength;
		void waves;
		void squash;
		void twist;
		void clicks;
		api?.rebuild();
	});

	function setMode(m: Mode) {
		clicks = [];
		mode = m;
	}
	function reset() {
		clicks = [];
		deform = 0;
	}
	onMount(() => () => (api = null));

	const chi = $derived(mode === 'sphere' ? 2 : 0);
	// the balance: the positive part is laid off from 0, the negative part back from its end, on a
	// scale that changes only when it must
	const top = $derived([4, 6, 9, 14, 22, 40].find((m) => stats.pos < 0.97 * m) ?? 80);
	const at = $derived((v: number) => (100 * (v + 0.06 * top)) / (1.06 * top));
</script>

<Scene3D
	{setup}
	height={480}
	camera={{ position: [0, 1.5, 5.6], target: [0, 0, 0], fov: 40 }}
	controls={{ autoRotate: true, autoRotateSpeed: 0.5 }}
	label={t(
		'A sculpted sphere or torus coloured by Gaussian curvature: gold where it curves like a ball, teal where it curves like a saddle, a bright line where the curvature changes sign. A readout shows that the total curvature does not change.',
		'کره یا چنبره‌ای که پستی و بلندی گرفته و به رنگ انحنای گاوسی‌اش درآمده است: طلایی جایی که مثل توپ خم شده، فیروزه‌ای جایی که مثل زین خم شده و خطی روشن جایی که علامت انحنا عوض می‌شود. عددها نشان می‌دهند که انحنای کل تغییر نمی‌کند.'
	)}
/>

<div class="readout ui" aria-live="polite">
	<div class="big">
		<span class="lbl">{t('total curvature ÷ 2π', 'انحنای کل، بخش بر \u20662π\u2069')}</span>
		<span class="sum" dir="ltr">
			<span class="total nums">{dec(stats.total, 3)}</span>
			<span class="eq"><TeX tex={`= \\chi = ${chi}`} /></span>
		</span>
	</div>
	<!-- on this line numbers grow to the right in both editions -->
	<div class="balance" dir="ltr" aria-hidden="true">
		<i class="tick" style="left:{at(0)}%"></i>
		<span class="fill warm" style="left:{at(0)}%; width:{at(stats.pos) - at(0)}%"></span>
		<span class="fill cool" style="left:{at(stats.pos + stats.neg)}%; width:{at(stats.pos) - at(stats.pos + stats.neg)}%"></span>
		<i class="goal" style="left:{at(chi)}%"></i>
		<b class="z" style="left:{at(0)}%" class:hide={chi === 0}>0</b>
		<b class="g" style="left:{at(chi)}%">χ</b>
	</div>
	<div class="parts">
		<span><i class="sw warm"></i>{t('positive part', 'بخشِ مثبت')} <strong class="nums">{live ? dec(stats.pos) : '—'}</strong></span>
		<span><i class="sw cool"></i>{t('negative part', 'بخشِ منفی')} <strong class="nums">{live ? dec(stats.neg) : '—'}</strong></span>
	</div>
	<div class="count">
		<TeX tex={`V - E + F = ${stats.V} - ${stats.E} + ${stats.F} = ${stats.V - stats.E + stats.F}`} />
	</div>
</div>

<Controls>
	<Segmented
		value={mode}
		options={[
			{ value: 'sphere', label: t('Sphere', 'کره') },
			{ value: 'torus', label: t('Torus', 'چنبره') }
		]}
		label={t('Surface', 'رویه')}
		onchange={(v) => setMode(v)}
	/>
	<Timeline bind:value={deform} loop duration={6} from={t('round', 'گِرد')} to={t('sculpted', 'تراشیده')} label={t('Deforming the surface', 'تغییر شکل دادن رویه')} />
	<Segmented
		bind:value={clickMode}
		options={[
			{ value: 'pull', label: t('Click pulls out', 'کلیک بیرون می‌کشد') },
			{ value: 'push', label: t('Click pushes in', 'کلیک فرو می‌برد') }
		]}
		label={t('Click to sculpt', 'کلیک برای تراشیدن')}
	/>
	<Button icon={wobble ? PauseIcon : PlayIcon} onclick={() => (wobble = !wobble)} active={wobble}>{wobble ? t('Stop', 'توقف') : t('Wobble', 'لرزش')}</Button>
	<Button onclick={reset} icon={ResetIcon}>{t('Round again', 'دوباره گِرد')}</Button>
</Controls>

<style>
	.readout {
		display: grid;
		gap: 0.45rem;
		padding: 0.6rem 1.2rem 0.8rem;
		font-size: 0.84rem;
	}
	.big {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.3rem 0.8rem;
	}
	.lbl {
		color: var(--ink-dim);
		letter-spacing: 0.04em;
	}
	.total {
		font-size: 1.6rem;
		font-weight: 700;
		color: var(--gold-bright);
		text-shadow: 0 0 16px rgba(242, 205, 135, 0.45);
	}
	.sum {
		display: inline-flex;
		align-items: baseline;
		gap: 0.6rem;
	}
	.eq {
		color: var(--ink-bright);
		font-size: 1rem;
	}
	.balance {
		position: relative;
		height: 3.1rem;
		margin: 0 0.4rem;
	}
	.fill,
	.tick,
	.goal {
		position: absolute;
	}
	.fill {
		height: 0.62rem;
		border-radius: 3px;
	}
	.fill.warm {
		top: 0.2rem;
		background: linear-gradient(90deg, #b98a45, #f4d08a);
	}
	.fill.cool {
		top: 1.02rem;
		background: linear-gradient(90deg, #6fe3da, #2f8f96);
	}
	.tick {
		top: 0;
		height: 1.85rem;
		border-left: 1px solid rgba(235, 229, 213, 0.45);
	}
	.goal {
		top: -0.1rem;
		height: 2.05rem;
		width: 2px;
		margin-left: -1px;
		background: #fff6dc;
		box-shadow: 0 0 8px rgba(255, 240, 200, 0.8);
	}
	.balance b {
		position: absolute;
		top: 1.95rem;
		transform: translateX(-50%);
		font-size: 0.78rem;
		font-weight: 600;
		color: var(--ink-dim);
	}
	.balance b.g {
		color: #fff6dc;
		font-size: 0.95rem;
	}
	.balance b.hide {
		display: none;
	}
	.parts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1.6rem;
		color: var(--ink-dim);
	}
	.parts strong {
		color: var(--ink-bright);
		font-weight: 600;
	}
	.sw {
		display: inline-block;
		width: 0.7rem;
		height: 0.7rem;
		border-radius: 3px;
		margin-inline-end: 0.45rem;
		vertical-align: -0.05rem;
	}
	.sw.warm {
		background: #f0c67a;
	}
	.sw.cool {
		background: #55cfc8;
	}
	.count {
		color: var(--ink-dim);
		overflow-x: auto;
	}
</style>
