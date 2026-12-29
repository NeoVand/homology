<script lang="ts">
	// The theorem of Pythagoras backwards (from the fifth film): a rope with twelve equal parts that cannot stretch, pulled tight round three pegs,
	// has a right angle whether one wants it or not. Then four rods that give way, three that do not, and the crane that is built of them.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { Balls, Boxes, Lamps, Rods, Twelve, TwistedRope, lattice } from '$lib/three/crane';
	import { Spark, V } from '$lib/three/glassware';
	import { disposeTree } from '$lib/three/materials';
	import { Follow, clamp, lerp, seg } from '$lib/three/motion';
	import { Tag } from '$lib/three/tags';
	import { Thread } from '$lib/three/thread';
	import { change, fit, turnable } from '$lib/three/touch';
	import { chain } from '$lib/three/wire';
	import { num, t } from '$lib/i18n';
	import { theme } from '$lib/theme';

	type View = 'rope' | 'crane';
	let view = $state<View>('rope');
	let W = $state(800);
	const narrow = $derived(W < 560);
	/** how tight the rope is, from 0 to 1 */
	let tight = $state(0);
	/** how hard one leans on the rods, and how far one has stepped back from them */
	let push = $state(0);
	let back = $state(0);

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	$effect(() => {
		void [tight, push, back];
		api?.wake();
	});
	function look(v: View) {
		view = v;
		api?.renew();
	}

	function setup(ctx: SceneContext) {
		const { scene, THREE, camera, reducedMotion, onFrame, invalidate } = ctx;
		type P3 = ReturnType<typeof V>;
		type RGB = [number, number, number];
		interface Picture {
			step(dt: number): boolean;
			pose(): void;
			dispose(): void;
		}
		const turn = turnable(ctx, { low: -0.6, high: 0.2, reach: 0.9 });
		turn.cursor();
		const deg = (x: number) => (x * 180) / Math.PI;

		function rope(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			const r = 0.072;
			/** a place on the ground, measured in parts of the rope */
			const at = (x: number, y: number, h = 0) => V(x - 2, h, 1.5 - y);
			const T = new Twelve();
			const R = new TwistedRope(G, 480, r, { order: 2, pitch: 6.4 });
			// its soft shadow on the ground
			const shadow = new THREE.Mesh(
				R.m.geometry,
				new THREE.ShaderMaterial({
					transparent: true,
					depthWrite: false,
					side: THREE.DoubleSide,
					uniforms: { uFade: { value: theme.day ? 0.26 : 0.62 }, r: { value: r } },
					vertexShader: /* glsl */ `
						attribute vec2 q;
						uniform float r;
						varying float a, b;
						void main() {
							b = sin(q.y);
							a = cos(q.y);
							vec3 z = position - normal * r + vec3(normal.x, 0.0, normal.z) * r * 2.9 + vec3(0.055, 0.0, 0.075);
							z.y = 0.004;
							gl_Position = projectionMatrix * viewMatrix * vec4(z, 1.0);
						}`,
					fragmentShader: 'uniform float uFade; varying float a, b; void main() { if (a > 0.0) discard; gl_FragColor = vec4(0.02, 0.03, 0.1, uFade * (1.0 - b * b)); }'
				})
			);
			shadow.frustumCulled = false;
			shadow.renderOrder = 0;
			G.add(shadow);
			// three pegs of brass, inside the corners
			const pr = 0.06;
			const half = [Math.PI / 4, Math.atan2(3, 4) / 2, Math.atan2(4, 3) / 2];
			const corners: [number, number, number][] = [
				[0, 0, half[0]],
				[4, 0, Math.PI - half[1]],
				[0, 3, -Math.PI / 2 + half[2]]
			];
			const pegs = new Rods(G, 3, { seg: 40, order: 1.8 });
			const caps = new Balls(G, 3, { order: 1.9 });
			const base = corners.map(([x, y, z], i) => {
				const d = (pr + r * 0.97) / Math.sin(half[i]);
				return at(x + d * Math.cos(z), y + d * Math.sin(z));
			});
			// the knots: the three corners in gold, the others in the colour of their side
			const knots = Array.from({ length: 12 }, (_, i) => {
				const corner = i === 0 || i === 4 || i === 9;
				const s = new Spark(corner ? 'gold' : i < 4 ? 'teal' : i < 9 ? 'violet' : 'gold', corner ? 0.075 : 0.055, 7);
				G.add(s);
				return s;
			});
			const q = 0.42;
			const square = chain([at(q, 0, 0.02), at(q, q, 0.02), at(0, q, 0.02)], false, { width: 2.1, halo: 13, tone: 'gold', order: 5, onGlass: true });
			// only one place is three away from here and five away from there
			const th = Math.atan2(3, 4);
			const arcs = [
				new Thread(90, { width: 1.5, halo: 11, tone: 'gold', order: 1.5 }).lay((x, o) => {
					const z = lerp(Math.PI / 2 - (narrow ? 0.3 : 0.5), Math.PI / 2 + (narrow ? 0.12 : 0.32), x);
					o.copy(at(3 * Math.cos(z), 3 * Math.sin(z), 0.02));
				}),
				new Thread(90, { width: 1.5, halo: 11, tone: 'violet', order: 1.5 }).lay((x, o) => {
					const z = Math.PI - lerp(narrow ? 0.4 : 0.12, th + (narrow ? 0.14 : 0.1), x);
					o.copy(at(4 + 5 * Math.cos(z), 5 * Math.sin(z), 0.02));
				})
			];
			for (const c of arcs) c.mesh.material.depthTest = false;
			G.add(square.mesh, ...arcs.map((c) => c.mesh));
			const size = narrow ? 1.25 : 1.5;
			const [n3, n4, n5] = [
				new Tag(ctx, num(3), { size, color: 'var(--gold-bright)' }),
				new Tag(ctx, num(4), { size, color: 'var(--teal)' }),
				new Tag(ctx, num(5), { size, color: 'var(--violet)' })
			];
			const x = new Follow(tight, 14);
			const p = { x: 0, y: 0 };
			const [A, B, C] = [V(), V(), V()];
			let time = 0;
			return {
				step(dt) {
					if (!reducedMotion) time += dt;
					return x.step(tight, dt, reducedMotion);
				},
				pose() {
					const g = x.x;
					T.set(0.9 * seg(g, 0, 0.75) + 0.1 * seg(g, 0.75, 1), time);
					const f = seg(g, 0, 0.9);
					const w = narrow ? 2.45 : 2.6;
					fit(ctx, [at(2 - w, -0.45), at(2 + w, -0.45), at(2 - w, 3.5), at(2 + w, 3.5)], {
						up: clamp(lerp(50, 72, f) + deg(turn.up), 20, 88),
						side: lerp(-12, 0, f) + deg(turn.side),
						left: 6,
						right: 6,
						top: 10,
						bottom: 10
					});
					// the loose ring lies in the middle of the picture, the triangle at its three pegs
					let [mx, my] = [0, 0];
					for (let i = 0; i < 48; i++) {
						T.at(i / 4, p);
						mx += p.x / 48;
						my += p.y / 48;
					}
					const [ex, ey] = [lerp(2 - mx, 0, f), lerp(1.5 - my, 0, f)];
					const place = (s: number, o: P3) => {
						T.at(12 * s, p);
						return o.copy(at(p.x + ex, p.y + ey, r));
					};
					R.lay(place, true, V(0, 1, 0)).at(time, 1);
					knots.forEach((k, i) => {
						place(i / 12, k.position);
						k.position.y = 2 * r + 0.02;
						k.fade(1);
					});
					// each peg goes inside the rope and takes its corner along to its place
					[0, 4, 9].forEach((s, i) => {
						place(s / 12, A);
						place(s / 12 - 0.004 + (s ? 0 : 1), B);
						place(s / 12 + 0.004, C);
						C.sub(B).setY(0).normalize();
						const [sd, m, up] = [pr + r * 0.97, f * f, seg(g, 0, 0.2)];
						const [X, Z] = [lerp(A.x + C.z * sd, base[i].x, m), lerp(A.z - C.x * sd, base[i].z, m)];
						pegs.put(i, V(X, 0, Z), V(X, 0.34 * up + 0.001, Z), pr, [0.95, 0.66, 0.26]);
						caps.put(i, V(X, 0.34 * up, Z), pr * 1.35 * Math.max(up, 0.001), [1, 0.74, 0.34]);
						pegs.m.visible = caps.m.visible = up > 0.002;
					});
					pegs.done();
					caps.done();
					const k = seg(g, 0.6, 0.9);
					n4.pin(place(2 / 12, A), G).show(k, 0, narrow ? 24 : 30);
					n3.pin(place(10.5 / 12, A), G).show(k, narrow ? -20 : -28, 0);
					n5.pin(place(6.5 / 12, A), G).show(k, narrow ? 16 : 22, narrow ? -20 : -26);
					square.trace(seg(g, 0.88, 1), 1);
					arcs.forEach((c, i) => c.at(seg(g, 0.8 + 0.08 * i, 0.92 + 0.08 * i), 0.7));
				},
				dispose() {
					for (const n of [n3, n4, n5]) n.h.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		function crane(): Picture {
			const u = 0.072;
			const [i0, i1] = [8, 11];
			const G = new THREE.Group();
			scene.add(G);
			const L = lattice(u);
			const y = L.H + u;
			const a = (i: number, z = 1) => V(0.75 * u + i * 1.2 * u, y, z * 0.7 * u);
			const b = (i: number) => V(0.75 * u + (i + 0.5) * 1.2 * u, y + 1.05 * u, 0);
			const mid = a(i0 + 2).add(V(0.15 * u, 0.55 * u, -0.35 * u));
			// the rods we begin with are rods of the crane itself: two of its diagonals and a piece of each chord, and three more a little further on
			const same = (p: P3, q: P3) => p.distanceTo(q) < 1e-6;
			const own: [P3, P3][] = [
				[a(i0), b(i0)],
				[b(i0), a(i0 + 1)],
				[a(i0 + 1), b(i0 + 1)],
				[a(i1), b(i1)],
				[b(i1), a(i1 + 1)]
			];
			const rest = L.rods.filter(([p, q]) => !own.some(([x, z]) => (same(p, x) && same(q, z)) || (same(p, z) && same(q, x))));
			const far = (p: P3) => p.distanceTo(mid) / u;
			// the place on every rod from which it grows: the one closest to where we stand
			const root = rest.map(([p, q]) => {
				const d = q.clone().sub(p);
				return p.clone().addScaledVector(d, clamp(mid.clone().sub(p).dot(d) / d.lengthSq()));
			});
			const frame = new Rods(G, rest.length, { seg: 10 });
			const joints = new Balls(G, L.joints.length);
			const ours = new Rods(G, 8, { seg: 24, order: 0.6 });
			const ends = new Balls(G, 7, { order: 0.7 });
			const boxes = new Boxes(G, 9);
			const cables = new Rods(G, 4, { seg: 8 });
			const lamps = new Lamps(
				G,
				L.lamps,
				L.lamps.map((): RGB => [1, 0.12, 0.1]),
				0.1
			);
			const [yellow, steel]: RGB[] = theme.day
				? [
						[0.93, 0.66, 0.16],
						[0.5, 0.56, 0.72]
					]
				: [
						[0.86, 0.58, 0.16],
						[0.42, 0.48, 0.62]
					];
			const [blue, teal, gold]: RGB[] = theme.day
				? [
						[0.36, 0.5, 0.9],
						[0.1, 0.62, 0.58],
						[0.9, 0.6, 0.12]
					]
				: [
						[0.55, 0.62, 0.95],
						[0.36, 0.86, 0.8],
						[1, 0.74, 0.3]
					];
			const rr = Math.hypot(0.6, 1.05, 0.7) * u;
			const ey = V(0, 1.05, -0.7).normalize();
			const be = Math.atan2(Math.hypot(1.05, 0.7), 0.6);
			const arm = (p: P3, f: number) =>
				p
					.clone()
					.add(V(rr * Math.cos(be + f)))
					.addScaledVector(ey, rr * Math.sin(be + f));
			const [lean, x] = [new Follow(push, 9), new Follow(back, 10)];
			let time = 0;
			return {
				step(dt) {
					if (!reducedMotion) time += dt;
					return [lean.step(push, dt, reducedMotion), x.step(back, dt, reducedMotion)].some(Boolean);
				},
				pose() {
					const go = seg(x.x, 0.04, 1);
					const grown = seg(x.x, 0, 0.55);
					// straight on to that face of the jib, then back and down until the whole crane is there
					const aspect = Math.max(1, 1.78 / camera.aspect);
					const [near, away] = [0.57 * aspect, 5.9 * Math.max(1, 1.24 / camera.aspect)];
					const d = near * (away / near) ** go;
					const el = ((lerp(33.7, 5, go) + (deg(turn.up) + 8) * go) * Math.PI) / 180;
					const az = (lerp(0, -30, go) * Math.PI) / 180 + turn.side * lerp(0.25, 1, go);
					// (the middle of the picture moves as fast as it grows: so the rods stay in it all the way)
					const o = mid.clone().lerp(V(0.62, 1.18, 0), (d - near) / (away - near));
					camera.position.copy(o).add(V(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).multiplyScalar(d));
					camera.lookAt(o);
					camera.updateMatrixWorld();
					[camera.near, camera.far] = [0.2 * d, 6 * d];
					camera.updateProjectionMatrix();
					// the crane grows out of the rods one has been looking at
					const reach = grown * 34;
					rest.forEach(([p, q, r, kind], i) => {
						const [o, more] = [root[i], Math.max(0, reach - far(root[i]))];
						const end = (z: P3) => o.clone().lerp(z, clamp((more * u) / Math.max(1e-6, o.distanceTo(z))));
						// (a rod that is hardly there yet has no length: a hair would only be a row of dots)
						if (more < 0.05) frame.put(i, o, o, 0, yellow);
						else frame.put(i, end(p), end(q), r * clamp(0.3 + more) * (kind === 2 ? 1 : 1.15), kind === 2 ? steel : yellow);
					});
					frame.done().m.visible = grown > 0.001;
					L.joints.forEach((p, i) => joints.put(i, p, 0.075 * u * clamp(reach - far(p)), yellow));
					joints.done().m.visible = grown > 0.001;
					// four rods and four joints lean over; the third diagonal, once it is there, holds them. Three rods and three joints never do
					const held = seg(x.x, 0, 0.05);
					const f = 0.52 * lean.x * (1 - held);
					const [m, j] = [0.052 * u * lerp(1, 0.8, go), 0.115 * u];
					const [a0, a1, b0, b1] = [a(i0), a(i0 + 1), arm(a(i0), f), arm(a(i0 + 1), f)];
					const [c0, c1, c2] = [a(i1), b(i1), a(i1 + 1)];
					[
						[a0, b0],
						[b0, b1],
						[b1, a1],
						[a1, a0]
					].forEach(([p, q], i) => ours.put(i, p, q, m, blue));
					[
						[c0, c1],
						[c1, c2],
						[c2, c0]
					].forEach(([p, q], i) => ours.put(4 + i, p, q, m, teal));
					ours.put(7, a1, a1.clone().lerp(b0, Math.max(held, 1e-3)), Math.max(1e-6, m * held), gold);
					ours.done();
					[a0, a1, b0, b1].forEach((p, i) => ends.put(i, p, j, [0.86, 0.9, 1]));
					[c0, c1, c2].forEach((p, i) => ends.put(4 + i, p, j, [0.86, 0.95, 1]));
					ends.done();
					// trolley, cable, hook, cab and counterweights
					const k = seg(x.x, 0.35, 0.65);
					const e = (v: number) => Math.max(1e-6, v * u * k);
					const tx = 0.75 * u + (15.5 + 2.2 * Math.sin(0.22 * time)) * 1.2 * u;
					const hook = 0.62 * L.H;
					const sway = 0.02 * u * Math.sin(1.1 * time);
					boxes.box(0, V(tx, y - 0.1 * u), e(0.9), e(0.16), e(1.2), [0.5, 0.36, 0.12]);
					boxes.box(1, V(tx + sway, hook), e(0.42), e(0.62), e(0.28), yellow);
					boxes.box(2, V(tx + sway * 1.2, hook - 1.75 * u), e(3.6), e(0.22), e(0.3), steel);
					boxes.box(3, V(1.25 * u, L.H + 0.05 * u, 1.35 * u), e(1), e(1.35), e(1), steel);
					for (let i = 0; i < 4; i++) boxes.box(4 + i, V(-0.75 * u - (5.1 + 0.5 * i) * 1.2 * u, y - 0.55 * u), e(0.42), e(1.7), e(1.15), steel);
					boxes.box(8, V(0, 0.02), e(3.4), e(0.5), e(3.4), steel);
					boxes.done().m.visible = k > 0.002;
					[-1, 1].forEach((q, i) => {
						cables.put(i, V(tx + q * 0.14 * u, y - 0.1 * u), V(tx + sway + q * 0.12 * u, hook), e(0.036), steel);
						cables.put(2 + i, V(tx + sway, hook - 0.3 * u), V(tx + sway * 1.2 + q * 1.3 * u, hook - 1.65 * u), e(0.036), steel);
					});
					cables.done().m.visible = k > 0.002;
					const blink = 0.55 + 0.45 * Math.sin(2.2 * time);
					L.lamps.forEach((_, i) => lamps.a.setX(i, 0.35 + 0.65 * (i % 2 ? 1 - blink : blink)));
					lamps.at(seg(x.x, 0.7, 1));
				},
				dispose() {
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		const make = { rope, crane };
		let now = make[view]();
		now.pose();
		onFrame((_, dt) => {
			const moving = now.step(Math.min(dt, 0.05));
			now.pose();
			return moving || turn.held ? true : reducedMotion ? false : undefined;
		});
		api = {
			wake: invalidate,
			renew: () =>
				change(ctx, () => {
					turn.up = turn.side = 0;
					now.dispose();
					now = make[view]();
					now.pose();
				})
		};
		return { dispose: () => (api = null) };
	}

	const eq = $derived(view === 'rope' ? (tight < 0.95 ? '\\(12 = \\cyc{3}+\\bdy{4}+\\chn{5}\\)' : '\\(\\cyc{3^2}+\\bdy{4^2} = 9+16 = 25 = \\chn{5^2}\\)') : '');
	const sub = $derived.by(() => {
		if (view === 'rope')
			return tight < 0.95
				? t('Twelve equal parts, and three pegs: three parts, four parts, five parts. Pull.', 'دوازده قسمتِ برابر و سه میخ: سه قسمت، چهار قسمت، پنج قسمت. بکشید.')
				: t(
						'There is a right angle. Only one place is three away from one peg and five away from the other.',
						'این هم زاویهٔ قائمه. فقط یک جا هست که از یک میخ سه تا و از دیگری پنج تا فاصله دارد.'
					);
		if (back > 0.6) return t('A crane is triangles all the way up.', 'جرثقیل از پایین تا بالا مثلث است.');
		if (back > 0.03) return t('One rod across, and the four stand still too: now they are two triangles.', 'یک میله از این گوشه به آن گوشه، و آن چهار تا هم می‌ایستند: حالا دو مثلث‌اند.');
		if (Math.abs(push) > 0.05)
			return t(
				'The four rods give way, though none of them got longer or shorter. The three do not move.',
				'چهار میله وا می‌دهند، بی‌آنکه هیچ کدام بلندتر یا کوتاه‌تر شود. آن سه تا تکان نمی‌خورند.'
			);
		return t('Four rods with joints, and three. Lean on them.', 'چهار میله با لولا، و سه میله. هُلشان بدهید.');
	});
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D
			{setup}
			height={narrow ? 330 : 410}
			camera={{ position: [0, 6, 8], fov: 24 }}
			controls={false}
			label={view === 'rope'
				? t(
						'A rope with twelve knots on the ground, first loose, then pulled to a triangle with the sides three, four and five',
						'طنابی با دوازده گره روی زمین، اول شُل، بعد کشیده به شکلِ مثلثی با ضلع‌های سه و چهار و پنج'
					)
				: t(
						'Four rods with joints that lean over, three rods that do not, and the crane they are part of',
						'چهار میله با لولا که کج می‌شوند، سه میله که نمی‌شوند، و جرثقیلی که جزئی از آن‌اند'
					)}
		/>
	{/key}
</div>
<div class="readout" aria-live="polite">
	{#if eq}<div class="eq">{@html renderMathInText(eq)}</div>{/if}
	<div class="sub">{@html renderMathInText(sub)}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('What to look at', 'چه چیزی را ببینیم')}
		options={[
			{ value: 'rope', label: t('Twelve knots', 'دوازده گره') },
			{ value: 'crane', label: t('Rods and a crane', 'میله‌ها و جرثقیل') }
		]}
	/>
	{#if view === 'rope'}
		<Timeline bind:value={tight} duration={4} from={t('loose', 'شُل')} to={t('tight', 'کشیده')} label={t('Pull the rope tight', 'طناب را بکشید')} />
	{:else}
		<Slider bind:value={push} min={-1} max={1} step={0.02} label={t('Push', 'هُل')} format={() => ''} />
		<Timeline
			bind:value={back}
			duration={6}
			from={t('the rods', 'میله‌ها')}
			to={t('the crane', 'جرثقیل')}
			label={t('Step back and see the whole crane', 'عقب بروید تا همهٔ جرثقیل را ببینید')}
		/>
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
		min-height: 1.5em;
	}
	@container (max-width: 480px) {
		.sub {
			min-height: 3.2em;
		}
	}
</style>
