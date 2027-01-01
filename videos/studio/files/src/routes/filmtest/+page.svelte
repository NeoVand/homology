<script lang="ts">
	import { onMount } from 'svelte'; import * as THREE from 'three'; import { Wire, chain, boxWire } from '../v1/wire'; import { Thread } from '../v1/thread';
	let host: HTMLDivElement;
	onMount(() => { const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(devicePixelRatio); r.setSize(1920, 1080); r.outputColorSpace = THREE.LinearSRGBColorSpace; host.append(r.domElement); const s = new THREE.Scene(); s.background = new THREE.Color(0.055, 0.085, 0.19); const c = new THREE.PerspectiveCamera(24, 16 / 9, 0.05, 200); c.position.set(-4, 4, 13); c.lookAt(0, 0, 0); c.updateMatrixWorld();
		const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), G = (x: number, y: number) => { const g = new THREE.Group(); g.position.set(x, y, 0); s.add(g); return g; };
		const b = boxWire(V(-1, -1, -1), V(1, 1, 1), { width: 1.4 }); G(3, 0.6).add(b.mesh); const q = chain([V(-1, 0, -1), V(1, 0, -1), V(1, 0, 1), V(-1, 0, 1)], true, { width: 1.4 }); G(-0.2, 1.4).add(q.mesh);
		const st = chain([V(-1.6, -0.8), V(-0.8, -0.8), V(-0.8, -0.2), V(0, -0.2), V(0, 0.4), V(0.8, 0.4), V(0.8, 1)], false, { width: 1.8, tint: ['gold', 'teal', 'gold', 'teal', 'gold', 'teal'] }); G(-3.6, 1).add(st.mesh);
		const tr = chain([V(-1, -0.8), V(1.1, -0.6), V(0.1, 0.9)], true, { width: 2.2 }); G(-3.8, -1.6).add(tr.mesh); const pg = chain(Array.from({ length: 5 }, (_, i) => V(Math.sin((i * 4 * Math.PI) / 5), Math.cos((i * 4 * Math.PI) / 5))), true, { width: 1.6 }); G(-0.9, -1.4).add(pg.mesh);
		const ci = new Thread(160, { width: 1.6, halo: 11 }); ci.lay((x, o) => o.set(Math.cos(x * 2 * Math.PI) * 0.9, Math.sin(x * 2 * Math.PI) * 0.9, 0)); G(1.6, -1.8).add(ci.mesh); const l = new Thread(60, { width: 1.8, halo: 12 }); l.lay((x, o) => o.set(-1 + 2 * x, 0.3 * Math.sin(3 * x), 0)); G(4, -2.3).add(l.mesh);
		(window as any).at = (t: number, g = 1) => { b.at(t, 1, g, 0.5); q.at(t); st.at(t, 1, g); tr.at(t); pg.at(t); ci.at(t); l.at(t, 0.7); r.render(s, c); }; (window as any).at(1); (window as any).ready = true; });
</script>
<div bind:this={host} style="position:fixed;inset:0"></div>
