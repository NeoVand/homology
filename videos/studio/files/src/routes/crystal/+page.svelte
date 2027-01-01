<script lang="ts" module>
	import * as THREE from 'three';
	class Loop extends THREE.CatmullRomCurve3 {}
</script>
<script lang="ts">
	// a thin crystal in a strong magnetic field: inside, the electrons circle in place; only along the edge does a current run
	import { onMount } from 'svelte';
	let host: HTMLDivElement;
	onMount(() => {
		const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(devicePixelRatio); r.setSize(innerWidth, innerHeight); r.outputColorSpace = THREE.LinearSRGBColorSpace; host.append(r.domElement);
		const cam = new THREE.PerspectiveCamera(26, innerWidth / innerHeight, 0.1, 300), scene = new THREE.Scene();
		const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, vertexShader: `varying vec2 q; void main(){ q=uv; gl_Position=vec4(position.xy,1.,1.); }`, fragmentShader: `varying vec2 q; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } void main(){ vec2 d=(q-vec2(.5,.58))/1.2; float t=length(d); vec3 a=vec3(20.,29.,56.),b=vec3(10.,16.,32.),c=vec3(4.,6.,12.); vec3 k=t<.48?mix(a,b,t/.48):mix(b,c,min(1.,(t-.48)/.52)); gl_FragColor=vec4((k+(h(gl_FragCoord.xy)+h(gl_FragCoord.yx+7.)-1.)*1.)/255.,1.); }` })); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
		// a long hexagonal flake of honeycomb: cells (a, b), corners shared between them
		const cells: [number, number][] = [], NX = 11, NY = 7, S3 = Math.sqrt(3), key = (x: number, z: number) => `${Math.round(x * 50)},${Math.round(z * 50)}`; for (let j = -NY; j <= NY; j++) { const m = 2 * NX - Math.abs(j); for (let i = 0; i < m; i++) cells.push([(i - (m - 1) / 2) * S3, j * 1.5]); }
		const V = new Map<string, THREE.Vector3>(), E = new Map<string, [string, string, number]>(); for (const [x, z] of cells) { const K = [...Array(6)].map((_, k) => { const a = Math.PI / 6 + (k * Math.PI) / 3, X = x + Math.cos(a), Z = z + Math.sin(a), q = key(X, Z); if (!V.has(q)) V.set(q, new THREE.Vector3(X, 0, Z)); return q; }); K.forEach((a, k) => { const b = K[(k + 1) % 6], q = [a, b].sort().join('|'); const e = E.get(q); if (e) e[2]++; else E.set(q, [a, b, 1]); }); }
		const mat = (c: number, o: any = {}) => new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(c) }, L: { value: new THREE.Vector3(-0.4, 0.8, 0.45).normalize() } }, ...o, vertexShader: `varying vec3 N; varying float z; void main(){ N=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal); vec4 v=viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); z=-v.z; gl_Position=projectionMatrix*v; }`, fragmentShader: `uniform vec3 c,L; varying vec3 N; varying float z; void main(){ float d=max(dot(normalize(N),L),0.); vec3 k=c*(.30+.85*d)+pow(d,24.)*.5; k=mix(k,vec3(.045,.066,.13),smoothstep(24.,52.,z)*.75); gl_FragColor=vec4(k,1.); }` });
		const G = new THREE.Group(); scene.add(G); const M = new THREE.Matrix4(), P = [...V.values()];
		const atoms = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 28, 20), mat(0x74a9ff), P.length); P.forEach((p, i) => atoms.setMatrixAt(i, M.makeTranslation(p.x, 0, p.z))); atoms.frustumCulled = false; G.add(atoms);
		const L = [...E.values()], bonds = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 12), mat(0x5b66b8), L.length), Y = new THREE.Vector3(0, 1, 0); L.forEach(([a, b], i) => { const A = V.get(a)!, B = V.get(b)!, d = B.clone().sub(A); M.compose(A.clone().add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(Y, d.clone().normalize()), new THREE.Vector3(1, d.length(), 1)); bonds.setMatrixAt(i, M); }); bonds.frustumCulled = false; G.add(bonds);
		// the rim: edges that belong to one cell only, walked once round
		const nb = new Map<string, string[]>(); for (const [a, b, n] of L) if (n === 1) { (nb.get(a) ?? nb.set(a, []).get(a)!).push(b); (nb.get(b) ?? nb.set(b, []).get(b)!).push(a); } const rim: string[] = []; let at = [...nb.keys()][0], prev = ''; do { rim.push(at); const nx: string = nb.get(at)!.find((q) => q !== prev)!; prev = at; at = nx; } while (at !== rim[0]);
		const mid = rim.map((q, i) => V.get(q)!.clone().add(V.get(rim[(i + 1) % rim.length])!).multiplyScalar(0.5)).map((p) => p.multiplyScalar(1.028).setY(0.34)); const path = new Loop(mid, true, 'centripetal'); path.arcLengthDivisions = 2400; const len = path.getLength();
		// glowing dots with fading tails
		const EN = 40, ET = 60, IN = cells.filter(([x, z]) => Math.abs(x) + Math.abs(z / 1.5) * 0.86 < (NX - 1.4) * S3 && Math.abs(z) < (NY - 0.6) * 1.5), IT = 20, n = EN * ET + IN.length * IT, pos = new Float32Array(n * 3), al = new Float32Array(n * 2);
		const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('al', new THREE.BufferAttribute(al, 2));
		const pts = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { k: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec2 al; varying vec2 a; uniform float k; void main(){ a=al; vec4 v=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; gl_PointSize=k*(al.y>.5?mix(.10,.50,al.x*al.x):mix(.12,.24,al.x))/(-v.z); }`, fragmentShader: `varying vec2 a; void main(){ float r=length(gl_PointCoord*2.-1.); float b=exp(-r*r*5.)+.9*(1.-smoothstep(.16,.26,r))*step(.93,a.x); vec3 c=a.y>.5?mix(vec3(.95,.62,.22),vec3(1.,.90,.66),a.x):vec3(.62,.54,1.); gl_FragColor=vec4(c*b*(a.y>.5?.05+.13*a.x+step(.985,a.x)*.8:.38*a.x)*step(r,1.),1.); }` })); pts.frustumCulled = false; pts.renderOrder = 5; G.add(pts);
		const v = new THREE.Vector3();
		(window as any).at = (o: any) => {
			const t = o.t; let i = 0; for (let e = 0; e < EN; e++) for (let k = 0; k < ET; k++, i++) { const s = ((((e / EN + (3.4 * t) / len - ((ET - 1 - k) * 0.052) / len) % 1) + 1) % 1); path.getPointAt(s, v); pos[3 * i] = v.x; pos[3 * i + 1] = v.y; pos[3 * i + 2] = v.z; al[2 * i] = (k + 1) / ET; al[2 * i + 1] = 1; }
			IN.forEach(([x, z], c) => { const ph = c * 2.399; for (let k = 0; k < IT; k++, i++) { const a = ph + 2.5 * t - (IT - 1 - k) * 0.105; pos[3 * i] = x + 0.40 * Math.cos(a); pos[3 * i + 1] = 0.12; pos[3 * i + 2] = z + 0.40 * Math.sin(a); al[2 * i] = (k + 1) / IT; al[2 * i + 1] = 0; } });
			g.attributes.position.needsUpdate = true; g.attributes.al.needsUpdate = true; (pts.material as any).uniforms.k.value = (innerHeight * r.getPixelRatio()) / Math.tan((13 * Math.PI) / 180) / 1; const a = (o.az * Math.PI) / 180, e = (o.el * Math.PI) / 180; cam.position.set(o.dist * Math.cos(e) * Math.sin(a), o.dist * Math.sin(e), o.dist * Math.cos(e) * Math.cos(a)); cam.lookAt(0, o.y ?? 0, 0); r.render(scene, cam);
		};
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
