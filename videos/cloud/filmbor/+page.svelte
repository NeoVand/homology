<script lang="ts">
	import { onMount } from 'svelte';
	import * as THREE from 'three';
	let host: HTMLDivElement;
	onMount(() => {
		const Q = new URLSearchParams(location.search), R = +(Q.get('r') ?? 0.86);
		const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(devicePixelRatio); r.setSize(innerWidth, innerHeight); r.outputColorSpace = THREE.LinearSRGBColorSpace; host.append(r.domElement);
		const cam = new THREE.PerspectiveCamera(20, innerWidth / innerHeight, 1, 200), scene = new THREE.Scene();
		// three closed ropes, each in a plane of its own, linked although no two of them are: the three directions of space
		const a0 = +(Q.get('a') ?? 3.1), b0 = +(Q.get('b') ?? 1.72);
		class El extends THREE.Curve<THREE.Vector3> { k: number; constructor(k: number) { super(); this.k = k; } getPoint(u: number, o = new THREE.Vector3()) { const w = u * 2 * Math.PI, x = a0 * Math.cos(w), y = b0 * Math.sin(w); return this.k === 0 ? o.set(x, y, 0) : this.k === 1 ? o.set(0, x, y) : o.set(y, 0, x); } getPointAt(u: number, o?: THREE.Vector3) { return this.getPoint(u, o); } getTangentAt(u: number, o?: THREE.Vector3) { return this.getTangent(u, o); } }
		const C = [0, 1, 2].map((k) => new El(k)), K = 260, S = C.map((c) => Array.from({ length: K }, (_, i) => c.getPoint(i / K))), v = new THREE.Vector3(), nn = new THREE.Vector3(), t = new THREE.Vector3(), d = new THREE.Vector3();
		const geo = (c: El) => { const g = new THREE.TubeGeometry(c, 1100, R, 110, true), P = g.attributes.position, nV = P.count, T = new Float32Array(nV * 3), A = new Float32Array(nV); for (let i = 0; i < nV; i++) { const u = Math.floor(i / 111) / 1100; c.getTangent(u, t); T.set([t.x, t.y, t.z], i * 3); v.fromBufferAttribute(P, i); nn.fromBufferAttribute(g.attributes.normal, i); let o = 0; for (let j = 0; j < 3; j++) { if (j === c.k) continue; for (let k = 0; k < K; k++) { d.copy(S[j][k]).sub(v); const L = d.length(), gap = Math.max(L - R, 0.02), f = Math.max(0, d.dot(nn) / L + 0.35); o += f / (gap * gap * 1.6 + 0.12); } } A[i] = Math.exp(-o * +(Q.get('ao') ?? 0.012)); } g.setAttribute('tan', new THREE.BufferAttribute(T, 3)); g.setAttribute('ao', new THREE.BufferAttribute(A, 1)); return g; };
		const m = new THREE.ShaderMaterial({ uniforms: { eye: { value: new THREE.Vector3() }, L: { value: new THREE.Vector3(-0.55, 0.75, 0.62).normalize() }, L2: { value: new THREE.Vector3(0.8, -0.35, 0.5).normalize() }, tm: { value: 0 }, tw: { value: +(Q.get('tw') ?? 4) }, pal: { value: 0 }, gain: { value: +(Q.get('gain') ?? 1.55) } },
			vertexShader: `attribute vec3 tan; attribute float ao; varying vec2 q; varying vec3 N,T,W; varying float a; void main(){ q=uv; a=ao; N=normalize(mat3(modelMatrix)*normal); T=normalize(mat3(modelMatrix)*tan); vec4 w=modelMatrix*vec4(position,1.); W=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
			fragmentShader: `uniform vec3 eye,L,L2; uniform float tm,tw,pal,gain; varying vec2 q; varying vec3 N,T,W; varying float a; const float PI2=6.2831853;
			float h1(float x){ return fract(sin(x*127.1+3.7)*43758.5453); }
			float wave(float u,float s){ return .5+.5*sin(PI2*(u*(1.+floor(h1(s)*3.))+h1(s+9.)+tm*.2*(h1(s+4.)-.5))); }
			// n threads round the tube; each has its own weight, and swells and fades along the knot
			float threads(float y,float u,float n,float wd,float seed,float gate){ float x=y*n, w=fwidth(x), o=0.; float id0=floor(x); for(int j=-1;j<=1;j++){ float id=mod(id0+float(j),n), s=id+seed; float cx=id0+float(j)+.5+.34*(h1(s)-.5); float am=smoothstep(gate,1.,h1(s+2.3))*(.35+.65*wave(u,s)); float ww=wd*(.6+.8*h1(s+5.)); float e=max(ww,w*.55); float dd=(x-cx)/e; o+=am*exp(-dd*dd)*min(1.,ww/(w*.55)*1.); } return o; }
			void main(){ float u=q.x, y=q.y+tw*u+.012*sin(PI2*(2.*u+q.y))+.008*sin(PI2*(5.*u+.3));
			 vec3 n=normalize(N), t=normalize(T+n*.0), V=normalize(eye-W); float nv=max(dot(n,V),0.); 
			 float d1=max(dot(n,L),0.), d2=max(dot(n,L2),0.); vec3 H=normalize(L+V), H2=normalize(L2+V); float s1=pow(max(1.-pow(dot(t,H),2.),0.),18.)*pow(max(dot(n,H),0.),3.), s2=pow(max(1.-pow(dot(t,H2),2.),0.),22.)*pow(max(dot(n,H2),0.),6.); float rim=pow(1.-nv,2.6);
			 float sheen=pow(max(1.-pow(dot(t,H),2.),0.),7.)*pow(max(dot(n,H),0.),2.2), sheen2=pow(max(1.-pow(dot(t,H2),2.),0.),10.)*pow(max(dot(n,H2),0.),3.);
			 float light=.10+.40*d1+.13*d2+.80*sheen+.36*sheen2+.25*s1; light*=mix(.07,1.,a);
			 float f0=threads(y,u,168.,.17,11.,.0), f1=threads(y,u,96.,.15,57.,.12), f2=threads(y,u,34.,.055,91.,.38);
			 // night blue, or a slow turn of colour round the star: blue, violet, rose, gold
			 float an=.5+.5*sin(atan(W.y,W.x)), an2=.5+.5*sin(atan(W.y,W.x)*1.+2.4+pal);
			 vec3 deep=vec3(.012,.055,.18), blue=vec3(.06,.27,.66), cyan=vec3(.30,.74,.92), aqua=vec3(.42,.88,.90), ice=vec3(.90,.99,1.);
			 if(pal>.5&&pal<1.5){ deep=mix(vec3(.05,.03,.20),vec3(.16,.03,.14),an); blue=mix(vec3(.16,.20,.72),vec3(.55,.14,.48),an); cyan=mix(vec3(.42,.52,.98),vec3(.96,.50,.62),an); aqua=mix(vec3(.60,.62,1.),vec3(1.,.72,.50),an); ice=vec3(1.,.95,.88); }
			 if(pal>1.5&&pal<2.5){ deep=vec3(.26,.12,.03); blue=vec3(.92,.52,.12); cyan=vec3(1.25,.86,.34); aqua=vec3(1.25,.98,.52); ice=vec3(1.1,1.02,.86); }
			 if(pal>3.5&&pal<4.5){ deep=vec3(.01,.09,.13); blue=vec3(.03,.42,.46); cyan=vec3(.20,.84,.78); aqua=vec3(.46,.95,.84); ice=vec3(.93,1.,.97); }
			 if(pal>4.5){ deep=vec3(.07,.04,.22); blue=vec3(.30,.20,.78); cyan=vec3(.62,.52,1.); aqua=vec3(.78,.66,1.); ice=vec3(.97,.95,1.); }
			 if(pal>2.5&&pal<3.5){ deep=mix(vec3(.02,.06,.20),vec3(.09,.03,.22),an); blue=mix(vec3(.05,.34,.66),vec3(.34,.18,.74),an); cyan=mix(vec3(.24,.84,.86),vec3(.70,.50,.98),an); aqua=mix(vec3(.40,.95,.86),vec3(.95,.62,.86),an); ice=vec3(1.,.96,.84); }
			 float hue=.5+.5*sin(PI2*(u*2.+.1)+y*3.); vec3 cy=mix(cyan,aqua,hue*.7);
			 vec3 col=deep*(.28+1.45*light)+cy*vec3(.35,.42,.50)*pow(light,1.4)*.24;
			 col+=mix(blue,cy,clamp(light*2.0-.12,0.,1.))*(f0*.52+f1*1.0)*(.14+1.6*light);
			 col+=mix(cy,ice,clamp(light*1.7,0.,1.))*f2*(.20+3.1*light);
			 col+=mix(blue,cy,.75)*rim*(.45+1.1*f0+.8*f1)*mix(.18,1.,a);
			 col=1.-exp(-col*gain); gl_FragColor=vec4(col,1.); }` });
		const mesh = new THREE.Group(); scene.add(mesh); const M = [2, 4, 5].map((q, i) => { const x = m.clone(); x.uniforms.pal.value = q; mesh.add(new THREE.Mesh(geo(C[i]), x)); return x; });
		const ball = new THREE.Mesh(new THREE.SphereGeometry(+(Q.get('br') ?? 0.36), 96, 64), new THREE.ShaderMaterial({ vertexShader: 'varying vec3 N; void main(){ N=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 N; void main(){ float z=normalize(N).z; vec3 q=normalize(N); float l=max(dot(q,normalize(vec3(-.45,.6,.66))),0.); vec3 c=mix(vec3(.58,.40,.20),vec3(.86,.70,.42),smoothstep(0.,.75,l)); c=mix(c,vec3(1.,.93,.74),smoothstep(.72,1.,l)*.85); c+=vec3(.16,.12,.06)*pow(1.-z,2.); gl_FragColor=vec4(c,1.); }' })); mesh.add(ball);
		(window as any).knot = (o: any) => { mesh.rotation.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0, 'ZXY'); cam.position.set(0, 0, o.dist ?? 27); cam.lookAt(0, 0, 0); cam.setViewOffset(innerWidth, innerHeight, -(o.sx ?? 0) * innerWidth, -(o.sy ?? 0) * innerHeight, innerWidth, innerHeight); M.forEach((x) => { x.uniforms.eye.value.copy(cam.position); x.uniforms.tm.value = o.t ?? 0; }); r.render(scene, cam); };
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
