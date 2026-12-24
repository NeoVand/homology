<script lang="ts">
	// The homomorphism ℤ → ℤ/n, m ↦ m mod n, drawn as the number line coiled
	// into a helix with n integers per turn. Looking straight down, every
	// integer lands on a dial with n positions. The kernel nℤ — everything that
	// lands on 0 — lines up in one glowing gold column.
	import Scene3D, { type SceneContext, type LabelHandle } from '$lib/components/three/Scene3D.svelte';
	import { glowTube, glowPoint, disposeTree } from '$lib/three/materials';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import type * as THREE_NS from 'three';
	import { t } from '$lib/i18n';
	import { mod, fmtInt, ltr } from './zn';
	import { FnCurve } from './fncurve';

	let n = $state(4);
	let a = $state(1);
	/** the camera is (nearly) straight above, whether the button or a drag brought it there */
	let above = $state(false);
	let api: { set(n: number, a: number): void; look(down: boolean): void } | null = null;

	$effect(() => {
		if (a > n - 1) a = n - 1;
	});

	// A long lens far away: the turns of the spring keep their shape from top to
	// bottom, and from above the columns close up onto the dial.
	const FOV = 17.4;
	const DIST = 24.6;
	const TARGET: [number, number, number] = [0, -0.5, 0];
	const SIDE = { polar: (73 * Math.PI) / 180, azimuth: (20 * Math.PI) / 180 };
	const eye = (polar: number, azimuth: number): [number, number, number] => [
		TARGET[0] + DIST * Math.sin(polar) * Math.sin(azimuth),
		TARGET[1] + DIST * Math.cos(polar),
		TARGET[2] + DIST * Math.sin(polar) * Math.cos(azimuth)
	];

	function setup(ctx: SceneContext) {
		const { THREE, scene, camera, controls, container, reducedMotion, invalidate, label, project, onFrame } = ctx;
		let group: THREE_NS.Group = new THREE.Group();
		scene.add(group);
		let labels: LabelHandle[] = [];
		/** the labels of the two columns, re-placed as the view turns so they never sit on the coil or the column */
		let tags: { h: LabelHandle; bead: THREE_NS.Vector3; near: THREE_NS.Vector3[]; col: number; dir: number }[] = [];

		const R = 1.45;
		const H = 3.9; // height of the coiled part
		const yTop = 2.5;

		function build(n: number, a: number) {
			scene.remove(group);
			disposeTree(group);
			for (const l of labels) l.remove();
			labels = [];
			tags = [];
			group = new THREE.Group();
			scene.add(group);

			const turnsEachSide = 2;
			const N = turnsEachSide * n; // integers −N … N
			const h = H / (2 * N);
			const yMid = yTop - H / 2;
			const pos = (t: number) =>
				new THREE.Vector3(R * Math.sin((2 * Math.PI * t) / n), yMid + t * h, R * Math.cos((2 * Math.PI * t) / n));

			const helix = new FnCurve((u, target) => target.copy(pos(-N - 0.7 + u * (2 * N + 1.4))));
			group.add(glowTube(helix, { color: 'blue', radius: 0.011, segments: 360, intensity: 0.6, haloScale: 2.6 }));

			// the dial ℤ/n below
			const yDial = yMid - H / 2 - 2;
			const dial = (r: number, rad = R) =>
				new THREE.Vector3(rad * Math.sin((2 * Math.PI * r) / n), yDial, rad * Math.cos((2 * Math.PI * r) / n));
			const ring = new FnCurve((u, target) => target.copy(dial(u * n)));
			group.add(glowTube(ring, { color: 'violet', radius: 0.014, closed: true, segments: 160, intensity: 0.8 }));

			for (let m = -N; m <= N; m++) {
				const r = mod(m, n);
				const kernel = r === 0;
				const fibre = r === a && a !== 0;
				const color = kernel ? 'gold' : fibre ? 'teal' : 'ivory';
				const size = kernel ? 0.075 : fibre ? 0.062 : 0.036;
				group.add(glowPoint(pos(m), { color, size, halo: kernel ? 10 : fibre ? 8 : 5 }));
				if (kernel || fibre) {
					const bead = pos(m);
					const handle = label(bead.clone(), ltr(fmtInt(m)), { className: `${kernel ? 'gold' : 'teal'} small` });
					labels.push(handle);
					// what the label must keep clear of: the coil near the bead and its column
					const near: THREE_NS.Vector3[] = [];
					const span = Math.max(1.6, 0.8 / h); // every bit of coil within 0.8 above or below
					const step = span / 40;
					for (let t = Math.max(-N - 0.7, m - span); t <= Math.min(N + 0.7, m + span); t += step) near.push(pos(t));
					for (let dy = -0.7; dy <= 0.7; dy += 0.07) near.push(new THREE.Vector3(bead.x, bead.y + dy, bead.z));
					tags.push({ h: handle, bead, near, col: kernel ? 0 : 1, dir: 0 });
				}
			}
			for (let r = 0; r < n; r++) {
				const kernel = r === 0;
				const fibre = r === a && a !== 0;
				group.add(glowPoint(dial(r), { color: kernel ? 'gold' : fibre ? 'teal' : 'violet', size: kernel || fibre ? 0.085 : 0.06, halo: 9 }));
				labels.push(label(dial(r, R + 0.55), String(r), { className: kernel ? 'gold' : fibre ? 'teal' : 'violet' }));
			}

			// vertical guides: the kernel column over 0 and the column over a
			const guide = (r: number, col: number) => {
				const top = pos(N - mod(N - r, n));
				const bottom = dial(r);
				const geo = new THREE.BufferGeometry().setFromPoints([top, bottom]);
				const line = new THREE.Line(
					geo,
					new THREE.LineDashedMaterial({ color: col, dashSize: 0.09, gapSize: 0.07, transparent: true, opacity: 0.55 })
				);
				line.computeLineDistances();
				group.add(line);
			};
			guide(0, 0xf2d08f);
			if (a !== 0) guide(a, 0x5fd6cf);
			stale = true;
			invalidate();
		}

		// Seen from above the picture is flat and small, so the lens zooms in as the
		// camera climbs; on a narrow screen it zooms out to keep the dial in view.
		const smooth = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
		const height = () => smooth((1.05 - polar()) / 0.8); // 0 from the side … 1 from above
		const rel = new THREE.Vector3();
		const polar = () => {
			rel.copy(camera.position).sub(controls!.target);
			return Math.acos(Math.min(1, Math.max(-1, rel.y / rel.length())));
		};

		// "Look straight down": the camera climbs along its own meridian, and back.
		let climb: { from: number; to: number; az: number; t: number } | null = null;
		function look(down: boolean) {
			rel.copy(camera.position).sub(controls!.target);
			const to = down ? 0.002 : SIDE.polar;
			climb = { from: polar(), to, az: Math.atan2(rel.x, rel.z), t: reducedMotion ? 1 : 0 };
			invalidate();
		}

		// Each label tries eight spots around its bead (in screen space) and takes
		// the one farthest from the coil and the column. The labels of one column
		// lean towards one shared side (the one with the most room overall), and a
		// label only moves when another spot is clearly better.
		const D = 0.36;
		const dirs = [135, 45, 180, 0, 225, 315, 90, 270].map((deg) => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)]);
		const right = new THREE.Vector3();
		const up = new THREE.Vector3();
		const cand = new THREE.Vector3();
		const seen = new THREE.Matrix4();
		let stale = true;
		let seenZoom = 0;
		function placeTags() {
			camera.updateMatrixWorld();
			if (!stale && seen.equals(camera.matrixWorld) && seenZoom === camera.zoom) return false;
			stale = false;
			seen.copy(camera.matrixWorld);
			seenZoom = camera.zoom;
			// from above, the beads of a column hide one another: the dial's labels are enough
			const side = polar() > 0.6;
			for (const tag of tags) tag.h.show(side);
			if (!side) return true;
			right.setFromMatrixColumn(camera.matrixWorld, 0);
			up.setFromMatrixColumn(camera.matrixWorld, 1);
			const room = tags.map((tag) => {
				const near = tag.near.map(project);
				return dirs.map(([cx, cy]) => {
					const c = project(cand.copy(tag.bead).addScaledVector(right, cx * D).addScaledVector(up, cy * D));
					let best = Infinity;
					for (const q of near) best = Math.min(best, Math.hypot(q.x - c.x, q.y - c.y));
					return Math.min(best, 14);
				});
			});
			const shared = [0, 1].map((col) => {
				const total = dirs.map((_, i) => room.reduce((sum, r, k) => sum + (tags[k].col === col ? r[i] : 0), 0) - i * 0.4);
				return total.indexOf(Math.max(...total));
			});
			tags.forEach((tag, k) => {
				const score = room[k].map((c, i) => c - i * 0.4 + (i === shared[tag.col] ? 5 : 0) + (i === tag.dir ? 3 : 0));
				tag.dir = score.indexOf(Math.max(...score));
				const [cx, cy] = dirs[tag.dir];
				tag.h.position.copy(tag.bead).addScaledVector(right, cx * D).addScaledVector(up, cy * D);
			});
			return true;
		}

		const stop = onFrame((_, dt) => {
			let drawn = false;
			if (climb) {
				climb.t = Math.min(1, climb.t + dt / 1.1);
				const u = smooth(climb.t);
				camera.position.set(...eye(climb.from + (climb.to - climb.from) * u, climb.az));
				camera.lookAt(controls!.target);
				if (climb.t === 1) climb = null;
				drawn = true;
			}
			const high = height();
			if (controls) controls.autoRotateSpeed = high > 0.5 ? 0 : 0.45;
			if (above !== high > 0.9) above = high > 0.9;
			const zoom = Math.min(1, container.clientWidth / Math.max(1, container.clientHeight)) * (1 + 0.6 * high);
			if (Math.abs(camera.zoom - zoom) > 1e-3) {
				camera.zoom = zoom;
				camera.updateProjectionMatrix();
				drawn = true;
			}
			return placeTags() || drawn;
		});

		build(n, a);
		api = { set: build, look };
		return {
			dispose() {
				stop();
				api = null;
				above = false;
			}
		};
	}

	$effect(() => {
		const nn = n;
		const aa = a;
		api?.set(nn, aa);
	});

	const kernelTeX = $derived(`\\ker\\varphi = ${n}\\mathbb{Z} = \\{\\dots, ${-2 * n}, ${-n}, 0, ${n}, ${2 * n}, \\dots\\}`);
	const fibreTeX = $derived(
		a === 0
			? ''
			: `\\varphi^{-1}(${a}) = \\{\\dots, ${a - 2 * n}, ${a - n}, ${a}, ${a + n}, ${a + 2 * n}, \\dots\\}`
	);
</script>

<Scene3D
	{setup}
	height={500}
	controls={{ autoRotate: true, autoRotateSpeed: 0.45 }}
	camera={{ position: eye(SIDE.polar, SIDE.azimuth), target: TARGET, fov: FOV }}
	label={t(
		'The integers placed on a helix with n integers per turn; below it a dial with n positions. The multiples of n line up above position 0.',
		'عددهای صحیح روی یک مارپیچ با n عدد در هر دور؛ زیرِ آن صفحهٔ ساعتی با n جایگاه. مضرب‌های n درست بالای جایگاه ۰ روی هم می‌افتند.'
	)}
>
	<div class="map" class:hide={above} aria-hidden="true">
		<TeX tex={'\\mathbb{Z}'} />
		<svg viewBox="0 0 14 150" width="14" height="150"><path d="M7 2 V 144 M2.5 137 L 7 145 L 11.5 137" /></svg>
		<span class="phi"><TeX tex={'\\varphi'} /></span>
		<TeX tex={`\\mathbb{Z}/${n}`} />
	</div>
</Scene3D>
<div class="read ui">
	<div><TeX tex={`\\varphi\\colon \\mathbb{Z} \\to \\mathbb{Z}/${n}, \\quad m \\mapsto m \\bmod ${n}`} /></div>
	<div class="k"><TeX tex={kernelTeX} /></div>
	{#if a !== 0}
		<div class="f"><TeX tex={fibreTeX} /></div>
	{/if}
</div>
<Controls>
	<Stepper bind:value={n} min={2} max={8} label={t('n, integers per turn', 'n، تعداد عددها در هر دور')}>
		{#snippet labelSnippet()}<TeX tex="n" /> <span class="long">{t('(integers per turn)', '(تعداد عددها در هر دور)')}</span>{/snippet}
	</Stepper>
	<Stepper bind:value={a} min={0} max={n - 1} label={t('highlight what lands on a', 'روشن کردن آنچه روی a می‌افتد')}>
		{#snippet labelSnippet()}<span class="long">{t('highlight what lands on', 'روشن کردن هرچه می‌افتد روی')}</span> <TeX tex="a" />{/snippet}
	</Stepper>
	<Button onclick={() => api?.look(!above)}>{above ? t('Back to the side', 'برگشت به نمای پهلو') : t('Look straight down', 'نگاه از بالا')}</Button>
</Controls>

<style>
	/* the map in words: from the spring down to the dial */
	.map {
		position: absolute;
		left: max(8%, calc(50% - 15rem));
		top: 14%;
		bottom: 13%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: space-between;
		font-size: 1.15rem;
		color: var(--ink-dim);
		pointer-events: none;
		transition: opacity 0.4s var(--ease);
	}
	.map.hide {
		opacity: 0;
	}
	.map svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.3;
		opacity: 0.6;
	}
	.phi {
		position: absolute;
		top: 50%;
		left: 100%;
		translate: 0 -50%;
	}
	.read {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
		padding: 0.2rem 1rem 0.8rem;
		font-size: 0.86rem;
		color: var(--ink-dim);
		text-align: center;
	}
	.k {
		color: var(--gold-bright);
	}
	.f {
		color: var(--teal);
	}
	@container figure (max-width: 30rem) {
		.long {
			display: none;
		}
	}
</style>
