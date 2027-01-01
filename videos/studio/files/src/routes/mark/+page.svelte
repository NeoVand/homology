<script lang="ts">
	// the mark of the channel as a small see-through clip for a corner: window.mark(t, size in px) → a PNG with its own transparency
	import { onMount } from 'svelte';
	import { THREE, seg, lerp } from '../v1/eng';
	import { Ergo } from '../v1/ergo';
	onMount(() => {
		const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(18, 1, 0.1, 200), m = new Ergo({ add: (o: any) => (sc.add(o), o) } as any, true); r.setClearColor(0, 0); r.setPixelRatio(1); let N = 0;
		(window as any).mark = (t: number, n: number, ss = 2) => { if (N !== n * ss) { N = n * ss; r.setSize(N, N); }
			const g = seg(t, 0.3, 2.7), k = seg(t, 0.1, 0.7) * (1 - seg(t, 4.0, 5.1)); m.draw(g, [0, 1, 2].map((i) => seg(t, 0.05 + 0.34 * i, 0.8 + 0.34 * i)), k); (m.knot.material as any).uniforms.uTime.value = t; m.root.rotation.set(lerp(-0.22, 0, seg(t, 0, 3.8)), lerp(-0.85, 0.1, seg(t, 0, 4.2)) + 0.05 * Math.sin(0.9 * t), 0); m.root.position.set(0, 0, 0); cam.position.set(0, 0, 38); cam.lookAt(0, 0, 0); r.render(sc, cam);
			const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(r.domElement, 0, 0, n, n); return c.toDataURL('image/png'); };
	});
</script>
