<script lang="ts">
	import { onMount } from 'svelte';
	import * as THREE from 'three';
	import { train, rails } from '../v4/train';
	let host: HTMLDivElement;
	onMount(() => {
		const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(devicePixelRatio); r.setSize(1920, 1080); r.outputColorSpace = THREE.LinearSRGBColorSpace; host.append(r.domElement); const cam = new THREE.PerspectiveCamera(24, 1920 / 1080, 0.05, 400), S = new THREE.Scene();
		const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=vec4(position.xy,1.,1.); }', fragmentShader: 'varying vec2 q; void main(){ vec2 d=(q-vec2(.5,.58))/1.2; float t=length(d); vec3 a=vec3(20.,29.,56.),b=vec3(10.,16.,32.),c=vec3(4.,6.,12.); vec3 k=t<.48?mix(a,b,t/.48):mix(b,c,min(1.,(t-.48)/.52)); gl_FragColor=vec4(k/255.,1.); }' })); sky.renderOrder = -100; sky.frustumCulled = false; S.add(sky);
		const T = train({ cars: 3 }), Q = rails(-24, 12); S.add(T.g, Q.g); const t0 = performance.now();
		(window as any).shot = (o: any) => { cam.fov = o.fov ?? 24; cam.near = o.near ?? 0.05; cam.far = o.far ?? 400; cam.updateProjectionMatrix(); const A = ((o.az ?? 0) * Math.PI) / 180, E = ((o.el ?? 5) * Math.PI) / 180, D = o.dist ?? 14, c = o.at ?? [-5, 0.5, 0]; cam.position.set(c[0] + D * Math.cos(E) * Math.sin(A), c[1] + D * Math.sin(E), c[2] + D * Math.cos(E) * Math.cos(A)); cam.lookAt(c[0], c[1], c[2]); cam.updateMatrixWorld(); T.at(o.t ?? 3, o.d ?? 20.3, { k: o.k ?? 1, steam: o.steam, lamp: o.lamp }); Q.at(o.k ?? 1, o.t ?? 3, (o.k ?? 1) < 1); const a = performance.now(); r.render(S, cam); const gl = r.getContext(), px = new Uint8Array(4); gl.readPixels(5, 5, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return [Math.round(performance.now() - a), T.length, r.info.render.triangles, r.info.render.calls]; };
		(window as any).ready = true; void t0;
	});
</script>
<div bind:this={host} style="position:fixed;inset:0;z-index:9999;background:#000"></div>
