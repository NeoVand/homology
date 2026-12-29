<script lang="ts">
	// Two people cut the same torus into triangles, each in their own way, and calculate: the lists have nothing in common,
	// the answer is the same (from the fourth film). Each of the two can be cut again, as crooked as chance will have it.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { t } from '$lib/i18n';
	import { glassMesh, tickMaterials } from '$lib/three/materials';
	import { Net, offRing, pixelsPerUnit, type NetEdge } from '$lib/three/lines';
	import { surfaceGeometry, torus } from '$lib/three/surfaces';
	import { frame, turnable } from '$lib/three/touch';
	import type { HomologyGroup } from '$lib/math/homology';
	import { answer, cutting, opening, TORUS, type Cutting } from './cutting';

	let W = $state(800);
	const narrow = $derived(W < 560);

	const first = opening();
	const count = (c: Cutting) => [c.n * c.m, c.edges.length, c.triangles.length];
	let cuts = $state.raw<[Cutting, Cutting]>(first);
	/** what the calculation gave, once the lines are drawn */
	let found = $state.raw<[HomologyGroup[] | null, HomologyGroup[] | null]>([null, null]);

	let api = $state.raw<{ cut(q: number): void } | null>(null);
	let turn = 0;
	function again(q: 0 | 1) {
		// (never the same numbers twice in a row, and never those of the other one)
		const taken = cuts.map((c) => c.n * c.m);
		let n: number, m: number;
		do {
			n = 3 + Math.floor(8 * Math.random());
			m = 3 + Math.floor(4 * Math.random());
		} while (taken.includes(n * m));
		const c = cutting(n, m, 0.42, ++turn);
		cuts = q ? [cuts[0], c] : [c, cuts[1]];
		found = q ? [found[0], null] : [null, found[1]];
		api?.cut(q);
	}
	function calculate(q: number) {
		const H = cuts[q] === first[q] ? TORUS : answer(cuts[q]).H;
		found = q ? [found[0], H] : [H, found[1]];
	}

	const group = (g: HomologyGroup) => [g.rank ? `\\Z${g.rank > 1 ? `^${g.rank}` : ''}` : '', ...g.torsion.map((d) => `\\Z/${d}`)].filter(Boolean).join('\\oplus') || '0';

	function setup(ctx: SceneContext) {
		const { scene, THREE, camera, container, reducedMotion, onFrame, beforeRender, invalidate } = ctx;
		const [R, r] = [1.42, 0.62];
		const place = torus(R, r + 0.002);
		const DRAW = 2.1;
		const hand = turnable(ctx, { side: 0, up: 0, low: -0.5, high: 0.9 });

		const people = [0, 1].map((q) => {
			const g = new THREE.Group();
			const glass = glassMesh(surfaceGeometry(torus(R, r), 180, 90), { grid: [0, 0], gridStrength: 0 });
			g.add(glass);
			scene.add(g);
			let net: Net | null = null;
			let old: Net | null = null;
			let clock = q ? -0.7 : 0;
			let told = false;
			const drop = (n: Net | null) => {
				if (!n) return;
				g.remove(n.lines.obj);
				n.lines.obj.geometry.dispose();
				n.lines.mat.dispose();
			};
			const take = () => {
				drop(old);
				old = net;
				const c = cuts[q];
				const M = c.edges.length;
				const edges = c.edges.map((e, i): NetEdge => [...e, (1.6 * i) / M, 0.5]);
				net = new Net(edges, place, offRing(R), M > 200 ? 14 : 24, { color: q ? 'teal' : 'gold', width: M > 200 ? 0.021 : 0.026, order: 4 });
				net.at(-1);
				g.add(net.lines.obj);
			};
			take();
			return {
				g,
				glass,
				fit: (scale: number) => {
					net!.lines.fit(scale, 1);
					old?.lines.fit(scale, 1);
				},
				cut() {
					take();
					// the old lines go first
					clock = -0.35;
					told = false;
				},
				step(dt: number) {
					if (told) return false;
					clock = reducedMotion ? DRAW : Math.min(DRAW, clock + dt);
					net!.at(clock);
					if (old) {
						old.lines.opacity = Math.max(0, -clock / 0.35);
						if (clock >= 0) {
							drop(old);
							old = null;
						}
					}
					if (clock === DRAW) {
						told = true;
						// (the calculation waits until the picture is up)
						setTimeout(() => api && calculate(q), 30);
					}
					return true;
				}
			};
		});

		let time = 0;
		onFrame((now, dt) => {
			dt = Math.min(dt, 0.05);
			time += reducedMotion ? 0 : dt;
			const moved = people.map((p) => p.step(dt)).some(Boolean);
			frame(ctx, { w: narrow ? 8.95 : 9.4, h: 3.9, up: 38 });
			people.forEach(({ g, glass }, q) => {
				g.position.x = (q ? 1 : -1) * (narrow ? 2.13 : 2.35);
				g.rotation.set(0.06 * Math.sin(0.9 * time + 2.4 * q) + hand.up, (q ? -1 : 1) * 0.09 * time + q + hand.side, 0.04 * Math.sin(0.8 * time + 1 + 2 * q));
				tickMaterials(glass, reducedMotion ? 0 : now);
			});
			return moved || hand.held ? true : reducedMotion ? false : undefined;
		});
		beforeRender(() => {
			hand.cursor();
			const scale = pixelsPerUnit(camera, container.clientHeight, camera.position.length());
			for (const p of people) p.fit(scale);
		});
		api = {
			cut(q) {
				people[q].cut();
				invalidate();
			}
		};
		return { dispose: () => (api = null) };
	}
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D
			{setup}
			height={narrow ? 190 : 330}
			camera={{ position: [0, 8, 10], fov: 24 }}
			controls={false}
			label={t('The same torus of glass twice, cut into triangles in two different ways', 'یک چنبرهٔ شیشه‌ای دو بار، هر بار یک جورِ دیگر به مثلث‌ها بریده شده')}
		/>
	{/key}
</div>
<div class="two" dir="ltr">
	{#each cuts as c, q (q)}
		{@const [V, E, F] = count(c)}
		<div class="one" aria-live="polite">
			<div class="count"><TeX tex={`${V} - ${E} + ${F} = 0`} /></div>
			<div class="group" class:there={found[q]}>
				{#each found[q] ?? TORUS as g, k (k)}
					<span><TeX tex={`H_${k} \\cong ${group(g)}`} /></span>
				{/each}
			</div>
			<Button onclick={() => again(q as 0 | 1)}>{t('Cut it another way', 'یک جورِ دیگر ببُرید')}</Button>
		</div>
	{/each}
</div>

<style>
	.two {
		display: grid;
		grid-template-columns: 1fr 1fr;
		max-width: 860px;
		margin: 0 auto;
		padding: 0.2rem 0.6rem 1.1rem;
	}
	.one {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.55rem;
		text-align: center;
	}
	.count {
		font-size: 1.15rem;
		color: var(--ink-bright);
	}
	.group {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.2rem 1.3rem;
		margin-bottom: 0.35rem;
		color: var(--gold-bright);
		opacity: 0;
		transition: opacity 0.6s;
	}
	.group.there {
		opacity: 1;
	}
	@container (max-width: 480px) {
		.two {
			padding-inline: 0.2rem;
		}
		.count {
			font-size: 1rem;
		}
		.group {
			flex-direction: column;
			align-items: center;
		}
	}
</style>
