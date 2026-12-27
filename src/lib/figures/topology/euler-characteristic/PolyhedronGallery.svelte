<script lang="ts">
	// Figure: a gallery of polyhedra in clear glass, counted as in the first film: the corners light up one by one,
	// then the edges, then the faces, and the sum writes itself. Whatever the solid, V − E + F = 2.
	import * as THREE from 'three';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { disposeTree } from '$lib/three/materials';
	import { pixelsPerUnit } from '$lib/three/lines';
	import { clamp } from '$lib/three/motion';
	import { num, t } from '$lib/i18n';
	import { solids, counts, normalized, type Polyhedron } from './polyhedra';
	import { solidFaces, solidName } from './names';
	import { countOff, schedule, type Kind, type Run } from './counting';
	import { GlassSolid } from './glassSolid';
	import { CAMERA, FIT } from './view';
	import { fitCamera } from '../simplicial-complexes/kit3d';

	type Key = keyof typeof solids;
	const kinds: Kind[] = ['V', 'E', 'F'];
	let which = $state<Key>('cube');
	/** what is being counted, or has just been counted */
	let count = $state<'none' | 'all' | Kind>('none');
	/** how far the counting has come, and how much of the sum has been written */
	let done = $state.raw<Record<Kind, number>>({ V: 8, E: 12, F: 6 });
	let written = $state(4);

	const cache = new Map<Key, Polyhedron>();
	function get(k: Key): Polyhedron {
		if (!cache.has(k)) cache.set(k, normalized(solids[k].make(), 1.55));
		return cache.get(k)!;
	}
	const c = $derived(counts(get(which)));

	type Api = { show(k: Key): void; count(what: typeof count): void };
	let api: Api | null = null;

	function choose(k: Key) {
		which = k;
		count = 'none';
		done = counts(get(k));
		written = 4;
		api?.show(k);
	}
	function start(what: 'all' | Kind) {
		count = what !== 'all' && count === what ? 'none' : what;
		api?.count(count);
	}

	function setup(ctx: SceneContext) {
		const { scene, camera, canvas, invalidate, onFrame, beforeRender, reducedMotion } = ctx;
		const narrow = canvas.clientWidth < canvas.clientHeight * 1.05;
		const offFit = fitCamera(ctx, narrow ? FIT + 0.06 : FIT);
		const holder = new THREE.Group();
		holder.rotation.y = 0.4;
		if (narrow) holder.position.y = 0.2; // clear of the buttons in the corner
		scene.add(holder);

		let built: Key = which;
		let solid: GlassSolid;
		let lit: Record<Kind, Float32Array>;
		let run: Run | null = null;
		/** what shines when nothing is being counted */
		let on: Record<Kind, boolean>;
		const rest = () => (on = { V: count === 'none' || count === 'V', E: count === 'none' || count === 'E', F: count === 'none' || count === 'F' });
		if (count === 'all') count = 'none';
		rest();
		let whole = 1;
		function build(k: Key) {
			if (solid) {
				holder.remove(solid.group);
				disposeTree(solid.group);
			}
			const P = get(k);
			solid = new GlassSolid(P.verts, P.faces, { bead: k === 'soccer' ? 0.042 : 0.062 });
			holder.add(solid.group);
			const n = solid.counts;
			lit = { V: new Float32Array(n.V).fill(on.V ? 1 : 0), E: new Float32Array(n.E).fill(on.E ? 1 : 0), F: new Float32Array(n.F).fill(on.F ? 1 : 0) };
			built = k;
		}
		build(which);

		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			let moved = false;
			// one solid leaves before the next one comes
			if (built !== which || whole < 1) {
				moved = true;
				whole = reducedMotion ? 0 : clamp(whole + (built !== which ? -dt / 0.28 : dt / 0.4));
				if (built !== which && whole === 0) build(which);
				if (reducedMotion) whole = 1;
			}
			if (run) {
				run.t += dt;
				const s = countOff(run);
				if (kinds.some((k) => s.done[k] !== done[k])) done = s.done;
				if (written !== s.written) written = s.written;
				if (s.over) {
					run = null;
					if (count === 'all') count = 'none';
					rest();
				}
			}
			for (const k of kinds)
				lit[k].forEach((x, i) => {
					const to = run ? (run.starts[k] !== undefined && i < done[k] ? 1 : 0) : on[k] ? 1 : 0;
					if (x === to) return;
					moved = true;
					lit[k][i] = reducedMotion ? to : clamp(x + (to ? dt / (k === 'V' ? 0.45 : 0.6) : -dt / 0.35));
				});
			return moved || !!run;
		});
		const offDraw = beforeRender(() => solid.draw(lit, camera.position, pixelsPerUnit(camera, canvas.clientHeight, camera.position.length()), whole));

		api = {
			show() {
				run = null;
				rest();
				invalidate();
			},
			count(what) {
				run = what === 'none' ? null : schedule(what === 'all' ? kinds : [what], solid.counts, reducedMotion);
				if (!run) {
					done = solid.counts;
					written = 4;
				}
				rest();
				invalidate();
			}
		};
		return {
			dispose() {
				offFit();
				offDraw();
				api = null;
			}
		};
	}

	const options = $derived((Object.keys(solids) as Key[]).map((k) => ({ value: k, label: solidName(k) })));
	const names = { V: t('vertices', 'رأس'), E: t('edges', 'یال'), F: t('faces', 'وجه') };
</script>

<div class="wrap">
	<div class="stage">
		<Scene3D
			{setup}
			height={400}
			camera={CAMERA}
			controls={{ autoRotate: true, autoRotateSpeed: 0.7 }}
			label={t(
				'A polyhedron of clear glass with glowing edges and vertices, and its numbers of vertices, edges and faces',
				'یک چندوجهی از شیشهٔ شفاف که یال‌ها و رأس‌هایش می‌درخشند؛ تعداد رأس‌ها و یال‌ها و وجه‌هایش هم کنارش هست'
			)}
		/>
	</div>
	<div class="side ui">
		<div class="name">{solidName(which)}</div>
		<div class="counts">
			{#each kinds as k (k)}
				<button class="cnt {k}" class:on={count === k} aria-pressed={count === k} onclick={() => start(k)}>
					<span class="n">{num(done[k])}</span><span class="k">{names[k]}</span>
				</button>
			{/each}
		</div>
		<div class="formula" data-written={written} aria-live="polite">
			<TeX
				tex={`\\textcolor{#f2d08f}{V} - \\textcolor{#5fd6cf}{E} + \\textcolor{#a493ff}{F} \\htmlClass{term1}{{} = ${c.V}} \\htmlClass{term2}{{} - ${c.E}} \\htmlClass{term3}{{} + ${c.F}} \\htmlClass{term4}{{} = ${c.chi}}`}
				display
			/>
		</div>
		<div class="play"><Button variant="gold" onclick={() => start('all')}>{t('Count them all', 'همه را بشمارید')}</Button></div>
		<p class="made">{solidFaces(which)}</p>
		<p class="tip">{t('Or tap a number to count only those.', 'یا روی یکی از عددها بزنید تا فقط همان‌ها شمرده شوند.')}</p>
	</div>
</div>
<div class="bar ui">
	<Segmented value={which} {options} label={t('Choose a polyhedron', 'یک چندوجهی انتخاب کنید')} onchange={choose} />
</div>

<style>
	.wrap {
		display: grid;
		grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
		align-items: center;
	}
	.side {
		padding-block: 1rem 0.8rem;
		padding-inline: 0.4rem 1.3rem;
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}
	.name {
		font-family: var(--font-elegant);
		font-size: 1.4rem;
		color: var(--ink-bright);
	}
	.counts {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0.45rem;
	}
	.cnt {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 0.5rem 0.2rem;
		border-radius: 10px;
		background: rgba(255, 255, 255, 0.03);
		border: 1px solid var(--line-faint);
		cursor: pointer;
		transition: all 0.2s var(--ease);
		min-height: 3.6rem;
	}
	.cnt:hover {
		border-color: var(--line);
	}
	.cnt .n {
		font-size: 1.6rem;
		font-weight: 650;
		font-variant-numeric: tabular-nums;
		line-height: 1.1;
	}
	.cnt .k {
		font-size: 0.66rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}
	.cnt.V .n {
		color: #f2d08f;
	}
	.cnt.E .n {
		color: #5fd6cf;
	}
	.cnt.F .n {
		color: #a493ff;
	}
	.cnt.on {
		background: rgba(242, 208, 143, 0.08);
		border-color: var(--gold);
		box-shadow: 0 0 14px -4px rgba(242, 205, 135, 0.5);
	}
	.formula {
		font-size: 1.05rem;
		color: var(--ink-bright);
	}
	.formula :global(.math-block) {
		margin: 0.2rem 0;
	}
	/* the sum is set whole, and its terms come to light as they are counted */
	.formula :global(:is(.term1, .term2, .term3, .term4)) {
		transition: opacity 0.45s var(--ease);
	}
	.formula[data-written='0'] :global(:is(.term1, .term2, .term3, .term4)),
	.formula[data-written='1'] :global(:is(.term2, .term3, .term4)),
	.formula[data-written='2'] :global(:is(.term3, .term4)),
	.formula[data-written='3'] :global(.term4) {
		opacity: 0;
	}
	.play {
		display: flex;
		justify-content: center;
	}
	.made {
		font-size: 0.78rem;
		color: var(--ink-dim);
		margin: 0 !important;
		line-height: 1.5;
	}
	.tip {
		font-size: 0.72rem;
		color: var(--ink-faint);
		margin: 0 !important;
	}
	.bar {
		padding: 0.75rem 1.2rem 0.9rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
	}
	@media (max-width: 760px) {
		.wrap {
			grid-template-columns: minmax(0, 1fr);
		}
		.side {
			padding: 0.2rem 1rem 0.8rem;
		}
	}
</style>
