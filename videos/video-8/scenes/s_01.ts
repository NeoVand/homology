// a child at the window asks why, and every answer lies further away; then the same question about a sphere and a torus
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, line, straight, bead, ring, ball, setGlassFade, cornerMark } from './kit';
import { pic } from './pic';
import { stand } from '../v7/hs';
const w = words('why');
const T = { a: 0, street: w('why is the street'), dirty: w('and why is the car dirty'), y: w('because yesterday'), rain: w('and why does it rain'), sun: w('because the sun lifts'), sea: w('the water out of the sea'), does: w('and why does the sun'), child: w("if it's a child"), eve: w('this can go on'), un: w('until somebody'), bec: w('says because') + 0.25, math: w("in mathematics it's") };
/** the window of the room in the picture child.webp: left, top, right, bottom, in px of the painting (1536 × 1024) */
const WIN = [446, 69, 1111, 622];
export const shots: Record<string, Shot> = {
	child: {
		a: 0, b: T.math - 0.3,
		async make(s) {
			const VW = [await pic(s, 'view_car', 2), await pic(s, 'view_rain', 3), await pic(s, 'view_sea', 4), await pic(s, 'view_sun', 5)], R = await pic(s, 'child', 20, { rim: 0.92 }), K = cornerMark(s, 0.8), IN = [-9, T.y - 0.15, T.sun + 0.5, T.does - 0.1];
			s.on((t) => {
				/* the camera comes a little nearer to the window, and at the end it is with the child again */
				const z = key(t, [[-1, 1.02], [T.dirty, 1.10], [T.sun, 1.30], [T.does + 1.4, 1.36], [T.eve + 0.8, 1.12], [s.b + 1, 1.06]]), px = key(t, [[-1, 0], [T.sun, -26], [T.does + 1.4, -40], [T.eve + 0.8, 60], [s.b + 1, 70]]), py = key(t, [[-1, 30], [T.sun, 92], [T.does + 1.4, 110], [T.eve + 0.8, 0], [s.b + 1, -10]]), W0 = 2010 * z, sc = W0 / 1536, cx = 960 + px + (768 - 779) * sc * 0.9, cy = 540 + py + 40 * z, up = seg(t, 0.05, 1.3), end = 1 - seg(t, s.b - 0.55, s.b - 0.05);
				/* the lamp goes out with the word because */ const off = seg(t, T.bec, T.bec + 0.35), lt = lerp(1, 0.16, off);
				const q = (x: number, y: number): [number, number] => [cx + (x - 768) * sc, cy + (y - 512) * sc], [x0, y0] = q(WIN[0] - 2, 0), [x1, y1] = q(WIN[2] + 2, WIN[3] + 2), mx = (x0 + x1) / 2, my = (q(0, WIN[1])[1] + y1) / 2, vw = (x1 - x0) * 1.36;
				VW.forEach((p, i) => { const kk = i ? seg(t, IN[i], IN[i] + 1.0) : 1, zz = 1 + 0.05 * clamp((t - (i ? IN[i] : 0)) / 9); p.at({ x: mx - 0.04 * vw + 8 * Math.sin(0.12 * t), y: my + 4, w: vw * zz, k: kk * up * end, l: lerp(0.95, 0.62, off), clip: [x0, y0, x1, y1] }); });
				R.at({ x: cx, y: cy, w: W0, k: up * end, l: lt });
			});
			void [K, win, T.street, T.rain, T.sea, T.child, T.un];
		}
	},
	/* however one bends the sphere, it does not turn into a torus: the reason leans on another sentence, and that one on another */
	lean: {
		a: T.math - 0.4, b: w('there are only three') - 0.35,
		async make(s) {
			const D = stand(s), S = ball(1.0) as any, TT = ring(0.86, 0.36) as any, SG = new THREE.Group(), TG = new THREE.Group(); SG.add(S); TG.add(TT); D.g.add(SG, TG); const bend = w('however you bend') - 0.1, never = w('it never turns') - 0.1, why = w('torus why') + 0.35, rs = w('you get a reason') - 0.1, le = w('but the reason leans') - 0.1, an = w('and that one needs') - 0.1, ever = w('so does it ever') - 0.2;
			const ne = s.tex('\\neq', { x: 955, y: 330, s: 150, c: '#f28db6', in: [never + 0.3, 0.6] });
			/* each sentence is a small plate of light, and hangs on the next one below it */ const PL = 9, A = [0, why, le + 0.4, an + 0.2, an + 1.2, an + 1.9, an + 2.5, an + 3.0, an + 3.4], plate = Array.from({ length: PL - 1 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { k: { value: 0 }, h: { value: i % 3 } }, vertexShader: 'varying vec2 q; void main(){ q=(uv-.5)*vec2(5.2,1.0); gl_Position=projectionMatrix*modelViewMatrix*vec4(position*vec3(5.2,1.0,1.),1.); }', fragmentShader: `uniform float k,h; varying vec2 q; void main(){ vec2 d=abs(q)-vec2(2.18,.20); float r=length(max(d,0.))-.12; float e=1.-smoothstep(-.012,.012,r), rim=exp(-pow(r/.018,2.)), gl=exp(-max(r,0.)*9.)*.30; vec3 g=vec3(.95,.77,.42); /* lines of writing, too small to be read */ float w=0.; for(int j=0;j<2;j++){ float y=.09-.18*float(j); float len=j==0?1.85:mix(1.3,.7,h*.5); float n=step(.22,fract(sin(floor((q.x+7.)*(5.3+h))*12.9+float(j)*3.)*437.)); w+=(1.-smoothstep(.022,.034,abs(q.y-y)))*step(abs(q.x+ (1.85-len)),len)*(.35+.65*n); } vec3 c=mix(vec3(.05,.08,.19),vec3(.09,.12,.26),.5+q.y)*e+g*rim*.9+g*w*.34*e+g*gl*.6; gl_FragColor=vec4(c,max(e*.92,max(rim,gl))*k); }` })); m.renderOrder = 6; D.g.add(m); return m; }), TH = plate.map(() => line(D.g, () => {}, 'gold', { width: 2.2, halo: 13, waves: 1.1, order: 4, depth: false }, 40)), be = plate.map(() => { const b = bead(V(), 'gold', 0.03, 4); D.g.add(b); return b; });
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), sh = seg(t, why - 0.3, why + 0.9), cy = key(t, [[why - 0.3, 0], [why + 1.0, 70], [le, 90], [le + 1.4, 250], [an + 0.4, 330], [an + 1.6, 560], [ever + 0.4, 1180], [s.b, 1560]]);
				/* the ball is bent and stretched, and stays a ball */ const b = seg(t, bend, bend + 0.7) * (1 - seg(t, never + 0.9, never + 1.8)), q = Math.sin(2.1 * (t - bend)), p = Math.sin(1.4 * (t - bend) + 1);
				SG.position.copy(D.P(lerp(550, 680, sh), 340 - cy)); SG.scale.set((1.42 + 0.42 * b * q) * lerp(1, 0.72, sh), (1.42 - 0.36 * b * q) * lerp(1, 0.72, sh), (1.42 + 0.30 * b * p) * lerp(1, 0.72, sh)); SG.rotation.set(0.25, 0.25 * (t - s.a), 0.5 * b * p); setGlassFade(S, up * end); TG.position.copy(D.P(lerp(1370, 1240, sh), 340 - cy)); TG.scale.setScalar(1.42 * lerp(1, 0.72, sh)); TG.rotation.set(0.72 + 0.05 * Math.sin(0.6 * t), 0.1 * Math.sin(0.5 * t), 0.08 * Math.sin(0.4 * t)); setGlassFade(TT, up * end); ne.q.y = 330 - cy; ne.k = lerp(1, 0.72, sh); ne.o = end;
				plate.forEach((m, i) => { const x = 960 + (i % 2 ? 92 : -92) * (i ? 1 : 0), y = 640 + 230 * i - cy, a = A[i + 1], k = seg(t, a, a + 0.6) * end; m.position.copy(D.P(x, y)); (m.material as THREE.ShaderMaterial).uniforms.k.value = k; m.visible = k > 0.003; const x0 = i ? 960 + ((i - 1) % 2 ? 92 : -92) * (i - 1 ? 1 : 0) : 960, y0 = i ? 640 + 230 * (i - 1) - cy + 60 : 430 - cy, P0 = D.P(x0, y0), P1 = D.P(x, y - 60), g = seg(t, a - 0.35, a + 0.25); TH[i].lay(straight(P0, P1)); TH[i].at(t, g, 1.1 * end * (g > 0 ? 1 : 0)); const u = (((t * 0.55 + 0.31 * i) % 1) + 1) % 1; be[i].position.copy(P0.clone().lerp(P1, u)); be[i].scale.setScalar(Math.max(1e-3, Math.sin(Math.PI * u) * seg(t, a + 0.2, a + 0.7) * end)); (be[i] as any).visible = t > a + 0.2; });
			});
			void rs;
		}
	}
};
