<script lang="ts">
	// Figure: the impossible triangle is possible, from exactly one eye. The solid is the one of the first film
	// (tribarSolid.ts): three real beams that form an open chain. From the eye, far away on the line through the
	// start of beam A and the end of beam C, the gap disappears and all three corners look alike. Piece U₃ of the
	// drawing, read as a genuine corner, puts beam A at the end of beam C: that is beam A shrunk towards the eye
	// by the factor μ (the gold ghost).
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { Lines, pixelsPerUnit } from '$lib/three/lines';
	import { glowTube, setGlowFade, washColor } from '$lib/three/materials';
	import { clamp, ease, lerp, seg } from '$lib/three/motion';
	import { placeName, type Bar, type Box } from '$lib/three/names';
	import type * as THREE_NS from 'three';
	import { N, eyeModel, type Vec3 } from './tribar';
	import { tribarGhost, tribarMesh, tribarSolid } from './tribarSolid';
	import { t } from '$lib/i18n';
	import { theme } from '$lib/theme';

	/** The eye stands so far away that a near corner looks no larger than a far one. */
	const { E, mu } = eyeModel(8000);
	let showGhost = $state(true);

	// chain coordinates → scene coordinates: view axis (1,1,1) becomes +z,
	// and the picture's "up" (−1, 0, 1)/√2 becomes +y
	const rt: Vec3 = [-1 / Math.sqrt(6), 2 / Math.sqrt(6), -1 / Math.sqrt(6)];
	const upv: Vec3 = [-1 / Math.SQRT2, 0, 1 / Math.SQRT2];
	const bk: Vec3 = [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)];
	const centre: Vec3 = [(2 * N + 1.5) / 3, (N + 1.5) / 3, 0.5];
	const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
	const toScene = (p: Vec3): [number, number, number] => {
		const q: Vec3 = [p[0] - centre[0], p[1] - centre[1], p[2] - centre[2]];
		return [dot(q, rt), dot(q, upv), dot(q, bk)];
	};
	// where the two ends seem to meet: on the start of beam A, and on the end of beam C
	const GAP: [Vec3, Vec3] = [
		[0.5, 1, 0],
		[N + 0.5, N + 1, N]
	];
	const eyeScene = toScene(E);
	const tgt: [number, number, number] = [0, 0, (toScene(GAP[0])[2] + toScene(GAP[1])[2]) / 2];

	let api: { home(): void; aside(): void; wake(): void } | null = null;
	// (kept outside the scene, which is built anew when day turns to night)
	let clock = 0;
	let ghost = 1;

	function setup({ scene, THREE, camera, controls, renderer, invalidate, onFrame, label, project, container, reducedMotion }: SceneContext) {
		const place = (p: Vec3) => new THREE.Vector3(...toScene(p));
		const eye = new THREE.Vector3(...eyeScene);
		const solid = tribarMesh(N, place, eye);
		scene.add(solid.mesh);

		// piece U₃'s idea of beam A, joined to the end of beam C
		const G = tribarGhost(N);
		const at: number[] = [];
		for (const f of G.faces) for (let i = 1; i < f.length - 1; i++) for (const p of [f[0], f[i], f[i + 1]]) at.push(...toScene(p));
		const gg = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
		const ghostMat = new THREE.MeshBasicMaterial({ color: washColor('gold'), transparent: true, opacity: 0, depthWrite: false });
		const ghostMesh = new THREE.Mesh(gg, ghostMat);
		ghostMesh.renderOrder = 3;
		const ghostEdges = new Lines(G.edges.length, { color: 'gold', width: 0.05 });
		G.edges.forEach(([a, b], i) => ghostEdges.set(i, place(a), place(b)));
		scene.add(ghostMesh, ghostEdges.obj);

		// the line of sight through both ends, and on towards the eye
		const [from, to] = [place(GAP[0]), place(GAP[1])];
		const step = to.clone().sub(from).normalize();
		const tip = to.clone().addScaledVector(step, 5.4);
		const sight = glowTube(new THREE.LineCurve3(from, tip), { color: 'rose', radius: 0.045, segments: 1, intensity: 0.7 });
		scene.add(sight);

		// ── the way from the eye to a place beside the beams, as in the film ──
		const box = new THREE.Box3().setFromObject(solid.mesh);
		const middle = new THREE.Vector3((box.min.x + box.max.x) / 2, (box.min.y + box.max.y) / 2, tgt[2]);
		const ahead = eye.clone().sub(middle).normalize();
		const side = new THREE.Vector3(0.8, 0.3, 0.52).normalize();
		const FULL = ahead.angleTo(side);
		// what has to stay in the picture, whichever way it is turned
		const corners = tribarSolid(N).position;
		const show = [...G.edges.flat().map(place), tip];
		for (let i = 0; i < corners.length; i += 3) show.push(place(corners.slice(i, i + 3) as unknown as Vec3));
		const right = new THREE.Vector3();
		const upward = new THREE.Vector3();
		const beside = new THREE.Vector3();
		/** where to look and half of what the picture must hold (width, height), seen along `dir` from the distance `far` */
		const fitting = (far: number) => {
			right.set(0, 1, 0).cross(dir).normalize();
			upward.crossVectors(dir, right);
			const c = [0, 0];
			const half = [0, 0];
			for (let round = 0; round < 4; round++)
				[right, upward].forEach((d, i) => {
					const at = show.map((p) => ((p.dot(d) - c[i]) * far) / (far - p.dot(dir)));
					const [lo, hi] = [Math.min(...at), Math.max(...at)];
					c[i] += (lo + hi) / 2;
					half[i] = (hi - lo) / 2;
				});
			beside.copy(right).multiplyScalar(c[0]).addScaledVector(upward, c[1]);
			return [half[0] + 0.9, half[1] + 2];
		};
		const closed = [(box.max.x - box.min.x) / 2 + 0.8, (box.max.y - box.min.y) / 2 + 1.5];

		// Everything follows from the direction we look in: the further from the eye's own direction, the nearer the camera
		// comes, while the lens keeps the picture at one size. So dragging, the buttons and the reset all lead back to the
		// one place from which the triangle is closed.
		const dir = new THREE.Vector3();
		const look = new THREE.Vector3();
		const aim = () => dir.copy(camera.position).sub(controls?.target ?? look).normalize();
		const half = Math.tan((camera.fov * Math.PI) / 360);
		let away = 0;
		const settle = () => {
			away = clamp(aim().angleTo(ahead) / FULL);
			const far = Math.exp(lerp(Math.log(eye.distanceTo(middle)), Math.log(40), away));
			const turned = fitting(far);
			const k = ease(seg(away, 0, 0.5));
			look.copy(middle).lerp(beside, k);
			camera.position.copy(look).addScaledVector(dir, far);
			controls?.target.copy(look);
			camera.lookAt(look);
			const aspect = container.clientWidth / Math.max(1, container.clientHeight);
			const need = (s: number[]) => Math.max(s[1], s[0] / aspect);
			camera.zoom = (far * half) / lerp(need(closed), need(turned), k);
			camera.near = Math.max(0.5, far - 30);
			camera.far = far + 30;
			camera.updateProjectionMatrix();
			solid.open.value = seg(away, 0.004, 0.06);
			solid.pixel.value = (renderer.getPixelRatio() * container.clientHeight) / 700;
			const out = seg(away, 0.25, 0.8);
			setGlowFade(sight, 0.9 * out);
			ghostMat.opacity = (theme.day ? 0.5 : 0.17) * out * ease(ghost);
			ghostMesh.visible = ghostMat.opacity > 0.003;
			ghostEdges.opacity = 0.9 * out * ease(ghost);
			ghostEdges.fit(pixelsPerUnit(camera, container.clientHeight, far) * camera.zoom);
		};

		// ── the names: written beside what they name, clear of everything else, whenever the view rests ──
		const h = 0.5;
		const bar = (a: Vec3, b: Vec3) => [place(a), place(b)] as const;
		const beams = [bar([0, h, h], [N + h, h, h]), bar([N + h, h, h], [N + h, N + h, h]), bar([N + h, N + h, h], [N + h, N + h, N + 1])];
		const ghostBar = bar([N, N + h, N + h], [2 * N + 1, N + h, N + h]);
		const names = [
			{ of: ghostBar, l: label([0, 0, 0], t('U<sub>3</sub>’s beam A', 'تیر A از دیدِ U<sub>3</sub>'), { className: 'gold small' }) },
			{ of: beams[0], l: label([0, 0, 0], t('beam A', 'تیر A'), { className: 'small' }) },
			{ of: beams[1], l: label([0, 0, 0], t('beam B', 'تیر B'), { className: 'small' }) },
			{ of: beams[2], l: label([0, 0, 0], t('beam C', 'تیر C'), { className: 'small' }) },
			{ of: [to, tip] as const, l: label([0, 0, 0], t('towards the eye', 'به طرفِ چشم'), { className: 'rose small' }) }
		];
		const free = names.map(() => false);
		const write = () => {
			const [W, H] = [container.clientWidth, container.clientHeight];
			const unit = pixelsPerUnit(camera, H, camera.position.distanceTo(look)) * camera.zoom;
			const flat = ([a, b]: readonly [THREE_NS.Vector3, THREE_NS.Vector3], r: number): Bar => {
				const [p, q] = [project(a), project(b)];
				return { a: [p.x, p.y], b: [q.x, q.y], r };
			};
			const bars = names.map((n, i) => flat(n.of, i < 4 ? 0.85 * unit : 2));
			const whole = flat([from, tip], 2);
			// (the tools stand in the lower right corner, the title and the hint at the top)
			const written: Box[] = [{ x: W - 90, y: H - 30, w: 180, h: 60 }];
			const frame = { x: W / 2, y: H / 2 + 16, w: W - 20, h: H - 48 };
			// (beam B is the shortest to look at, so its name chooses first)
			for (const i of [2, 0, 3, 1, 4]) {
				const n = names[i];
				free[i] = i > 0 || showGhost;
				if (!free[i]) continue;
				const others = bars.filter((_, j) => j !== i && j < 4 && (j > 0 || showGhost));
				if (i < 4) others.push(whole);
				const at = placeName(bars[i], { w: n.l.el.offsetWidth, h: n.l.el.offsetHeight }, others, written, frame, i === 4);
				if (!(free[i] = !!at)) continue;
				written.push(at!);
				// (back from the picture into space, at the depth of the middle)
				n.l.position.copy(look).project(camera);
				n.l.position.set((at!.x / W) * 2 - 1, 1 - (at!.y / H) * 2, n.l.position.z).unproject(camera);
			}
		};
		let still = 0;
		let shown = 0;
		let wrote = '';
		/** the names step back while the view moves, and come once it rests */
		const tell = (dt: number, moved: boolean) => {
			still = moved ? 0 : still + dt;
			const was = shown;
			const now = `${showGhost} ${container.clientWidth}`;
			const rest = away > 0.35 && still > 0.12 && !flight;
			if (rest && shown === 0) {
				write();
				wrote = now;
			}
			shown = rest && wrote === now ? Math.min(1, shown + dt / (reducedMotion ? 1e-3 : 0.35)) : Math.max(0, shown - dt / (reducedMotion ? 1e-3 : 0.15));
			names.forEach((n, i) => (n.l.el.style.filter = `opacity(${free[i] ? ease(shown).toFixed(3) : 0})`));
			return shown !== was;
		};

		let flight: { axis: THREE_NS.Vector3; start: THREE_NS.Vector3; angle: number; s: number; seconds: number } | null = null;
		const fly = (to: THREE_NS.Vector3) => {
			const start = aim().clone();
			const angle = start.angleTo(to);
			if (angle < 1e-6) return;
			const axis = new THREE.Vector3().crossVectors(start, to);
			if (axis.lengthSq() < 1e-9) axis.set(0, 1, 0);
			if (controls) {
				// (what is left of a turn by hand ends here)
				controls.enableDamping = false;
				controls.update();
				controls.enableDamping = true;
			}
			flight = { axis: axis.normalize(), start, angle, s: 0, seconds: reducedMotion ? 1e-3 : lerp(1.2, 3.4, clamp(angle / FULL)) };
			invalidate();
		};
		let before = '';
		const last = new THREE.Vector3();
		const unframe = onFrame((_t, dt) => {
			if (!reducedMotion) clock += Math.min(dt, 0.1);
			solid.time.value = clock;
			// a turn by hand, or the reset, takes over at once
			if (flight && flight.s > 0 && aim().angleTo(last) > 1e-4) flight = null;
			if (flight) {
				flight.s = Math.min(1, flight.s + dt / flight.seconds);
				dir.copy(flight.start).applyAxisAngle(flight.axis, flight.angle * ease(flight.s));
				camera.position.copy(controls?.target ?? look).addScaledVector(dir, 100);
				if (flight.s >= 1) flight = null;
			}
			const to = showGhost ? 1 : 0;
			if (ghost !== to) ghost = reducedMotion ? to : to > ghost ? Math.min(1, ghost + dt / 0.5) : Math.max(0, ghost - dt / 0.5);
			settle();
			const turn = dir.angleTo(last);
			last.copy(dir);
			const now = [...camera.position.toArray(), camera.zoom, ghost, container.clientWidth, container.clientHeight].map((v) => v.toFixed(4)).join();
			const moved = now !== before;
			before = now;
			const told = tell(dt, turn > 3e-4);
			return moved || told || reducedMotion ? moved || told : undefined;
		});
		settle();
		api = { home: () => fly(ahead), aside: () => fly(side), wake: invalidate };
		return {
			dispose() {
				unframe();
				api = null;
			}
		};
	}

	$effect(() => {
		void showGhost;
		api?.wake();
	});
</script>

<Scene3D
	{setup}
	height={460}
	camera={{ position: eyeScene, target: tgt, fov: 24 }}
	controls={{ autoRotate: false, zoom: false }}
	label={t(
		'Three straight beams forming an open chain. Seen from one particular point, the eye, the end of the last beam and the start of the first seem to join, and the chain looks like a closed impossible triangle with three equal corners.',
		'سه تیرِ راست که زنجیری باز ساخته‌اند. فقط از یک نقطه، یعنی از جای چشم، تهِ تیرِ آخر و سرِ تیرِ اول به هم چسبیده دیده می‌شوند و زنجیر مثلِ یک مثلثِ بستهٔ غیرممکن با سه گوشهٔ یک‌جور است.'
	)}
/>

<Controls>
	<Button onclick={() => api?.aside()}>{t('Step aside', 'یک قدم کنار بروید')}</Button>
	<Button onclick={() => api?.home()}>{t('Back to the eye', 'برگردید جای چشم')}</Button>
	<Toggle bind:checked={showGhost} label={t('Show U₃’s version of beam A', 'نمایشِ تیر A از دیدِ U₃')} />
	<span class="mu" dir="ltr"><TeX tex={`\\mu \\approx ${mu.toFixed(3)}`} /></span>
</Controls>

<style>
	.mu {
		font-size: 0.95rem;
		color: var(--ink-dim);
	}
</style>
