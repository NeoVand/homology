<script lang="ts">
	// Seven, five or four? (from the fifth film) The same two places, measured by a taxi, by a bird and by the king on a chessboard. Then all of
	// them set out in every direction and go equally far: the birds are on a circle, the taxis on a square that stands on its corner, the kings
	// on a square that lies flat. The numbers and the shapes come from one rule (rulers.ts), so that one shape can turn into the other.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { num, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';
	import { texNum } from '$lib/figures/prelude/toolkit/toolkit';
	import { Kings, Squares } from '$lib/three/chess';
	import { Bird, City, Taxi } from '$lib/three/city';
	import { Spark, V } from '$lib/three/glassware';
	import { dayDefine, disposeTree, shaderColor } from '$lib/three/materials';
	import { Follow, TAU, clamp, lerp, seg } from '$lib/three/motion';
	import { Beads } from '$lib/three/rings';
	import { Tag } from '$lib/three/tags';
	import { Thread } from '$lib/three/thread';
	import { Touch, fit, onPlane } from '$lib/three/touch';
	import { Wire, chain } from '$lib/three/wire';
	import { Q, along, far, goals, size, spread, way, type P2, type Who } from './rulers';

	const TONE = { taxi: 'gold', bird: 'teal', king: 'rose' } as const;
	let who = $state<Who>('taxi');
	let goal = $state<P2>([4, 3]);
	const [a, b] = $derived(goal);
	/** how much of the way they have all come, from 0 to 1 */
	let gone = $state(1);
	let going = $state(false);
	const long = $derived(far(who, a, b));

	let W = $state(800);
	const narrow = $derived(W < 560);
	let api: { wake(): void } | null = null;
	$effect(() => {
		void who;
		void a;
		void b;
		void gone;
		api?.wake();
	});
	function look(w: Who) {
		who = w;
		going = false;
		gone = 1;
	}
	/** the goal is a corner, not the middle itself, and never more than seven blocks away */
	function aim(x: number, y: number) {
		let p: P2 = [clamp(Math.round(x), -5, 5), clamp(Math.round(y), -5, 5)];
		while (Math.abs(p[0]) + Math.abs(p[1]) > 7) p = Math.abs(p[0]) - Math.abs(x) > Math.abs(p[1]) - Math.abs(y) ? [p[0] - Math.sign(p[0]), p[1]] : [p[0], p[1] - Math.sign(p[1])];
		if (!p[0] && !p[1]) return;
		if (p[0] === a && p[1] === b) return;
		goal = p;
		going = false;
		gone = 1;
	}

	function setup(ctx: SceneContext) {
		const { THREE, scene, onFrame, invalidate, reducedMotion } = ctx;
		const G = new THREE.Group();
		scene.add(G);
		const R = 7.35;
		const C = new City(G, { x: [-14, 14], z: [-10, 10], height: (_i, _j, r) => 0.07 + 0.11 * r, cars: 0, far: narrow ? [7.4, 10.5] : [8.5, 13], mid: V() });
		const S = new Squares(30, narrow ? [7.4, 10.5] : [8.5, 13]);
		G.add(S.mesh);
		const y = 0.03;
		const at = ([p, q]: P2, h = y, out = V()) => out.set(p, h, -q);

		// everything that is nearer, and the line round it
		const NF = 192;
		const fill = new THREE.Mesh(
			new THREE.BufferGeometry(),
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				depthTest: false,
				side: THREE.DoubleSide,
				defines: dayDefine(),
				uniforms: { uC: { value: shaderColor('gold') }, uK: { value: 0 } },
				vertexShader: 'attribute float e; varying float E; void main() { E = e; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
				fragmentShader: /* glsl */ `
					uniform vec3 uC;
					uniform float uK;
					varying float E;
					void main() {
						#ifdef DAY
						gl_FragColor = vec4(uC, uK * (0.10 + 0.13 * pow(E, 5.0)));
						#else
						gl_FragColor = vec4(uC, uK * (0.055 + 0.15 * pow(E, 5.0)));
						#endif
					}`
			})
		);
		const FP = new THREE.BufferAttribute(new Float32Array(3 * (NF + 1)), 3);
		fill.geometry.setAttribute('position', FP);
		fill.geometry.setAttribute('e', new THREE.BufferAttribute(Float32Array.from({ length: NF + 1 }, (_, i) => (i ? 1 : 0)), 1));
		fill.geometry.setIndex(Array.from({ length: NF }, (_, i) => [0, 1 + i, 1 + ((i + 1) % NF)]).flat());
		fill.frustumCulled = false;
		fill.renderOrder = 2;
		G.add(fill);
		const rim = new Thread(960, { width: 2.6, halo: 15, tone: 'gold', order: 6, waves: 3 });
		rim.mesh.material.depthTest = false;
		G.add(rim.mesh);

		// all of them on their ways, and the one who goes to the goal
		interface Crowd {
			who: Who;
			r: number;
			E: ReturnType<typeof spread>;
			wire: Wire;
			ends: P2[][];
		}
		let crowd: Crowd | null = null;
		const beads = { taxi: new Beads(40, 0.1, 'gold', 'gold', 7, { onTop: true }), bird: new Beads(40, 0.1, 'teal', 'teal', 7, { onTop: true }), king: new Beads(40, 0.1, 'rose', 'rose', 7, { onTop: true }) };
		for (const x of Object.values(beads)) G.add(x.g);
		function gather(w: Who, r: number) {
			if (crowd) {
				disposeTree(crowd.wire.mesh);
				G.remove(crowd.wire.mesh);
			}
			const E = spread(w, r);
			const key = new Map<string, number>();
			const P: ReturnType<typeof V>[] = [];
			const id = (p: P2) => {
				const k = String(p);
				if (!key.has(k)) key.set(k, P.push(at(p)) - 1);
				return key.get(k)!;
			};
			const lines = E.map((e): [number, number] => [id(e.from), id(e.to)]);
			const wire = new Wire(P, lines, { width: 1, halo: 6, tone: TONE[w], order: 4, onGlass: true });
			G.add(wire.mesh);
			crowd = { who: w, r, E, wire, ends: goals(w, r).map((g) => way(w, ...g)) };
		}
		let main: ReturnType<typeof chain> | null = null;
		let route: P2[] = [];
		let drawn = '';
		function lead() {
			if (main) {
				disposeTree(main.mesh);
				G.remove(main.mesh);
			}
			route = way(who, a, b);
			main = chain(route.map((p) => at(p)), false, { width: 2.6, halo: 15, tone: TONE[who], order: 8, onGlass: true });
			G.add(main.mesh);
		}
		const T = new Taxi(G, 0.92, C.u);
		const B = new Bird(G, 1.05);
		const K = new Kings(1, 22);
		G.add(K.mesh);
		const mid = new Spark('ivory', 0.13, 6);
		mid.traverse((o) => (o.renderOrder = 9));
		mid.position.set(0, y, 0);
		G.add(mid);
		const ring = new Thread(80, { width: 1.7, halo: 12, tone: 'ivory', order: 9, waves: 2 });
		ring.mesh.material.depthTest = false;
		G.add(ring.mesh);
		const tag = new Tag(ctx, '', { size: narrow ? 1.45 : 1.8, plate: true });

		const ground = new THREE.Plane(V(0, 1, 0), 0);
		ctx.canvas.style.maskImage = `linear-gradient(to right, transparent, #000 ${narrow ? 4 : 12}%, #000 ${narrow ? 96 : 88}%, transparent), linear-gradient(transparent, #000 3%, #000 97%, transparent)`;
		ctx.canvas.style.maskComposite = 'intersect';
		const touch = new Touch(ctx, {
			label: t('the corner they are going to; drag it, or use the arrow keys', 'گوشهٔ مقصد؛ آن را بکشید یا از کلیدهای جهت‌نما استفاده کنید'),
			round: true,
			drag: (x, z, begin) => {
				const p = onPlane(ctx, x, z, ground);
				if (p && !begin) aim(p.x, -p.z);
			},
			key: (dx, dy) => aim(a + dx || (b ? 0 : a + 2 * dx), b + dy || (a ? 0 : b + 2 * dy)),
			value: () => ({ now: a, min: -5, max: 5, text: t(`${a} across, ${b} up`, `${num(a)} تا به راست، ${num(b)} تا به بالا`) })
		});

		const [q, gx, gy] = [new Follow(Q[who], 6), new Follow(a, 16), new Follow(b, 16)];
		const town = new Follow(who === 'king' ? 0 : 1, 7);
		/** 1 while the ways of all the others are there; they go out before those of somebody else come */
		const ways = new Follow(1, 14);
		const warm = new Follow(0, 14);
		const hue = new Follow(1, 9);
		let [tone, before] = [shaderColor(TONE[who]), shaderColor(TONE[who])];
		let is = who;
		let time = 0;
		const p = V();
		const colour = shaderColor('gold');
		const step = (dt: number) => {
			if (!reducedMotion) time += dt;
			if (is !== who) {
				[before, tone] = [colour.clone(), shaderColor(TONE[who])];
				is = who;
				hue.put(0);
			}
			const stale = !crowd || crowd.who !== who || crowd.r !== long;
			// (another goal: the ways change at once; somebody else: softly)
			if (stale && (ways.x < 0.02 || !crowd || crowd.who === who)) gather(who, long);
			const other = crowd!.who !== who;
			return [
				q.step(Q[who], dt, reducedMotion),
				gx.step(a, dt, reducedMotion),
				gy.step(b, dt, reducedMotion),
				town.step(who === 'king' ? 0 : 1, dt, reducedMotion),
				ways.step(other ? 0 : 1, dt, reducedMotion),
				warm.step(touch.hot || touch.held ? 1 : 0, dt, reducedMotion),
				hue.step(1, dt, reducedMotion)
			].some(Boolean) || other;
		};
		const pose = () => {
			const away = fit(ctx, [V(-R, 0, R), V(R, 0, R), V(-R, 0, -R), V(R, 0, -R)], { up: 80, left: 2, right: 2, top: narrow ? 2 : 8, bottom: narrow ? 2 : 8 });
			// (from so far away, the depth is spent only on the few units where something stands)
			[ctx.camera.near, ctx.camera.far] = [away - 6, away + 6];
			ctx.camera.updateProjectionMatrix();
			C.at(time, { k: town.x, dim: 1 });
			S.fade(1 - town.x);
			colour.copy(before).lerp(tone, hue.x);
			(rim.u.uTone.value as typeof colour).copy(colour);
			(fill.material.uniforms.uC.value as typeof colour).copy(colour);
			// the shape goes through the goal at every moment, whatever is being measured
			const r = size(gx.x, gy.x, q.x) * gone;
			const edge = (u: number, out: typeof p) => {
				const [c, s] = [Math.cos(TAU * u), Math.sin(TAU * u)];
				const m = r / size(c, s, q.x);
				return out.set(m * c, y, -m * s);
			};
			for (let i = 0; i < NF; i++) {
				edge(i / NF, p);
				FP.setXYZ(i + 1, p.x, y, p.z);
			}
			FP.setXYZ(0, 0, y, 0);
			FP.needsUpdate = true;
			const on = seg(r, 0.05, 0.6);
			fill.material.uniforms.uK.value = on;
			fill.visible = on > 0.003;
			rim.lay((x, o) => edge(x, o)).at(1, 1.05 * on);
			// the others
			if (crowd) {
				const d = crowd.r * gone;
				crowd.E.forEach((e, i) => {
					const l = crowd!.who === 'bird' ? crowd!.r : 1;
					crowd!.wire.to[i] = clamp((d - e.at) / l);
				});
				crowd.wire.set();
				crowd.wire.fade((d > 0.02 ? 0.5 : 0) * ways.x);
				for (const [w, x] of Object.entries(beads)) {
					x.g.visible = w === crowd.who;
					if (!x.g.visible) continue;
					for (let i = 0; i < x.n; i++) {
						const P = crowd.ends[i];
						x.set(i, P ? at(along(P, d), y, p) : p, P && d > 0.02 ? ways.x * 0.95 : 0, 0, 1);
					}
				}
			}
			// the one who goes to the goal
			const now = `${who} ${a} ${b}`;
			if (now !== drawn) {
				drawn = now;
				lead();
			}
			const d = long * gone;
			main!.trace(gone, 1.1);
			const [x, z] = along(route, d);
			const [bx, bz] = along(route, Math.max(0, d - 0.12));
			const [fx, fz] = along(route, Math.min(long, d + 0.12));
			const look = Math.atan2(fz - bz, fx - bx);
			const k = seg(ways.x, 0.4, 1);
			T.g.visible = who === 'taxi';
			T.g.position.set(x, 0, -z);
			T.g.rotation.y = look;
			T.g.scale.setScalar(0.92 * Math.max(1e-3, k));
			B.g.position.set(x, 0.62 + 0.04 * Math.sin(2.1 * time), -z);
			B.g.rotation.y = look;
			B.at(1.7 * time, reducedMotion ? 0 : going ? 0.8 : 0.4, who === 'bird' ? k : 0);
			const hop = d - Math.floor(d);
			K.set(0, p.set(x, y + (gone < 1 ? 1.1 * hop * (1 - hop) : 0), -z + 0.2), who === 'king' ? k : 0, 0.86, 1.08);
			// where they are going
			const e = V(gx.x, y, -gy.x);
			const w = 0.42 + 0.02 * Math.sin(2 * time) + 0.08 * warm.x;
			ring.lay((u, o) => o.set(e.x + w * Math.cos(TAU * u), y, e.z + w * Math.sin(TAU * u))).at(1, 0.9);
			mid.fade(1);
			tag.paint(`var(--${TONE[who] === 'gold' ? 'gold-bright' : TONE[who]})`);
			tag.write(say(who));
			const n = Math.hypot(gx.x, gy.x) || 1;
			tag.pin(e).show(1, ((narrow ? 27 : 38) * gx.x) / n, ((narrow ? -27 : -38) * gy.x) / n - (narrow ? 8 : 10));
			touch.over(ring.mesh, 0, 0, true, narrow ? 44 : 50, e);
		};
		step(0);
		pose();
		onFrame((_, dt) => {
			const moving = step(Math.min(dt, 0.05));
			pose();
			return moving ? true : reducedMotion ? false : undefined;
		});
		api = { wake: invalidate };
		return {
			dispose() {
				api = null;
				tag.h.remove();
				touch.remove();
				ctx.canvas.style.maskImage = '';
				disposeTree(G);
				scene.remove(G);
			}
		};
	}

	const say = (w: Who) => {
		const l = far(w, a, b);
		return Number.isInteger(l) ? num(l) : num(l.toFixed(2)).replace('.', t('.', '٫'));
	};
	const eq = $derived.by(() => {
		const [x, z] = [Math.abs(a), Math.abs(b)];
		if (who === 'taxi') return `\\(${x}+${z} = ${x + z}\\)`;
		if (who === 'bird') return `\\(\\sqrt{${x}^2+${z}^2} ${Number.isInteger(long) ? '=' : '\\approx'} ${texNum(long)}\\)`;
		if (x === z) return t(`both are \\(${x}\\)`, `هر دو \\(${x}\\) هستند`);
		return t(`the larger of \\(${x}\\) and \\(${z}\\) is \\(${long}\\)`, `از \\(${x}\\) و \\(${z}\\)، بزرگ‌تر \\(${long}\\) است`);
	});
	const sub = $derived.by(() => {
		if (going || gone < 1) return t('They all set out together, in every direction, and go equally far.', 'همه با هم، به هر طرفی، راه می‌افتند و به یک اندازه دور می‌شوند.');
		const l = say(who);
		if (who === 'taxi') return t(`All corners that are ${l} blocks away by taxi lie on a square that stands on its corner.`, `همهٔ چهارراه‌هایی که با تاکسی ${l} خیابان راه‌اند، روی مربعی هستند که روی گوشه‌اش ایستاده است.`);
		if (who === 'bird') return t(`Everything that is ${l} blocks away for a bird lies on a circle.`, `همهٔ جاهایی که برای پرنده ${l} خیابان راه‌اند، روی یک دایره هستند.`);
		return t(`All squares that the king reaches in ${l} steps, and no fewer, form a square that lies flat.`, `خانه‌هایی که شاه با ${l} حرکت به آن‌ها می‌رسد، و نه با کمتر، مربعی می‌سازند که صاف خوابیده است.`);
	});
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D
			{setup}
			height={narrow ? Math.round(0.95 * W) : 500}
			camera={{ position: [0, 12, 6], fov: 9 }}
			controls={false}
			label={t(
				'A town from above, with a corner to go to. A taxi, a bird or the king of a chess game goes there; a line runs through all places that are equally far from the middle',
				'شهری از بالا و گوشه‌ای که باید به آن رسید. تاکسی یا پرنده یا شاهِ شطرنج به آنجا می‌رود؛ خطی از همهٔ جاهایی می‌گذرد که از وسط به یک فاصله‌اند'
			)}
		/>
	{/key}
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(eq)}</div>
	<div class="sub">{sub}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => who, look}
		label={t('Who goes', 'چه کسی می‌رود')}
		options={[
			{ value: 'taxi', label: t(`Taxi: ${say('taxi')}`, `تاکسی: ${say('taxi')}`) },
			{ value: 'bird', label: t(`Bird: ${say('bird')}`, `پرنده: ${say('bird')}`) },
			{ value: 'king', label: t(`King: ${say('king')}`, `شاه: ${say('king')}`) }
		]}
	/>
	<Timeline bind:value={gone} bind:playing={going} duration={1.4 + 0.45 * long} even label={t('Let them all go, in every direction', 'بگذارید همه، به هر طرفی، راه بیفتند')} />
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
