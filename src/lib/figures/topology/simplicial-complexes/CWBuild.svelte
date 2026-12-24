<script lang="ts">
	// Figure: building the torus (or the sphere) from cells, one at a time. A point;
	// two loops a and b attached at it; then a disk whose rim is marked a, b, a⁻¹,
	// b⁻¹ hovers above and is bent until its rim lies on the loops.
	import * as THREE from 'three';
	import Scene3D, { type SceneContext, type LabelHandle } from '$lib/components/three/Scene3D.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { glowTube, glowPoint, disposeTree } from '$lib/three/materials';
	import { tex } from '$lib/katex/render';
	import { isolateMath, num, t } from '$lib/i18n';
	import { ParamSheet, layeredSheetMesh, type P3 } from '../gluing/sheet';
	import { rimPoint, sphereCell, torusCell } from './cells';
	import { ease, fitCamera } from './kit3d';

	type Shape = 'torus' | 'sphere';
	type Step = { label: string; cells: [number, number, number]; a: number; b: number; disk: number; s: number };

	let shape = $state<Shape>('torus');
	let step = $state(0);
	const steps = $derived.by((): Step[] => {
		const point = t('One point: a 0-cell', 'یک نقطه: یک ۰-سلول');
		return shape === 'torus'
			? [
					{ label: point, cells: [1, 0, 0], a: 0, b: 0, disk: 0, s: 0 },
					{ label: t('A 1-cell: the loop a, both ends at v', isolateMath('یک ۱-سلول: طوقهٔ a، که هر دو سرش در v است')), cells: [1, 1, 0], a: 1, b: 0, disk: 0, s: 0 },
					{ label: t('Another 1-cell: the loop b', isolateMath('یک ۱-سلول دیگر: طوقهٔ b')), cells: [1, 2, 0], a: 1, b: 1, disk: 0, s: 0 },
					{ label: t('A disk, its rim marked a, b, a⁻¹, b⁻¹', isolateMath('یک قرص که روی لبه‌اش a، b، a⁻¹، b⁻¹ نوشته شده')), cells: [1, 2, 0], a: 1, b: 1, disk: 1, s: 0 },
					{ label: t('Its rim is glued to the loops: a 2-cell', 'لبه‌اش به طوقه‌ها می‌چسبد: یک ۲-سلول'), cells: [1, 2, 1], a: 1, b: 1, disk: 1, s: 1 }
				]
			: [
					{ label: point, cells: [1, 0, 0], a: 0, b: 0, disk: 0, s: 0 },
					{ label: t('A disk', 'یک قرص'), cells: [1, 0, 0], a: 0, b: 0, disk: 1, s: 0 },
					{ label: t('Its whole rim is glued to the point: a 2-cell', 'همهٔ لبه‌اش به نقطه می‌چسبد: یک ۲-سلول'), cells: [1, 0, 1], a: 0, b: 0, disk: 1, s: 1 }
				];
	});
	// the two constructions have different lengths: never read past the end of one
	const now = $derived(steps[Math.min(step, steps.length - 1)]);
	const cells = $derived(now.cells);

	type Api = { show(shape: Shape, st: Step): void };
	let api = $state.raw<Api | null>(null);
	$effect(() => {
		const sh = shape;
		const st = now;
		api?.show(sh, st);
	});

	function setup(ctx: SceneContext) {
		const { scene, camera, invalidate, label, reducedMotion } = ctx;
		const offFit = fitCamera(ctx, 2.5);
		const p: P3 = { x: 0, y: 0, z: 0 };

		// ── the torus: two loops, and the square that becomes its disk ──
		const loops = new THREE.Group();
		scene.add(loops);
		class RimCurve extends THREE.Curve<THREE.Vector3> {
			q0: number;
			constructor(q0: number) {
				super();
				this.q0 = q0;
			}
			override getPoint(x: number, target = new THREE.Vector3()) {
				rimPoint('torus', this.q0 + Math.min(0.999999, Math.max(0, x)), 1, p);
				return target.set(p.x, p.y, p.z);
			}
		}
		const SEG = 200;
		const tube = { a: glowTube(new RimCurve(0), { color: 'gold', radius: 0.032, segments: SEG, haloScale: 3 }), b: glowTube(new RimCurve(1), { color: 'teal', radius: 0.032, segments: SEG, haloScale: 3 }) };
		loops.add(tube.a, tube.b);
		function draw(g: THREE.Object3D, f: number) {
			g.visible = f > 0.001;
			g.traverse((o) => {
				const geo = (o as THREE.Mesh).geometry;
				if (geo?.index) geo.setDrawRange(0, Math.round(f * SEG) * (geo.index.count / SEG));
			});
		}
		const torusSheet = new ParamSheet(120, 120);
		const torusGlass = layeredSheetMesh(torusSheet.geometry, { opacity: 0.62, grid: [8, 8], gridStrength: 0.22, edgeWidth: 0.036 });
		torusGlass.setEdges([
			{ on: 1, color: 'teal', marks: 2 },
			{ on: 1, color: 'teal', marks: 2 },
			{ on: 1, color: 'gold', marks: 1 },
			{ on: 1, color: 'gold', marks: 1 }
		]);
		// ── the sphere: a disk in polar coordinates ──
		const ballSheet = new ParamSheet(120, 60);
		const ballGlass = layeredSheetMesh(ballSheet.geometry, { opacity: 0.62, grid: [12, 6], gridStrength: 0.22, edgeWidth: 0.036 });
		ballGlass.setEdges([{ on: 0 }, { on: 0 }, { on: 0 }, { on: -1 }]);
		scene.add(torusGlass.group, ballGlass.group);
		ctx.beforeRender(() => {
			if (torusGlass.group.visible) torusGlass.arrange(camera);
			if (ballGlass.group.visible) ballGlass.arrange(camera);
		});

		const bead = glowPoint([0, 0, 0], { color: 'goldPale', size: 0.085, halo: 9 });
		const runner = glowPoint([0, 0, 0], { color: 'ivory', size: 0.07, halo: 10 });
		scene.add(bead, runner);
		const labV: LabelHandle = label([0, 0, 0], tex('v'));
		const labA: LabelHandle = label([0, 0, 0], tex('a'), { className: 'gold' });
		const labB: LabelHandle = label([0, 0, 0], tex('b'), { className: 'teal' });
		torusCell(0.75, 0, 1, p);
		labA.position.set(p.x * 1.13, p.y - 0.1, p.z * 1.13);
		torusCell(0, 0.42, 1, p);
		labB.position.set(p.x, p.y + 0.24, p.z);
		const labR: LabelHandle = label([0, 0, 0], '', { className: 'dim' });
		labR.show(false);

		// ── state: where each quantity is, and where it is going ──
		const cur = { a: 0, b: 0, disk: 0, s: 0 };
		let goal = { a: 0, b: 0, disk: 0, s: 0 };
		let built: Shape | null = null;
		let clock = 0;
		let lastSide = -1;
		const words = ['a', 'b', 'a^{-1}', 'b^{-1}'];

		function paint() {
			const torus = built === 'torus';
			draw(tube.a, torus ? ease(cur.a) : 0);
			draw(tube.b, torus ? ease(cur.b) : 0);
			labA.show(torus && cur.a > 0.6);
			labB.show(torus && cur.b > 0.6);
			const on = cur.disk > 0.01;
			torusGlass.group.visible = torus && on;
			ballGlass.group.visible = !torus && on;
			if (on) {
				// the disk grows from its middle when it appears
				const g = ease(cur.disk);
				if (torus) {
					torusSheet.update((u, v, o) => {
						torusCell(0.5 + (u - 0.5) * g, 0.5 + (v - 0.5) * g, cur.s, o);
					});
				} else ballSheet.update((u, v, o) => sphereCell(u, v * g, cur.s, o), true);
			}
			rimPoint(built ?? 'torus', 0, 1, p);
			bead.position.set(p.x, p.y, p.z);
			labV.position.set(p.x + 0.16, p.y + 0.24, p.z);
		}
		function run(dt: number) {
			// a bead travels round the rim and says which letter it is on
			const on = built === 'torus' && cur.disk > 0.99 && (cur.s < 0.001 || cur.s > 0.999) && !reducedMotion;
			runner.visible = on;
			labR.show(on);
			if (!on) {
				clock = 0;
				return false;
			}
			clock += dt;
			const q = (clock * 0.3) % 4;
			rimPoint('torus', q, cur.s, p);
			runner.position.set(p.x, p.y, p.z);
			labR.position.set(p.x, p.y + 0.3, p.z);
			const side = Math.floor(q);
			if (side !== lastSide) {
				lastSide = side;
				const color = side % 2 ? 'var(--teal)' : 'var(--gold-bright)';
				labR.set(`<span style="color:${color}">${t('along', 'در راستای')} ${tex(words[side])}</span>`);
			}
			return true;
		}

		api = {
			show(sh, st) {
				if (sh !== built) {
					built = sh;
					Object.assign(cur, { a: 0, b: 0, disk: 0, s: 0 });
				}
				goal = { a: st.a, b: st.b, disk: st.disk, s: st.s };
				// what is taken away again goes at once; what is added grows
				for (const k of ['a', 'b', 'disk', 's'] as const) if (reducedMotion || goal[k] < cur[k]) cur[k] = goal[k];
				paint();
				run(0);
				invalidate();
			}
		};
		api.show(shape, now);

		return {
			update(_t: number, dt: number) {
				let moved = false;
				const speed = { a: 0.8, b: 0.8, disk: 1.6, s: 0.24 };
				for (const k of ['a', 'b', 'disk', 's'] as const) {
					if (cur[k] === goal[k]) continue;
					cur[k] = Math.min(goal[k], cur[k] + dt * speed[k]);
					moved = true;
					break; // one after another
				}
				if (moved) paint();
				const running = run(dt);
				// the travelling bead is ambient motion
				return moved ? true : running ? undefined : false;
			},
			dispose() {
				offFit();
				disposeTree(loops);
				api = null;
			}
		};
	}

	const shapes = $derived([
		{ value: 'torus' as const, label: t('Torus', 'چنبره') },
		{ value: 'sphere' as const, label: t('Sphere', 'کره') }
	]);
</script>

<div class="stage">
	<Scene3D
		{setup}
		height={440}
		camera={{ position: [0, 4.1, 4.5], fov: 40 }}
		controls={{ autoRotate: true, autoRotateSpeed: 0.35 }}
		label={t('A shape built from cells: a point, loops through it, and a disk whose rim is glued to them', 'شکلی که از سلول‌ها ساخته می‌شود: یک نقطه، طوقه‌هایی که از آن می‌گذرند، و قرصی که لبه‌اش به آن‌ها می‌چسبد')}
	/>
</div>
<div class="readout ui" aria-live="polite">
	<div class="cells">
		<span>{t('Built so far:', 'تا اینجا:')}</span>
		<span>{@render count(cells[0], ['point', 'points'], 'نقطه')}</span>
		<span>{@render count(cells[1], ['loop', 'loops'], 'طوقه')}</span>
		<span>{@render count(cells[2], ['disk', 'disks'], 'قرص')}</span>
	</div>
	<div class="alt">
		<TeX tex={`c_0 - c_1 + c_2 = ${cells[0]} - ${cells[1]} + ${cells[2]} = ${cells[0] - cells[1] + cells[2]}`} />
	</div>
</div>
<div class="bar ui">
	<Segmented bind:value={shape} options={shapes} label={t('Shape', 'شکل')} onchange={() => (step = 0)} />
	<StepControls bind:step count={steps.length} labels={steps.map((s) => s.label)} interval={3600} />
</div>

{#snippet count(n: number, en: [string, string], fa: string)}
	<b>{num(n)}</b> {t(en[n === 1 ? 0 : 1], fa)}
{/snippet}

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.4rem 1.4rem;
		padding: 0.4rem 1.2rem 0.7rem;
		font-size: 0.84rem;
		color: var(--ink-dim);
	}
	.cells {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0 0.9rem;
	}
	.cells b {
		color: var(--gold-bright);
		font-size: 1.05rem;
	}
	.alt {
		color: var(--ink-bright);
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1rem;
		padding: 0.75rem 1.2rem 0.9rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
	}
</style>
