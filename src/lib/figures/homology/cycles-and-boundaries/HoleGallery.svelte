<script lang="ts">
	// Figure 3.1.9 — "How many holes?" Everyday objects in glass, with their rims
	// and loops. Tap rims/loops (or the buttons with their names) to select them;
	// the readout says whether the selection bounds something on the object, and how
	// many independent non-bounding loops (b₁) there are. What it bounds turns teal.
	import type * as THREE_NS from 'three';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isFa, num, t } from '$lib/i18n';
	import { MUG, mug, mugField, mugHandle, mugHoleLoop, shirt, trousers } from '$lib/three/everyday';
	import { laidLine, on, onSurface, type Emb, type Way } from '$lib/three/lay';
	import { faceMaterial, glassMesh, glowTube, setGlowColor } from '$lib/three/materials';
	import { gradient, project } from '$lib/figures/topology/manifolds/implicit';
	import { cylinder, smoothLoop, surfaceGeometry, torus } from '$lib/three/surfaces';

	type Obj = 'straw' | 'trousers' | 'tshirt' | 'mug' | 'ring';
	interface Loop {
		id: string;
		/** English, Persian */
		name: [string, string];
		/** homology class mod 2, as a bit mask over the object's independent holes */
		cls: number;
	}

	let obj = $state<Obj>('straw');
	let solid = $state(false);
	let sel = $state<string[]>([]);

	const loops: Record<Obj, Loop[]> = {
		straw: [
			{ id: 'top', name: ['top end', 'سرِ بالا'], cls: 1 },
			{ id: 'bottom', name: ['bottom end', 'سرِ پایین'], cls: 1 }
		],
		trousers: [
			{ id: 'waist', name: ['waist', 'کمر'], cls: 3 },
			{ id: 'left', name: ['left cuff', 'پاچهٔ چپ'], cls: 1 },
			{ id: 'right', name: ['right cuff', 'پاچهٔ راست'], cls: 2 }
		],
		tshirt: [
			{ id: 'neck', name: ['neck', 'یقه'], cls: 1 },
			{ id: 'lsleeve', name: ['left sleeve', 'آستین چپ'], cls: 2 },
			{ id: 'rsleeve', name: ['right sleeve', 'آستین راست'], cls: 4 },
			{ id: 'hem', name: ['waist hem', 'پایینِ لباس'], cls: 7 }
		],
		mug: [
			{ id: 'rim', name: ['rim of the cup', 'لبهٔ فنجان'], cls: 0 },
			{ id: 'arm', name: ['ring around the handle’s arm', 'حلقه‌ای دورِ بازوی دسته'], cls: 0 },
			{ id: 'hole', name: ['loop around the handle’s hole', 'حلقه‌ای دورِ سوراخِ دسته'], cls: 1 }
		],
		ring: [
			{ id: 'mer', name: ['meridian (around the tube)', 'نصف‌النهار (دورِ لوله)'], cls: 1 },
			{ id: 'lon', name: ['longitude (around the hole)', 'حلقهٔ طولی (دورِ سوراخ)'], cls: 2 }
		]
	};

	const current = $derived(loops[obj]);
	const selSet = $derived(new Set(sel));
	// class of a loop depends on hollow/solid for the ring
	const clsOf = (l: Loop) => (obj === 'ring' && solid && l.id === 'mer' ? 0 : obj === 'ring' && solid && l.id === 'lon' ? 1 : l.cls);
	const sum = $derived(current.filter((l) => selSet.has(l.id)).reduce((acc, l) => acc ^ clsOf(l), 0));
	const bounds = $derived(sel.length > 0 && sum === 0);

	const facts: Record<Obj, { openings: number | null; b1: number }> = {
		straw: { openings: 2, b1: 1 },
		trousers: { openings: 3, b1: 2 },
		tshirt: { openings: 4, b1: 3 },
		mug: { openings: null, b1: 1 },
		ring: { openings: null, b1: 2 }
	};
	const f = $derived(facts[obj]);
	const b1 = $derived(obj === 'ring' && solid ? 1 : f.b1);
	const b2 = $derived(obj === 'ring' && !solid ? 1 : 0);

	function toggle(id: string) {
		sel = selSet.has(id) ? sel.filter((x) => x !== id) : [...sel, id];
	}
	function choose(o: Obj) {
		obj = o;
		sel = [];
	}
	const rimsSurface = $derived(obj === 'straw' || obj === 'trousers' || obj === 'tshirt');
	const allRims = $derived(rimsSurface && sel.length === current.length);
	const others = $derived(current.filter((l) => !selSet.has(l.id)).map((l) => t(...l.name)));
	/** the selected loops that are boundaries by themselves (they add nothing to the sum) */
	const idle = $derived(rimsSurface ? 0 : current.filter((l) => selSet.has(l.id) && clsOf(l) === 0).length);
	/** what the selected loops bound on the object, painted teal */
	const teal = $derived(
		rimsSurface ? (allRims ? ['fabric'] : []) : obj === 'mug' ? ['rim', 'arm'].filter((k) => selSet.has(k)) : solid && selSet.has('mer') ? ['mer'] : []
	);

	// ── the scene ──
	let api: { show(o: Obj, solid: boolean): void; paint(sel: Set<string>, bounds: boolean, teal: string[]): void } | null = null;
	$effect(() => {
		const args = [obj, solid] as const;
		api?.show(...args);
	});
	$effect(() => {
		void obj;
		const args = [selSet, bounds, teal] as const;
		api?.paint(...args);
	});

	interface Thing {
		group: THREE_NS.Group;
		/** the loops, each with a wide invisible tube to catch the pointer */
		loops: { id: string; tube: THREE_NS.Group; hit: THREE_NS.Mesh }[];
		/** what each boundary turns teal: a glass part, or a disk inside the object */
		parts: Record<string, THREE_NS.Object3D>;
		/** the shell, clearer when it is hollow */
		shell?: THREE_NS.ShaderMaterial;
	}

	function setup(ctx: SceneContext) {
		const { THREE, scene, canvas, pick, invalidate, reducedMotion } = ctx;
		const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
		const GLASS = { opacity: 0.95, gridStrength: 0.24, tint: 'teal' as const };
		const DIM = 0xd9d2bf;
		const things = new Map<Obj, Thing>();
		const world = new THREE.Group();
		scene.add(world);

		const ellipse = (c: THREE_NS.Vector3, a: THREE_NS.Vector3, b: THREE_NS.Vector3, n = 72) =>
			Array.from({ length: n }, (_, i) => {
				const s = (i / n) * 2 * Math.PI;
				return c.clone().addScaledVector(a, Math.cos(s)).addScaledVector(b, Math.sin(s));
			});
		/** a rim is a thread along the hem; a loop that lies `inside` a surface is a line in it */
		function loop(th: Thing, id: string, points: THREE_NS.Vector3[], inside?: [Emb, Way]) {
			const curve = smoothLoop(points);
			const tube = inside
				? laidLine(...inside, { color: DIM, width: 0.02, n: 220, hidden: 1.4 })
				: glowTube(curve, { color: DIM, radius: 0.024, segments: 220, closed: true, xray: 0.22 });
			tube.userData.glow = inside ? null : tube.children[1];
			const hit = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.13, 6, true), new THREE.MeshBasicMaterial({ visible: false }));
			hit.userData.id = id;
			th.group.add(tube, hit);
			th.loops.push({ id, tube, hit });
		}
		/** a teal disk across the inside of something solid: seen through it, as in a cut-away drawing */
		function slice(center: THREE_NS.Vector3, x: THREE_NS.Vector3, y: THREE_NS.Vector3) {
			const g = new THREE.Group();
			const geo = new THREE.CircleGeometry(1, 48);
			geo.applyMatrix4(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y).normalize()).setPosition(center));
			for (const [hidden, opacity] of [
				[false, 0.75],
				[true, 0.5]
			] as const) {
				const m = faceMaterial('teal', opacity);
				if (hidden) m.depthFunc = THREE.GreaterDepth;
				const d = new THREE.Mesh(geo, m);
				d.renderOrder = 4;
				g.add(d);
			}
			g.visible = false;
			return g;
		}

		const make: Record<Obj, () => Thing> = {
			straw() {
				const th: Thing = { group: new THREE.Group(), loops: [], parts: {} };
				const [r, h] = [0.32, 3];
				const wall = glassMesh(surfaceGeometry(cylinder(r, h), 96, 8), { ...GLASS, grid: [0, 0], hue: 0.03 });
				th.group.add(wall);
				// candy stripes, winding up the wall
				for (let k = 0; k < 3; k++) {
					th.group.add(laidLine(on(cylinder(r, h)), (s) => [k / 3 + 1.5 * s, s], { color: 'rose', width: 0.011, n: 180, intensity: 0.85, hidden: 0 }));
				}
				th.parts.fabric = wall;
				loop(th, 'top', ellipse(V(0, h / 2, 0), V(r, 0, 0), V(0, 0, r)));
				loop(th, 'bottom', ellipse(V(0, -h / 2, 0), V(r, 0, 0), V(0, 0, r)));
				th.group.rotation.z = -0.2;
				return th;
			},
			trousers() {
				const th: Thing = { group: new THREE.Group(), loops: [], parts: {} };
				const m = trousers();
				const cloth = glassMesh(m.geometry(), { ...GLASS, grid: [24, 14], hue: 0.02 });
				th.group.add(cloth);
				th.parts.fabric = cloth;
				loop(th, 'waist', m.rims[0][0]);
				const mid = (l: THREE_NS.Vector3[]) => l.reduce((a, p) => a + p.x, 0);
				const [left, right] = [...m.rims[1]].sort((a, b) => mid(a) - mid(b));
				loop(th, 'left', left);
				loop(th, 'right', right);
				return th;
			},
			tshirt() {
				const th: Thing = { group: new THREE.Group(), loops: [], parts: {} };
				const m = shirt();
				const cloth = glassMesh(m.geometry(), { ...GLASS, grid: [24, 14], hue: 0.02 });
				th.group.add(cloth);
				th.parts.fabric = cloth;
				(['neck', 'lsleeve', 'rsleeve', 'hem'] as const).forEach((id, k) => loop(th, id, m.rims[k][0]));
				th.group.position.y = 0.12;
				return th;
			},
			mug() {
				const th: Thing = { group: new THREE.Group(), loops: [], parts: {} };
				const m = mug();
				const inside = glassMesh(m.geometry([MUG.inside, MUG.floor]), { ...GLASS, grid: [24, 12] });
				th.group.add(glassMesh(m.geometry([MUG.wall, MUG.flat, MUG.handle]), { ...GLASS, grid: [24, 12] }), inside);
				th.parts.rim = inside;
				const H = mugHandle;
				const c = V(H.x + H.R, H.y, 0);
				const w = H.r + 0.05;
				th.parts.arm = slice(c, V(w, 0, 0), V(0, 0, w));
				th.group.add(th.parts.arm);
				loop(th, 'rim', ellipse(V(0, 1.056, 0), V(0.9, 0, 0), V(0, 0, 0.9)));
				const q: [number, number, number] = [0, 0, 0];
				const q2: [number, number, number] = [0, 0, 0];
				const arm = ellipse(c, V(w, 0, 0), V(0, 0, w), 40);
				loop(
					th,
					'arm',
					arm,
					onSurface(smoothLoop(arm), (p, n) => {
						project(mugField, p.toArray(q) as typeof q, 5);
						gradient(mugField, q[0], q[1], q[2], q2);
						p.fromArray(q);
						n.fromArray(q2).normalize();
					})
				);
				loop(th, 'hole', mugHoleLoop());
				th.group.position.x = -0.42;
				th.group.scale.setScalar(1.18);
				return th;
			},
			ring() {
				const th: Thing = { group: new THREE.Group(), loops: [], parts: {} };
				const [R, r] = [1.35, 0.55];
				const shell = glassMesh(surfaceGeometry(torus(R, r), 160, 64), { ...GLASS, opacity: 0.6, grid: [36, 14], hue: 0.1 });
				th.group.add(shell);
				th.shell = (shell.userData.materials as THREE_NS.ShaderMaterial[])[0];
				const a = 0.35; // the meridian a little to the front
				const out = V(Math.cos(a), 0, Math.sin(a));
				const c = out.clone().multiplyScalar(R);
				const s = r + 0.018;
				th.parts.mer = slice(c, out.clone().multiplyScalar(r), V(0, r, 0));
				th.group.add(th.parts.mer);
				const skin = on(torus(R, r));
				loop(th, 'mer', ellipse(c, out.clone().multiplyScalar(s), V(0, s, 0)), [skin, (x) => [a / (2 * Math.PI), x]]);
				loop(th, 'lon', ellipse(V(0, s, 0), V(R, 0, 0), V(0, 0, R), 120), [skin, (x) => [x, 0.25]]);
				th.group.rotation.x = 0.35;
				return th;
			}
		};
		let now: Thing | null = null;
		let hover: string | null = null;
		let painted: { sel: Set<string>; bounds: boolean; teal: string[] } = { sel: new Set(), bounds: false, teal: [] };
		const colour = () => {
			if (!now) return;
			for (const l of now.loops) {
				const on = painted.sel.has(l.id);
				setGlowColor(l.tube, on ? (painted.bounds ? 'teal' : 'gold') : DIM, on ? 1.1 : hover === l.id ? 1 : 0.62);
				if (l.tube.userData.glow) l.tube.userData.glow.visible = on || hover === l.id;
			}
			invalidate();
		};
		// glass turns teal and back in a third of a second
		const tints = new Map<THREE_NS.ShaderMaterial, number>();
		api = {
			show(o, isSolid) {
				if (!things.has(o)) {
					const th = make[o]();
					things.set(o, th);
					world.add(th.group);
				}
				now = things.get(o)!;
				hover = null;
				canvas.style.cursor = '';
				for (const th of things.values()) th.group.visible = th === now;
				if (now.shell) now.shell.uniforms.uOpacity.value = isSolid ? 0.97 : 0.5;
				api!.paint(painted.sel, painted.bounds, painted.teal);
			},
			paint(sel, isBound, parts) {
				painted = { sel, bounds: isBound, teal: parts };
				if (now)
					for (const [k, part] of Object.entries(now.parts)) {
						const glass = (part.userData.materials as THREE_NS.ShaderMaterial[] | undefined)?.[0];
						if (glass) tints.set(glass, parts.includes(k) ? 0.72 : 0);
						else part.visible = parts.includes(k);
					}
				colour();
			}
		};
		api.show(obj, solid);
		api.paint(selSet, bounds, teal);

		// ── pointing at the loops ──
		const at = (e: PointerEvent) => (now ? ((pick(e, now.loops.map((l) => l.hit))[0]?.object.userData.id as string | undefined) ?? null) : null);
		let over = false;
		let down: [number, number] | null = null;
		const move = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse' || e.buttons) return;
			over = true;
			const id = at(e);
			if (id === hover) return;
			hover = id;
			canvas.style.cursor = id ? 'pointer' : '';
			colour();
		};
		const leave = () => {
			over = false;
			if (!hover) return;
			hover = null;
			canvas.style.cursor = '';
			colour();
		};
		const press = (e: PointerEvent) => (down = [e.clientX, e.clientY]);
		const release = (e: PointerEvent) => {
			// a tap, not a drag that turns the object
			if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
			const id = at(e);
			if (id) toggle(id);
		};
		canvas.addEventListener('pointermove', move);
		canvas.addEventListener('pointerleave', leave);
		canvas.addEventListener('pointerdown', press);
		canvas.addEventListener('pointerup', release);

		// the object sways, showing that it is solid, and holds still under the pointer
		let sway = 0;
		return {
			update(_: number, dt: number) {
				let changed = false;
				for (const [m, want] of tints) {
					const u = m.uniforms.uTintMix;
					if (Math.abs(u.value - want) < 0.004) {
						u.value = want;
						continue;
					}
					u.value += (want - u.value) * (reducedMotion ? 1 : 1 - Math.exp(-dt * 9));
					changed = true;
				}
				if (reducedMotion || over) return changed;
				sway += dt;
				world.rotation.y = 0.38 * Math.sin(sway * 0.45);
				return changed || undefined;
			},
			dispose() {
				api = null;
				canvas.removeEventListener('pointermove', move);
				canvas.removeEventListener('pointerleave', leave);
				canvas.removeEventListener('pointerdown', press);
				canvas.removeEventListener('pointerup', release);
			}
		};
	}
</script>

<div class="wrap">
	<Scene3D
		{setup}
		height={360}
		animate
		camera={{ position: [0, 3.4, 9.4], target: [0, 0, 0], fov: 25 }}
		label={t(
			'The chosen everyday object in glass, with its rims or loops drawn on it. Drag to turn it; tap a loop to select it.',
			'وسیله‌ای که انتخاب کرده‌اید، از جنس شیشه، با لبه‌ها یا حلقه‌هایی که رویش کشیده‌ایم. با کشیدن بچرخانید؛ روی یک حلقه بزنید تا انتخاب شود.'
		)}
	/>
	<div class="chips ui" role="group" aria-label={rimsSurface ? t('Rims', 'لبه‌ها') : t('Loops', 'حلقه‌ها')}>
		{#each current as l (l.id)}
			<button type="button" class="chip" class:on={selSet.has(l.id)} class:bounds={selSet.has(l.id) && bounds} aria-pressed={selSet.has(l.id)} onclick={() => toggle(l.id)}
				><i></i>{t(...l.name)}</button
			>
		{/each}
	</div>

	<div class="readout ui" aria-live="polite">
		<div class="facts">
			{#if f.openings !== null}<span>{t('openings:', 'دهانه‌ها:')} <b>{num(f.openings)}</b></span>{/if}
			<span>{t('independent holes:', 'حفره‌های مستقل:')} <TeX tex={String.raw`b_1 = \hole{${b1}}`} /></span>
			{#if b2}<span>{t('voids:', 'محفظه‌ها:')} <TeX tex={String.raw`b_2 = \hole{${b2}}`} /></span>{/if}
		</div>
		<p class="status">
			{#if sel.length === 0}
				{rimsSurface
					? t('Tap a rim to select it, then try selecting several.', 'روی یک لبه بزنید تا انتخاب شود؛ بعد چند تا را با هم انتخاب کنید.')
					: t('Tap a loop to select it.', 'روی یک حلقه بزنید تا انتخاب شود.')}
			{:else if bounds}
				<span class="badge teal">{t('boundary', 'مرز است')}</span>
				{#if isFa()}
					{#if rimsSurface}
						هر {num(current.length)} لبه با هم کلِ لبهٔ {obj === 'tshirt' ? 'تی‌شرت' : obj === 'trousers' ? 'شلوار' : 'نی'} را می‌سازند، پس مرزِ کلِ {obj ===
						'straw'
							? 'دیواره'
							: 'پارچه'} (فیروزه‌ای) هستند. به خاطرِ همین یک رابطه است که حفره‌ها یکی کمتر از دهانه‌ها هستند.
					{:else if obj === 'mug'}
						{#if selSet.has('rim') && selSet.has('arm')}هر دو مرزند: لبهٔ فنجان مرزِ سطحِ داخلیِ فنجان است و آن یکی مرزِ برشی از دسته.
						{:else if selSet.has('rim')}لبهٔ فنجان لبهٔ سطحِ داخلیِ آن (فیروزه‌ای) است، پس مرز است. گودیِ فنجان فقط گودی است، نه حفره.
						{:else}این حلقه مرزِ یک برشِ توپُر از سرامیک است که دسته را از وسط قطع می‌کند (فیروزه‌ای).{/if}
					{:else}
						نصف‌النهارِ یک دوناتِ <b>توپُر</b> مرزِ یک برشِ گرد از خمیر است (فیروزه‌ای).
					{/if}
				{:else if rimsSurface}
					{obj === 'straw' ? 'The two ends' : `All ${current.length} rims`} together are exactly the edge of the {obj === 'tshirt' ? 'shirt' : obj}
					{obj === 'trousers' ? 'themselves' : 'itself'}: they bound the whole {obj === 'straw' ? 'wall' : 'fabric'} (teal). That single relation is why there
					is one hole fewer than there are openings.
				{:else if obj === 'mug'}
					{#if selSet.has('rim') && selSet.has('arm')}Both loops bound: the rim bounds the inside of the cup, the ring bounds a slice through the handle.
					{:else if selSet.has('rim')}The rim is the edge of the cup’s inside surface (teal), so it bounds. The cavity of a cup is a dent, not a hole.
					{:else}This ring bounds a slice of solid ceramic cut straight through the handle (teal).{/if}
				{:else}
					The meridian of a <b>solid</b> doughnut bounds a disk-shaped slice of dough (teal).
				{/if}
			{:else}
				<span class="badge rose">{t('bounds nothing', 'مرزِ هیچ چیز نیست')}</span>
				{#if isFa()}
					{#if obj === 'straw'}یک سر به‌تنهایی مرزِ چیزی روی نی نیست، ولی با سرِ دیگر همولوگ است: دو سر با هم مرزِ دیواره‌اند.
					{:else if rimsSurface}
						{sel.length === 1 ? 'این لبه به‌تنهایی مرزِ چیزی نیست، ولی با' : 'این لبه‌ها با هم مرزِ چیزی نیستند، ولی جمعشان با'}
						{others.length === 1 ? 'لبهٔ باقی‌مانده' : 'جمعِ لبه‌های باقی‌مانده'} ({others.join('، ')}) همولوگ است: همه با هم مرزِ پارچه‌اند.
					{:else if obj === 'mug'}
						{idle ? 'یکی از این حلقه‌ها' : 'این حلقه'} دورِ سوراخِ دسته می‌گردد و هیچ جای فنجان آن سوراخ را پُر نمی‌کند. {idle
							? 'چیزی که به آن اضافه کرده‌اید مرز است، پس فرقی نمی‌کند.'
							: 'این تنها حفرهٔ فنجان است.'}
					{:else if solid}
						حلقهٔ طولی دورِ سوراخِ دونات می‌گردد و هیچ چیز آن را پُر نمی‌کند. {idle
							? 'اینجا نصف‌النهار مرز است، پس اضافه کردنش فرقی نمی‌کند.'
							: 'دوناتِ توپُر همین یک حفرهٔ مستقل را دارد.'}
					{:else}
						روی تیوبِ توخالی نه نصف‌النهار مرز است، نه حلقهٔ طولی، نه جمعشان: دو حفرهٔ مستقل داریم. هوای داخلِ تیوب هم یک محفظه است.
					{/if}
				{:else if obj === 'straw'}One end alone bounds nothing on the straw, yet it is homologous to the other end: the two together bound the wall.
				{:else if rimsSurface}
					{sel.length === 1 ? 'This rim bounds nothing on its own. It is' : 'These rims bound nothing by themselves. Together they are'} homologous to the {others.length ===
					1
						? 'remaining rim'
						: 'sum of the remaining rims'} ({others.join(', ')}): all of them together bound the fabric.
				{:else if obj === 'mug'}
					{idle ? 'One of these loops' : 'This loop'} goes around the handle’s hole, and no piece of the mug fills that hole. {idle
						? 'What you added to it is a boundary, so it changes nothing.'
						: 'This is the mug’s one hole.'}
				{:else if solid}
					The longitude goes around the doughnut’s hole, and nothing fills it. {idle
						? 'Here the meridian is a boundary, so adding it changes nothing.'
						: 'A solid doughnut has just this one independent hole.'}
				{:else}
					On the hollow inner tube neither the meridian nor the longitude bounds, and neither does their sum: two independent holes. And the air inside is a
					void.
				{/if}
			{/if}
		</p>
	</div>

	<Controls>
		<Segmented
			value={obj}
			onchange={(v) => choose(v)}
			label={t('Object', 'وسیله')}
			options={[
				{ value: 'straw', label: t('Straw', 'نی') },
				{ value: 'trousers', label: t('Trousers', 'شلوار') },
				{ value: 'tshirt', label: t('T-shirt', 'تی‌شرت') },
				{ value: 'mug', label: t('Mug', 'فنجان') },
				{ value: 'ring', label: t('Inner tube / doughnut', 'تیوب / دونات') }
			]}
		/>
		{#if obj === 'ring'}
			<Toggle bind:checked={solid} label={t('Solid (a doughnut, not an inner tube)', 'توپُر (دونات، نه تیوب)')} onchange={() => (sel = [])} />
		{/if}
	</Controls>
</div>

<style>
	.wrap {
		padding-top: 0.6rem;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.45rem;
		padding: 0.2rem 1rem 0.9rem;
	}
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-height: 2rem;
		padding: 0.25rem 0.8rem;
		border-radius: 999px;
		border: 1px solid var(--line-faint);
		background-color: transparent;
		font-size: 0.78rem;
		color: var(--ink-dim);
		cursor: pointer;
		transition:
			color 0.15s var(--ease),
			border-color 0.15s var(--ease),
			background-color 0.15s var(--ease);
	}
	/* a little ring, as on the object */
	.chip i {
		width: 0.72em;
		height: 0.72em;
		border-radius: 50%;
		border: 1.6px solid currentcolor;
	}
	.chip:hover {
		color: var(--ink-bright);
		border-color: var(--line);
	}
	.chip.on {
		color: var(--gold-bright);
		border-color: color-mix(in srgb, var(--gold-bright) 60%, transparent);
		background: color-mix(in srgb, var(--gold-bright) 10%, transparent);
	}
	.chip.bounds {
		color: var(--teal);
		border-color: color-mix(in srgb, var(--teal) 60%, transparent);
		background: color-mix(in srgb, var(--teal) 10%, transparent);
	}
	.readout {
		padding: 0.3rem 1.2rem 0.7rem;
		font-size: 0.86rem;
		color: var(--ink-dim);
	}
	.facts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1.4rem;
		align-items: baseline;
		font-size: 0.95rem;
		color: var(--ink);
	}
	.facts b {
		color: var(--ink-bright);
	}
	.status {
		margin: 0.4rem 0 0;
		line-height: 1.6;
		min-height: 3rem;
	}
	.status b {
		color: var(--ink-bright);
	}
	.badge {
		font-size: 0.68rem;
		font-weight: 650;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		padding: 0.15rem 0.5rem;
		border-radius: 999px;
		margin-inline-end: 0.35rem;
	}
	.badge.teal {
		color: var(--teal);
		background: color-mix(in srgb, var(--teal) 15%, transparent);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--teal) 50%, transparent);
	}
	.badge.rose {
		color: var(--rose);
		background: color-mix(in srgb, var(--rose) 15%, transparent);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--rose) 50%, transparent);
	}
</style>
