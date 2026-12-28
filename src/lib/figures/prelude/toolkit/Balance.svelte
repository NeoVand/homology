<script lang="ts">
	// An equation is a balance (the scene of the second film). Tap a thing to take it off its pan; the beam tips
	// unless the same is done on the other side. When both pans can be shared out into equal parts, one part will do.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { Bean, Block, Box, V } from '$lib/three/glassware';
	import { disposeTree } from '$lib/three/materials';
	import { Follow, clamp } from '$lib/three/motion';
	import { Tag } from '$lib/three/tags';
	import { Thread, straight } from '$lib/three/thread';
	import { Touch, change, frame } from '$lib/three/touch';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { panTex, shares, type Pan } from './toolkit';

	interface Puzzle {
		l: Pan;
		r: Pan;
		/** what a box weighs */
		x: number;
	}
	const PUZZLES: Puzzle[] = [
		{ l: { x: 3, c: 2 }, r: { x: 1, c: 8 }, x: 3 },
		{ l: { x: 2, c: 5 }, r: { x: 0, c: 11 }, x: 3 },
		{ l: { x: 4, c: 1 }, r: { x: 1, c: 7 }, x: 2 }
	];
	interface Thing {
		side: 0 | 1;
		what: 'x' | 'c';
		on: boolean;
	}
	const lay = (p: Puzzle): Thing[] =>
		([p.l, p.r] as const).flatMap((pan, side) => (['x', 'c'] as const).flatMap((what) => Array.from({ length: pan[what] }, () => ({ side: side as 0 | 1, what, on: true }))));

	let which = $state(0);
	const P = $derived(PUZZLES[which]);
	let things = $state(lay(PUZZLES[0]));
	const count = (side: number): Pan => {
		const on = things.filter((q) => q.on && q.side === side);
		return { x: on.filter((q) => q.what === 'x').length, c: on.filter((q) => q.what === 'c').length };
	};
	const L = $derived(count(0));
	const R = $derived(count(1));
	function start(i = which) {
		const other = i !== which;
		which = i;
		if (!other) for (const q of things) q.on = true;
		else {
			things = lay(PUZZLES[i]);
			api?.renew();
		}
		api?.wake();
	}
	function take(i: number) {
		things[i].on = false;
		api?.wake();
	}
	const diff = $derived((L.x - R.x) * P.x + L.c - R.c);
	const level = $derived(diff === 0);
	const d = $derived(shares(L, R));
	const alone = (a: Pan, b: Pan) => a.x === 1 && a.c === 0 && b.x === 0;
	const solved = $derived(level && (alone(L, R) || alone(R, L)));
	const fresh = $derived(things.every((q) => q.on));
	/** keep one part of what lies there, in both pans */
	function share() {
		const k = d;
		for (const side of [0, 1])
			for (const what of ['x', 'c'] as const) things.filter((q) => q.on && q.side === side && q.what === what).forEach((q, i, all) => (q.on = i < all.length / k));
		api?.wake();
	}

	let W = $state(800);
	const narrow = $derived(W < 560);
	const H = 1.55;
	const BOX = 0.58;
	const PEB = 0.13;
	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);

	/** where the things of one pan lie: the boxes in a row at the back, the pebbles in front of them */
	function places(side: number): Map<number, [number, number]> {
		const out = new Map<number, [number, number]>();
		const on = (what: 'x' | 'c') => things.flatMap((q, i) => (q.on && q.side === side && q.what === what ? [i] : []));
		const [boxes, pebbles] = [on('x'), on('c')];
		const step = Math.min(0.78, 2.66 / Math.max(1, boxes.length));
		boxes.forEach((i, k) => out.set(i, [(k - (boxes.length - 1) / 2) * step, pebbles.length ? -0.42 : 0]));
		const rows = Math.ceil(pebbles.length / 6);
		const row = rows > 1 ? Math.ceil(pebbles.length / rows) : 6;
		pebbles.forEach((i, k) => {
			const r = Math.floor(k / row);
			const n = Math.min(row, pebbles.length - r * row);
			out.set(i, [((k % row) - (n - 1) / 2) * 0.32, (boxes.length ? 0.56 : -0.2) + 0.36 * r]);
		});
		return out;
	}

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, beforeRender, invalidate } = ctx;
		const post = new Block(0.16, 3.7, 0.16, { r: 0.07 });
		const foot = new Block(1.9, 0.16, 0.8, { r: 0.07 });
		const hub = new Block(0.42, 0.42, 0.3, { round: true, tint: 'gold', r: 0.05 });
		post.position.set(0, -0.35, -0.25);
		foot.position.set(0, -2.2, -0.25);
		hub.position.set(0, H, 0.05);
		const beam = new Block(5.6, 0.1, 0.12, { tint: 'gold', r: 0.045, mix: 0.9 });
		beam.position.y = H;
		scene.add(post, foot, beam, hub);
		const pans = [-1, 1].map((side) => {
			const plate = new Block(3.1, 3.1, 0.13, { round: true, r: 0.05, opacity: 0.8 });
			plate.rotation.x = -Math.PI / 2;
			// one cord on either side and one at the back: none of them hangs in front of what lies on the pan
			// (drawn after the pan and before the things on it, so that a fading box never cuts them)
			const cords = [0, Math.PI, -Math.PI / 2].map((a) => {
				const th = new Thread(24, { width: 1.1, halo: 8, tone: 'gold', order: 2.2 });
				scene.add(th.mesh);
				return { th, a };
			});
			scene.add(plate);
			return { side, plate, cords };
		});

		interface Shape {
			o: Box | Bean;
			tag?: Tag;
			touch: Touch;
			k: Follow;
			x: Follow;
			z: Follow;
			warm: Follow;
		}
		const shelf = new THREE.Group();
		scene.add(shelf);
		let shapes: Shape[] = [];
		function fill() {
			for (const s of shapes) {
				s.tag?.h.remove();
				s.touch.remove();
			}
			disposeTree(shelf);
			shelf.clear();
			const at = [places(0), places(1)];
			shapes = things.map((q, i) => {
				const [x, z] = at[q.side].get(i) ?? [0, 0];
				const o = q.what === 'x' ? new Box(BOX, { order: 2.4 }) : new Bean(PEB, 'gold', 2.45);
				shelf.add(o);
				return {
					o,
					tag: q.what === 'x' ? new Tag(ctx, 'x', { size: 1.05, color: 'var(--gold-bright)' }) : undefined,
					touch: new Touch(ctx, {
						label: q.what === 'x' ? t('a box: take it away', 'یک جعبه: آن را بردارید') : t('a pebble: take it away', 'یک سنگ‌ریزه: آن را بردارید'),
						press: () => take(i),
						round: q.what === 'c'
					}),
					k: new Follow(q.on ? 1 : 0, 4.5),
					x: new Follow(x, 6),
					z: new Follow(z, 6),
					warm: new Follow(0, 14)
				};
			});
		}
		fill();

		const tilt = new Follow(clamp(0.045 * diff, -0.2, 0.2), 4.2);
		const v = V();
		function pose() {
			const X = narrow ? 1.72 : 2.75;
			beam.resize(2 * X + 0.3, 0.1);
			beam.rotation.z = tilt.x;
			frame(ctx, { y: -0.36, w: 2 * (X + 1.68), h: 4.7, up: 19 });
			pans.forEach(({ side, plate, cords }) => {
				const [ex, ey] = [side * X * Math.cos(tilt.x), H + side * X * Math.sin(tilt.x)];
				plate.position.set(ex, ey - 2.5, 0);
				const from = V(ex, ey, 0);
				for (const { th, a } of cords) {
					th.lay(straight(from, v.set(ex + 1.47 * Math.cos(a), ey - 2.44, 1.47 * Math.sin(a)).clone()));
					th.at(1, 0.85);
				}
			});
			shapes.forEach((s, i) => {
				const q = things[i];
				if (!q) return;
				const plate = pans[q.side].plate.position;
				const gone = 1 - s.k.x;
				const box = s.o instanceof Box;
				s.o.position.set(plate.x + s.x.x + (q.side ? 0.4 : -0.4) * gone, plate.y + 0.08 + (box ? 0.5 * BOX : PEB) + 1.35 * gone, s.z.x);
				const seen = clamp(1.6 * s.k.x - 0.6);
				s.o.fade(seen);
				s.o.warm(s.warm.x);
				if (s.o instanceof Box) {
					s.o.rotation.y = -0.2;
					s.tag!.pin(s.o.front, s.o).show(seen, 0, -1);
				}
			});
		}
		beforeRender(() =>
			shapes.forEach((s, i) => {
				const on = !!things[i]?.on;
				if (s.o instanceof Box) s.touch.over(s.o, BOX * 1.05, BOX * 1.1, on, 26);
				else s.touch.over(s.o, PEB * 2.3, PEB * 2.3, on, 26);
			})
		);
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			let moving = tilt.step(clamp(0.045 * diff, -0.2, 0.2), dt, reducedMotion);
			const at = [places(0), places(1)];
			shapes.forEach((s, i) => {
				const q = things[i];
				if (!q) return;
				const to = at[q.side].get(i);
				// (what comes back comes down to its new place, not from its old one)
				if (to && s.k.x < 0.02) [s.x.x, s.z.x] = to;
				const go = [s.k.step(q.on ? 1 : 0, dt, reducedMotion), s.warm.step(s.touch.hot && q.on ? 1 : 0, dt, reducedMotion)];
				if (to) go.push(s.x.step(to[0], dt, reducedMotion), s.z.step(to[1], dt, reducedMotion));
				if (go.some(Boolean)) moving = true;
			});
			pose();
			return moving;
		});
		pose();
		api = {
			wake: invalidate,
			renew: () =>
				change(ctx, () => {
					fill();
					tilt.put(0);
				})
		};
		return { dispose: () => (api = null) };
	}

	const sign = $derived(level ? '=' : diff > 0 ? '>' : '<');
	const says = $derived.by(() => {
		if (solved) {
			const { l, r, x } = P;
			const side = (p: Pan) => (p.x ? `${p.x > 1 ? `${p.x}\\cdot ` : ''}${x}${p.c ? ` + ${p.c}` : ''}` : `${p.c}`);
			return t(`One box weighs as much as ${x} pebbles. Check: \\(${side(l)} = ${l.x * x + l.c}\\) and \\(${side(r)} = ${r.x * x + r.c}\\).`, `یک جعبه هم‌وزنِ \\(${x}\\) سنگ‌ریزه است. امتحان کنید: \\(${side(l)} = ${l.x * x + l.c}\\) و \\(${side(r)} = ${r.x * x + r.c}\\).`);
		}
		if (!level) return t('The beam tips. Do the same on the other side, and it is level again.', 'ترازو کج شد. همین کار را با طرفِ دیگر هم بکنید تا دوباره صاف شود.');
		if (d > 1) return t(`Level. Now each side can be shared out into ${d} equal parts, and one part is enough.`, `ترازو صاف است. حالا هر طرف را می‌شود \\(${d}\\) قسمتِ مساوی کرد، و یک قسمتش کافی است.`);
		return fresh
			? t('The beam is level. How many pebbles are in a box?', 'ترازو صاف ایستاده است. در هر جعبه چند سنگ‌ریزه هست؟')
			: t('Level again: the equation is a new one, but the box weighs what it always did.', 'دوباره صاف شد: معادله عوض شده، ولی وزنِ جعبه همان است که بود.');
	});
</script>

<div bind:clientWidth={W}>
	<Scene3D {setup} height={narrow ? 262 : 380} camera={{ position: [0, 0, 14], fov: 13 }} controls={false} animate label={t('A balance with closed boxes and pebbles on its two pans', 'ترازویی که در هر کفه‌اش جعبهٔ در‌بسته و سنگ‌ریزه هست')} />
</div>
<div class="readout" aria-live="polite">
	<div class="eq" class:solved class:off={!level}>{@html renderMathInText(`\\(${panTex(L)} ${sign} ${panTex(R)}\\)`)}</div>
	<div class="sub">{@html renderMathInText(says)}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => which, start}
		label={t('Puzzle', 'معما')}
		options={PUZZLES.map((p, i) => ({ value: i, label: `\u2066${panTex(p.l)} = ${panTex(p.r)}\u2069` }))}
	/>
	<Button variant="gold" onclick={share} disabled={!level || d < 2 || solved}>{t('Share out', 'تقسیم کنید')}</Button>
	<Button onclick={() => start()} disabled={fresh}>{t('Start again', 'از اول')}</Button>
</Controls>

<style>
	.readout {
		padding: 0.5rem 1.1rem 0.8rem;
		text-align: center;
		min-height: 5.8rem;
	}
	@container figure (max-width: 34rem) {
		.readout {
			min-height: 7.2rem;
		}
	}
	.eq {
		font-size: 1.3rem;
		color: var(--ink-bright);
	}
	.eq.off {
		color: var(--rose);
	}
	.eq.solved {
		color: var(--green);
	}
	.sub {
		margin-top: 0.35rem;
		font-size: 0.93rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
</style>
