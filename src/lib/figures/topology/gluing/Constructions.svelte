<script lang="ts">
	// Three ways to build new spaces by gluing: wedge sums, cones and suspensions.
	import type * as THREE_NS from 'three';
	import Scene3D, { type LabelHandle, type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { fovFitter } from '$lib/figures/cohomology/cup-product/bands3d';
	import { t } from '$lib/i18n';
	import { tex } from '$lib/katex/render';
	import { glassMesh, glowCore, glowPoint, glowTube, orientOutward } from '$lib/three/materials';
	import { laidLine, on } from '$lib/three/lay';
	import { curveOf, sphere, surfaceGeometry, type SurfaceFn } from '$lib/three/surfaces';

	type Kind = 'wedge' | 'cone' | 'susp';
	type XId = 's0' | 'i' | 's1';
	let kind = $state<Kind>('cone');
	let X = $state<XId>('s1');
	let wedgeWith = $state<'circle' | 'sphere'>('circle');
	let at = $state(0.75); // how far the gluing has got
	const resultTeX = $derived.by(() => {
		// until the points meet, or an end has shrunk to a point, it is still the old space
		const done = at > 0.97;
		if (kind === 'wedge') {
			const Y = wedgeWith === 'circle' ? 'S^1' : 'S^2';
			return `${done ? '' : `S^1\\sqcup ${Y}\\;\\longrightarrow\\;`}S^1\\vee ${Y}`;
		}
		const name = { s0: 'S^0', i: 'I', s1: 'S^1' }[X];
		const before = done ? '' : `${name}\\times I\\;\\longrightarrow\\;`;
		if (kind === 'cone') return `${before}C${name} \\cong ${{ s0: 'I', i: 'D^2', s1: 'D^2' }[X]}`;
		return `${before}\\Sigma ${name} \\cong ${{ s0: 'S^1', i: 'D^2', s1: 'S^2' }[X]}`;
	});

	// ── the scene ──
	const HALF = 0.98; // half the width of the cylinder
	const H = 1.12; // half its height
	const R = 0.82; // the circles and the sphere of a wedge
	const mix = (a: number, b: number, s: number) => a + (b - a) * s;
	let draw: (() => void) | null = null;
	$effect(() => {
		void [kind, X, wedgeWith, at];
		draw?.();
	});

	function setup({ THREE, scene, camera, label, invalidate, reducedMotion }: SceneContext) {
		const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
		const upright = (r: number, x: number) => curveOf((s, p) => p.set(x + r * Math.cos(2 * Math.PI * s), r * Math.sin(2 * Math.PI * s), 0));

		// the walls keep their materials; their shape is made anew whenever the slider moves
		const wall = {
			s1: glassMesh(new THREE.PlaneGeometry(), { opacity: 0.86, grid: [24, 0], hue: 0.05 }),
			i: glassMesh(new THREE.PlaneGeometry(), { opacity: 0.86, grid: [12, 0], hue: 0.1 })
		};
		const ball = glassMesh(surfaceGeometry(sphere(R), 96, 48), { opacity: 0.94, grid: [24, 12], hue: 0.05 });
		// everything sways a little, showing that it is solid; the flat things never turn edge on
		const world = new THREE.Group();
		scene.add(world);
		world.add(wall.s1, wall.i, ball);
		const reshape = (g: THREE_NS.Group, fn: SurfaceFn, nu: number) => {
			const geo = surfaceGeometry(fn, nu, 28);
			orientOutward(geo);
			for (const m of g.children as THREE_NS.Mesh[]) {
				m.geometry.dispose();
				m.geometry = geo;
			}
		};
		// curves and points, thrown away and drawn again
		const lines = new THREE.Group();
		world.add(lines);
		const clear = () => {
			lines.traverse((o) => {
				const m = o as THREE_NS.Mesh;
				m.geometry?.dispose?.();
				(m.material as THREE_NS.Material | undefined)?.dispose?.();
			});
			lines.clear();
		};
		const tube = (c: THREE_NS.Curve<THREE_NS.Vector3>, o: Parameters<typeof glowTube>[1]) => lines.add(glowTube(c, { radius: 0.022, segments: 120, xray: 0.3, ...o }));
		const dot = (p: THREE_NS.Vector3, size = 0.075) => lines.add(glowPoint(p, { color: 'goldBright', size, halo: 7 }));

		const tags: Record<'one' | 'zero' | 'x0' | 'y0', LabelHandle> = {
			one: label([0, 0, 0], tex('X\\times\\{1\\}'), { className: 'gold' }),
			zero: label([0, 0, 0], tex('X\\times\\{0\\}')),
			x0: label([0, 0.98, 0], tex('x_0'), { className: 'gold' }),
			y0: label([0, 0.98, 0], tex('y_0'), { className: 'gold' })
		};

		const xs = { x0: 0, y0: 0 }; // where the names of the two points stand, before the sway
		draw = () => {
			clear();
			const wedge = kind === 'wedge';
			wall.s1.visible = !wedge && X === 's1';
			wall.i.visible = !wedge && X === 'i';
			ball.visible = wedge && wedgeWith === 'sphere';
			tags.one.show(!wedge);
			tags.zero.show(!wedge);
			tags.x0.show(wedge);
			tags.y0.show(wedge && at <= 0.97);
			if (wedge) {
				// two shapes slide together until their base points meet
				const gap = mix(0.9, 0, at);
				const left = V(-gap, 0, 0);
				const right = V(gap, 0, 0);
				tube(upright(R, -gap - R), { color: 'blue', closed: true });
				if (wedgeWith === 'circle') tube(upright(R, gap + R), { color: 'blue', closed: true });
				else ball.position.set(gap + R, 0, 0);
				dot(left);
				if (at <= 0.97) dot(right);
				const apart = Math.max(0, 0.16 - gap);
				tags.x0.set(tex(at > 0.97 ? 'x_0=y_0' : 'x_0'));
				xs.x0 = at > 0.97 ? 0 : -gap - apart;
				xs.y0 = gap + apart;
			} else {
				// how much the top (and, for the suspension, the bottom) has shrunk; a cone narrows in a
				// straight line, a suspension keeps its middle and becomes a double cone
				const wTop = HALF * (1 - at);
				const wBot = kind === 'susp' ? wTop : HALF;
				const wMid = kind === 'susp' ? HALF : (wTop + wBot) / 2;
				const width = (v: number) => (v < 0.5 ? mix(wBot, wMid, 2 * v) : mix(wMid, wTop, 2 * v - 1));
				const y = (v: number) => (2 * v - 1) * H;
				const ends = kind === 'susp' ? [0, 1] : [1];
				if (X === 's1') {
					const round: SurfaceFn = (u, v, p) => {
						const a = 2 * Math.PI * u;
						return p.set(width(v) * Math.cos(a), y(v), width(v) * Math.sin(a));
					};
					reshape(wall.s1, round, 96);
					// an end of the wall is its edge: the line lies in the wall, and stops where the wall stops
					const ring = (v: number, color: 'blue' | 'goldBright') =>
						lines.add(laidLine(on(round), (s) => [s, v], { color, width: 0.03, n: 160, least: 0.9, border: (_, w) => (v ? 1 - w : w) }));
					if (kind === 'cone') ring(0, 'blue');
					// the middle circle, which the suspension keeps
					else lines.add(laidLine(on(round), (s) => [s, 0.5], { color: 'blue', width: 0.011, n: 160 }));
					for (const v of ends) if (width(v) > 0.03) ring(v, 'goldBright');
				} else {
					if (X === 'i') reshape(wall.i, (u, v, p) => p.set((2 * u - 1) * width(v), y(v), 0), 12);
					const bend = kind === 'susp';
					for (const sg of [-1, 1]) {
						const P = (v: number) => V(sg * width(v), y(v), 0);
						const parts = bend ? [new THREE.LineCurve3(P(0), P(0.5)), new THREE.LineCurve3(P(0.5), P(1))] : [new THREE.LineCurve3(P(0), P(1))];
						for (const c of parts) tube(c, { color: 'blue', segments: 8, radius: X === 'i' ? 0.016 : 0.026, halo: X !== 'i' });
						if (bend) lines.add(new THREE.Mesh(new THREE.SphereGeometry(X === 'i' ? 0.016 : 0.026, 12, 8), glowCore('blue')).translateX(sg * HALF));
					}
					if (X === 'i') {
						if (kind === 'cone') tube(new THREE.LineCurve3(V(-wBot, -H, 0), V(wBot, -H, 0)), { color: 'blue', segments: 8, radius: 0.016, halo: false });
						for (const v of ends) if (width(v) > 0.03) tube(new THREE.LineCurve3(V(-width(v), y(v), 0), V(width(v), y(v), 0)), { color: 'goldBright', segments: 8 });
					} else for (const v of ends) if (width(v) > 0.03) for (const sg of [-1, 1]) dot(V(sg * width(v), y(v), 0));
				}
				for (const v of ends) if (width(v) <= 0.03) dot(V(0, y(v), 0), 0.095);
				tags.zero.el.classList.toggle('gold', kind === 'susp');
			}
			invalidate();
		};
		draw();

		// the names of the two ends stay at the right, wherever the reader looks from
		const right = new THREE.Vector3();
		let time = 0;
		const fit = fovFitter(camera, 21, 1.5);
		return {
			update(_: number, dt: number) {
				fit();
				if (!reducedMotion) world.rotation.y = 0.55 * Math.sin((time += dt) * 0.4);
				for (const k of ['x0', 'y0'] as const) tags[k].position.set(xs[k] * Math.cos(world.rotation.y), 0.98, -xs[k] * Math.sin(world.rotation.y));
				right.setFromMatrixColumn(camera.matrixWorld, 0);
				const w = HALF + 0.62;
				tags.one.position.copy(right).multiplyScalar(w).setY(H + right.y * w);
				tags.zero.position.copy(right).multiplyScalar(w).setY(-H + right.y * w);
				return reducedMotion ? false : undefined;
			},
			dispose() {
				draw = null;
			}
		};
	}
</script>

<div class="cons">
	<Scene3D
		{setup}
		height={320}
		camera={{ position: [0, 2.5, 9.2], target: [0, -0.02, 0], fov: 21 }}
		controls={{ autoRotate: false }}
		label={t(
			'Building new spaces: a cylinder over a space whose top (and bottom) shrink to points, or two spaces sliding together until two chosen points touch',
			'ساختنِ فضاهای تازه: استوانهٔ روی یک فضا که سرِ بالایش (و سرِ پایینش) به یک نقطه جمع می‌شود، یا دو فضا که به هم نزدیک می‌شوند تا نقطهٔ انتخاب‌شدهٔ یکی به نقطهٔ انتخاب‌شدهٔ دیگری برسد'
		)}
	/>
	<div class="result" dir="ltr">{@html tex(resultTeX)}</div>
</div>
<div class="bar ui">
	<div class="row">
		<Segmented
			bind:value={kind}
			options={[
				{ value: 'wedge', label: t('Wedge sum', 'جمع گوه‌ای') },
				{ value: 'cone', label: t('Cone', 'مخروط') },
				{ value: 'susp', label: t('Suspension', 'تعلیق') }
			]}
			label={t('Construction', 'روشِ ساختن')}
		/>
		{#if kind === 'wedge'}
			<Segmented
				bind:value={wedgeWith}
				options={[
					{ value: 'circle', label: t('circle + circle', 'دایره + دایره') },
					{ value: 'sphere', label: t('circle + sphere', 'دایره + کره') }
				]}
				label={t('Spaces', 'فضاها')}
			/>
		{:else}
			<Segmented
				bind:value={X}
				options={[
					{ value: 's0', label: t('X = two points', 'X = دو نقطه') },
					{ value: 'i', label: t('X = interval', 'X = بازه') },
					{ value: 's1', label: t('X = circle', 'X = دایره') }
				]}
				label="X"
			/>
		{/if}
	</div>
	<Timeline
		bind:value={at}
		duration={2.4}
		from={kind === 'wedge' ? t('apart', 'جدا') : t('cylinder', 'استوانه')}
		to={kind === 'wedge' ? t('joined', 'چسبیده') : kind === 'cone' ? t('cone', 'مخروط') : t('suspension', 'تعلیق')}
		label={kind === 'wedge'
			? t('Bringing the two chosen points together', 'رساندنِ دو نقطهٔ انتخاب‌شده به هم')
			: kind === 'cone'
				? t('Collapsing the top to a point', 'جمع کردنِ سرِ بالا به یک نقطه')
				: t('Collapsing the top and the bottom, each to a point', 'جمع کردنِ سرِ بالا و سرِ پایین، هر کدام به یک نقطه')}
	/>
</div>

<style>
	.cons {
		padding: 0.6rem 0 0;
	}
	.result {
		text-align: center;
		font-size: 1.12rem;
		color: var(--ink-bright);
		padding: 0 0.8rem 0.9rem;
	}
	.bar {
		display: grid;
		gap: 0.7rem;
		padding: 0.85rem 1.2rem 1rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1rem;
	}
</style>
