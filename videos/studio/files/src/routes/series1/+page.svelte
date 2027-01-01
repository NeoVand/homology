<script lang="ts">
	// video 1, the paper straw: it turns, opens into a sheet, closes again, and leaves its hole behind
	import { onMount } from 'svelte';
	import * as THREE from 'three';
	let host: HTMLDivElement;
	onMount(() => {
		const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(devicePixelRatio); r.setSize(innerWidth, innerHeight); r.outputColorSpace = THREE.LinearSRGBColorSpace; host.append(r.domElement);
		const cam = new THREE.PerspectiveCamera(24, innerWidth / innerHeight, 0.05, 200), scene = new THREE.Scene(), G = new THREE.Group(); scene.add(G);
		// the night of the book, with a breath of grain so that no bands show
		const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, vertexShader: `varying vec2 q; void main(){ q=uv; gl_Position=vec4(position.xy,1.,1.); }`, fragmentShader: `varying vec2 q; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } void main(){ vec2 d=(q-vec2(.5,.58))/1.2; float t=length(d); vec3 a=vec3(20.,29.,56.),b=vec3(10.,16.,32.),c=vec3(4.,6.,12.); vec3 k=t<.48?mix(a,b,t/.48):mix(b,c,min(1.,(t-.48)/.52)); gl_FragColor=vec4((k+(h(gl_FragCoord.xy)+h(gl_FragCoord.yx+7.)-1.)*1.)/255.,1.); }` })); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
		const RAD = 0.62, L = 6.6, W = 2 * Math.PI * RAD, NU = 220, NV = 60;
		// the sheet: s runs round the straw, v along it (local x)
		const g = new THREE.BufferGeometry(), n = (NU + 1) * (NV + 1), P = new Float32Array(n * 3), N = new Float32Array(n * 3), Q = new Float32Array(n * 2), I: number[] = [];
		for (let j = 0, i = 0; j <= NV; j++) for (let k = 0; k <= NU; k++, i++) { Q[2 * i] = k / NU; Q[2 * i + 1] = j / NV; if (j < NV && k < NU) { const a = i, b = i + 1, c = i + NU + 1, d = c + 1; I.push(a, b, c, b, d, c); } }
		g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(Q, 2)); g.setIndex(I);
		const U = { eye: { value: new THREE.Vector3() }, roll: { value: 1 }, fade: { value: 1 }, hole: { value: 0 }, Lk: { value: new THREE.Vector3(-0.5, 0.72, 0.62).normalize() }, Lr: { value: new THREE.Vector3(0.75, 0.15, -0.6).normalize() } };
		const vs = `varying vec2 q; varying vec3 N,Wp; void main(){ q=uv; N=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); Wp=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
		const fs = `uniform vec3 eye,Lk,Lr; uniform float roll,fade,hole; varying vec2 q; varying vec3 N,Wp;
			float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
			void main(){ vec3 V=normalize(eye-Wp); bool out_=OUT==1; vec3 n=normalize(N)*(out_?1.:-1.);
			 vec2 c=vec2(q.x*${W.toFixed(4)},q.y*${L.toFixed(4)}); float x=2.*q.x+5.*q.y, f=fract(x), w=fwidth(x)*.75; float st=smoothstep(.0,w,f)*(1.-smoothstep(.36,.36+w,f)); 
			 float grain=.965+.05*ns(c*vec2(26.,9.))+.03*(ns(c*70.)-.5);
			 vec3 paper=vec3(.975,.945,.875), blue=vec3(.235,.40,.80); vec3 base=mix(paper,blue,out_?st*.94:st*.10)*grain;
			 float d=dot(n,Lk), dif=clamp((d+.35)/1.35,0.,1.); dif=dif*dif*.45+dif*.55; vec3 H=normalize(Lk+V); float sp=pow(max(dot(n,H),0.),28.)*.16; float rim=pow(1.-max(dot(n,V),0.),3.)*(.25+.75*max(dot(n,Lr),0.));
			 vec3 col=base*(vec3(.15,.18,.27)+vec3(1.16,1.10,.99)*dif)+sp+vec3(.35,.5,.95)*rim*.55;
			 if(!out_){ float e=min(q.y,1.-q.y)*${L.toFixed(4)}; float ao=mix(1.,.16+.84*exp(-e/1.05),roll); col=base*(vec3(.15,.17,.24)+vec3(.80,.74,.64)*(.45+.55*dif))*ao; col+=vec3(.95,.35,.58)*hole*(.10+.5*exp(-e/.9)); }
			 float ed=min(q.y,1.-q.y)*${L.toFixed(4)}; float eg=1.-smoothstep(.012,.03,ed); float sg=1.-smoothstep(.010,.024,min(q.x,1.-q.x)*${W.toFixed(4)}); col=mix(col,vec3(1.,.97,.9)*(.42+.6*dif),max(eg*.7,sg*.55*(1.-roll)));
			 gl_FragColor=vec4(col,fade); }`;
		const mk = (side: THREE.Side, o: number) => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: fs, defines: { OUT: side === THREE.FrontSide ? 1 : 0 }, side, transparent: true })); m.renderOrder = o; m.frustumCulled = false; G.add(m); return m; };
		const inner = mk(THREE.BackSide, 1), outer = mk(THREE.FrontSide, 4);
		// the rings at the two ends, drawn on as an arc
		class Circ extends THREE.Curve<THREE.Vector3> { x: number; constructor(x: number) { super(); this.x = x; } getPoint(u: number, o = new THREE.Vector3()) { const a = 2 * Math.PI * u + Math.PI / 2; return o.set(this.x, RAD * 1.045 * Math.sin(a), RAD * 1.045 * Math.cos(a)); } }
		const rings = [-L / 2, L / 2].map((x) => { const R = new THREE.Group(); [[0.034, 1, 0], [0.075, 0.34, 1], [0.14, 0.13, 1], [0.25, 0.05, 1]].forEach(([rad, a, add]) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new Circ(x), 200, rad, 18, false), new THREE.MeshBasicMaterial({ color: add ? 0xf0b95a : 0xffe3a6, transparent: true, opacity: a, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, depthTest: true })); m.renderOrder = 6; m.userData.a = a; m.frustumCulled = false; R.add(m); }); G.add(R); return R; });
		// what is left when the paper is gone
		const HM = { a: { value: 0 }, eye: U.eye }; const hole = new THREE.Mesh(new THREE.CylinderGeometry(RAD * 0.94, RAD * 0.94, L, 160, 60, true).rotateZ(Math.PI / 2), new THREE.ShaderMaterial({ uniforms: HM, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide,
			vertexShader: `varying vec3 N,Wp; varying float e; void main(){ e=min(uv.y,1.-uv.y)*${L.toFixed(3)}; N=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); Wp=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
			fragmentShader: `uniform float a; uniform vec3 eye; varying vec3 N,Wp; varying float e; void main(){ float d=abs(dot(normalize(N),normalize(eye-Wp))); float b=pow(d,1.7)*.62+pow(1.-d,6.)*.35; b*=.35+.65*smoothstep(0.,.9,e); gl_FragColor=vec4(vec3(.96,.42,.66)*b*a,1.); }` })); hole.renderOrder = 3; hole.frustumCulled = false; G.add(hole);
		const discs = [-L / 2, L / 2].map((x) => { const m = new THREE.Mesh(new THREE.CircleGeometry(RAD * 0.95, 120).rotateY(Math.PI / 2), new THREE.ShaderMaterial({ uniforms: HM, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: `varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `uniform float a; varying vec2 q; void main(){ float r=length(q); float b=.18+.30*r*r+.42*smoothstep(.93,.985,r)*(1.-smoothstep(.985,1.,r)); gl_FragColor=vec4(vec3(.98,.46,.68)*b*a,1.); }` })); m.position.x = x; m.renderOrder = 3; G.add(m); return m; });
		// a small light far behind, seen through the straw
		const star = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { a: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `uniform float a; varying vec2 q; void main(){ float r=length(q); float b=exp(-r*r*26.)*.95+exp(-r*4.2)*.42*(1.-smoothstep(.7,1.,r)); gl_FragColor=vec4(vec3(1.,.86,.62)*b*a,1.); }` })); star.renderOrder = 0; scene.add(star);
		const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), qs = new THREE.Quaternion(), E = new THREE.Euler(), X = new THREE.Vector3(1, 0, 0), sm = (x: number) => x * x * (3 - 2 * x);
		const quat = (e: number[], q: THREE.Quaternion) => q.setFromEuler(E.set(e[0], e[1], e[2], 'ZYX'));
		(window as any).at = (o: any) => {
			const roll = o.roll ?? 1, k = Math.max(roll, 1e-4) / RAD, dz = RAD * sm(roll);
			for (let j = 0, i = 0; j <= NV; j++) for (let m = 0; m <= NU; m++, i++) { const s = (0.5 - m / NU) * W, x = (j / NV - 0.5) * L; P[3 * i] = x; P[3 * i + 1] = Math.sin(k * s) / k; P[3 * i + 2] = (Math.cos(k * s) - 1) / k + dz; N[3 * i] = 0; N[3 * i + 1] = Math.sin(k * s); N[3 * i + 2] = Math.cos(k * s); }
			g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
			quat(o.from ?? [0, 0, 0], q0); quat(o.to ?? o.from ?? [0, 0, 0], q1); q0.slerp(q1, o.mix ?? 0); qs.setFromAxisAngle(X, o.spin ?? 0); G.quaternion.copy(q0).multiply(qs); G.position.set(o.x ?? 0, o.y ?? 0, 0);
			U.roll.value = roll; U.fade.value = o.fade ?? 1; U.hole.value = (o.hole ?? 0); HM.a.value = (o.hole ?? 0) * (o.holeA ?? 1); inner.visible = outer.visible = U.fade.value > 0.002; for (const m of [inner, outer]) (m.material as any).depthWrite = U.fade.value > 0.995; hole.visible = HM.a.value > 0.002; discs.forEach((d) => (d.visible = hole.visible));
			rings.forEach((R, i) => { const a = o.ring?.[i] ?? [0, 0]; R.visible = a[1] > 0.002 && a[0] > 0; R.children.forEach((c: any) => { c.geometry.setDrawRange(0, Math.floor(200 * a[0]) * 18 * 6); c.material.opacity = c.userData.a * a[1]; }); });
			cam.position.set(o.cx ?? 0, o.cy ?? 0, o.dist ?? 17); cam.lookAt(o.cx ?? 0, o.cy ?? 0, 0); U.eye.value.copy(cam.position); star.position.set(0, 0, -26); star.scale.setScalar(o.star?.[1] ?? 8); (star.material as any).uniforms.a.value = o.star?.[0] ?? 0; star.visible = (o.star?.[0] ?? 0) > 0.002;
			r.render(scene, cam);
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
