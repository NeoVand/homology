<script lang="ts">
	// Al-Khwarizmi's riddle, solved with tiles (from the second film). Cut the strip in two, lay the halves along two
	// sides of the square, fill the corner, count. The tiles are true to scale. Then the same on the line of numbers,
	// where the mirror at zero holds the second answer.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { Block, Pane, Spark, V } from '$lib/three/glassware';
	import { disposeTree, type PaletteName } from '$lib/three/materials';
	import { Clock, Follow, clamp, lerp, seg } from '$lib/three/motion';
	import { Hop, NumberLine } from '$lib/three/numberLine';
	import { Tag } from '$lib/three/tags';
	import { Touch, change, frame, onPlane } from '$lib/three/touch';
	import { renderMathInText } from '$lib/katex/render';
	import { num, t } from '$lib/i18n';

	/** x² + 2bx = c, and its positive answer x */
	const RIDDLES = [
		{ b: 5, c: 39, x: 3 },
		{ b: 3, c: 16, x: 2 },
		{ b: 4, c: 20, x: 2 }
	];
	let which = $state(0);
	let view = $state<'tiles' | 'line'>('tiles');
	const q = $derived(RIDDLES[which]);
	const side = $derived(q.x + q.b);
	// the line of numbers goes one step past everything that is said about it
	const [from, to] = $derived([-side - q.b - 1, side + 1]);

	// with tiles: has the strip been cut, which of its halves and the corner lie in their places, are the tiles counted
	let cut = $state(false);
	let laid = $state([false, false, false]);
	// the place each of them goes to: the halves may change places, for they are equal
	let dest = [0, 1, 2];
	let counted = $state(false);
	const stage = $derived(!cut ? 0 : !(laid[0] && laid[1]) ? 1 : !laid[2] ? 2 : !counted ? 3 : 4);
	// on the line: where the light stands, has it found its mirror image, and has b been taken away from both
	let y = $state(RIDDLES[0].b + RIDDLES[0].x);
	let found = $state(false);
	let taken = $state(false);

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	function again() {
		if (view === 'tiles') {
			cut = counted = false;
			laid = [false, false, false];
			dest = [0, 1, 2];
		} else {
			y = side;
			found = taken = false;
		}
		api?.wake();
	}
	function choose(i: number) {
		which = i;
		cut = counted = found = taken = false;
		laid = [false, false, false];
		dest = [0, 1, 2];
		y = RIDDLES[i].x + RIDDLES[i].b;
		api?.renew();
	}
	function look(v: 'tiles' | 'line') {
		view = v;
		api?.renew();
	}
	function put(i: number) {
		laid[i] = true;
		api?.wake();
	}
	function stand(v: number) {
		if (taken) return;
		y = clamp(Math.round(v), from, to);
		if (y === -side) found = true;
		api?.wake();
	}
	function next() {
		if (view === 'line') {
			if (!found) stand(-side);
			else taken = true;
		} else if (stage === 0) cut = true;
		else if (stage === 1) laid = [true, true, false];
		else if (stage === 2) laid[2] = true;
		else if (stage === 3) counted = true;
		else return look('line');
		api?.wake();
	}

	let W = $state(800);
	const narrow = $derived(W < 560);

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, beforeRender, invalidate, project } = ctx;
		interface Picture {
			step(dt: number): boolean;
			pose(): void;
			touch(): void;
			dispose(): void;
		}
		let clock = 0;

		// ── the tiles ──────────────────────────────────────────────────────
		function tiles(): Picture {
			const { x, b } = q;
			const U = 3.52 / (x + b);
			const [w, f, th, g] = [x * U, b * U, 0.26, 0.07];
			const G = new THREE.Group();
			scene.add(G);
			const square = new Block(w, w, th, { tint: 'violet' });
			const whole = new Block(2 * f, w, th, { tint: 'teal', order: 1.9 });
			const halves = [0, 1].map(() => new Block(f, w, th, { tint: 'teal' }));
			const corner = new Block(f, f, th, { tint: 'gold' });
			G.add(square, whole, ...halves, corner);
			// the big square has its upper left corner here
			const O = V(-(w + f + g) / 2, (w + f + g) / 2, 0);
			const at = (px: number, py: number) => V(O.x + px, O.y - py, 0);
			const home = [at(w + g + f / 2, w / 2), at(w / 2, w + g + f / 2), at(w + g + f / 2, w + g + f / 2)];
			const low = -1.15;
			square.position.copy(at(w / 2, w / 2));
			whole.position.set(0, low, 0);
			/** where a piece waits until it is laid (never where the other half already lies) */
			const waits = (i: number) => (i === 2 ? V(home[2].x + (narrow ? 0.62 : 1.05), home[2].y - (narrow ? 0.5 : 0.3), 0.75) : V((i && !(laid[0] && dest[0] === 1) ? -1 : 1) * (f / 2 + (cut ? 0.08 : 0)), low, 0));
			const pieces = [...halves, corner].map((o, i) => {
				const p = laid[i] ? home[dest[i]] : waits(i);
				return { o, i, x: new Follow(p.x, 6), y: new Follow(p.y, 6), z: new Follow(p.z, 6), turn: new Follow(dest[i] === 1 && laid[i] ? 1 : 0, 6), warm: new Follow(0, 14), hand: null as ReturnType<typeof V> | null, grip: V() };
			});
			const isCut = new Follow(cut ? 1 : 0, 9);
			const ready = new Follow(laid[0] && laid[1] ? 1 : 0, 5);
			const small: { o: Block; i: number; j: number }[] = [];
			const unit = new Block(U * 0.93, U * 0.93, 0.12, { r: 0.02 });
			for (let i = 0; i < x + b; i++)
				for (let j = 0; j < x + b; j++) {
					const tint = (['violet', 'teal', 'gold'] as PaletteName[])[Number(i >= x) + Number(j >= x)];
					const o = new Block(U * 0.93, U * 0.93, 0.12, { tint, r: 0.02, order: 2.05, geometry: unit.geometry });
					o.position.set(O.x + g / 2 + (i + 0.5) * U, O.y - g / 2 - (j + 0.5) * U, 0);
					G.add(o);
					small.push({ o, i, j });
				}
			const count = new Clock(counted ? 1.4 : 0);

			const name = (src: string, size: number, color?: string) => new Tag(ctx, src, { size, color });
			const s = narrow ? 1.05 : 1.3;
			const dim = 'var(--ink-dim)';
			const names = { square: name('x^2', s), whole: name(`${2 * b}x`, s), halves: halves.map(() => name(`${b}x`, s)), corner: name(`${b * b}`, s) };
			const sides = [
				{ tag: name('x', s, dim), p: at(w / 2, -0.32) },
				{ tag: name('x', s, dim), p: at(-0.32, w / 2) },
				{ tag: name(`${b}`, s, dim), p: at(w + g + f / 2, -0.32), of: 0 },
				{ tag: name(`${b}`, s, dim), p: at(-0.32, w + g + f / 2), of: 1 }
			];
			const face = V(0, 0, th / 2);
			/** the free place that the piece in the reader's hand is near, or -1 */
			const near = (p: (typeof pieces)[number], reach: number) => {
				if (!p.hand) return -1;
				for (const h of p.i === 2 ? [2] : [0, 1])
					if (!pieces.some((o) => laid[o.i] && dest[o.i] === h) && Math.hypot(p.hand.x - home[h].x, p.hand.y - home[h].y) < reach * f) return h;
				return -1;
			};
			const stripTouch = new Touch(ctx, { label: t('the strip: cut it in two', 'نوار: آن را دو نیم کنید'), press: () => ((cut = true), invalidate()) });
			const touches = pieces.map(
				(p, i) =>
					new Touch(ctx, {
						label: i < 2 ? t('half of the strip: lay it along the square', 'نیمهٔ نوار: آن را کنارِ مربع بگذارید') : t('the missing corner: put it in its place', 'گوشهٔ گمشده: آن را سرِ جایش بگذارید'),
						press: () => put(i),
						drag: (px, py, start) => {
							G.updateWorldMatrix(true, false);
							const plane = new THREE.Plane(V(0, 0, 1), -0.35).applyMatrix4(G.matrixWorld);
							const hit = onPlane(ctx, px, py, plane);
							if (!hit) return;
							G.worldToLocal(hit);
							if (start) p.grip.set(p.x.x - hit.x, p.y.x - hit.y, 0);
							p.hand = hit.add(p.grip).setZ(0.35);
						},
						drop: () => {
							const to = near(p, 0.75);
							p.hand = null;
							if (to < 0) return;
							if (i < 2) dest = [to === i ? 0 : 1, to === i ? 1 : 0, 2];
							laid[i] = true;
						}
					})
			);
			const movable = (i: number) => !laid[i] && (i < 2 ? cut : laid[0] && laid[1]);
			return {
				step(dt) {
					const go = [isCut.step(cut ? 1 : 0, dt, reducedMotion), ready.step(laid[0] && laid[1] ? 1 : 0, dt, reducedMotion), count.step(counted ? 1.4 : 0, dt, reducedMotion)];
					for (const p of pieces) {
						const to = p.hand ?? (laid[p.i] ? home[dest[p.i]] : waits(p.i));
						for (const a of [p.x, p.y, p.z]) a.quick = p.hand ? 22 : 6;
						go.push(p.x.step(to.x, dt, reducedMotion), p.y.step(to.y, dt, reducedMotion), p.z.step(to.z, dt, reducedMotion));
						go.push(p.turn.step((laid[p.i] ? dest[p.i] : near(p, 1.1)) === 1 ? 1 : 0, dt, reducedMotion));
						go.push(p.warm.step(touches[p.i].hot && movable(p.i) ? 1 : 0, dt, reducedMotion));
					}
					return go.some(Boolean);
				},
				pose() {
					frame(ctx, narrow ? { w: 5.5, h: 4.7, x: 0.1, y: 0 } : { w: 5.4, h: 4.75, x: 0.12, y: 0 });
					G.rotation.set(-0.2, -0.2 + 0.05 * Math.sin(0.25 * clock), 0);
					const n = count.t / 1.4;
					const big = 1 - seg(n, 0, 0.75);
					square.fade(big);
					// the two halves come up over the whole strip, and with them the cut
					const c = isCut.x;
					whole.fade(c > 0.02 ? 0 : 1);
					names.whole.pin(V(0, low, th / 2), G).show(1 - 2.5 * c);
					names.square.pin(face, square).show(big);
					pieces.forEach((p, i) => {
						// a piece on its way passes over the others
						const [a, b2] = [laid[i] ? home[dest[i]] : waits(i), p.o.position];
						b2.set(p.x.x, p.y.x, p.z.x + 0.5 * clamp(1.2 * Math.hypot(p.x.x - a.x, p.y.x - a.y) * (p.hand ? 0 : 1)));
						p.o.rotation.z = (Math.PI / 2) * p.turn.x;
						const there = i < 2 ? (c > 0.02 ? 1 : 0) : clamp(1.4 * ready.x - 0.4);
						p.o.fade(there * big);
						p.o.u.uGlow.value = 1 + 0.8 * p.warm.x;
						(i < 2 ? names.halves[i] : names.corner).pin(face, p.o).show((i < 2 ? clamp(2 * c - 1) : there) * big);
					});
					for (const e of sides) {
						const p = pieces[e.of === undefined ? 0 : dest.indexOf(e.of)];
						const there = laid[p.i] ? 1 - clamp(1.5 * Math.hypot(p.x.x - home[dest[p.i]].x, p.y.x - home[dest[p.i]].y)) : 0;
						e.tag.pin(e.p, G).show(e.of === undefined ? 1 : there);
					}
					for (const { o, i, j } of small) {
						const late = 0.3 * ((i + j) / (2 * (x + b) - 2));
						o.fade(seg(n, 0.1 + late, 0.6 + late));
					}
				},
				touch() {
					const box = (o: Block) => (Math.abs(o.rotation.z) > 0.8 ? [o.h, o.w] : [o.w, o.h]);
					stripTouch.over(whole, 2 * f, w, !cut);
					pieces.forEach((p, i) => touches[i].over(p.o, box(p.o)[0], box(p.o)[1], movable(i)));
				},
				dispose() {
					for (const x of [names.square, names.whole, ...names.halves, names.corner, ...sides.map((e) => e.tag)]) x.h.remove();
					for (const x of [stripTouch, ...touches]) x.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		// ── the line ───────────────────────────────────────────────────────
		function line(): Picture {
			const { x, b } = q;
			const n = x + b;
			const [u, Y] = [0.44, 0.1];
			const [low, top] = [from, to];
			const L = new NumberLine(ctx, { from: low, to: top, u, r: 0.32, front: 0.85, names: [-n - b, -n, 0, x, n], size: narrow ? 0.9 : 1.1 });
			// how much of the line has to be seen; all heights go with it, so that no arch leaves the picture
			// (seen from the left, so that end is nearer and needs more room)
			const wide = (top - low + 1.6) * 1.12 * u;
			const high = (narrow ? 0.38 : 0.24) * wide;
			const tall = (narrow ? 0.24 : 0.16) * wide;
			const mirror = new Pane(1.9, tall);
			mirror.rotation.y = Math.PI / 2;
			mirror.position.set(0, tall / 2 - 0.05, 0);
			const across = new Hop(n * u, -n * u, high, { tone: 'violet', y: Y });
			const less = [n, -n].map((a) => new Hop(a * u, (a - b) * u, 0.11 * b, { tone: 'gold', y: Y, light: 0.075 }));
			const light = new Spark('gold', 0.095);
			const G = new THREE.Group();
			G.add(L.g, mirror, across.g, ...less.map((h) => h.g), light);
			scene.add(G);
			const minus = less.map(() => new Tag(ctx, `-${b}`, { size: narrow ? 0.85 : 1, color: 'var(--gold-bright)' }));
			const stands = new Follow(y, 8);
			const hop = new Clock(found ? 1.3 : 0);
			const off = new Clock(taken ? 2 : 0);
			const warm = new Follow(0, 14);
			const touch = new Touch(ctx, {
				label: t('the light on the line; drag it, or use the arrow keys', 'نقطهٔ نورانی روی محور؛ آن را بکشید یا از کلیدهای جهت‌نما استفاده کنید'),
				round: true,
				scroll: 'pan-y',
				drag: (px, _, start) => {
					if (!start) stand(L.under(px));
				},
				key: (dx, dy) => stand(y + (dx || dy)),
				value: () => ({ now: y, min: low, max: top, text: t(`${y}, squared ${y * y}`, `${y}، مربعش ${y * y}`) })
			});
			return {
				step(dt) {
					return [stands.step(y, dt, reducedMotion), hop.step(found ? 1.3 : 0, dt, reducedMotion), off.step(taken ? 2 : 0, dt, reducedMotion), warm.step(touch.hot || touch.held ? 1 : 0, dt, reducedMotion)].some(Boolean);
				},
				pose() {
					frame(ctx, { x: ((low + top) / 2 - 0.25) * u, y: (narrow ? 0.107 : 0.09) * wide, w: wide, h: 0.3 * wide, up: 13, side: -9 });
					const h = seg(hop.t, 0.1, 1.3);
					across.at(h, 1);
					less.forEach((l, i) => {
						const s = seg(off.t, 0.35 * i, 1.1 + 0.35 * i);
						l.at(s);
						minus[i].pin(V(((i ? -n : n) - b / 2) * u, Y + 0.11 * b, 0.02)).show(seg(s, 0.4, 0.9), -3, narrow ? -13 : -17);
					});
					const k = 1 - seg(off.t, 0, 0.5);
					light.position.set(stands.x * u, Y + 0.09, 0.02);
					light.fade(k);
					light.scale.setScalar(1 + 0.25 * warm.x);
					const near = (m: number) => k * Math.max(0, 1 - 2 * Math.abs(stands.x - m));
					const [e, l] = [seg(off.t, 0.8, 1.2), seg(off.t, 1.15, 1.55)];
					L.place(
						(m) => Math.max(near(m), m === n ? 0.8 * (1 - e) : 0, m === -n ? 0.8 * h * (1 - l) : 0, m === x ? e : 0, m === -n - b ? l : 0),
						(m) => (m === -n ? Math.max(h, near(m)) : m === -n - b ? l : 1)
					);
				},
				touch() {
					const p = project(light.getWorldPosition(V()));
					touch.place(p.x, p.y, 44, 44, !taken);
				},
				dispose() {
					L.dispose();
					touch.remove();
					for (const m of minus) m.h.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		let now = view === 'tiles' ? tiles() : line();
		now.pose();
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			const moving = now.step(dt);
			if (!reducedMotion) clock += dt;
			now.pose();
			return moving ? true : reducedMotion ? false : undefined;
		});
		beforeRender(() => now.touch());
		api = {
			wake: invalidate,
			renew: () =>
				change(ctx, () => {
					now.dispose();
					now = view === 'tiles' ? tiles() : line();
					now.pose();
				})
		};
		return { dispose: () => (api = null) };
	}

	const eq = $derived.by(() => {
		const { b, c, x } = q;
		const n = side;
		if (view === 'line') {
			if (taken) return `(-${n + b})^2 + ${2 * b}\\cdot(-${n + b}) = ${(n + b) ** 2} - ${2 * b * (n + b)} = \\cyc{${c}}`;
			return found && y === -n ? `${n}\\cdot ${n} = ${n * n} \\chn{{}= (-${n})\\cdot(-${n})}` : y < 0 ? `(${y})\\cdot(${y}) = ${y * y}` : `${y}\\cdot ${y} = ${y * y}`;
		}
		if (stage < 3) return `\\chn{x^2} + \\bdy{${2 * b}x} = ${c}`;
		if (stage === 3) return `\\chn{x^2} + \\bdy{${2 * b}x} + \\cyc{${b * b}} = ${c} + \\cyc{${b * b}}`;
		void x;
		return `(x + ${b})^2 = ${n * n}`;
	});
	const says = $derived.by(() => {
		const { b, c, x } = q;
		const n = side;
		if (view === 'line') {
			if (taken) return t(`Take \\(${b}\\) away from \\(${n}\\), and you have \\(x = ${x}\\). Take it away from \\(-${n}\\), and you have \\(x = -${n + b}\\). Both are right.`, `از \\(${n}\\) که \\(${b}\\) تا کم کنید \\(x = ${x}\\) می‌شود، و از \\(-${n}\\) که کم کنید \\(x = -${n + b}\\). هر دو درست‌اند.`);
			if (found) return t(`Behind the mirror at \\(0\\) stands \\(-${n}\\), and its square is \\(${n * n}\\) as well. So \\(x + ${b}\\) can be \\(${n}\\) or \\(-${n}\\).`, `آن طرفِ آینه‌ای که در \\(0\\) ایستاده، \\(-${n}\\) هست و مربعِ آن هم \\(${n * n}\\) است. پس \\(x + ${b}\\) می‌تواند \\(${n}\\) باشد یا \\(-${n}\\).`);
			return t(`\\(x + ${b}\\) is a number whose square is \\(${n * n}\\). Drag the light along the line. Is \\(${n}\\) the only one?`, `\\(x + ${b}\\) عددی است که مربعش \\(${n * n}\\) می‌شود. نقطهٔ نورانی را روی محور بکشید. آیا فقط \\(${n}\\) این‌طور است؟`);
		}
		return [
			t(`\\(x^2\\) is a square with side \\(x\\), and \\(${2 * b}x\\) is a strip, \\(${2 * b}\\) long and \\(x\\) wide.`, `\\(x^2\\) مربعی است به ضلعِ \\(x\\)، و \\(${2 * b}x\\) نواری است به درازای \\(${2 * b}\\) و پهنای \\(x\\).`),
			t('Two equal halves. Drag them to two sides of the square, or tap them.', 'دو نیمهٔ مساوی. آن‌ها را بکشید و کنارِ دو ضلعِ مربع بگذارید، یا رویشان بزنید.'),
			t(`Almost a larger square. Only a corner is missing, \\(${b}\\) by \\(${b}\\).`, `تقریباً یک مربعِ بزرگ‌تر شد. فقط یک گوشه کم دارد، \\(${b}\\) در \\(${b}\\).`),
			t(`The corner is \\(${b * b}\\). It has been added on one side, so it is added on the other side too.`, `گوشه \\(${b * b}\\) است. آن را به یک طرف اضافه کردیم، پس به طرفِ دیگر هم اضافه می‌کنیم.`),
			t(`\\(${n}\\) rows of \\(${n}\\). So \\(x + ${b} = ${n}\\) and \\(x = ${x}\\). Check: \\(${x * x} + ${2 * b * x} = ${c}\\).`, `\\(${n}\\) ردیفِ \\(${n}\\)تایی. پس \\(x + ${b} = ${n}\\) و \\(x = ${x}\\). امتحان کنید: \\(${x * x} + ${2 * b * x} = ${c}\\).`)
		][stage];
	});
	const action = $derived(
		view === 'line'
			? found
				? t(`Take ${q.b} away from both`, `از هر دو ${num(q.b)} تا کم کنید`)
				: t('Look in the mirror', 'در آینه نگاه کنید')
			: [
					t('Cut the strip', 'نوار را دو نیم کنید'),
					t('Lay the halves down', 'نیمه‌ها را بچینید'),
					t('Fill the corner', 'گوشه را پر کنید'),
					t('Count the tiles', 'کاشی‌ها را بشمارید'),
					t('Another answer?', 'جوابِ دیگری هم هست؟')
				][stage]
	);
	const fresh = $derived(view === 'tiles' ? !cut : !found && y === side);
</script>

<div bind:clientWidth={W}>
	<Scene3D
		{setup}
		height={narrow ? 300 : 400}
		camera={{ position: [0, 0, 14], fov: 24 }}
		controls={false}
		animate
		label={view === 'tiles'
			? t('A square tile, a long strip and a corner, which together make a larger square', 'یک کاشیِ مربعی، یک نوارِ بلند و یک گوشه که با هم مربعِ بزرگ‌تری می‌سازند')
			: t('The line of numbers with a mirror at zero', 'محورِ عددها با آینه‌ای در صفر')}
	/>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(`\\(${eq}\\)`)}</div>
	<div class="sub">{@html renderMathInText(says)}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('Picture', 'تصویر')}
		options={[
			{ value: 'tiles', label: t('With tiles', 'با کاشی') },
			{ value: 'line', label: t('On the line', 'روی محور') }
		]}
	/>
	<Segmented bind:value={() => which, choose} label={t('Riddle', 'معما')} options={RIDDLES.map((r, i) => ({ value: i, label: `\u2066x² + ${2 * r.b}x = ${r.c}\u2069` }))} />
	<Button variant="gold" onclick={next} disabled={view === 'line' && taken}>{action}</Button>
	<Button onclick={again} disabled={fresh}>{t('Start again', 'از اول')}</Button>
</Controls>

<style>
	.readout {
		padding: 0.4rem 1.1rem 0.8rem;
		text-align: center;
		min-height: 6.4rem;
	}
	@container figure (max-width: 34rem) {
		.readout {
			min-height: 8.6rem;
		}
	}
	.eq {
		font-size: 1.25rem;
		color: var(--ink-bright);
		white-space: nowrap;
	}
	@container figure (max-width: 34rem) {
		.eq {
			font-size: 1.08rem;
		}
	}
	.sub {
		margin-top: 0.35rem;
		font-size: 0.93rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
</style>
