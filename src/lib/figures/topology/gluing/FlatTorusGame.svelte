<script lang="ts">
	// A Jeff-Weeks-style flight game on a glued square. Fly off one edge and you
	// come back through the edge it is glued to — mirror-reversed if the arrows say so.
	// Beside the square, the same flight on the glued surface.
	import { now, theme } from '$lib/theme';
	import { onMount } from 'svelte';
	import { isFa, num, t } from '$lib/i18n';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { UndoIcon } from '$lib/icons';
	import FlightSurface from './FlightSurface.svelte';
	import { fly, flipsLR, flipsTB, type FlightMode, type Ship, type TrailPoint } from './flight';

	let mode = $state<FlightMode>('torus');
	let ghosts = $state(false);
	let crossings = $state(0);
	let mirrored = $state(false);
	let canvas: HTMLCanvasElement;
	let wrap: HTMLDivElement;
	let game: HTMLDivElement;
	let surface = $state<FlightSurface>();
	/** side of the square canvas, and height of the surface beside it */
	let side = $state(340);

	const start: Ship = { x: 0.62, y: 0.25, a: 1, vx: 0.11, vy: 0.17, mir: false };
	const ship: Ship = { ...start };
	const keys = { left: false, right: false, thrust: false };
	let pilot = true; // autopilot until the reader takes over
	let still = false; // the reader asked for less motion: the ship waits to be steered
	const trail: TrailPoint[] = [];
	const TRAIL = 9; // seconds
	let count = 0;

	function resetShip() {
		Object.assign(ship, start);
		if (still) ship.vx = ship.vy = 0;
		trail.length = 0;
		count = 0;
		crossings = 0;
		mirrored = false;
	}

	function step(dt: number, now: number) {
		if (pilot) {
			// a flight in long lazy bends that keeps crossing edges
			ship.a += dt * 0.3 * Math.cos(now * 0.5);
			const sp = 0.2;
			ship.vx += (Math.cos(ship.a) * sp - ship.vx) * dt * 0.9;
			ship.vy += (Math.sin(ship.a) * sp - ship.vy) * dt * 0.9;
		} else {
			// a mirror-reversed pilot has left and right exchanged
			const turn = (keys.left ? 1 : 0) - (keys.right ? 1 : 0);
			ship.a += turn * dt * 2.6;
			if (keys.thrust) {
				ship.vx += Math.cos(ship.a) * dt * 0.35;
				ship.vy += Math.sin(ship.a) * dt * 0.35;
			}
			const s = Math.hypot(ship.vx, ship.vy);
			const max = 0.42;
			if (s > max) {
				ship.vx *= max / s;
				ship.vy *= max / s;
			}
			ship.vx *= 1 - dt * 0.25;
			ship.vy *= 1 - dt * 0.25;
		}
		const crossed = fly(ship, mode, dt);
		if (crossed) {
			crossings++;
			mirrored = ship.mir;
		}
		trail.push({ x: ship.x, y: ship.y, brk: crossed, t: now });
		count++;
		while (trail.length > 2 && trail[0].t < now - TRAIL) trail.shift();
	}

	// ── drawing ──────────────────────────────────────────────────────────────
	const GOLD = '#f4d79c';
	const TEAL = '#5fd6cf';
	const ROSE = '#f28db6';

	function draw(ctx: CanvasRenderingContext2D, W: number) {
		const showGhosts = ghosts && mode !== 'rp2';
		const n = showGhosts ? 3 : 1;
		const pad = Math.max(12, W * 0.04);
		const S = (W - 2 * pad) / n; // size of one copy of the square
		ctx.clearRect(0, 0, W, W);
		// copies: (i, j) = column, row offsets from the centre copy
		const copies: { i: number; j: number }[] = [];
		const r = showGhosts ? 1 : 0;
		for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) copies.push({ i, j });
		for (const { i, j } of copies) {
			const main = i === 0 && j === 0;
			const x0 = pad + (i + r) * S;
			const y0 = pad + (r - j) * S; // row j above the centre is drawn higher
			// in the Klein bottle, copies in odd rows are mirror images (x ↦ 1 − x)
			const mx = mode === 'klein' && Math.abs(j) % 2 === 1;
			ctx.save();
			ctx.translate(x0, y0);
			ctx.globalAlpha = main ? 1 : 0.38;
			drawSquare(ctx, S, main, mx);
			// map square coords → this copy
			const X = (x: number) => (mx ? 1 - x : x) * S;
			const Y = (y: number) => (1 - y) * S;
			ctx.beginPath();
			ctx.rect(0, 0, S, S);
			ctx.clip();
			drawTrail(ctx, X, Y, S);
			drawShip(ctx, X(ship.x), Y(ship.y), mx ? Math.PI - ship.a : ship.a, S, ship.mir !== mx);
			ctx.restore();
		}
	}

	function drawSquare(ctx: CanvasRenderingContext2D, S: number, main: boolean, mx: boolean) {
		const g = ctx.createLinearGradient(0, 0, S, S);
		g.addColorStop(0, now('rgba(111,214,232,0.10)'));
		g.addColorStop(0.5, now('rgba(143,124,247,0.09)'));
		g.addColorStop(1, now('rgba(238,143,191,0.10)'));
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, S, S);
		ctx.strokeStyle = now('rgba(191,228,255,0.07)', 'rgba(40,80,130,0.13)');
		ctx.lineWidth = 1;
		for (let k = 1; k < 8; k++) {
			ctx.beginPath();
			ctx.moveTo((k * S) / 8, 0);
			ctx.lineTo((k * S) / 8, S);
			ctx.moveTo(0, (k * S) / 8);
			ctx.lineTo(S, (k * S) / 8);
			ctx.stroke();
		}
		// edges with arrows (bottom/top = a gold, left/right = b teal)
		const lw = Math.max(2, S * 0.008);
		const edge = (x1: number, y1: number, x2: number, y2: number, col: string, dir: number, marks: number) => {
			ctx.strokeStyle = now(col);
			ctx.lineWidth = lw;
			ctx.beginPath();
			ctx.moveTo(x1, y1);
			ctx.lineTo(x2, y2);
			ctx.stroke();
			const ux = ((x2 - x1) / S) * dir;
			const uy = ((y2 - y1) / S) * dir;
			const cx = (x1 + x2) / 2;
			const cy = (y1 + y2) / 2;
			const h = Math.max(4, Math.min(8, S * 0.035));
			for (let k = 0; k < marks; k++) {
				const off = (k - (marks - 1) / 2) * h * 1.3;
				const px = cx + ux * off;
				const py = cy + uy * off;
				ctx.beginPath();
				ctx.moveTo(px - ux * h - uy * h, py - uy * h + ux * h);
				ctx.lineTo(px + ux * h * 0.4, py + uy * h * 0.4);
				ctx.lineTo(px - ux * h + uy * h, py - uy * h - ux * h);
				ctx.stroke();
			}
		};
		if (!main) ctx.globalAlpha *= 0.8;
		// bottom: left→right; top: left→right unless flipped
		const tbFlip = flipsTB[mode];
		const lrFlip = flipsLR[mode];
		const s = mx ? -1 : 1;
		edge(0, S, S, S, GOLD, s, 1);
		edge(0, 0, S, 0, GOLD, tbFlip ? -s : s, 1);
		// left: bottom→top (in canvas: from y=S to y=0); right likewise, reversed for ℝP²
		edge(0, S, 0, 0, TEAL, lrFlip ? -1 : 1, 2);
		edge(S, S, S, 0, TEAL, 1, 2);
	}

	function drawTrail(ctx: CanvasRenderingContext2D, X: (x: number) => number, Y: (y: number) => number, S: number) {
		// in short runs, each a little brighter than the one before
		ctx.lineJoin = 'round';
		const RUN = 12;
		for (let k = 1; k < trail.length; k += RUN) {
			const f = k / trail.length;
			ctx.strokeStyle = now(`rgba(244,215,156,${0.05 + 0.75 * f * f})`, `rgba(173,116,9,${0.05 + 0.8 * f * f})`);
			ctx.lineWidth = Math.max(1.8, S * 0.006) * (0.4 + f);
			ctx.beginPath();
			ctx.moveTo(X(trail[k - 1].x), Y(trail[k - 1].y));
			for (let j = k; j < Math.min(trail.length, k + RUN); j++) {
				const p = trail[j];
				if (p.brk) ctx.moveTo(X(p.x), Y(p.y));
				else ctx.lineTo(X(p.x), Y(p.y));
			}
			ctx.stroke();
		}
	}

	function drawShip(ctx: CanvasRenderingContext2D, x: number, y: number, a: number, S: number, mir: boolean) {
		const L = Math.max(S * 0.06, 11);
		ctx.save();
		ctx.translate(x, y);
		ctx.rotate(-a);
		if (mir) ctx.scale(1, -1);
		// glow
		const g = ctx.createRadialGradient(0, 0, 0, 0, 0, L * 2.2);
		g.addColorStop(0, now('rgba(255,240,210,0.35)', 'rgba(223,166,58,0.35)'));
		g.addColorStop(1, now('rgba(255,240,210,0)', 'rgba(223,166,58,0)'));
		ctx.fillStyle = g;
		ctx.beginPath();
		ctx.arc(0, 0, L * 2.2, 0, Math.PI * 2);
		ctx.fill();
		// body
		ctx.fillStyle = now('#fbf6e8');
		ctx.beginPath();
		ctx.moveTo(L, 0);
		ctx.lineTo(-L * 0.7, L * 0.62);
		ctx.lineTo(-L * 0.35, 0);
		ctx.lineTo(-L * 0.7, -L * 0.62);
		ctx.closePath();
		ctx.fill();
		// a rose stripe on the left wing only — so mirror images look different
		ctx.fillStyle = now(ROSE);
		ctx.beginPath();
		ctx.moveTo(L * 0.25, -L * 0.14);
		ctx.lineTo(-L * 0.7, -L * 0.62);
		ctx.lineTo(-L * 0.42, -L * 0.18);
		ctx.closePath();
		ctx.fill();
		ctx.fillStyle = now(TEAL);
		ctx.beginPath();
		ctx.arc(L * 0.18, L * 0.12, L * 0.11, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();
	}

	onMount(() => {
		still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (still) {
			pilot = false;
			ship.vx = ship.vy = 0;
		}
		const ctx = canvas.getContext('2d')!;
		let W = 400;
		let dpr = 1;
		const paint = () => {
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			draw(ctx, W);
		};
		const resize = () => {
			W = Math.max(200, Math.min(wrap.getBoundingClientRect().width, 420));
			side = W;
			dpr = Math.min(window.devicePixelRatio || 1, 2);
			canvas.width = Math.round(W * dpr);
			canvas.height = Math.round(W * dpr);
			canvas.style.width = W + 'px';
			canvas.style.height = W + 'px';
			paint();
		};
		const ro = new ResizeObserver(resize);
		ro.observe(wrap);
		resize();
		let raf = 0;
		let last = 0;
		let visible = false;
		let clock = 0;
		const frame = (now: number) => {
			raf = 0;
			if (!visible) return;
			const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
			last = now;
			clock += dt;
			step(dt, clock);
			paint();
			surface?.follow(ship, trail, count);
			raf = requestAnimationFrame(frame);
		};
		const io = new IntersectionObserver(([e]) => {
			visible = e.isIntersecting;
			last = 0;
			if (visible && !raf) raf = requestAnimationFrame(frame);
		});
		io.observe(game);
		return () => {
			io.disconnect();
			ro.disconnect();
			cancelAnimationFrame(raf);
		};
	});

	const KEYS: Record<string, keyof typeof keys> = {
		ArrowLeft: 'left',
		a: 'left',
		ArrowRight: 'right',
		d: 'right',
		ArrowUp: 'thrust',
		w: 'thrust',
		' ': 'thrust'
	};
	function onKey(e: KeyboardEvent, down: boolean) {
		const which = KEYS[e.key];
		if (!which) return;
		e.preventDefault();
		hold(which, down);
	}
	function hold(which: keyof typeof keys, on: boolean) {
		if (on) pilot = false;
		keys[which] = on;
	}
	/** a steering button: held with the pointer, or with Enter or the space bar */
	const steer = (which: keyof typeof keys) => ({
		onpointerdown: () => hold(which, true),
		onpointerup: () => hold(which, false),
		onpointerleave: () => hold(which, false),
		onpointercancel: () => hold(which, false),
		onkeydown: (e: KeyboardEvent) => {
			if (e.key === ' ' || e.key === 'Enter') {
				e.preventDefault();
				hold(which, true);
			}
		},
		onkeyup: () => hold(which, false),
		onblur: () => hold(which, false)
	});
</script>

<div class="game" bind:this={game}>
	<div class="panes">
		<div class="stage" bind:this={wrap}>
			<canvas
				bind:this={canvas}
				tabindex="0"
				aria-label={t(
					'A small spaceship flying on a square whose opposite edges are glued. Use the arrow keys to steer.',
					'سفینه‌ای کوچک روی مربعی پرواز می‌کند که یال‌های روبه‌رویش به هم چسبیده‌اند. با کلیدهای جهت آن را هدایت کنید.'
				)}
				onkeydown={(e) => onKey(e, true)}
				onkeyup={(e) => onKey(e, false)}
				onblur={() => {
					keys.left = keys.right = keys.thrust = false;
				}}
			></canvas>
		</div>
		<div class="surface">
			<FlightSurface bind:this={surface} {mode} height={side} />
		</div>
	</div>
	<div class="controls ui">
		<Segmented
			bind:value={mode}
			options={[
				{ value: 'torus', label: t('Torus', 'چنبره') },
				{ value: 'klein', label: t('Klein bottle', 'بطری کلاین') },
				{ value: 'rp2', label: t('Projective plane', 'صفحهٔ تصویری') }
			]}
			label={t('Gluing', 'چسباندن')}
			onchange={() => resetShip()}
		/>
		<div class="pad" role="group" aria-label={t('Steering', 'هدایت سفینه')}>
			<button type="button" class="key" aria-label={t('Turn left', 'چرخش به چپ')} {...steer('left')}><Icon icon={UndoIcon} size={19} /></button>
			<button type="button" class="key thrust" {...steer('thrust')}>{t('Thrust', 'گاز')}</button>
			<button type="button" class="key" aria-label={t('Turn right', 'چرخش به راست')} {...steer('right')}><span class="flip"><Icon icon={UndoIcon} size={19} /></span></button>
		</div>
		<Button variant="subtle" onclick={() => resetShip()}>{t('Restart', 'از نو')}</Button>
	</div>
	<div class="foot ui">
		<p class="read">
			{#if isFa()}
				گذر از یال‌ها: <b>{num(crossings)}</b> بار.
				{#if mirrored}سفینه اکنون <b class="mir">تصویر آینه‌ای خودش</b> است.{:else}سفینه <b>درست مثل آغاز پرواز</b> است.{/if}
			{:else}
				Edges crossed: <b>{crossings}</b>. The ship is {#if mirrored}<b class="mir">its own mirror image</b>.{:else}<b>the right way round</b>.{/if}
			{/if}
		</p>
		{#if mode === 'rp2'}
			<p class="note">
				{t(
					'No neighbouring copies here: at each corner point only two corners of the square meet, not four, so its copies cannot tile the plane.',
					'اینجا نسخه‌های همسایه نداریم: در هر نقطهٔ گوشه فقط دو گوشهٔ مربع به هم می‌رسند، نه چهار تا، پس نسخه‌های آن نمی‌توانند صفحه را فرش کنند.'
				)}
			</p>
		{:else}
			<Toggle bind:checked={ghosts} label={t('Show neighbouring copies', 'نمایش نسخه‌های همسایه')} />
		{/if}
	</div>
</div>

<style>
	.panes {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		align-items: center;
		padding: 0.4rem 0.8rem 0.6rem;
	}
	.stage {
		display: flex;
		justify-content: center;
		min-width: 0;
	}
	.surface {
		min-width: 0;
	}
	canvas {
		display: block;
		border-radius: 10px;
		outline: none;
		touch-action: manipulation;
	}
	canvas:focus-visible {
		box-shadow: 0 0 0 2px var(--gold-bright);
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.7rem 1.2rem;
		padding: 0.85rem 1.2rem 0;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
	}
	.foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.2rem 1.4rem;
		min-height: 3.6rem;
		padding: 0.4rem 1.2rem 0.7rem;
		background: rgba(5, 8, 16, 0.45);
		font-size: 0.8rem;
	}
	.pad {
		direction: ltr; /* the key that turns left stays on the left */
		display: flex;
		gap: 0.4rem;
		flex: 0 1 13rem;
	}
	.key {
		flex: 1;
		display: grid;
		place-items: center;
		min-height: 2.4rem;
		border-radius: 10px;
		border: 1px solid var(--line);
		background: rgba(216, 178, 110, 0.06);
		color: var(--gold-bright);
		cursor: pointer;
		user-select: none;
		-webkit-touch-callout: none;
		touch-action: none;
	}
	.flip {
		display: grid;
		transform: scaleX(-1);
	}
	.key.thrust {
		flex: 1.5;
		font-size: 0.78rem;
		letter-spacing: 0.06em;
	}
	.key:active {
		background: rgba(216, 178, 110, 0.2);
	}
	.read,
	.note {
		margin: 0;
		color: var(--ink-dim);
		line-height: 1.55;
	}
	.note {
		font-size: 0.74rem;
		color: var(--ink-faint);
		flex: 0 1 25rem;
	}
	.read b {
		color: var(--gold-bright);
	}
	.read b.mir {
		color: var(--rose);
	}
	@container figure (max-width: 560px) {
		.panes {
			grid-template-columns: 1fr;
		}
	}
</style>
