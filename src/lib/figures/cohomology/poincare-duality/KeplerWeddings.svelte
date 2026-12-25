<script lang="ts">
	// Kepler's weddings: a Platonic solid and its partner, with a corner over the
	// middle of each face of the first. The slider lets the partner grow from
	// inside the solid to outside it; the three buttons give a cell and its
	// partner the same colour.
	import * as THREE from 'three';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { glowPoint, glowTube, iridescent, setGlowColor, shaderColor, type PaletteName } from '$lib/three/materials';
	import { num, t } from '$lib/i18n';
	import { fitCamera, polygonGeometry, setPointColor, seven } from '../../topology/simplicial-complexes/kit3d';
	import { solidName } from '../../topology/euler-characteristic/names';
	import type { V3 } from '../../topology/euler-characteristic/polyhedra';
	import { wedding, type Solid, type Wedding } from './weddings';

	type Couple = 'cube' | 'dodecahedron' | 'tetrahedron';
	type Match = 'V' | 'E' | 'F' | null;
	let couple = $state<Couple>('cube');
	let u = $state(0); // 0: the partner inside, ½: edges crossing, 1: the partner outside
	let match = $state<Match>(null);

	const partner: Record<Couple, string> = { cube: 'octahedron', dodecahedron: 'icosahedron', tetrahedron: 'tetrahedron' };
	const all: Record<Couple, Wedding> = { cube: wedding('cube'), dodecahedron: wedding('dodecahedron'), tetrahedron: wedding('tetrahedron') };
	const W = $derived(all[couple]);

	let api = $state.raw<{ show(c: Couple, u: number, m: Match): void } | null>(null);
	$effect(() => {
		const args = [couple, u, match] as const;
		api?.show(...args);
	});

	/** Colours for cells at the given places, alike only where they are far apart. */
	function spread(at: V3[]): PaletteName[] {
		const out: PaletteName[] = [];
		at.forEach((p, i) => {
			let best = seven[0];
			let top = -1;
			for (const [k, c] of seven.entries()) {
				let gap = 9 - k * 1e-3;
				at.slice(0, i).forEach((q, j) => out[j] === c && (gap = Math.min(gap, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]))));
				if (gap > top) ((top = gap), (best = c));
			}
			out.push(best);
		});
		return out;
	}

	function setup(ctx: SceneContext) {
		const holder = new THREE.Group();
		holder.rotation.set(0.38, 0.5, 0);
		ctx.scene.add(holder);
		const offFit = fitCamera(ctx, 1.72);
		const up = new THREE.Vector3(0, 1, 0);
		const vec = (p: V3) => new THREE.Vector3(...p);

		/** One solid whose tubes and beads keep their thickness while it grows. */
		function build(S: Solid, edge: PaletteName, bead: PaletteName, hue: number) {
			const group = new THREE.Group();
			const pts = S.verts.map(vec);
			const verts = pts.map(() => glowPoint([0, 0, 0], { color: bead, size: 0.05, halo: 6, xray: 0 }));
			const edges = S.edges.map(() => glowTube(new THREE.LineCurve3(new THREE.Vector3(), up.clone()), { color: edge, radius: 0.02, segments: 1, haloScale: 2.4, intensity: 0.9, xray: 0 }));
			S.edges.forEach(([a, b], i) => edges[i].quaternion.setFromUnitVectors(up, pts[b].clone().sub(pts[a]).normalize()));
			const mids = S.faces.map((f) => f.reduce((s, v) => s.add(pts[v]), new THREE.Vector3()).divideScalar(f.length));
			// each face is drawn about its own middle, so that three.js sorts the glass from back to front,
			// and after the tubes, so that it lies over what is behind it
			const faces = S.faces.map((f, i) => {
				const m = new THREE.Mesh(
					polygonGeometry(f.map((v) => pts[v].clone().sub(mids[i]))),
					iridescent({ opacity: 0.3, grid: [0, 0], film: 1.2, hue: (hue + i * 0.13) % 1, rim: 0.3, depthWrite: false })
				);
				m.renderOrder = 10;
				return m;
			});
			group.add(...edges, ...verts, ...faces);
			return {
				size(s: number) {
					verts.forEach((g, i) => g.position.copy(pts[i]).multiplyScalar(s));
					S.edges.forEach(([a, b], i) => {
						edges[i].position.copy(pts[a]).multiplyScalar(s);
						edges[i].scale.set(1, pts[a].distanceTo(pts[b]) * s, 1);
					});
					faces.forEach((m, i) => {
						m.position.copy(mids[i]).multiplyScalar(s);
						m.scale.setScalar(s);
					});
				},
				paint(what: Match, colours: PaletteName[]) {
					edges.forEach((g, i) => setGlowColor(g, what === 'E' ? colours[i] : edge, what === 'E' ? 1.05 : what ? 0.55 : 0.9));
					verts.forEach((g, i) => {
						setPointColor(g, what === 'V' ? colours[i] : bead, what && what !== 'V' ? 0.5 : 1.1);
						g.scale.setScalar(what === 'V' ? 1.55 : 1);
					});
					faces.forEach((m, i) => {
						const un = m.material.uniforms;
						un.uOpacity.value = what === 'F' ? 0.62 : what ? 0.1 : 0.3;
						un.uTintMix.value = what === 'F' ? 0.92 : 0;
						if (what === 'F') un.uTint.value.copy(shaderColor(colours[i]));
					});
				},
				group
			};
		}

		const made = new Map<Couple, { P: ReturnType<typeof build>; Q: ReturnType<typeof build>; colours: Record<'V' | 'E' | 'F', PaletteName[]> }>();
		function get(c: Couple) {
			let it = made.get(c);
			if (!it) {
				const { P, Q } = all[c];
				const mid = (S: Solid, cell: number[]) => [0, 1, 2].map((k) => cell.reduce((s, v) => s + S.verts[v][k], 0) / cell.length) as V3;
				it = {
					P: build(P, 'ivory', 'gold', 0.55),
					Q: build(Q, 'violet', 'violet', 0.05),
					colours: { V: spread(P.verts), E: spread(P.edges.map((e) => mid(P, e))), F: spread(P.faces.map((f) => mid(P, f))) }
				};
				holder.add(it.P.group, it.Q.group);
				made.set(c, it);
			}
			return it;
		}
		api = {
			show(c, x, m) {
				const now = get(c);
				for (const [k, it] of made) it.P.group.visible = it.Q.group.visible = k === c;
				const { Q, inner, outer } = all[c];
				const s = x < 0.5 ? inner ** (1 - 2 * x) : outer ** (2 * x - 1);
				// both together always fill the same room
				const zoom = 1.6 / (1 + (s * Math.hypot(...Q.verts[0])) ** 8) ** (1 / 8);
				now.P.size(zoom);
				now.Q.size(zoom * s);
				now.P.paint(m, m ? now.colours[m] : []);
				now.Q.paint(m === 'V' ? 'F' : m === 'F' ? 'V' : m, m ? now.colours[m] : []);
				ctx.invalidate();
			}
		};
		api.show(couple, u, match);
		return {
			dispose() {
				offFit();
				api = null;
			}
		};
	}

	const cells = $derived([
		{ k: 'V' as const, p: `${num(W.P.verts.length)} ${t('corners', 'گوشه')}`, q: `${num(W.Q.faces.length)} ${t('faces', 'وجه')}` },
		{ k: 'E' as const, p: `${num(W.P.edges.length)} ${t('edges', 'یال')}`, q: `${num(W.Q.edges.length)} ${t('edges', 'یال')}` },
		{ k: 'F' as const, p: `${num(W.P.faces.length)} ${t('faces', 'وجه')}`, q: `${num(W.Q.verts.length)} ${t('corners', 'گوشه')}` }
	]);
	const says = $derived(
		u < 0.02
			? t('The partner is inside: each of its corners sits in the middle of a face.', 'جفت داخلِ جسم است و هر گوشه‌اش وسطِ یک وجه نشسته است.')
			: u > 0.98
				? t('The roles are swapped: now each corner of the first solid sits in the middle of a face of its partner.', 'جاها عوض شد: حالا هر گوشهٔ جسمِ اول وسطِ یک وجه از جفتش نشسته است.')
				: Math.abs(u - 0.5) < 0.03
					? t('Every edge crosses its partner at a right angle, middle to middle.', 'هر یال از وسطِ جفتش رد می‌شود، با زاویهٔ قائمه.')
					: t('Every corner points at the middle of a face, and every edge lies across its partner.', 'هر گوشه روبه‌روی وسطِ یک وجه است و هر یال عمود بر جفتش.')
	);
</script>

<div class="kw">
	<div class="top ui">
		<Segmented
			bind:value={couple}
			label={t('Which couple', 'کدام زوج')}
			options={[
				{ value: 'cube', label: t('Cube and octahedron', 'مکعب و هشت‌وجهی') },
				{ value: 'dodecahedron', label: t('Dodecahedron and icosahedron', 'دوازده‌وجهی و بیست‌وجهی') },
				{ value: 'tetrahedron', label: t('Tetrahedron and itself', 'چهاروجهی و خودش') }
			]}
		/>
	</div>
	<Scene3D
		{setup}
		height={400}
		camera={{ position: [0, 0.5, 5.7], fov: 38 }}
		controls={{ autoRotate: true, autoRotateSpeed: 0.7 }}
		label={t(
			'Two glass solids with a common centre, one ivory and one violet. Each corner of either solid lies over the middle of a face of the other, and each edge crosses an edge of the other.',
			'دو جسمِ شیشه‌ای با یک مرکز، یکی عاجی و یکی بنفش. هر گوشهٔ این یکی روبه‌روی وسطِ یک وجهِ آن یکی است و هر یالِ این یکی از روی یک یالِ آن یکی رد می‌شود.'
		)}
	/>
	<p class="says ui" aria-live="polite">{says}</p>
	<div class="ctl ui">
		<Timeline bind:value={u} from={t('inside', 'داخل')} to={t('outside', 'بیرون')} duration={4} label={t('Growing the partner from inside the solid to outside it', 'بزرگ شدنِ جفت، از داخلِ جسم تا بیرونش')} />
	</div>
	<div class="match ui">
		<div class="who"><span class="p">{solidName(couple)}</span><span class="q">{solidName(partner[couple])}</span></div>
		{#each cells as c (c.k)}
			<button type="button" class="pair" class:on={match === c.k} aria-pressed={match === c.k} onclick={() => (match = match === c.k ? null : c.k)}>
				<span class="p">{c.p}</span><span class="q">{c.q}</span>
			</button>
		{/each}
	</div>
</div>

<style>
	.top {
		display: flex;
		justify-content: center;
		padding: 0.7rem 1rem 0;
	}
	.says {
		margin: 0;
		padding: 0 1.2rem;
		text-align: center;
		font-size: 0.86rem;
		line-height: 1.5;
		min-height: 1.5em;
		color: var(--ink-dim);
	}
	.ctl {
		display: flex;
		padding: 0.7rem 1.2rem 0.4rem;
	}
	.match {
		display: grid;
		grid-template-columns: max-content repeat(3, minmax(0, 7.5rem));
		justify-content: center;
		gap: 0.5rem;
		padding: 0.4rem 1rem 1rem;
		font-size: 0.86rem;
	}
	.who,
	.pair {
		display: grid;
		grid-template-rows: 1fr 1fr;
		align-items: center;
		gap: 0.15rem;
		padding: 0.35rem 0.6rem;
	}
	.pair {
		text-align: center;
		border: 1px solid var(--line);
		border-radius: 10px;
		background: rgba(255, 255, 255, 0.03);
		cursor: pointer;
		transition: all 0.2s var(--ease);
	}
	.pair:hover,
	.pair.on {
		border-color: var(--gold);
	}
	.pair.on {
		background: rgba(242, 208, 143, 0.1);
	}
	.p {
		color: var(--gold-bright);
	}
	.q {
		color: var(--violet);
	}
	@container figure (max-width: 30rem) {
		.says {
			min-height: 3em;
		}
		.match {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.who {
			grid-column: 1 / -1;
			grid-template-rows: auto;
			grid-template-columns: auto auto;
			justify-content: center;
			gap: 1.2rem;
		}
		.pair {
			padding-inline: 0.2rem;
		}
	}
</style>
