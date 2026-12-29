<script lang="ts">
	// The two full turns that are missing at the corners of a solid spread out over a ball and become its curvature: 720
	// lights, one degree each. Squeeze the ball and they move, but none is lost; on a torus those of the inner side count as
	// minus and take all of them back (from the fourth film).
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { num, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';
	import { V } from '$lib/three/glassware';
	import { dayDefine, disposeTree, glassMesh, pearlGLSL, shaderColor, tickMaterials } from '$lib/three/materials';
	import { Clock, Follow, TAU, clamp, lerp, seg } from '$lib/three/motion';
	import { NetBall } from '$lib/three/netball';
	import { Beads } from '$lib/three/rings';
	import { surfaceGeometry, torus } from '$lib/three/surfaces';
	import { Thread, type Path } from '$lib/three/thread';
	import { change, frame, turnable } from '$lib/three/touch';
	import { theme } from '$lib/theme';
	import { axes, directions, looks, missing, type P3 } from './lights';

	type View = 'corners' | 'squeeze' | 'torus';
	let view = $state<View>('corners');
	let W = $state(800);
	const narrow = $derived(W < 560);
	/** how fine the net is; after the last net it is a round ball */
	let fine = $state(0);
	const BALL = 4;
	/** −1 a pebble, 0 a ball, 1 a cigar */
	let form = $state(0.7);
	/** how far the lights on the torus have gone to meet each other */
	let met = $state(0);

	const nets = [0, 1, 2, 3].map((l) => missing(l));
	const D = directions(720);

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	$effect(() => {
		void [fine, form, met];
		api?.wake();
	});
	function look(v: View) {
		view = v;
		api?.renew();
	}

	const rnd = (i: number, k = 0) => {
		const x = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453;
		return x - Math.floor(x);
	};

	function setup(ctx: SceneContext) {
		const { scene, THREE, camera, reducedMotion, onFrame, beforeRender, invalidate } = ctx;
		interface Picture {
			step(dt: number): boolean;
			pose(time: number): void;
			dispose(): void;
		}
		const small = { sides: 9, onTop: true };
		const grain = theme.day ? 0.032 : 0.026;
		/** the camera, as the things in `g` see it */
		const eyeOf = (g: InstanceType<typeof THREE.Group>) => {
			g.updateMatrixWorld(true);
			return g.worldToLocal(camera.position.clone());
		};
		/** the lights on a squeezed ball; one that turns away from the reader goes out before it could hang over the rim */
		const light = (C: Beads, A: P3, k: number, eye: ReturnType<typeof V>) => {
			const [p, q] = [V(), V()];
			D.forEach((d, i) => {
				p.set(...looks(A, d));
				p.x += 0.02 * d[0];
				p.y += 0.02 * d[1];
				p.z += 0.02 * d[2];
				q.copy(eye).sub(p).normalize();
				C.set(i, p, k * seg(q.x * d[0] + q.y * d[1] + q.z * d[2], 0.08, 0.4), 1);
			});
		};

		// from twelve corners to the ball
		function corners(): Picture {
			const R = 1.95;
			const G = new THREE.Group();
			scene.add(G);
			const ball = new NetBall(R, BALL);
			const big = ball.nets[3].corners.length;
			const B = new Beads(big, 0.09, 'gold', 'teal', 4, { sides: 16, onTop: true });
			const C = new Beads(720, grain, 'gold', 'gold', 4, small);
			G.add(ball, B.g, C.g);
			// (one net after the other, each at its own pace)
			const x = new Clock(fine);
			const hand = turnable(ctx, { side: 0.25, up: 0.18 });
			let clock = 0;
			const v = V();
			const n = V();
			return {
				step(dt) {
					clock += reducedMotion ? 0 : dt;
					return [x.step(fine, dt * (x.t > 3 || fine > 3 ? 0.42 : 0.7) * Math.max(1, Math.abs(fine - x.t)), reducedMotion), hand.held].some(Boolean);
				},
				pose(time) {
					frame(ctx, narrow ? { w: 4.7, h: 4.5 } : { w: 5, h: 4.5 });
					G.rotation.set(hand.up, hand.side + 0.12 * clock, 0);
					const eye = eyeOf(G);
					ball.at(x.t, time);
					const { level, seam, grow, round } = ball.where(x.t);
					const c = Math.min(3, level);
					const net = ball.nets[c];
					const before = nets[Math.max(0, c - 1)].each;
					const there = level > 3 ? 1 : grow;
					for (let i = 0; i < big; i++) {
						if (i >= net.corners.length) {
							B.set(i, v.set(0, 0, 0), 0);
							continue;
						}
						// a bead is as large as the angle that is missing there
						const old = i < before.length ? before[i] : 0;
						const size = Math.sqrt(lerp(level ? old : nets[0].each[i], nets[c].each[i], there) / 60);
						v.copy(net.from[i]).lerp(net.corners[i], there).multiplyScalar(1.012);
						n.copy(v).normalize();
						const seen = seg(n.dot(eye.clone().sub(v).normalize()), 0.1, 0.42);
						B.set(i, v, (i < before.length || !level || level > 3 ? 1 : seam) * (1 - round) * seen, 1, Math.max(0.12, size));
					}
					B.g.visible = round < 1;
					C.g.visible = round > 0;
					if (round > 0) light(C, [R, R, R], round, eye);
				},
				dispose() {
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		// a ball that is squeezed
		function squeeze(): Picture {
			const R = 1.72;
			const G = new THREE.Group();
			scene.add(G);
			const glass = new THREE.Mesh(
				new THREE.SphereGeometry(1, 160, 80),
				new THREE.ShaderMaterial({
					defines: dayDefine(),
					uniforms: { uTime: { value: 0 }, uAxes: { value: V(1, 1, 1) }, uGold: { value: shaderColor('gold') } },
					vertexShader: /* glsl */ `
						uniform vec3 uAxes;
						varying float K;
						varying vec3 N, P;
						void main() {
							vec3 q = position * uAxes, m = position / uAxes;
							float v = uAxes.x * uAxes.y * uAxes.z, l = dot(m, m);
							// how much it bends here, measured by how much the ball does
							K = pow(v, 2.0 / 3.0) / (v * v * l * l);
							N = normalize(mat3(modelMatrix) * normalize(m));
							vec4 w = modelMatrix * vec4(q, 1.0);
							P = w.xyz;
							gl_Position = projectionMatrix * viewMatrix * w;
						}`,
					fragmentShader: /* glsl */ `
						uniform float uTime;
						uniform vec3 uGold;
						varying float K;
						varying vec3 N, P;
						${pearlGLSL}
						vec3 film(float t) { return 0.52 + 0.48 * cos(6.28318 * (t + vec3(0.02, 0.36, 0.62))); }
						void main() {
							vec3 n = normalize(N), v = normalize(cameraPosition - P);
							float dv = clamp(dot(n, v), 0.0, 1.0), fr = pow(1.0 - dv, 2.2);
							vec3 L = normalize(vec3(0.45, 0.85, 0.55)), L2 = normalize(vec3(-0.75, 0.15, -0.45));
							float df = 0.5 + 0.5 * dot(n, L), sp = pow(max(dot(n, normalize(L + v)), 0.0), 60.0), sq = pow(max(dot(n, normalize(L2 + v)), 0.0), 24.0);
							vec3 sh = film(0.12 + 0.72 * (1.0 - dv) + 0.06 * sin(P.x * 1.3 + P.y * 1.9 + uTime * 0.3));
							// warm where it bends more, cool where it hardly bends
							float h = log(max(K, 1e-3)), warm = clamp(h * 0.34, 0.0, 0.62), cool = clamp(-h * 0.5, 0.0, 1.0);
							#ifdef DAY
							vec3 c = pearl(sh, dv, df, 0.22);
							c = mix(c, mix(vec3(0.93, 0.70, 0.34), vec3(1.0, 0.86, 0.55), df), 1.1 * warm);
							c = mix(c, c * vec3(0.90, 0.93, 1.0), cool);
							c += (1.0 - c) * (0.6 * sp + 0.1 * sq);
							#else
							vec3 body = mix(vec3(0.05, 0.08, 0.2), vec3(0.16, 0.22, 0.52), df) * (0.5 + 0.5 * df);
							vec3 c = body + sh * (0.13 + 0.5 * fr) * 0.85;
							c = mix(c, uGold * uGold * (0.10 + 0.62 * df * df) + uGold * fr * 0.55 + sh * 0.10 * dv, 0.10);
							c = mix(c, uGold * (0.18 + 0.6 * df * df) + uGold * fr * 0.4, warm);
							c *= 1.0 - 0.45 * cool;
							c += vec3(1.0, 0.96, 0.88) * sp * 0.5 + sh * sq * 0.2;
							#endif
							gl_FragColor = vec4(c, 1.0);
						}`
				})
			);
			glass.frustumCulled = false;
			glass.renderOrder = 2;
			const C = new Beads(720, grain, 'gold', 'gold', 4, small);
			G.add(glass, C.g);
			const x = new Follow(form, 9);
			const hand = turnable(ctx, { side: 0.55, up: 0.26, low: -0.6, high: 0.6 });
			let clock = 0;
			return {
				step(dt) {
					clock += reducedMotion ? 0 : dt;
					return [x.step(form, dt, reducedMotion), hand.held].some(Boolean);
				},
				pose(time) {
					const A = axes(clamp(x.x, -1, 1)).map((a) => R * a) as P3;
					// (however it is turned, its long end stays in the picture)
					frame(ctx, { w: Math.max(4.7, 2 * Math.max(...A) + 0.4), h: 4.5 });
					G.rotation.set(hand.up, hand.side + 0.12 * clock, 0);
					const eye = eyeOf(G);
					glass.material.uniforms.uAxes.value.set(...A);
					glass.material.uniforms.uTime.value = time;
					light(C, A, 1, eye);
				},
				dispose() {
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		// on a torus every direction occurs twice: once outside, where it bends like a ball, and once inside, like a saddle
		function ring(): Picture {
			const [R, r] = [1.72, 0.78];
			const G = new THREE.Group();
			scene.add(G);
			const glass = glassMesh(surfaceGeometry(torus(R, r), 200, 90), { grid: [0, 0], gridStrength: 0 });
			const outer = new Beads(720, grain, 'gold', 'gold', 4, small);
			const inner = new Beads(720, grain, 'teal', 'teal', 4, small);
			G.add(glass, outer.g, inner.g);
			const at = (u: number, v: number, out: ReturnType<typeof V>, h = 0.028) => {
				const w = R + (r + h) * Math.cos(v);
				return out.set(w * Math.cos(u), (r + h) * Math.sin(v), w * Math.sin(u));
			};
			const [p, q] = [V(), V()];
			let eye = V();
			/** how much of a place on the ring can be seen: it must look towards us, and the ring itself must not be in the way */
			const seen = (u: number, v: number) => {
				at(u, v, p);
				q.set(Math.cos(v) * Math.cos(u), Math.sin(v), Math.cos(v) * Math.sin(u));
				const e = eye.clone().sub(p).normalize();
				const f = seg(q.dot(e), 0.2, 0.46);
				if (f <= 0) return 0;
				let free = 9;
				for (let i = 1; i <= 26; i++) {
					const x = 0.12 + (i / 26) * 4.6;
					q.copy(p).addScaledVector(e, x);
					free = Math.min(free, Math.hypot(Math.hypot(q.x, q.z) - R, q.y) - r + (x < 0.5 ? 0.1 : 0));
				}
				return f * seg(free, 0, 0.09);
			};
			// two short arcs through one point: outside they bend the same way, inside they bend against each other
			const arc = (tone: 'gold' | 'teal', path: Path) => {
				const l = new Thread(60, { width: 2.6, halo: 15, waves: 0.4, tone, order: 5 }).lay(path);
				G.add(l.mesh);
				return l;
			};
			const [uo, ui, vo, vi] = [1.5, -1.75, 0.35, 2.45];
			const arcs = [
				arc('gold', (x, o) => at(uo + (x - 0.5) * 0.95, vo, o as typeof p, 0.035)),
				arc('gold', (x, o) => at(uo, vo + (x - 0.5) * 2.1, o as typeof p, 0.035)),
				arc('teal', (x, o) => at(ui + (x - 0.5) * 1.7, vi, o as typeof p, 0.035)),
				arc('teal', (x, o) => at(ui, vi + (x - 0.5) * 2, o as typeof p, 0.035))
			];
			// where the two kinds meet the ring bends neither way: there they become one thread of light, above and below
			const meet = [1, -1].map((z) => {
				const l = new Thread(220, { width: 2.2, halo: 15, waves: 1, closed: true, order: 4 }).lay((x, o) => o.set(R * Math.cos(TAU * x), z * (r + 0.012), R * Math.sin(TAU * x)));
				G.add(l.mesh);
				return l;
			});
			const x = new Follow(met, 14);
			const hand = turnable(ctx, { side: 0.35, up: 0, low: -0.4, high: 0.75 });
			let clock = 0;
			return {
				step(dt) {
					clock += reducedMotion ? 0 : dt;
					return [x.step(met, dt, reducedMotion), hand.held].some(Boolean);
				},
				pose(time) {
					frame(ctx, { w: narrow ? 5.4 : 6, h: 4.5, up: 38 });
					tickMaterials(glass, time);
					G.rotation.set(hand.up, hand.side - 0.07 * clock, 0);
					eye = eyeOf(G);
					const k = seg(x.x, 0, 0.75);
					const off = 1 - seg(x.x, 0.55, 0.72);
					D.forEach((d, i) => {
						const u = Math.atan2(d[2], d[0]);
						const v = Math.asin(clamp(d[1], -1, 1));
						const top = v >= 0 ? Math.PI / 2 : -Math.PI / 2;
						// (each sets out a little later than another)
						const e = seg(k, 0.12 * rnd(i), 0.85 + 0.15 * rnd(i, 1));
						const a = lerp(v, top, e);
						const b = lerp(v >= 0 ? Math.PI - v : -Math.PI - v, top, e);
						outer.set(i, at(u, a, q.clone()), off > 0 ? off * seen(u, a) : 0, 1);
						inner.set(i, at(u, b, q.clone()), off > 0 ? off * seen(u, b) : 0, 1);
					});
					for (const l of meet) l.at(1, 1.15 * seg(x.x, 0.5, 0.74) * (1 - seg(x.x, 0.8, 1)));
					for (const l of arcs) l.at(1, (theme.day ? 1.35 : 0.62) * (1 - seg(x.x, 0, 0.14)));
				},
				dispose() {
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		const make = { corners, squeeze, torus: ring };
		let now: Picture = make[view]();
		let hand = 0;
		now.pose(0);
		onFrame((time, dt) => {
			const moving = now.step(Math.min(dt, 0.05));
			now.pose(reducedMotion ? 0 : time);
			return moving ? true : reducedMotion ? false : undefined;
		});
		beforeRender(() => {
			if (!hand++) ctx.canvas.style.cursor = 'grab';
		});
		api = {
			wake: invalidate,
			renew: () =>
				change(ctx, () => {
					now.dispose();
					now = make[view]();
					now.pose(0);
				})
		};
		return { dispose: () => (api = null) };
	}

	const eq = $derived.by(() => {
		if (view === 'torus') return met > 0.72 ? '\\(\\iint K\\,dA = \\cyc{720^\\circ} - \\bdy{720^\\circ} = 0\\)' : '\\(\\cyc{720^\\circ} - \\bdy{720^\\circ}\\)';
		if (view === 'squeeze' || fine === BALL) return '\\(\\iint K\\,dA = \\cyc{720^\\circ} = 4\\pi\\)';
		return `\\(\\delta(v_1)+\\delta(v_2)+\\dots+\\delta(v_{${nets[fine].corners}}) = \\cyc{720^\\circ}\\)`;
	});
	const sub = $derived.by(() => {
		if (view === 'corners') {
			if (fine === BALL) return t('No corners any more: the two full turns are spread evenly over the ball. One light for every degree.', 'دیگر گوشه‌ای نیست: آن دو دورِ کامل یک‌دست روی کره پخش شده‌اند. برای هر درجه یک چراغ.');
			const n = nets[fine];
			const most = n.most.toFixed(fine ? 1 : 0);
			return fine
				? t(`${n.corners} corners, and at none of them more than ${most}° are missing.`, `${num(n.corners)} گوشه، و هیچ‌جا بیشتر از ${num(most)} درجه کم نیست.`)
				: t(`${n.corners} corners, and at each of them ${most}° are missing.`, `${num(n.corners)} گوشه، و در هر کدام ${num(most)} درجه کم است.`);
		}
		if (view === 'squeeze')
			return Math.abs(form) < 0.06
				? t('A round ball bends the same everywhere, and the lights are spread evenly.', 'کرهٔ گرد همه‌جا یک اندازه خم شده و چراغ‌ها یک‌دست پخش شده‌اند.')
				: t('The lights gather where the surface bends more. There are still 720.', 'چراغ‌ها جایی جمع می‌شوند که سطح بیشتر خم شده. باز هم ۷۲۰ تا هستند.');
		if (met < 0.1) return t('Outside it bends like a ball, inside like a saddle: as many lights of one kind as of the other.', 'بیرونش مثل توپ خم شده و داخلش مثل زین: از هر دو جور چراغ به یک اندازه هست.');
		return met > 0.72 ? t('They cancel out, and nothing is left.', 'همدیگر را خنثی کردند و چیزی نماند.') : t('Each gold light goes to meet a teal one.', 'هر چراغِ طلایی به طرفِ یک چراغِ فیروزه‌ای می‌رود.');
	});
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D
			{setup}
			height={narrow ? 330 : 420}
			camera={{ position: [0, 0, 14], fov: 24 }}
			controls={false}
			label={view === 'corners'
				? t('A solid made of triangles that gets finer and finer until it is a round ball, with a bead at every corner', 'جسمی از مثلث‌ها که ریزتر و ریزتر می‌شود تا یک کرهٔ گرد بشود، با یک مهره در هر گوشه')
				: view === 'squeeze'
					? t('A squeezed ball of glass with 720 points of light on it', 'یک کرهٔ شیشه‌ایِ فشرده با ۷۲۰ نقطهٔ نور رویش')
					: t('A torus of glass with gold lights on its outer side and teal ones on its inner side', 'یک چنبرهٔ شیشه‌ای با چراغ‌های طلایی در بیرون و فیروزه‌ای در داخل')}
		/>
	{/key}
</div>
<div class="readout">
	<div class="eq">{@html renderMathInText(eq)}</div>
	<div class="sub" aria-live="polite">{sub}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('Picture', 'تصویر')}
		options={[
			{ value: 'corners', label: t('Corners', 'گوشه‌ها') },
			{ value: 'squeeze', label: t('Squeeze', 'فشار') },
			{ value: 'torus', label: t('Torus', 'چنبره') }
		]}
	/>
	{#if view === 'corners'}
		<StepControls bind:step={fine} count={BALL + 1} interval={2700} />
	{:else if view === 'squeeze'}
		<Slider
			bind:value={form}
			min={-1}
			max={1}
			step={0.01}
			label={t('Shape', 'شکل')}
			format={(v) => (Math.abs(v) < 0.06 ? t('round', 'گرد') : v > 0 ? t('long', 'کشیده') : t('flat', 'تخت'))}
		/>
	{:else}
		<Timeline bind:value={met} duration={8} from={t('both kinds', 'هر دو جور')} to={t('nothing left', 'هیچ')} label={t('Let the lights meet', 'بگذارید چراغ‌ها به هم برسند')} />
	{/if}
</Controls>

<style>
	.readout {
		text-align: center;
		padding: 0.4rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.15rem;
		color: var(--ink-bright);
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
	@container (max-width: 480px) {
		.sub {
			min-height: 4.8em;
		}
	}
</style>
