<script lang="ts">
	import { onMount } from 'svelte';
	import * as THREE from 'three';
	import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
	// a portrait built from glowing cubes, one for each number of its address; at the back of the head they come loose
	let host: HTMLDivElement;
	onMount(async () => {
		const Q = new URLSearchParams(location.search), f = (k: string, d: number) => +(Q.get(k) ?? d), n = f('n', 56);
		const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(devicePixelRatio); r.setSize(innerWidth, innerHeight); r.outputColorSpace = THREE.LinearSRGBColorSpace; host.append(r.domElement);
		const cam = new THREE.PerspectiveCamera(20, innerWidth / innerHeight, 1, 200), scene = new THREE.Scene();
		const im = new Image(); im.src = '/portraits/' + (Q.get('who') ?? 'descartes') + '.webp'; await im.decode(); const W = im.naturalWidth, cv = document.createElement('canvas'); cv.width = cv.height = W; const x = cv.getContext('2d')!; x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, W, W).data;
		const c = W / n, val = new Float32Array(n * n), cov = new Float32Array(n * n); let top = 0;
		for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let s = 0, a = 0, k = 0; for (let y = Math.floor(j * c); y < (j + 1) * c && y < W; y++) for (let z = Math.floor(i * c); z < (i + 1) * c && z < W; z++) { const o = 4 * (y * W + z), al = D[o + 3] / 255; s += ((0.3 * D[o] + 0.59 * D[o + 1] + 0.11 * D[o + 2]) / 255) * al; a += al > 0.35 ? 1 : 0; k++; } val[j * n + i] = s / k; cov[j * n + i] = a / k; top = Math.max(top, s / k); }
		const on = (i: number, j: number) => i >= 0 && j >= 0 && i < n && j < n && val[j * n + i] / top > f('lo', 0.035), soft = (A: (i: number, j: number) => number, R: number) => { const o = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let s = 0, w = 0; for (let y = -R; y <= R; y++) for (let z = -R; z <= R; z++) { const g = Math.exp((-3 * (y * y + z * z)) / (R * R)); s += g * A(i + z, j + y); w += g; } o[j * n + i] = s / w; } return o; };
		const near0 = soft((i, j) => (on(i, j) ? 1 : 0), 4), inside = (i: number, j: number) => i >= 0 && j >= 0 && i < n && j < n && near0[j * n + i] > 0.52, dome = soft((i, j) => (inside(i, j) ? 1 : 0), 9), near = soft((i, j) => (i >= 0 && j >= 0 && i < n && j < n ? val[j * n + i] / top : 0), f('rad', 4)), light = soft((i, j) => (i >= 0 && j >= 0 && i < n && j < n ? val[j * n + i] / top : 0), 3), rnd = (a: number, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453; return s - Math.floor(s); };
		const u = 8 / n, P: { p: THREE.Vector3; q: THREE.Quaternion; s: THREE.Vector3; v: number; l: number }[] = [], cut = f('cut', 0.86), E = new THREE.Euler();
		for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { if (!inside(i, j) || j / n > cut + 0.05) continue; const low = Math.max(0, (j / n - cut + 0.05) / 0.1); const k = j * n + i, v0 = val[k] / top, v = Math.min(1, Math.max(0, Math.pow(Math.max(0, v0 + f('us', 1.1) * (v0 - near[k])), f('gm', 1.0)))), X = (i - n / 2 + 0.5) * u, Y = (n / 2 - 0.5 - j) * u, Z = f('dome', 1.5) * Math.pow(Math.min(1, Math.max(0, dome[k] * 1.9 - 0.75)), 0.8) + 0.6 * light[k] + 0.16 * v;
			/* how far a cube has left: only at the back of the head, more the farther out */ const w = (-X * 0.92 + Y * 0.42 - f('front', 1.25)) / 1.7, e = Math.min(1, Math.max(0, w)) * (Y > -2.3 ? 1 : Math.max(0, (Y + 3.2) / 0.9)), go = Math.max(0, e - 0.55 * rnd(i, j + 40)) / 0.7, down = Math.max(0, low - rnd(i + 3, j)) , a = Math.pow(go, 1.35), loose = go > 0.02 || down > 0; const p = new THREE.Vector3(X, Y, Z).add(new THREE.Vector3(-1.5 - 0.9 * rnd(i, j), 0.75 + 1.1 * (rnd(j, i) - 0.4), 1.6 * (rnd(i + 9, j) - 0.35)).multiplyScalar(a * f('fly', 1))).add(new THREE.Vector3(0.25 * (rnd(i, j + 7) - 0.5), -0.75 * down * (0.4 + rnd(j, i + 5)), 0.5 * (rnd(i, j + 8) - 0.3)).multiplyScalar(down > 0 ? 1 : 0)); const a2 = a + 0.5 * down; E.set(a2 * 5 * (rnd(i, j + 1) - 0.5), a2 * 5 * (rnd(i, j + 2) - 0.5), a2 * 4 * (rnd(i, j + 3) - 0.5)); const z = u * (0.9 - 0.32 * Math.min(1, a2)), d = loose ? z : u * 4; P.push({ p: loose ? p : p.add(new THREE.Vector3(0, 0, -(d - z) / 2)), q: new THREE.Quaternion().setFromEuler(E), s: new THREE.Vector3(z, z, d), v: loose && rnd(i + 31, j + 17) < 0.30 ? Math.max(v, 0.62 + 0.3 * rnd(j, i + 77)) : v, l: loose ? 1 : 0 }); }
		const g = new RoundedBoxGeometry(1, 1, 1, 2, 0.12), N = P.length, V = new Float32Array(N), S = new Float32Array(N * 3), M = new THREE.InstancedMesh(g, undefined as any, N), m4 = new THREE.Matrix4(); P.forEach((q, i) => { M.setMatrixAt(i, m4.compose(q.p, q.q, q.s)); V[i] = q.v; S.set([q.s.x, q.s.y, q.s.z], 3 * i); }); g.setAttribute('v', new THREE.InstancedBufferAttribute(V, 1)); g.setAttribute('sz', new THREE.InstancedBufferAttribute(S, 3));
		const mat = new THREE.ShaderMaterial({ uniforms: { eye: { value: new THREE.Vector3() }, gain: { value: f('gain', 1.5) } },
			vertexShader: `attribute float v; attribute vec3 sz; varying float q; varying vec3 N,W,L,Z; void main(){ q=v; L=position; Z=sz; mat4 m=modelMatrix*instanceMatrix; N=normalize(mat3(m)*(normal/(sz*sz))); vec4 w=m*vec4(position,1.); W=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
			fragmentShader: `uniform vec3 eye; uniform float gain; varying float q; varying vec3 N,W,L,Z;
			vec3 ramp(float x){ vec3 a=vec3(.035,.05,.20),b=vec3(.13,.13,.52),c=vec3(.42,.22,.52),d=vec3(.90,.42,.14),e=vec3(1.10,.68,.25),f=vec3(1.28,.98,.58); vec3 o=mix(a,b,smoothstep(.0,.20,x)); o=mix(o,c,smoothstep(.20,.40,x)); o=mix(o,d,smoothstep(.38,.58,x)); o=mix(o,e,smoothstep(.55,.78,x)); return mix(o,f,smoothstep(.78,1.,x)); }
			void main(){ vec3 n=normalize(N),V=normalize(eye-W),K=normalize(vec3(-.45,.62,.72)),F=normalize(vec3(.95,.10,.42)); float d1=max(dot(n,K),0.),d2=max(dot(n,F),0.),nv=max(dot(n,V),0.); vec3 H=normalize(K+V); float sp=pow(max(dot(n,H),0.),40.);
			 vec3 e=(.5-abs(L))*Z/min(Z.x,Z.y); float m1=min(e.x,min(e.y,e.z)), m3=max(e.x,max(e.y,e.z)), mid=e.x+e.y+e.z-m1-m3; float edge=exp(-pow(max(mid-.02,0.)/.085,2.)*1.3);
			 vec3 c=ramp(q), rim=mix(vec3(.30,.42,1.),vec3(1.,.86,.55),smoothstep(.25,.7,q)); vec3 col=c*(.16+1.05*d1+.34*d2)+rim*edge*(.16+.42*d1+.2*d2)*(.45+.75*q)+vec3(1.,.95,.85)*sp*(.10+.35*q)+rim*pow(1.-nv,3.)*.12;
			 col=1.-exp(-col*gain); gl_FragColor=vec4(col,1.); }` });
		M.material = mat; M.frustumCulled = false; const G = new THREE.Group(); G.add(M); scene.add(G); M.position.set(f('ox', 0), f('oy', 0), -1.2);
		(window as any).knot = (o: any) => { G.rotation.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0, 'XYZ'); cam.position.set(0, 0, o.dist ?? 27); cam.lookAt(0, 0, 0); cam.setViewOffset(innerWidth, innerHeight, -(o.sx ?? 0) * innerWidth, -(o.sy ?? 0) * innerHeight, innerWidth, innerHeight); mat.uniforms.eye.value.copy(cam.position); r.render(scene, cam); };
		(window as any).ready = true;
	});
</script>
<div class="wall" bind:this={host}></div>
<style>
	:global(html), :global(body) { background: none !important; }
	:global(body *) { visibility: hidden; }
	.wall, .wall :global(*) { visibility: visible !important; }
	.wall { position: fixed; inset: 0; z-index: 9999; }
</style>
