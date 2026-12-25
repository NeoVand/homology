<script lang="ts">
	// Figure (3D): the three basic 2-forms of space as shadows. A parallelogram
	// hangs in the corner of a room; its shadows on the floor and the two walls
	// have signed areas dx∧dy, dy∧dz, dz∧dx of the pair (u, v). Seen from inside
	// the room, a shadow is positive (gold) when the turn from u's shadow to v's
	// is anticlockwise, negative (rose) when it is clockwise.
	import { both } from '$lib/theme';
	import { color } from '$lib/three/materials';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { tex } from '$lib/katex/render';
	import { isFa, num, t } from '$lib/i18n';
	import { makeArrows, softLight } from './arrows3d';
	import { AREA, piece, shadows } from './shadows';
	import type { V3 } from './flux3d';

	const L = 4; // the room is a cube of side 4
	let tilt = $state(55);
	let turn = $state(120);
	let swap = $state(false);
	let innerWidth = $state(1000);

	const pair = $derived(piece(tilt, turn, swap));
	const areas = $derived(shadows(pair.u, pair.v));
	const f = (x: number) => (Math.abs(x) < 0.005 ? '0.00' : x.toFixed(2));
	const FORMS = [String.raw`dy\wedge dz`, String.raw`dz\wedge dx`, String.raw`dx\wedge dy`];
	const col = (x: number) => (x > 0.005 ? '#f6d394' : x < -0.005 ? '#f28db6' : '#9aa4bf');

	let api: { set(u: V3, v: V3): void } | null = null;

	function setup(ctx: SceneContext) {
		const { THREE, scene, controls, invalidate, label } = ctx;
		const unfit = fitCamera(ctx, 1.45, 0.66);
		if (controls) {
			// stay inside the corner: the walls are seen from the room
			controls.minAzimuthAngle = 0.08;
			controls.maxAzimuthAngle = Math.PI / 2 - 0.08;
		}
		softLight(ctx);
		/** the room's (x, y, z) → the scene, with z up and the room's centre at the origin */
		const at = (p: V3) => new THREE.Vector3(p[1] - L / 2, p[2] - L / 2, p[0] - L / 2);
		const arr = (p: V3): V3 => [p[1] - L / 2, p[2] - L / 2, p[0] - L / 2];

		// ── the room: a floor and two walls, ruled in unit squares ──
		// wall k is where coordinate k is 0
		const point = (k: number, a: number, b: number, lift = 0): V3 => {
			const p: V3 = [0, 0, 0];
			p[k] = lift;
			p[(k + 1) % 3] = a;
			p[(k + 2) % 3] = b;
			return p;
		};
		for (let k = 0; k < 3; k++) {
			const quad = new THREE.BufferGeometry().setFromPoints([at(point(k, 0, 0)), at(point(k, L, 0)), at(point(k, L, L)), at(point(k, 0, L))]);
			quad.setIndex([0, 1, 2, 0, 2, 3]);
			const wall = new THREE.Mesh(quad, new THREE.MeshBasicMaterial({ color: color(k === 2 ? 0x16203c : 0x111a33), side: THREE.DoubleSide }));
			scene.add(wall);
			const lines: ReturnType<typeof at>[] = [];
			for (let i = 0; i <= L; i++) lines.push(at(point(k, i, 0, 0.005)), at(point(k, i, L, 0.005)), at(point(k, 0, i, 0.005)), at(point(k, L, i, 0.005)));
			scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lines), new THREE.LineBasicMaterial({ color: color(0x6f86bd), transparent: true, opacity: 0.32 })));
		}
		const axes = makeArrows(ctx, 3, { radius: 0.016, headLength: 0.16 });
		const pale = color(0xc9d2ea);
		for (let k = 0; k < 3; k++) {
			const from: V3 = [0, 0, 0];
			const to: V3 = [0, 0, 0];
			to[k] = L + 0.35;
			axes.set(k, arr(from), arr(to), pale);
			const tip: V3 = [0, 0, 0];
			tip[k] = L + 0.6;
			label(at(tip), tex(['x', 'y', 'z'][k]), {});
		}
		axes.commit();

		// ── the piece and its shadows ──
		const sheet = (hue: number, opacity: number) => {
			const g = new THREE.BufferGeometry();
			g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
			g.setIndex([0, 1, 2, 0, 2, 3]);
			const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: color(hue), transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false }));
			const rim = new THREE.BufferGeometry(); // the same corners, without the diagonal of the two triangles
			rim.setAttribute('position', g.attributes.position);
			const edge = new THREE.LineLoop(rim, new THREE.LineBasicMaterial({ color: color(hue), transparent: true, opacity: 0.95 }));
			m.frustumCulled = edge.frustumCulled = false;
			scene.add(m, edge);
			return {
				put(c: V3[]) {
					const a = g.attributes.position.array as Float32Array;
					c.forEach((p, i) => a.set(arr(p), 3 * i));
					g.attributes.position.needsUpdate = true;
				},
				tint(h: number) {
					m.material.color.copy(color(h));
					edge.material.color.copy(color(h));
				}
			};
		};
		const body = sheet(0xdfe7ff, 0.34);
		const shade = [0, 1, 2].map(() => sheet(0xf2c46c, 0.42));
		const dropGeo = new THREE.BufferGeometry();
		dropGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(72), 3));
		const drops = new THREE.LineSegments(dropGeo, new THREE.LineBasicMaterial({ color: color(0xb9c6ea), transparent: true, opacity: 0.17, depthWrite: false }));
		drops.frustumCulled = false;
		scene.add(drops);
		const uv = makeArrows(ctx, 2, { radius: 0.036, headLength: 0.26, head: 2.7 });
		const flat = makeArrows(ctx, 6, { radius: 0.02, headLength: 0.17, head: 2.8 });
		const gold = color(0xf2c46c);
		const teal = color(0x3fc4bd);
		const labU = label([0, 0, 0], tex(String.raw`\mathbf u`), { className: 'gold' });
		const labV = label([0, 0, 0], tex(String.raw`\mathbf v`), { className: 'teal' });
		const tags = [point(0, L * 0.5, L + 0.3), point(1, L + 0.3, L * 0.5), point(2, L + 0.55, L * 0.5)].map((p) => label(at(p), '', {}));

		api = {
			set(u, v) {
				const o: V3 = [0, 1, 2].map((i) => L / 2 - (u[i] + v[i]) / 2) as V3;
				const corner = (a: number, b: number): V3 => [0, 1, 2].map((i) => o[i] + a * u[i] + b * v[i]) as V3;
				const c = [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)];
				body.put(c);
				uv.set(0, arr(c[0]), arr(c[1]), gold);
				uv.set(1, arr(c[0]), arr(c[3]), teal);
				uv.commit();
				labU.position.copy(at(corner(1.13, -0.04)));
				labV.position.copy(at(corner(-0.04, 1.17)));
				const s = shadows(u, v);
				const d = dropGeo.attributes.position.array as Float32Array;
				for (let k = 0; k < 3; k++) {
					const on = c.map((p) => p.map((x, i) => (i === k ? 0.012 : x)) as V3);
					shade[k].put(on);
					shade[k].tint(s[k] < 0 ? 0xf28db6 : 0xf2c46c);
					flat.set(2 * k, arr(on[0]), arr(on[1]), gold);
					flat.set(2 * k + 1, arr(on[0]), arr(on[3]), teal);
					c.forEach((p, i) => {
						d.set(arr(p), 24 * k + 6 * i);
						d.set(arr(on[i]), 24 * k + 6 * i + 3);
					});
					tags[k].set(`<span style="color:${both(col(s[k]))}">${tex(ctx.container.clientWidth < 480 ? FORMS[k] : `${FORMS[k]} = ${f(s[k])}`)}</span>`);
				}
				flat.commit();
				dropGeo.attributes.position.needsUpdate = true;
				invalidate();
			}
		};
		api.set(pair.u, pair.v);
		return {
			dispose: () => {
				unfit();
				api = null;
			}
		};
	}

	$effect(() => {
		const { u, v } = pair;
		api?.set(u, v);
	});
</script>

<svelte:window bind:innerWidth />

<div class="shadows">
	<Scene3D
		{setup}
		height={innerWidth < 640 ? 360 : 460}
		camera={{ position: [8.9, 6.6, 10.2], target: [0.1, 0.02, 0.1], fov: 27 }}
		controls={{ minPolarAngle: 0.35, maxPolarAngle: 1.5 }}
		label={t(
			'A parallelogram spanned by arrows u and v, hanging in the corner of a room, with its shadows on the floor and on two walls. Positive shadows are gold, negative ones rose.',
			'متوازی‌الاضلاعی با ضلع‌های u و v که در کنجِ اتاق آویزان است، و سایه‌هایش روی کف و دو دیوار. سایه‌های مثبت طلایی و سایه‌های منفی صورتی‌اند.'
		)}
	/>
	<Controls>
		<div class="sl"><Slider bind:value={tilt} min={0} max={180} step={1} label={t('Tilt', 'کج کردن')} format={(v) => `${num(v)}°`} /></div>
		<div class="sl"><Slider bind:value={turn} min={0} max={360} step={1} label={t('Turn', 'چرخاندن')} format={(v) => `${num(v)}°`} /></div>
		<Button variant="subtle" onclick={() => (swap = !swap)}>{t('Swap u and v', 'عوض کردن جای u و v')}</Button>
		<Button variant="subtle" onclick={() => ((tilt = 0), (turn = 0))}>{t('Lay it flat', 'خواباندن روی کف')}</Button>
	</Controls>
	<div class="readout">
		{#each [2, 0, 1] as k (k)}
			<div class="cell">
				<span class="cap ui">{#if k === 2}{t('shadow on the floor', 'سایهٔ روی کف')}{:else if isFa()}سایهٔ روی دیوارِ {#if k}\(zx\){:else}\(yz\){/if}{:else}shadow on the {#if k}\(zx\){:else}\(yz\){/if}-wall{/if}</span>
				<TeX tex={String.raw`(${FORMS[k]})(\mathbf u, \mathbf v) = \textcolor{${col(areas[k])}}{${f(areas[k])}}`} />
			</div>
		{/each}
		<div class="sum">
			<span class="cap ui">{t('the three squares add up to the square of the piece’s own area', 'جمعِ این سه مربع با مربعِ مساحتِ خودِ تکه برابر است')}</span>
			<TeX tex={`${[2, 0, 1].map((k) => `${areas[k] < -0.005 ? `(${f(areas[k])})` : f(areas[k])}^2`).join(' + ')} \\approx ${AREA}^2`} />
		</div>
	</div>
</div>

<style>
	.sl {
		flex: 1 1 11rem;
		max-width: 17rem;
	}
	.readout {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0.7rem 1rem;
		padding: 0.85rem 1.2rem 1rem;
		border-top: 1px solid var(--line-faint);
		text-align: center;
	}
	.cell,
	.sum {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
	}
	.sum {
		grid-column: 1 / -1;
		color: var(--ink-dim);
	}
	.cap {
		font-size: 0.74rem;
		color: var(--ink-dim);
	}
	@media (max-width: 640px) {
		.readout {
			grid-template-columns: 1fr;
		}
	}
</style>
