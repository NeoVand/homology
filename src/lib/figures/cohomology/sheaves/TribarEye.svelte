<script lang="ts">
	// Figure: the impossible triangle is possible — from exactly one eye.
	// Three real beams form an open chain; from the eye E on the line through
	// the start of beam A and the end of beam C, the gap disappears. Piece U₃
	// of the drawing, read as a genuine corner, puts beam A at the end of beam C:
	// that is beam A scaled towards the eye by the factor μ (the gold ghost).
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { glowTube, glowPoint, color, washColor } from '$lib/three/materials';
	import type * as THREE_NS from 'three';
	import { N, eyeModel, type Vec3 } from './tribar';
	import { ease } from './svgutil';
	import { t } from '$lib/i18n';
	import { theme } from '$lib/theme';

	const { E, P0, P3, mu } = eyeModel(30);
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
	const eyeScene = toScene(E);
	// the camera's target: the centre of the picture, on the line of sight
	const tgt: [number, number, number] = [0, 0, toScene(P0)[2] * 0.5 + toScene(P3)[2] * 0.5];

	let api: { home(): void; aside(): void; ghost(): void } | null = null;

	function setup({ scene, THREE, camera, controls, invalidate, onFrame, label, container }: SceneContext) {
		// On a narrow (portrait) canvas, widen the field of view so the whole triangle stays in
		// frame. The eye must not move (the illusion only works from that one point), so this
		// changes the lens, not the camera's position.
		const baseFov = camera.fov;
		const designAspect = 1.12;
		// the view from the side is wider: there the camera is free, and steps back for the rest
		const sideAspect = 1.6;
		const stepBack = () => {
			const r = container.getBoundingClientRect();
			const a = r.width && r.height ? r.width / r.height : sideAspect;
			return Math.max(1, sideAspect / a) / Math.max(1, designAspect / a);
		};
		const fitLens = () => {
			const r = container.getBoundingClientRect();
			if (!r.width || !r.height) return;
			const a = r.width / r.height;
			const half = (baseFov * Math.PI) / 360;
			const f = a < designAspect ? (360 / Math.PI) * Math.atan((Math.tan(half) * designAspect) / a) : baseFov;
			if (Math.abs(f - camera.fov) < 0.01) return;
			camera.fov = f;
			camera.updateProjectionMatrix();
			invalidate();
		};
		fitLens();
		const lensObserver = new ResizeObserver(fitLens);
		lensObserver.observe(container);
		const world = new THREE.Group();
		scene.add(world);
		const toV = (p: Vec3) => new THREE.Vector3(...toScene(p));

		// sunlit wood by day: the same three tones, all of them lighter
		const wood = (night: number, day: string) => (theme.day ? new THREE.Color(day) : color(night));
		const shade = {
			x: new THREE.MeshBasicMaterial({ color: wood(0xc9a25d, '#d8ae5a'), polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }),
			y: new THREE.MeshBasicMaterial({ color: wood(0x6d5129, '#a37431'), polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }),
			z: new THREE.MeshBasicMaterial({ color: wood(0xf4e2b8, '#f6e3b4'), polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })
		};
		const edgeMat = new THREE.LineBasicMaterial({ color: wood(0x24190b, '#6b4a16') });

		// a box [x0,x1]×[y0,y1]×[z0,z1] in chain coordinates, faces coloured by normal
		function box(a: Vec3, b: Vec3, scaleAbout?: { c: Vec3; s: number }) {
			const g = new THREE.BoxGeometry(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
			g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
			const pos = g.attributes.position as THREE_NS.BufferAttribute;
			for (let i = 0; i < pos.count; i++) {
				let p: Vec3 = [pos.getX(i), pos.getY(i), pos.getZ(i)];
				if (scaleAbout) p = [0, 1, 2].map((k) => scaleAbout.c[k] + scaleAbout.s * (p[k] - scaleAbout.c[k])) as Vec3;
				const q = toScene(p);
				pos.setXYZ(i, q[0], q[1], q[2]);
			}
			g.computeVertexNormals();
			return g;
		}
		// BoxGeometry groups: +x, −x, +y, −y, +z, −z
		const faceMats = [shade.x, shade.x, shade.y, shade.y, shade.z, shade.z];
		const beams: [Vec3, Vec3][] = [
			[
				[0, 0, 0],
				[N + 1, 1, 1]
			],
			[
				[N, 1, 0],
				[N + 1, N + 1, 1]
			],
			[
				[N, N, 1],
				[N + 1, N + 1, N + 1]
			]
		];
		for (const [a, b] of beams) {
			const g = box(a, b);
			world.add(new THREE.Mesh(g, faceMats));
			world.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), edgeMat));
		}

		// piece U₃'s idea of beam A: scaled towards the eye by μ
		const ghostGroup = new THREE.Group();
		const gg = box([0, 0, 0], [N + 1, 1, 1], { c: E as Vec3, s: mu });
		ghostGroup.add(
			new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ color: washColor(0xf4d79c), transparent: true, opacity: 0.32, depthWrite: false })),
			new THREE.LineSegments(new THREE.EdgesGeometry(gg), new THREE.LineBasicMaterial({ color: color(0xf4d79c), transparent: true, opacity: 0.9 }))
		);
		world.add(ghostGroup);

		// the line of sight through both ends, and the eye
		const far = toV([P0[0] - 2, P0[1] - 2, P0[2] - 2]);
		world.add(glowTube(new THREE.LineCurve3(toV(E as Vec3), far), { color: 'rose', radius: 0.03, segments: 1, intensity: 0.7 }));
		world.add(glowPoint(toV(E as Vec3), { color: 'rose', size: 0.25, halo: 6 }));
		// the view from the side: everything that matters, centred
		const sideDir = new THREE.Vector3(0.82, 0.32, 0.48).normalize();
		const right = new THREE.Vector3(0, 1, 0).cross(sideDir).normalize();
		const upward = sideDir.clone().cross(right);
		const shrink = (p: Vec3) => [0, 1, 2].map((k) => E[k] + mu * (p[k] - E[k])) as Vec3;
		const towardsEye: Vec3 = [P3[0] + 3.4, P3[1] + 3.4, P3[2] + 3.4];
		const show = [[0, 0, 0], [N + 1, 0, 0], [N + 1, 0, 1], [N + 1, N + 1, 0], [N + 1, N + 1, N + 1], shrink([N + 1, 0, 0]), towardsEye] as Vec3[];
		const xs = show.map((p) => toV(p).dot(right));
		const ys = show.map((p) => toV(p).dot(upward));
		const sideTarget = right
			.clone()
			.multiplyScalar((Math.min(...xs) + Math.max(...xs)) / 2)
			.addScaledVector(upward, (Math.min(...ys) + Math.max(...ys)) / 2);
		/** a point beside the middle of a beam, as seen from the side */
		const beside = (a: Vec3, b: Vec3, off: number) => {
			const [p, q] = [toV(a), toV(b)];
			const [dx, dy] = [q.clone().sub(p).dot(right), q.clone().sub(p).dot(upward)];
			const l = Math.hypot(dx, dy) || 1;
			return p.add(q).multiplyScalar(0.5).addScaledVector(right, (-dy / l) * off).addScaledVector(upward, (dx / l) * off);
		};
		const eyeLbl = label(toV(towardsEye).addScaledVector(upward, 0.8), t('towards the eye', 'به طرفِ چشم'), { className: 'rose small' });
		const names = [
			label(beside([N, 0.5, 0.5], [0.5, 0.5, 0.5], -1.9), t('beam A', 'تیر A'), { className: 'small' }),
			label(beside([N + 0.5, 0.5, 0.5], [N + 0.5, N + 0.5, 0.5], 1.9), t('beam B', 'تیر B'), { className: 'small' }),
			label(beside([N + 0.5, N + 0.5, 0.5], [N + 0.5, N + 0.5, N + 0.5], 1.9), t('beam C', 'تیر C'), { className: 'small' })
		];
		const gl = label(toV(shrink([N + 0.5, 0.5, 0.5])).addScaledVector(upward, -1.3), t('U<sub>3</sub>’s beam A', 'تیر A از دیدِ U<sub>3</sub>'), { className: 'gold small' });
		// labels only make sense once you have moved away from the eye
		const eyeV = new THREE.Vector3(...eyeScene);
		const syncLabels = () => {
			const away = camera.position.distanceTo(eyeV) > 1.5;
			for (const l of [...names, eyeLbl]) l.show(away);
			gl.show(away && showGhost);
			// from the eye itself nothing gets in the way of the illusion
			ghostGroup.visible = away && showGhost;
		};
		controls?.addEventListener('change', syncLabels);
		syncLabels();

		const fly = (p1: THREE_NS.Vector3, t1: THREE_NS.Vector3) => {
			const p0 = camera.position.clone();
			const t0 = controls ? controls.target.clone() : new THREE.Vector3(...tgt);
			let s = 0;
			const off = onFrame((_t, dt) => {
				s = Math.min(1, s + dt / 0.9);
				const e = ease(s);
				camera.position.lerpVectors(p0, p1, e);
				controls?.target.lerpVectors(t0, t1, e);
				camera.lookAt(controls?.target ?? t1);
				if (s >= 1) {
					off();
					syncLabels();
				}
			});
		};
		const home = () => fly(new THREE.Vector3(...eyeScene), new THREE.Vector3(...tgt));
		const aside = () => fly(sideTarget.clone().addScaledVector(sideDir, 58 * stepBack()), sideTarget);
		api = {
			home,
			aside,
			ghost() {
				syncLabels();
				invalidate();
			}
		};
		api.ghost();
		return {
			dispose() {
				lensObserver.disconnect();
				api = null;
				Object.values(shade).forEach((m) => m.dispose());
				edgeMat.dispose();
			}
		};
	}

	$effect(() => {
		void showGhost;
		api?.ghost();
	});
</script>

<Scene3D
	{setup}
	height={460}
	camera={{ position: eyeScene, target: tgt, fov: 15 }}
	controls={{ autoRotate: false, zoom: true, minDistance: 8, maxDistance: 95 }}
	label={t(
		'Three straight beams forming an open chain. Seen from one particular point, the eye, the end of the last beam lies in front of the start of the first, and the chain looks like a closed impossible triangle.',
		'سه تیرِ راست که زنجیری باز ساخته‌اند. فقط از یک نقطه، یعنی از جای چشم، تهِ تیرِ آخر جلوی سرِ تیرِ اول می‌افتد و زنجیر مثلِ یک مثلثِ بستهٔ غیرممکن دیده می‌شود.'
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
