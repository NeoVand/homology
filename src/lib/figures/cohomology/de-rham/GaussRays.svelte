<script lang="ts">
	// Figure (3D): Gauss's law by counting. A point charge sends out rays in evenly
	// spread directions; each stands for the same share of the 4π of solid angle.
	// Where a ray leaves the closed surface it counts +1 (gold), where it enters −1
	// (teal). Along every ray the sum is 1 with the charge inside and 0 outside, so
	// the flux of the solid-angle form is 4π or 0, whatever the surface looks like.
	import { theme } from '$lib/theme';
	import Scene3D, { type LabelHandle, type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';
	import { glowPoint, glowTube, disposeTree, color, glowBlending, streakMaterial, dayDefine } from '$lib/three/materials';
	import { surfaceGeometry } from '$lib/three/surfaces';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { num, t } from '$lib/i18n';
	import { crossings, directions, side, surfacePoint, type Crossing, type V3 } from './gauss';

	const N = 72;
	const rays = directions(N);
	let x = $state(1.2);
	let innerWidth = $state(1000);

	const charge = $derived<V3>([x, 0, 0]);
	/** the ray that is followed: from the charge through the lobe at the back */
	const AIM: V3 = [-0.3, 0, -1.3];
	const chosen = $derived.by<V3>(() => {
		const d: V3 = [AIM[0] - x, AIM[1], AIM[2]];
		const L = Math.hypot(...d);
		return [d[0] / L, d[1] / L, d[2] / L];
	});
	const hits = $derived(rays.map((u) => crossings(charge, u)));
	const chosenHits = $derived(crossings(charge, chosen));
	const out = $derived(hits.reduce((s, h) => s + h.filter((c) => c.sign > 0).length, 0));
	const back = $derived(hits.reduce((s, h) => s + h.filter((c) => c.sign < 0).length, 0));
	const wraps = $derived((out - back) / N);
	/** too close to the surface to say on which side */
	const onSurface = $derived(Math.abs(side([x, 0, 0])) < 0.03);
	const chosenTeX = $derived(
		chosenHits.length === 1
			? '+1'
			: chosenHits.map((c) => (c.sign > 0 ? '+1' : '-1')).join(' ').replace(/^\+/, '') + ` = ${chosenHits.reduce((s, c) => s + c.sign, 0)}`
	);

	let api: { set(c: V3, hits: Crossing[][], u: V3, on: Crossing[]): void } | null = null;
	function setup(ctx: SceneContext) {
		const unfit = fitCamera(ctx, 1.5, 0.8);
		const { THREE, scene, label, invalidate } = ctx;

		// clear glass: brighter towards its rim, with a faint net; everything inside stays visible
		const glass = (front: boolean) =>
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				side: front ? THREE.FrontSide : THREE.BackSide,
				blending: glowBlending(),
				defines: dayDefine(),
				vertexShader: `varying vec3 vN; varying vec3 vV; varying vec2 vUv;
					void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); vUv = uv; gl_Position = projectionMatrix * p; }`,
				fragmentShader: `varying vec3 vN; varying vec3 vV; varying vec2 vUv;
					float net(float x) { float f = abs(fract(x - 0.5) - 0.5) / fwidth(x); return 1.0 - smoothstep(0.6, 1.5, f); }
					void main() {
						float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
						float lines = max(net(vUv.x * 36.0), net(vUv.y * 16.0));
						float a = ${front ? '0.09 + 0.34 * pow(f, 2.2) + 0.2 * lines' : '0.03 + 0.07 * lines'};
						#ifdef DAY
						gl_FragColor = vec4(mix(vec3(0.36, 0.5, 0.86), vec3(0.22, 0.34, 0.72), f), 0.9 * a);
						#else
						gl_FragColor = vec4(mix(vec3(0.42, 0.56, 0.95), vec3(0.72, 0.8, 1.0), f), a);
						#endif
					}`
			});
		// (u, v) with ∂u × ∂v pointing outwards: u round the pole, v from the south pole up
		const geo = surfaceGeometry(
			(u, v, target) => {
				target.set(...surfacePoint(Math.PI * (1 - Math.min(0.9995, Math.max(0.0005, v))), 2 * Math.PI * u));
			},
			200,
			100
		);
		for (const front of [false, true]) {
			const m = new THREE.Mesh(geo, glass(front));
			m.renderOrder = front ? 3 : 1;
			scene.add(m);
		}

		const bead = glowPoint([0, 0, 0], { color: 'ivory', size: 0.075, halo: 5 });
		scene.add(bead);
		const lblQ = label([0, 0, 0], '<i>Q</i>', { className: '' });

		const rayGeo = new THREE.BufferGeometry();
		const rayPos = new Float32Array(N * 6);
		const rayCol = new Float32Array(N * 6);
		rayGeo.setAttribute('position', new THREE.BufferAttribute(rayPos, 3));
		rayGeo.setAttribute('color', new THREE.BufferAttribute(rayCol, 3));
		const raysObj = new THREE.LineSegments(
			rayGeo,
			streakMaterial()
		);
		raysObj.frustumCulled = false;
		scene.add(raysObj);

		const MAXDOT = N * 5;
		const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.036, 14, 10), new THREE.MeshBasicMaterial(), MAXDOT);
		dots.frustumCulled = false;
		dots.renderOrder = 4;
		scene.add(dots);
		const gold = color(0xf2c46c);
		const teal = color(0x3fc4bd);
		const m4 = new THREE.Matrix4();

		const followed = new THREE.Group();
		scene.add(followed);
		let signs: LabelHandle[] = [];

		api = {
			set(c, all, u, on) {
				bead.position.set(...c);
				lblQ.position.set(c[0] + 0.12, c[1] + 0.3, c[2] + 0.2);
				let k = 0;
				all.forEach((list, i) => {
					const d = rays[i];
					const reach = Math.max(0.5, (list.at(-1)?.s ?? 0) + 0.45);
					// start a little way out, so that the rays do not pile up in a white blot
					rayPos.set([c[0] + 0.24 * d[0], c[1] + 0.24 * d[1], c[2] + 0.24 * d[2], c[0] + d[0] * reach, c[1] + d[1] * reach, c[2] + d[2] * reach], 6 * i);
					rayCol.set(theme.day ? [0.07, 0.09, 0.2, 0.025, 0.03, 0.07] : [0.34, 0.31, 0.24, 0.12, 0.11, 0.1], 6 * i);
					for (const h of list) {
						if (k >= MAXDOT) break;
						dots.setMatrixAt(k, m4.makeTranslation(...h.p));
						dots.setColorAt(k, h.sign > 0 ? gold : teal);
						k++;
					}
				});
				dots.count = k;
				dots.instanceMatrix.needsUpdate = true;
				if (dots.instanceColor) dots.instanceColor.needsUpdate = true;
				rayGeo.attributes.position.needsUpdate = true;
				rayGeo.attributes.color.needsUpdate = true;

				disposeTree(followed);
				followed.clear();
				for (const l of signs) l.remove();
				signs = [];
				const reach = (on.at(-1)?.s ?? 1) + 0.6;
				followed.add(
					glowTube(new THREE.LineCurve3(new THREE.Vector3(...c), new THREE.Vector3(c[0] + u[0] * reach, c[1] + u[1] * reach, c[2] + u[2] * reach)), {
						color: 'ivory',
						radius: 0.014,
						segments: 4,
						xray: 0.6
					})
				);
				for (const h of on) {
					followed.add(glowPoint(h.p, { color: h.sign > 0 ? 'gold' : 'teal', size: 0.055, halo: 7, xray: 0.8 }));
					signs.push(label([h.p[0], h.p[1] + 0.26, h.p[2]], h.sign > 0 ? '+1' : '−1', { className: h.sign > 0 ? 'gold' : 'teal' }));
				}
				invalidate();
			}
		};
		api.set(charge, hits, chosen, chosenHits);
		return {
			dispose() {
				unfit();
				api = null;
			}
		};
	}
	$effect(() => {
		// read the state first: `api?.` would short-circuit and skip subscribing
		const [c, h, u, on] = [charge, hits, chosen, chosenHits] as const;
		api?.set(c, h, u, on);
	});
</script>

<svelte:window bind:innerWidth />

<div class="gauss">
	<Scene3D
		{setup}
		height={innerWidth < 640 ? 360 : 450}
		camera={{ position: [1.3, 4.7, 3.7], target: [0.3, 0, -0.02], fov: 38 }}
		controls={{ minPolarAngle: 0.15, maxPolarAngle: 2.6 }}
		label={t(
			'A transparent closed surface with three lobes and a point charge sending out rays. Gold dots mark where a ray leaves the surface, teal dots where one enters it.',
			'رویه‌ای بسته و شفاف با سه برآمدگی، و باری نقطه‌ای که از آن پرتو بیرون می‌آید. نقطه‌های طلایی جاهایی‌اند که پرتوی از رویه بیرون می‌رود و نقطه‌های فیروزه‌ای جاهایی که پرتوی به آن وارد می‌شود.'
		)}
	/>
	<Controls>
		<Slider bind:value={x} min={0} max={2.6} step={0.01} label={t('Move the charge', 'بار را جابه‌جا کنید')} format={(v) => v.toFixed(2)} />
	</Controls>
	<div class="readout">
		{#if onSurface}
			<p class="warn">{t('The charge sits on the surface: there the field is not defined, and neither is the flux.', 'بار روی خودِ رویه نشسته است: میدان آنجا تعریف نشده است، و شار هم.')}</p>
		{:else}
			<div class="counts">
				<span class="go"><b>{num(out)}</b> {t('leave', 'خروج')}</span>
				<span class="te"><b>{num(back)}</b> {t('enter', 'ورود')}</span>
				<span class="net"><b>{num(out - back)}</b> {t(`net, for ${N} rays`, `خالص، برای ${num(N)} پرتو`)}</span>
			</div>
			<div class="eqs">
				<TeX tex={String.raw`\iint_\Sigma \sigma = 4\pi\cdot\frac{${out - back}}{${N}} = ${wraps === 0 ? '0' : '4\\pi'}`} />
				<span class="one"><span class="ui">{t('the ray with signs:', 'پرتوِ علامت‌دار:')}</span> <TeX tex={chosenTeX} /></span>
			</div>
		{/if}
		{#if !onSurface}
			<p class="note">
				{wraps === 1
					? t(
							'The charge is inside. A ray may leave, come back in and leave again, but in the end it is outside: its signs always sum to 1.',
							'بار درون رویه است. پرتو شاید بیرون برود، برگردد و دوباره بیرون برود، ولی سرانجام بیرون است: جمعِ علامت‌هایش همیشه یک است.'
						)
					: t(
							'The charge is outside. Every ray that enters must leave again: its signs always sum to 0.',
							'بار بیرون رویه است. هر پرتوی که وارد شود باید دوباره بیرون برود: جمعِ علامت‌هایش همیشه صفر است.'
						)}
			</p>
		{/if}
	</div>
</div>

<style>
	.readout {
		padding: 0.8rem 1.2rem 0.4rem;
		border-top: 1px solid var(--line-faint);
		text-align: center;
	}
	.counts {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.3rem 1.8rem;
		font-size: 0.95rem;
	}
	.counts b {
		font-variant-numeric: lining-nums tabular-nums;
		font-size: 1.15rem;
	}
	.go {
		color: var(--gold-bright);
	}
	.te {
		color: var(--teal);
	}
	.net {
		color: var(--ink-bright);
	}
	.eqs {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: baseline;
		gap: 0.3rem 2.2rem;
		margin-top: 0.4rem;
		font-size: 1.05rem;
	}
	.one .ui {
		font-size: 0.78rem;
		color: var(--ink-dim);
	}
	.warn {
		color: var(--rose);
		margin: 0.6rem 0;
	}
	.note {
		margin: 0.5rem auto 0.4rem;
		max-width: 40rem;
		min-height: 3.1em;
		font-size: 0.92rem;
		color: var(--ink-dim);
	}
</style>
