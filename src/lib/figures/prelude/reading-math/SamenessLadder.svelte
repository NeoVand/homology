<script lang="ts">
	// Levels of sameness. Choose a pair of things and see which of =, ≅, ≃ hold
	// between them: whatever passes a strict test passes the looser ones too.
	// The signs := and ∼, which do different jobs, stand apart below.
	// The two things stand side by side in glass; one drag turns both, each about its own centre.
	import type * as THREE_NS from 'three';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Mark from '$lib/components/ui/Mark.svelte';
	import { t } from '$lib/i18n';
	import { renderMathInText, tex } from '$lib/katex/render';
	import { mug } from '$lib/three/everyday';
	import { glassMesh, glowPoint, glowTube } from '$lib/three/materials';
	import { annulus, disk, surfaceGeometry, torus } from '$lib/three/surfaces';
	import { pairs, type ShapeName } from './sameness';

	let pid = $state('mug');
	const all = $derived(pairs());
	const pair = $derived(all.find((p) => p.id === pid) ?? all[0]);
	/** index of the strictest sign that holds; 3 when none does */
	const first = $derived([...pair.holds, true].indexOf(true));

	const rungs = $derived([
		{
			sym: '=',
			name: t('equal', 'برابر'),
			say: t('equals', 'برابر است با'),
			text: t('Literally the same object, perhaps written in two ways.', 'درست همان چیز، که شاید به دو شکل نوشته شده باشد.')
		},
		{
			sym: '\\cong',
			name: t('isomorphic / homeomorphic', 'یک‌ریخت / همسان‌ریخت'),
			say: t('is isomorphic to', 'یک‌ریخت است با'),
			text: t(
				'Matched up perfectly by a reversible map that respects the structure.',
				'نگاشتی وارون‌پذیر که ساختار را نگه می‌دارد، همه‌چیزِ این دو را با هم جفت می‌کند.'
			)
		},
		{
			sym: '\\simeq',
			name: t('homotopy equivalent', 'هم‌ارز هموتوپی'),
			say: t('is homotopy equivalent to', 'هم‌ارز هموتوپی است با'),
			text: t('The same once continuous squashing is allowed as well.', 'یکسان، اگر جمع کردن و له کردنِ پیوسته را هم مجاز بدانیم.')
		}
	]);
	const others = $derived([
		{
			sym: ':=',
			name: t('is defined to be', 'بنا به تعریف برابر است با'),
			text: t(
				'Not a claim at all, but an act of naming: the left side is a new name for the right side.',
				'این اصلاً ادعا نیست، نام‌گذاری است: سمت چپ نام تازه‌ای است برای سمت راست.'
			),
			ex: '\\(f(x) := x^2\\)'
		},
		{
			sym: '\\sim',
			name: t('is equivalent to (under a chosen rule)', 'هم‌ارز است با (طبق قاعده‌ای که برگزیده‌ایم)'),
			text: t(
				'Declared the same by an equivalence relation you choose. The subject of §1.2.',
				'رابطهٔ هم‌ارزی‌ای که خودتان برمی‌گزینید این دو را یکسان اعلام می‌کند. موضوعِ §۱.۲.'
			),
			ex: t('\\(3\\sim7\\) (same parity), \\(\\tfrac12\\sim\\tfrac24\\)', '\\(3\\sim7\\) (هر دو فردند)، \\(\\tfrac12\\sim\\tfrac24\\)')
		}
	]);
	const verdict = $derived(
		first === 3
			? t('None of the three signs may stand here.', 'هیچ‌یک از این سه نماد نمی‌تواند اینجا بنشیند.')
			: t(`The strictest sign that may stand here: “${rungs[first].say}”.`, `سخت‌گیرترین نمادی که می‌تواند اینجا بنشیند: «${rungs[first].say}».`)
	);

	// ── the shapes ──
	const SETS: Partial<Record<ShapeName, string>> = { set12: '\\{1,\\,2\\}', set21: '\\{2,\\,1\\}' };
	let show: ((a: ShapeName, b: ShapeName) => void) | null = null;
	$effect(() => {
		const { a, b } = pair;
		show?.(a, b);
	});

	function setup({ THREE, scene, camera, container, invalidate }: SceneContext) {
		const round = (r: number) => {
			class Round extends THREE.Curve<THREE_NS.Vector3> {
				override getPoint(t: number, p = new THREE.Vector3()) {
					return p.set(r * Math.cos(2 * Math.PI * t), 0, r * Math.sin(2 * Math.PI * t));
				}
			}
			return new Round();
		};
		const ringAt = (r: number, radius: number, intensity = 1, halo = true) =>
			glowTube(round(r), { color: 0xa9c8ff, radius, segments: 160, closed: true, intensity, halo, xray: 0 });
		const glass = { opacity: 0.96, gridStrength: 0.26 };
		const make: Record<Exclude<ShapeName, 'set12' | 'set21'>, () => THREE_NS.Object3D> = {
			mug() {
				const g = new THREE.Group();
				const m = glassMesh(mug().geometry(), { ...glass, grid: [24, 12] });
				m.position.x = -0.42;
				g.add(m);
				g.scale.setScalar(0.96);
				return g;
			},
			doughnut() {
				const g = glassMesh(surfaceGeometry(torus(0.98, 0.46), 160, 64), { ...glass, grid: [36, 14], hue: 0.1 });
				g.rotation.x = 0.16;
				return g;
			},
			ring() {
				const g = new THREE.Group();
				g.add(glassMesh(surfaceGeometry(annulus(0.55, 1.35), 128, 12), { ...glass, grid: [36, 4], hue: 0.08 }));
				g.add(ringAt(0.55, 0.014, 1, false), ringAt(1.35, 0.014, 1, false));
				return g;
			},
			circle: () => ringAt(0.95, 0.036),
			disk() {
				const g = new THREE.Group();
				g.add(glassMesh(surfaceGeometry(disk(1.2), 128, 16), { ...glass, grid: [24, 5], hue: 0.08 }), ringAt(1.2, 0.014, 1, false));
				return g;
			},
			point: () => glowPoint([0, 0, 0], { color: 0xa9c8ff, size: 0.09, halo: 9, xray: 0 })
		};
		// flat shapes lean a little, so that turning them shows
		const lean: Partial<Record<ShapeName, number>> = { ring: 0.2, circle: 0.2, disk: 0.2 };
		const slots = [new THREE.Group(), new THREE.Group()];
		scene.add(...slots);
		const made = new Map<string, THREE_NS.Object3D>();
		const get = (s: ShapeName, side: number) => {
			if (s === 'set12' || s === 'set21') return null;
			const key = s + side;
			let o = made.get(key);
			if (!o) {
				o = new THREE.Group();
				o.add(make[s]());
				o.rotation.z = lean[s] ?? 0;
				slots[side].add(o);
				made.set(key, o);
			}
			return o;
		};
		show = (a, b) => {
			for (const o of made.values()) o.visible = false;
			[a, b].forEach((s, side) => {
				const o = get(s, side);
				if (o) o.visible = true;
			});
			invalidate();
		};
		show(pair.a, pair.b);

		// the camera goes round, and the two shapes keep their places on the plate
		const right = new THREE.Vector3();
		const ahead = new THREE.Vector3();
		const there = new THREE.Vector3();
		const place = () => {
			const halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.length();
			const halfW = halfH * camera.aspect;
			right.setFromMatrixColumn(camera.matrixWorld, 0);
			camera.getWorldDirection(ahead);
			// each shape fits in its half, clear of the sign in the middle
			const size = Math.min(1, (halfW * (0.5 - 56 / container.clientWidth)) / 1.42);
			slots.forEach((g, side) => {
				g.position.copy(right).multiplyScalar((side ? 0.5 : -0.5) * halfW);
				g.scale.setScalar(size);
				// seen as if it stood in the middle, not from the side
				g.quaternion.setFromUnitVectors(ahead, there.copy(g.position).sub(camera.position).normalize());
			});
			return false;
		};
		return {
			update: place,
			dispose() {
				show = null;
			}
		};
	}
</script>

<div class="ladder">
	<div class="pick">
		<Segmented bind:value={pid} options={all.map((p) => ({ value: p.id, label: p.label }))} label={t('Choose a pair', 'یک جفت انتخاب کنید')} />
	</div>
	<div class="stage" class:plain={SETS[pair.a]} dir="ltr">
		<Scene3D
			{setup}
			height={210}
			animate
			camera={{ position: [0, 9.4, 18.6], target: [0, 0, 0], fov: 9 }}
			controls={{ autoRotate: true, autoRotateSpeed: 1.4 }}
			label={t('The two things side by side. Drag to turn them, each about its own centre.', 'دو شیء در کنار هم. بکشید تا بچرخند، هر یک دور مرکز خودش.')}
		>
			<div class="signs">
				<span class="set">{#if SETS[pair.a]}{@html tex(SETS[pair.a]!)}{/if}</span>
				<span class="sign" class:none={first === 3}>{@html tex(first < 3 ? rungs[first].sym : '\\not\\simeq')}</span>
				<span class="set">{#if SETS[pair.b]}{@html tex(SETS[pair.b]!)}{/if}</span>
			</div>
		</Scene3D>
		<div class="names ui">
			<span dir="auto">{pair.names[0]}</span>
			<span dir="auto">{pair.names[1]}</span>
		</div>
	</div>

	<div class="spectrum ui" aria-hidden="true">
		<span>{t('strict', 'سخت‌گیر')}</span>
		<span class="bar"></span>
		<span>{t('loose', 'آسان‌گیر')}</span>
	</div>
	<div class="rungs" aria-live="polite">
		{#each rungs as r, i (r.sym)}
			<div class="rung" class:pass={pair.holds[i]}>
				<div class="top">
					<span class="sym">{@html tex(r.sym)}</span>
					<span class="mark"><Mark ok={pair.holds[i]} size={14} label={pair.holds[i] ? t('yes', 'بله') : t('no', 'نه')} /></span>
				</div>
				<div class="name">{r.name}</div>
				<div class="say ui">{t(`say “${r.say}”`, `بخوانید «${r.say}»`)}</div>
				<p class="text">{r.text}</p>
				<p class="why">{pair.why[i]}</p>
			</div>
		{/each}
	</div>
	<div class="others">
		{#each others as o (o.sym)}
			<div class="other">
				<span class="sym small">{@html tex(o.sym)}</span>
				<div>
					<div class="name">{o.name}</div>
					<p class="text">{o.text} <span class="ex">{@html renderMathInText(o.ex)}</span></p>
				</div>
			</div>
		{/each}
	</div>
</div>

<style>
	.ladder {
		padding: 1rem 1.1rem 1.1rem;
	}
	.pick {
		display: flex;
		justify-content: center;
		margin-bottom: 0.9rem;
	}
	/* two sets are only written down: nothing to turn */
	.stage.plain :global(.tools) {
		display: none;
	}
	.signs {
		position: absolute;
		inset: 0;
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		justify-items: center;
		color: var(--ink-bright);
		pointer-events: none !important;
	}
	.set {
		font-size: 2rem;
	}
	.sign {
		font-size: 2.9rem;
		line-height: 1;
		color: var(--gold-bright);
	}
	.sign.none {
		color: var(--rose);
	}
	.names {
		display: grid;
		grid-template-columns: 1fr 1fr;
		margin-top: 0.3rem;
		text-align: center;
		font-size: 0.86rem;
		color: var(--ink-dim);
	}
	@container figure (max-width: 34rem) {
		.set {
			font-size: 1.6rem;
		}
		.sign {
			font-size: 2.2rem;
		}
	}
	.spectrum {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		font-size: 0.68rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--ink-faint);
		margin: 1.1rem 0.4rem 0.7rem;
	}
	.bar {
		flex: 1;
		height: 3px;
		border-radius: 3px;
		background: linear-gradient(90deg, var(--gold-bright), var(--teal), var(--violet));
		box-shadow: 0 0 12px rgba(164, 147, 255, 0.35);
	}
	.bar:dir(rtl) {
		background: linear-gradient(270deg, var(--gold-bright), var(--teal), var(--violet));
	}
	.rungs {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.6rem;
	}
	.rung {
		padding: 0.8rem 0.9rem 0.7rem;
		border-radius: 12px;
		border: 1px solid var(--line-faint);
		background: rgba(255, 255, 255, 0.02);
		transition:
			border-color 0.3s var(--ease),
			background 0.3s var(--ease);
	}
	.rung.pass {
		border-color: rgba(132, 217, 162, 0.55);
		background: rgba(132, 217, 162, 0.07);
	}
	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.sym {
		font-size: 2.1rem;
		color: var(--gold-bright);
		line-height: 1;
	}
	.rung:not(.pass) .sym {
		color: var(--ink-faint);
	}
	.sym.small {
		font-size: 1.6rem;
		min-width: 2.6rem;
	}
	.mark {
		display: grid;
		place-items: center;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 50%;
		background: var(--rose);
		color: #1a0d14;
	}
	.pass .mark {
		background: var(--green);
		color: #07140c;
	}
	.name {
		margin-top: 0.4rem;
		font-family: var(--font-elegant);
		font-size: 1.12rem;
		font-weight: 600;
		line-height: 1.25;
		color: var(--ink-bright);
	}
	.say {
		font-size: 0.74rem;
		color: var(--gold);
		letter-spacing: 0.03em;
	}
	.text {
		margin: 0.35rem 0 0.25rem !important;
		font-size: 0.88rem;
		line-height: 1.45;
		color: var(--ink-dim);
	}
	.why {
		margin: 0.45rem 0 0 !important;
		padding-top: 0.45rem;
		border-top: 1px solid var(--line-faint);
		font-size: 0.88rem;
		line-height: 1.45;
		color: var(--ink);
	}
	.ex {
		white-space: nowrap;
		color: var(--ink);
	}
	.others {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.6rem;
		margin-top: 0.7rem;
	}
	.other {
		display: flex;
		gap: 0.8rem;
		align-items: flex-start;
		padding: 0.7rem 0.9rem;
		border-radius: 12px;
		border: 1px dashed var(--line);
		background: rgba(116, 169, 255, 0.03);
	}
	.other .name {
		margin-top: 0;
	}
	@container figure (max-width: 34rem) {
		.rungs,
		.others {
			grid-template-columns: 1fr;
		}
		/* on a phone each rung is a row: sign and verdict beside the words */
		.rung {
			display: grid;
			grid-template-columns: 3.2rem 1fr;
			column-gap: 0.7rem;
			padding: 0.7rem 0.8rem;
		}
		.top {
			grid-row: 1 / span 4;
			flex-direction: column;
			justify-content: flex-start;
			gap: 0.7rem;
			padding-top: 0.2rem;
		}
		.name {
			margin-top: 0;
		}
	}
</style>
