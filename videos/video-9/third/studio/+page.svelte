<script lang="ts">
	import { onMount } from 'svelte';
	import { Stage, type Shot, seg } from '../v1/eng';
	import { noteEl, fnCss } from '../v1/notes';
	import { notes } from './notes';
	import 'katex/dist/katex.min.css';
	let host: HTMLDivElement, layer: HTMLDivElement, svg: SVGSVGElement;
	const all = import.meta.glob('./s_*.ts') as Record<string, () => Promise<{ shots: Record<string, Shot> }>>;
	onMount(async () => {
		const got = await Promise.allSettled(Object.values(all).map((f) => f())), S: Record<string, Shot> = Object.assign({}, ...got.map((m) => (m.status === 'fulfilled' ? m.value.shots : {}))), q = new URLSearchParams(location.search), n = q.get('s') ?? '';
		(window as any).lost = got.map((m, i) => (m.status === 'rejected' ? Object.keys(all)[i] + ': ' + String(m.reason).split('\n')[0] : '')).filter(Boolean); (window as any).list = Object.entries(S).map(([k, v]) => ({ n: k, a: v.a, b: v.b, day: !!v.day }));
		const css = document.createElement('style'); css.textContent = fnCss; document.head.append(css);
		// ?note : only the footnotes, one at a time, on nothing: they are laid over the finished film
		if (q.has('note')) { document.documentElement.style.background = document.body.style.background = 'none'; const L = notes.map((x) => { const e = noteEl(x); e.style.opacity = '0'; layer.append(e); return e; }); await document.fonts.load('italic 31px "EB Garamond"'); await document.fonts.load('31px "EB Garamond"'); (window as any).note = async (i: number) => { L.forEach((e, k) => (e.style.opacity = k === i ? '1' : '0')); await document.fonts.ready; return [notes.length, notes[i]?.[0], notes[i]?.[1]]; }; await (window as any).note(0); }
		if (n) {
			const h = S[n]; if (!h) throw new Error('no scene ' + n + ' · ' + (window as any).lost.join(' · ')); await document.fonts.load('600 40px "EB Garamond"'); await document.fonts.load('italic 40px "EB Garamond"'); await document.fonts.load('40px FilmMono'); await document.fonts.ready;
			const s = new Stage(host, layer, svg, h.a, h.b); await h.make(s); await document.fonts.ready;
			s.at(h.a); await Promise.all(['KaTeX_Main', 'italic 40px KaTeX_Math', 'KaTeX_AMS', 'KaTeX_Size1', 'KaTeX_Size2', 'KaTeX_Size3', 'KaTeX_Size4', 'KaTeX_Caligraphic'].map((f) => document.fonts.load(f.includes('px') ? f : `40px ${f}`)));
			await s.steady(); s.at(h.a); (window as any).at = (o: { t: number }) => s.at(o.t); (window as any).cues = s.cues; (window as any).stage = s;
			// ?fn : the footnotes in the scene itself, for looking and checking
			if (q.has('fn')) for (const x of notes) if (x[0] < h.b && x[1] > h.a) { const e = noteEl(x); layer.append(e); s.on((t) => { const o = seg(t, x[0], x[0] + 0.7) * (1 - seg(t, x[1] - 0.6, x[1])); e.style.opacity = o.toFixed(3); }); }
		}
		(window as any).ready = true;
	});
</script>

<div class="v1"><div class="gl" bind:this={host}></div><svg bind:this={svg} viewBox="0 0 1920 1080" width="1920" height="1080"></svg><div class="tx" bind:this={layer}></div></div>

<style>
	@font-face { font-family: 'FilmMono'; font-style: normal; font-weight: 400; src: url('/v9c/mono.ttf') format('truetype'); }
	@font-face { font-family: 'EB Garamond'; font-style: normal; font-weight: 400 800; src: url('/ebg/eb-garamond-latin-ext-wght-normal.woff2') format('woff2-variations'); unicode-range: U+0100-02AF, U+1E00-1EFF; }
	@font-face { font-family: 'EB Garamond'; font-style: normal; font-weight: 400 800; src: url('/ebg/eb-garamond-latin-wght-normal.woff2') format('woff2-variations'); }
	@font-face { font-family: 'EB Garamond'; font-style: italic; font-weight: 400 800; src: url('/ebg/eb-garamond-latin-ext-wght-italic.woff2') format('woff2-variations'); unicode-range: U+0100-02AF, U+1E00-1EFF; }
	@font-face { font-family: 'EB Garamond'; font-style: italic; font-weight: 400 800; src: url('/ebg/eb-garamond-latin-wght-italic.woff2') format('woff2-variations'); }
	:global(html), :global(body) { background: none !important; overflow: hidden !important; }
	:global(body *) { visibility: hidden; }
	.v1 { --ink: #f6efdd; --gold: #f3c46c; --teal: #5fd6cf; --rose: #f28db6; --violet: #b0a2ff; --blue: #8db8ff; --green: #84d9a2; --dim: #8f9bbd; position: fixed; left: 0; top: 0; width: 1920px; height: 1080px; z-index: 9999; visibility: visible; }
	:global(:root[data-theme='day']) .v1 { --ink: #232a4a; --gold: #a86f08; --teal: #0b7f78; --rose: #c22a72; --violet: #5f45d6; --blue: #2a63c9; --green: #23804a; --dim: #8a7f6a; }
	.gl, .gl :global(canvas), svg { position: absolute; inset: 0; visibility: visible; }
	svg { overflow: visible; }
	svg :global(*) { visibility: visible; }
	.tx { position: absolute; inset: 0; }
	.tx :global(.it) { position: absolute; left: 0; top: 0; white-space: nowrap; line-height: 1.2; font-family: 'EB Garamond', Georgia, serif; will-change: opacity, transform; transform-origin: 0 0; visibility: hidden; font-variant-ligatures: common-ligatures; padding: 0.12em 0.08em; }
	.tx :global(.it *) { visibility: inherit; }
	.tx :global(.it .katex-display) { margin: 0; }
	/* the three pieces of a curly brace overlap a little, so that no seam shows between them */
	.tx :global(.it .katex .brace-left), .tx :global(.it .katex .brace-right) { width: 26% !important; }
	.tx :global(.it .katex) { font-size: 1em; }
	.tx :global(.it) { text-shadow: 0 0 9px rgba(9,15,36,.95), 0 0 9px rgba(9,15,36,.95), 0 0 16px rgba(9,15,36,.9); }
	/* the stroke through an equals sign throws no shadow on it */ .tx :global(.it .rlap), .tx :global(.it .vbox) { text-shadow: none; }
	/* a sign that only keeps a place free casts no shadow */ .tx :global(.it [style*='transparent']) { text-shadow: none; }
	.tx :global(.tx-gold) { color: var(--gold); } .tx :global(.tx-teal) { color: var(--teal); } .tx :global(.tx-rose) { color: var(--rose); } .tx :global(.tx-violet) { color: var(--violet); } .tx :global(.tx-blue) { color: var(--blue); } .tx :global(.tx-green) { color: var(--green); } .tx :global(.tx-dim) { color: var(--dim); }
</style>
<!-- 1798895989 -->
