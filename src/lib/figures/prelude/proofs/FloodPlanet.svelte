<script lang="ts">
	// Flood the planet (from the ninth film): a field is filled, and a gate in a wall between water and dry land lets it into the next one. When all
	// is wet, the walls that stay closed are a tree, and that is why corners − walls + fields = 2. On the torus two walls too many stay closed. The
	// counting is in flood.ts (for any order), the two maps in worlds.ts, the planet itself in $lib/three/planet.
	import { onMount } from 'svelte';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isFa, num, t } from '$lib/i18n';
	import { clamp, ease } from '$lib/three/motion';
	import { theme } from '$lib/theme';
	import type { PlanetBody } from '$lib/three/planet';
	import { at, behind, closed, dryLand, follow, openGate, planetOf, ready, rings, type Flood, type Piece, type Step } from './flood';
	import { ball, torus } from './worlds';

	type Name = 'ball' | 'torus';
	const worlds = { ball, torus };
	const planets = { ball: planetOf(ball), torus: planetOf(torus) };

	let world = $state<Name>('ball');
	let flood = $state<Flood>(dryLand);
	/** flooding; the walls are being followed; they have all been followed; the two rings of the torus */
	let phase = $state<'flood' | 'follow' | 'tree' | 'rings'>('flood');
	/** how many walls have been followed */
	let walked = $state(0);
	let note = $state('');
	/** the other gates open one after the other */
	let running = $state(false);

	const planet = $derived(planets[world]);
	const shut = $derived(closed(planet, flood));
	const started = $derived(flood.wet.length > 0);
	const allWet = $derived(flood.wet.length === planet.fields);
	const summed = $derived(phase === 'tree' || phase === 'rings');
	const extra = $derived(shut.length - (planet.corners - 1));

	const says = $derived.by((): [string, string] => {
		const [n, all] = [flood.wet.length, planet.fields];
		if (!started) return [t('Where does the water come in?', 'آب از کجا وارد شود؟'), t('Tap any field you like.', 'روی هر زمینی که خواستید بزنید.')];
		if (phase === 'follow') return [t('We begin at one corner and follow the walls.', 'از یک گوشه شروع می‌کنیم و دنبالِ دیوارها می‌رویم.'), t('Every wall takes us to one new corner.', 'هر دیوار ما را به یک گوشهٔ تازه می‌رساند.')];
		if (phase === 'tree')
			return world === 'ball'
				? [t('It’s a tree. Every wall has brought one new corner.', 'یک درخت است. هر دیوار یک گوشهٔ تازه آورد.'), t('One is for the first field, and one is for the first corner. That’s where the two comes from.', 'یکی برای اولین زمین است و یکی برای اولین گوشه. آن ۲ از همین جا می‌آید.')]
				: [t('Two walls are left over.', 'دو دیوار اضافه ماند.'), t('They only lead to corners where we have been already. So there are closed rings here, and still nothing has stayed dry.', 'این دو فقط به گوشه‌هایی می‌رسند که قبلاً دیده‌ایم. پس اینجا حلقهٔ بسته هست، و با این حال هیچ جا خشک نمانده.')];
		if (phase === 'rings') return [t('Here are two rings that cut nothing off.', 'این هم دو حلقه که چیزی را جدا نمی‌کنند.'), t('The water simply came around from the other side. That is what homology counts.', 'آب خیلی ساده از آن طرف دور زد و آمد. همولوژی همین‌ها را می‌شمارد.')];
		if (allWet)
			return [
				t('Everything is under water.', 'همه‌جا زیرِ آب است.'),
				t(`The first field we filled ourselves, and then we opened ${all - 1} gates, one for every other field. And the walls that are still closed?`, `اولین زمین را خودمان پُر کردیم و بعد ${num(all - 1)} دریچه باز کردیم، برای هر زمینِ دیگر یکی. دیوارهایی که هنوز بسته‌اند چطور؟`)
			];
		if (n === 1) return [t('The first field is wet, and the water can’t get out.', 'اولین زمین پُر شد و آب راهی به بیرون ندارد.'), t('Tap a wall between water and dry land. Its gate will open.', 'روی دیواری بینِ آب و خشکی بزنید. دریچه‌اش باز می‌شود.')];
		return [t(`${n} of ${all} fields are wet.`, `${num(n)} زمین از ${num(all)} زمین پُر شده است.`), t('Every gate brings the water to one new field.', 'هر دریچه آب را به یک زمینِ تازه می‌رساند.')];
	});

	let W = $state(800);
	const narrow = $derived(W < 620);
	const height = $derived(narrow ? 356 : 470);

	// ── the planet ──
	interface Api {
		show(w: Name): void;
		/** water into the first field; a gate; the walls are followed; the rings; all over again */
		first(f: number): void;
		gate(w: number, to: number): void;
		glow(on: boolean): void;
		walk(steps: Step[], over: number[], root: number, each: (n: number) => void, end: () => void): void;
		rings(r: Piece[][]): void;
		dry(): void;
		/** a gate that can be seen, or the next one that can be turned to */
		choose(list: number[]): number;
		seen(list: number[]): boolean;
		corner(): number;
		/** the field in front */
		front(): number;
		spin(on: boolean): void;
	}
	let api: Api | null = null;
	/** how the reader has turned the two planets, for when they are made again (by day, by night) */
	const turned: Partial<Record<Name, number[]>> = {};

	function tapField(f: number) {
		note = '';
		if (!started) {
			flood = { wet: [f], open: [] };
			api?.first(f);
			return;
		}
		if (allWet) return;
		if (flood.wet.includes(f)) note = t('This field is wet already. Tap one of the walls around it.', 'این زمین پُر است. روی یکی از دیوارهای دورش بزنید.');
		else if (ready(planet, flood).some((w) => planet.sides[w].includes(f))) note = t('To let the water in here, open a gate: tap the wall between this field and the water.', 'برای اینکه آب به اینجا برسد یک دریچه باز کنید: روی دیوارِ بینِ این زمین و آب بزنید.');
		else note = t('The water hasn’t come this far yet. First flood a field next to it.', 'آب هنوز تا اینجا نرسیده است. اول زمینی را پُر کنید که کنارِ آن است.');
	}
	function tapWall(w: number) {
		note = '';
		if (!started) return void (note = t('First we need some water. Tap a field.', 'اول باید آب داشته باشیم. روی یک زمین بزنید.'));
		if (allWet) return;
		const what = at(planet, flood, w);
		if (what === 'open') note = t('This gate is open already.', 'این دریچه باز است.');
		else if (what === 'dry') note = t('There is no water at this wall yet. Look for one with water on one side and dry land on the other.', 'هنوز آبی به این دیوار نرسیده است. دیواری پیدا کنید که یک طرفش آب باشد و طرفِ دیگرش خشکی.');
		else if (what === 'wet') note = t('There is water on both sides. This gate would reach no new field, so we leave it closed.', 'هر دو طرفش آب است. این دریچه آب را به زمینِ تازه‌ای نمی‌رساند، پس بسته می‌ماند.');
		else open(w);
	}
	function open(w: number) {
		const to = behind(planet, flood, w);
		flood = openGate(planet, flood, w);
		api?.gate(w, to);
		if (flood.wet.length === planet.fields) {
			running = false;
			api?.spin(false);
			later(() => api?.glow(true), 1900);
		} else if (!running && api && !api.seen(ready(planet, flood))) note = t('Turn the planet. There is still dry land on the other side.', 'سیاره را بچرخانید. آن طرفش هنوز خشکی هست.');
	}
	let timers: ReturnType<typeof setTimeout>[] = [];
	const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
	const later = (f: () => void, ms: number) => timers.push(setTimeout(f, calm() ? 0 : ms));
	const stop = () => {
		timers.forEach(clearTimeout);
		timers = [];
		running = false;
	};
	onMount(() => stop);

	function one() {
		note = '';
		if (!started) return tapField(api?.front() ?? 0);
		open(api!.choose(ready(planet, flood)));
	}
	function rest() {
		note = '';
		running = true;
		if (!started) tapField(api?.front() ?? 0);
		api?.spin(true);
		const next = () => {
			if (!running || flood.wet.length === planet.fields) return;
			const list = ready(planet, flood);
			open(api!.choose(list));
			later(next, 420);
		};
		later(next, flood.wet.length === 1 ? 900 : 60);
	}
	function goRound() {
		phase = 'follow';
		walked = 0;
		const root = api!.corner();
		const { steps, over } = follow(planet, shut, root);
		api!.walk(steps, over, root, (n) => (walked = n), () => (phase = 'tree'));
	}
	function crack() {
		phase = 'rings';
		api!.rings(rings(planet, shut));
	}
	function again() {
		stop();
		[flood, phase, walked, note] = [dryLand, 'flood', 0, ''];
		api?.spin(false);
		api?.dry();
	}
	function change(w: Name) {
		if (w === world) return;
		again();
		world = w;
		api?.show(w);
	}

	async function setup(ctx: SceneContext) {
		const { THREE, scene, camera, canvas, container, invalidate, reducedMotion } = ctx;
		const [{ PlanetBody, H }, { lamps, pattern }] = await Promise.all([import('$lib/three/planet'), import('$lib/three/real')]);
		const [stone, moss] = await Promise.all([pattern('limestone'), pattern('moss')]);
		const light = lamps(ctx, 1.75, { shadow: narrow ? 1536 : 2048 });
		const made: Partial<Record<Name, PlanetBody>> = {};
		const build = (w: Name) =>
			(made[w] ??= (() => {
				const b = new PlanetBody({ ...worlds[w], walls: planets[w].walls, sides: planets[w].sides }, { stone, moss, tufts: narrow ? 13000 : 22000 });
				scene.add(b.g);
				// how it is seen at first
				const before = turned[w];
				if (before) b.g.quaternion.fromArray(before);
				else b.g.quaternion.setFromEuler(w === 'ball' ? new THREE.Euler(0.25, 0.4, 0) : new THREE.Euler(0.88, 0.2, 0));
				return b;
			})());
		let name: Name = world;
		let body = build(name);

		// ── time: every gate and every field has a clock of its own ──
		interface Move {
			wall: number;
			to: number;
			t: number;
		}
		let moves: Move[] = [];
		let walk: { steps: Step[]; start: number[]; took: number[]; over: number[]; t: number; end: number; each: (n: number) => void; done: (() => void) | null; said: number } | null = null;
		let ring: { r: Piece[][]; t: number } | null = null;
		let glow = 0;
		let glowTo = 0;
		const settle = (b: PlanetBody) => {
			// everything as it has to be at the end, for a reader who wants no motion, and after a change of the light
			for (let f = 0; f < planets[name].fields; f++) b.fill(f, flood.wet.includes(f) ? 1 : 0);
			for (let w = 0; w < planets[name].walls.length; w++) b.lift(w, flood.open.includes(w) ? 1 : 0);
		};
		const dark = (b: PlanetBody) => {
			b.map.walls.forEach((_, w) => b.shine(w, 0, false, 0));
			b.map.corners.forEach((_, c) => b.spark(c, 0));
		};
		settle(body);
		if (allWet) glow = glowTo = 1;

		// ── turning ──
		const q = new THREE.Quaternion();
		const [X, Y] = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)];
		const turnBy = (x: number, y: number) => body.g.quaternion.premultiply(q.setFromAxisAngle(Y, x)).premultiply(q.setFromAxisAngle(X, y)).normalize();
		let run = [0, 0];
		let spin = 0;
		let spinTo = 0;
		let turn: { from: InstanceType<typeof THREE.Quaternion>; to: InstanceType<typeof THREE.Quaternion>; t: number } | null = null;
		const facing = new THREE.Vector3(0, 0.12, 1).normalize();
		/** how squarely a place of the planet looks at the reader, −1 to 1 */
		const looks = (up: InstanceType<typeof THREE.Vector3>) => up.clone().applyQuaternion(body.g.quaternion).dot(facing);
		const ray = new THREE.Raycaster();
		/** is this place in sight? */
		const open_ = (p: InstanceType<typeof THREE.Vector3>, up: InstanceType<typeof THREE.Vector3>) => {
			if (looks(up) < 0.22) return false;
			const w = body.g.localToWorld(p.clone().addScaledVector(up, H));
			const d = w.clone().sub(camera.position);
			ray.set(camera.position, d.clone().normalize());
			const hit = ray.intersectObject(body.touch)[0];
			return !hit || hit.distance > d.length() - 0.16;
		};
		const turnInto = (to: InstanceType<typeof THREE.Quaternion>) => {
			if (reducedMotion) body.g.quaternion.copy(to);
			else turn = { from: body.g.quaternion.clone(), to, t: 0 };
			run = [0, 0];
		};
		/** the torus, leaning so much towards the reader, and turned about its own axis */
		const leaning = (lean: number, side: number) => new THREE.Quaternion().setFromAxisAngle(X, lean).multiply(new THREE.Quaternion().setFromAxisAngle(Y, side));
		/** turns the planet, no more than it has to, until this place is in sight */
		const turnTo = (p: InstanceType<typeof THREE.Vector3>, up: InstanceType<typeof THREE.Vector3>) => {
			if (name === 'torus') {
				const now = body.g.quaternion.clone();
				let [best, least] = [now, Infinity];
				for (const lean of [0.88, 0.4, -0.4, -0.88])
					for (let i = 0; i < 24; i++) {
						body.g.quaternion.copy(leaning(lean, (i * Math.PI) / 12));
						body.g.updateMatrixWorld();
						const far = body.g.quaternion.angleTo(now) + (looks(up) < 0.45 ? 1 : 0) + (Math.abs(lean) < 0.5 ? 0.3 : 0);
						if (far < least && open_(p, up)) [best, least] = [body.g.quaternion.clone(), far];
					}
				body.g.quaternion.copy(now);
				body.g.updateMatrixWorld();
				return turnInto(best);
			}
			const now = up.clone().applyQuaternion(body.g.quaternion);
			const angle = now.angleTo(facing);
			const near = 0.75;
			if (angle <= near) return;
			const axis = now.clone().cross(facing).normalize();
			if (axis.lengthSq() < 0.5) axis.copy(Y);
			turnInto(new THREE.Quaternion().setFromAxisAngle(axis, angle - near).multiply(body.g.quaternion));
		};
		// points all over the outside, for the question how near the camera can go
		const skin = (w: Name) => {
			const [R0, R1] = worlds[w].R;
			const r = R1 + 1.95 * H;
			const P: InstanceType<typeof THREE.Vector3>[] = [];
			if (!R0) return P;
			for (let i = 0; i < 40; i++)
				for (let j = 0; j < 10; j++) {
					const [u, v] = [(i * Math.PI) / 20, (j * Math.PI) / 5];
					P.push(new THREE.Vector3((R0 + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (R0 + r * Math.cos(v)) * Math.sin(u)));
				}
			return P;
		};
		const outside = skin('torus');
		const tmp = new THREE.Vector3();
		function look() {
			// as near as it can be with all of it in the picture, however it is turned
			const half = Math.tan((camera.fov * Math.PI) / 360);
			const across = half * camera.aspect;
			let d = 0;
			if (name === 'ball') d = (worlds.ball.R[1] + 1.95 * H) / Math.sin(Math.atan(Math.min(half, across)));
			else
				for (const p of outside) {
					tmp.copy(p).applyQuaternion(body.g.quaternion);
					d = Math.max(d, tmp.z + Math.max(Math.abs(tmp.x) / across, Math.abs(tmp.y) / half));
				}
			camera.position.set(0, 0, d);
			camera.lookAt(0, 0, 0);
			camera.near = d - 2;
			camera.far = d + 2.5;
			camera.updateProjectionMatrix();
		}

		// ── pointing and dragging ──
		const local = (e: PointerEvent): [number, number] => {
			const r = canvas.getBoundingClientRect();
			return [e.clientX - r.left, e.clientY - r.top];
		};
		/** what lies under a place of the picture: a wall, if one is near enough, else a field */
		function under(x: number, y: number, reach: number): { wall: number; field: number } | null {
			ray.setFromCamera(new THREE.Vector2((x / container.clientWidth) * 2 - 1, 1 - (y / container.clientHeight) * 2), camera);
			const hit = ray.intersectObject(body.touch)[0];
			if (!hit) return null;
			const p = body.g.worldToLocal(hit.point.clone());
			let [wall, near] = [-1, reach];
			body.ways.forEach((P, w) => {
				if (Math.min(P[0].distanceTo(p), P[14].distanceTo(p), P[28].distanceTo(p)) > 0.42) return;
				for (let i = 2; i < P.length - 2; i++) {
					const s = ctx.project(body.g.localToWorld(body.on(P[i], 0.62 * H)));
					const d = Math.hypot(s.x - x, s.y - y);
					if (d < near) [wall, near] = [w, d];
				}
			});
			let [field, far] = [0, Infinity];
			worlds[name].fields.forEach((_, f) => {
				const d = body.centre(f).distanceTo(p);
				if (d < far) [field, far] = [f, d];
			});
			return { wall, field };
		}
		let down: { x: number; y: number; id: number; moved: boolean; last: [number, number]; time: number } | null = null;
		const point = (w: number, f: number) => body.point(w, f) && invalidate();
		const onDown = (e: PointerEvent) => {
			if (e.button) return;
			const [x, y] = local(e);
			down = { x, y, id: e.pointerId, moved: false, last: [x, y], time: performance.now() };
			run = [0, 0];
			turn = null;
		};
		const onMove = (e: PointerEvent) => {
			const [x, y] = local(e);
			if (!down) {
				if (e.pointerType !== 'mouse') return;
				const u = phase === 'flood' && !allWet ? under(x, y, 13) : null;
				const wall = u && started && u.wall >= 0 && at(planet, flood, u.wall) === 'go' ? u.wall : -1;
				point(wall, u && !started ? u.field : -1);
				canvas.style.cursor = wall >= 0 || (u && !started) ? 'pointer' : 'grab';
				return;
			}
			if (!down.moved && Math.hypot(x - down.x, y - down.y) > (e.pointerType === 'mouse' ? 4 : 9)) {
				down.moved = true;
				canvas.setPointerCapture(e.pointerId);
				canvas.style.cursor = 'grabbing';
				point(-1, -1);
			}
			if (!down.moved) return;
			const k = 2.2 / Math.min(container.clientWidth, container.clientHeight);
			const [dx, dy] = [(x - down.last[0]) * k, (y - down.last[1]) * k];
			turnBy(dx, dy);
			const now = performance.now();
			const dt = Math.max(8, now - down.time) / 1000;
			run = [0.6 * run[0] + (0.4 * dx) / dt, 0.6 * run[1] + (0.4 * dy) / dt];
			down.last = [x, y];
			down.time = now;
			invalidate();
		};
		const onUp = (e: PointerEvent) => {
			if (!down) return;
			const d = down;
			down = null;
			canvas.style.cursor = 'grab';
			if (d.moved) {
				if (performance.now() - d.time > 90 || reducedMotion) run = [0, 0];
				return;
			}
			const u = under(d.x, d.y, e.pointerType === 'mouse' ? 13 : 20);
			if (u && phase === 'flood') {
				if (started && u.wall >= 0) tapWall(u.wall);
				else tapField(u.field);
				point(-1, -1);
			}
			invalidate();
		};
		const onCancel = () => (down = null);
		const onLeave = () => !down && point(-1, -1);
		canvas.style.cursor = 'grab';
		canvas.addEventListener('pointerdown', onDown);
		canvas.addEventListener('pointermove', onMove);
		canvas.addEventListener('pointerup', onUp);
		canvas.addEventListener('pointercancel', onCancel);
		canvas.addEventListener('pointerleave', onLeave);
		// with the keyboard: the arrows turn it, and Enter takes what is nearest to the middle
		canvas.tabIndex = 0;
		const middle = () => {
			if (!started) return { wall: -1, field: planetFront() };
			const list = ready(planet, flood);
			const best = list.map((w) => [looks(body.gate(w).up), w]).sort((a, b) => b[0] - a[0])[0];
			return { wall: best && best[0] > 0.3 ? best[1] : -1, field: -1 };
		};
		const planetFront = () => worlds[name].fields.map((_, f) => [looks(body.up(body.centre(f))), f]).sort((a, b) => b[0] - a[0])[0][1];
		const onKey = (e: KeyboardEvent) => {
			const step = { ArrowLeft: [-0.22, 0], ArrowRight: [0.22, 0], ArrowUp: [0, -0.22], ArrowDown: [0, 0.22] }[e.key];
			if (step) {
				turnBy(step[0], step[1]);
				const m = middle();
				point(m.wall, m.field);
			} else if (e.key === 'Enter' || e.key === ' ') {
				if (phase !== 'flood' || allWet) return;
				const m = middle();
				if (m.field >= 0) tapField(m.field);
				else if (m.wall >= 0) tapWall(m.wall);
				const n = middle();
				point(n.wall, n.field);
			} else return;
			e.preventDefault();
			invalidate();
		};
		canvas.addEventListener('keydown', onKey);
		// on a touch screen the page scrolls over the picture until the game has begun, and beside the planet always
		const grip = () => (canvas.style.touchAction = flood.wet.length ? 'none' : 'pan-y');
		grip();

		api = {
			show(w) {
				const swap = () => {
					dark(body);
					body.g.visible = false;
					name = w;
					body = build(w);
					body.g.visible = true;
					[moves, walk, ring, glow, glowTo, turn, run] = [[], null, null, 0, 0, null, [0, 0]];
					settle(body);
					dark(body);
				};
				import('$lib/three/touch').then(({ change }) => change(ctx, swap));
			},
			first(f) {
				grip();
				moves.push({ wall: -1, to: f, t: 0 });
				invalidate();
			},
			gate(w, to) {
				moves.push({ wall: w, to, t: 0 });
				const g = body.gate(w);
				if (spinTo === 0 && !open_(g.mid, g.up)) turnTo(g.mid, g.up);
				invalidate();
			},
			glow(on) {
				glowTo = on ? 1 : 0;
				if (on && name === 'torus') {
					// seen from above again, as at the beginning
					const a = X.clone().applyQuaternion(body.g.quaternion.clone().invert());
					turnInto(leaning(0.88, Math.atan2(a.z, a.x)));
				}
				invalidate();
			},
			walk(steps, over, root, each, done) {
				// slowly at first, so that one can count along, then faster
				let now = 0.9;
				const at_ = new Map([[root, 0.9]]);
				const start: number[] = [];
				const took: number[] = [];
				steps.forEach((s, i) => {
					const pace = Math.max(0.1, 0.72 * 0.8 ** i);
					const begin = Math.max(now, at_.get(s.from)!);
					const long = Math.max(0.42, 0.72 * 0.9 ** i);
					start.push(begin);
					took.push(long);
					at_.set(s.to, begin + long);
					now = begin + (i < 4 ? long + 0.12 : pace);
				});
				walk = { steps, start, took, over, t: reducedMotion ? 1e3 : 0, end: now + 0.9, each, done, said: -1 };
				body.spark(root, 1);
				invalidate();
			},
			rings(r) {
				ring = { r, t: reducedMotion ? 1e3 : 0 };
				walk = null;
				if (name === 'torus') {
					turnInto(best(r));
				}
				invalidate();
			},
			dry() {
				[moves, walk, ring, glowTo, glow] = [[], null, null, 0, 0];
				for (let w = 0; w < planets[name].walls.length; w++) body.pour(w, 0, 0);
				dark(body);
				grip();
				draining = true;
				invalidate();
			},
			choose(list) {
				const v = list.map((w) => {
					const g = body.gate(w);
					return { w, k: looks(g.up) + (open_(g.mid, g.up) ? 1 : 0) + 0.25 * Math.random() };
				});
				return v.sort((a, b) => b.k - a.k)[0].w;
			},
			seen: (list) => list.some((w) => open_(body.gate(w).mid, body.gate(w).up)),
			corner: () => worlds[name].corners.map((c, i) => [looks(body.up(body.place(c))), i]).sort((a, b) => b[0] - a[0])[0][1],
			front: planetFront,
			spin(on) {
				spinTo = on && !reducedMotion ? 0.42 : 0;
				invalidate();
			}
		};
		/** how the torus is turned so that as much as possible of both rings is in sight */
		function best(r: Piece[][]) {
			const now = body.g.quaternion.clone();
			let [q, most] = [now, -1];
			for (const lean of [0.9, -0.9])
				for (let i = 0; i < 24; i++) {
					body.g.quaternion.copy(leaning(lean, (i * Math.PI) / 12));
					body.g.updateMatrixWorld();
					const part = r.map((ring) => ring.filter((x) => open_(body.gate(x.wall).mid, body.gate(x.wall).up)).length / ring.length);
					const good = Math.min(...part) + 0.3 * Math.max(...part);
					if (good > most) [q, most] = [body.g.quaternion.clone(), good];
				}
			body.g.quaternion.copy(now);
			body.g.updateMatrixWorld();
			return q;
		}
		let draining = false;

		const levels = new Map<string, number>();
		const level = (f: number) => levels.get(`${name} ${f}`) ?? 0;
		const setLevel = (f: number, x: number) => {
			levels.set(`${name} ${f}`, x);
			body.fill(f, x);
		};
		for (const f of flood.wet) setLevel(f, 1);
		const lifts = new Map<number, number>();

		function update(time: number, dt: number) {
			let busy = false;
			const dusk = ease(glow);
			light.dim(1 - (theme.day ? 0.22 : 0.5) * dusk);
			body.tick(reducedMotion ? 3 : time, 1 - (theme.day ? 0.12 : 0.42) * dusk);
			// turning: what the hand gave it runs out softly
			if (!down && Math.hypot(...run) > 0.02) {
				turnBy(run[0] * dt, run[1] * dt);
				const e = Math.exp(-3.2 * dt);
				run = [run[0] * e, run[1] * e];
				busy = true;
			}
			if (Math.abs(spin - spinTo) > 1e-3 || spin) {
				spin += (spinTo - spin) * (1 - Math.exp(-2.2 * dt));
				if (!spinTo && Math.abs(spin) < 0.004) spin = 0;
				if (!down && name === 'ball') turnBy(spin * dt, 0);
				else if (!down) body.g.quaternion.multiply(q.setFromAxisAngle(Y, spin * dt)); // (about its own axis)
				busy = true;
			}
			if (turn) {
				turn.t += dt / 1.1;
				body.g.quaternion.slerpQuaternions(turn.from, turn.to, ease(turn.t));
				if (turn.t >= 1) turn = null;
				busy = true;
			}
			// water
			if (draining) {
				let any = false;
				for (let f = 0; f < planets[name].fields; f++) {
					const x = level(f);
					if (!x) continue;
					setLevel(f, reducedMotion ? 0 : Math.max(0, x - dt / 0.6));
					any = true;
				}
				for (const [w, x] of lifts) {
					const y = reducedMotion ? 0 : Math.max(0, x - dt / 0.5);
					body.lift(w, ease(y));
					if (y) lifts.set(w, y);
					else lifts.delete(w);
					any = true;
				}
				draining = any;
				busy = true;
			} else if (moves.length) {
				for (const m of moves) {
					m.t = reducedMotion ? 9 : m.t + dt;
					const wait = m.wall < 0 ? 0 : 0.45;
					const full = ease((m.t - wait) / 1.7);
					setLevel(m.to, full);
					if (m.wall >= 0) {
						const x = clamp(m.t / 0.75);
						lifts.set(m.wall, x);
						body.lift(m.wall, ease(x));
						body.pour(m.wall, m.to, clamp((m.t - 0.3) * 3) * clamp((0.9 - full) * 4));
					}
				}
				moves = moves.filter((m) => m.t < 2.3);
				busy = true;
			}
			// light
			if (glow !== glowTo) {
				glow = reducedMotion ? glowTo : clamp(glow + Math.sign(glowTo - glow) * (dt / 0.9));
				busy = true;
			}
			if (glow && !walk && !ring && phase === 'flood') for (const w of shut) body.shine(w, 1, false, 0.62 * ease(glow));
			if (walk) {
				walk.t += dt;
				const now = walk.t;
				let n = 0;
				const fade = 1 - ease(now / 0.7);
				const on = new Set<number>();
				walk.steps.forEach((s, i) => {
					const x = clamp((now - walk!.start[i]) / walk!.took[i]);
					if (x > 0) {
						on.add(s.wall);
						body.shine(s.wall, ease(x), planets[name].walls[s.wall][0] !== s.from, 1);
						body.spark(s.to, ease((x - 0.8) / 0.2));
					}
					if (x >= 1) n++;
				});
				for (const s of walk.steps) if (!on.has(s.wall)) body.shine(s.wall, 1, false, 0.62 * fade);
				const late = ease((now - walk.end + 0.6) / 0.8);
				for (const w of walk.over) body.shine(w, 1, false, Math.max(0.62 * fade, late), late > 0 ? 1 : 0);
				if (n !== walk.said) walk.each((walk.said = n));
				if (now > walk.end && walk.done) {
					walk.done();
					walk.done = null;
				}
				busy = now < walk.end + 0.5;
				// after the first steps the planet turns slowly, since the tree goes all the way around it
				spinTo = !reducedMotion && now > 3 && now < walk.end - 0.4 ? 0.5 : 0;
			}
			if (ring) {
				ring.t += dt;
				const rose = new Map<number, [number, boolean]>();
				ring.r.forEach((r, i) => {
					const x = clamp((ring!.t - 0.9 - 1.7 * i) / 1.5) * r.length;
					r.forEach((q, k) => x > k && rose.set(q.wall, [ease(clamp(x - k)), !q.forward]));
				});
				const corners = new Map<number, number>();
				for (const [w, [x]] of rose) for (const c of planets[name].walls[w]) corners.set(c, Math.max(corners.get(c) ?? 0, x));
				const dim = 1 - 0.78 * ease(ring.t / 0.8);
				for (const w of shut) {
					const r = rose.get(w);
					if (r) body.shine(w, r[0], r[1], 1, 1);
					else body.shine(w, 1, false, dim);
				}
				worlds[name].corners.forEach((_, c) => body.spark(c, corners.get(c) ?? 0.25 * dim, corners.has(c) ? 1 : 0));
				if (ring.t < 5) busy = true;
			}
			// at the beginning the gates that can be opened breathe a little
			if (phase === 'flood' && flood.wet.length === 1 && !moves.length && !down) body.hint(ready(planets[name], flood), reducedMotion ? 0.5 : 0.42 - 0.3 * Math.cos(2.4 * time));
			look();
			// (while nothing happens, the water still moves, as long as the reader is there)
			return busy || (reducedMotion ? false : undefined);
		}
		look();
		if (phase === 'tree' || phase === 'follow') {
			const root = api.corner();
			const { steps, over } = follow(planet, shut, root);
			api.walk(steps, over, root, (n) => (walked = n), () => (phase = 'tree'));
			walk!.t = 1e3;
		}
		if (phase === 'rings') {
			api.rings(rings(planet, shut));
			ring!.t = 1e3;
		}
		return {
			update,
			dispose() {
				api = null;
				for (const [w, b] of Object.entries(made)) {
					turned[w as Name] = b.g.quaternion.toArray();
					b.dispose();
				}
				light.dispose();
				stone.dispose();
				moss.dispose();
			}
		};
	}
	const sum = $derived(`${planet.corners}-${planet.walls.length}+${planet.fields}=${planet.corners - planet.walls.length + planet.fields}`);
</script>

{#snippet row(name: string, value: string, of: string, tone: string)}
	<div class="row {tone}"><dt>{name}</dt><dd><b>{value}</b>{#if of}<small>{of}</small>{/if}</dd></div>
{/snippet}

<div class="fp" class:narrow bind:clientWidth={W}>
	<div class="stage">
		<div class="world">
			<Scene3D
				{setup}
				{height}
				controls={false}
				camera={{ position: [0, 0, 6], fov: 24 }}
				label={world === 'ball'
					? t('A little round planet: walls of stone divide it into 20 green fields, with a gate in every wall. Arrow keys turn it, Enter lets the water in.', 'سیارهٔ کوچکِ گردی که دیوارهای سنگی آن را به ۲۰ زمینِ سبز تقسیم کرده‌اند و هر دیوار یک دریچه دارد. با کلیدهای جهت می‌چرخد و با Enter آب راه می‌افتد.')
					: t('A little planet in the shape of a torus: walls of stone divide it into 28 green fields, with a gate in every wall. Arrow keys turn it, Enter lets the water in.', 'سیارهٔ کوچکی به شکلِ چنبره که دیوارهای سنگی آن را به ۲۸ زمینِ سبز تقسیم کرده‌اند و هر دیوار یک دریچه دارد. با کلیدهای جهت می‌چرخد و با Enter آب راه می‌افتد.')}
			/>
		</div>
		<dl class="count ui">
			{@render row(t('fields under water', 'زمینِ زیرِ آب'), num(flood.wet.length), t(`of ${planet.fields}`, `از ${num(planet.fields)}`), 'water')}
			{@render row(t('gates opened', 'دریچهٔ باز'), num(flood.open.length), flood.open.length ? (isFa() ? `${num(flood.wet.length)} منهای یک` : `${flood.wet.length} − 1`) : '', 'water')}
			{@render row(t('walls still closed', 'دیوارِ بسته'), num(shut.length), phase === 'flood' ? t(`of ${planet.walls.length}`, `از ${num(planet.walls.length)}`) : summed ? (extra ? t(`${planet.corners} − 1 + 2`, `${num(planet.corners)} منهای یک، به‌علاوهٔ دو`) : t(`${planet.corners} − 1`, `${num(planet.corners)} منهای یک`)) : '', 'wall')}
			<div class="end" class:on={phase !== 'flood'}>
				{#if phase === 'follow'}
					{@render row(t('corners reached', 'گوشهٔ دیده‌شده'), num(walked + 1), t(`of ${planet.corners}`, `از ${num(planet.corners)}`), 'wall')}
					{@render row(t('walls followed', 'دیوارِ طی‌شده'), num(walked), '', 'wall')}
				{:else if summed}
					<p class="eq">
						<span>{t('walls', 'دیوارها')}</span>
						<span class="of"><i class="w">{num(flood.open.length)}</i> {t('open', 'باز')} + <i class="g">{num(shut.length)}</i> {t('closed', 'بسته')} = <b>{num(planet.walls.length)}</b></span>
					</p>
					<p class="eq last"><span>{t('corners − walls + fields', 'گوشه‌ها − دیوارها + زمین‌ها')}</span><span class="tex"><TeX tex={sum} /></span></p>
				{/if}
			</div>
		</dl>
	</div>
	<div class="says" aria-live="polite">
		<p class="first">{says[0]}</p>
		<p>{note || says[1]}</p>
	</div>
	<Controls>
		<Segmented
			bind:value={() => world, change}
			label={t('Which planet', 'کدام سیاره')}
			options={[
				{ value: 'ball', label: t('Ball', 'کره') },
				{ value: 'torus', label: t('Torus', 'چنبره') }
			]}
		/>
		{#if !allWet}
			<Button onclick={one} disabled={running}>{started ? t('Open one gate', 'باز کردنِ یک دریچه') : t('Fill one field', 'پُر کردنِ یک زمین')}</Button>
			<Button onclick={rest} disabled={running}>{t('Flood the rest', 'پُر کردنِ بقیه')}</Button>
		{:else if phase === 'flood' || phase === 'follow'}
			<Button variant="gold" onclick={goRound} disabled={phase === 'follow'}>{t('Follow the walls from one corner', 'از یک گوشه دنبالِ دیوارها بروید')}</Button>
		{:else if world === 'torus'}
			<Button variant="gold" onclick={crack} disabled={phase === 'rings'}>{t('Show the two rings', 'نمایشِ دو حلقه')}</Button>
		{:else}
			<Button variant="gold" onclick={() => change('torus')}>{t('Now the torus', 'حالا چنبره')}</Button>
		{/if}
		<Button variant="subtle" onclick={again} disabled={!started}>{t('Start again', 'از نو')}</Button>
	</Controls>
</div>

<style>
	.stage {
		display: grid;
		grid-template-columns: 1fr 15.5rem;
		gap: 0 0.5rem;
		align-items: center;
	}
	.world {
		min-width: 0;
	}
	.world :global(canvas:focus-visible) {
		outline: 2px solid var(--gold-bright);
		outline-offset: -6px;
		border-radius: 16px;
	}
	.count {
		margin: 0;
		padding-inline-end: 1.6rem;
	}
	.row {
		margin-bottom: 0.9rem;
	}
	.row dt {
		font-size: 0.76rem;
		color: var(--ink-dim);
	}
	.row dd {
		display: flex;
		align-items: baseline;
		gap: 0.55rem;
		margin: 0;
	}
	.row b {
		min-width: 1.35ch;
		font-family: var(--font-elegant);
		font-size: 2.35rem;
		font-weight: 600;
		line-height: 1.1;
		font-variant-numeric: lining-nums;
	}
	:global(html[lang='fa']) .row b {
		font-family: var(--font-body);
		font-size: 1.9rem;
		line-height: 1.35;
	}
	.row small {
		font-size: 0.86rem;
		color: var(--ink-faint);
	}
	.water b,
	.w {
		color: var(--teal);
	}
	.wall b,
	.g {
		color: var(--gold-bright);
	}
	.end {
		min-height: 9rem;
		padding-top: 0.9rem;
		border-top: 1px solid transparent;
		transition: border-color 0.5s;
	}
	.end.on {
		border-color: var(--line);
	}
	.eq {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		margin: 0 0 0.9rem !important;
		text-indent: 0;
		font-size: 0.76rem;
		line-height: 1.5;
		color: var(--ink-dim);
		animation: in 0.7s var(--ease);
	}
	.eq .of {
		font-size: 0.98rem;
		color: var(--ink);
	}
	.eq i,
	.eq b {
		font-style: normal;
		font-weight: 650;
	}
	.eq b {
		color: var(--ink-bright);
	}
	.eq.last {
		animation-delay: 0.5s;
		animation-fill-mode: backwards;
	}
	.tex {
		font-size: 1.16rem;
		color: var(--ink-bright);
	}
	@keyframes in {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
	}
	.says {
		max-width: 41rem;
		min-height: 6.4rem;
		margin: 0.4rem auto 0.6rem;
		padding: 0 1.2rem;
		text-align: center;
	}
	.says p {
		margin: 0 0 0.25rem !important;
		text-indent: 0;
		text-wrap: balance;
		line-height: 1.5;
		color: var(--ink);
	}
	.says .first {
		font-size: 1.1rem;
		font-weight: 600;
		color: var(--ink-bright);
	}
	/* on a phone the numbers stand in a row below the planet */
	.narrow .stage {
		grid-template-columns: 1fr;
	}
	.narrow .count {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0 0.6rem;
		padding: 0 1rem;
		text-align: center;
	}
	.narrow .row {
		margin: 0;
	}
	.narrow .row dt {
		min-height: 2.2em;
		display: grid;
		place-items: end center;
		font-size: 0.7rem;
		line-height: 1.25;
	}
	.narrow .row dd {
		flex-direction: column;
		align-items: center;
		gap: 0;
	}
	.narrow .row b {
		font-size: 1.9rem;
	}
	:global(html[lang='fa']) .narrow .row b {
		font-size: 1.55rem;
	}
	.narrow .row small {
		min-height: 1.4em;
		font-size: 0.74rem;
		line-height: 1.4;
	}
	.narrow .end {
		grid-column: 1 / -1;
		display: grid;
		grid-template-columns: 1.2fr 1fr;
		gap: 0 0.6rem;
		min-height: 0;
		margin-top: 0.3rem;
		padding-top: 0.3rem;
	}
	.narrow .end.on {
		min-height: 4.4rem;
		padding-top: 0.6rem;
	}
	.narrow .eq .of {
		font-size: 0.84rem;
		white-space: nowrap;
	}
	.narrow .eq {
		align-items: center;
		margin: 0 !important;
	}
	.narrow .says {
		min-height: 8.8rem;
		padding: 0 1rem;
	}
</style>
