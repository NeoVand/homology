<script lang="ts">
	// Crush the boundary circle of a disk to a single point: the disk curls up into
	// a sphere. The whole disk, a relative 2-cycle of (D², S¹), becomes the
	// fundamental 2-cycle of S² = D²/S¹.
	import { onMount } from 'svelte';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { depthOf, Laid } from '$lib/three/lay';
	import { iridescent, glowPoint } from '$lib/three/materials';
	import { tex } from '$lib/katex/render';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { t } from '$lib/i18n';
	import { fitCamera, isNarrow } from '../invariance/three-fit';
	import type * as THREE_NS from 'three';

	let crush = $state(0.55);
	let narrow = $state(false);
	onMount(() => {
		narrow = isNarrow();
	});
	let api: { setCrush(v: number): void } | null = null;

	const L = 1.9; // radius of the flat disk = arc length from centre to rim
	const NR = 40;
	const NT = 160;

	/**
	 * Where the point at radius r ∈ [0,1], angle θ of the disk goes when the crush
	 * parameter is s: the disk is wrapped onto a spherical cap of angular radius πs
	 * (keeping distances from the centre), centred vertically and gently enlarged.
	 * At s = 1 the cap is the whole sphere and the rim has become the south pole.
	 */
	function morph(r: number, th: number, s: number, out: THREE_NS.Vector3) {
		const a = Math.max(1e-4, Math.PI * s);
		const rho = L / a;
		const phi = r * a;
		const scale = 1 + 1.35 * s * s;
		const y = rho * Math.cos(phi) - (rho * (1 + Math.cos(a))) / 2;
		return out.set(rho * Math.sin(phi) * Math.cos(th) * scale, y * scale, rho * Math.sin(phi) * Math.sin(th) * scale);
	}

	function setup(ctx: SceneContext) {
		const { scene, THREE, invalidate, label } = ctx;
		const unfit = fitCamera(ctx, 1.5);

		const pos = new Float32Array((NR + 1) * (NT + 1) * 3);
		const uv = new Float32Array((NR + 1) * (NT + 1) * 2);
		const idx: number[] = [];
		for (let i = 0; i < NR; i++)
			for (let j = 0; j < NT; j++) {
				const a = i * (NT + 1) + j;
				const b = a + NT + 1;
				idx.push(a, a + 1, b, b, a + 1, b + 1); // the outer side of the sphere is the front
			}
		const geo = new THREE.BufferGeometry();
		geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
		geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
		geo.setIndex(idx);
		const back = new THREE.Mesh(geo, iridescent({ opacity: 0.7, grid: [24, 10], gridStrength: 0.25, side: THREE.BackSide, depthWrite: false, brightness: 0.75, tint: 'violet', tintMix: 0.3 }));
		const front = new THREE.Mesh(geo, iridescent({ opacity: 0.7, grid: [24, 10], gridStrength: 0.25, side: THREE.FrontSide, depthWrite: false, tint: 'violet', tintMix: 0.3 }));
		back.renderOrder = 1;
		front.renderOrder = 2;
		scene.add(back, front);

		const tmp = new THREE.Vector3();
		const rim = new Laid({ color: 'gold', n: 180, order: 9.2, least: 0.9 });
		scene.add(depthOf(geo, 9.1, true), rim.group);
		const pole = glowPoint([0, 0, 0], { color: 'gold', size: 0.08, halo: 10 });
		scene.add(pole);
		const lblDisk = label([0, 0, 0], tex('D^2'), { className: 'violet' });
		const lblRim = label([0, 0, 0], tex('A = S^1'), { className: 'gold' });
		const lblPt = label([0, 0, 0], `${tex('A/A')} = ${t('one point', 'یک نقطه')}`, { className: 'gold small' });
		const lblS2 = label([0, 0, 0], tex('D^2/S^1 \\cong S^2'), { className: 'violet' });

		function setCrush(s: number) {
			let k = 0;
			let q = 0;
			for (let i = 0; i <= NR; i++) {
				const r = i / NR;
				for (let j = 0; j <= NT; j++) {
					const th = (2 * Math.PI * j) / NT;
					morph(r, th, s, tmp);
					pos[k++] = tmp.x;
					pos[k++] = tmp.y;
					pos[k++] = tmp.z;
					uv[q++] = j / NT;
					uv[q++] = r;
				}
			}
			geo.attributes.position.needsUpdate = true;
			geo.attributes.uv.needsUpdate = true;
			geo.computeVertexNormals();
			geo.computeBoundingSphere();
			// the rim is the edge of the sheet: its line lies in the sheet and stops where the sheet stops
			rim.lay((a, r, out) => morph(r, 2 * Math.PI * a, s, out), (q) => [q, 1], { opacity: s < 0.985 ? 1 : 0, width: 0.044 * (1 - 0.5 * s), hidden: 1.3, border: (_, r) => 1 - r });
			morph(1, 0, s, tmp);
			const rimPt = tmp.clone();
			morph(0, 0, s, tmp);
			const top = tmp.clone();
			pole.position.set(0, rimPt.y, 0);
			pole.visible = s > 0.6;
			pole.scale.setScalar(Math.max(0.01, (s - 0.6) / 0.4));
			lblDisk.position.set(-rimPt.x - 0.45, top.y + 0.2, 0);
			lblDisk.show(s < 0.45);
			lblRim.position.copy(rimPt).add(new THREE.Vector3(0.58, -0.1, 0));
			lblRim.show(s < 0.85);
			lblPt.position.set(1.05, rimPt.y - 0.38, 0);
			lblPt.show(s > 0.9);
			lblS2.position.copy(top).add(new THREE.Vector3(0, 0.4, 0));
			lblS2.show(s > 0.9);
			invalidate();
		}
		setCrush(crush);
		api = { setCrush };

		return {
			dispose: () => {
				unfit();
				api = null;
			}
		};
	}
	$effect(() => {
		// read the state first: `api?.f(x)` would skip reading x while api is null,
		// and the effect would then never re-run
		const v = crush;
		api?.setCrush(v);
	});
</script>

<Scene3D
	{setup}
	height={narrow ? 340 : 420}
	animate
	controls={{ autoRotate: false }}
	camera={{ position: [0, 2.4, 6.2], target: [0, 0, 0] }}
	label={t('A flat disk whose gold boundary circle shrinks to a single point; the disk curls up into a sphere', 'قرصِ تختی که دایرهٔ طلاییِ مرزش جمع می‌شود تا یک نقطه شود؛ قرص خم می‌شود و کره می‌سازد')}
/>
<Controls>
	<Timeline bind:value={crush} from={t('disk', 'قرص')} to={t('sphere', 'کره')} label={t('Crushing the rim to a point', 'جمع کردنِ لبه به یک نقطه')} duration={3} />
	<span class="eq"><TeX tex={String.raw`H_2(D^2,S^1)\cong \tilde H_2(D^2/S^1) = \tilde H_2(S^2)\cong\mathbb Z`} /></span>
</Controls>

<style>
	.eq {
		color: var(--ink-bright);
		font-size: 0.95rem;
	}
</style>
