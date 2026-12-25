<script lang="ts">
	// A fixed, hand-drawn night sky behind the whole site. Drawn once into a
	// canvas (and again on resize), when the browser is idle after the page has
	// loaded, then faded in: no per-frame cost and nothing in the way of loading.
	import { theme } from '$lib/theme';
	import { onMount, untrack } from 'svelte';

	let canvas: HTMLCanvasElement;
	let drawn = $state(false);
	let twinkles = $state<{ x: number; y: number; d: number; s: number; c: string }[]>([]);

	function mulberry32(a: number) {
		return function () {
			a |= 0;
			a = (a + 0x6d2b79f5) | 0;
			let t = Math.imul(a ^ (a >>> 15), 1 | a);
			t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
			return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
		};
	}

	/** By day the page is a sheet of handmade paper, with flecks of gold leaf and threads of colour in it. */
	function drawPaper(ctx: CanvasRenderingContext2D, w: number, h: number) {
		const rand = mulberry32(1895);
		const clouds = [
			{ x: 0.86, y: 0.16, r: 0.42, c: '150,126,240', a: 0.085 },
			{ x: 0.08, y: 0.66, r: 0.48, c: '96,178,220', a: 0.09 },
			{ x: 0.62, y: 1.0, r: 0.45, c: '240,150,190', a: 0.075 },
			{ x: 0.42, y: 0.0, r: 0.42, c: '244,196,96', a: 0.12 }
		];
		for (const n of clouds) {
			const g = ctx.createRadialGradient(n.x * w, n.y * h, 0, n.x * w, n.y * h, n.r * Math.max(w, h));
			g.addColorStop(0, `rgba(${n.c},${n.a})`);
			g.addColorStop(1, `rgba(${n.c},0)`);
			ctx.fillStyle = g;
			ctx.fillRect(0, 0, w, h);
		}
		// flecks: small torn pieces of leaf, most of them hardly there
		const count = Math.round((w * h) / 5200);
		for (let i = 0; i < count; i++) {
			const x = rand() * w;
			const y = rand() * h;
			const m = Math.pow(rand(), 4);
			const r = 0.4 + m * 1.7;
			const tint = rand();
			ctx.globalAlpha = 0.16 + 0.42 * m;
			ctx.fillStyle = tint < 0.7 ? 'rgb(202,150,46)' : tint < 0.85 ? 'rgb(110,130,205)' : 'rgb(206,120,150)';
			ctx.beginPath();
			const turn = rand() * Math.PI;
			for (let k = 0; k < 5; k++) {
				const a = turn + (k * 2 * Math.PI) / 5;
				const q = r * (0.65 + 0.6 * rand());
				ctx.lineTo(x + q * Math.cos(a), y + q * Math.sin(a));
			}
			ctx.fill();
		}
		ctx.globalAlpha = 1;
	}

	function draw() {
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const w = window.innerWidth;
		const h = window.innerHeight;
		canvas.width = Math.floor(w * dpr);
		canvas.height = Math.floor(h * dpr);
		canvas.style.width = w + 'px';
		canvas.style.height = h + 'px';
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, w, h);
		if (theme.day) {
			drawPaper(ctx, w, h);
			twinkles = [];
			drawn = true;
			return;
		}
		const rand = mulberry32(1895); // the year of Analysis Situs

		// faint nebulae
		const nebulae = [
			{ x: 0.82, y: 0.22, r: 0.42, c: [120, 96, 235], a: 0.05 },
			{ x: 0.12, y: 0.7, r: 0.5, c: [60, 150, 200], a: 0.045 },
			{ x: 0.55, y: 0.95, r: 0.45, c: [220, 120, 170], a: 0.03 },
			{ x: 0.5, y: 0.0, r: 0.4, c: [235, 190, 110], a: 0.05 }
		];
		for (const n of nebulae) {
			const g = ctx.createRadialGradient(n.x * w, n.y * h, 0, n.x * w, n.y * h, n.r * Math.max(w, h));
			g.addColorStop(0, `rgba(${n.c.join(',')},${n.a})`);
			g.addColorStop(1, `rgba(${n.c.join(',')},0)`);
			ctx.fillStyle = g;
			ctx.fillRect(0, 0, w, h);
		}

		// soft halos, one per tint, drawn once and stamped (a gradient per star is costly)
		const halos = new Map<string, HTMLCanvasElement>();
		const haloOf = (col: string) => {
			let c = halos.get(col);
			if (!c) {
				c = document.createElement('canvas');
				c.width = c.height = 64;
				const hc = c.getContext('2d')!;
				const g = hc.createRadialGradient(32, 32, 0, 32, 32, 32);
				g.addColorStop(0, `rgba(${col},0.25)`);
				g.addColorStop(1, `rgba(${col},0)`);
				hc.fillStyle = g;
				hc.fillRect(0, 0, 64, 64);
				halos.set(col, c);
			}
			return c;
		};

		// stars
		const count = Math.round((w * h) / 2600);
		for (let i = 0; i < count; i++) {
			const x = rand() * w;
			const y = rand() * h;
			const m = Math.pow(rand(), 3.2); // most stars are faint
			const r = 0.25 + m * 1.25;
			const tint = rand();
			const col =
				tint < 0.12 ? '255,226,170' : tint < 0.24 ? '190,210,255' : tint < 0.3 ? '255,200,225' : '240,238,230';
			ctx.globalAlpha = 0.18 + m * 0.75;
			ctx.fillStyle = `rgb(${col})`;
			ctx.beginPath();
			ctx.arc(x, y, r, 0, Math.PI * 2);
			ctx.fill();
			if (m > 0.55) {
				// a soft halo on the brightest
				ctx.globalAlpha = 1;
				ctx.drawImage(haloOf(col), x - r * 6, y - r * 6, r * 12, r * 12);
			}
		}
		ctx.globalAlpha = 1;

		const tw: typeof twinkles = [];
		for (let i = 0; i < 14; i++) {
			tw.push({
				x: rand() * 100,
				y: rand() * 100,
				d: 3 + rand() * 6,
				s: rand() * 6,
				c: rand() < 0.5 ? 'var(--gold-pale)' : '#dfe8ff'
			});
		}
		twinkles = tw;
		drawn = true;
	}

	$effect(() => {
		void theme.day;
		// (the first drawing waits until the page has loaded, see below)
		if (untrack(() => drawn)) untrack(draw);
	});

	onMount(() => {
		const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
		const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout;
		const first = idle(draw, { timeout: 1200 });
		let t: ReturnType<typeof setTimeout>;
		let lastW = window.innerWidth;
		const onResize = () => {
			// mobile browsers fire resize when the URL bar hides; only redraw on width change
			if (Math.abs(window.innerWidth - lastW) < 2 && canvas.height > 0) return;
			lastW = window.innerWidth;
			clearTimeout(t);
			t = setTimeout(draw, 150);
		};
		window.addEventListener('resize', onResize);
		return () => {
			cancelIdle(first);
			window.removeEventListener('resize', onResize);
			clearTimeout(t);
		};
	});
</script>

<div class="sky" class:drawn aria-hidden="true">
	<canvas bind:this={canvas}></canvas>
	{#each twinkles as s, i (i)}
		<span
			class="tw"
			style="left:{s.x}%; top:{s.y}%; animation-duration:{s.d}s; animation-delay:-{s.s}s; --c:{s.c}"
		></span>
	{/each}
</div>

<style>
	.sky {
		position: fixed;
		inset: 0;
		z-index: -1;
		pointer-events: none;
		overflow: hidden;
	}
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		opacity: 0;
		transition: opacity 0.8s var(--ease);
	}
	.drawn canvas {
		opacity: 1;
	}
	.tw {
		position: absolute;
		width: 2px;
		height: 2px;
		border-radius: 50%;
		background: var(--c);
		box-shadow:
			0 0 6px 1px var(--c),
			0 0 14px 2px rgba(255, 240, 200, 0.25);
		animation: twinkle ease-in-out infinite;
		opacity: 0.2;
		will-change: opacity, transform;
	}
	@keyframes twinkle {
		0%,
		100% {
			opacity: 0.15;
			transform: scale(0.8);
		}
		50% {
			opacity: 0.95;
			transform: scale(1.25);
		}
	}
</style>
