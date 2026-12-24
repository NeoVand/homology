<script lang="ts">
	// A formula whose parts can be chosen: point at a part, tap it, or focus the
	// formula and use the arrow keys. One soft frame, fitted to the ink of the
	// chosen part, glides from part to part. The formula itself is drawn once.
	import { tex } from '$lib/katex/render';
	import { inkBox, withParts } from '$lib/katex/ink';
	import { onMount } from 'svelte';

	let {
		template,
		parts,
		names,
		active = $bindable(0),
		tones,
		label
	}: {
		/** TeX with @0, @1, … where the parts go */
		template: string;
		/** TeX of each part */
		parts: string[];
		/** what a screen reader calls each part */
		names: string[];
		active?: number;
		/** a colour for each part (all gold when left out, and then only the chosen part is coloured) */
		tones?: string[];
		/** describes the whole formula */
		label: string;
	} = $props();

	const html = $derived(tex(withParts(template, parts), true));

	interface Box {
		x: number;
		y: number;
		w: number;
		h: number;
	}
	let sheet: HTMLDivElement;
	let boxes = $state.raw<(Box | null)[]>([]);
	/** the frame glides only between two parts of a formula that stays where it is */
	let glide = $state(false);
	const box = $derived(boxes[active] ?? null);

	function measure() {
		if (!sheet) return;
		const o = sheet.getBoundingClientRect();
		boxes = parts.map((_, i) => {
			const el = sheet.querySelector(`.fpart-${i}`);
			const b = el && inkBox(el);
			if (!b) return null;
			const em = parseFloat(getComputedStyle(el).fontSize);
			const py = 0.15 * em;
			// a narrow sign, a colon or a bar, gets a frame that is still a frame
			const px = Math.max(0.12 * em, (0.55 * em - (b.right - b.left)) / 2);
			return { x: b.left - o.left - px, y: b.top - o.top - py, w: b.right - b.left + 2 * px, h: b.bottom - b.top + 2 * py };
		});
	}
	/** put the frame in its place at once; from then on it glides */
	function settle() {
		glide = false;
		measure();
		requestAnimationFrame(() => requestAnimationFrame(() => (glide = true)));
	}
	onMount(() => {
		let alive = true;
		const ro = new ResizeObserver(settle);
		ro.observe(sheet);
		document.fonts?.ready.then(() => alive && settle());
		return () => {
			alive = false;
			ro.disconnect();
		};
	});
	$effect(() => {
		void html;
		settle();
	});
	$effect(() => {
		void html;
		sheet.querySelectorAll('.fpart').forEach((e) => {
			const i = Number(/fpart-(\d+)/.exec(e.getAttribute('class') ?? '')?.[1]);
			e.classList.toggle('on', i === active);
			if (tones) (e as HTMLElement).style.color = tones[i];
		});
	});

	/** the part nearest to the pointer, so that there are no dead gaps between the parts */
	function point(e: PointerEvent | MouseEvent) {
		const o = sheet.getBoundingClientRect();
		const x = e.clientX - o.left;
		const y = e.clientY - o.top;
		let best = -1;
		let least = 16; // px: farther away than this is not meant for the formula
		boxes.forEach((b, i) => {
			if (!b) return;
			const d = Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h));
			// inside two frames (a letter and its index): the smaller one is meant
			const tie = d === least && best >= 0 && b.w * b.h < boxes[best]!.w * boxes[best]!.h;
			if (d < least || tie) {
				best = i;
				least = d;
			}
		});
		if (best >= 0) choose(best);
	}
	function choose(i: number) {
		if (i !== active) active = i;
	}
	function onkeydown(e: KeyboardEvent) {
		const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
		const to = d ? active + d : e.key === 'Home' ? 0 : e.key === 'End' ? parts.length - 1 : null;
		if (to === null) return;
		e.preventDefault();
		if (to < 0 || to >= parts.length) return;
		choose(to);
		sheet.querySelectorAll<HTMLButtonElement>('.key')[to]?.focus();
	}
</script>

<div class="scroll">
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<div class="sheet" class:toned={!!tones} dir="ltr" role="group" aria-label={label} bind:this={sheet} onpointermove={(e) => e.pointerType === 'mouse' && point(e)} onclick={point} {onkeydown} tabindex="-1">
		{#if box}
			<span class="frame" class:glide style="width:{box.w}px;height:{box.h}px;transform:translate({box.x}px,{box.y}px);--tone:{tones?.[active] ?? 'var(--gold-bright)'}"></span>
		{/if}
		<div class="tex" aria-hidden="true">{@html html}</div>
		<!-- the same parts for the keyboard and for screen readers -->
		{#each parts as _, i (i)}
			{@const b = boxes[i]}
			<button type="button" class="key" aria-label={names[i]} aria-pressed={i === active} tabindex={i === active ? 0 : -1} onfocus={() => choose(i)} style={b ? `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px` : ''}></button>
		{/each}
	</div>
</div>

<style>
	.scroll {
		overflow-x: auto;
		overflow-y: hidden;
		text-align: center;
	}
	.sheet {
		position: relative;
		display: inline-block;
		padding: 0.45em 0.4em;
		isolation: isolate;
		cursor: pointer;
		outline: none;
		color: var(--ink-bright);
		-webkit-tap-highlight-color: transparent;
	}
	.tex {
		pointer-events: none;
		user-select: none;
	}
	.tex :global(.katex-display) {
		margin: 0;
	}
	.tex :global(.fpart) {
		transition: color 0.2s var(--ease);
	}
	.sheet:not(.toned) .tex :global(.fpart.on) {
		color: var(--gold-bright);
	}
	.frame {
		position: absolute;
		left: 0;
		top: 0;
		z-index: -1;
		box-sizing: border-box;
		border-radius: 0.22em;
		background: color-mix(in srgb, var(--tone) 17%, transparent);
		box-shadow: 0 0 20px -2px color-mix(in srgb, var(--tone) 32%, transparent);
		pointer-events: none;
	}
	.frame.glide {
		transition:
			transform 0.24s var(--ease),
			width 0.24s var(--ease),
			height 0.24s var(--ease),
			background-color 0.24s var(--ease),
			box-shadow 0.24s var(--ease);
	}
	.key {
		position: absolute;
		padding: 0;
		border: 0;
		background: none;
		border-radius: 0.24em;
		/* the pointer belongs to the sheet, which looks for the nearest part */
		pointer-events: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.frame.glide {
			transition: none;
		}
	}
</style>
