<script lang="ts">
	// Go inside (from the eighth film): three spaces built of equal rooms, whose edges are beams. Four rooms meet at every edge, or five, or
	// three, and the space is flat, or has more room than ours, or closes up after eight rooms. The reader flies through them, looks around,
	// and counts the rooms at an edge. $lib/three/spaces has the geometry and the picture.
	import { asset } from '$app/paths';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { PauseIcon, PlayIcon } from '$lib/icons';
	import { num, t } from '$lib/i18n';
	import { Follow, lerp, seg } from '$lib/three/motion';
	import { AROUND, HALF, SpaceView, TO_EDGE, back, chain, home, star, step, towardsEdge, turn as turned, type Space } from '$lib/three/spaces';
	import { change, turnable } from '$lib/three/touch';

	let space = $state<Space>('flat');
	let flying = $state(false);
	let counting = $state(false);
	/** the closed space: does one see oneself? */
	let self = $state(true);

	const says = $derived(
		{
			flat: t('Four rooms meet at every edge, as they do in the space that we know.', 'دورِ هر یال چهار اتاق هست، مثلِ همان فضایی که می‌شناسیم.'),
			hyperbolic: t('Five rooms meet at every edge, and all of them fit. Every room is as large as every other one: there is simply more space here.', 'دورِ هر یال پنج اتاق هست و همه هم جا می‌شوند. همهٔ اتاق‌ها یک اندازه‌اند؛ اینجا فقط جا بیشتر است.'),
			closed: t('Only three rooms meet at every edge, and the space closes up. There is no wall, but four rooms straight on you are back where you began.', 'دورِ هر یال فقط سه اتاق هست و فضا بسته می‌شود. دیواری در کار نیست، ولی چهار اتاق که مستقیم بروید، برگشته‌اید سرِ جای اولتان.')
		}[space]
	);
	const rule = $derived(
		{
			flat: t(`Within four steps of your room there are ${num(129)} rooms, your own one counted.`, `تا چهار قدمیِ اتاقِ شما، با خودِ آن، ${num(129)} اتاق هست.`),
			hyperbolic: t(`Within four steps of your room there are ${num(661)} rooms, your own one counted.`, `تا چهار قدمیِ اتاقِ شما، با خودِ آن، ${num(661)} اتاق هست.`),
			closed:
				t(`There are only ${num(8)} rooms, your own one counted.`, `کلاً ${num(8)} اتاق هست، با اتاقِ خودتان.`) +
				' ' +
				(self
					? t('Straight ahead you see the back of your own head, upside down: light goes all the way round, too.', 'روبه‌رویتان پشتِ سرِ خودتان را می‌بینید، سروته: نور هم دور می‌زند و برمی‌گردد.')
					: t('Every room has a colour of its own.', 'هر اتاق رنگِ خودش را دارد.'))
		}[space]
	);

	let W = $state(800);
	const H = $derived(W < 560 ? 300 : 420);

	let api: { enter(s: Space): void; wake(): void; next(): void } | null = null;
	$effect(() => {
		const s = space;
		api?.enter(s);
	});
	$effect(() => {
		void flying;
		void counting;
		void self;
		api?.wake();
	});
	function go(s: Space) {
		space = s;
		flying = counting = false;
	}
	let still = $state(false);

	const SPEED: Record<Space, number> = { flat: 0.55, hyperbolic: 0.42, closed: 0.34 };
	/** how far back along the edge we stand when we count */
	const AWAY: Record<Space, number> = { flat: 1.35, hyperbolic: 1.35, closed: 1.0 };

	/** each number is moved a little to where its room is open, so that it touches no beam (in half heights of the picture) */
	const ASIDE: Partial<Record<Space, [number, number][]>> = {
		flat: [[0, 0], [0.06, 0], [0.06, 0], [-0.3, 0.06]],
		hyperbolic: [[-0.12, -0.08], [0.23, -0.16], [0, 0], [0.18, 0.31], [-0.25, 0.01]]
	};

	function setup(ctx: SceneContext) {
		const { THREE, scene, camera, container, renderer, reducedMotion, invalidate, label } = ctx;
		still = reducedMotion;
		const small = window.matchMedia('(pointer: coarse)').matches;
		const views = new Map<Space, SpaceView>();
		let head: InstanceType<typeof THREE.Texture> | undefined;
		function view(s: Space) {
			let v = views.get(s);
			if (!v) {
				if (s === 'closed' && !head) {
					head = new THREE.TextureLoader().load(asset('/pictures/logic/own-head.webp'), invalidate);
					head.premultiplyAlpha = true;
					head.generateMipmaps = true;
					head.minFilter = THREE.LinearMipmapLinearFilter;
				}
				views.set(s, (v = new SpaceView(s, head, small)));
				scene.add(v);
			}
			return v;
		}
		const numbers = [1, 2, 3, 4, 5].map((i) => label([0, 0, 0], num(i), { className: 'room-number' }));
		const gaze = turnable(ctx, { side: 0, up: 0, low: -1.35, high: 1.35 });
		gaze.cursor();

		let now: Space = space;
		/** how far we have come along the corridor, counted from the middle of a room; forward is to the back of the picture */
		let z = 0;
		const pace = new Follow(0, 3);
		const edge = new Follow(0, 2.6);
		const me = new Follow(1, 5);
		let ahead = 1;
		let clock = 0;
		let stale = true;
		/** seconds since the counting began */
		let counted = 0;
		// a slow machine sees less far, in steps, and gets its full sight back when nothing moves
		let level = 0;
		const SIGHT = [1, 0.95, 0.9, 0.86];
		const times: number[] = [];

		function draw(moving: boolean) {
			const s = now;
			const e = edge.x;
			const v = view(s);
			for (const [k, o] of views) o.visible = k === s;
			const sway = pace.x * (1 - e);
			const eye = chain(
				step(s, 2, z),
				towardsEdge(s, TO_EDGE(s) * e),
				turned(0.085 * e + gaze.up + 0.05 * sway * Math.sin(0.31 * clock), 0.065 * e + gaze.side + 0.07 * sway * Math.sin(0.23 * clock + 0.6)),
				step(s, 2, AWAY[s] * e)
			);
			// (the closed space has eight rooms and all of them are in the picture: nobody has to be brought back there)
			const moved = s === 'closed' ? new THREE.Matrix4() : home(s, eye);
			const rooms = star(s).map((m) => chain(moved, m));
			const fov = s === 'closed' ? lerp(80, 62, e) : 64;
			const shown = (i: number) => e * seg(counted, 0.25 + 0.45 * i, 0.75 + 0.45 * i);
			v.draw(
				{ eye, fov, rooms: rooms.map((at, i) => ({ at, k: shown(i) })), head: me.x * (1 - seg(e, 0, 0.5)), sight: moving ? SIGHT[level] : 1 },
				camera.aspect,
				container.clientHeight * renderer.getPixelRatio()
			);
			if (camera.fov !== fov) {
				camera.fov = fov;
				camera.updateProjectionMatrix();
			}
			const k = Math.tan((fov * Math.PI) / 360);
			numbers.forEach((n, i) => {
				const p = i < rooms.length && e > 0.6 ? v.spot(chain(rooms[i], towardsEdge(s, TO_EDGE(s) * (s === 'closed' ? 0.56 : 0.34)))) : null;
				const by = ASIDE[s]?.[i];
				if (p && by) {
					p[0] += by[0] / camera.aspect;
					p[1] += by[1];
				}
				n.show(p !== null && Math.abs(p[0]) < 0.97 && Math.abs(p[1]) < 0.95 && shown(i) > 0.3);
				if (p) n.position.set(p[0] * k * camera.aspect, p[1] * k, -1);
			});
		}
		function enter(s: Space) {
			now = s;
			// (in the middle of a room of the closed space all its beams stand exactly behind each other)
			z = s === 'closed' ? -0.6 : 0;
			edge.x = edge.v = pace.x = pace.v = 0;
			gaze.side = gaze.up = 0;
			counted = 0;
			times.length = 0;
			stale = true;
			view(s);
		}
		enter(space);
		if (counting) edge.x = 1;
		api = {
			enter(s) {
				if (s !== now) change(ctx, () => enter(s));
			},
			wake: invalidate,
			/** for readers who want no motion: a third of a room farther at once (after a whole one the picture would be the same) */
			next() {
				z -= (2 / 3) * HALF[now];
				stale = true;
				invalidate();
			}
		};
		let seen = '';
		return {
			update(_t: number, dt: number) {
				if (flying && pace.x === 0) ahead = Math.cos(gaze.side) >= 0 ? 1 : -1;
				const going = flying && !counting;
				let moving = pace.step(going ? 1 : 0, dt);
				if (pace.x > 1e-4) {
					z -= ahead * SPEED[now] * pace.x * dt;
					clock += dt;
					moving = true;
				}
				const room = 2 * HALF[now];
				if (now === 'closed') z %= 2 * Math.PI;
				else z -= room * Math.round(z / room);
				if (edge.step(counting ? 1 : 0, dt, reducedMotion)) moving = true;
				if (me.step(self ? 1 : 0, dt, reducedMotion)) moving = true;
				if (counting) {
					// the eye goes back to the middle of the room, and looks along the edge
					const c = Math.exp(-3 * dt);
					const to = now === 'closed' ? (Math.PI / 2) * Math.round(z / (Math.PI / 2)) : 0;
					if (Math.abs(z - to) > 1e-4) {
						z = to + (z - to) * (reducedMotion ? 0 : c);
						moving = true;
					}
					const side = 2 * Math.PI * Math.round(gaze.side / (2 * Math.PI));
					if (!gaze.held && Math.abs(gaze.side - side) + Math.abs(gaze.up) > 1e-4) {
						gaze.side = side + (gaze.side - side) * c;
						gaze.up *= c;
					}
					if (counted < 4) {
						if (edge.x > 0.75) counted += reducedMotion ? 9 : dt;
						moving = true;
					}
				} else if (counted && edge.x < 0.02) counted = 0;
				if (going) {
					times.push(dt);
					if (times.length >= 24) {
						const mean = times.reduce((a, b) => a + b) / times.length;
						times.length = 0;
						if (mean > 0.042 && level < SIGHT.length - 1) {
							level++;
							if (level === 1 && renderer.getPixelRatio() > 1) {
								renderer.setPixelRatio(1);
								renderer.setSize(container.clientWidth, container.clientHeight, false);
							}
						}
					}
				}
				const view = `${gaze.side} ${gaze.up} ${container.clientWidth} ${container.clientHeight} ${moving}`;
				if (!moving && !stale && view === seen) return false;
				seen = view;
				stale = false;
				draw(moving);
				return true;
			},
			dispose() {
				api = null;
				head?.dispose();
			}
		};
	}
</script>

<div class="inside" bind:clientWidth={W}>
	<div class="window">
		<Scene3D {setup} height={H} controls={false} camera={{ position: [0, 0, 0], target: [0, 0, -1], fov: 64 }} label={t('Inside a space built of rooms whose edges are glowing beams', 'داخلِ فضایی که از اتاق‌هایی ساخته شده و یال‌های اتاق‌ها تیرهای نورانی‌اند')} />
	</div>
	<p class="says" aria-live="polite">{says}</p>
	<p class="rule">{rule}</p>
	<Controls>
		<Segmented
			bind:value={() => space, go}
			label={t('How many rooms meet at every edge', 'دورِ هر یال چند اتاق هست')}
			options={[
				{ value: 'flat', label: t('Four rooms', 'چهار اتاق') },
				{ value: 'hyperbolic', label: t('Five', 'پنج اتاق') },
				{ value: 'closed', label: t('Three', 'سه اتاق') }
			]}
		/>
		{#if still}
			<Button variant="gold" disabled={counting} onclick={() => api?.next()}>{t('One step farther', 'یک قدم جلوتر')}</Button>
		{:else}
			<Button variant="gold" icon={flying && !counting ? PauseIcon : PlayIcon} disabled={counting} onclick={() => (flying = !flying)}>{flying && !counting ? t('Stop', 'ایست') : t('Fly', 'پرواز')}</Button>
		{/if}
		{#if space === 'closed'}<Button active={self} disabled={counting} onclick={() => (self = !self)}>{t('See yourself', 'دیدنِ خودتان')}</Button>{/if}
		<Button active={counting} onclick={() => ((counting = !counting), (flying = false))}>{counting ? t('Back into the room', 'برگشتن به اتاق') : t('Count them at an edge', 'شمردنشان دورِ یک یال')}</Button>
	</Controls>
</div>

<style>
	.inside {
		padding-top: 0.3rem;
	}
	.window {
		margin: 0 0.9rem;
		overflow: hidden;
		border: 1px solid var(--line-faint);
		border-radius: 12px;
	}
	.inside :global(.lbl3d.room-number) {
		font-size: 1.5rem;
		font-weight: 600;
	}
	.says,
	.rule {
		max-width: 38rem;
		margin: 0.6rem auto 0 !important;
		padding: 0 1rem;
		text-align: center;
		text-indent: 0;
		text-wrap: balance;
	}
	.says {
		min-height: 3.3em;
		color: var(--ink-bright);
	}
	.rule {
		min-height: 3.2em;
		margin: 0.1rem auto 0.6rem !important;
		font-size: 0.93rem;
		line-height: 1.55;
		color: var(--ink-dim);
	}
	@container figure (max-width: 30rem) {
		.says {
			min-height: 6.6em;
		}
		.rule {
			min-height: 4.8em;
		}
	}
</style>
