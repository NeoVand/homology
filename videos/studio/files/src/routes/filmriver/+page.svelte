<script lang="ts">
	import { onMount } from 'svelte';
	import { Stage } from '../v1/eng';
	import * as RV from '../v4/river';
	import { shots } from '../v4/river';
	let host: HTMLDivElement, layer: HTMLDivElement, svg: SVGSVGElement;
	onMount(async () => {
		const n = new URLSearchParams(location.search).get('s') ?? 'book', s = new Stage(host, layer, svg, 0, 60); (window as any).stage = s;
		const f = shots[n](s); await RV.riverReady();
		(window as any).draw = (t: number, o: any = {}) => { s.hooks.length = 0; s.on((x) => f(x, o)); if (o.cam) s.on(() => s.orbit(...(o.cam as [number, number, number, any, any]))); s.at(t); };
		(window as any).ready = true;
	});
</script>

<div class="v"><div class="gl" bind:this={host}></div><svg bind:this={svg}></svg><div bind:this={layer}></div></div>

<style>
	:global(html), :global(body) { background: none !important; overflow: hidden !important; }
	:global(body *) { visibility: hidden; }
	.v { position: fixed; left: 0; top: 0; width: 1920px; height: 1080px; z-index: 9999; visibility: visible; }
	.gl, .gl :global(canvas) { position: absolute; inset: 0; visibility: visible; }
</style>
