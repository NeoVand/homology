<script lang="ts">
	// Boy's surface, an immersion of ℝP² in space, carrying the six-vertex
	// triangulation of the hexagon picture. The gold loop is c = 4→5→6→4: half
	// of the hexagon's rim, which closes up because opposite rim points are the
	// same point. A walker goes once round the rim of the hexagon, just inside
	// it; on the surface the same walk runs along c twice, once on each side.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { fitCamera } from '../invariance/three-fit';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { ParamSheet, layeredSheetMesh } from '../../topology/gluing/sheet';
	import { glowPoint } from '$lib/three/materials';
	import { tex } from '$lib/katex/render';
	import { isolateMath, t } from '$lib/i18n';
	import { projectivePlane } from '../homology-groups/complexes';
	import { buildFlat3D, mapPoint, mappedLoop, boyMap, tubeAlong, type SurfaceMap } from '../homology-groups/surface3d';
	import type { Pt } from '../homology-groups/flat';
	import type { Mesh } from 'three';
	import VertexDiscs from './VertexDiscs.svelte';

	const ex = projectivePlane();
	let showMesh = $state(false);
	/** how far round the rim the walker has come (0 to 1) */
	let walk = $state(0);
	let api: { mesh(on: boolean): void; walk(s: number): void } | null = null;

	// the six rim points in the order of the walk: 4, 5, 6, 4, 5, 6
	const ang = (q: Pt) => {
		const a = Math.atan2(q[1], q[0]) - (2 * Math.PI) / 3;
		return ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
	};
	const rim = ex.L.verts
		.filter((v) => Math.hypot(v.q[0], v.q[1]) > 2)
		.sort((a, b) => ang(a.q) - ang(b.q))
		.map((v) => v.q);
	/** the walker's path: the rim, drawn a little inside */
	const INSET = 0.92;
	function pathPoint(s: number): Pt {
		const x = (((s % 1) + 1) % 1) * 6;
		const k = Math.floor(x) % 6;
		const f = x - Math.floor(x);
		const [a, b] = [rim[k], rim[(k + 1) % 6]];
		return [INSET * (a[0] + (b[0] - a[0]) * f), INSET * (a[1] + (b[1] - a[1]) * f)];
	}

	function setup(ctx: SceneContext) {
		const { THREE, scene, camera, label, invalidate } = ctx;
		const unfit = fitCamera(ctx, 1.5, 0.9);
		// the hexagon's own radii have a kink at each corner direction, which would bend the edges of the
		// triangles; towards the centre the map is therefore a plain scaling
		const straight = boyMap(2.2, 1.15);
		const map: SurfaceMap = {
			fn: straight.fn,
			uv: (q) => {
				const [u, v] = straight.uv(q);
				const v0 = Math.hypot(q[0], q[1]) / 2.05;
				return [u, v0 + (v - v0) * v ** 4];
			}
		};
		const sheet = new ParamSheet(200, 150);
		const p = new THREE.Vector3();
		sheet.update((u, v, o) => {
			map.fn(u, v, p);
			o.x = p.x;
			o.y = p.y;
			o.z = p.z;
		});
		const glass = layeredSheetMesh(sheet.geometry, { opacity: 0.4, grid: [0, 0] });
		ctx.beforeRender(() => glass.arrange(camera));
		scene.add(glass.group);

		const cx = buildFlat3D(ex.L, map, { edgeRadius: 0.007, lift: 0.01, vertexSize: 0.022 });
		scene.add(cx.group);
		// c, seen through the glass wherever it runs behind it
		scene.add(mappedLoop(map, rim.slice(0, 4), { color: 'gold', closed: false, radius: 0.028, lift: 0, xray: 0.85 }));

		// the walker and its trail; the trail is one long tube of which only the walked part is drawn
		const N = 480;
		const pts = Array.from({ length: N + 1 }, (_, i) => mapPoint(map, pathPoint(i / N)));
		const trail = tubeAlong(pts, { color: 'teal', radius: 0.02, halo: false, xray: 0.75 });
		scene.add(trail);
		const tubes = trail.children as Mesh[];
		const walker = glowPoint([0, 0, 0], { color: 'ivory', size: 0.05, halo: 7 });
		scene.add(walker);

		[4, 5, 6].forEach((v, k) => {
			mapPoint(map, rim[k], 0, p);
			label([p.x * 1.1, p.y * 1.1, p.z * 1.1], tex(String(v)), { className: 'gold small' });
		});
		mapPoint(map, [(rim[1][0] + rim[2][0]) / 2, (rim[1][1] + rim[2][1]) / 2], 0, p);
		label([p.x * 1.18, p.y * 1.18, p.z * 1.18], tex('c'), { className: 'gold' });

		api = {
			mesh(on) {
				cx.group.visible = on;
				invalidate();
			},
			walk(s) {
				for (const m of tubes) {
					const count = m.geometry.index!.count;
					// whole rings of the tube, so its end is cut square
					const rings = 2 * N;
					m.geometry.setDrawRange(0, Math.round(s * rings) * (count / rings));
				}
				mapPoint(map, pathPoint(s), 0, p);
				walker.position.copy(p);
				invalidate();
			}
		};
		api.mesh(showMesh);
		api.walk(walk);
		return {
			dispose: () => {
				unfit();
				api = null;
			}
		};
	}
	$effect(() => {
		const on = showMesh;
		api?.mesh(on);
	});
	$effect(() => {
		const s = walk;
		api?.walk(s);
	});

	// the flat picture beside the surface
	const S = ex.L.scale;
	const at = ([x, y]: Pt) => `${(x * S).toFixed(2)} ${(-y * S).toFixed(2)}`;
	const trailPath = $derived.by(() => {
		const corners = [0, 1, 2, 3, 4, 5].filter((k) => k / 6 < walk);
		return `M ${corners.map((k) => at(pathPoint(k / 6))).join(' L ') || at(pathPoint(0))} L ${at(walk >= 1 ? pathPoint(0) : pathPoint(walk))}`;
	});
	const here = $derived(pathPoint(walk));
	const say = $derived(
		walk >= 0.999
			? t('Once round the rim is twice round c.', isolateMath('یک دورِ کامل روی لبه یعنی دو دورِ کامل روی c.'))
			: walk <= 0.001
				? t('Walk once round the rim of the hexagon and watch the surface.', 'یک بار دورِ لبهٔ شش‌ضلعی بگردید و حواستان به سطح باشد.')
				: walk < 0.5
					? t('Along c for the first time …', isolateMath('بارِ اول روی c …'))
					: t('… and along c again, on its other side.', isolateMath('… و دوباره روی c، این بار از آن طرفش.'))
	);
</script>

<div class="boy">
	<div class="stage">
		<div class="flat">
			<svg class="hex" viewBox={ex.L.viewBox} role="img" aria-label={t('The hexagon, with a walker going round its rim', 'شش‌ضلعی، با نقطه‌ای که دورِ لبه‌اش راه می‌رود')}>
				{#each ex.L.tris as d, j (j)}
					<polygon points={[d.a, d.b, d.c].map((i) => ex.L.verts[i].p.join(',')).join(' ')} class="tri" />
				{/each}
				<polygon points={rim.map((q) => at(q).replace(' ', ',')).join(' ')} class="rim" />
				<path d={trailPath} class="trail" />
				<VertexDiscs L={ex.L} r={12} />
				<circle cx={here[0] * S} cy={-here[1] * S} r="8" class="walker" />
			</svg>
		</div>
		<Scene3D
			{setup}
			height={430}
			animate
			controls={{ autoRotate: true, autoRotateSpeed: 0.5 }}
			camera={{ position: [0, 0.6, 4.4], target: [0, -0.45, 0] }}
			label={t(
				'Boy’s surface, a model of the real projective plane in space, drawn as glass, with the loop c glowing in gold and a teal trail that runs along it twice.',
				`سطح بوی، مدلی از صفحهٔ تصویریِ حقیقی در فضا، از شیشه؛ حلقهٔ ${isolateMath('c')} طلایی می‌درخشد و یک ردِ فیروزه‌ای دو بار از کنارش می‌گذرد.`
			)}
		/>
	</div>
	<p class="say" aria-live="polite">{say}</p>
	<div class="ctl ui">
		<Timeline bind:value={walk} duration={11} label={t('Walk round the rim', 'گشتن دورِ لبه')} readout={(v) => t(`c × ${(2 * v).toFixed(1)}`, isolateMath(`c × ${(2 * v).toFixed(1)}`))} />
		<Toggle bind:checked={showMesh} label={t('show the ten triangles', 'نمایشِ ده مثلث')} />
	</div>
</div>

<style>
	.stage {
		display: grid;
		grid-template-columns: minmax(0, 0.4fr) minmax(0, 1fr);
		align-items: center;
	}
	.flat {
		padding-inline-start: 1rem;
	}
	.hex {
		display: block;
		width: 100%;
		height: auto;
	}
	.tri {
		fill: rgba(116, 169, 255, 0.08);
		stroke: rgba(200, 192, 170, 0.35);
		stroke-width: 1.4;
	}
	.rim {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 4;
		stroke-linejoin: round;
	}
	.trail {
		fill: none;
		stroke: var(--teal);
		stroke-width: 4;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.walker {
		fill: #fffaf0;
		stroke: rgba(6, 9, 18, 0.9);
		stroke-width: 1.5;
	}
	.say {
		margin: 0;
		min-height: 2.6em;
		padding: 0.5rem 1.2rem 0.4rem;
		text-align: center;
		font-size: 0.98rem;
	}
	.ctl {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1.6rem;
		padding: 0.7rem 1.1rem 0.9rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
	}
	@container figure (max-width: 560px) {
		.stage {
			grid-template-columns: minmax(0, 1fr);
		}
		.flat {
			order: 2;
			width: 11rem;
			margin: 0 auto;
			padding: 0;
		}
	}
</style>
