<script lang="ts">
	// A cube is cut finer and finer, and then it swells into a sphere: from the first film. The sum V − E + F is 2
	// at every step, so it was never the cube's own.
	import { fade } from 'svelte/transition';
	import * as THREE from 'three';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { faceMaterial, glassMesh, glowTube, growTube, setGlowFade } from '$lib/three/materials';
	import { Net, pixelsPerUnit } from '$lib/three/lines';
	import { ease, lerp, seg } from '$lib/three/motion';
	import { t } from '$lib/i18n';
	import Tally from './Tally.svelte';
	import { FACES, TALLY, asNet, lasts, place, rounds } from './swell';
	import { CAMERA, FIT, HALF_SIDE, TURN } from './view';
	import { fitCamera } from '../simplicial-complexes/kit3d';

	const SPHERE = 6;
	let step = $state(0);
	const c = $derived(TALLY[Math.min(step, 5)]);
	const colour = { V: '#f2d08f', E: '#5fd6cf', F: '#a493ff' };
	const n = (k: 'V' | 'E' | 'F', x: number) => `\\textcolor{${colour[k]}}{${x}}`;
	const sum = $derived(step === 1 ? `${n('V', 8)} - (${n('E', 12)} + 1) + (${n('F', 6)} + 1) = 2` : `${n('V', c.V)} - ${n('E', c.E)} + ${n('F', c.F)} = 2`);
	const words = [
		t('The cube. Now start cutting.', 'مکعب. حالا شروع کنیم به بریدن.'),
		t(
			'One new edge, from corner to corner. It splits its face in two: one more edge and one more face, and in the sum they cancel.',
			'یک یالِ تازه، از گوشه تا گوشه. وجهش را دو نیم می‌کند: یک یال بیشتر و یک وجه بیشتر، که در این حساب همدیگر را خنثی می‌کنند.'
		),
		t('The same cut in every other face.', 'همین برش در وجه‌های دیگر.'),
		t('Halve every edge and join the midpoints: where there was one triangle there are four.', 'هر یال را نصف می‌کنیم و وسط‌ها را به هم وصل می‌کنیم: جای هر مثلث حالا چهار مثلث هست.'),
		t('And once more.', 'یک بارِ دیگر.'),
		t('And once more: 768 small triangles. The sum has not moved.', 'و باز یک بارِ دیگر: ۷۶۸ مثلثِ کوچک. حاصل تکان نخورده.'),
		t(
			'Now let it swell until it is round. Nothing is cut and nothing is glued, so there is as much to count as before. The 2 was never the cube’s own: it belongs to the sphere.',
			'حالا بگذاریم باد کند تا گرد شود. نه چیزی بریده می‌شود و نه چیزی می‌چسبد، پس عددها همان‌اند که بودند. آن ۲ از اول هم مالِ مکعب نبود؛ مالِ کره است.'
		)
	];

	/** wakes the scene when the step changes */
	let wake: (() => void) | null = null;
	$effect(() => {
		void step;
		wake?.();
	});

	function setup(ctx: SceneContext) {
		const { scene, camera, canvas, invalidate, onFrame, beforeRender, reducedMotion } = ctx;
		const offFit = fitCamera(ctx, FIT);
		const G = new THREE.Group();
		G.rotation.y = TURN;
		G.scale.setScalar(HALF_SIDE);
		scene.add(G);

		// the skin: a grid of (N + 1)² points on each face
		const N = 26;
		const uv: number[] = [];
		const index: number[] = [];
		for (let f = 0; f < 6; f++)
			for (let j = 0; j <= N; j++)
				for (let i = 0; i <= N; i++) {
					uv.push(i / N, j / N);
					if (i === N || j === N) continue;
					const q = f * (N + 1) ** 2 + j * (N + 1) + i;
					index.push(q, q + 1, q + N + 2, q, q + N + 2, q + N + 1);
				}
		const geo = new THREE.BufferGeometry();
		geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(1.5 * uv.length), 3));
		geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
		geo.setIndex(index);
		let mix = -1;
		const p = new THREE.Vector3();
		const m = new THREE.Vector3();
		function swell(x: number) {
			if (x === mix) return;
			mix = x;
			const P = geo.attributes.position as THREE.BufferAttribute;
			let q = 0;
			for (let f = 0; f < 6; f++) for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++, q++) P.setXYZ(q, ...place(f, (2 * i) / N - 1, (2 * j) / N - 1, mix, p).toArray());
			P.needsUpdate = true;
			geo.computeVertexNormals();
			// near the end the creases between the faces are gone: there the normals are the sphere's own
			const round = seg(mix, 0.7, 1);
			const Q = geo.attributes.normal as THREE.BufferAttribute;
			if (round > 0) for (q = 0; q < Q.count; q++) Q.setXYZ(q, ...m.fromBufferAttribute(Q, q).lerp(p.fromBufferAttribute(P, q).normalize(), round).normalize().toArray());
		}
		swell(step === SPHERE ? 1 : 0);
		const skin = glassMesh(geo, { grid: [0, 0], gridStrength: 0, film: 1, tint: 'violet', tintMix: 0.25, opacity: 0.93 });
		const look = (skin.userData.materials as THREE.ShaderMaterial[])[0].uniforms;
		G.add(skin);

		// the cuts, round by round, each round on its own clock
		const all = rounds();
		const nets = all.map((cuts) => {
			const net = new Net(
				asNet(cuts),
				(u, v, out) => {
					const { face, from, to } = cuts[Math.round(u)];
					return place(face, lerp(from[0], to[0], v), lerp(from[1], to[1], v), mix, out, 0.002);
				},
				(at, out, u) => out.copy(at).normalize().lerp(FACES[cuts[Math.round(u)].face][0], 1 - mix),
				12,
				{ color: 'teal', width: 0.0135 }
			);
			G.add(net.lines.obj);
			return net;
		});
		const end = all.map(lasts);
		const clock: number[] = end.map((e, r) => (r <= step ? e : 0));
		const shown: number[] = end.map((_, r) => (r <= step ? 1 : 0));

		// the first cut is a gold edge, until it becomes an edge like the others, and its two halves light up
		const gold = glowTube(new THREE.LineCurve3(place(0, -0.985, -0.985, 0, new THREE.Vector3()), place(0, 0.985, 0.985, 0, new THREE.Vector3())), { color: 'gold', radius: 0.022, segments: 80, xray: 0 });
		G.add(gold);
		let gild: number = step <= 1 ? 1 : 0;
		const halves = [
			[[-1, -1], [1, -1], [1, 1]],
			[[-1, -1], [1, 1], [-1, 1]]
		].map((T, k) => {
			const g = new THREE.BufferGeometry().setFromPoints(T.map(([x, y]) => place(0, x, y, 0, new THREE.Vector3(), 0.004)));
			const h = new THREE.Mesh(g, faceMaterial(k ? 'rose' : 'blue', 0));
			h.renderOrder = 4;
			G.add(h);
			return h;
		});
		let lit: number = step === 1 ? 1 : 0;
		let round: number = step === SPHERE ? 1 : 0;

		let stale = true;
		function pose() {
			swell(ease(round));
			// (flat glass seen from the side must not turn chalky)
			look.uSheen.value.set(lerp(0.2, 0.28, mix), lerp(0.26, 0.72, mix));
			look.uRim.value = lerp(0.12, 0.6, mix);
			nets.forEach((net, r) => {
				net.at(clock[r]);
				net.lines.opacity = (r === 1 ? 1 - gild : 1) * shown[r] * lerp(1, 0.6, mix);
			});
			growTube(gold, ease(clock[1] / end[1]));
			if (gold.visible) setGlowFade(gold, gild * shown[1]);
			halves.forEach((h, k) => {
				const x = 0.42 * seg(lit, 0.25 * k, 0.75 + 0.25 * k);
				(h.material as THREE.MeshBasicMaterial).opacity = x;
				h.visible = x > 0.003;
			});
		}
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			let moved = false;
			const go = (x: number, to: number, seconds: number) => {
				if (x === to) return x;
				moved = true;
				return reducedMotion ? to : x < to ? Math.min(to, x + dt / seconds) : Math.max(to, x - dt / seconds);
			};
			// one round after the other; on the way back a round goes out and starts afresh the next time
			for (let r = 1; r <= 5; r++) {
				if (step >= r) {
					shown[r] = go(shown[r], 1, 0.3);
					if (r === 1 || clock[r - 1] >= end[r - 1] * 0.9) clock[r] = go(clock[r], end[r], 1);
				} else {
					shown[r] = go(shown[r], 0, 0.4);
					if (shown[r] === 0) clock[r] = 0;
				}
			}
			gild = go(gild, step <= 1 ? 1 : 0, 0.6);
			lit = go(lit, step === 1 && clock[1] > 0.95 * end[1] ? 1 : 0, step === 1 ? 1.1 : 0.5);
			round = go(round, step === SPHERE && clock[5] >= end[5] ? 1 : 0, 2.8);
			if (moved || stale) pose();
			stale = false;
			return moved;
		});
		const offDraw = beforeRender(() => {
			const scale = pixelsPerUnit(camera, canvas.clientHeight, camera.position.length()) * HALF_SIDE;
			for (const net of nets) net.lines.fit(scale);
		});
		wake = invalidate;
		return {
			dispose() {
				offFit();
				offDraw();
				wake = null;
			}
		};
	}
</script>

<div class="wrap">
	<div class="stage">
		<Scene3D
			{setup}
			height={400}
			camera={CAMERA}
			controls={{ autoRotate: true, autoRotateSpeed: 0.7 }}
			animate
			label={t(
				'A cube whose faces are cut into finer and finer triangles, and which then swells into a sphere',
				'مکعبی که وجه‌هایش به مثلث‌های ریزتر و ریزتر بریده می‌شوند و آخرش باد می‌کند و کره می‌شود'
			)}
		/>
	</div>
	<div class="side ui">
		<Tally {c} />
		<div class="sum">
			{#key sum}
				<div in:fade={{ duration: 320, delay: 180 }} out:fade={{ duration: 180 }}><TeX tex={sum} /></div>
			{/key}
		</div>
		<!-- the lines keep the room of the longest, so that nothing jumps -->
		<div class="words" aria-live="polite">
			{#each words as w, i (i)}<p class:off={i !== step} aria-hidden={i !== step}>{w}</p>{/each}
		</div>
	</div>
</div>
<div class="bar ui">
	<StepControls bind:step count={7} interval={3000} />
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
	.sum {
		display: grid;
		justify-items: center;
		padding: 0.7rem 0.4rem;
		white-space: nowrap;
		font-size: 1.05rem;
		color: var(--ink-bright);
		border-radius: 12px;
		background: radial-gradient(120% 120% at 50% 0%, rgba(242, 208, 143, 0.14), transparent 70%);
		border: 1px solid rgba(242, 208, 143, 0.35);
	}
	.sum > div {
		grid-area: 1 / 1;
	}
	.words {
		display: grid;
		font-size: 0.84rem;
		line-height: 1.6;
		color: var(--ink-dim);
	}
	.words p {
		grid-area: 1 / 1;
		margin: 0;
		transition: opacity 0.3s var(--ease);
	}
	.words .off {
		opacity: 0;
		pointer-events: none;
		user-select: none;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.6rem 1rem;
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
