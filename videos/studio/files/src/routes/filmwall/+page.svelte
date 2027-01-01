<script lang="ts">
	import { onMount } from 'svelte';
	import * as THREE from 'three';
	const NX = 21, NY = 16, TW = 16, TH = 9, W = NX * TW, H = NY * TH;
	let host: HTMLDivElement;
	onMount(async () => {
		const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
		r.setPixelRatio(devicePixelRatio); r.setSize(innerWidth, innerHeight); host.append(r.domElement);
		const cam = new THREE.PerspectiveCamera(28, innerWidth / innerHeight, 1, 4000);
		const scene = new THREE.Scene(); const L = new THREE.TextureLoader(); const group = new THREE.Group(); scene.add(group);
		const load = (u: string) => new Promise<THREE.Texture>((ok, no) => L.load(u, (t) => { t.colorSpace = THREE.NoColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; ok(t); }, undefined, no));
		const Q = new URLSearchParams(location.search), SA = Q.get('a') ?? 'night', SB = Q.get('b') ?? 'day'; const base = '/@fs/tmp/claude-0/s/522685247607/scratchpad/film2/atlas/'; const parts: any[] = [];
		const SX = 7 * 6, SY = NY * 6;
		for (let c = 0; c < 3; c++) {
			const g = new THREE.PlaneGeometry(1, 1, SX, SY);
			const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, uniforms: { n: { value: await load(`${base}${SA}${c}.jpg`) }, d: { value: await load(`${base}${SB}${c}.jpg`) }, c0: { value: c * 7 }, lit: { value: [...Array(6)].map(() => new THREE.Vector2(-9, -9)) }, litO: { value: new THREE.Vector2(10, 8.5) }, low: { value: 1 }, litT: { value: 99 }, fog: { value: new THREE.Vector2(1e6, 1e7) }, flipT: { value: -99 }, rnd: { value: 0 }, flipO: { value: new THREE.Vector2(10, 8) }, from: { value: 0 }, curl: { value: 0 }, pulse: { value: 0 }, dim: { value: 1 }, eye: { value: new THREE.Vector3() }, show: { value: 99 }, showO: { value: new THREE.Vector2(10, 8) } },
				vertexShader: `varying vec2 q; varying vec3 N,P; void main(){ q=uv; N=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
				fragmentShader: `uniform sampler2D n,d; uniform float rnd; uniform float c0,flipT,from,curl,pulse,dim,show; uniform vec2 flipO,showO,fog,litO; uniform vec2 lit[6]; uniform float low,litT; uniform vec3 eye; varying vec2 q; varying vec3 N,P;
				void main(){ vec2 g=vec2(q.x*7.,(1.-q.y)*16.); vec2 id=floor(g), f=fract(g)-.5; vec2 cell=id+vec2(c0,0.);
				 float D=length((cell-flipO)*vec2(1.6,1.)); float hh=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453); float k=clamp((flipT-D*.055)/.5,0.,1.); if(rnd>0.) k=hh<.46?clamp((flipT-hh/.46*rnd)/.7,0.,1.):0.; k=k*k*(3.-2.*k); float a=k*3.14159265; float sq=abs(cos(a)); float side=k<.5?from:1.-from;
				 vec2 e=vec2(f.x/max(sq,.02),f.y); vec2 lim=vec2(.5-.018,.5-.032); vec2 o=abs(e)-lim; vec2 px=fwidth(g); float in_=1.-smoothstep(-1.,1.,max(o.x*sq/px.x,o.y/px.y));
				 vec2 uv=(id+.5+clamp(e,-.485,.485))/vec2(7.,16.); uv.y=1.-uv.y; vec2 dx=dFdx(q),dy=dFdy(q);
				 vec3 cn=textureGrad(n,uv,dx,dy).rgb, cd=textureGrad(d,uv,dx,dy).rgb; vec3 col=mix(cn*(1.+.45*curl),cd*(1.-.14*curl),side);
				 vec3 V=normalize(eye-P), M=normalize(N); float fr=dot(V,M); bool back=!gl_FrontFacing; if(back) fr=-fr; float sh=mix(1.,.62+.62*pow(max(fr,0.),.7),curl); col*=sh; if(back) col=col*.34+vec3(.02,.025,.05); else col+=curl*vec3(.95,.74,.42)*pow(1.-max(fr,0.),4.)*.55;
				 col*=1.+.0*k; vec3 gap=mix(vec3(.05,.07,.13),vec3(.86,.68,.38),.25+.75*pulse); vec3 c=mix(gap*(back?.4:1.)*sh,col,in_);
				 float D2=length((cell-showO)*vec2(1.6,1.)); float al=clamp((show-D2)/1.5,0.,1.); al*=1.-smoothstep(fog.x,fog.y,length(eye-P)); float on=0.; for(int i=0;i<6;i++) if(distance(lit[i],cell)<.5) on=1.; float br=max(on,mix(low,1.,smoothstep(0.,1.,(litT-length((cell-litO)*vec2(1.6,1.)))/5.))); gl_FragColor=vec4(c*dim*mix(.55,1.,br),al*br); }` });
			const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; group.add(mesh); parts.push({ g, m, c });
		}
		const smooth = (x: number) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
		// the night behind, and golden threads from figure to figure
		const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, vertexShader: `varying vec2 q; void main(){ q=uv; gl_Position=vec4(position.xy,1.,1.); }`, fragmentShader: `varying vec2 q; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } void main(){ vec2 d=(q-vec2(.5,.58))/1.2; float t=length(d); vec3 a=vec3(20.,29.,56.),b=vec3(10.,16.,32.),c=vec3(4.,6.,12.); vec3 k=t<.48?mix(a,b,t/.48):mix(b,c,min(1.,(t-.48)/.52)); gl_FragColor=vec4((k+(h(gl_FragCoord.xy)+h(gl_FragCoord.yx+7.)-1.)*1.)/255.,1.); }` })); sky.renderOrder = -10; sky.frustumCulled = false; sky.visible = Q.has('sky'); scene.add(sky);
		const spot = ([c, j]: number[]) => new THREE.Vector3((c + 0.5) * TW - W / 2, H / 2 - (j + 0.5) * TH, 0.3), arcs: any[] = [];
		(window as any).links = (L: number[][][]) => { for (const [a, b] of L) { const A = spot(a), B = spot(b), M = A.clone().add(B).multiplyScalar(0.5); M.z = A.distanceTo(B) * 0.42 + 6; const cv = new THREE.QuadraticBezierCurve3(A, M, B), G2 = new THREE.Group(); [[0.16, 0.95], [0.42, 0.24], [0.95, 0.1]].forEach(([rad, al], i) => { const m = new THREE.Mesh(new THREE.TubeGeometry(cv, 160, rad, 10, false), new THREE.MeshBasicMaterial({ color: i ? 0xe9b257 : 0xffe2a0, transparent: true, opacity: al, blending: i ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false })); m.userData.a = al; m.renderOrder = 5; m.frustumCulled = false; G2.add(m); }); const dots = [A, B].map((v) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffe9b8, transparent: true, depthWrite: false })); m.position.copy(v); m.renderOrder = 6; G2.add(m); return m; }); group.add(G2); arcs.push({ G2, dots }); } };
		const drawArcs = (S: number[][]) => arcs.forEach(({ G2, dots }, i) => { const [x, a] = S[i] ?? [0, 0]; G2.visible = a > 0.002 && x > 0; G2.children.forEach((m: any) => { if (m.userData.a) { m.geometry.setDrawRange(0, Math.floor(160 * x) * 60); m.material.opacity = m.userData.a * a; } }); dots.forEach((m: any, k: number) => { const z = k ? Math.max(0, Math.min(1, (x - 0.94) / 0.06)) : Math.min(1, x * 12); m.material.opacity = a * z; m.scale.setScalar(0.6 + 0.4 * z); }); });
		// roll: the sheet into a tube (0…1); bend: the tube into a ring (0…1)
		(window as any).wall = (o: any) => {
			const k = (2 * Math.PI * o.roll) / H, q = (2 * Math.PI * o.bend) / W, rad = H / (2 * Math.PI);
			for (const { g, m, c } of parts) {
				const P = g.attributes.position.array as Float32Array, Nn = g.attributes.normal.array as Float32Array; let n = 0;
				for (let j = 0; j <= SY; j++) for (let i = 0; i <= SX; i++, n += 3) {
					const s = ((c + i / SX) / 3 - 0.5) * W, t = (0.5 - j / SY) * H; let y = t, z = 0, ny = 0, nz = 1;
					if (k > 1e-6) { y = Math.sin(k * t) / k; z = (Math.cos(k * t) - 1) / k + rad * smooth(o.roll); ny = Math.sin(k * t); nz = Math.cos(k * t); }
					let x = s, X = x, Z = z, nx = 0, nz2 = nz;
					if (q > 1e-6) { const R = 1 / q, f = s * q; X = (R + z) * Math.sin(f); Z = (R + z) * Math.cos(f) - R + (W / (2 * Math.PI)) * smooth(o.bend); nx = nz * Math.sin(f); nz2 = nz * Math.cos(f); }
					P[n] = X; P[n + 1] = y; P[n + 2] = Z; Nn[n] = nx; Nn[n + 1] = ny; Nn[n + 2] = nz2;
				}
				g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
				Object.assign(m.uniforms.flipT, { value: o.flipT ?? -99 }); m.uniforms.from.value = o.from ?? 0; m.uniforms.rnd.value = o.rnd ?? 0; if (o.flipO) m.uniforms.flipO.value.set(...(o.flipO as [number, number])); m.uniforms.curl.value = o.curl ?? smooth(o.roll); m.uniforms.pulse.value = o.pulse ?? 0; m.uniforms.dim.value = o.dim ?? 1; m.uniforms.show.value = o.show ?? 99;
			}
			group.rotation.set(0, 0, 0); if (o.bend > 0) { group.position.z = 0; }
			group.rotation.y = o.spin ?? 0;
			// the ring's own centre sits behind the sheet by W/2π·bend
			const cz = o.bend > 0 ? -(W / (2 * Math.PI)) * (1 - 0) : 0;
			const e = ((o.el ?? 0) * Math.PI) / 180, a = ((o.az ?? 0) * Math.PI) / 180, D = o.dist; const tx = o.tx ?? 0, ty = o.ty ?? 0, tz = o.tz ?? 0;
			cam.position.set(tx + D * Math.cos(e) * Math.sin(a), ty + D * Math.sin(e), tz + D * Math.cos(e) * Math.cos(a)); cam.up.set(0, 1, 0); cam.lookAt(tx, ty, tz); if (o.sx || o.sy) cam.setViewOffset(innerWidth, innerHeight, -(o.sx ?? 0) * innerWidth, -(o.sy ?? 0) * innerHeight, innerWidth, innerHeight); else cam.clearViewOffset(); cam.updateProjectionMatrix();
			for (const p of parts) { p.m.uniforms.eye.value.copy(cam.position); if (o.fog) p.m.uniforms.fog.value.set(...(o.fog as [number, number])); const u = p.m.uniforms; u.low.value = o.low ?? 1; u.litT.value = o.litT ?? 99; if (o.litO) u.litO.value.set(...(o.litO as [number, number])); (o.lit ?? []).forEach((q: number[], i: number) => u.lit.value[i].set(q[0], q[1])); } if (o.arcs) drawArcs(o.arcs);
			r.render(scene, cam);
		};
		(window as any).ready = true;
	});
</script>
<div class="wall" bind:this={host}></div>
<style>
	:global(body *) { visibility: hidden; }
	.wall, .wall :global(*) { visibility: visible !important; }
	.wall { position: fixed; inset: 0; z-index: 9999; }
</style>
