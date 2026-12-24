<script lang="ts">
	// Figure: a hairy sphere and a hairy torus, combed along tangent vector fields. Where a field
	// vanishes the hair stands up. On the sphere there is always such a place, and the indices of the
	// zeros add up to 2; on the torus the hair can lie flat everywhere, and any zeros that do appear
	// have indices adding up to 0.
	import Scene3D, { type LabelHandle, type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { glowPoint } from '$lib/three/materials';
	import { sphere, surfaceGeometry, torus } from '$lib/three/surfaces';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';
	import { num, t } from '$lib/i18n';
	import type { Group, Vector3 } from 'three';
	import { isSphere, normalAt, RS, RT, rt, zeros, type Field, type ZeroType } from './comb';
	import { Hair, scalp } from './hair';

	let surface = $state<'sphere' | 'torus'>('sphere');
	let onSphere = $state<Field>('spin');
	let onTorus = $state<Field>('around');
	const field = $derived(surface === 'sphere' ? onSphere : onTorus);

	const hue = (index: number) => (index === 1 ? 'gold' : index === -1 ? 'teal' : 'rose');
	const signed = (k: number) => (k > 0 ? '+' : '−') + Math.abs(k);

	let api: { set(f: Field): void; look(p: [number, number, number]): void } | null = null;

	function setup(ctx: SceneContext) {
		const { scene, THREE, camera, controls, reducedMotion, label, invalidate, onFrame } = ctx;
		const ball = new THREE.Group();
		const ring = new THREE.Group();
		scene.add(ball, ring);
		ball.add(scalp(surfaceGeometry(sphere(RS * 0.997), 96, 48)));
		ring.add(scalp(surfaceGeometry(torus(RT, rt * 0.99), 140, 48)));
		const start = { ball: isSphere(field) ? field : 'spin', ring: isSphere(field) ? 'around' : field } as const;
		const hair = {
			ball: new Hair(start.ball, 9000, 0.27, !reducedMotion),
			ring: new Hair(start.ring, 12000, 0.23, !reducedMotion)
		};
		ball.add(hair.ball.mesh);
		ring.add(hair.ring.mesh);

		let marks: Group | null = null;
		const chips: LabelHandle[] = [];
		const shown = { ball: start.ball as Field, ring: start.ring as Field };
		let mix = 1;

		function mark(f: Field) {
			if (marks) {
				scene.remove(marks);
				marks.traverse((o) => (o as unknown as { geometry?: { dispose(): void } }).geometry?.dispose());
			}
			for (const c of chips) c.remove();
			chips.length = 0;
			marks = new THREE.Group();
			const many = zeros[f].length > 6;
			for (const z of zeros[f]) {
				const p = new THREE.Vector3(...z.p);
				const n = new THREE.Vector3(...normalAt(f, z.p));
				marks.add(glowPoint(p.clone().addScaledVector(n, 0.03), { color: hue(z.index), size: many ? 0.035 : 0.045, halo: many ? 5 : 7, xray: 0 }));
				const el = `<span class="cb-z ${many ? 'cb-many' : ''}" style="color:var(--${hue(z.index)})">${signed(z.index)}</span>`;
				chips.push(label(p.clone().addScaledVector(n, many ? 0.2 : 0.4), el, { normal: n }));
			}
			scene.add(marks);
		}

		function set(f: Field) {
			const side = isSphere(f) ? 'ball' : 'ring';
			ball.visible = side === 'ball';
			ring.visible = side === 'ring';
			if (shown[side] !== f) {
				shown[side] = f;
				hair[side].set(f);
				mix = reducedMotion ? 1 : 0;
				hair[side].progress(mix);
			}
			mark(f);
			invalidate();
		}

		const unfit = fitCamera(ctx, 1.4, 0.8);
		const centre = controls?.target.clone() ?? new THREE.Vector3();

		// turning the picture until a chosen zero faces the reader
		let turn: { a: Vector3; b: Vector3; s: number } | null = null;
		function look(p: [number, number, number]) {
			const f = isSphere(field) ? shown.ball : shown.ring;
			const n = new THREE.Vector3(...normalAt(f, p));
			const from = camera.position.clone().sub(centre);
			const flat = new THREE.Vector3(from.x, 0, from.z).normalize();
			const to = n.clone();
			// tip the poles a little towards the reader; look down into the hole of the torus
			if (Math.abs(n.y) > 0.9) to.addScaledVector(flat, 0.5);
			else if (!isSphere(f) && Math.hypot(p[0], p[2]) < RT) to.set(n.x, 0.85, n.z);
			else to.y += 0.3;
			turn = { a: from, b: to.setLength(from.length()), s: reducedMotion ? 1 : 0 };
			if (reducedMotion) place();
			invalidate();
		}
		const A = new THREE.Spherical();
		const B = new THREE.Spherical();
		function place() {
			if (!turn) return;
			const e = turn.s * turn.s * (3 - 2 * turn.s);
			A.setFromVector3(turn.a);
			B.setFromVector3(turn.b);
			let d = B.theta - A.theta;
			if (d > Math.PI) d -= 2 * Math.PI;
			if (d < -Math.PI) d += 2 * Math.PI;
			camera.position.setFromSphericalCoords(A.radius, A.phi + (B.phi - A.phi) * e, A.theta + d * e).add(centre);
			camera.lookAt(centre);
			controls?.update();
			if (turn.s >= 1) turn = null;
		}

		set(field);
		api = { set, look };
		// a hand on the picture ends the automatic turn
		const grab = () => (turn = null);
		ctx.canvas.addEventListener('pointerdown', grab);

		const off = onFrame((_, dt) => {
			let busy = false;
			if (mix < 1) {
				mix = Math.min(1, mix + dt / 1.5);
				hair[isSphere(field) ? 'ball' : 'ring'].progress(mix);
				busy = true;
			}
			if (turn) {
				turn.s = Math.min(1, turn.s + dt / 1.3);
				place();
				busy = true;
			}
			return busy;
		});
		return {
			dispose() {
				off();
				unfit();
				api = null;
				ctx.canvas.removeEventListener('pointerdown', grab);
				for (const c of chips) c.remove();
			}
		};
	}

	$effect(() => {
		const f = field;
		api?.set(f);
	});

	// ── what the readout says ──
	const names = (z: ZeroType, n: number): string => {
		const en: Record<ZeroType, [string, string]> = {
			source: ['source', 'sources'],
			sink: ['sink', 'sinks'],
			centre: ['centre', 'centres'],
			saddle: ['saddle', 'saddles'],
			dipole: ['dipole', 'dipoles']
		};
		const fa: Record<ZeroType, string> = { source: 'چشمه', sink: 'چاه', centre: 'مرکز', saddle: 'زین', dipole: 'دوقطبی' };
		return t(en[z][n === 1 ? 0 : 1], fa[z]);
	};
	const groups = $derived.by(() => {
		const out: { type: ZeroType; index: number; at: [number, number, number][] }[] = [];
		for (const z of zeros[field]) {
			const g = out.find((o) => o.type === z.type);
			if (g) g.at.push(z.p);
			else out.push({ type: z.type, index: z.index, at: [z.p] });
		}
		return out;
	});
	let turnTo = 0;
	function show(at: [number, number, number][]) {
		turnTo += 1;
		api?.look(at[turnTo % at.length]);
	}
	const total = $derived(zeros[field].reduce((s, z) => s + z.index, 0));
	const sum = $derived(
		groups
			.map((g, i) => {
				const n = g.at.length * Math.abs(g.index);
				const few = zeros[field].length <= 6;
				const one = few ? Array.from({ length: g.at.length }, () => Math.abs(g.index)).join(g.index < 0 ? ' - ' : ' + ') : String(n);
				return (i ? (g.index < 0 ? ' - ' : ' + ') : g.index < 0 ? '-' : '') + one;
			})
			.join('')
	);
</script>

<Scene3D
	{setup}
	height={450}
	animate
	camera={{ position: [0, 2.75, 4.75], target: [0, 0.12, 0], fov: 37 }}
	controls={{ autoRotate: true, autoRotateSpeed: 0.4 }}
	label={t(
		'A ball or a ring covered in golden hair, combed along a tangent vector field. Where the field is zero the hair stands on end, and the place is marked with its index.',
		'توپ یا چنبره‌ای پوشیده از موی طلایی که در امتدادِ میدانی برداری و مماس شانه شده است. هر جا میدان صفر است مو سیخ می‌ایستد و شاخصِ آن نقطه کنارش نوشته شده است.'
	)}
/>

<div class="readout ui" aria-live="polite">
	<div class="zeros">
		{#if groups.length}
			<span>{t('Zeros:', 'صفرها:')}</span>
			{#each groups as g (g.type)}
				<button type="button" style="--c:var(--{hue(g.index)})" onclick={() => show(g.at)} title={t('Turn the picture to show it', 'چرخاندن شکل تا دیده شود')}>
					{num(g.at.length)}
					{names(g.type, g.at.length)}
					<b dir="ltr">{signed(g.index)}</b>
				</button>
			{/each}
			<span class="tip">{t('press one to turn it towards you', 'یکی را بزنید تا رو به شما بچرخد')}</span>
		{:else}
			<span>{t('No zeros at all: the hair lies flat everywhere.', 'هیچ صفری نیست: مو همه‌جا خوابیده است.')}</span>
		{/if}
	</div>
	<div class="sum">
		{t('Sum of the indices:', 'مجموع شاخص‌ها:')}
		<TeX tex={`${groups.length > 1 || zeros[field].length > 1 ? `${sum} = ` : ''}${total} = \\chi(${isSphere(field) ? 'S^2' : 'T^2'})`} />
	</div>
</div>

<Controls>
	<Segmented
		bind:value={surface}
		label={t('Surface', 'رویه')}
		options={[
			{ value: 'sphere', label: t('Sphere', 'کره') },
			{ value: 'torus', label: t('Torus', 'چنبره') }
		]}
	/>
	{#if surface === 'sphere'}
		<Segmented
			bind:value={onSphere}
			label={t('Vector field', 'میدان برداری')}
			options={[
				{ value: 'spin', label: t('Spin', 'چرخش') },
				{ value: 'flow', label: t('Pole to pole', 'قطب به قطب') },
				{ value: 'dipole', label: t('One cowlick', 'یک گرداب') },
				{ value: 'octa', label: t('Twenty-six zeros', 'بیست‌وشش صفر') }
			]}
		/>
	{:else}
		<Segmented
			bind:value={onTorus}
			label={t('Vector field', 'میدان برداری')}
			options={[
				{ value: 'around', label: t('Around the hole', 'به دور حفره') },
				{ value: 'wind', label: t('A steady wind', 'بادی یکنواخت') }
			]}
		/>
	{/if}
</Controls>

<style>
	.readout {
		padding: 0.55rem 1.2rem 0.75rem;
		font-size: 0.84rem;
		display: grid;
		gap: 0.45rem;
		color: var(--ink);
	}
	.zeros {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem 0.55rem;
		min-height: 1.9rem;
	}
	.zeros button {
		font: inherit;
		color: var(--ink-bright);
		padding: 0.18rem 0.65rem;
		border-radius: 999px;
		border: 1px solid color-mix(in srgb, var(--c) 55%, transparent);
		background: color-mix(in srgb, var(--c) 9%, transparent);
		cursor: pointer;
		transition: background 0.2s;
	}
	.zeros button:hover,
	.zeros button:focus-visible {
		background: color-mix(in srgb, var(--c) 24%, transparent);
	}
	.zeros b {
		color: var(--c);
		unicode-bidi: isolate;
	}
	.tip {
		color: var(--ink-faint);
		font-size: 0.76rem;
	}
	.sum {
		color: var(--ink-bright);
	}
	:global(.cb-z) {
		display: inline-block;
		direction: ltr;
		padding: 0.05rem 0.45rem;
		border-radius: 999px;
		font-family: 'Inter Variable', var(--font-ui); /* always Latin digits */
		font-size: 0.82rem;
		font-weight: 700;
		background: rgba(6, 10, 20, 0.85);
		border: 1px solid currentColor;
	}
	:global(.cb-z.cb-many) {
		font-size: 0.66rem;
		padding: 0 0.3rem;
	}
</style>
