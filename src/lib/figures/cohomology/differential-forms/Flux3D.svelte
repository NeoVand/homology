<script lang="ts">
	// Figure (3D): the divergence theorem. A glowing blob is a source (div F > 0
	// there and ≈ 0 elsewhere); particles stream out of it. Drag the glass
	// sphere along its axis, or its rim to resize it: the flux out through its
	// surface always equals the total divergence inside — even with a wind
	// blowing through. Arrows that leave are gold and start on the glass; arrows
	// that enter are teal and end on it, so both kinds are seen from outside.
	import { theme } from '$lib/theme';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';
	import { glowPoint, pointCloud, color, glowBlending, streakMaterial, dayDefine } from '$lib/three/materials';
	import { sphere, surfaceGeometry } from '$lib/three/surfaces';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isFa, t } from '$lib/i18n';
	import { makeArrows, softLight } from './arrows3d';
	import { BLOB_S, ballDivergence, field, sphereFlows, type V3 } from './flux3d';
	import { fmtTeX } from './calc';
	import { mulberry } from './flow';

	const WIND = 0.22;
	const CX_MIN = -0.4;
	const CX_MAX = 2.4;
	const R_MIN = 0.5;
	const R_MAX = 1.35;
	let cx = $state(0.45);
	let R = $state(1.15);
	const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
	let wind = $state(false);
	let innerWidth = $state(1000);

	const flows = $derived(sphereFlows([cx, 0, 0], R, wind ? WIND : 0));
	const flux = $derived(flows.out - flows.in);
	const inside = $derived(ballDivergence([cx, 0, 0], R));

	let api: { set(cx: number, R: number, wind: boolean): void } | null = null;

	function setup(ctx: SceneContext) {
		// on a narrow (portrait) canvas, step back so the sphere and its arrows stay in frame
		const unfit = fitCamera(ctx, 1.6, 0.72);
		const { THREE, scene, reducedMotion, invalidate, label } = ctx;
		const rand = mulberry(5);
		const gauss = () => {
			// Box–Muller
			const u = Math.max(1e-9, rand());
			const v = rand();
			return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
		};
		const sigma = BLOB_S / Math.SQRT2;

		// the source blob
		const blob = new Float32Array(1600 * 3);
		for (let i = 0; i < 1600; i++) {
			blob[3 * i] = gauss() * sigma;
			blob[3 * i + 1] = gauss() * sigma;
			blob[3 * i + 2] = gauss() * sigma;
		}
		scene.add(pointCloud(blob, { color: 'gold', size: 0.07, opacity: 0.75 }));
		scene.add(glowPoint([0, 0, 0], { color: 'gold', size: 0.06, halo: 16 }));
		label([0, -0.6, 0], t('source', 'چشمه'), { className: isFa() ? 'gold small' : 'gold small tag' });
		softLight(ctx);

		// the glass sphere: clear in the middle, brighter towards its rim, with a faint
		// net of lines and no shine, so that nothing on it can be taken for the source
		const glass = (side: 0 | 1) =>
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				side: side ? THREE.FrontSide : THREE.BackSide,
				blending: glowBlending(),
				defines: dayDefine(),
				vertexShader: `varying vec3 vN; varying vec3 vV; varying vec2 vUv;
					void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * position); vV = normalize(-p.xyz); vUv = uv; gl_Position = projectionMatrix * p; }`,
				fragmentShader: `varying vec3 vN; varying vec3 vV; varying vec2 vUv;
					float net(float x) { float f = abs(fract(x - 0.5) - 0.5) / fwidth(x); return 1.0 - smoothstep(0.6, 1.5, f); }
					void main() {
						float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
						float lines = max(net(vUv.x * 24.0), net(vUv.y * 12.0));
						float a = ${side ? '0.05 + 0.5 * pow(f, 3.0) + 0.16 * lines' : '0.02 + 0.07 * lines'};
						#ifdef DAY
						gl_FragColor = vec4(mix(vec3(0.36, 0.5, 0.86), vec3(0.22, 0.34, 0.72), f), 0.9 * a);
						#else
						gl_FragColor = vec4(mix(vec3(0.42, 0.56, 0.95), vec3(0.72, 0.8, 1.0), f), a);
						#endif
					}`
			});
		const sph = new THREE.Group();
		const ball = surfaceGeometry(sphere(1), 96, 48);
		for (const side of [0, 1] as const) {
			const m = new THREE.Mesh(ball, glass(side));
			m.renderOrder = 2 + side;
			sph.add(m);
		}
		scene.add(sph);

		// flux arrows on the sphere (Fibonacci points)
		const NA = 150;
		const dirs: V3[] = [];
		const ga = Math.PI * (3 - Math.sqrt(5));
		for (let i = 0; i < NA; i++) {
			const y = 1 - (2 * (i + 0.5)) / NA;
			const r = Math.sqrt(1 - y * y);
			dirs.push([r * Math.cos(ga * i), y, r * Math.sin(ga * i)]);
		}
		const arrows = makeArrows(ctx, NA, { radius: 0.013, headLength: 0.14 });
		const gold = color(0xf2c46c);
		const teal = color(0x3fc4bd);

		// streaming particles
		const streak = theme.day ? color('gold') : { r: 0.96, g: 0.86, b: 0.6 };
		const NP = reducedMotion ? 0 : 520;
		const K = 7;
		const hist = new Float32Array(NP * K * 3);
		const age = new Float32Array(NP);
		const life = new Float32Array(NP);
		const pPos0 = new Float32Array(NP * 3);
		const tPos = new Float32Array(NP * (K - 1) * 2 * 3);
		const tCol = new Float32Array(NP * (K - 1) * 2 * 3);
		const tGeo = new THREE.BufferGeometry();
		tGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
		tGeo.setAttribute('color', new THREE.BufferAttribute(tCol, 3));
		const heads = pointCloud(pPos0, { color: 'goldPale', size: 0.055, opacity: 0.95 });
		const pPos = heads.geometry.attributes.position.array as Float32Array;
		const trails = new THREE.LineSegments(
			tGeo,
			streakMaterial()
		);
		if (NP) scene.add(trails, heads);

		let windOn = false;
		function spawn(i: number) {
			let p: V3;
			if (windOn && rand() < 0.45) p = [-3.2, (rand() - 0.5) * 3.2, (rand() - 0.5) * 3.2];
			else p = [gauss() * sigma, gauss() * sigma, gauss() * sigma];
			for (let k = 0; k < K; k++) hist.set(p, 3 * (i * K + k));
			age[i] = 0;
			life[i] = 2.5 + 3 * rand();
		}
		for (let i = 0; i < NP; i++) {
			spawn(i);
			age[i] = rand() * life[i];
		}

		function setArrows(c: number, rad: number, w: number) {
			sph.position.set(c, 0, 0);
			sph.scale.setScalar(rad);
			for (let i = 0; i < NA; i++) {
				const n = dirs[i];
				const at: V3 = [c + rad * n[0], rad * n[1], rad * n[2]];
				const F = field(at, w);
				const fn = F[0] * n[0] + F[1] * n[1] + F[2] * n[2];
				const L = 0.62 * Math.tanh(Math.abs(fn) * 9);
				const off: V3 = [at[0] + n[0] * L, at[1] + n[1] * L, at[2] + n[2] * L];
				if (fn >= 0) arrows.set(i, at, off, gold);
				else arrows.set(i, off, at, teal);
			}
			arrows.commit();
		}

		api = {
			set(c, rad, w) {
				windOn = w;
				setArrows(c, rad, w ? WIND : 0);
				invalidate();
			}
		};
		api.set(cx, R, wind);

		const step = (dt: number) => {
			const w = windOn ? WIND : 0;
			let li = 0;
			for (let i = 0; i < NP; i++) {
				const b = 3 * i * K;
				for (let k = K - 1; k > 0; k--) {
					hist[b + 3 * k] = hist[b + 3 * (k - 1)];
					hist[b + 3 * k + 1] = hist[b + 3 * (k - 1) + 1];
					hist[b + 3 * k + 2] = hist[b + 3 * (k - 1) + 2];
				}
				const p: V3 = [hist[b], hist[b + 1], hist[b + 2]];
				const v1 = field(p, w);
				const sp = 3.2;
				const mid: V3 = [p[0] + v1[0] * sp * dt * 0.5, p[1] + v1[1] * sp * dt * 0.5, p[2] + v1[2] * sp * dt * 0.5];
				const v2 = field(mid, w);
				p[0] += v2[0] * sp * dt;
				p[1] += v2[1] * sp * dt;
				p[2] += v2[2] * sp * dt;
				hist[b] = p[0];
				hist[b + 1] = p[1];
				hist[b + 2] = p[2];
				age[i] += dt;
				if (age[i] > life[i] || Math.abs(p[0]) > 4.2 || Math.abs(p[1]) > 2.6 || Math.abs(p[2]) > 2.6) spawn(i);
				const q = age[i] / life[i];
				const A = Math.min(1, q * 4) * Math.min(1, (1 - q) * 3);
				pPos[3 * i] = hist[b];
				pPos[3 * i + 1] = hist[b + 1];
				pPos[3 * i + 2] = hist[b + 2];
				for (let k = 0; k < K - 1; k++) {
					const fa = A * (1 - k / (K - 1)) * 0.7;
					const fb = A * (1 - (k + 1) / (K - 1)) * 0.7;
					tPos.set([hist[b + 3 * k], hist[b + 3 * k + 1], hist[b + 3 * k + 2]], 3 * li);
					tCol.set([streak.r * fa, streak.g * fa, streak.b * fa], 3 * li);
					li++;
					tPos.set([hist[b + 3 * k + 3], hist[b + 3 * k + 4], hist[b + 3 * k + 5]], 3 * li);
					tCol.set([streak.r * fb, streak.g * fb, streak.b * fb], 3 * li);
					li++;
				}
			}
			heads.geometry.attributes.position.needsUpdate = true;
			tGeo.attributes.position.needsUpdate = true;
			tGeo.attributes.color.needsUpdate = true;
		};

		// ── drag the sphere along its axis, or its rim to resize it ──
		const { canvas, camera, controls, project } = ctx;
		// the rim: a thin ring on the sphere's silhouette, shown while it can be grabbed
		const rimMat = new THREE.MeshBasicMaterial({
			color: color(0xf6d394),
			transparent: true,
			opacity: 0,
			depthTest: false,
			depthWrite: false,
			blending: glowBlending()
		});
		const rim = new THREE.Mesh(new THREE.RingGeometry(0.99, 1.01, 160), rimMat);
		rim.renderOrder = 6;
		scene.add(rim);
		let rimR = 0;
		let rimGlow = 0;
		const toCam = new THREE.Vector3();
		const right = new THREE.Vector3();
		/** the silhouette circle of the sphere: its centre, and its radius in world units */
		function silhouette() {
			toCam.copy(camera.position).sub(sph.position);
			const D = toCam.length();
			const rad = sph.scale.x;
			const centre = sph.position.clone().addScaledVector(toCam.normalize(), (rad * rad) / D);
			return { centre, rs: rad * Math.sqrt(Math.max(0, 1 - (rad * rad) / (D * D))) };
		}
		/** the silhouette on screen, in CSS px of the canvas */
		function onScreen() {
			const { centre, rs } = silhouette();
			right.setFromMatrixColumn(camera.matrixWorld, 0);
			const c = project(centre);
			const e = project(centre.clone().addScaledVector(right, rs));
			const ax = project(new THREE.Vector3(sph.position.x + 1, 0, 0));
			const o = project(sph.position);
			return { c, r: Math.hypot(e.x - c.x, e.y - c.y), axis: { x: ax.x - o.x, y: ax.y - o.y } };
		}
		const pointer = (e: PointerEvent) => {
			const b = canvas.getBoundingClientRect();
			return { x: e.clientX - b.left, y: e.clientY - b.top };
		};
		function hitTest(e: PointerEvent): 'rim' | 'body' | null {
			const q = pointer(e);
			const s = onScreen();
			const d = Math.hypot(q.x - s.c.x, q.y - s.c.y);
			if (Math.abs(d - s.r) < 12) return 'rim';
			return d < s.r ? 'body' : null;
		}
		const resizeCursor = (e: PointerEvent) => {
			const q = pointer(e);
			const c = onScreen().c;
			const a = ((Math.atan2(q.y - c.y, q.x - c.x) * 180) / Math.PI + 180) % 180;
			return a < 22.5 || a >= 157.5 ? 'ew-resize' : a < 67.5 ? 'nwse-resize' : a < 112.5 ? 'ns-resize' : 'nesw-resize';
		};
		let held: 'rim' | 'body' | null = null;
		let hover: 'rim' | 'body' | null = null;
		let last = { x: 0, y: 0 };
		let controlsWere = true;
		const onDown = (e: PointerEvent) => {
			if (e.button !== 0) return;
			held = hitTest(e);
			if (!held) return;
			last = pointer(e);
			controlsWere = controls?.enabled ?? false;
			if (controls) controls.enabled = false;
			canvas.setPointerCapture(e.pointerId);
			canvas.style.cursor = held === 'rim' ? resizeCursor(e) : 'grabbing';
			invalidate();
		};
		const onMove = (e: PointerEvent) => {
			if (!held) {
				if (e.pointerType !== 'mouse') return;
				const h = hitTest(e);
				if (h !== hover) invalidate();
				hover = h;
				canvas.style.cursor = h === 'rim' ? resizeCursor(e) : h === 'body' ? 'grab' : '';
				return;
			}
			const q = pointer(e);
			const s = onScreen();
			if (held === 'rim') {
				// scale the radius until the rim on screen sits under the pointer
				const d = Math.hypot(q.x - s.c.x, q.y - s.c.y);
				if (s.r > 1) R = clamp(R * (d / s.r), R_MIN, R_MAX);
			} else {
				// along the sphere's axis: the pointer's motion projected on the axis as drawn
				const a = s.axis;
				const L2 = Math.max(a.x * a.x + a.y * a.y, 400);
				cx = clamp(cx + ((q.x - last.x) * a.x + (q.y - last.y) * a.y) / L2, CX_MIN, CX_MAX);
			}
			last = q;
		};
		const onUp = () => {
			if (!held) return;
			held = null;
			if (controls) controls.enabled = controlsWere;
			canvas.style.cursor = '';
			invalidate();
		};
		const onLeave = () => {
			if (held || !hover) return;
			hover = null;
			invalidate();
		};
		// capture phase: runs before OrbitControls, which then finds itself disabled
		canvas.addEventListener('pointerdown', onDown, { capture: true });
		canvas.addEventListener('pointermove', onMove);
		canvas.addEventListener('pointerup', onUp);
		canvas.addEventListener('pointercancel', onUp);
		canvas.addEventListener('pointerleave', onLeave);

		function placeRim(dt: number) {
			const { centre, rs } = silhouette();
			rim.position.copy(centre);
			rim.quaternion.copy(camera.quaternion);
			if (Math.abs(rs - rimR) > 1e-3) {
				rimR = rs;
				rim.geometry.dispose();
				rim.geometry = new THREE.RingGeometry(rs - 0.012, rs + 0.012, 160);
			}
			const want = held === 'rim' ? 0.9 : hover === 'rim' ? 0.6 : 0;
			rimGlow += (want - rimGlow) * Math.min(1, dt * 14);
			rimMat.opacity = rimGlow;
			rim.visible = rimGlow > 0.01;
		}

		return {
			update: (_t: number, dt: number) => {
				placeRim(dt);
				if (NP) step(Math.min(dt, 1 / 30));
			},
			dispose: () => {
				unfit();
				api = null;
				rim.geometry.dispose();
				rimMat.dispose();
				canvas.removeEventListener('pointerdown', onDown, { capture: true });
				canvas.removeEventListener('pointermove', onMove);
				canvas.removeEventListener('pointerup', onUp);
				canvas.removeEventListener('pointercancel', onUp);
				canvas.removeEventListener('pointerleave', onLeave);
			}
		};
	}

	// the keyboard way: focus the picture and use the arrow keys
	function keyFor(set: (d: number) => void) {
		return (e: KeyboardEvent) => {
			const k = ({ ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 } as Record<string, number>)[e.key];
			if (!k) return;
			e.preventDefault();
			set((e.shiftKey ? 10 : 1) * k);
		};
	}
	const keyMove = keyFor((d) => (cx = clamp(cx + 0.02 * d, CX_MIN, CX_MAX)));
	const keySize = keyFor((d) => (R = clamp(R + 0.02 * d, R_MIN, R_MAX)));

	$effect(() => {
		// read the state first: `api?.` would short-circuit and skip subscribing
		const c = cx;
		const r = R;
		const w = wind;
		api?.set(c, r, w);
	});
</script>

<svelte:window bind:innerWidth />

<div class="flux3d">
	<div class="stage">
		<Scene3D
			{setup}
			height={innerWidth < 640 ? 380 : 470}
			camera={{ position: [1.35, 1.75, 5.9], target: [0.85, 0, 0], fov: 38 }}
			controls={{ minPolarAngle: 0.3, maxPolarAngle: 2.6 }}
			animate
			label={t(
				'A glowing source of fluid with particles streaming out of it, and a transparent sphere, which can be dragged along its axis and resized by its rim. Arrows on its surface show the flux: gold ones leave, teal ones enter.',
				'چشمهٔ درخشانی از شاره که ذره‌ها از آن بیرون می‌ریزند، و کره‌ای شفاف که می‌شود آن را در راستای محورش جابه‌جا کرد و از لبه‌اش بزرگ و کوچک کرد. پیکان‌های روی کره شار را نشان می‌دهند: طلایی‌ها بیرون می‌روند و فیروزه‌ای‌ها به درون می‌آیند.'
			)}
		/>
		<div
			class="keys"
			role="slider"
			tabindex="0"
			aria-label={t('Position of the sphere: arrow keys move it along its axis', 'جای کره: کلیدهای جهت آن را در راستای محورش جابه‌جا می‌کنند')}
			aria-valuemin={CX_MIN}
			aria-valuemax={CX_MAX}
			aria-valuenow={cx}
			aria-valuetext={cx.toFixed(2)}
			onkeydown={keyMove}
		></div>
		<div
			class="keys"
			role="slider"
			tabindex="0"
			aria-label={t('Radius of the sphere: arrow keys resize it', 'شعاع کره: کلیدهای جهت آن را بزرگ و کوچک می‌کنند')}
			aria-valuemin={R_MIN}
			aria-valuemax={R_MAX}
			aria-valuenow={R}
			aria-valuetext={R.toFixed(2)}
			onkeydown={keySize}
		></div>
	</div>
	<Controls>
		<Toggle bind:checked={wind} label={t('Add a wind', 'باد هم بوزد')} />
		<span class="key"><i class="k-out"></i>{t('flows out', 'بیرون می‌رود')}</span>
		<span class="key"><i class="k-in"></i>{t('flows in', 'به درون می‌آید')}</span>
	</Controls>
	<div class="readout">
		<div class="side">
			<div class="cap ui gold">{t('Flux out through the sphere', 'شارِ بیرون‌رونده از کره')}</div>
			<TeX tex={String.raw`\textstyle\iint_{S} \mathbf F\cdot\mathbf n\,dA = ${fmtTeX(flux, 3)}`} />
			<div class="parts"><TeX tex={String.raw`\textcolor{#f2c46c}{${fmtTeX(flows.out, 3)}} - \textcolor{#5fd6cf}{${fmtTeX(flows.in, 3)}}`} /></div>
		</div>
		<div class="equals" aria-hidden="true">=</div>
		<div class="side">
			<div class="cap ui violet">{t('Total divergence inside', 'همهٔ دیورژانسِ درون')}</div>
			<TeX tex={String.raw`\textstyle\iiint_{B} \operatorname{div}\mathbf F\,dV = ${fmtTeX(inside, 3)}`} />
		</div>
	</div>
</div>

<style>
	.stage {
		position: relative;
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
	.readout {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: start;
		gap: 0.4rem 1rem;
		padding: 0.9rem 1.2rem 1rem;
		border-top: 1px solid var(--line-faint);
		font-size: 1.05rem;
	}
	.side {
		text-align: center;
	}
	.cap {
		font-size: 0.68rem;
		letter-spacing: 0.13em;
		text-transform: uppercase;
		margin-bottom: 0.3rem;
	}
	.parts {
		margin-top: 0.15rem;
		font-size: 0.92em;
		opacity: 0.9;
	}
	.key {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.8rem;
		color: var(--ink-dim);
	}
	.key i {
		width: 0.6rem;
		height: 0.6rem;
		border-radius: 50%;
	}
	.k-out {
		background: #f2c46c;
	}
	.k-in {
		background: #3fc4bd;
	}
	.gold {
		color: var(--gold);
	}
	.violet {
		color: var(--violet);
	}
	.equals {
		font-size: 1.5rem;
		margin-top: 0.6rem;
		color: var(--gold-bright);
	}
	@media (max-width: 640px) {
		.readout {
			grid-template-columns: 1fr;
		}
		.equals {
			display: none;
		}
	}
</style>
