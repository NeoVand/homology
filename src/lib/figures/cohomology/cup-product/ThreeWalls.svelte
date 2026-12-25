<script lang="ts">
	// The 3-torus as a cube with opposite faces glued, and its degree-1 classes as
	// walls: two walls meet in a circle, three in a point, and a wall never meets
	// a copy of itself. The coordinates are x₁ to the right, x₂ into the picture
	// and x₃ up, so that they form a right-handed frame.
	import Scene3D, { type SceneContext, type LabelHandle } from '$lib/components/three/Scene3D.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { faceMaterial, glowPoint, glowTube, type PaletteName } from '$lib/three/materials';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';
	import { renderMathInText, tex } from '$lib/katex/render';
	import { num, t } from '$lib/i18n';

	type Mode = 'one' | 'two' | 'three' | 'square';
	let mode = $state<Mode>('two');
	// where the walls stand, as fractions of the cube
	let x1 = $state(0.42);
	let x2 = $state(0.55);
	let x3 = $state(0.6);

	const shown = $derived({ one: [0], two: [0, 1], three: [0, 1, 2], square: [0] }[mode]);
	const names = ['x₁', 'x₂', 'x₃'];
	const headline = $derived(
		{
			one: '\\alpha_1 \\in H^1(T^3)',
			two: '\\alpha_1\\smile\\alpha_2 \\neq 0 \\in H^2(T^3)',
			three: '\\langle \\alpha_1\\smile\\alpha_2\\smile\\alpha_3,\\,[T^3]\\rangle = 1',
			square: '\\alpha_1\\smile\\alpha_1 = 0'
		}[mode]
	);
	const story = $derived(
		{
			one: t(
				'One wall, \\(x_1 = \\) constant. Its four edges are glued in pairs, so it is a whole torus. It has codimension 1, one dimension fewer than the space around it, because one coordinate is fixed.',
				'یک دیوار: همهٔ نقطه‌هایی که مختصهٔ \\(x_1\\) در آن‌ها یک عدد ثابت است. لبه‌های روبه‌رویش به هم چسبیده‌اند، پس خودش یک چنبرهٔ کامل است. هم‌بُعدش ۱ است، یعنی یک بُعد از فضای دورش کمتر دارد، چون یک مختصه را ثابت نگه داشته‌ایم.'
			),
			two: t(
				'Two walls meet in the rose line. It leaves through the top and comes back through the bottom, so it is a circle. Two coordinates are fixed: codimension \\(1+1=2\\).',
				'دو دیوار روی خط صورتی به هم می‌رسند. این خط از سقف بیرون می‌رود و از کف برمی‌گردد، پس در واقع دایره است. دو مختصه ثابت مانده‌اند: هم‌بُعد \\(1+1=2\\).'
			),
			three: t(
				'The circle pierces the third wall in a single point: codimension \\(1+1+1=3\\). Slide the walls wherever you like: there is always one such point, and only one.',
				'دایره در یک نقطه از دیوار سوم رد می‌شود: هم‌بُعد \\(1+1+1=3\\). دیوارها را هر جا می‌خواهید ببرید؛ این نقطه همیشه هست و همیشه هم یکی است.'
			),
			square: t(
				'A wall and a copy pushed off it are parallel. They never meet, so the square is zero.',
				'دیوار و نسخهٔ کنارزده‌اش موازی‌اند و هیچ‌وقت به هم نمی‌رسند، پس توان دوم صفر است.'
			)
		}[mode]
	);

	let api: { update(): void } | null = null;
	const SIDE = 2;
	const at = (p: number) => SIDE * (p - 0.5);

	function setup(ctx: SceneContext) {
		const { THREE, scene, invalidate } = ctx;
		const unfit = fitCamera(ctx, 1.4, 0.6);
		const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
		const h = SIDE / 2;

		// the cube
		for (const a of [-h, h])
			for (const b of [-h, h])
				for (const [p, q] of [
					[V(-h, a, b), V(h, a, b)],
					[V(a, -h, b), V(a, h, b)],
					[V(a, b, -h), V(a, b, h)]
				])
					scene.add(glowTube(new THREE.LineCurve3(p, q), { color: 0xa9a08a, radius: 0.007, halo: false, segments: 1, xray: 0, intensity: 0.8 }));

		// a wall: a sheet across the cube with a bright rim, standing at 0 on its own axis
		const colours: PaletteName[] = ['gold', 'teal', 'violet'];
		function wall(i: number, opacity: number, rim: number) {
			const g = new THREE.Group();
			const sheet = new THREE.Mesh(new THREE.PlaneGeometry(SIDE, SIDE), faceMaterial(colours[i], opacity));
			const c = [V(-h, -h, 0), V(h, -h, 0), V(h, h, 0), V(-h, h, 0)];
			const frame = new THREE.Group();
			c.forEach((p, k) => frame.add(glowTube(new THREE.LineCurve3(p, c[(k + 1) % 4]), { color: colours[i], radius: rim, haloScale: 3, segments: 1, xray: 0.18 })));
			g.add(sheet, frame);
			if (i === 0) g.rotation.y = Math.PI / 2;
			if (i === 2) g.rotation.x = Math.PI / 2;
			scene.add(g);
			return g;
		}
		const walls = [0, 1, 2].map((i) => wall(i, 0.24, 0.012));
		const copy = wall(0, 0.12, 0.007);

		// the circle in which walls 1 and 2 meet, a traveller on it, and the point on wall 3
		const line = new THREE.Group();
		line.add(glowTube(new THREE.LineCurve3(V(0, -h, 0), V(0, h, 0)), { color: 'rose', radius: 0.022, segments: 1, xray: 0.5 }));
		for (const y of [-h, h]) {
			const ring = Array.from({ length: 24 }, (_, k) => V(0.07 * Math.cos((k * Math.PI) / 12), y, 0.07 * Math.sin((k * Math.PI) / 12)));
			line.add(glowTube(new THREE.CatmullRomCurve3(ring, true), { color: 'ivory', radius: 0.008, closed: true, segments: 40, halo: false }));
		}
		const traveller = glowPoint([0, 0, 0], { color: 'ivory', size: 0.035, halo: 8, xray: 0.7 });
		line.add(traveller);
		scene.add(line);
		const point = glowPoint([0, 0, 0], { color: 'rose', size: 0.06, halo: 10, xray: 0.8 });
		scene.add(point);

		const labels: LabelHandle[] = [
			ctx.label([0, -h - 0.16, h], tex('x_1'), { className: 'small' }),
			ctx.label([h + 0.16, -h, 0], tex('x_2'), { className: 'small' }),
			ctx.label([-h - 0.16, -0.55, h], tex('x_3'), { className: 'small' })
		];
		const wallNames = [0, 1, 2].map((i) => ctx.label([0, 0, 0], tex(`\\alpha_${i + 1}`), { className: colours[i] }));
		const copyName = ctx.label([0, 0, 0], tex("\\alpha_1'"), { className: 'gold' });

		function update() {
			const p = [at(x1), at(x2), at(x3)];
			walls[0].position.set(p[0], 0, 0);
			walls[1].position.set(0, 0, -p[1]);
			walls[2].position.set(0, p[2], 0);
			const off = p[0] + (x1 < 0.5 ? 0.42 : -0.42);
			copy.position.set(off, 0, 0);
			walls.forEach((w, i) => (w.visible = shown.includes(i)));
			copy.visible = mode === 'square';
			line.visible = mode === 'two' || mode === 'three';
			line.position.set(p[0], 0, -p[1]);
			point.visible = mode === 'three';
			point.position.set(p[0], p[2], -p[1]);
			// beside the front edge of the wall, on the side away from its copy
			const s = off > p[0] ? 1 : -1;
			wallNames[0].position.set(p[0] - 0.15 * s, h - 0.17, h);
			wallNames[1].position.set(h - 0.12, h + 0.17, -p[1]);
			wallNames[2].position.set(-h - 0.18, p[2] + 0.02, h);
			wallNames.forEach((l, i) => l.show(shown.includes(i)));
			copyName.position.set(off + 0.16 * s, h - 0.17, h);
			copyName.show(mode === 'square');
			invalidate();
		}
		api = { update };
		update();
		let s = 0.2;
		if (ctx.reducedMotion) traveller.visible = false;
		const off = ctx.onFrame((_t, dt) => {
			if (!line.visible || ctx.reducedMotion) return false;
			s = (s + Math.min(dt, 0.1) * 0.22) % 1;
			traveller.position.set(0, at(s), 0);
			return true;
		});
		return {
			dispose() {
				off();
				unfit();
				api = null;
				for (const l of [...labels, ...wallNames, copyName]) l.remove();
			}
		};
	}

	$effect(() => {
		void [mode, x1, x2, x3];
		api?.update();
	});
	const pct = (v: number) => num(Number(v.toFixed(2)));
</script>

<div class="tw">
	<div class="stage">
		<Scene3D
			{setup}
			height={400}
			animate
			camera={{ position: [2.15, 1.75, 4.6], fov: 36 }}
			label={t(
				'A glass cube standing for the three-dimensional torus. A gold wall and a teal wall cross it and meet in a vertical rose line, a circle because top and bottom are glued; a third, violet wall meets that line in one point.',
				'مکعبی شیشه‌ای که همان چنبرهٔ سه‌بعدی است. دیواری طلایی و دیواری فیروزه‌ای در آن ایستاده‌اند و روی خطی عمودی و صورتی به هم می‌رسند؛ این خط دایره است، چون سقف و کف به هم چسبیده‌اند. دیوار سوم بنفش است و خط را در یک نقطه قطع می‌کند.'
			)}
		/>
	</div>
	<div class="ctl ui">
		<Segmented
			bind:value={mode}
			label={t('Which walls', 'کدام دیوارها')}
			options={[
				{ value: 'one', label: 'α₁' },
				{ value: 'two', label: 'α₁ ⌣ α₂' },
				{ value: 'three', label: 'α₁ ⌣ α₂ ⌣ α₃' },
				{ value: 'square', label: 'α₁ ⌣ α₁' }
			]}
		/>
		<div class="slides">
			<Slider bind:value={x1} min={0.1} max={0.9} label={names[0]} format={pct} />
			{#if shown.includes(1)}<Slider bind:value={x2} min={0.1} max={0.9} label={names[1]} format={pct} />{/if}
			{#if shown.includes(2)}<Slider bind:value={x3} min={0.1} max={0.9} label={names[2]} format={pct} />{/if}
		</div>
	</div>
	<div class="read" aria-live="polite">
		<div class="head" class:zero={mode === 'square'}><TeX tex={headline} /></div>
		<p>{@html renderMathInText(story)}</p>
	</div>
</div>

<style>
	.ctl {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.7rem 1.6rem;
		padding: 0.8rem 1.2rem 0.5rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
	}
	.slides {
		flex: 1 1 16rem;
		display: grid;
		gap: 0.15rem;
		min-height: 7.2rem;
		align-content: center;
	}
	.read {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: baseline;
		gap: 0.3rem 1.4rem;
		padding: 0.4rem 1.2rem 1rem;
		background: rgba(5, 8, 16, 0.45);
		min-height: 5.2rem;
	}
	.head {
		color: var(--rose);
		font-size: 1.02rem;
	}
	.head.zero {
		color: var(--ink-bright);
	}
	.read p {
		margin: 0;
		font-family: var(--font-body);
		font-size: 0.92rem;
		line-height: 1.6;
		color: var(--ink-dim);
	}
	@container figure (max-width: 620px) {
		.read {
			grid-template-columns: minmax(0, 1fr);
			min-height: 8.6rem;
		}
		.slides {
			flex-basis: 100%;
		}
	}
</style>
