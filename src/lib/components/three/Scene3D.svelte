<script lang="ts" module>
	import type * as THREE_NS from 'three';
	import type { OrbitControls as OrbitControlsT } from 'three/addons/controls/OrbitControls.js';

	export interface LabelHandle {
		el: HTMLDivElement;
		position: THREE_NS.Vector3;
		/** optional outward normal: label fades when it faces away from the camera */
		normal?: THREE_NS.Vector3;
		set(html: string): void;
		show(on: boolean): void;
		remove(): void;
	}

	export interface SceneContext {
		THREE: typeof THREE_NS;
		scene: THREE_NS.Scene;
		camera: THREE_NS.PerspectiveCamera;
		renderer: THREE_NS.WebGLRenderer;
		controls: OrbitControlsT | null;
		canvas: HTMLCanvasElement;
		container: HTMLElement;
		reducedMotion: boolean;
		/** request one render (for scenes that only change on input) */
		invalidate(): void;
		/** run a callback every frame while visible; returns an unsubscribe. The
		 *  callback returns true when it changed the picture, false when it did
		 *  not. Returning nothing counts as ambient motion: drawn while the reader
		 *  is engaged, paused once the figure has been left alone for a while. */
		onFrame(cb: (t: number, dt: number) => boolean | void): () => void;
		/** run just before each render of the scene (e.g. a pre-pass into a render target); returns an unsubscribe */
		beforeRender(cb: () => void): () => void;
		/** an HTML label (may contain KaTeX HTML) pinned to a 3D point */
		label(
			pos: THREE_NS.Vector3 | [number, number, number],
			html: string,
			opts?: { className?: string; normal?: THREE_NS.Vector3 | [number, number, number] }
		): LabelHandle;
		/** raycast from a pointer event against objects (recursive) */
		pick(e: PointerEvent | MouseEvent, objects: THREE_NS.Object3D[]): THREE_NS.Intersection[];
		/** screen position (CSS px within the figure) of a world point */
		project(v: THREE_NS.Vector3): { x: number; y: number; behind: boolean };
	}

	export interface SceneHandle {
		/** called every frame while visible; same return convention as onFrame */
		update?(t: number, dt: number): boolean | void;
		dispose?(): void;
	}

	export type SetupFn = (ctx: SceneContext) => SceneHandle | void | Promise<SceneHandle | void>;
</script>

<script lang="ts">
	import { t } from '$lib/i18n';
	import { onMount, untrack, type Snippet } from 'svelte';
	import * as THREE from 'three';
	import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
	import { register, unregister, wake, type LiveScene } from '$lib/three/manager';
	import { disposeTree, tickMaterials } from '$lib/three/materials';
	import { theme } from '$lib/theme';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { ResetIcon } from '$lib/icons';

	let {
		setup,
		height = 420,
		camera: camOpts = {},
		controls: ctlOpts = {},
		label = t('Interactive 3D figure', 'شکل سه‌بعدی تعاملی'),
		animate = false,
		children
	}: {
		setup: SetupFn;
		/** height in CSS px (capped to 78% of the viewport) */
		height?: number;
		camera?: { position?: [number, number, number]; target?: [number, number, number]; fov?: number };
		/** false disables orbiting entirely */
		controls?:
			| false
			| {
					autoRotate?: boolean;
					autoRotateSpeed?: number;
					zoom?: boolean;
					pan?: boolean;
					minDistance?: number;
					maxDistance?: number;
					minPolarAngle?: number;
					maxPolarAngle?: number;
			  };
		/** describe the figure for screen readers and as a no-WebGL fallback */
		label?: string;
		/** keep rendering every frame (for shimmering materials / animations) */
		animate?: boolean;
		/** overlay content (HTML) on top of the canvas */
		children?: Snippet;
	} = $props();

	let container: HTMLDivElement;
	let host: HTMLDivElement;
	let labelLayer: HTMLDivElement;
	let status = $state<'idle' | 'live' | 'error'>('idle');
	// the canvas fades in once its first frame is drawn (compiling the shaders
	// can take a moment), instead of popping in
	let shown = $state(false);
	let coarse = $state(false);
	let engaged = $state(false);
	let resetView: (() => void) | null = null;
	let setEngaged: ((on: boolean) => void) | null = null;
	// the reader has changed between night and day: the scene is built again in the other materials,
	// seen from where the reader had turned it
	let rebuild: (() => void) | null = null;
	let madeFor = untrack(() => theme.day);
	$effect(() => {
		if (theme.day === madeFor) return;
		madeFor = theme.day;
		rebuild?.();
	});

	onMount(() => {
		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		coarse = window.matchMedia('(pointer: coarse)').matches;

		let live: LiveScene | null = null;
		let destroyFn: (() => void) | null = null;
		let creating = false;
		let visible = false;
		let view: { eye: THREE.Vector3; at: THREE.Vector3 } | null = null;
		rebuild = () => {
			if (!live) return;
			keepView?.();
			destroyFn?.();
			if (visible) create();
		};
		let keepView: (() => void) | null = null;

		async function create() {
			if (creating || live) return;
			creating = true;
			const day = theme.day;
			let renderer: THREE.WebGLRenderer;
			try {
				renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, stencil: true, powerPreference: 'high-performance' });
			} catch (e) {
				console.warn('[Scene3D] WebGL unavailable', e);
				status = 'error';
				creating = false;
				return;
			}
			renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
			renderer.setClearColor(0x000000, 0);
			renderer.outputColorSpace = THREE.SRGBColorSpace;
			renderer.localClippingEnabled = true;
			const canvas = renderer.domElement;
			canvas.setAttribute('role', 'img');
			canvas.setAttribute('aria-label', label);
			host.appendChild(canvas);

			const scene = new THREE.Scene();
			const cam = new THREE.PerspectiveCamera(camOpts.fov ?? 40, 1, 0.05, 400);
			const p0 = new THREE.Vector3(...(camOpts.position ?? [0, 2.2, 7]));
			const t0 = new THREE.Vector3(...(camOpts.target ?? [0, 0, 0]));
			cam.position.copy(p0);
			cam.lookAt(t0);
			// Depth is stored most finely right before the eye, where there is nothing. So the nearest depth keeps a
			// twentieth of the way to the thing one looks at, and lines that lie close to a surface do not flicker.
			// (A figure that sets its own nearest depth keeps that.)
			let nearest = cam.near;
			const keepDepthFine = () => {
				if (cam.near !== nearest) return;
				const n = Math.min(2, Math.max(0.05, cam.position.distanceTo(controls?.target ?? t0) / 20));
				if (Math.abs(n - nearest) < 0.1 * nearest) return;
				cam.near = nearest = n;
				cam.updateProjectionMatrix();
			};

			let controls: OrbitControls | null = null;
			if (ctlOpts !== false) {
				controls = new OrbitControls(cam, canvas);
				controls.target.copy(t0);
				controls.enableDamping = true;
				controls.dampingFactor = 0.08;
				controls.enableZoom = ctlOpts.zoom ?? false;
				controls.enablePan = ctlOpts.pan ?? false;
				controls.rotateSpeed = 0.7;
				controls.autoRotate = (ctlOpts.autoRotate ?? false) && !reducedMotion;
				controls.autoRotateSpeed = ctlOpts.autoRotateSpeed ?? 0.6;
				if (ctlOpts.minDistance) controls.minDistance = ctlOpts.minDistance;
				if (ctlOpts.maxDistance) controls.maxDistance = ctlOpts.maxDistance;
				if (ctlOpts.minPolarAngle !== undefined) controls.minPolarAngle = ctlOpts.minPolarAngle;
				if (ctlOpts.maxPolarAngle !== undefined) controls.maxPolarAngle = ctlOpts.maxPolarAngle;
				controls.update();
				if (coarse) {
					// On touch screens, let the page scroll until the reader taps to engage.
					controls.enabled = false;
					canvas.style.touchAction = 'pan-y';
				}
			}
			const seen = () => ({ eye: cam.position.clone(), at: controls?.target.clone() ?? t0.clone() });
			keepView = () => (view = seen());
			let home = seen(); // (taken again after setup: a figure may choose its own place, or step back on a narrow screen)
			resetView = () => {
				look(home, true);
				needs = true;
				wake();
			};
			/** Look from the side of `v`. How far away is the figure's own business, unless the reader can zoom. */
			function look(v: { eye: THREE.Vector3; at: THREE.Vector3 }, aim: boolean) {
				if (!controls) return;
				// a turn that is still running out must not push the view off its place
				controls.enableDamping = false;
				controls.update();
				controls.enableDamping = true;
				const far = controls.enableZoom ? v.eye.distanceTo(v.at) : cam.position.distanceTo(controls.target);
				if (aim || controls.enablePan) controls.target.copy(v.at);
				cam.position.copy(v.eye).sub(v.at).setLength(far).add(controls.target);
				cam.lookAt(controls.target);
				controls.update();
			}
			setEngaged = (on: boolean) => {
				if (!controls) return;
				controls.enabled = on;
				canvas.style.touchAction = on ? 'none' : 'pan-y';
			};

			let needs = true;
			// Ambient motion (auto-rotation, the glass shimmer) plays while the reader
			// looks; after AMBIENT_REST seconds on screen with nothing touched, the scene
			// settles and stops redrawing until it is touched or scrolled back to.
			// A figure's own animations (frame callbacks) are not affected.
			// (tests shorten the rest with window.__ambientRest)
			const AMBIENT_REST = (window as unknown as { __ambientRest?: number }).__ambientRest ?? 15;
			const autoRotateWanted = controls?.autoRotate ?? false;
			let idle = 0;
			let ambientT = 0;
			const stir = () => {
				idle = 0;
				if (controls && autoRotateWanted) controls.autoRotate = true;
			};
			// any use of the figure (its canvas, buttons, steppers, keys) counts
			const fig: HTMLElement = container.closest('figure') ?? container;
			fig.addEventListener('pointerdown', stir);
			fig.addEventListener('keydown', stir);
			canvas.addEventListener('wheel', stir, { passive: true });
			canvas.addEventListener('pointermove', stir, { passive: true });
			const frameCbs = new Set<(t: number, dt: number) => boolean | void>();
			const preCbs = new Set<() => void>();
			const labels = new Set<LabelHandle>();
			const raycaster = new THREE.Raycaster();
			const ndc = new THREE.Vector2();
			let width = 1;
			let heightPx = 1;
			const tmp = new THREE.Vector3();
			const camDir = new THREE.Vector3();

			// Many figures bend their meshes in place or in the shader, and three.js would judge from the shape they
			// were made in whether they are in view, and drop them at the edge of the canvas: draw everything
			const always = (o: THREE.Object3D) => void (o.frustumCulled = false);

			const project = (v: THREE.Vector3) => {
				tmp.copy(v).project(cam);
				return { x: ((tmp.x + 1) / 2) * width, y: ((1 - tmp.y) / 2) * heightPx, behind: tmp.z > 1 };
			};

			const ctx: SceneContext = {
				THREE,
				scene,
				camera: cam,
				renderer,
				controls,
				canvas,
				container,
				reducedMotion,
				invalidate: () => {
					needs = true;
					idle = 0;
					wake();
				},
				onFrame(cb) {
					frameCbs.add(cb);
					wake();
					return () => frameCbs.delete(cb);
				},
				beforeRender(cb) {
					preCbs.add(cb);
					return () => preCbs.delete(cb);
				},
				label(pos, html, opts = {}) {
					const el = document.createElement('div');
					el.className = 'lbl3d ' + (opts.className ?? '');
					el.innerHTML = html;
					labelLayer.appendChild(el);
					const position = Array.isArray(pos) ? new THREE.Vector3(...pos) : pos;
					const normal = opts.normal
						? Array.isArray(opts.normal)
							? new THREE.Vector3(...opts.normal)
							: opts.normal
						: undefined;
					let shown = true;
					const h: LabelHandle = {
						el,
						position,
						normal,
						set: (s) => (el.innerHTML = s),
						show: (on) => {
							shown = on;
							el.style.display = on ? '' : 'none';
						},
						remove: () => {
							el.remove();
							labels.delete(h);
						}
					};
					void shown;
					labels.add(h);
					needs = true;
					return h;
				},
				pick(e, objects) {
					const r = canvas.getBoundingClientRect();
					ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
					raycaster.setFromCamera(ndc, cam);
					return raycaster.intersectObjects(objects, true);
				},
				project
			};

			function placeLabels() {
				cam.getWorldDirection(camDir);
				for (const l of labels) {
					const p = project(l.position);
					let op = p.behind ? 0 : 1;
					if (l.normal) {
						tmp.copy(cam.position).sub(l.position).normalize();
						const facing = tmp.dot(l.normal);
						op *= Math.max(0, Math.min(1, (facing + 0.15) * 3));
					}
					l.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
					l.el.style.opacity = String(op);
				}
			}

			const paint = () => {
				needs = false;
				for (const cb of preCbs) cb();
				keepDepthFine();
				scene.traverse(always);
				renderer.render(scene, cam);
				placeLabels();
			};

			const resize = () => {
				const r = container.getBoundingClientRect();
				width = Math.max(1, r.width);
				heightPx = Math.max(1, r.height);
				// big canvases at full retina resolution are costly for the shimmer shaders
				const dprCap = width * heightPx > 600_000 ? 1.5 : 2;
				renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
				renderer.setSize(width, heightPx, false);
				canvas.style.width = '100%';
				canvas.style.height = '100%';
				cam.aspect = width / heightPx;
				cam.updateProjectionMatrix();
				needs = true;
				// A new size empties the canvas: fill it again before the browser shows it. Out of sight too: the reader may
				// jump to it (and there are never more than a few live scenes).
				if (shown) paint();
				wake();
			};
			const ro = new ResizeObserver(resize);
			ro.observe(container);
			resize();

			let handle: SceneHandle | void = undefined;
			try {
				handle = await setup(ctx);
			} catch (e) {
				console.error('[Scene3D] setup failed', e);
			}
			home = seen();
			if (view) look(view, false);
			view = null;
			// test hook: performance and rendering checks read scenes from here
			const dbg = (window as unknown as { __h3d?: unknown[] }).__h3d;
			if (dbg) dbg.push({ label, scene, camera: cam, controls, renderer, frameCbs, state: () => ({ idle, needs, autoRotate: controls?.autoRotate }) });

			let elapsed = 0;
			let lastFrameAt = 0;
			live = {
				visible,
				lastVisible: performance.now(),
				frame: (_t, dt) => {
					elapsed += dt;
					// back on screen after a while: ambient motion resumes
					const now = performance.now();
					if (now - lastFrameAt > 500) stir();
					lastFrameAt = now;
					idle += dt;
					const resting = idle > AMBIENT_REST;
					if (resting && controls?.autoRotate) controls.autoRotate = false;
					const moved = controls ? controls.update(dt) : false;
					const ambient = animate && !resting;
					let draw = needs || moved || ambient;
					// true: changed, draw; false: nothing changed; nothing: ambient motion
					const said = (r: boolean | void) => {
						if (r === true || (r === undefined && !resting)) draw = true;
					};
					if (handle?.update) said(handle.update(elapsed, dt));
					for (const cb of frameCbs) said(cb(elapsed, dt));
					if (!draw) return;
					if (ambient) tickMaterials(scene, (ambientT += dt));
					paint();
					if (!shown) shown = true;
				},
				evict: () => destroy()
			};

			const destroy = () => {
				ro.disconnect();
				fig.removeEventListener('pointerdown', stir);
				fig.removeEventListener('keydown', stir);
				canvas.removeEventListener('wheel', stir);
				canvas.removeEventListener('pointermove', stir);
				try {
					handle?.dispose?.();
				} catch (e) {
					console.warn(e);
				}
				for (const l of [...labels]) l.remove();
				disposeTree(scene);
				controls?.dispose();
				renderer.dispose();
				renderer.forceContextLoss();
				canvas.remove();
				if (live) unregister(live);
				live = null;
				destroyFn = null;
				resetView = null;
				keepView = null;
				setEngaged = null;
				status = 'idle';
				shown = false;
				engaged = false;
			};
			destroyFn = destroy;
			register(live);
			status = 'live';
			creating = false;
			wake();
			// the light was changed while the scene was being made
			if (theme.day !== day) rebuild?.();
		}

		const io = new IntersectionObserver(
			(entries) => {
				// several can queue up while the page is busy: the last one is the present state
				visible = entries[entries.length - 1].isIntersecting;
				if (visible && !live) create();
				if (live) {
					live.visible = visible;
					live.lastVisible = performance.now();
					if (visible) wake();
				}
				if (!visible && engaged) {
					engaged = false;
					setEngaged?.(false);
				}
			},
			{ rootMargin: '160px 0px' }
		);
		io.observe(container);

		return () => {
			rebuild = null;
			io.disconnect();
			destroyFn?.();
		};
	});
</script>

<div class="scene3d" bind:this={container} style="height:{height}px">
	<div class="host" class:shown class:orbit={ctlOpts !== false} bind:this={host}></div>
	<div class="labels" class:shown bind:this={labelLayer} aria-hidden="true"></div>
	{#if status === 'error'}
		<div class="fallback ui">
			<p>{t('This interactive figure needs WebGL, which your browser could not start.', 'این شکل تعاملی به WebGL نیاز دارد که مرورگر شما نتوانست آن را اجرا کند.')}</p>
			<p class="what">{label}</p>
		</div>
	{/if}
	{#if status === 'live' && ctlOpts !== false}
		<div class="tools ui">
			{#if coarse}
				<button
					class="tool"
					class:on={engaged}
					onclick={() => {
						engaged = !engaged;
						setEngaged?.(engaged);
					}}>{engaged ? t('Done', 'تمام') : t('Tap to rotate', 'برای چرخاندن بزنید')}</button
				>
			{/if}
			<button class="tool" title={t('Reset view', 'بازگشت به نمای نخست')} aria-label={t('Reset view', 'بازگشت به نمای نخست')} onclick={() => resetView?.()}>
				<Icon icon={ResetIcon} size={15} />
			</button>
		</div>
	{/if}
	{#if children}
		<div class="overlay">{@render children()}</div>
	{/if}
</div>

<style>
	.scene3d {
		position: relative;
		width: 100%;
		max-height: 78vh;
		overflow: hidden;
		user-select: none;
	}
	.host,
	.labels {
		position: absolute;
		inset: 0;
		opacity: 0;
		transition: opacity 0.5s var(--ease);
	}
	.host.shown,
	.labels.shown {
		opacity: 1;
	}
	.host :global(canvas) {
		display: block;
		outline: none;
	}
	/* the hand only where dragging turns the view (figures with their own drag set their own cursor) */
	.host.orbit :global(canvas) {
		cursor: grab;
	}
	.host.orbit :global(canvas:active) {
		cursor: grabbing;
	}
	/* a label finds its direction from its own text: "−1" keeps its sign on the left, Persian words run from the right */
	.labels {
		pointer-events: none;
		overflow: hidden;
		direction: ltr;
	}
	.labels :global(.lbl3d) {
		unicode-bidi: plaintext;
		position: absolute;
		left: 0;
		top: 0;
		white-space: nowrap;
		font-family: var(--font-body);
		font-size: 1rem;
		color: var(--ink-bright);
		text-shadow:
			0 0 10px rgba(0, 0, 0, 0.95),
			0 0 3px rgba(0, 0, 0, 0.9);
		transition: opacity 0.15s linear;
		will-change: transform;
	}
	.labels :global(.lbl3d.gold) {
		color: var(--gold-bright);
	}
	.labels :global(.lbl3d.teal) {
		color: var(--teal);
	}
	.labels :global(.lbl3d.violet) {
		color: var(--violet);
	}
	.labels :global(.lbl3d.rose) {
		color: var(--rose);
	}
	.labels :global(.lbl3d.blue) {
		color: var(--blue);
	}
	.labels :global(.lbl3d.small) {
		font-size: 0.8rem;
	}
	.labels :global(.lbl3d.tag) {
		font-family: var(--font-ui);
		font-size: 0.68rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}
	/* what can be taken hold of in the picture: an invisible button over it (see $lib/three/touch) */
	.scene3d > :global(.touch3d) {
		position: absolute;
		left: 0;
		top: 0;
		z-index: 2;
		padding: 0;
		border: 0;
		border-radius: 10px;
		background: none;
		cursor: pointer;
		outline: none;
		-webkit-tap-highlight-color: transparent;
	}
	.scene3d > :global(.touch3d.round) {
		border-radius: 50%;
	}
	.scene3d > :global(.touch3d.drag) {
		cursor: grab;
	}
	.scene3d > :global(.touch3d.drag:active) {
		cursor: grabbing;
	}
	.scene3d > :global(.touch3d:focus-visible) {
		box-shadow: 0 0 0 2px var(--gold-bright);
	}
	.fallback {
		position: absolute;
		inset: 0;
		display: grid;
		place-content: center;
		text-align: center;
		padding: 2rem;
		color: var(--ink-dim);
		font-size: 0.86rem;
	}
	.fallback .what {
		color: var(--ink-faint);
		font-style: italic;
	}
	.tools {
		position: absolute;
		right: 0.7rem;
		bottom: 0.7rem;
		display: flex;
		gap: 0.4rem;
		z-index: 4;
	}
	.tool {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 2rem;
		height: 2rem;
		padding: 0 0.6rem;
		border-radius: 999px;
		border: 1px solid var(--line);
		background: rgba(6, 10, 20, 0.7);
		backdrop-filter: blur(6px);
		color: var(--gold-bright);
		font-size: 0.72rem;
		letter-spacing: 0.05em;
		cursor: pointer;
		opacity: 0.75;
		transition: opacity 0.2s;
	}
	.tool:hover,
	.tool.on {
		opacity: 1;
		border-color: var(--gold);
	}
	.overlay {
		position: absolute;
		inset: 0;
		pointer-events: none;
		z-index: 3;
	}
	.overlay :global(> *) {
		pointer-events: auto;
	}
</style>
