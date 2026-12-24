<script lang="ts">
	// Descartes's angle defect: cut a corner of a solid along one edge and lay its faces flat. The angles do
	// not fill the full turn, and the gap that is left is the defect. With `frame`, the two kinds of corner of
	// Lhuilier's picture frame: one leaves a gap, the other overlaps. The geometry is in corner.ts.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { num, t } from '$lib/i18n';
	import { solids, normalized, counts, edgesOf, type Polyhedron, type V3 } from './polyhedra';
	import { cornerOf, unfold, arc } from './corner';
	import { pictureFrame } from './tunnels';
	import { solidName } from './names';

	let { frame = false }: { frame?: boolean } = $props();

	/** the faces at the corner carry the same colours on the solid and laid flat */
	const colors = ['116,169,255', '164,147,255', '95,214,207', '132,217,162', '150,190,225'];
	const convex = ['tetrahedron', 'cube', 'octahedron', 'dodecahedron', 'icosahedron', 'soccer'];
	// svelte-ignore state_referenced_locally
	let which = $state(frame ? 'outer' : 'cube');
	let open = $state(1);
	let cw = $state(700);
	const narrow = $derived(cw < 560);

	const options = $derived(
		frame
			? [
					{ value: 'outer', label: t('Outer corner', 'گوشهٔ بیرونی') },
					{ value: 'inner', label: t('Corner at the tunnel', 'گوشهٔ دهانهٔ تونل') }
				]
			: convex.map((k) => ({ value: k, label: solidName(k) }))
	);

	// how the solid stands in its picture
	const stand: Record<string, [number, number]> = { tetrahedron: [-0.7, 0.45], octahedron: [0.42, 0.36], outer: [0.5, 0.72], inner: [0.5, 0.72] };
	const yaw = $derived(stand[which]?.[0] ?? 0.52);
	const pitch = $derived(stand[which]?.[1] ?? 0.42);
	const pose = (p: V3): V3 => {
		const x = p[0] * Math.cos(yaw) + p[2] * Math.sin(yaw);
		const z = -p[0] * Math.sin(yaw) + p[2] * Math.cos(yaw);
		return [x, p[1] * Math.cos(pitch) - z * Math.sin(pitch), p[1] * Math.sin(pitch) + z * Math.cos(pitch)];
	};
	const shape = $derived.by((): Polyhedron => {
		if (!frame) return normalized(solids[which].make(), 1);
		const f = pictureFrame(3, 1.2, 1);
		return normalized({ verts: f.pos, faces: f.faces }, 1);
	});
	/** the corner that is unfolded: the one that comes nearest to the reader (for the frame, of its kind) */
	const vertex = $derived.by(() => {
		let best = 0;
		let score = -Infinity;
		shape.verts.forEach((p, i) => {
			if (frame && (which === 'outer' ? i > 3 : i < 4 || i > 7)) return;
			const [x, y, z] = pose(p);
			// at the tunnel, the corner whose walls are in sight is the one at the back
			const s = frame && which === 'inner' ? y - 0.25 * x : z + 0.45 * y - 0.05 * x;
			if (s > score + 1e-9) {
				score = s;
				best = i;
			}
		});
		return best;
	});

	const solid = $derived.by(() => {
		const S = 118;
		const P = shape.verts.map((p) => {
			const [x, y, z] = pose(p);
			const w = 5.2 / (5.2 - z);
			return { x: 150 + S * w * x, y: 150 - S * w * y, z };
		});
		const faces = shape.faces
			.map((f, i) => {
				let area = 0;
				f.forEach((a, k) => {
					const b = f[(k + 1) % f.length];
					area += P[a].x * P[b].y - P[b].x * P[a].y;
				});
				return { i, d: f.map((v) => `${P[v].x.toFixed(1)},${P[v].y.toFixed(1)}`).join(' '), front: area < 0, z: f.reduce((s, v) => s + P[v].z, 0) / f.length, here: corner.ids.indexOf(i) };
			})
			.sort((a, b) => a.z - b.z);
		const front = new Set(faces.filter((f) => f.front).flatMap((f) => shape.faces[f.i].map((a, k) => key(a, shape.faces[f.i][(k + 1) % shape.faces[f.i].length]))));
		const edges = edgesOf(shape).map(([a, b]) => ({ a: P[a], b: P[b], seen: front.has(key(a, b)) }));
		return { faces, edges, at: P[vertex] };
	});
	const key = (a: number, b: number) => (a < b ? `${a},${b}` : `${b},${a}`);

	const corner = $derived(cornerOf(shape, vertex));
	const size = $derived(Math.max(...corner.outlines.flat().map((p) => Math.hypot(...p))));
	const edge = $derived(Math.hypot(...corner.outlines[0][1]) / size);

	const VW = 360;
	const VH = 330;
	const R = 140;
	const fan = $derived.by(() => {
		const u = unfold(corner, open);
		const tilt = 1.02 * (1 - open);
		const cy = 104 + 66 * open;
		const to = (p: V3) => {
			const y = p[1] * Math.cos(tilt) + p[2] * Math.sin(tilt);
			const z = -p[1] * Math.sin(tilt) + p[2] * Math.cos(tilt);
			const w = 5 / (5 - z);
			return { x: VW / 2 + R * w * p[0], y: cy - R * w * y, z };
		};
		const at = (d: V3, r: number) => to([d[0] * r, d[1] * r, d[2] * r]);
		const path = (ps: { x: number; y: number }[]) => ps.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
		const r = Math.min(0.24, edge * 0.42);
		const faces = u.faces
			.map((f, i) => {
				const ps = f.map((p) => to([p[0] / size, p[1] / size, p[2] / size]));
				const a = u.rays[i];
				const b = u.rays[i + 1];
				const steps = [...Array(17).keys()].map((k) => at(arc(a, b, k / 16), r));
				const e0 = at(a, 1);
				const e1 = at(b, 1);
				const o = ps[0];
				// the outside of the face is turned to the reader when its angle runs counter-clockwise
				const facing = -((e0.x - o.x) * (e1.y - o.y) - (e1.x - o.x) * (e0.y - o.y)) / (R * R * Math.sin(corner.angles[i]));
				return {
					i,
					d: path(ps),
					arc: path(steps),
					// where the last face lies over the first, the two labels keep out of the overlap
					label: at(arc(a, b, !over ? 0.5 : i === 0 ? 0.74 : i === corner.angles.length - 1 ? 0.26 : 0.5), r + 0.17 + (corner.angles[i] < 1.1 ? 0.05 : 0)),
					show: Math.max(0, Math.min(1, (facing - 0.22) * 4)),
					z: ps.reduce((s, p) => s + p.z, 0) / ps.length
				};
			})
			.sort((a, b) => (Math.abs(a.z - b.z) > 1e-6 ? a.z - b.z : a.i - b.i));
		const first = u.rays[0];
		const last = u.rays[u.rays.length - 1];
		const sweep = (q: number) => [...Array(13).keys()].map((k) => at(arc(last, u.gap, k / 12), q)).concat([...Array(13).keys()].map((k) => at(arc(u.gap, first, k / 12), q)));
		const g = edge * 0.72;
		return {
			faces,
			o: to([0, 0, 0]),
			cut: [at(first, edge), at(last, edge)],
			wedge: path([to([0, 0, 0]), ...sweep(g)]),
			rim: path(sweep(g)),
			// a wide gap has room for its label, a narrow one has it beyond the ends of the cut
			label: at(u.gap, Math.abs(corner.defect) > 2 ? g * 0.62 : Math.abs(corner.defect) > 0.8 ? g + 0.14 : edge * Math.cos(corner.defect / 2) + 0.12)
		};
	});

	const deg = (x: number) => Math.round((x * 180) / Math.PI);
	const angles = $derived(corner.angles.map(deg));
	const defect = $derived(deg(corner.defect));
	const over = $derived(defect < 0);
	const d = (x: number) => `${x}^\\circ`;
	const sumTeX = $derived.by(() => {
		const kinds = [...new Set(angles)].sort((a, b) => a - b).map((a) => ({ a, n: angles.filter((x) => x === a).length }));
		const parts = kinds.map(({ a, n }) => (n === 1 ? d(a) : `${n}\\times ${d(a)}`));
		return `${d(360)} - ${parts.length > 1 ? `(${parts.join(' + ')})` : parts[0]} = \\textcolor{${over ? '#f28db6' : '#f2d08f'}}{${d(defect)}}`;
	});
	const total = $derived(frame ? `8\\times ${d(90)} + 8\\times(${d(-90)}) = ${d(0)}` : `${counts(shape).V}\\times \\textcolor{#f2d08f}{${d(defect)}} = ${d(720)}`);
</script>

<div class="wrap" bind:clientWidth={cw}>
	<div class="solid">
		<Svg viewBox="20 20 260 260" maxHeight={narrow ? 170 : 250} label={t('The solid, with one corner marked', 'جسم، با یک گوشهٔ نشان‌شده')}>
			{#each solid.edges.filter((e) => !e.seen) as e, i (i)}
				<line x1={e.a.x} y1={e.a.y} x2={e.b.x} y2={e.b.y} class="hidden" />
			{/each}
			{#each solid.faces as f (f.i)}
				{#if f.front}<polygon points={f.d} class="face" style={f.here >= 0 ? `fill:rgb(${colors[f.here % 5]});fill-opacity:0.42` : ''} />{/if}
			{/each}
			{#each solid.edges.filter((e) => e.seen) as e, i (i)}
				<line x1={e.a.x} y1={e.a.y} x2={e.b.x} y2={e.b.y} class="edge" />
			{/each}
			<circle cx={solid.at.x} cy={solid.at.y} r="7" fill="url(#vertex-fill)" stroke="#060912" filter="url(#glow-strong)" />
		</Svg>
	</div>
	<div class="fan">
		<Svg
			viewBox="0 0 {VW} {VH}"
			maxHeight={330}
			label={over
				? t('The faces at that corner, laid flat: they overlap', 'وجه‌های همان گوشه که روی صفحه پهن شده‌اند و روی هم می‌افتند')
				: t('The faces at that corner, laid flat: a gap is left', 'وجه‌های همان گوشه که روی صفحه پهن شده‌اند و میانشان شکافی مانده است')}
		>
			{#if !over}
				<polygon points={fan.wedge} class="gap" opacity={Math.min(1, open * 1.6)} />
				<polyline points={fan.rim} class="rim" opacity={Math.min(1, open * 1.6)} />
			{/if}
			{#each fan.faces as f (f.i)}
				<polygon points={f.d} class="piece" style="fill:rgb({colors[f.i % 5]});stroke:rgb({colors[f.i % 5]})" />
				<g opacity={f.show}>
					<polyline points={f.arc} class="arc" />
					<SvgTeX x={f.label.x} y={f.label.y} tex={d(angles[f.i])} size={16} w={60} h={24} color="var(--ink-bright)" />
				</g>
			{/each}
			{#if over}
				<polygon points={fan.wedge} class="gap over" opacity={Math.min(1, open * 1.6)} />
				<polyline points={fan.rim} class="rim over" opacity={Math.min(1, open * 1.6)} />
			{/if}
			{#each fan.cut as c, i (i)}
				<line x1={fan.o.x} y1={fan.o.y} x2={c.x} y2={c.y} class="cut" />
			{/each}
			<circle cx={fan.o.x} cy={fan.o.y} r="6.5" fill="url(#vertex-fill)" stroke="#060912" filter="url(#glow)" />
			{#if open > 0.3}
				<g opacity={Math.min(1, (open - 0.3) * 2)}>
					<SvgTeX x={fan.label.x} y={fan.label.y} tex={d(defect)} size={20} w={80} h={28} color={over ? 'var(--rose)' : 'var(--gold-bright)'} />
				</g>
			{/if}
		</Svg>
	</div>
	<div class="readout ui" aria-live="polite">
		<div class="line">
			<span class="k">{over ? t('at this corner, too much', 'در این گوشه، زیادی') : t('missing at this corner', 'کسری در این گوشه')}</span>
			<TeX tex={sumTeX} />
		</div>
		<div class="line">
			<span class="k"
				>{frame
					? t('all sixteen corners together', 'هر شانزده گوشه روی هم')
					: t(`all ${num(counts(shape).V)} corners together`, `هر ${num(counts(shape).V)} گوشه روی هم`)}</span
			>
			<TeX tex={total} />
		</div>
	</div>
</div>
<div class="bar ui">
	<Segmented bind:value={which} {options} label={frame ? t('Which corner', 'کدام گوشه') : t('Choose a solid', 'یک جسم انتخاب کنید')} />
	<Timeline
		bind:value={open}
		duration={2.2}
		from={t('on the solid', 'روی جسم')}
		to={t('laid flat', 'پهن‌شده')}
		label={t('Unfold the corner', 'باز کردن گوشه')}
	/>
</div>

<style>
	.wrap {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.55fr);
		align-items: center;
		padding: 0.6rem 1rem 0;
	}
	.hidden {
		stroke: rgba(235, 229, 213, 0.22);
		stroke-width: 1.2;
		stroke-dasharray: 3 4;
	}
	.edge {
		stroke: rgba(235, 229, 213, 0.85);
		stroke-width: 1.9;
		stroke-linecap: round;
	}
	.face {
		fill: rgba(235, 229, 213, 0.07);
	}
	.piece {
		fill-opacity: 0.24;
		stroke-width: 1.8;
		stroke-linejoin: round;
	}
	.arc {
		fill: none;
		stroke: rgba(255, 250, 238, 0.75);
		stroke-width: 1.5;
	}
	.gap {
		fill: rgba(242, 208, 143, 0.2);
	}
	.rim {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 2;
		stroke-dasharray: 5 5;
	}
	.gap.over {
		fill: rgba(242, 141, 182, 0.34);
	}
	.rim.over {
		stroke: var(--rose);
	}
	.cut {
		stroke: var(--gold-bright);
		stroke-width: 3.2;
		stroke-linecap: round;
	}
	.readout {
		grid-column: 1 / -1;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem 2.4rem;
		padding: 0.2rem 0 0.9rem;
	}
	.line {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
		color: var(--ink-bright);
	}
	.line .k {
		font-size: 0.76rem;
		color: var(--ink-dim);
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1.2rem;
		padding: 0.75rem 1.2rem 0.9rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
	}
	@media (max-width: 760px) {
		.wrap {
			grid-template-columns: minmax(0, 1fr);
			padding: 0.4rem 0.6rem 0;
		}
	}
</style>
