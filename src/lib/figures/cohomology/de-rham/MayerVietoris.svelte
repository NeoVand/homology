<script lang="ts">
	// Figure: Mayer–Vietoris for the circle, seen as a gluing problem. The circle
	// lies on the floor; over each of two overlapping arcs U (the back) and V (the
	// front) one 1-form ω has a potential, drawn as a ramp. Over the two overlaps
	// W₁, W₂ the ramps differ by constants c₁, c₂. Raising the ramp over V moves
	// both gaps together, so c₂ − c₁, which is ∮ω, is the obstruction to a single
	// potential. Below the picture stands the exact sequence that says the same.
	import type * as THREE_NS from 'three';
	import Scene3D, { type LabelHandle, type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isFa, isolateMath, t } from '$lib/i18n';
	import { tex } from '$lib/katex/render';
	import { faceMaterial, glowCore, glowPoint, glowTube } from '$lib/three/materials';
	import { curveOf } from '$lib/three/surfaces';
	import { ARC_U, ARC_V, circleForms, jumps, potU, potV, type CircleForm } from './derham';

	let form = $state<CircleForm>('angle');
	let b = $state(0);
	const gaps = $derived(jumps(form, 0, b));
	const closed = $derived(gaps.map((g) => Math.abs(g) < 1e-9));
	const turn = $derived(gaps[1] - gaps[0]);

	// ── the scene: the circle lies on the floor, heights are in whole turns ──
	const R = 2.05;
	const UP = 1.02; // height of one whole turn
	const BASE = 1.05; // the floor stands for this many turns below 0
	const rad = Math.PI / 180;
	let cw = $state(800);
	const narrow = $derived(cw < 560);
	let draw: (() => void) | null = null;
	$effect(() => {
		void [form, b];
		draw?.();
	});

	function setup({ THREE, scene, camera, label, invalidate }: SceneContext) {
		/** the point above the angle `deg` (degrees), at height h (turns); 90° is at the back */
		const at = (deg: number, h: number, p = new THREE.Vector3(), r = R) => p.set(r * Math.cos(deg * rad), (h + BASE) * UP - 1.12, -r * Math.sin(deg * rad));
		const along = (a0: number, a1: number, f: (deg: number) => number, r = R) => curveOf((s, p) => at(a0 + (a1 - a0) * s, f(a0 + (a1 - a0) * s), p, r));
		const flat = () => -BASE;

		// the floor, the circle, and the two overlaps
		const floor = new THREE.Mesh(new THREE.CircleGeometry(R, 96).rotateX(-Math.PI / 2), faceMaterial('blue', 0.06));
		floor.position.y = at(0, -BASE).y - 0.004;
		floor.renderOrder = -1;
		scene.add(floor, glowTube(along(0, 360, flat), { color: 0xc9c2b0, radius: 0.014, closed: true, halo: false, intensity: 0.7 }));
		for (const [a0, a1] of [
			[145, 215],
			[-35, 35]
		])
			scene.add(glowTube(along(a0, a1, flat), { color: 'violet', radius: 0.042, segments: 60 }));

		// the ramps: a translucent wall from the floor up to the potential, its edge a glowing curve. Over a closed gap
		// the two curves are one and the same; the one of V is a little thicker, so that it covers the other cleanly
		const N = 90;
		const ramps = [
			{ arc: ARC_U, posts: [36, 54, 72, 90, 108, 126, 144], colour: 'goldBright' as const, radius: 0.034, f: (d: number) => potU(form, d) },
			{ arc: ARC_V, posts: [216, 234, 252, 270, 288, 306, 324], colour: 'teal' as const, radius: 0.038, f: (d: number) => potV(form, d, b) }
		].map((r) => {
			const wall = new THREE.PlaneGeometry(1, 1, N, 1);
			const mesh = new THREE.Mesh(wall, faceMaterial(r.colour, 0.15));
			mesh.frustumCulled = false;
			const posts = [r.arc[0], ...r.posts, r.arc[1]];
			const lines = new THREE.BufferGeometry();
			lines.setAttribute('position', new THREE.BufferAttribute(new Float32Array(posts.length * 6), 3));
			const m = new THREE.LineBasicMaterial({ color: (mesh.material as THREE_NS.MeshBasicMaterial).color, transparent: true, opacity: 0.34, depthWrite: false });
			const seg = new THREE.LineSegments(lines, m);
			seg.frustumCulled = false;
			const top = new THREE.Group();
			scene.add(mesh, seg, top);
			return { ...r, wall, posts, lines, top };
		});
		// what is thrown away and drawn again: the top edges and the marks of the gaps
		const marks = new THREE.Group();
		scene.add(marks);
		const empty = (g: THREE_NS.Group) => {
			g.traverse((o) => {
				const m = o as THREE_NS.Mesh;
				m.geometry?.dispose?.();
				(m.material as THREE_NS.Material | undefined)?.dispose?.();
			});
			g.clear();
		};
		const names = {
			U: label([0, 0, 0], tex('U'), { className: 'gold big' }),
			V: label([0, 0, 0], tex('V'), { className: 'teal big' }),
			W1: label(at(180, -BASE, undefined, R + (narrow ? 0.52 : 0.36)), tex('W_1'), { className: 'violet' }),
			W2: label(at(0, -BASE, undefined, R + (narrow ? 0.52 : 0.36)), tex('W_2'), { className: 'violet' })
		};
		const cs: LabelHandle[] = [0, 1].map(() => label([0, 0, 0], '', { className: 'violet' }));
		const rings: THREE_NS.Object3D[] = [];
		const p = new THREE.Vector3();

		draw = () => {
			for (const r of ramps) {
				const pos = r.wall.attributes.position;
				for (let i = 0; i <= N; i++) {
					const d = r.arc[0] + ((r.arc[1] - r.arc[0]) * i) / N;
					at(d, r.f(d), p);
					pos.setXYZ(i, p.x, p.y, p.z);
					at(d, -BASE, p);
					pos.setXYZ(N + 1 + i, p.x, p.y, p.z);
				}
				pos.needsUpdate = true;
				const lp = r.lines.attributes.position;
				r.posts.forEach((d, i) => {
					at(d, -BASE, p);
					lp.setXYZ(2 * i, p.x, p.y, p.z);
					at(d, r.f(d), p);
					lp.setXYZ(2 * i + 1, p.x, p.y, p.z);
				});
				lp.needsUpdate = true;
				empty(r.top);
				r.top.add(glowTube(along(r.arc[0], r.arc[1], r.f), { color: r.colour, radius: r.radius, segments: 120 }));
			}
			at(90, potU(form, 90), names.U.position).y += 0.27;
			at(270, potV(form, 270, b), names.V.position).y += 0.27;

			// the gap over W₁ stands at the angle 180° (the far left), the one over W₂ at 0°
			empty(marks);
			rings.length = 0;
			[
				[180, potU(form, 180), potV(form, 180, b)],
				[0, potU(form, 0), potV(form, 360, b)]
			].forEach(([d, h0, h1], i) => {
				if (closed[i]) {
					const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.018, 10, 40), glowCore('green', 1.1));
					ring.renderOrder = 12;
					at(d, h0, ring.position);
					marks.add(ring);
					rings.push(ring);
				} else {
					for (const h of [h0, h1]) marks.add(glowPoint(at(d, h), { color: 'violet', size: 0.05, halo: 5 }));
					const n = Math.max(1, Math.round((Math.abs(h1 - h0) * UP) / 0.085));
					for (let k = 1; k < n; k++) {
						const bead = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), glowCore('violet', 1.1));
						at(d, h0 + ((h1 - h0) * k) / n, bead.position);
						marks.add(bead);
					}
				}
				at(d, (h0 + h1) / 2, cs[i].position, R + (narrow ? 0.78 : 0.52));
				cs[i].set(tex(`c_${i + 1} = ${val(gaps[i])}`));
				cs[i].el.style.color = closed[i] ? 'var(--green)' : '';
			});
			invalidate();
		};
		draw();
		return {
			update() {
				for (const r of rings) r.quaternion.copy(camera.quaternion);
				return false;
			},
			dispose() {
				draw = null;
			}
		};
	}

	const val = (v: number) => {
		const r = Math.round(v * 100) / 100;
		return r === 0 ? '0' : r > 0 ? `+${r}` : `${r}`;
	};

	// the sequence, one card per group
	const cards = $derived([
		{
			tex: String.raw`H^0(S^1)`,
			dim: '1',
			what: t('one constant, the same all the way round', 'یک عددِ ثابت، در همه‌جای دایره یکی')
		},
		{
			tex: String.raw`H^0(U)\oplus H^0(V)`,
			dim: '2',
			what: t('a constant a added to the ramp over U, and b to the ramp over V', isolateMath('عددِ a که به سطح شیب‌دارِ روی U اضافه می‌شود، و b که به سطحِ روی V'))
		},
		{
			tex: String.raw`H^0(U\cap V)`,
			dim: '2',
			what: t('the change of the two gaps: always (b\u00a0−\u00a0a, b\u00a0−\u00a0a)', isolateMath('تغییرِ دو شکاف: همیشه (b\u00a0−\u00a0a, b\u00a0−\u00a0a)'))
		},
		{
			tex: String.raw`H^1(S^1)`,
			dim: '1',
			tone: 'rose',
			what: t('what no such change can touch: c₂\u00a0−\u00a0c₁', isolateMath('چیزی که با این کارها عوض نمی‌شود: c₂\u00a0−\u00a0c₁'))
		}
	]);
</script>

<div class="mv" bind:clientWidth={cw}>
	{#key narrow}
		<Scene3D
			{setup}
			height={narrow ? 290 : 410}
			animate
			camera={{ position: narrow ? [0, 5.7, 16.4] : [0, 4.1, 11.8], target: [0, -0.02, 0], fov: 21 }}
			controls={{ autoRotate: false, minPolarAngle: 0.25, maxPolarAngle: 1.5 }}
			label={t(
				'A circle on the floor covered by two arcs U and V. Above each arc stands a ramp, a potential of the same 1-form. Over the two overlaps the ramps differ by constant gaps c1 and c2.',
				isolateMath('دایره‌ای روی زمین که دو کمانِ U و V آن را پوشانده‌اند. بالای هر کمان یک سطح شیب‌دار هست: پتانسیلی از همان ۱-فرم. بالای دو هم‌پوشانی، فاصلهٔ دو سطح ثابت است: شکاف‌های c₁ و c₂.')
			)}
		/>
	{/key}

	<Controls>
		<Segmented
			bind:value={form}
			label={t('The 1-form', '۱-فرم')}
			options={[
				{ value: 'angle', label: 'dθ' },
				{ value: 'cos', label: 'cos θ dθ' },
				{ value: 'both', label: '\u2066(1 + cos θ) dθ\u2069' }
			]}
		/>
		<Slider
			bind:value={b}
			min={-1.2}
			max={0.2}
			step={0.05}
			label={t('Raise the ramp over V', isolateMath('سطحِ روی V را بالا و پایین ببرید'))}
			format={(v) => (Math.abs(v) < 1e-9 ? '0' : v.toFixed(2).replace('-', '−'))}
		/>
	</Controls>

	<div class="readout">
		<div class="eq">
			<TeX tex={String.raw`c_2 - c_1 = ${val(turn).replace('+', '')} = \frac{1}{2\pi}\oint ${circleForms[form].tex}`} />
		</div>
		<div class="btns">
			<Button variant="subtle" onclick={() => (b = 0)}>{t('Close the gap over W₁', isolateMath('شکافِ روی W₁ را ببندید'))}</Button>
			<Button variant="subtle" onclick={() => (b = +(-potV(form, 360) + potU(form, 0)).toFixed(6) + 0)}>{t('Close the gap over W₂', isolateMath('شکافِ روی W₂ را ببندید'))}</Button>
		</div>
		<p class="note" class:good={closed[0] && closed[1]}>
			{#if closed[0] && closed[1]}
				{t(
					'Both gaps are closed: the two ramps join into one potential on the whole circle. The form is exact.',
					'هر دو شکاف بسته شد: دو سطح به هم وصل شدند و یک پتانسیل روی کلِ دایره ساختند. فرم دقیق است.'
				)}
			{:else if Math.abs(turn) < 1e-9}
				{t(
					'The two gaps are equal, so one lift of the ramp over V closes both.',
					isolateMath('دو شکاف هم‌اندازه‌اند، پس با یک بار جابه‌جا کردنِ سطحِ روی V هر دو بسته می‌شوند.')
				)}
			{:else if closed[0] || closed[1]}
				{t(
					'One gap is closed, and the other is a whole turn. They move together, so they never close at once: this form has no potential on the circle.',
					'یک شکاف بسته شد، ولی آن یکی یک دورِ کامل است. این دو همیشه با هم عوض می‌شوند، پس هیچ‌وقت هر دو بسته نمی‌شوند: این فرم روی دایره پتانسیل ندارد.'
				)}
			{:else}
				{t(
					'Heights are in whole turns. Raising the ramp changes both gaps by the same amount; their difference stays.',
					'واحدِ ارتفاع‌ها یک دورِ کامل است. سطح را که بالا ببرید، هر دو شکاف به یک اندازه عوض می‌شوند و اختلافشان همان که بود می‌ماند.'
				)}
			{/if}
		</p>
	</div>

	<div class="seq" role="list" aria-label={t('The Mayer–Vietoris sequence of the circle', 'دنبالهٔ مایر–ویتوریسِ دایره')}>
		{#each cards as c, i (i)}
			<div class="arrow" aria-hidden="true">
				<span class="across"><TeX tex={i === 0 ? String.raw`0\to` : i === 3 ? String.raw`\xrightarrow{\ \delta\ }` : String.raw`\longrightarrow`} /></span>
				<span class="down"><TeX tex={i === 0 ? String.raw`0\ \downarrow` : i === 3 ? String.raw`\downarrow\ \delta` : String.raw`\downarrow`} /></span>
			</div>
			<div class="card {c.tone ?? ''}" role="listitem">
				<div class="gd">
					<span class="g"><TeX tex={c.tex} /></span>
					<span class="d"><TeX tex={String.raw`\cong ${c.dim === '1' ? String.raw`\R` : String.raw`\R^2`}`} /></span>
				</div>
				<p class="ui" dir={isFa() ? 'rtl' : 'ltr'}>{c.what}</p>
			</div>
		{/each}
		<div class="arrow" aria-hidden="true">
			<span class="across"><TeX tex={String.raw`\to 0`} /></span>
			<span class="down"><TeX tex={String.raw`\downarrow\ 0`} /></span>
		</div>
	</div>
	<p class="sum"><TeX tex="1 - 2 + 2 - 1 = 0" /><TeX tex={String.raw`\dim H^1_{\dR}(S^1) = 2 - 1 = 1`} /></p>
</div>

<style>
	.mv :global(.lbl3d.big) {
		font-size: 1.3rem;
	}
	.readout {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		gap: 0.4rem 1.6rem;
		padding: 0.8rem 1.2rem 0.3rem;
		border-top: 1px solid var(--line-faint);
	}
	.eq {
		font-size: 1.05rem;
		color: var(--rose);
		overflow-x: auto;
	}
	.btns {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 0.8rem;
		justify-content: flex-end;
	}
	.note {
		grid-column: 1 / -1;
		min-height: 3.1em;
		margin: 0.1rem 0 0.3rem;
		font-size: 0.92rem;
		color: var(--ink-dim);
	}
	.note.good {
		color: var(--green);
	}
	.seq {
		direction: ltr;
		display: flex;
		align-items: stretch;
		justify-content: center;
		gap: 0.35rem;
		padding: 0.9rem 1rem 0.2rem;
		border-top: 1px solid var(--line-faint);
	}
	.arrow {
		align-self: center;
		flex: none;
		color: var(--ink-faint);
		font-size: 0.95rem;
	}
	.down {
		display: none;
	}
	.card {
		flex: 1 1 0;
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
		padding: 0.55rem 0.5rem;
		border: 1px solid var(--line-faint);
		border-radius: 0.6rem;
		background: rgba(255, 255, 255, 0.02);
		text-align: center;
	}
	.card.rose {
		border-color: rgba(242, 141, 182, 0.45);
	}
	.gd {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
	}
	.g {
		color: var(--ink-bright);
		font-size: 0.98rem;
		white-space: nowrap;
	}
	.d {
		color: var(--gold-bright);
		font-size: 0.98rem;
	}
	.card.rose .g,
	.card.rose .d {
		color: var(--rose);
	}
	.card p {
		margin: 0.15rem 0 0;
		font-size: 0.72rem;
		line-height: 1.45;
		color: var(--ink-dim);
	}
	.sum {
		direction: ltr;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.2rem 2.2rem;
		margin: 0.5rem 0 0.7rem;
		padding-inline: 1.4rem;
		color: var(--ink-dim);
		font-size: 0.98rem;
		overflow-x: auto;
	}
	@container figure (max-width: 640px) {
		.readout {
			grid-template-columns: 1fr;
		}
		.btns {
			justify-content: flex-start;
		}
		.seq {
			flex-direction: column;
			align-items: center;
			gap: 0.25rem;
		}
		.card {
			flex: none;
			width: min(20rem, 100%);
			gap: 0;
			padding: 0.35rem 0.6rem;
		}
		.gd {
			flex-direction: row;
			gap: 0.4rem;
		}
		.across {
			display: none;
		}
		.down {
			display: inline;
		}
	}
</style>
