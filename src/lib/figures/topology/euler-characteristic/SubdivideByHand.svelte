<script lang="ts">
	// Subdivide a cube by hand (split an edge, cut a face along a diagonal, put a vertex in a face) and watch
	// V, E and F change while V − E + F stays 2.
	import { onMount } from 'svelte';
	import * as THREE from 'three';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { disposeTree } from '$lib/three/materials';
	import Tally from './Tally.svelte';
	import { pixelsPerUnit } from '$lib/three/lines';
	import { clamp } from '$lib/three/motion';
	import { solids, normalized } from './polyhedra';
	import { splitEdge, starFace, addDiagonal, meshCounts, meshEdges, newParts, type PolyMesh, type Move } from './mesh';
	import type { Kind } from './counting';
	import { GlassSolid } from './glassSolid';
	import { CAMERA, FIT, TURN } from './view';
	import { onCanvasClick, fitCamera } from '../simplicial-complexes/kit3d';
	import { rng } from './graph';
	import { isolateMath, num, t } from '$lib/i18n';

	const start = (): PolyMesh => {
		const P = normalized(solids.cube.make(), 1.6);
		return { pos: P.verts, faces: P.faces };
	};
	let mesh = $state.raw<PolyMesh>(start());
	let history = $state.raw<PolyMesh[]>([]);
	let tool = $state<Move>('split-edge');
	let last = $state<{ dV: number; dE: number; dF: number; what: Move } | null>(null);
	let stuck = $state(false);
	let busy = $state(false);
	let reduced = false;
	let seed = 11;
	onMount(() => (reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches));

	const c = $derived(meshCounts(mesh));

	function apply(next: PolyMesh | null, what: Move) {
		if (!next) {
			stuck = true;
			return;
		}
		const a = meshCounts(mesh);
		const b = meshCounts(next);
		history = [...history.slice(-40), mesh];
		mesh = next;
		last = { dV: b.V - a.V, dE: b.E - a.E, dF: b.F - a.F, what };
		stuck = false;
	}
	function doMove(kind: Move, index: number) {
		if (kind === 'split-edge') {
			const e = meshEdges(mesh)[index];
			if (e) apply(splitEdge(mesh, e[0], e[1]), kind);
		} else if (kind === 'diagonal') apply(addDiagonal(mesh, index), kind);
		else apply(starFace(mesh, index), kind);
	}
	function undo() {
		if (!history.length) return;
		mesh = history[history.length - 1];
		history = history.slice(0, -1);
		last = null;
	}
	async function randomMoves() {
		if (busy) return;
		busy = true;
		const r = rng(seed++);
		for (let k = 0; k < 10; k++) {
			const x = r();
			if (x < 0.4) doMove('split-edge', Math.floor(r() * meshEdges(mesh).length));
			else if (x < 0.75) {
				// pick a face that has a diagonal
				const cands = mesh.faces.map((f, i) => (f.length >= 4 ? i : -1)).filter((i) => i >= 0);
				if (cands.length) doMove('diagonal', cands[Math.floor(r() * cands.length)]);
				else doMove('star', Math.floor(r() * mesh.faces.length));
			} else doMove('star', Math.floor(r() * mesh.faces.length));
			if (!reduced) await new Promise((res) => setTimeout(res, 260));
		}
		busy = false;
	}

	type Api = { show(m: PolyMesh, tool: Move): void };
	let api = $state.raw<Api | null>(null);
	$effect(() => {
		const m = mesh;
		const tl = tool;
		api?.show(m, tl);
	});

	function setup(ctx: SceneContext) {
		const { scene, camera, invalidate, onFrame, beforeRender, pick, canvas, reducedMotion } = ctx;
		const offFit = fitCamera(ctx, FIT);
		const holder = new THREE.Group();
		holder.rotation.y = TURN;
		scene.add(holder);
		let solid: GlassSolid;
		let built = mesh;
		let lit: Record<Kind, Float32Array>;
		/** the mesh to go back to, once what it lacks has gone */
		let back: { to: PolyMesh; corners: Set<number>; edges: Set<string> } | null = null;
		let curTool: Move = tool;
		let hot: { kind: 'E' | 'F'; i: number } | null = null;

		/** Build the solid anew. What is not in `old` grows into its place; the rest stands there already. */
		function build(m: PolyMesh, old: PolyMesh | null) {
			const was = new Map<string, number>();
			if (solid) {
				solid.s.order.V.forEach((i, k) => was.set(`${i}`, lit.V[k]));
				solid.s.order.E.forEach((i, k) => was.set([...solid.s.edges[i]].sort((a, b) => a - b).join(), lit.E[k]));
				holder.remove(solid.group);
				disposeTree(solid.group);
			}
			solid = new GlassSolid(m.pos, m.faces, { bead: 0.05, bare: true, pick: true });
			holder.add(solid.group);
			const { order, edges } = solid.s;
			const fresh = old ? newParts(old, m) : { corners: [], edges: [] };
			const grows = new Set(fresh.edges.map((e) => e.join()));
			lit = {
				V: Float32Array.from(order.V, (i) => was.get(`${i}`) ?? (fresh.corners.includes(i) ? 0 : 1)),
				E: Float32Array.from(order.E, (i) => {
					const key = [...edges[i]].sort((a, b) => a - b).join();
					// a new edge starts from the new corner, if it has one
					if (old && edges[i][1] >= old.pos.length) edges[i].reverse();
					return was.get(key) ?? (grows.has(key) ? 0 : 1);
				}),
				F: new Float32Array(order.F.length).fill(1)
			};
			if (reducedMotion) lit.V.fill(1), lit.E.fill(1);
			built = m;
			hot = null;
		}
		build(mesh, null);

		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			let moved = false;
			const step = (list: Float32Array, k: number, to: number, seconds: number) => {
				if (list[k] === to) return;
				moved = true;
				list[k] = reducedMotion ? to : clamp(list[k] + (to ? dt : -dt) / seconds);
			};
			solid.s.order.V.forEach((i, k) => step(lit.V, k, back?.corners.has(i) ? 0 : 1, 0.35));
			solid.s.order.E.forEach((i, k) => step(lit.E, k, back?.edges.has([...solid.s.edges[i]].sort((a, b) => a - b).join()) ? 0 : 1, 0.4));
			if (back && !moved) {
				build(back.to, null);
				back = null;
				paintHot();
				moved = true;
			}
			return moved;
		});
		const offDraw = beforeRender(() => solid.draw(lit, camera.position, pixelsPerUnit(camera, canvas.clientHeight, camera.position.length())));

		function paintHot() {
			solid.show(hot && { ...hot, color: hot.kind === 'E' ? 'gold' : curTool === 'star' ? 'teal' : 'violet' });
			invalidate();
		}
		function target(e: PointerEvent | MouseEvent): typeof hot {
			if (back) return null;
			const kind = curTool === 'split-edge' ? 'E' : 'F';
			const hit = pick(e, kind === 'E' ? solid.edgePicks : solid.facePicks)[0];
			return hit ? { kind, i: hit.object.userData.index } : null;
		}
		const offClick = onCanvasClick(canvas, (e) => {
			const hit = target(e);
			if (!hit) return;
			if (hit.kind === 'E') apply(splitEdge(mesh, ...solid.s.edges[hit.i]), 'split-edge');
			else doMove(curTool, hit.i);
		});
		const onMove = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse') return;
			const under = target(e);
			if (under?.kind === hot?.kind && under?.i === hot?.i) return;
			hot = under;
			paintHot();
			canvas.style.cursor = under ? 'pointer' : '';
		};
		canvas.addEventListener('pointermove', onMove);

		api = {
			show(m, tl) {
				curTool = tl;
				if (back && m !== back.to) build(back.to, null), (back = null);
				if (m !== built && !back) {
					if (m.pos.length + m.faces.length < built.pos.length + built.faces.length) {
						// a step back: what goes away shrinks first
						const gone = newParts(m, built);
						back = { to: m, corners: new Set(gone.corners), edges: new Set(gone.edges.map((e) => e.join())) };
						hot = null;
					} else build(m, built);
				}
				paintHot();
			}
		};
		return {
			dispose() {
				offFit();
				offClick();
				offDraw();
				canvas.removeEventListener('pointermove', onMove);
				api = null;
			}
		};
	}

	const tools = $derived([
		{ value: 'split-edge' as Move, label: t('Split an edge', 'یال را نصف کنید') },
		{ value: 'diagonal' as Move, label: t('Cut a face', 'وجه را ببُرید') },
		{ value: 'star' as Move, label: t('Vertex in a face', 'رأس داخلِ وجه') }
	]);
	const did = $derived(
		last === null
			? ''
			: last.what === 'split-edge'
				? t('You split an edge:', 'یک یال را نصف کردید:')
				: last.what === 'diagonal'
					? t('You cut a face along a diagonal:', 'یک وجه را از روی قطرش بریدید:')
					: t('You added a vertex inside a face:', 'داخلِ یک وجه یک رأس گذاشتید:')
	);
	const net = $derived(last ? last.dV - last.dE + last.dF : 0);
	const sign = (x: number) => (x > 0 ? `+${x}` : `${x}`);
</script>

<div class="wrap">
	<div class="stage">
		<Scene3D
			{setup}
			height={400}
			camera={CAMERA}
			controls={{ autoRotate: false }}
			label={t(
				'A cube that you can subdivide by tapping its edges and faces, with its numbers of vertices, edges and faces',
				'مکعبی که روی یال‌ها و وجه‌هایش می‌زنید تا ریزتر شود؛ تعداد رأس‌ها و یال‌ها و وجه‌هایش هم کنارش هست'
			)}
		/>
	</div>
	<div class="side ui" aria-live="polite">
		<Tally {c} />
		<div class="chi">
			<TeX tex={`\\textcolor{#f2d08f}{V} - \\textcolor{#5fd6cf}{E} + \\textcolor{#a493ff}{F} = ${c.V} - ${c.E} + ${c.F} = ${c.chi}`} />
		</div>
		{#if last}
			<div class="delta">
				{did}
				<TeX tex={`\\Delta V = ${sign(last.dV)}`} />{t(',', '،')}
				<TeX tex={`\\Delta E = ${sign(last.dE)}`} />{t(',', '،')}
				<TeX tex={`\\Delta F = ${sign(last.dF)}`} />{t(',', '،')}
				<span class="ok">{net === 0 ? t('so V − E + F stays the same.', isolateMath('پس V − E + F همان است که بود.')) : t(`so V − E + F changes by ${net}.`, isolateMath(`پس تغییرِ V − E + F می‌شود ${net}.`))}</span>
			</div>
		{:else}
			<div class="delta dim">{t('Choose a move, then tap an edge or a face of the cube. Drag to turn it.', 'یک کار انتخاب کنید و روی یک یال یا وجهِ مکعب بزنید. با کشیدن می‌چرخد.')}</div>
		{/if}
		{#if stuck}<div class="note">{t('That face is already a triangle: it has no diagonal. Try another face, or another move.', 'این وجه خودش مثلث است و قطر ندارد. سراغ یک وجهِ دیگر یا یک کارِ دیگر بروید.')}</div>{/if}
	</div>
</div>
<div class="bar ui">
	<Segmented bind:value={tool} options={tools} label={t('Subdivision move', 'چطور ریزترش کنیم')} />
	<div class="btns">
		<Button variant="ghost" onclick={randomMoves} disabled={busy}>{t('Ten random moves', 'ده حرکتِ شانسی')}</Button>
		<Button variant="subtle" onclick={undo} disabled={!history.length}>{t('Undo', 'یک قدم به عقب')}</Button>
		<Button
			variant="subtle"
			onclick={() => {
				mesh = start();
				history = [];
				last = null;
				stuck = false;
			}}>{t('Reset', 'از نو')}</Button
		>
	</div>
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
		gap: 0.7rem;
	}
	.chi {
		display: flex;
		align-items: baseline;
		justify-content: center;
		gap: 1rem;
		padding: 0.7rem 0.4rem;
		white-space: nowrap;
		font-size: 1.05rem;
		color: var(--ink-bright);
		border-radius: 12px;
		background: radial-gradient(120% 120% at 50% 0%, rgba(242, 208, 143, 0.14), transparent 70%);
		border: 1px solid rgba(242, 208, 143, 0.35);
	}
	.delta {
		font-size: 0.8rem;
		color: var(--ink-dim);
		line-height: 1.6;
	}
	.delta.dim {
		color: var(--ink-faint);
	}
	.ok {
		color: var(--green);
	}
	.note {
		font-size: 0.78rem;
		color: var(--amber);
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.6rem 1rem;
		padding: 0.75rem 1.2rem 0.9rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
	}
	.btns {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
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
