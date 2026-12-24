<script lang="ts">
	// Figure (3D): closed 1-forms around a wire.
	//  • Ampère: around a straight wire the magnetic field circles the wire; it has
	//    no curl outside the wire, yet ∮B·dl = μ₀I × (times the loop goes round it).
	//  • A wire bent into a ring: the same law counts how the loop links the ring.
	//  • Aharonov–Bohm: outside a long solenoid B = 0, but the vector potential
	//    A = (Φ/2π) dθ is closed and not exact; an electron going round picks up
	//    the phase (q/ħ)Φ × (times it goes round), although it never meets B.
	// The number beside each prediction is computed along the drawn loop, from the
	// field of the straight wire or from the Biot–Savart law for the ring.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';
	import { makeArrows, softLight } from '$lib/figures/cohomology/differential-forms/arrows3d';
	import { disposeTree, glassMesh, glowPoint, glowTube } from '$lib/three/materials';
	import { cylinder, surfaceGeometry } from '$lib/three/surfaces';
	import { tex } from '$lib/katex/render';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { mulberry } from '$lib/figures/cohomology/differential-forms/flow';
	import { isolateMath, t } from '$lib/i18n';
	import { RING, TAU, circulation, links, loopPoint, ringLine, type FieldLine, type Loop, type Source, type V3 } from './ampere';

	let mode = $state<Source>('wire');
	let loop = $state<Loop>('once');
	let innerWidth = $state(1000);

	const lk = $derived(links[loop]);
	const computed = $derived(circulation(mode, loop));

	let api: { set(m: Source, l: Loop): void } | null = null;

	function setup(ctx: SceneContext) {
		const unfit = fitCamera(ctx, 1.45, 0.75);
		const { THREE, scene, label, invalidate, reducedMotion } = ctx;
		const rand = mulberry(17);
		const Y0 = -2.3;
		const Y1 = 2.3;
		softLight(ctx);
		const teal = new THREE.Color(0x5fd6cf);
		const violet = new THREE.Color(0xa493ff);
		const ivory = new THREE.Color(0xfff1d0);

		const ringCurve = (r: number, y: number) =>
			new THREE.CatmullRomCurve3(
				Array.from({ length: 64 }, (_, i) => new THREE.Vector3(r * Math.cos((TAU * i) / 64), y, -r * Math.sin((TAU * i) / 64))),
				true
			);
		/** small arrowheads: at p, pointing along d */
		const heads = (list: { p: V3; d: V3 }[], color: InstanceType<typeof THREE.Color>, size: number) => {
			const a = makeArrows(ctx, list.length, { radius: 0.001, head: 60 * size * 5, headLength: 0.2 * size * 5 });
			list.forEach(({ p, d }, i) => {
				const L = Math.hypot(...d);
				const h = 0.1 * size * 5;
				const u = d.map((v) => v / L) as V3;
				a.set(i, [p[0] - u[0] * 2 * h, p[1] - u[1] * 2 * h, p[2] - u[2] * 2 * h], [p[0] + u[0] * h, p[1] + u[1] * h, p[2] + u[2] * h], color);
			});
			a.commit();
			scene.remove(a.group);
			return a.group;
		};

		// ── a straight wire, and field rings around it ──
		const wire = new THREE.Group();
		wire.add(glowTube(new THREE.LineCurve3(new THREE.Vector3(0, Y0, 0), new THREE.Vector3(0, Y1, 0)), { color: 'rose', radius: 0.026, segments: 8 }));
		wire.add(
			heads(
				[-1.75, 0.55, 1.75].map((y) => ({ p: [0, y, 0] as V3, d: [0, 1, 0] as V3 })),
				ivory,
				0.22
			)
		);
		const fieldHeads: { p: V3; d: V3 }[] = [];
		for (const [y, r] of [
			[-1.3, 0.55],
			[-1.3, 1.1],
			[0.95, 0.75],
			[0.95, 1.6],
			[-0.2, 2.1]
		]) {
			wire.add(glowTube(ringCurve(r, y), { color: 'teal', radius: 0.009, closed: true, segments: 120, intensity: 0.65 }));
			for (const deg of [-60, 60, 180]) {
				const a = (deg * Math.PI) / 180;
				fieldHeads.push({ p: [r * Math.cos(a), y, -r * Math.sin(a)], d: [-Math.sin(a), 0, -Math.cos(a)] });
			}
		}
		wire.add(heads(fieldHeads, teal, 0.13));
		scene.add(wire);
		const lblI = label([0.24, 2.0, 0], tex('I'), { className: 'rose' });
		const lblB = label([1.62, 1.2, 0.0], tex('\\mathbf B'), { className: 'teal' });

		// ── a wire bent into a ring, with field lines that link it ──
		const bent = new THREE.Group();
		bent.add(glowTube(ringCurve(RING, 0), { color: 'rose', radius: 0.026, closed: true, segments: 200 }));
		bent.add(
			heads(
				[70, 190, 310].map((deg) => {
					const a = (deg * Math.PI) / 180;
					return { p: [RING * Math.cos(a), 0, -RING * Math.sin(a)] as V3, d: [-Math.sin(a), 0, -Math.cos(a)] as V3 };
				}),
				ivory,
				0.22
			)
		);
		const drawn: FieldLine[] = [1.02, 0.8, 0.58].map((r) => ringLine(r));
		const bentHeads: { p: V3; d: V3 }[] = [];
		const turned = (r: number, y: number, a: number): V3 => [r * Math.cos(a), y, -r * Math.sin(a)];
		for (let k = 0; k < 6; k++) {
			const a = (TAU * (k + 0.5)) / 6;
			for (const line of drawn) {
				const c = new THREE.CatmullRomCurve3(
					line.pts.map(([r, y]) => new THREE.Vector3(...turned(r, y, a))),
					true
				);
				bent.add(glowTube(c, { color: 'teal', radius: 0.008, closed: true, segments: 160, intensity: 0.6, halo: false }));
			}
			// one arrowhead where the outermost line comes down
			const pts = drawn[2].pts;
			const i = pts.reduce((best, q, j) => (q[0] > pts[best][0] ? j : best), 0);
			const p = turned(pts[i][0], pts[i][1], a);
			bentHeads.push({ p, d: [0, -1, 0] });
		}
		bent.add(heads(bentHeads, teal, 0.13));
		scene.add(bent);
		const lblI2 = label(turned(RING + 0.02, 0.24, (190 * Math.PI) / 180), tex('I'), { className: 'rose' });
		const lblB2 = label([0, 1.75, 0], tex('\\mathbf B'), { className: 'teal' });

		// ── the solenoid ──
		const sol = new THREE.Group();
		sol.add(glassMesh(surfaceGeometry(cylinder(0.45, Y1 - Y0), 64, 8), { opacity: 0.35, grid: [16, 0], tint: 'blue', tintMix: 0.3 }));
		for (let k = 0; k < 22; k++) {
			const y = Y0 + 0.15 + ((Y1 - Y0 - 0.3) * k) / 21;
			sol.add(glowTube(ringCurve(0.47, y), { color: 'rose', radius: 0.012, closed: true, segments: 60, halo: false, intensity: 0.75 }));
		}
		const aHeads: { p: V3; d: V3 }[] = [];
		for (const [y, r] of [
			[-1.2, 0.95],
			[0.9, 1.7]
		]) {
			sol.add(glowTube(ringCurve(r, y), { color: 'violet', radius: 0.009, closed: true, segments: 120, intensity: 0.7 }));
			for (const deg of [-60, 60, 180]) {
				const a = (deg * Math.PI) / 180;
				aHeads.push({ p: [r * Math.cos(a), y, -r * Math.sin(a)], d: [-Math.sin(a), 0, -Math.cos(a)] });
			}
		}
		sol.add(heads(aHeads, violet, 0.13));
		scene.add(sol);
		const lblIn = label([0, 2.62, 0], tex(`\\mathbf B \\ne 0 \\text{ ${t('inside', 'درون')}}`), { className: 'teal small' });
		const lblOut = label([1.75, -1.75, 0], tex('\\mathbf B = 0,\\ \\mathbf A = \\tfrac{\\Phi}{2\\pi}\\,d\\theta'), { className: 'violet small' });

		// ── particles carried by the field: B around the wire or the ring; B inside and A outside the solenoid ──
		const N = reducedMotion ? 0 : 420;
		const K = 6;
		const seeds = Array.from({ length: N }, () => ({
			y: Y0 + 0.2 + (Y1 - Y0 - 0.4) * rand(),
			r: 0.3 + 2.1 * Math.sqrt(rand()),
			a: TAU * rand(),
			rin: 0.38 * Math.sqrt(rand()),
			line: Math.floor(12 * rand()),
			from: rand()
		}));
		const lines = Array.from({ length: 12 }, (_, i) => ringLine(0.42 + 0.055 * i, 160));
		const pos = new Float32Array(N * (K - 1) * 2 * 3);
		const col = new Float32Array(N * (K - 1) * 2 * 3);
		const geo = new THREE.BufferGeometry();
		geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
		geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
		const streaks = new THREE.LineSegments(
			geo,
			new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
		);
		streaks.frustumCulled = false;
		scene.add(streaks);

		let current: Source = 'wire';
		function writeParticles(time: number) {
			let li = 0;
			for (let i = 0; i < N; i++) {
				const s = seeds[i];
				const inside = current === 'solenoid' && i % 3 === 0;
				for (let k = 0; k < K - 1; k++) {
					for (const kk of [k, k + 1]) {
						const tt = time - kk * 0.06;
						let x: number, y: number, z: number;
						if (inside) {
							// B inside the solenoid: straight up, wrapping around
							const span = Y1 - Y0;
							y = Y0 + ((((s.y - Y0 + tt * 0.9) % span) + span) % span);
							x = s.rin * Math.cos(s.a);
							z = s.rin * Math.sin(s.a);
						} else if (current === 'ring') {
							const line = lines[s.line];
							const m = line.pts.length;
							const u = (((s.from + (tt * 6) / line.period / TAU) % 1) + 1) % 1;
							const j = Math.floor(u * m);
							const f = u * m - j;
							const p0 = line.pts[j % m];
							const p1 = line.pts[(j + 1) % m];
							const r = p0[0] + f * (p1[0] - p0[0]);
							x = r * Math.cos(s.a);
							y = p0[1] + f * (p1[1] - p0[1]);
							z = -r * Math.sin(s.a);
						} else {
							// circulation with angular speed ∝ 1/r² (field strength ∝ 1/r)
							const w = current === 'wire' ? 1.1 / (s.r * s.r) : 0.55 / (s.r * s.r);
							const a = s.a + tt * w;
							const rr = current === 'solenoid' ? Math.max(0.62, s.r) : s.r;
							x = rr * Math.cos(a);
							y = s.y;
							z = -rr * Math.sin(a);
						}
						pos.set([x, y, z], 3 * li);
						const f = (1 - kk / (K - 1)) * 0.8;
						const c = current === 'solenoid' && !inside ? violet : teal;
						col.set([c.r * f, c.g * f, c.b * f], 3 * li);
						li++;
					}
				}
			}
			geo.attributes.position.needsUpdate = true;
			geo.attributes.color.needsUpdate = true;
		}

		let loopObj: InstanceType<typeof THREE.Group> | null = null;
		const bead = glowPoint([0, 0, 0], { color: 'gold', size: 0.06, halo: 10 });
		scene.add(bead);
		let shown: { m: Source; l: Loop } | null = null;
		function setLoop(m: Source, l: Loop) {
			shown = { m, l };
			if (loopObj) {
				scene.remove(loopObj);
				disposeTree(loopObj);
			}
			const curve = new THREE.CatmullRomCurve3(
				Array.from({ length: 160 }, (_, i) => new THREE.Vector3(...loopPoint(m, l, i / 160))),
				true
			);
			loopObj = glowTube(curve, { color: 'gold', radius: 0.032, closed: true, segments: 400 });
			const n = l === 'twice' ? 10 : l === 'beside' ? 3 : 6;
			loopObj.add(
				heads(
					Array.from({ length: n }, (_, i) => {
						const u = (i + 0.3) / n;
						const p = loopPoint(m, l, u);
						const q = loopPoint(m, l, u + 0.004);
						return { p, d: [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as V3 };
					}),
					ivory,
					0.24
				)
			);
			scene.add(loopObj);
		}

		api = {
			set(m, l) {
				current = m;
				wire.visible = m === 'wire';
				bent.visible = m === 'ring';
				sol.visible = m === 'solenoid';
				lblI.show(m === 'wire');
				lblB.show(m === 'wire');
				lblI2.show(m === 'ring');
				lblB2.show(m === 'ring');
				lblIn.show(m === 'solenoid');
				lblOut.show(m === 'solenoid');
				if (shown?.m !== m || shown.l !== l) setLoop(m, l);
				writeParticles(0);
				bead.position.set(...loopPoint(m, l, 0.15));
				invalidate();
			}
		};
		api.set(mode, loop);
		const dispose = () => {
			unfit();
			api = null;
		};

		if (reducedMotion) return { dispose };
		return {
			update(time: number) {
				writeParticles(time);
				if (shown) bead.position.set(...loopPoint(shown.m, shown.l, (time / 7) % 1));
			},
			dispose
		};
	}

	$effect(() => {
		// read the state first: `api?.` would short-circuit and skip subscribing
		const m = mode;
		const l = loop;
		api?.set(m, l);
	});
	const times = (n: number, unit: string) => (n === 0 ? '0' : n === 1 ? unit : n === -1 ? `-${unit}` : `${n}\\,${unit}`);
	const value = $derived((Math.abs(computed) < 5e-4 ? 0 : computed).toFixed(3));
</script>

<svelte:window bind:innerWidth />

<div class="ampere">
	<Scene3D
		{setup}
		height={innerWidth < 640 ? 400 : 480}
		camera={{ position: [3.6, 3.6, 5.2], target: [0.25, -0.02, 0], fov: 40 }}
		controls={{ autoRotate: false, minPolarAngle: 0.3, maxPolarAngle: 2.5 }}
		label={t(
			'A straight wire with circular magnetic field lines, a ring of wire whose field lines pass through it, or a solenoid with its field trapped inside; and a gold loop that may or may not go around the current.',
			'سیم راستی با خط‌های دایره‌ایِ میدان مغناطیسی، یا سیمی حلقه‌شده که خط‌های میدان از میانش می‌گذرند، یا سیم‌پیچی که میدانش درون آن مانده است؛ و طوقه‌ای طلایی که شاید دور جریان بگردد و شاید نه.'
		)}
	/>
	<Controls>
		<Segmented
			bind:value={mode}
			label={t('The current', 'جریان')}
			options={[
				{ value: 'wire', label: t('Straight wire', 'سیم راست') },
				{ value: 'ring', label: t('Ring of wire', 'سیم حلقه‌شده') },
				{ value: 'solenoid', label: t('Solenoid', 'سیم‌پیچ') }
			]}
		/>
		<Segmented
			bind:value={loop}
			label={t('The loop', 'طوقه')}
			options={[
				{ value: 'once', label: t('Once', 'یک بار') },
				{ value: 'twice', label: t('Twice', 'دو بار') },
				{ value: 'back', label: t('Backwards', 'وارونه') },
				{ value: 'beside', label: t('Beside', 'در کنار') }
			]}
		/>
	</Controls>
	<div class="readout">
		{#if mode === 'solenoid'}
			<div class="eqs">
				<TeX tex={String.raw`\text{${t('phase', 'فاز')}} = \frac{q}{\hbar}\oint_\gamma \mathbf A\cdot d\mathbf l`} />
				<TeX tex={String.raw`= ${value}\;\frac{q}{\hbar}\Phi`} />
				<span class="ui">{t('computed along the loop', 'محاسبه‌شده روی طوقه')}</span>
			</div>
			<p class="note">
				{t(
					'The electron’s path never enters the solenoid, where the magnetic field lives; outside, B = 0. Still, the potential A is not exact there, and the interference pattern shifts by an amount set by how many times the path winds round.',
					isolateMath('مسیر الکترون هرگز به درون سیم‌پیچ، که میدان مغناطیسی آنجاست، نمی‌رود؛ بیرون B = 0 است. با این همه پتانسیلِ A آنجا دقیق نیست، و جابه‌جاییِ طرح تداخل را تعدادِ دورهای مسیر تعیین می‌کند.')
				)}
			</p>
		{:else}
			<div class="eqs">
				<span class="pair">
					<TeX tex={String.raw`\oint_\gamma \mathbf B\cdot d\mathbf l = ${value}\,\mu_0 I`} />
					<span class="ui">{t('computed along the loop', 'محاسبه‌شده روی طوقه')}</span>
				</span>
				<span class="pair">
					<TeX tex={mode === 'ring' ? String.raw`\mu_0 I\cdot\operatorname{lk} = ${times(lk, '\\mu_0 I')}` : String.raw`\mu_0 I\cdot w = ${times(lk, '\\mu_0 I')}`} />
					<span class="ui">{t('predicted', 'پیش‌بینی')}</span>
				</span>
			</div>
			<p class="note">
				{#if mode === 'wire'}
					{t(
						'Outside the wire the field has no curl at all, yet a loop around the wire collects μ₀I each time round, and −μ₀I each time it goes round against the field: the field is closed but not exact.',
						isolateMath('میدان بیرون سیم هیچ کرلی ندارد، و با این همه طوقهٔ دورِ سیم با هر دور μ₀I جمع می‌کند، و اگر خلاف جهت میدان بگردد −μ₀I: میدان بسته است ولی دقیق نیست.')
					)}
				{:else}
					{t(
						'Now the current itself runs in a loop, and the field, added up from every piece of the wire, looks quite different. The integral is still a whole number of μ₀I: the linking number of the two loops.',
						isolateMath('حالا خودِ جریان در یک حلقه می‌گردد و میدان، که از جمعِ سهمِ تکه‌های سیم به دست می‌آید، شکل دیگری دارد. انتگرال باز هم مضرب صحیحی از μ₀I است: عدد پیوندیِ دو طوقه.')
					)}
				{/if}
			</p>
		{/if}
	</div>
</div>

<style>
	.readout {
		padding: 0.8rem 1.2rem 0.4rem;
		border-top: 1px solid var(--line-faint);
	}
	.eqs {
		direction: ltr;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: center;
		gap: 0.2rem 1.8rem;
		font-size: 1.05rem;
	}
	.pair {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: center;
		gap: 0 0.7rem;
	}
	.eqs .ui {
		font-size: 0.74rem;
		color: var(--ink-faint);
	}
	.note {
		margin: 0.5rem auto 0.4rem;
		max-width: 42rem;
		min-height: 4.6em;
		font-size: 0.92rem;
		color: var(--ink-dim);
	}
</style>
