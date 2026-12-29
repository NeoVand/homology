<script lang="ts">
	// The one in the boat (from the sixth film). Somebody sits in a boat in the middle of a pond and always points a lamp at the one who
	// walks round. How far the lamp has turned when the walker is back is a whole number, however the way is pulled, unless it is pulled
	// across the boat. The number is added up from the small turns along the way (way.ts); nobody tells it what to be.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import { num, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';
	import { Spark, V, aimDart, dart } from '$lib/three/glassware';
	import { disposeTree } from '$lib/three/materials';
	import { Follow, TAU, clamp, lerp, seg } from '$lib/three/motion';
	import { Beam, Boat, Pond, Walker, mitten } from '$lib/three/pond';
	import { Thread } from '$lib/three/thread';
	import { Touch, fit, onPlane } from '$lib/three/touch';
	import { N, along, drawn, even, goBack, lay, pull, turned, type Pt, type Walk } from './way';

	/** steps of the walker for one unit of the picture, so that the boat is as long as a rowing boat */
	const STEPS = 4;
	/** where the glove lies, as a part of the way */
	const GLOVE = 0.3;
	const FIRST: Pt = [-1.15, 0.1];
	const SECOND: Pt = [1.85, -0.35];

	let walk = $state<Walk>('once');
	let pair = $state(false);
	let glove = $state(false);
	/** how much of the way has been walked, from 0 to 1 */
	let clock = $state(1);
	let playing = $state(false);
	let W = $state(800);
	const narrow = $derived(W < 560);

	// what is read off the picture
	let steps = $state(0);
	let whole = $state<(number | null)[]>([1, 0]);
	let soFar = $state<number[] | null>(null);
	/** the reader has pulled the way since it was laid down, and what the number was before it last jumped */
	let pulled = $state(false);
	let before = $state<number | null>(null);

	// the way itself is kept here, so that a change of the light or of the window does not undo what the reader has pulled
	const shape = () => even(lay(walk, pair ? FIRST : [0, 0], pair ? 0.42 : 1));
	let base: Pt[] = shape();
	let from: Pt[] = base;
	let goal: Pt[] | null = null;
	/** the way is laid down anew, and then somebody walks it */
	const m = new Follow(1, 5);
	let start = false;
	let begun = false;

	let api = $state.raw<{ wake(): void } | null>(null);
	$effect(() => {
		void clock;
		api?.wake();
	});
	function anew() {
		[from, goal] = [base, shape()];
		m.put(0);
		playing = false;
		clock = 0;
		start = true;
		begun = false;
		pulled = false;
		before = null;
		api?.wake();
	}
	function drop() {
		glove = !glove;
		playing = false;
		clock = 0;
		start = true;
		begun = false;
		api?.wake();
	}

	function setup(ctx: SceneContext) {
		const { scene, camera, canvas, container, invalidate, onFrame, reducedMotion } = ctx;
		const G = new Pond();
		scene.add(G.g);
		const line = (n: number, o: ConstructorParameters<typeof Thread>[1]) => {
			const T = new Thread(n, o);
			// what is drawn on the water is never hidden by a wave or a boat
			T.mesh.material.depthTest = false;
			G.g.add(T.mesh);
			return T;
		};
		const eye = () => {
			const ring = Array.from({ length: 24 }, (_, i) => V(4 * Math.cos((TAU * i) / 24), 0, 4 * Math.sin((TAU * i) / 24)));
			fit(ctx, ring, { up: 57, left: 2, right: 2, top: 2, bottom: 2 });
			G.moon(camera.position, 1.25, -1.4);
		};
		const path = line(2 * N, { width: 2.7, halo: 15, tone: 'gold', order: 20, waves: 2 });
		// two boats, each with its lamp, its beam and the dial on which one sees how far it has turned
		const boats = (['violet', 'teal'] as const).map((tone, i) => {
			const b = new Boat(G.u);
			const beam = new Beam(G.u, 12);
			const glow = new Spark('gold', 0.05, 8);
			G.g.add(b.g, beam.mesh, glow);
			return {
				b,
				beam,
				glow,
				r: i ? 0.78 : 0.92,
				ring: line(120, { width: 1, halo: 6, tone: 'blue', order: 8 }),
				laps: [0, 1, 2].map(() => line(120, { width: 2.7, halo: 13, tone, order: 9 })),
				mark: line(2, { width: 1.5, halo: 6, tone: 'ivory', order: 10 }),
				tip: G.g.add(dart(V(), V(1), V(0, 1), tone, 0.2)).children.at(-1) as ReturnType<typeof dart>,
				/** 1 while the walker stands where the lamp is, and there is no direction to point in */
				lost: new Follow(0, 6),
				/** 1 while the way runs through the boat */
				open: new Follow(0, 9),
				a: 0
			};
		});
		boats.forEach((b) => {
			b.tip.renderOrder = 11;
			b.tip.material.depthTest = false;
		});
		const who = new Walker(G.u, 30);
		const light = new Spark('gold', 0.045, 9);
		light.traverse((o) => (o.renderOrder = 32));
		boats.forEach((b) => b.glow.traverse((o) => (o.renderOrder = 28)));
		const lost = mitten(G.u, 24);
		// (it is small, as gloves are: a ring in the water shows where it lies)
		const wave = line(60, { width: 1, halo: 7, tone: 'rose', order: 19 });
		G.g.add(who.g, light, lost);
		// the place where the way is taken hold of
		const bead = new Spark('gold', 0.085, 8);
		bead.traverse((o) => (o.renderOrder = 34));
		G.g.add(bead);
		const beadK = new Follow(1, 9);

		const two = new Follow(pair ? 1 : 0, 4.5);
		const off = new Follow(glove ? 1 : 0, 4.5);
		const k = new Follow(clock, 16);
		// when a new walk begins, what the dials showed at the end of the last one goes out softly
		const fresh = new Follow(1, 6);
		let old = [0, 0];
		let part = [0, 0];
		let way: Pt[] = base;
		let L = along(way);
		let time = 0;
		let [heading, going] = [0, 0];

		// ── taking hold of the way, anywhere
		const flat = new ctx.THREE.Plane(V(0, 1, 0), 0);
		let hot: number | null = null;
		/** the point of the way in the hand (and which one that is of the way without the detour for the glove) */
		let held: { i: number; b: number; from: [number, number]; base: Pt[] } | null = null;
		const seen = V();
		const near = (x: number, y: number, reach: number) => {
			let [best, d] = [-1, reach];
			for (let i = 0; i < N; i++) {
				seen.set(way[i][0], 0, -way[i][1]).project(camera);
				const e = Math.hypot(((seen.x + 1) / 2) * container.clientWidth - x, ((1 - seen.y) / 2) * container.clientHeight - y);
				if (e < d) [best, d] = [i, e];
			}
			return best < 0 ? null : best;
		};
		const spot = (e: { clientX: number; clientY: number }): [number, number] => {
			const r = canvas.getBoundingClientRect();
			return [e.clientX - r.left, e.clientY - r.top];
		};
		/** which point of the way without the detour for the glove lies at the point i of the way */
		const under = (i: number) => {
			let [best, d] = [i, Infinity];
			base.forEach((q, j) => {
				const e = Math.hypot(q[0] - way[i][0], q[1] - way[i][1]) + 0.002 * Math.abs(i - j);
				if (e < d) [best, d] = [j, e];
			});
			return best;
		};
		/** from now on the reader's hand decides: the walk is over, and everybody is at home */
		const take = () => {
			if (goal) [base, goal] = [goal, null];
			m.put(1);
			start = begun = playing = false;
			clock = 1;
			pulled = true;
		};
		const give = (b: Pt[], i: number, d: Pt) => (base = pull(b, i, d, pair ? 1.25 : 1.9, 2.92));
		let last = far();
		function far() {
			return way.reduce((i, q, j) => (q[0] < way[i][0] ? j : i), 0);
		}
		const down = (e: PointerEvent) => {
			if (e.button) return;
			const p = spot(e);
			const i = near(...p, e.pointerType === 'mouse' ? 22 : 32);
			if (i === null) return;
			e.preventDefault();
			canvas.setPointerCapture(e.pointerId);
			take();
			held = { i, b: under(i), from: p, base };
			hot = last = i;
			canvas.style.cursor = 'grabbing';
			invalidate();
		};
		const move = (e: PointerEvent) => {
			const p = spot(e);
			if (!held) {
				if (e.pointerType !== 'mouse') return;
				const i = near(...p, 22);
				canvas.style.cursor = i === null ? '' : 'grab';
				if (i !== hot) invalidate();
				hot = i;
				return;
			}
			const [a, b] = [onPlane(ctx, ...held.from, flat), onPlane(ctx, ...p, flat)];
			if (!a || !b) return;
			give(held.base, held.b, [b.x - a.x, a.z - b.z]);
			invalidate();
		};
		const settle = (i: number) => {
			// the points are spread evenly again, and the hand stays where it was
			const q = base[i];
			base = even(base);
			return base.reduce((s, p, j) => (Math.hypot(p[0] - q[0], p[1] - q[1]) < Math.hypot(base[s][0] - q[0], base[s][1] - q[1]) ? j : s), 0);
		};
		const up = () => {
			if (!held) return;
			last = settle(held.b);
			held = hot = null;
			canvas.style.cursor = '';
			invalidate();
		};
		const leave = () => {
			if (held) return;
			hot = null;
			invalidate();
		};
		// a finger on the way pulls it; everywhere else it scrolls the page
		const touch = (e: TouchEvent) => {
			if (e.touches.length === 1 && near(...spot(e.touches[0]), 32) !== null) e.preventDefault();
		};
		canvas.style.touchAction = 'pan-y';
		canvas.addEventListener('pointerdown', down);
		canvas.addEventListener('pointermove', move);
		canvas.addEventListener('pointerup', up);
		canvas.addEventListener('pointercancel', up);
		canvas.addEventListener('pointerleave', leave);
		canvas.addEventListener('touchstart', touch, { passive: false });
		// with the keyboard, at four places of it
		const quarters = [0, 1, 2, 3].map((q) => {
			let i = (((q + 1) * N) / 4) % N;
			const at = () => i;
			const T: Touch = new Touch(ctx, {
				label: t(`The path, place ${q + 1} of 4: the arrow keys pull it`, `راه، جای ${num(q + 1)} از ${num(4)}: با کلیدهای جهت بکشیدش`),
				round: true,
				key: (x, y) => {
					take();
					give(base, i, [0.2 * x, 0.2 * y]);
					last = i = settle(i);
				}
			});
			T.el.style.pointerEvents = 'none';
			return { T, at };
		});

		const [p, q, dir] = [V(), V(), V()];
		const on = (l: number, out = V()) => {
			let [lo, hi] = [0, N];
			while (hi - lo > 1) {
				const mid = (lo + hi) >> 1;
				if (L[mid] <= l) lo = mid;
				else hi = mid;
			}
			const f = clamp((l - L[lo]) / Math.max(1e-9, L[hi] - L[lo]));
			const [a, b] = [way[lo], way[hi % N]];
			out.set(lerp(a[0], b[0], f), 0, -lerp(a[1], b[1], f));
			return lo + f;
		};
		function pose(dt: number) {
			eye();
			if (goal) {
				const [a, b, x] = [from, goal, m.x];
				base = x >= 1 ? b : a.map((v, i) => [lerp(v[0], b[i][0], x), lerp(v[1], b[i][1], x)]);
				if (x >= 1) goal = null;
			}
			const g = goBack(base, GLOVE, off.x);
			way = g.way;
			L = along(way);
			const ink = drawn(way);
			path.lay((x, o) => {
				const i = x * 2 * N;
				const [a, b] = [ink[Math.floor(i) % (2 * N)], ink[(Math.floor(i) + 1) % (2 * N)]];
				const f = i - Math.floor(i);
				return o.set(lerp(a[0], b[0], f), 0.01, -lerp(a[1], b[1], f));
			}).at(1, 1);
			// the glove lies on the water until it has been fetched
			const l = k.x * L[N];
			const index = on(l, p);
			const fetched = seg(index / N, GLOVE + 0.002, GLOVE + 0.03) * (k.x < 1 ? 1 : 0);
			lost.visible = off.x > 0.02;
			lost.position.set(g.glove[0], 0.02, -g.glove[1]);
			lost.rotation.y = 0.7;
			lost.scale.setScalar(off.x * (1 - 0.999 * fetched));
			const u = reducedMotion ? 0.4 : (0.4 * time) % 1;
			const [wx, wy, wr] = [g.glove[0], g.glove[1], 0.12 + 0.2 * u];
			wave.lay((x, o) => o.set(wx + wr * Math.cos(TAU * x), 0.008, -wy - wr * Math.sin(TAU * x))).at(1, 0.9 * off.x * (1 - fetched) * (reducedMotion ? 1 : Math.sin(Math.PI * Math.min(1, 1.25 * u + 0.02)) ** 0.6));
			// the walker, who looks where the way goes
			on(Math.max(0, l - 0.08), q);
			on(Math.min(L[N], l + 0.08), dir).toFixed();
			dir.sub(q);
			const aim = Math.atan2(-dir.z, dir.x);
			heading += Math.atan2(Math.sin(aim - heading), Math.cos(aim - heading)) * (reducedMotion || !dt ? 1 : 1 - Math.exp(-dt * 9));
			who.g.position.copy(p);
			who.g.rotation.y = heading;
			who.at(l * 5.2, going);
			who.g.updateMatrixWorld(true);
			light.position.set(...Walker.HAND);
			who.g.localToWorld(light.position);
			G.lamp(0, light.position, 1);
			G.feet(p.x, -p.z);
			// the boats
			const at: Pt[] = [[lerp(0, FIRST[0], two.x), lerp(0, FIRST[1], two.x)], SECOND];
			const now: (number | null)[] = [];
			part = [];
			boats.forEach((b, i) => {
				const there = i ? two.x : 1;
				const [cx, cy] = at[i];
				const T = turned(way, at[i]);
				now.push(T.turns);
				const lo = Math.min(N - 1, Math.floor(index));
				const a0 = T.angle[0];
				const a = lerp(T.angle[lo], T.angle[lo + 1], index - lo);
				part.push((a - a0) / TAU);
				const d = Math.hypot(p.x - cx, -p.z - cy);
				b.lost.step(d < 0.3 ? 1 : 0, dt, reducedMotion);
				b.open.step(T.turns === null ? 1 : 0, dt, reducedMotion);
				const x = b.lost.x;
				// (with nobody to point at, it gropes from side to side)
				b.a = a + x * (0.9 * Math.sin(1.9 * time) + 0.35 * Math.sin(4.3 * time));
				const s = there * 0.8;
				b.b.g.visible = there > 0.01;
				b.b.g.scale.setScalar(Math.max(1e-3, s * (i ? 0.88 : 1)));
				b.b.g.position.set(cx, 0.078 + 0.006 * Math.sin(1.1 * time + 2 * i), -cy);
				b.b.g.rotation.set(0.018 * Math.sin(0.9 * time + i), b.a, 0.012 * Math.sin(1.3 * time + 1 + i), 'YXZ');
				b.b.g.updateMatrixWorld(true);
				b.glow.position.set(...Boat.LAMP);
				b.b.g.localToWorld(b.glow.position);
				b.glow.fade(there);
				b.glow.visible = there > 0.01;
				G.lamp(1 + i, b.glow.position, 0.75 * there);
				G.boat(i, cx, cy, b.a, there);
				// from the lamp to the lantern
				q.copy(light.position).sub(b.glow.position);
				const reach = Math.hypot(q.x, q.z);
				b.beam.at(b.glow.position, lerp(Math.atan2(-q.z, q.x), b.a, x), lerp(reach, 0.8, x), there * (1 - 0.6 * x));
				// the dial: one ring for every whole turn, further out each time
				const showing = start ? old[i] : part[i];
				const round = showing * TAU;
				const [n, r, dim] = [Math.abs(showing), b.r, there * (1 - 0.8 * b.open.x) * (start ? 1 - fresh.x : 1)];
				const put = (radius: number, angle: number, o = V()) => o.set(cx + radius * Math.cos(angle), 0.01, -cy - radius * Math.sin(angle));
				b.ring.lay((z, o) => put(r, TAU * z, o)).at(1, 0.55 * there);
				b.laps.forEach((T2, j) => {
					const f = clamp(n - j);
					T2.lay((z, o) => put(r + 0.11 * j, a0 + Math.sign(round || 1) * TAU * z, o)).at(f, f > 0.004 ? dim : 0);
				});
				const rings = Math.max(0, Math.ceil(n - 1e-6) - 1);
				b.mark.lay((z, o) => put(lerp(r - 0.11, r + 0.11 + 0.11 * Math.min(2, rings), z), a0, o)).at(1, 0.9 * there);
				const e = put(r + 0.11 * Math.min(2, rings), a0 + round);
				const s1 = Math.sign(round || 1);
				aimDart(b.tip, e, V(-Math.sin(a0 + round) * s1, 0, -Math.cos(a0 + round) * s1), V(0, 1, 0));
				b.tip.scale.setScalar(0.2);
				b.tip.material.opacity = dim * clamp(14 * n - 0.4);
				b.tip.visible = b.tip.material.opacity > 0.01;
			});
			// where one can take hold of it
			const focus = quarters.find((v) => v.T.hot);
			const h = held?.i ?? (focus ? focus.at() : (hot ?? last));
			bead.position.set(way[h][0], 0.015, -way[h][1]);
			const beat = reducedMotion ? 0 : 0.12 * Math.sin(2.4 * time);
			bead.fade(beadK.x).scale.setScalar((held || focus || hot !== null ? 1.25 : 0.9 + beat) * (narrow ? 1.25 : 1));
			quarters.forEach((v) => v.T.over(bead, 0, 0, true, 34, V(way[v.at()][0], 0.015, -way[v.at()][1]).sub(bead.position).divideScalar(bead.scale.x)));
			// what can be read off
			const s = Math.round(STEPS * L[N]);
			if (s !== steps) steps = s;
			if (!goal && pulled && now[0] !== null && whole[0] !== null && now[0] !== whole[0]) before = whole[0];
			if (now[0] === null && whole[0] !== null && pulled) before = whole[0];
			if (now[0] !== whole[0] || now[1] !== whole[1]) whole = now;
			const read = k.x < 1 ? part.map((v) => Math.round(100 * v) / 100 || 0) : null;
			if (String(read) !== String(soFar)) soFar = read;
		}
		pose(0);
		onFrame((_, dt) => {
			const d = Math.min(dt, 0.05);
			if (!reducedMotion) time += d;
			if (start && !begun) {
				begun = true;
				fresh.put(0);
				old = part;
				// (the end of the way is where it begins: from there nobody has to run back)
				if (k.x > 0.999) k.put(0);
			}
			const was = k.x;
			beadK.step(start ? 0 : 1, d, reducedMotion);
			const moving = [fresh.step(1, d, reducedMotion), m.step(1, d, reducedMotion), two.step(pair ? 1 : 0, d, reducedMotion), off.step(glove ? 1 : 0, d, reducedMotion), k.step(clock, d, reducedMotion)].some(Boolean);
			const speed = reducedMotion ? 0 : clamp((Math.abs(k.x - was) * L[N]) / Math.max(1e-3, d) / 0.6);
			going += (speed - going) * (1 - Math.exp(-6 * d));
			pose(d);
			// (whoever moves the clock in the meantime wants to see that moment, and not the walk)
			if (start && clock !== 0) start = begun = false;
			if (start && !moving) {
				start = begun = false;
				playing = true;
				last = far();
			}
			return moving || held ? true : reducedMotion ? false : undefined;
		});
		api = { wake: invalidate };
		return {
			dispose() {
				api = null;
				canvas.removeEventListener('pointerdown', down);
				canvas.removeEventListener('pointermove', move);
				canvas.removeEventListener('pointerup', up);
				canvas.removeEventListener('pointercancel', up);
				canvas.removeEventListener('pointerleave', leave);
				canvas.removeEventListener('touchstart', touch);
				quarters.forEach((v) => v.T.remove());
				disposeTree(G.g);
				scene.remove(G.g);
			}
		};
	}

	const reading = (i: number) => (whole[i] === null ? '\\(?\\)' : `\\(${soFar ? soFar[i].toFixed(2) : whole[i]}\\)`);
	const times = (n: number) => {
		const k = Math.abs(n);
		const s = k === 1 ? t('one whole turn', 'یک دورِ کامل') : k === 2 ? t('two whole turns', 'دو دورِ کامل') : t(`${k} whole turns`, `${num(k)} دورِ کامل`);
		return n < 0 ? t(`${s} the other way`, `${s} در جهتِ برعکس`) : s;
	};
	const sub = $derived.by(() => {
		const n = whole[0];
		if (n === null)
			return t(
				'Now the path runs right through the boat. When the walker gets there, the one with the lamp does not know where to point, and there is no number.',
				'حالا راه درست از وسطِ قایق رد می‌شود. وقتی رهگذر به آنجا برسد، کسی که چراغ دستش است نمی‌داند رو به کجا بگیردش، و عددی در کار نیست.'
			);
		if (soFar)
			return glove
				? t('Going back for the glove turns the lamp back as well, so that part cancels out.', 'رهگذر که برای برداشتنِ دستکش برمی‌گردد، چراغ هم برمی‌گردد و آن تکه با خودش خنثی می‌شود.')
				: pair
					? t('Both lamps point at the walker. One of them turns round and round, the other only swings to and fro.', 'هر دو چراغ رو به رهگذرند. یکی مدام می‌چرخد و آن یکی فقط این‌ور و آن‌ور می‌رود.')
					: walk === 'back'
						? t('Half way round the walker turns back, and the lamp turns back too.', 'رهگذر از نیمهٔ راه برمی‌گردد و چراغ هم با او برمی‌گردد.')
						: t('The lamp always points at the walker. The violet line shows how far it has turned.', 'چراغ همیشه رو به رهگذر است. خطِ بنفش نشان می‌دهد چقدر چرخیده است.');
		if (pulled && before !== null && before !== n)
			return t(
				`The path has been pulled across the boat, and the number has jumped from \\(${before}\\) to \\(${n}\\).`,
				`راه از روی قایق رد شد و عدد از \\(${before}\\) پرید به \\(${n}\\).`
			);
		if (pair && whole[1] !== null)
			return pulled
				? t('Each boat has a number of its own. It changes only when the path is pulled across that boat.', 'هر قایق عددِ خودش را دارد، و این عدد فقط وقتی عوض می‌شود که راه از روی همان قایق رد شود.')
				: t('The path goes round one boat and past the other. It is one and the same path, and still each boat has a number of its own.', 'راه دورِ یکی از قایق‌ها می‌گردد و از کنارِ آن یکی رد می‌شود. راه همان یک راه است، ولی هر قایق عددِ خودش را دارد.');
		if (pulled)
			return n
				? t(`The path is a different one now, and the lamp still makes ${times(n)}.`, `راه دیگر آن راهِ قبلی نیست، ولی چراغ باز هم ${times(n)} می‌زند.`)
				: t('The path is a different one now, and all in all the lamp still does not turn.', 'راه دیگر آن راهِ قبلی نیست، ولی چراغ باز هم روی‌هم‌رفته هیچ دوری نمی‌زند.');
		return n
			? t(`The walker is back, and the lamp points where it pointed at first. Meanwhile it has made ${times(n)}.`, `رهگذر برگشته و چراغ رو به همان طرفی است که اول بود. در این مدت ${times(n)} زده است.`)
			: t('The lamp went one way, and then all the way back again. All in all it has not turned at all.', 'چراغ اول از یک طرف چرخید و بعد همهٔ راه را برگشت. روی‌هم‌رفته هیچ دوری نزده است.');
	});
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D
			{setup}
			height={narrow ? 318 : 470}
			camera={{ position: [0, 12, 8], fov: 26 }}
			controls={false}
			label={t(
				'A pond, seen from above. Somebody in a boat in the middle always points a lamp at a walker, who goes along a closed golden path round the boat',
				'برکه‌ای از بالا. کسی که وسطِ برکه در قایق نشسته چراغی را همیشه رو به رهگذری می‌گیرد که روی یک خطِ طلاییِ بسته دورِ قایق راه می‌رود'
			)}
		/>
	{/key}
</div>
<div class="readout">
	<div class="numbers">
		<div class="one way">
			<span class="big">{@html renderMathInText(`\\(${steps}\\)`)}</span>
			<span class="what">{t('length, in steps', 'طولِ راه، به قدم')}</span>
		</div>
		<div class="one lamp">
			<span class="big">{@html renderMathInText(reading(0))}</span>
			<span class="what">{t('turns of the lamp', 'دورهای چراغ')}</span>
		</div>
		{#if pair}
			<div class="one other">
				<span class="big">{@html renderMathInText(reading(1))}</span>
				<span class="what">{t('of the other lamp', 'دورهای چراغِ دیگر')}</span>
			</div>
		{/if}
	</div>
	<div class="sub" aria-live="polite">{@html renderMathInText(sub)}</div>
</div>
<Controls>
	<Segmented
		bind:value={walk}
		onchange={anew}
		label={t('How the walker goes', 'رهگذر چطور برود')}
		options={[
			{ value: 'once', label: t('once', 'یک دور') },
			{ value: 'twice', label: t('twice', 'دو دور') },
			{ value: 'back', label: t('back again', 'رفت و برگشت') },
			{ value: 'other', label: t('the other way', 'از آن طرف') }
		]}
	/>
	<Button active={glove} onclick={drop}>{t('Drop a glove', 'دستکشی بیندازید')}</Button>
	<Toggle bind:checked={pair} onchange={anew} label={t('A second boat', 'یک قایقِ دیگر')} />
	<Timeline bind:value={clock} bind:playing duration={walk === 'twice' ? 14 : 9} even label={t('Walk', 'راه بروید')} />
</Controls>

<style>
	.readout {
		text-align: center;
		padding: 0.4rem 1rem 0.8rem;
	}
	.numbers {
		display: flex;
		justify-content: center;
		gap: 0.4rem 1.4rem;
	}
	/* (each number has a place of its own width, so that nothing moves when it changes) */
	.one {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 9.4rem;
		min-width: 0;
	}
	.big {
		font-size: 1.7rem;
		line-height: 1.3;
	}
	.what {
		font-size: 0.82rem;
		line-height: 1.35;
		color: var(--ink-dim);
	}
	.way .big {
		color: var(--gold-bright);
	}
	.lamp .big {
		color: var(--violet);
	}
	.other .big {
		color: var(--teal);
	}
	.sub {
		margin: 0.5rem auto 0;
		max-width: 38rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
		min-height: 3.5em;
	}
	@container (max-width: 480px) {
		.numbers {
			gap: 0.4rem;
		}
		.big {
			font-size: 1.45rem;
		}
		.sub {
			min-height: 6em;
		}
	}
</style>
