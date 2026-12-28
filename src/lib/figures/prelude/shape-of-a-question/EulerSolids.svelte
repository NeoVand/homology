<script lang="ts">
	// Euler's clue: three solids side by side (from the third film), each with its own numbers of corners, edges and
	// faces, and the same 2 every time; or one of them alone; or a picture frame, whose tunnel makes it a 0.
	import * as THREE from 'three';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { t } from '$lib/i18n';
	import { pixelsPerUnit } from '$lib/three/lines';
	import { disposeTree } from '$lib/three/materials';
	import { clamp, Follow, lerp } from '$lib/three/motion';
	import { Tag } from '$lib/three/tags';
	import { frame, turnable } from '$lib/three/touch';
	import { countOff, schedule, type Kind, type Run } from '$lib/figures/topology/euler-characteristic/counting';
	import { GlassSolid } from '$lib/figures/topology/euler-characteristic/glassSolid';
	import { normalized, solids } from '$lib/figures/topology/euler-characteristic/polyhedra';
	import { pictureFrame } from '$lib/figures/topology/euler-characteristic/tunnels';

	const NAMES = ['tetra', 'cube', 'octa', 'dodeca', 'icosa', 'frame'] as const;
	type Name = (typeof NAMES)[number];
	let view = $state<'three' | Name>('three');
	const nameOf = (k: 'three' | Name) =>
		({
			three: t('three together', 'سه‌تا با هم'),
			tetra: t('tetrahedron', 'چهاروجهی'),
			cube: t('cube', 'مکعب'),
			octa: t('octahedron', 'هشت‌وجهی'),
			dodeca: t('dodecahedron', 'دوازده‌وجهی'),
			icosa: t('icosahedron', 'بیست‌وجهی'),
			frame: t('picture frame', 'قاب عکس')
		})[k];
	const COUNTS: Record<Name, [number, number, number]> = { tetra: [4, 6, 4], cube: [8, 12, 6], octa: [6, 12, 8], dodeca: [20, 30, 12], icosa: [12, 30, 20], frame: [16, 32, 16] };

	let api = $state.raw<{ wake(): void; count(): void } | null>(null);
	let W = $state(800);
	const narrow = $derived(W < 560);
	const kinds: Kind[] = ['V', 'E', 'F'];

	function setup(ctx: SceneContext) {
		const { scene, camera, canvas, reducedMotion, onFrame, invalidate } = ctx;
		const make = (k: Name) => {
			if (k === 'frame') {
				const s = pictureFrame(3, 1.3, 0.95);
				return new GlassSolid(normalized({ verts: s.pos, faces: s.faces }, 1.86).verts, s.faces, { bead: 0.056, tunnel: (i) => (i % 4 === 3 ? 0 : -1) });
			}
			const key = { tetra: 'tetrahedron', cube: 'cube', octa: 'octahedron', dodeca: 'dodecahedron', icosa: 'icosahedron' }[k];
			// (as large as in the film: the tetrahedron and the octahedron look smaller than a cube of their size)
			const s = normalized(solids[key].make(), { tetra: 1.86, cube: 1.6, octa: 1.62, dodeca: 1.66, icosa: 1.66 }[k]);
			return new GlassSolid(s.verts, s.faces, { bead: k === 'dodeca' || k === 'icosa' ? 0.056 : 0.068 });
		};
		const piece = (k: Name, i: number) => {
			const [v, e, f] = COUNTS[k];
			const part = (j: number, s: string) => `\\htmlClass{part${j}}{${s}}`;
			const hold = new THREE.Group();
			hold.visible = false;
			scene.add(hold);
			return {
				k,
				i,
				hold,
				solid: null as GlassSolid | null,
				whole: new Follow(0, 9),
				/** 0: in its place beside the others; 1: alone in the middle */
				alone: new Follow(0, 5),
				/** what of it has been counted, and how much of its sum stands there */
				run: null as Run | null,
				lit: { V: new Float32Array(), E: new Float32Array(), F: new Float32Array() } as Record<Kind, Float32Array>,
				done: { V: 0, E: 0, F: 0 } as Record<Kind, number>,
				terms: [1, 1, 1, 1],
				written: 4,
				sum: new Tag(ctx, `${part(1, `\\textcolor{#f2d08f}{${v}}`)}${part(2, `{} - \\textcolor{#5fd6cf}{${e}}`)}${part(3, `{} + \\textcolor{#a493ff}{${f}}`)}${part(4, `{} = ${v - e + f}`)}`, { size: 1.2 }),
				build() {
					if (this.solid) return;
					this.solid = make(k);
					hold.add(this.solid.group);
					const n = this.solid.counts;
					this.lit = { V: new Float32Array(n.V).fill(1), E: new Float32Array(n.E).fill(1), F: new Float32Array(n.F).fill(1) };
				}
			};
		};
		const pieces = NAMES.map(piece);
		const wanted = (p: ReturnType<typeof piece>) => (view === 'three' ? p.i < 3 : p.k === view);
		for (const p of pieces)
			if (wanted(p)) {
				p.build();
				p.whole.x = 1;
				p.alone.x = view === 'three' ? 0 : 1;
			}
		const hand = turnable(ctx, { low: -0.9, high: 0.9 });
		const [at, below] = [new THREE.Vector3(), new THREE.Vector3()];
		const deep = (p: THREE.Vector3) => -at.copy(p).applyMatrix4(camera.matrixWorldInverse).z;
		let clock = 0;
		// how many units of length the picture shows: beside each other in a wide one, one below the other in a narrow one
		const pose = () => {
			const tall = canvas.clientWidth < 560;
			const size = tall ? { w: 9.6, h: 10.4 } : { w: 11.4, h: 5.1 };
			frame(ctx, { ...size, up: 17 });
			const scale = pixelsPerUnit(camera, canvas.clientHeight, camera.position.length());
			for (const p of pieces) {
				const there = clamp(p.whole.x);
				p.hold.visible = there > 0.002 && !!p.solid;
				const one = clamp(p.alone.x);
				const place = tall ? [-2.35, 3.3 * (1 - p.i), 0.92] : [3.55 * (p.i - 1), 0.4, 1];
				const grown = tall ? 2 : 1.12;
				const big = lerp(place[2], grown, one);
				p.hold.position.set(lerp(place[0], 0, one), lerp(place[1], tall ? 0.6 : 0.42, one), 0);
				p.hold.scale.setScalar(big);
				// (the frame leans towards the reader, so that one can look into its tunnel)
				p.hold.rotation.x = clamp(hand.up + (p.k === 'frame' ? 0.52 : 0), -0.9, 1.2);
				if (p.solid) {
					p.solid.group.rotation.y = 0.5 + 0.9 * p.i + hand.side + (reducedMotion ? 0 : 0.3 * clock);
					if (p.hold.visible) p.solid.draw({ V: p.lit.V, E: p.lit.E, F: p.lit.F }, camera.position, scale * big, there);
				}
				// its sum: below it, or beside it where there is room only there
				if (tall) below.set(lerp(1.95, 0, one), lerp(place[1], -4.3, one), 0);
				else {
					below.set(p.hold.position.x, lerp(-1.95, -2.2, one), 0);
					// (exactly below: it lies farther from the eye, and would else stand a little nearer to the middle)
					below.x *= deep(below) / deep(p.hold.position);
				}
				p.sum.pin(below).show(there, 0, 0, lerp(1, 1.12, one));
				p.sum.h.el.querySelectorAll<HTMLElement>('.part1, .part2, .part3, .part4').forEach((el, j) => (el.style.opacity = p.terms[j].toFixed(3)));
			}
			hand.cursor();
		};
		pose();
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			let moved = false;
			const leaving = pieces.some((p) => !wanted(p) && p.whole.x > 0.04);
			for (const p of pieces) {
				const on = wanted(p);
				// what goes leaves first; then the one that stays glides to its place, and the new ones come
				if (on && !leaving) p.build();
				if (p.whole.x < 0.01 && on) p.alone.step(view === 'three' ? 0 : 1, dt, true);
				if (on && (!leaving || p.whole.x > 0.5)) moved = p.alone.step(view === 'three' ? 0 : 1, dt, reducedMotion) || moved;
				moved = p.whole.step(on ? (leaving && p.whole.x < 0.5 ? 0 : 1) : 0, dt, reducedMotion) || moved;
				if (!on) p.run = null;
				if (p.run) {
					p.run.t += dt;
					const s = countOff(p.run);
					p.done = s.done;
					p.written = s.written;
					moved = true;
					if (s.over) p.run = null;
				}
				p.terms = p.terms.map((x, j) => {
					const to = p.run && p.written <= j ? 0 : 1;
					if (x === to) return x;
					moved = true;
					return reducedMotion ? to : clamp(x + (to ? dt / 0.45 : -dt / 0.2));
				});
				for (const k of kinds)
					p.lit[k].forEach((x, i) => {
						const to = !p.run || i < p.done[k] ? 1 : 0;
						if (x === to) return;
						moved = true;
						p.lit[k][i] = reducedMotion ? to : clamp(x + (to ? dt / (k === 'V' ? 0.45 : 0.6) : -dt / 0.3));
					});
			}
			if (!reducedMotion && !hand.held) clock += dt;
			pose();
			return moved || leaving || hand.held ? true : reducedMotion ? false : undefined;
		});
		api = {
			wake: invalidate,
			count() {
				// one after the other
				let wait = 0;
				for (const p of pieces) {
					if (!wanted(p) || !p.solid) continue;
					p.run = schedule(kinds, p.solid.counts, reducedMotion);
					p.run.t = -wait;
					p.done = { V: 0, E: 0, F: 0 };
					p.written = 0;
					if (!reducedMotion) wait += 1.1;
				}
				invalidate();
			}
		};
		return {
			dispose() {
				api = null;
				for (const p of pieces) disposeTree(p.hold);
			}
		};
	}

	const says = (k: Name) => {
		const [v, e, f] = COUNTS[k];
		return t(`${nameOf(k)}: ${v} − ${e} + ${f} = ${v - e + f}`, `${nameOf(k)}: \u2066${v} − ${e} + ${f} = ${v - e + f}\u2069`);
	};
</script>

<div class="readout"><TeX tex={`\\textcolor{#f2d08f}{V} - \\textcolor{#5fd6cf}{E} + \\textcolor{#a493ff}{F}`} /></div>
<div bind:clientWidth={W}>
	<Scene3D
		{setup}
		height={narrow ? 390 : 350}
		camera={{ position: [0, 4, 14], fov: 24 }}
		controls={false}
		animate
		label={t('Solids of clear glass with glowing corners and edges. Corners minus edges plus faces: ', 'چندوجهی‌هایی از شیشهٔ شفاف که رأس‌ها و یال‌هایشان می‌درخشند. تعدادِ رأس‌ها منهای یال‌ها به‌اضافهٔ وجه‌ها: ') +
			(view === 'three' ? (['tetra', 'cube', 'octa'] as Name[]).map(says).join(t('; ', '؛ ')) : says(view))}
	/>
</div>
<Controls>
	<Button variant="gold" onclick={() => api?.count()}>{t('Count', 'بشمارید')}</Button>
	<Segmented
		bind:value={() => view, (v: 'three' | Name) => ((view = v), api?.wake())}
		options={(['three', ...NAMES] as const).map((k) => ({ value: k, label: nameOf(k) }))}
		label={t('Choose a solid', 'یک چندوجهی انتخاب کنید')}
	/>
</Controls>

<style>
	.readout {
		padding: 0.6rem 1rem 0;
		text-align: center;
		font-size: 1.3rem;
	}
</style>
