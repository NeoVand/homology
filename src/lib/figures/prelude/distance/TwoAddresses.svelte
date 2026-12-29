<script lang="ts">
	// How far apart two addresses are (from the fifth film): so far across, so far up, and Pythagoras. Then one end is held
	// and the other goes round: everybody who is two away.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { AXES, Board, address, live } from '$lib/three/board';
	import { Spark, V } from '$lib/three/glassware';
	import { disposeTree } from '$lib/three/materials';
	import { Follow, TAU, clamp, ease, lerp, seg } from '$lib/three/motion';
	import { Panels } from '$lib/three/panels';
	import { Beads } from '$lib/three/rings';
	import type { Flat } from '$lib/three/slab';
	import { Tag } from '$lib/three/tags';
	import { Thread, straight } from '$lib/three/thread';
	import { Touch, change, fit } from '$lib/three/touch';
	import { chain, lattice } from '$lib/three/wire';
	import { UndoIcon } from '$lib/icons';
	import { num, t } from '$lib/i18n';
	import { show, texNum } from '$lib/figures/prelude/toolkit/toolkit';

	type View = 'two' | 'round';
	let view = $state<View>('two');
	let W = $state(800);
	const narrow = $derived(W < 560);
	const [X, Y] = [
		[-1, 5],
		[0, 6]
	] as const;

	// the two addresses; from the second one back to the first the differences have the other sign
	let p = $state<[number, number][]>([
		[1, 2],
		[5, 5]
	]);
	let back = $state(false);
	let walks = $state(0);
	const [A, B] = $derived(back ? [p[1], p[0]] : [p[0], p[1]]);
	const d = $derived([B[0] - A[0], B[1] - A[1]]);
	const sum = $derived(d[0] ** 2 + d[1] ** 2);
	function put(i: number, a: number, b: number) {
		const q: [number, number] = [clamp(Math.round(a), ...X) || 0, clamp(Math.round(b), ...Y) || 0];
		const o = p[1 - i];
		if ((q[0] === p[i][0] && q[1] === p[i][1]) || (q[0] === o[0] && q[1] === o[1])) return;
		p = i ? [o, q] : [q, o];
		api?.wake();
	}

	// the one who goes round (1, 2), always two away, begins here
	const M: Flat = [1, 2];
	const FROM = Math.atan2(1.2, 1.6);
	let round = $state(0);
	const at = $derived<Flat>([M[0] + 2 * Math.cos(FROM + TAU * round), M[1] + 2 * Math.sin(FROM + TAU * round)]);

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	$effect(() => {
		void round;
		api?.wake();
	});
	function look(v: View) {
		view = v;
		api?.renew();
	}

	function setup(ctx: SceneContext) {
		const { scene, reducedMotion, onFrame, invalidate, project } = ctx;
		interface Picture {
			step(dt: number): boolean;
			pose(): void;
			dispose(): void;
		}
		const size = narrow ? 1.05 : 1.2;
		/** the sheet, looked at from almost straight above */
		const sheet = () => {
			const S = new Board(ctx, { X: [...X], Y: [...Y], u: 1, size: narrow ? 0.85 : 0.95 });
			scene.add(S.g);
			return S;
		};
		const camera = () => fit(ctx, [V(-1.4, 0, 0.5), V(5.5, 0, 0.5), V(-1.4, 0, -6.4), V(5.5, 0, -6.4)], { up: 74, side: -5, left: 8, right: 8, top: view === 'two' ? 24 : 8, bottom: 8 });

		function two(): Picture {
			const S = sheet();
			const FR = S.front();
			const P = (x: number, y: number) => S.P(x, y);
			const legs = chain([V(), V(), V()], false, { width: 2, halo: 14, tone: AXES.slice(0, 2), order: 4 });
			const way = lattice([[V(), V()]], { width: 2, halo: 15, tone: 'violet', order: 4.1 });
			const hook = chain([V(), V(), V()], false, { width: 1.4, halo: 8, tone: 'ivory', order: 3.8 });
			const pane = new Panels([[0, 1, 2]], { tint: 'blue', mix: 0.4, opacity: 0.4, edge: 0.3, order: 1.3 });
			S.g.add(pane);
			const ends = [new Spark('gold', 0.115, 8), new Spark('teal', 0.115, 8)];
			const walker = new Spark('ivory', 0.07, 8);
			FR.add(legs.mesh, way.mesh, hook.mesh, ...ends, walker);
			const names = p.map((q) => new Tag(ctx, address(...q), { size, plate: true }));
			const [nx, ny] = ['var(--gold-bright)', 'var(--teal)'].map((color) => new Tag(ctx, '', { size: 1.1 * size, color, plate: true }));
			const nd = new Tag(ctx, '', { size: 1.2 * size, color: 'var(--violet)', plate: true });
			const now = p.map((q) => q.map((v) => new Follow(v, 10)));
			let [seen, time] = [walks, 99];
			const touch = ends.map(
				(_, i) =>
					new Touch(ctx, {
						label: i ? t('Move the second point', 'نقطهٔ دوم را جابه‌جا کنید') : t('Move the first point', 'نقطهٔ اول را جابه‌جا کنید'),
						round: true,
						drag: (x, y) => {
							const q = S.under(x, y);
							if (q) put(i, ...q);
						},
						key: (a, b) => put(i, p[i][0] + a, p[i][1] + b)
					})
			);
			return {
				step(dt) {
					if (seen !== walks) [seen, time] = [walks, 0];
					const walking = time < 1.6;
					time += dt;
					const go = now.map((q, i) => q.map((f, j) => f.step(p[i][j], dt, reducedMotion)).some(Boolean)).some(Boolean);
					return go || (walking && !reducedMotion);
				},
				pose() {
					camera();
					S.place({ named: () => 0.75 });
					const [a, b] = now.map((q) => q.map((f) => f.x) as Flat);
					const c: Flat = [b[0], a[1]];
					const [w, h] = [b[0] - a[0], b[1] - a[1]];
					const [la, lb] = [Math.abs(w), Math.abs(h)];
					legs.set([P(...a), P(...c), P(...b)]);
					way.set([P(...a), P(...b)]);
					const q = Math.min(0.3, 0.45 * la, 0.45 * lb);
					const [sx, sy] = [-Math.sign(w) * q, Math.sign(h) * q];
					hook.set([P(c[0] + sx, c[1]), P(c[0] + sx, c[1] + sy), P(c[0], c[1] + sy)]).fade(0.9 * clamp((q - 0.1) / 0.15));
					pane.put([P(...a), P(...c), P(...b)]).fade(0.7 * clamp(6 * Math.min(la, lb)));
					ends[0].position.copy(P(...a));
					ends[1].position.copy(P(...b));
					ends.forEach((s, i) => s.fade(1).scale.setScalar(touch[i].hot || touch[i].held ? 1.3 : 1));
					// a light walks from the second address to the first
					const z = ease(time / 1.5);
					walker.position.copy(P(lerp(b[0], a[0], z), lerp(b[1], a[1], z)));
					walker.fade(time < 1.6 ? clamp(8 * (1.6 - time)) : 0);
					// every name stands outside the triangle
					const px = (u: Flat) => project(S.g.localToWorld(P(...u)));
					const [pa, pb, pc] = [px(a), px(b), px(c)];
					const m = { x: (pa.x + pb.x + pc.x) / 3, y: (pa.y + pb.y + pc.y) / 3 };
					const side = (n: Tag, u: { x: number; y: number }, v: { x: number; y: number }, U: Flat, Z: Flat, gap: number, k: number, up: number) => {
						// (its middle, and away from the third corner; for a triangle without a width, to a side of its own)
						let [ex, ey] = [v.y - u.y, u.x - v.x];
						const l = Math.hypot(ex, ey) || 1;
						let s = ex * ((u.x + v.x) / 2 - m.x) + ey * ((u.y + v.y) / 2 - m.y);
						if (Math.abs(s) < 0.5) s = up * (Math.abs(ex) > Math.abs(ey) ? ex : ey);
						if (s < 0) [ex, ey] = [-ex, -ey];
						n.pin(P((U[0] + Z[0]) / 2, (U[1] + Z[1]) / 2), S.g).show(k, (ex / l) * gap, (ey / l) * gap);
					};
					const s = back ? -1 : 1;
					nx.write(live(s * w, 0));
					ny.write(live(s * h, 0));
					nd.write(texNum(Math.hypot(w, h)));
					const flat = Math.min(la, lb) < 0.5;
					side(nx, pa, pc, a, c, narrow ? 22 : 26, clamp(3 * la - 1) * (flat ? 0 : 1), 1);
					side(ny, pc, pb, c, b, narrow ? 22 : 28, clamp(3 * lb - 1) * (flat ? 0 : 1), 1);
					side(nd, pa, pb, a, b, (narrow ? 26 : 32) + 14 * clamp(show(Math.hypot(w, h)).length - 1, 0, 1) * clamp(Math.abs(pb.y - pa.y) / 60), 1, -1);
					// the addresses: beyond the ends, on the side the way does not come from
					[
						[pa, pb, a],
						[pb, pa, b]
					].forEach((e, i) => {
						const [u, v, U] = e as [typeof pa, typeof pa, Flat];
						const [ex, ey] = [u.x - v.x, u.y - v.y];
						const l = Math.hypot(ex, ey) || 1;
						const half = names[i].h.el.offsetWidth / 2;
						const lift = Math.abs(ey) > 0.35 * l ? Math.sign(ey) * (narrow ? 24 : 27) : (i ? -1 : 1) * (narrow ? 24 : 27);
						const x = clamp(u.x + (Math.abs(ey) > 0.35 * l ? 0.25 : 0.6) * half * Math.sign(ex || 1), half + 3, ctx.container.clientWidth - half - 3);
						names[i]
							.write(address(...p[i]))
							.pin(P(...U), S.g)
							.show(1, x - u.x, lift);
					});
					touch.forEach((q, i) => q.over(ends[i], 0.6, 0.6, true, 40));
				},
				dispose() {
					touch.forEach((q) => q.remove());
					for (const n of [...names, nx, ny, nd]) n.h.remove();
					S.dispose();
					scene.remove(S.g);
					disposeTree(S.g);
				}
			};
		}

		function circle(): Picture {
			const S = sheet();
			const FR = S.front();
			const P = (x: number, y: number) => S.P(x, y);
			const on = (g: number) => P(M[0] + 2 * Math.cos(g), M[1] + 2 * Math.sin(g));
			const rim = new Thread(220, { width: 2.2, halo: 17, tone: 'violet', order: 4 }).lay((x, o) => {
				o.copy(on(FROM + TAU * x));
			});
			const rod = new Thread(30, { width: 2.2, halo: 13, tone: 'violet', order: 4.1 });
			const n = 28;
			const spokes = lattice(
				Array.from({ length: n }, (_, i) => [P(...M), on(FROM + (TAU * i) / n)]),
				{ width: 1, halo: 8, tone: 'violet', soft: 0.05, order: 3.6 }
			);
			const dots = new Beads(n, 0.06, 'ivory', 'violet', 4.2);
			const [mid, end] = [new Spark('gold', 0.115, 8), new Spark('teal', 0.115, 8)];
			FR.add(rim.mesh, spokes.mesh, rod.mesh, dots.g, mid, end);
			mid.position.copy(P(...M));
			const [name, len] = [new Tag(ctx, address(...M), { size, plate: true }), new Tag(ctx, '2', { size: 1.2 * size, color: 'var(--violet)', plate: true })];
			const x = new Follow(round, 18);
			let time = 0;
			let was = 0;
			const turnTo = (a: number, b: number, start: boolean) => {
				const q = S.under(a, b);
				if (!q) return;
				const g = (((Math.atan2(q[1] - M[1], q[0] - M[0]) - FROM) / TAU) % 1) + 1;
				let z = g % 1;
				// (it does not jump from a whole turn to none)
				if (!start && Math.abs(z - was) > 0.5) z = was > 0.5 ? 1 : 0;
				was = round = z;
			};
			const touch = new Touch(ctx, {
				label: t('Go round, always two away', 'دور بزنید، همیشه به فاصلهٔ دو'),
				round: true,
				drag: (a, b, start) => {
					if (start) was = round;
					turnTo(a, b, false);
				},
				key: (a, b) => (round = clamp(round + 0.05 * (a + b))),
				value: () => ({ now: Math.round(100 * round), min: 0, max: 100 })
			});
			return {
				step(dt) {
					if (!reducedMotion) time += dt;
					return x.step(round, dt, reducedMotion);
				},
				pose() {
					camera();
					// (the circle runs over the numbers of the upright line)
					S.place({ named: (n, axis) => (axis && n > 0 && n < 5 ? 0 : 0.75) });
					const g = FROM + TAU * x.x;
					rim.at(x.x, 0.92);
					end.position.copy(on(g));
					end.fade(1).scale.setScalar(touch.hot || touch.held ? 1.3 : 1);
					mid.fade(1);
					rod.lay(straight(P(...M), on(g))).at(1, 1);
					// everybody else who is two away
					const all = seg(x.x, 0.9, 1);
					for (let i = 0; i < n; i++) {
						const k = seg(all, (0.6 * i) / n, 0.4 + (0.6 * i) / n);
						const beat = reducedMotion ? 0 : Math.sin(1.6 * time - 0.45 * i);
						spokes.to[i] = k;
						spokes.k[i] = k * (0.55 + 0.25 * beat);
						dots.set(i, on(FROM + (TAU * i) / n), i ? k : 0, 0, 1 + 0.18 * beat);
					}
					spokes.set(Array.from({ length: n }, (_, i) => [P(...M), on(FROM + (TAU * i) / n)]).flat());
					spokes.fade(1);
					// (its address stands on the other side of the point, so the rod never runs through it)
					const low = Math.tanh(2.2 * Math.sin(g));
					name.pin(P(...M), S.g).show(1 - all, (narrow ? -40 : -46) * Math.cos(g) * (1 - 0.55 * Math.abs(low)), (narrow ? 27 : 31) * low);
					const dd = narrow ? 20 : 24;
					len.pin(P(M[0] + 1.05 * Math.cos(g), M[1] + 1.05 * Math.sin(g)), S.g).show(1 - all, -dd * Math.sin(g), -dd * Math.cos(g));
					touch.over(end, 0.6, 0.6, true, 40);
				},
				dispose() {
					touch.remove();
					for (const q of [name, len]) q.h.remove();
					S.dispose();
					scene.remove(S.g);
					disposeTree(S.g);
				}
			};
		}

		const make = { two, round: circle };
		let now = make[view]();
		now.pose();
		onFrame((_, dt) => {
			const moving = now.step(Math.min(dt, 0.05));
			now.pose();
			return moving ? true : reducedMotion ? false : undefined;
		});
		api = {
			wake: invalidate,
			renew: () =>
				change(ctx, () => {
					now.dispose();
					now = make[view]();
					now.pose();
				})
		};
		return { dispose: () => (api = null) };
	}

	const par = (v: number) => (v < 0 ? `(${v})` : `${v}`);
	const eq = $derived.by(() => {
		if (view === 'round') {
			const near = (+live(at[0]) - M[0]) ** 2 + (+live(at[1]) - M[1]) ** 2;
			return `\\(\\sqrt{(\\cyc{${live(at[0])}}-${M[0]})^2+(\\bdy{${live(at[1])}}-${M[1]})^2} ${Math.abs(near - 4) < 1e-9 ? '=' : '\\approx'} \\chn{2}\\)`;
		}
		const r = Math.sqrt(sum);
		return `\\(\\sqrt{(\\cyc{${B[0]}-${par(A[0])}})^2+(\\bdy{${B[1]}-${par(A[1])}})^2} = \\sqrt{\\cyc{${par(d[0])}}^2+\\bdy{${par(d[1])}}^2}${narrow && Math.min(...d) < 0 ? '' : ` = \\sqrt{${sum}}`}${Number.isInteger(r) ? ` = \\chn{${r}}` : ` \\approx \\chn{${texNum(r)}}`}\\)`;
	});
	const sub = $derived.by(() => {
		if (view === 'round')
			return round > 0.97
				? t('Everybody who is two away from \\((1,2)\\) stands on a circle.', 'همهٔ کسانی که از \\((1,2)\\) به فاصلهٔ دو هستند روی یک دایره ایستاده‌اند.')
				: t(
						'Hold one end still, and let the other go round. Its address keeps changing; the distance does not.',
						'یک سر را نگه دارید و سرِ دیگر را بچرخانید. نشانی‌اش مدام عوض می‌شود، فاصله نه.'
					);
		if (!d[0] || !d[1])
			return d[0]
				? t('Only across: the straight way is the difference itself.', 'فقط در عرض: راهِ مستقیم همان تفاضل است.')
				: t('Only up: the straight way is the difference itself.', 'فقط به بالا: راهِ مستقیم همان تفاضل است.');
		return back
			? t('From the other end both differences have the other sign. The squares do not notice.', 'از سرِ دیگر علامتِ هر دو تفاضل عوض می‌شود. مربع‌ها متوجه نمی‌شوند.')
			: t('So far across, so far up, and Pythagoras does the rest.', 'این‌قدر در عرض، این‌قدر به بالا، و باقی کارِ فیثاغورس است.');
	});
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D
			{setup}
			height={narrow ? 350 : 430}
			camera={{ position: [2, 14, 4], fov: 26 }}
			controls={false}
			label={view === 'two'
				? t(
						'Two points of a sheet with addresses, the way across, the way up, and the straight way between them',
						'دو نقطه از صفحه‌ای با نشانی‌ها، راه در عرض، راه به بالا، و راهِ مستقیمِ بینشان'
					)
				: t('A point that goes round another one and always stays two away from it', 'نقطه‌ای که دورِ نقطهٔ دیگری می‌گردد و همیشه دو تا از آن فاصله دارد')}
		/>
	{/key}
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(eq)}</div>
	<div class="sub">{@html renderMathInText(sub)}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('What to look at', 'چه چیزی را ببینیم')}
		options={[
			{ value: 'two', label: t('Two addresses', 'دو نشانی') },
			{ value: 'round', label: t('Two away', 'به فاصلهٔ دو') }
		]}
	/>
	{#if view === 'two'}
		<Button
			icon={UndoIcon}
			onclick={() => {
				back = !back;
				walks++;
				api?.wake();
			}}
		>
			{t('From the other end', 'از سرِ دیگر')}
		</Button>
	{:else}
		<Timeline bind:value={round} duration={5} from={t('one of them', 'یکی')} to={t('all of them', 'همه')} label={t('Go once round', 'یک دور بزنید')} />
	{/if}
</Controls>

<style>
	.readout {
		text-align: center;
		padding: 0.4rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.12rem;
		color: var(--ink-bright);
	}
	.sub {
		margin-top: 0.4rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
		min-height: 1.5em;
	}
	@container (max-width: 480px) {
		.eq {
			font-size: 0.86rem;
		}
		.sub {
			min-height: 3.2em;
		}
	}
</style>
