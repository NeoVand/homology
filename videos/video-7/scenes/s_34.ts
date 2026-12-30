// a promise without a reason: every even number is the sum of two primes; the comet; Goldbach and Euler; four billion billion tries; a guess with very good manners
import { THREE, V, Wire, words, seg, lin, lerp, clamp, win, key, who, by, type Shot } from './kit';
import { block } from '../v2/parts';
import { theorem, type Rect } from './sheet';
import { Lights, GOLD, TEAL, VIOL, BLUE, type Col } from './lights';
import { hold } from './s_32';
import GB from './cake_goldbach.json';
import PC from './sheet_places_conjecture.json';
import PG from './sheet_places_goldbach.json';
const w = words('sofar'), U = 540 / (14 * Math.tan((12 * Math.PI) / 180)), at = (x: number, y: number, z = 0) => V((x - 960) / U, (540 - y) / U, z);
const head = (L: any[]): Rect => { const p = L.find((q) => q.n === 'theorem'); return [p.x0, p.y0 + 6, p.x1, p.y1 - 4]; }, TXT: Rect[] = [[112, 248, 521, 386], [112, 418, 645, 472]];
const rn = (a: number, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7 + 5.3) * 43758.5453; return x - Math.floor(x); };
/** quiet stars far behind */
export const stars = (n: number, order: number, z = -12) => { const S = new Lights(n, { order, size: 1.6, halo: 4.5, depth: false, col: [0.75, 0.84, 1] }); for (let i = 0; i < n; i++) S.put(i, (rn(i) - 0.5) * 34, (rn(i, 1) - 0.5) * 19, z - 6 * rn(i, 2), 0, 0.9 + 1.5 * rn(i, 3) ** 3); return { S, at: (t: number, k: number) => { for (let i = 0; i < n; i++) S.k[4 * i + 3] = (0.25 + 0.55 * rn(i, 4)) * (0.75 + 0.25 * Math.sin(t * (0.5 + rn(i, 5)) + 40 * rn(i, 6))); S.draw(k); } }; };
export const shots: Record<string, Shot> = {
	sums: {
		a: w('and sometimes the reason') - 0.8, b: w('for every even number') - 0.5,
		async make(s) {
			const P = await theorem({ order: 40, text: 'goldbach' }), off: [number, number] = [0, 0], place = hold(s, P, off); s.add(P.g); const St = stars(110, 1); s.add(St.S.mesh);
			const mis = w('missing'), take = w('take any even number'), sum = w("and it's the sum of two"), T = [w('four is two plus two'), w('six is three plus three'), w('eight is three plus five'), w('and ten even works')], two = w('in two ways'), pl = [w('two plus two'), w('three plus three'), w('three plus five'), w('and ten even works') + 0.75, two + 0.35];
			/* rods of glass: an even number of cubes, that comes apart into two primes */ const a = 0.235, e = a * 1.04, rows: [number, number, number][] = [[4, 2, 212], [6, 3, 362], [8, 3, 512], [10, 3, 662], [10, 5, 812]], X0 = 905, tx = ['4=\\p{b}{2+2}', '6=\\p{b}{3+3}', '8=\\p{b}{3+5}', '10=\\p{b}{3+7}', '10=\\p{b}{5+5}'];
			const RG = rows.map(() => { const g = new THREE.Group(); s.add(g); return g; }), R = rows.map(([n, p], r) => Array.from({ length: n }, (_, k) => { const c = block(a, a, a, { r: a * 0.13, tint: k < p ? 'gold' : 'teal', mix: 0.62, order: 6 + 0.02 * k, edge: 0.05, lamp: 0.25 }); RG[r].add(c); return { c, k, n, p, r }; }));
			const b1 = 0.37, BG = new THREE.Group(); s.add(BG); const CV = new THREE.Color(), BR = Array.from({ length: 12 }, (_, k) => { const c = block(b1, b1, b1, { r: b1 * 0.13, tint: 'violet', mix: 0.55, order: 6 + 0.02 * k, edge: 0.07, lamp: 0.2 }); BG.add(c); const to = block(0.1, 0.1, 0.1, { tint: k < 5 ? 'gold' : 'teal' }).u.tint.value.clone() as THREE.Color; return { c, k, from: (c.u.tint.value as THREE.Color).clone(), to }; }), BN = s.live((t) => String([4, 6, 8, 10, 12][clamp(Math.floor((t - take - 0.55) / 0.42), 0, 4)]), { x: 1330, y: 356, s: 120, in: [take + 0.35, 0.5], out: [sum + 0.5, 0.4] }), BS = s.tex('12=5+7', { x: 1330, y: 356, s: 120, in: [sum + 0.85, 0.5], out: [T[0] - 0.62, 0.45] });
			const F = tx.map((x, i) => s.tex(x, { x: 1418, y: rows[i][2], s: 80, a: 'l', in: [i < 4 ? T[i] - 0.05 : two - 0.05, 0.45], parts: { b: [pl[i], 0.4] } }));
			s.on((t) => {
				const on = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.5, s.b - 0.02); s.orbit(lerp(-3.5, 3.5, seg(t, s.a, s.b)), 4, 14, [0, 0, 0], off); St.at(t, on * end);
				const mv = seg(t, take - 0.4, take + 1.3); P.fade(on * end); place(lerp(960, 462, mv), 540, lerp(1.42, 1.28, mv), lerp(0.05, 0.14, mv), 0.012 * Math.sin(0.5 * t)); P.room(lerp(lerp(0.4, 0.74, on), 0.66, mv));
				const e1 = seg(t, mis - 0.6, mis + 0.3) * (1 - seg(t, take - 0.3, take + 0.2)); P.lamps([{ r: [112, 700, 888, 1140], k: 0.62 * e1 * (0.85 + 0.15 * Math.sin(2.4 * t)), pad: 46, c: [0.55, 0.66, 1.0] }, { r: TXT[0], k: seg(t, take - 0.1, take + 0.4) * (1 - seg(t, T[0] - 0.4, T[0])) }, { r: TXT[1], k: seg(t, sum - 0.1, sum + 0.4) * (1 - seg(t, T[0] - 0.4, T[0])) }]);
				{ const o1 = 1 - seg(t, T[0] - 0.62, T[0] - 0.12), br = seg(t, sum + 0.45, sum + 1.25), q = at(1330, 590); BG.position.set(q.x, q.y + 0.03 * Math.sin(1.1 * t), 0); BG.rotation.set(0.20, -0.15 + 0.05 * Math.sin(0.7 * t), 0); BR.forEach(({ c, k, from, to }) => { const T0 = k < 4 ? take + 0.15 + 0.05 * k : take + 0.55 + 0.42 * ((k >> 1) - 1) - 0.1 + 0.05 * (k & 1), z = seg(t, T0, T0 + 0.4), N1 = 4 + 2 * clamp((t - take - 0.45) / 0.42, 0, 4), mid = seg(t, take, take + 0.1) * (Math.min(12, N1) - 1) / 2; c.position.set((k - mid) * b1 * 1.04 + (k < 5 ? -0.16 : 0.16) * br, 0.25 * (1 - z), 0); c.scale.setScalar(0.4 + 0.6 * z); (c.u.tint.value as THREE.Color).copy(CV.copy(from).lerp(to, br)); c.fade(z * o1 * end); }); BN.o = BS.o = end; BN.k = 1 + 0.05 * Math.sin(3 * t) * 0; }
				R.forEach((row, r) => { const q = at(X0, rows[r][2]); RG[r].position.set(q.x, q.y + 0.025 * Math.sin(1.1 * t + r), 0); RG[r].rotation.set(0.20, -0.15 + 0.04 * Math.sin(0.7 * t + r), 0); const t0 = r < 4 ? T[r] - 0.12 : two - 0.12, br = seg(t, pl[r] - 0.05, pl[r] + 0.6); row.forEach(({ c, k, p }) => { const i0 = t0 + 0.035 * k, z = seg(t, i0, i0 + 0.45), x = k * e + (k >= p ? 0.24 * br : 0) + 0.5 * (1 - z); c.position.set(x, 0, 0); c.scale.setScalar(0.5 + 0.5 * z); c.fade(z * end); }); F[r].o = end; });
			});
		}
	},
	comet: {
		a: w('for every even number') - 0.5, b: w('since then computers have') - 0.5,
		async make(s) {
			const N = GB.length, dot = w("let's make a dot"), ways = w('and the more ways there are'), hi = w('the higher it goes'), com = w('it looks like a comet'), cl = w('and it climbs and climbs'), y42 = w('in 1742'), eu = w('and euler wrote back'), cer = w('completely certain'), cant = w("that he couldn't");
			const G = new THREE.Group(), D = new Lights(N, { order: 10, size: 6, halo: 6, depth: false }), H = new Lights(1, { order: 9, size: 30, halo: 9, depth: false }); G.add(D.mesh, H.mesh); s.add(G); const St = stars(170, 1); s.add(St.S.mesh);
			/* three bands: who is divisible by 3 has about twice as many ways */ const col = (E: number): Col => (E % 6 === 0 ? GOLD : E % 6 === 4 ? TEAL : VIOL);
			const SP: THREE.Vector3[] = [], ST = Array.from({ length: 24 }, (_, i) => { SP.push(V(), V()); return [2 * i, 2 * i + 1] as [number, number]; }), SW = new Wire(SP, ST, { width: 1.0, halo: 7, order: 8, depth: false, tint: 'blue' }); G.add(SW.mesh);
			const lab = [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40].map((E) => ({ E, i: s.tex(String(E), { x: 0, y: 0, s: 44, c: '#c3cbe6', in: [s.a + 0.2 + 0.030 * (E - 4), 0.45], out: [hi + 0.55, 0.7] }) }));
			const wy = [1, 2, 3, 4].map((g) => ({ g, i: s.tex(String(g), { x: 0, y: 0, s: 44, c: 'var(--gold)', in: [ways - 0.1 + 0.16 * g, 0.5], out: [hi + 0.55, 0.7] }) })), wl = s.word('ways', { x: 0, y: 0, s: 42, it: true, c: '#c9a869', in: [ways, 0.6], out: [hi + 0.55, 0.7] });
			await who(s, 'goldbach', { x: 372, y: 392, w: 470, in: [y42 + 0.35, 1.1], size: 48 }); await who(s, 'euler', { x: 1548, y: 392, w: 470, in: [y42 + 1.5, 1.1], size: 48 });
			/* the letter: a painted old page, not the real one */ const T = await new THREE.TextureLoader().loadAsync('/v7/cake_letter.webp'); T.colorSpace = THREE.NoColorSpace; T.anisotropy = 16; const im = T.image as HTMLImageElement, lh = 3.0, lw = (lh * im.width) / im.height, uL = { T: { value: T }, k: { value: 0 }, b: { value: 0 } }, L = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh, 40, 40), new THREE.ShaderMaterial({ uniforms: uL, transparent: true, side: THREE.DoubleSide, depthTest: false, vertexShader: 'uniform float b; varying vec2 q; varying float n; void main(){ q=uv; vec3 p=position; p.z+=b*.34*sin(p.x*1.5+p.y*.9)+b*.10*cos(p.y*2.4); n=b*(.51*cos(p.x*1.5+p.y*.9)); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }', fragmentShader: 'uniform sampler2D T; uniform float k; varying vec2 q; varying float n; void main(){ vec4 c=texture2D(T,q); if(c.a<.01) discard; vec2 l=(q-vec2(.4,.7))*vec2(.9,.8); vec3 e=c.rgb*(.34+.60*exp(-dot(l,l)*2.0))*(1.-.55*n)*vec3(1.,.96,.90); if(!gl_FrontFacing) e=vec3(.52,.44,.33)*(.6-.3*n); gl_FragColor=vec4(e,c.a*k); }' })); L.renderOrder = 30; L.frustumCulled = false; s.add(L);
			const d1 = s.word('7 June 1742', { x: 960, y: 806, s: 48, it: true, c: '#e9dcc0', in: [y42 + 1.0, 0.7], out: [eu - 0.1, 0.5] }), d2 = s.word('30 June 1742', { x: 960, y: 806, s: 48, it: true, c: '#e9dcc0', in: [eu + 0.5, 0.7] });
			s.on((t) => {
				const on = seg(t, s.a, s.a + 0.6), end = 1 - seg(t, s.b - 0.5, s.b - 0.02), z = seg(t, hi + 0.35, com + 1.3), up = seg(t, com + 0.2, y42 + 0.4), bg = seg(t, y42 - 0.3, y42 + 1.0);
				s.orbit(lerp(0, 13, z) - 9 * up + 1.5 * Math.sin(0.3 * t), lerp(0, 5, z), 14, [0, 0, 0], [0, 0]); St.at(t, lerp(0.35, 1, z) * on * end * (1 - 0.35 * bg));
				/* the way from the first dots to the whole comet: both scales shrink together, by the same factor in every second */ const sx = 0.242 * Math.pow(0.0013 / 0.242, z) * (1 + 0.10 * up), sy = 0.86 * Math.pow(0.0225 / 0.86, z) * (1 + 0.10 * up), x0 = lerp(-3.86, -4.15, z), y0 = lerp(-1.95, -2.45, z);
				for (let i = 0; i < N; i++) { const E = 4 + 2 * i, x = x0 + (E - 4) * sx, y = y0 + (GB[i] - 1) * sy, T0 = i < 16 ? dot - 0.45 + 0.09 * i : 0, a = i < 16 ? seg(t, T0, T0 + 0.35) : seg(t, dot + 1.4, dot + 2.0), r = (rn(i, 9) - 0.5) * 2, dep = z * (E * sx) * 0.16 * r * Math.sqrt(1 - Math.min(1, Math.abs(r)) * 0.3), f = Math.min(1, (E * sx) / 8), en = 1 - 0.96 * seg(E, 4100, 5950) * z; D.put(i, x, y, dep, en * a * (1 - seg(x, 4.35, 4.7) * (1 - z)) * lerp(1, lerp(0.95, 0.52, f), z), lerp(11, lerp(2.6, 1.7, f) * (0.7 + 0.6 * rn(i, 8)), z), col(E)); }
				{ const q = 1 - seg(t, hi + 0.35, hi + 1.1), P2 = SW.P.map((_, k) => { const i = k >> 1, x = x0 + 2 * i * sx; return k & 1 ? V(x, y0 + (GB[i] - 1) * sy - 0.07, 0) : V(x, y0 - 0.20, 0); }); for (let i = 0; i < 24; i++) { SW.k[i] = i < 24 ? 0.34 * seg(t, ways - 0.2 + 0.03 * i, ways + 0.4 + 0.03 * i) * (1 - seg(2 * i * sx + x0, 4.35, 4.7)) : 0; } SW.set(P2); SW.at(t, q * on); }
				D.draw(on * end * (1 - 0.87 * bg)); H.put(0, x0, y0, 0, 0.75 * z, lerp(4, 15, z), [1, 0.86, 0.62]).draw(on * end * (1 - bg)); G.rotation.z = 0.05 * up; G.position.set(-0.2 * up, 0.25 * up - 0.85 * bg, 0);
				s.scene.updateMatrixWorld(true); lab.forEach(({ E, i }) => { by(s, i, V(x0 + (E - 4) * sx, y0 - 0.42, 0)); }); wy.forEach(({ g, i }) => { by(s, i, V(x0 - 0.52, y0 + (g - 1) * sy, 0)); }); by(s, wl, V(x0 - 0.40, y0 + 3.78 * sy, 0));
				/* the letter goes from one to the other, and the answer comes back */ const g1 = key(t, [[y42 + 0.9, 0], [y42 + 3.0, 0.92], [eu - 0.2, 1]]), g2 = key(t, [[eu + 0.2, 0], [cer + 0.2, 0.55], [cant + 1.0, 1]]), sw = t < eu, g = sw ? lerp(-1.15, 1.05, g1) : lerp(1.15, -1.05, g2), lk = sw ? seg(t, y42 + 0.8, y42 + 1.5) * (1 - seg(t, eu - 0.45, eu + 0.0)) : seg(t, eu + 0.1, eu + 0.7); L.visible = lk * end > 0.003; uL.k.value = lk * end; uL.b.value = 0.55 + 0.35 * Math.sin(1.3 * t); L.position.copy(s.cam.position).add(new THREE.Vector3(0, 0, -14).applyQuaternion(s.cam.quaternion)); L.quaternion.copy(s.cam.quaternion); L.translateX(g * 0.72); L.translateY(0.62 - 0.12 * g * g + 0.05 * Math.sin(0.9 * t)); L.rotateY(sw ? -0.30 * g : -0.30 * g); L.rotateZ(-0.07 * g + 0.02 * Math.sin(0.8 * t)); d1.o = d2.o = end;
				for (const it of s.items) if (it.q.x === 372 || it.q.x === 1548) it.o = end;
			}); void lin; void clamp; void win; void BLUE;
		}
	},
	tries: {
		a: w('since then computers have') - 0.5, b: w('good manners', true) + 1.5,
		async make(s) {
			const N = GB.length, D = new Lights(N, { order: 10, size: 5, halo: 6, depth: false, far: 9 }), St = stars(170, 1); s.add(D.mesh, St.S.mesh); const P = await theorem({ order: 40, text: 'goldbach', then: 'conjecture' }), off: [number, number] = [0, 0], place = hold(s, P, off); s.add(P.g);
			const upto = w('up to four billion billion'), wk = w('and it has worked every'), call = w('would you call that'), aft = w('after that cake'), no = w('no'), con = w("it's called a conjecture"), gue = w("and that's a guess with"), man = w('good manners');
			const big = (x: number) => { const q = Math.floor(x); return String(q === 4e18 ? '4000000000000000000' : BigInt(q)).replace(/\B(?=(\d{3})+$)/g, '{,}'); }, val = (t: number) => { const x = clamp((t - s.a - 0.5) / (upto + 1.75 - s.a - 0.5)); return x >= 1 ? 4e18 : Math.pow(10, 1 + 17.602 * x); };
			const C = s.live((t) => { const v = val(t); return big(v >= 4e18 ? 4e18 : 2 * Math.floor(v / 2)); }, { x: 960, y: 214, s: 112, c: 'var(--gold)', in: [s.a + 0.35, 0.6], out: [call - 0.75, 0.5] }), ok = s.tex('=\\;4\\cdot 10^{18}', { x: 960, y: 338, s: 72, c: '#c9d6f2', in: [wk + 0.3, 0.8], out: [call - 0.75, 0.5] }); void ok;
			/* what we have learned from the cake */ const seqv = [1, 2, 4, 8, 16, 31], sq = seqv.map((v, i) => s.tex(String(v), { x: i < 5 ? 1112 + 112 * i : 1722, y: 500, s: i === 5 ? 112 : 76, c: i === 5 ? 'var(--gold)' : 'var(--ink)', in: [i === 5 ? no - 0.12 : aft - 0.05 + 0.12 * i, 0.4], out: [con - 0.3, 0.6] })); void sq;
			const col = (E: number): Col => (E % 6 === 0 ? GOLD : E % 6 === 4 ? TEAL : VIOL);
			for (let i = 0; i < N; i++) { const E = 4 + 2 * i, r = rn(i, 9) - 0.5; D.put(i, (GB[i] - 0.030 * E) * 0.045 + r * 1.5, -1.55 + GB[i] * 0.0075 + (rn(i, 7) - 0.5) * 0.5, 6 - E * 0.028, 0, 4.2 * (0.7 + 0.6 * rn(i, 8)), col(E)); }
			s.on((t) => {
				const on = seg(t, s.a, s.a + 0.8), end = 1 - seg(t, s.b - 0.9, s.b - 0.05), fly = lerp(0, 118, Math.pow(lin(t, s.a, call + 1.2), 0.86)), pg = seg(t, call - 0.3, call + 0.5), dk = seg(t, call - 0.75, call + 0.1);
				off[1] = 96; s.orbit(2.5 * Math.sin(0.25 * t), 5, 14, [0, 0, 0], off); St.at(t, on * end);
				/* we fly along the comet: what we have passed comes round again far ahead, so it never ends */ const Z = N * 2 * 0.028; for (let i = 0; i < N; i++) { const E = 4 + 2 * i; let z = 6 - E * 0.028 + fly; while (z > 9) z -= Z; D.p[3 * i + 2] = z; const d = 14 - z; D.k[4 * i + 3] = (1 - seg(d, 60, 120)) * seg(d, 5, 9) * 0.9; } D.draw(on * end * (1 - 0.78 * dk));
				C.k = 1 + 0.05 * win(t, upto + 1.75, upto + 1.9, 0.12, 0.6);
				const mv = seg(t, con - 0.6, con + 0.7), bow = win(t, man - 0.25, man + 0.75, 0.9, 0.9); P.fade(seg(t, call - 0.35, call - 0.2) * end); P.turn(seg(t, con - 0.05, con + 0.55)); P.bend(lerp(0.10, 0.05, mv)); place(lerp(560, 960, mv), 540 + 1120 * (1 - seg(t, call - 0.35, call + 0.85)) + 36 * bow, 1.32, lerp(0.15, 0.03, mv), 0.012 * Math.sin(0.5 * t) + 0.80 * bow); P.room(0.74);
				const q0 = seg(t, call + 0.3, call + 0.8) * (1 - seg(t, con - 0.5, con - 0.1)), q1 = seg(t, con + 0.2, con + 0.7) * (1 - 0.5 * seg(t, gue, gue + 0.6)); P.lamps([{ r: head(PG as any), k: q0 * (0.8 + 0.2 * Math.sin(4 * t)), c: [1.05, 0.46, 0.60] }, { r: [112, 700, 888, 1140], k: 0.5 * q0, pad: 46, c: [0.55, 0.66, 1.0] }, { r: head(PC as any), k: q1 }]);
			}); void by; void at;
		}
	}
};
