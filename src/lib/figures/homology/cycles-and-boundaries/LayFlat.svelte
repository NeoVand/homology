<script lang="ts">
	// Figure 3.1.10 — "Lay it flat". A straw, trousers and a T-shirt are pulled out
	// flat: one rim grows into the outer edge of a disk, and the other openings
	// are left as the holes in it. That is why there is one hole fewer than there
	// are openings.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { glassMesh, setGlowColor } from '$lib/three/materials';
	import { DynamicTube } from '$lib/figures/topology/gluing/sheet';
	import { isFa, num, t } from '$lib/i18n';
	import { clothMesh, garments, type GarmentId, type Vec } from './garments';
	import { ease, fitOnNarrow } from './three-extras';
	import type * as THREE_NS from 'three';

	let which = $state<GarmentId>('trousers');
	let x = $state(0); // 0 = worn, 1 = flat

	const rimName: Record<string, () => string> = {
		top: () => t('top end', 'سرِ بالا'),
		bottom: () => t('bottom end', 'سرِ پایین'),
		waist: () => t('waist', 'کمر'),
		left: () => t('left cuff', 'پاچهٔ چپ'),
		right: () => t('right cuff', 'پاچهٔ راست'),
		hem: () => t('waist hem', 'پایینِ لباس'),
		neck: () => t('neck', 'یقه'),
		lsleeve: () => t('left sleeve', 'آستین چپ'),
		rsleeve: () => t('right sleeve', 'آستین راست')
	};

	const g = $derived(garments[which]);
	const outer = $derived(rimName[g.rims.find((r) => r.outer)!.id]());
	const holes = $derived(g.rims.filter((r) => !r.outer).map((r) => rimName[r.id]()));
	const flat = $derived(x > 0.97);

	let api = $state.raw<{ garment(id: GarmentId): void; flatten(x: number): void } | null>(null);

	function setup(ctx: SceneContext) {
		const { scene, THREE, invalidate, label } = ctx;
		fitOnNarrow(ctx, 1.15);
		// the drawing is small on a phone but the words are not: the cuffs' names step a little further out
		const phone = window.matchMedia('(max-width: 560px)').matches;
		const holder = new THREE.Group();
		scene.add(holder);

		const kits = new Map<GarmentId, { group: THREE_NS.Group; place(tau: number): void; show(on: boolean): void }>();
		const point = new THREE.Vector3();
		const reach = (pts: Vec[], side: number) => Math.max(...pts.map((p) => side * p[0]));

		function build(id: GarmentId) {
			const G = garments[id];
			const m = clothMesh(G, 36);
			const geo = new THREE.BufferGeometry();
			geo.setAttribute('position', new THREE.BufferAttribute(m.positions, 3).setUsage(THREE.DynamicDrawUsage));
			geo.setAttribute('normal', new THREE.BufferAttribute(m.normals, 3).setUsage(THREE.DynamicDrawUsage));
			geo.setAttribute('uv', new THREE.BufferAttribute(m.uvs, 2));
			geo.setIndex(m.index);
			const glass = glassMesh(geo, { opacity: 0.86, grid: [14, 12], gridStrength: 0.26, inner: { brightness: 0.6, tintMix: 0.35 } });
			// glassMesh turns the triangles to face outwards; the normals are worked out from them again below
			for (let i = 0; i < m.index.length; i++) m.index[i] = geo.index!.array[i];
			glass.traverse((o) => (o.frustumCulled = false));
			const group = new THREE.Group();
			group.add(glass);
			const rims = G.rims.map((r) => {
				const tube = new DynamicTube({ segments: r.worn.length - 1, radius: 0.032, color: 'gold' });
				group.add(tube.group);
				const l = label([0, 0, 0], `<span class="ui">${rimName[r.id]()}</span>`, { className: 'gold tag' });
				const side = Math.sign(r.labelWorn[0]);
				const name = l.el.firstElementChild as HTMLElement;
				name.style.display = 'inline-block';
				return { r, tube, l, name, side, out: phone && /^(left|right)$/.test(r.id) ? side * 9 : 0, far: reach(r.worn, side), buf: new Float32Array(3 * r.worn.length), rose: false };
			});
			holder.add(group);
			for (const q of rims) q.name.style.transition = 'opacity 0.25s';
			const mix = (a: Vec, b: Vec, k: number, tau: number) => a[k] + (b[k] - a[k]) * tau;
			return {
				group,
				show(on: boolean) {
					group.visible = on;
					for (const q of rims) q.l.show(on);
				},
				place(tau: number) {
					m.place(tau);
					geo.attributes.position.needsUpdate = true;
					geo.attributes.normal.needsUpdate = true;
					holder.rotation.x = G.tilt * ease(tau);
					holder.updateMatrixWorld();
					for (const q of rims) {
						for (let i = 0; i < q.r.worn.length; i++) for (let k = 0; k < 3; k++) q.buf[3 * i + k] = mix(q.r.worn[i], q.r.flat[i], k, tau);
						q.tube.update(q.buf);
						// once the cloth lies flat, the openings left inside the outer edge are the holes: rose, as everywhere in the book
						const rose = !q.r.outer && tau > 0.9;
						if (rose !== q.rose) {
							q.rose = rose;
							setGlowColor(q.tube.group, rose ? 'rose' : 'gold');
							q.l.el.classList.toggle('rose', rose);
							q.l.el.classList.toggle('gold', !rose);
						}
						// the name keeps beside its rim, steps aside while everything moves, and returns at its place in the flat sheet
						if (tau < 0.6) {
							let far = -Infinity;
							for (let i = 0; i < q.buf.length; i += 3) far = Math.max(far, q.side * q.buf[i]);
							point.set(q.r.labelWorn[0] + (q.side ? q.side * (far - q.far) : 0), q.r.labelWorn[1] * (1 - tau), 0);
						} else point.set(...q.r.labelFlat);
						q.name.style.transform = `translateX(${tau < 0.6 ? q.out : 0}px)`;
						q.name.style.opacity = tau < 0.35 || tau > 0.85 ? '1' : '0';
						q.l.position.copy(holder.localToWorld(point));
					}
				}
			};
		}

		let current: GarmentId | null = null;
		api = {
			garment(id) {
				if (!kits.has(id)) kits.set(id, build(id));
				for (const [k, kit] of kits) kit.show(k === id);
				current = id;
			},
			flatten(v) {
				if (current) kits.get(current)!.place(v);
				invalidate();
			}
		};
		api.garment(which);
		api.flatten(x);
		return { dispose: () => (api = null) };
	}

	$effect(() => {
		const id = which;
		const v = x;
		api?.garment(id);
		api?.flatten(v);
	});
</script>

{#snippet relation()}
	<!-- a relation between words, so it runs the way the words do -->
	<span class="rel"><b class="g">{outer}</b> ∼ {#each holes as h, i (h)}{i ? ' + ' : ''}<b class="h">{h}</b>{/each}</span>
{/snippet}

<div class="wrap">
	<Scene3D
		{setup}
		height={450}
		controls={{ autoRotate: false }}
		camera={{ position: [0, 2.1, 6.4], fov: 38 }}
		label={t(
			'A garment of coloured glass whose rims glow gold. As the slider moves, one rim is pulled wide and the cloth settles into a flat disk; the other rims are left as round holes in the disk.',
			'لباسی از شیشهٔ رنگی که لبه‌هایش طلایی می‌درخشند. لغزنده را که ببرید یکی از لبه‌ها باز و بازتر می‌شود و پارچه پهن می‌شود و یک قرصِ تخت می‌سازد؛ لبه‌های دیگر سوراخ‌های گردی در این قرص می‌شوند.'
		)}
	/>

	<div class="readout ui" aria-live="polite">
		<div class="facts">
			<span>{t('openings:', 'دهانه‌ها:')} <b>{num(g.rims.length)}</b></span>
			{#if flat}
				<span>{t('outer edge:', 'دورِ بیرونی:')} <b>{num(1)}</b></span>
				<span class="r">{t('holes:', 'حفره‌ها:')} <TeX tex={`b_1 = \\hole{${holes.length}}`} /></span>
			{/if}
		</div>
		<p>
			{#if flat}
				{#if isFa()}
					حالا <b class="g">{outer}</b> فقط دورِ بیرونیِ یک قرص است، و هیچ‌کس دورِ بیرونی را حفره حساب نمی‌کند. می‌ماند {holes.length === 1
						? 'یک حفره'
						: `${num(holes.length)} حفره`}. کلِ پارچه بینِ این لبه‌هاست، پس {@render relation()}.
				{:else}
					The <b class="g">{outer}</b> is now nothing but the outer edge of a disk, and nobody counts an outer edge as a hole. What is left
					{holes.length === 1 ? 'is one hole' : `are ${holes.length} holes`}. The whole cloth lies between them, so {@render relation()}.
				{/if}
			{:else if x < 0.03}
				{t(
					`${g.rims.length} openings, ${g.rims.length} rims. Press play to pull one rim wide and lay the cloth flat.`,
					`${num(g.rims.length)} دهانه و ${num(g.rims.length)} لبه. پخش را بزنید تا یکی از لبه‌ها را باز کنیم و پارچه تخت پهن شود.`
				)}
			{:else}
				{t(
					`The ${outer} is being pulled wide. Nothing is cut and nothing is glued: this is the same surface all the way.`,
					`${outer} دارد باز و بازتر می‌شود. نه چیزی را می‌بریم و نه چیزی را می‌چسبانیم؛ از اول تا آخر همان سطح است.`
				)}
			{/if}
		</p>
	</div>

	<Controls>
		<Segmented
			bind:value={which}
			label={t('Object', 'وسیله')}
			options={[
				{ value: 'straw', label: t('Straw', 'نی') },
				{ value: 'trousers', label: t('Trousers', 'شلوار') },
				{ value: 'tshirt', label: t('T-shirt', 'تی‌شرت') }
			]}
		/>
		<Timeline bind:value={x} duration={4} from={t('in shape', 'شکل اصلی')} to={t('laid flat', 'پهن‌شده')} label={t('Laying the cloth flat', 'پهن کردن پارچه')} />
	</Controls>
</div>

<style>
	.readout {
		padding: 0.3rem 1.2rem 0.7rem;
		font-size: 0.86rem;
		color: var(--ink-dim);
	}
	.facts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1.4rem;
		align-items: baseline;
		font-size: 0.95rem;
		color: var(--ink);
	}
	.facts b {
		color: var(--ink-bright);
	}
	.readout p {
		margin: 0.4rem 0 0;
		line-height: 1.65;
		min-height: 3rem;
	}
	b.h {
		color: var(--rose);
	}
	b.g {
		color: var(--gold-bright);
	}
</style>
