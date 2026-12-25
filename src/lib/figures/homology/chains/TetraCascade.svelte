<script lang="ts">
	// Figure 3.2.3 — the boundary of a boundary, in 3D. A solid tetrahedron
	// σ = [0,1,2,3] opens into its four faces (∂σ); each face shows its three
	// edges (∂∂σ, twelve edge-copies); the faces close again, so that the two
	// copies of every edge come to lie side by side, and cancel. With signs, the
	// two copies of an edge point in opposite directions.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { glowCore, glowHalo, glowPoint, shaderColor, type PaletteName } from '$lib/three/materials';
	import { tex } from '$lib/katex/render';
	import { isFa, isolateMath, t } from '$lib/i18n';
	import { tetraCascade } from './chains';
	import { facetGeometry, facetMaterial } from './facet';
	import { fitOnNarrow } from '../cycles-and-boundaries/three-extras';
	import type * as THREE_NS from 'three';

	let step = $state(0);
	let mode = $state<'z2' | 'z'>('z2');

	const labels = $derived(
		isFa()
			? ['σ: چهاروجهیِ توپُر', '∂σ: چهار وجهش', '∂∂σ: یال‌های هر وجه', 'هر یال دو بار آمده', 'و جفت‌ها خط می‌خورند'].map(isolateMath)
			: ['σ: a solid tetrahedron', '∂σ: its four faces', '∂∂σ: the edges of each face', 'each edge appears twice', 'and the pairs cancel']
	);

	interface Api {
		set(step: number, mode: 'z2' | 'z'): void;
	}
	let api = $state.raw<Api | null>(null);

	const pairColors: PaletteName[] = ['gold', 'blue', 'rose', 'green', 'ivory', 'violet'];
	// how far the faces stand off, how far their edges are drawn in, … at each step
	const STATES = [
		{ explode: 0, inset: 0.8, solid: 1, face: 0, rim: 0.7, copy: 0, pair: 0 },
		{ explode: 0.72, inset: 0.8, solid: 0.3, face: 1, rim: 0.7, copy: 0, pair: 0 },
		{ explode: 0.72, inset: 0.8, solid: 0, face: 0.6, rim: 0.1, copy: 1, pair: 0 },
		{ explode: 0.2, inset: 0.87, solid: 0, face: 0.42, rim: 0.05, copy: 1, pair: 1 },
		{ explode: 0, inset: 0.985, solid: 0, face: 0.6, rim: 0.05, copy: 1, pair: 1 }
	];

	function setup(ctx: SceneContext) {
		const { scene, camera, THREE, invalidate, onFrame, reducedMotion, label } = ctx;
		fitOnNarrow(ctx, 1.25);
		// 0, 1, 2 at the bottom (0 and 1 in front), 3 on top
		const R = 1.75;
		const rb = (R * Math.sqrt(8)) / 3;
		const at = (deg: number) => new THREE.Vector3(rb * Math.cos((deg * Math.PI) / 180), -R / 3, -rb * Math.sin((deg * Math.PI) / 180));
		const P = [at(210), at(330), at(90), new THREE.Vector3(0, R, 0)];
		const cascade = tetraCascade();
		const edgeList = ['0,1', '0,2', '0,3', '1,2', '1,3', '2,3'];

		// ── the solid tetrahedron ──
		const solid = new THREE.Group();
		const solidMat = facetMaterial('violet', 0.42, 0.25);
		const solidEdgeMats: THREE_NS.ShaderMaterial[] = [];
		for (const ek of edgeList) {
			const [a, b] = ek.split(',').map(Number);
			const m = glowCore('violet', 1.15, 0.999);
			solidEdgeMats.push(m);
			const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(P[a], P[b]), 1, 0.02, 8), m);
			tube.renderOrder = 5;
			solid.add(tube);
		}
		scene.add(solid);
		const vPoints = new THREE.Group();
		for (let v = 0; v < 4; v++) vPoints.add(glowPoint(P[v].clone(), { color: 'gold', size: 0.055, halo: 6 }));
		scene.add(vPoints);
		const vLabels = P.map((p, v) => label(p.clone(), tex(String(v))));

		// ── the four faces, each with its three edge-copies ──
		const coneGeo = new THREE.ConeGeometry(0.075, 0.21, 16);
		const up = new THREE.Vector3(0, 1, 0);
		interface Copy {
			pair: number;
			core: THREE_NS.ShaderMaterial;
			halo: THREE_NS.ShaderMaterial;
			cone: THREE_NS.Mesh;
			coneMat: THREE_NS.ShaderMaterial;
		}
		const copies: Copy[] = [];
		const faces = cascade.map((f) => {
			const g = new THREE.Group();
			const c = new THREE.Vector3();
			for (const v of f.face) c.add(P[v]);
			c.multiplyScalar(1 / 3);
			const n = c.clone().normalize();
			const geo = facetGeometry(P[f.face[0]], P[f.face[1]], P[f.face[2]], n);
			const solidFace = new THREE.Mesh(geo, solidMat);
			solidFace.renderOrder = 1;
			solid.add(solidFace);
			const mat = facetMaterial('teal', 0);
			const mesh = new THREE.Mesh(geo, mat);
			mesh.renderOrder = 2;
			g.add(mesh);
			// the loop of edges, drawn around the centre of the face so that it can grow and shrink there
			const loop = new THREE.Group();
			loop.position.copy(c);
			for (const e of f.edges) {
				const a = P[e.from].clone().sub(c);
				const b = P[e.to].clone().sub(c);
				const curve = new THREE.LineCurve3(a, b);
				const core = glowCore('gold', 1.2, 0.999);
				const halo = glowHalo('gold', 0);
				const t1 = new THREE.Mesh(new THREE.TubeGeometry(curve, 1, 0.022, 10), core);
				const t2 = new THREE.Mesh(new THREE.TubeGeometry(curve, 1, 0.06, 10), halo);
				t1.renderOrder = 6;
				t2.renderOrder = 7;
				const coneMat = glowCore('gold', 1.3, 0.999);
				const cone = new THREE.Mesh(coneGeo, coneMat);
				// a little past the middle, so that the arrowheads of a pair stand side by side, not inside each other
				cone.position.copy(a).lerp(b, 0.6);
				cone.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize());
				cone.renderOrder = 6;
				loop.add(t1, t2, cone);
				copies.push({ pair: edgeList.indexOf(e.edge.join(',')), core, halo, cone, coneMat });
			}
			g.add(loop);
			scene.add(g);
			const lz = label(c.clone(), tex(`${f.sign > 0 ? '+' : '-'}[${f.face.join(',')}]`), { className: 'teal' });
			const l2 = label(c.clone(), tex(`[${f.face.join(',')}]`), { className: 'teal' });
			return { g, n, c, mat, loop, lz, l2 };
		});
		const zero = label([0, -1.5, 0], tex('\\partial\\partial\\sigma = 0'), { className: 'gold' });

		// ── animation state ──
		const cur = { ...STATES[0] };
		let target = STATES[0];
		let curStep = 0;
		let curMode: 'z2' | 'z' = 'z2';
		let cancelT = 0; // seconds since the pairs met

		const showLabels = () => {
			for (const f of faces) {
				f.lz.show(curStep >= 1 && curStep <= 2 && curMode === 'z');
				f.l2.show(curStep >= 1 && curStep <= 2 && curMode === 'z2');
			}
			for (const l of vLabels) l.show(curStep !== 2);
		};
		const tmpC = new THREE.Color();
		const tmpV = new THREE.Vector3();
		const baseGold = shaderColor('gold');
		const pairShader = pairColors.map((c) => shaderColor(c));

		onFrame((_, dt) => {
			const k = reducedMotion ? 1 : 1 - Math.exp(-dt * 3.4);
			let moving = false;
			for (const key of Object.keys(cur) as (keyof typeof cur)[]) {
				const d = target[key] - cur[key];
				if (Math.abs(d) > 1e-4) moving = true;
				cur[key] = Math.abs(d) > 1e-4 ? cur[key] + d * k : target[key];
			}
			if (curStep === 4) {
				if (cur.explode < 0.03) cancelT = reducedMotion ? 99 : cancelT + dt;
				moving ||= cancelT < 4;
			}
			for (const f of faces) {
				f.g.position.copy(f.n).multiplyScalar(cur.explode);
				f.loop.scale.setScalar(cur.inset);
				f.mat.uniforms.uOpacity.value = 0.42 * cur.face;
				f.mat.uniforms.uRim.value = cur.rim;
				f.g.visible = cur.face > 0.01 || cur.copy > 0.01;
				// a face seen from the side has its name outside it, a face turned to the reader in its middle
				const facing = f.n.dot(tmpV.copy(camera.position).normalize());
				f.lz.position.copy(f.c).addScaledVector(f.n, cur.explode + 0.08 + 0.72 * Math.min(1, 1.9 * (1 - Math.abs(facing))));
				f.l2.position.copy(f.lz.position);
			}
			P.forEach((p, v) => vLabels[v].position.copy(p).multiplyScalar(1.14 + (curStep >= 3 ? 0.55 * cur.explode : 0)));
			solidMat.uniforms.uOpacity.value = 0.42 * cur.solid;
			for (const m of solidEdgeMats) m.uniforms.uOpacity.value = 0.999 * cur.solid;
			solid.visible = cur.solid > 0.01;
			vPoints.visible = curStep !== 2 && cur.explode < 0.1 || curStep === 1;
			let left = 0;
			for (const cp of copies) {
				tmpC.copy(baseGold).lerp(pairShader[cp.pair], cur.pair);
				let a = cur.copy;
				// the pairs vanish one after another, with a last flash
				let flash = 0;
				if (curStep === 4) {
					const s = cancelT - 0.35 - cp.pair * 0.38;
					a *= 1 - Math.min(1, Math.max(0, s / 0.45));
					flash = s > -0.3 && s < 0.45 ? 1 - Math.abs((s + 0.05) / 0.5) : 0;
				}
				left = Math.max(left, a);
				cp.core.uniforms.uColor.value.copy(tmpC);
				cp.core.uniforms.uOpacity.value = 0.999 * a;
				cp.halo.uniforms.uColor.value.copy(tmpC);
				cp.halo.uniforms.uIntensity.value = 0.8 * a * cur.pair + 1.6 * Math.max(0, flash);
				cp.coneMat.uniforms.uColor.value.copy(tmpC);
				cp.coneMat.uniforms.uOpacity.value = 0.999 * a;
				cp.cone.visible = curMode === 'z' && a > 0.01;
			}
			zero.show(curStep === 4 && left < 0.02);
			return moving;
		});

		api = {
			set(s, m) {
				if (s !== curStep) cancelT = 0;
				curStep = s;
				curMode = m;
				target = STATES[s];
				if (reducedMotion) Object.assign(cur, target);
				showLabels();
				invalidate();
			}
		};
		api.set(step, mode);
		return { dispose: () => (api = null) };
	}

	$effect(() => {
		const s = step,
			m = mode;
		api?.set(s, m);
	});
</script>

<div class="wrap">
	<Scene3D
		{setup}
		height={440}
		controls={{ autoRotate: true, autoRotateSpeed: 0.45 }}
		camera={{ position: [2.9, 2.0, 6.4], target: [0, 0.18, 0], fov: 38 }}
		label={t(
			'A tetrahedron with vertices 0 to 3 opens into its four triangular faces; each face shows its three edges; the faces close again and the twelve edge copies meet in pairs and vanish.',
			'یک چهاروجهی با رأس‌های ۰ تا ۳ باز می‌شود و چهار وجهِ مثلثی‌اش از هم جدا می‌شوند؛ هر وجه سه یالش را نشان می‌دهد؛ بعد وجه‌ها دوباره به هم نزدیک می‌شوند و دوازده نسخهٔ یال‌ها دوبه‌دو به هم می‌رسند و محو می‌شوند.'
		)}
	/>
	<div class="readout ui" aria-live="polite">
		{#if step === 0}
			<p>
				{#if isFa()}چهاروجهیِ توپُر، <TeX tex={String.raw`\chn{\sigma = [0,1,2,3]}`} />: یک ۳-سادک، با چهار رأس.
				{:else}A solid tetrahedron <TeX tex={String.raw`\chn{\sigma = [0,1,2,3]}`} />: a 3-simplex, with four vertices.{/if}
			</p>
		{:else if step === 1}
			<p>
				{t('Its boundary is its four faces:', 'مرزش چهار وجهش است:')}
				{#if mode === 'z'}<TeX tex={String.raw`\bdy{\partial\sigma = [1,2,3] - [0,2,3] + [0,1,3] - [0,1,2]}`} />.{:else}<TeX
						tex={String.raw`\bdy{\partial\sigma = [1,2,3] + [0,2,3] + [0,1,3] + [0,1,2]}`}
					/>.{/if}
			</p>
		{:else if step === 2}
			<p>
				{t('Now take the boundary of each face: three edges per face, twelve edge-copies in all', 'حالا از هر وجه مرز بگیرید: هر وجه سه یال می‌دهد، پس روی هم دوازده نسخه از یال‌ها داریم')}{mode === 'z'
					? t(', each with the direction its face gives it.', '، هر کدام در جهتی که وجهش تعیین می‌کند.')
					: '.'}
			</p>
		{:else if step === 3}
			<p>
				{#if isFa()}ولی چهاروجهی فقط شش یال دارد. وجه‌ها را دوباره به هم نزدیک کنید: هر یال <b>دو بار</b> آمده است، یک بار از هر کدام از دو وجهی که
					در آن شریک‌اند (هم‌رنگ‌ها را ببینید).
					{#if mode === 'z'}این دو نسخه در دو جهتِ <b>مخالف</b>‌اند.{/if}
				{:else}But a tetrahedron has only six edges. Bring the faces back together: every edge appears <b>twice</b>, once in each of the two faces that
					share it (matching colours).
					{#if mode === 'z'}And the two copies point in <b>opposite</b> directions.{/if}{/if}
			</p>
		{:else}
			<p>
				{#if isFa()}
					{#if mode === 'z'}جهت‌های مخالف خط می‌خورند: برای هر یال <TeX tex={String.raw`+e - e = 0`} />.{:else}هر یال دو بار حساب شده است، و به
						پیمانهٔ ۲ داریم <TeX tex={String.raw`1 + 1 = 0`} />.{/if}
					هیچ چیز نمی‌ماند: <TeX tex={String.raw`\cyc{\partial\partial\sigma = 0}`} />.
				{:else}
					{#if mode === 'z'}Opposite directions cancel: <TeX tex={String.raw`+e - e = 0`} /> for every edge.{:else}Each edge is counted twice, and <TeX
							tex={String.raw`1 + 1 = 0`}
						/> mod 2.{/if}
					Nothing survives: <TeX tex={String.raw`\cyc{\partial\partial\sigma = 0}`} />.
				{/if}
			</p>
		{/if}
	</div>
	<Controls>
		<StepControls bind:step count={5} {labels} interval={3600} />
		<Segmented
			bind:value={mode}
			label={t('Coefficients', 'ضریب‌ها')}
			options={[
				{ value: 'z2', label: t('mod 2', 'به پیمانهٔ ۲') },
				{ value: 'z', label: t('with signs', 'با علامت') }
			]}
		/>
	</Controls>
</div>

<style>
	.readout {
		padding: 0.3rem 1.2rem 0.6rem;
		font-size: 0.9rem;
		color: var(--ink-dim);
		min-height: 4.2rem;
	}
	.readout p {
		margin: 0;
		line-height: 1.7;
	}
	.readout b {
		color: var(--ink-bright);
	}
</style>
