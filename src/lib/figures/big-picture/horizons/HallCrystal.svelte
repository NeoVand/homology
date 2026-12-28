<script lang="ts">
	// Figure: the quantum Hall effect, from the first film. A sheet of crystal in a magnetic field: inside, the electrons go round
	// in circles; at the rim they skip along, all the same way round. Beside it the Hall conductance, which climbs in steps while
	// the field is weakened. The drawing is a sketch; the ways of the electrons are worked out in hall.ts.
	import { t } from '$lib/i18n';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { Lines, pixelsPerUnit } from '$lib/three/lines';
	import { color, glowTube } from '$lib/three/materials';
	import { corners, honeycomb, middles, radius, ROUND, Skipper, staircase } from './hall';

	/** how far the field has been weakened, 0 … 1 */
	let weak = $state(0.32);
	/** n·h/(e·B): how many electrons there are for every quantum of the field */
	const x = $derived(0.35 + 3 * weak);

	let wake: (() => void) | null = null;

	const TAU = Math.PI * 2;
	/** how fast an electron runs, inside and at the rim alike */
	const SPEED = 0.34;
	/** a trail inside, and one at the rim: so many short pieces, so long */
	const [IN, OUT] = [18, 40];
	const [TRAIL, WAKE] = [0.34, 0.56];

	function setup(ctx: SceneContext) {
		const { scene, THREE, camera, container, controls, invalidate, onFrame, beforeRender, reducedMotion } = ctx;
		const unfit = fitCamera(ctx, 1.05, 0.9);
		const sheet = new THREE.Group();
		sheet.rotation.x = -Math.PI / 2; // (flat, its upper side up)
		scene.add(sheet);
		const [p, q] = [new THREE.Vector3(), new THREE.Vector3()];

		const bonds = honeycomb();
		const net = new Lines(bonds.length, { color: 'blue', width: 0.009, opacity: 0.4, order: 2 });
		bonds.forEach(([a, b], i) => net.set(i, p.set(a[0], a[1], 0), q.set(b[0], b[1], 0)));
		const rimLine = new Lines(6, { color: 'blue', width: 0.011, opacity: 0.55, order: 2 });
		corners.forEach((a, i) => rimLine.set(i, p.set(a[0], a[1], 0), q.set(corners[(i + 1) % 6][0], corners[(i + 1) % 6][1], 0)));

		const round = middles();
		const orbits = new Lines(round.length * IN, { color: 'violet', width: 0.02, order: 4, fading: true });
		const runners = Array.from({ length: 24 }, (_, i) => new Skipper((i * ROUND) / 24, (0.05 * i) % 0.17));
		const skips = new Lines(runners.length * OUT, { color: 'gold', width: 0.032, order: 5, fading: true });
		const trail = (lines: Lines, n: number, count: number, power: number) => {
			for (let i = 0; i < count; i++) for (let j = 0; j < n; j++) lines.strength(i * n + j, Math.pow(1 - j / n, power), Math.pow(1 - (j + 1) / n, power));
		};
		trail(orbits, IN, round.length, 1.6);
		trail(skips, OUT, runners.length, 1.4);
		sheet.add(net.obj, rimLine.obj, orbits.obj, skips.obj);

		// the field: seven arrows down through the sheet, shorter the weaker it is
		const spots = [[0, 0], ...Array.from({ length: 6 }, (_, k) => [0.95 * Math.cos((k * TAU) / 6 + 0.5), 0.95 * Math.sin((k * TAU) / 6 + 0.5)])];
		const shaft = glowTube(new THREE.LineCurve3(new THREE.Vector3(0, 0, 0.5), new THREE.Vector3(0, 0, -0.5)), { color: 'teal', radius: 0.012, segments: 2, xray: 0 });
		const tip = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.18, 24), new THREE.MeshBasicMaterial({ color: color('teal') }));
		tip.rotation.x = -Math.PI / 2;
		const arrows = spots.map(([a, b]) => {
			const [line, head] = [shaft.clone(), tip.clone()];
			line.position.set(a, b, 0);
			head.position.set(a, b, 0);
			sheet.add(line, head);
			return { line, head };
		});

		let turned = 0; // how far the electrons inside have run
		function place() {
			const r = radius(x);
			round.forEach(({ at, phase }, i) => {
				for (let j = 0; j < IN; j++) {
					const on = (k: number, v: typeof p) => {
						const a = -(turned - (TRAIL * k) / IN) / r - TAU * phase;
						return v.set(at[0] + r * Math.cos(a), at[1] + r * Math.sin(a), 0.006);
					};
					orbits.set(i * IN + j, on(j, p), on(j + 1, q));
				}
			});
			runners.forEach((e, i) => {
				const way = e.trail(WAKE, OUT, r);
				for (let j = 0; j < OUT; j++) skips.set(i * OUT + j, p.set(...way[j], 0.012), q.set(...way[j + 1], 0.012));
			});
			const long = 0.35 + 2.5 * Math.sqrt(0.35 / x);
			for (const { line, head } of arrows) {
				line.scale.z = long;
				head.position.z = -long / 2 - 0.08;
			}
		}
		place();
		let shown = x;
		const unframe = onFrame((_, dt) => {
			const moved = x !== shown;
			if (!reducedMotion) {
				const step = SPEED * Math.min(dt, 0.05);
				turned += step;
				for (const e of runners) e.go(step, radius(x));
			} else if (!moved) return false;
			shown = x;
			place();
			return moved ? true : undefined;
		});
		const unfitLines = beforeRender(() => {
			const unit = pixelsPerUnit(camera, container.clientHeight, camera.position.distanceTo(controls?.target ?? scene.position));
			net.fit(unit, 0.6);
			for (const l of [rimLine, orbits, skips]) l.fit(unit);
		});
		wake = invalidate;
		return {
			dispose() {
				unfit();
				unframe();
				unfitLines();
				wake = null;
			}
		};
	}

	$effect(() => {
		void x;
		wake?.();
	});

	// ── the measurement: x to the right, the conductance in units of e²/h upwards ──
	const [OX, OY, UX, UY] = [92, 292, 84, 74];
	const X = (v: number) => OX + UX * v;
	const Y = (v: number) => OY - UY * v;
	const climb = $derived.by(() => {
		let d = `M${OX} ${OY}`;
		const n = Math.ceil(x / 0.01);
		for (let i = 1; i <= n; i++) {
			const v = Math.min(x, i * 0.01);
			d += `L${X(v).toFixed(1)} ${Y(staircase(v)).toFixed(1)}`;
		}
		return d;
	});
</script>

<div class="pair">
	<Scene3D
		{setup}
		height={400}
		camera={{ position: [0, 4.1, 4.4], target: [0, -0.1, 0], fov: 38 }}
		controls={{ autoRotate: true, autoRotateSpeed: 0.35 }}
		label={t(
			'A flat hexagonal sheet of crystal, with a magnetic field pointing down through it. Inside the sheet electrons go round in small circles. At the rim they skip along in arcs, all the same way round.',
			'ورقه‌ای شش‌ضلعی و تخت از بلور، که میدانی مغناطیسی رو به پایین از آن می‌گذرد. داخلِ ورقه الکترون‌ها دورِ دایره‌های کوچک می‌چرخند. روی لبه، قوس به قوس جلو می‌روند، همه در یک جهت.'
		)}
	/>
	<svg
		viewBox="0 0 430 360"
		role="img"
		aria-label={t(
			'The Hall conductance while the field gets weaker: it climbs in flat steps, at one, two and three times e squared over h. A straight dotted line shows what the old theory predicts.',
			'رسانندگیِ هال وقتی میدان ضعیف می‌شود: پله‌پله بالا می‌رود و روی یک و دو و سه برابرِ ای دو بر اچ صاف می‌ایستد. خطِ راستِ نقطه‌چین پیش‌بینیِ نظریهٔ قدیمی است.'
		)}
	>
		<path class="axis" d="M{OX} {Y(3.45)}V{OY}H{X(3.6)}" />
		<path class="old" d="M{OX} {OY}L{X(3.42)} {Y(3.42)}" />
		{#each [1, 2, 3] as k (k)}
			{@const there = staircase(x) > k - 0.02}
			<path class="level" class:there d="M{OX} {Y(k)}H{X(3.6)}" />
			<g class="unit" class:there>
				<SvgTeX x={OX - 12} y={Y(k)} tex={k === 1 ? '\\tfrac{e^2}{h}' : `${k}\\,\\tfrac{e^2}{h}`} size={21} color="var(--gold-bright)" w={80} h={40} anchor="end" />
			</g>
		{/each}
		<path class="climb" d={climb} />
		<circle class="halo" cx={X(x)} cy={Y(staircase(x))} r="14" />
		<circle class="tip" cx={X(x)} cy={Y(staircase(x))} r="5" />
		<SvgTeX x={OX} y={Y(3.45) - 20} tex={'\\sigma_{xy}'} size={21} color="var(--ink)" w={70} h={30} />
		<SvgTeX x={X(3.6) - 14} y={OY + 34} tex={'\\frac{n\\,h}{e\\,B}'} size={21} color="var(--ink)" w={70} h={50} />
	</svg>
</div>

<Controls>
	<Timeline bind:value={weak} duration={9} label={t('Weaken the field', 'میدان را ضعیف کنید')} from={t('strong field', 'میدانِ قوی')} to={t('weak field', 'میدانِ ضعیف')} />
</Controls>

<style>
	.pair {
		display: grid;
		grid-template-columns: 1.12fr 1fr;
		align-items: center;
		/* the picture on the left, the measurement on the right, in both editions */
		direction: ltr;
	}
	svg {
		width: 100%;
		padding: 0.6rem 1.1rem 0.4rem 0;
	}
	path {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.axis {
		stroke: var(--ink-faint);
		stroke-width: 1.4;
	}
	.old {
		stroke: var(--ink-dim);
		stroke-width: 1.6;
		stroke-dasharray: 0.1 6;
	}
	.level {
		stroke: var(--gold);
		stroke-width: 1;
		opacity: 0.12;
		transition: opacity 0.5s;
	}
	.level.there {
		opacity: 0.45;
	}
	.unit {
		opacity: 0.45;
		transition: opacity 0.5s;
	}
	.unit.there {
		opacity: 1;
	}
	.climb {
		stroke: var(--gold-bright);
		stroke-width: 3.2;
	}
	.halo {
		fill: var(--gold);
		opacity: 0.25;
	}
	.tip {
		fill: var(--ink-bright);
	}
	@container figure (max-width: 40rem) {
		.pair {
			grid-template-columns: 1fr;
		}
		svg {
			max-width: 26rem;
			margin-inline: auto;
			padding: 0 1rem 0.4rem 0.2rem;
		}
	}
</style>
