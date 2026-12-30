// tea or coffee; a table that is put in order; a page that nobody can ask; two minutes and an hour
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, TAU, line, straight, Wire, by, cornerMark, floor } from './kit';
import { cups } from '../v6/cups';
import { page } from '../v5/paper';
import { theorem, find, sign as sg, type Rect } from './sheet';
import { GO, IV, pool } from './hs';
import { backdrop, deskTop } from './set';
import { stuff, put, box, moved } from '../v4/river';
const w = words('open'), PI = Math.PI, TE = '#5fd6cf';
export const shots: Record<string, Shot> = {
	two: {
		a: 0, b: w("and it's not because") - 0.25,
		async make(s) {
			const te = w('tea or') - 0.05, or = w('or coffee') - 0.05, co = w('or coffee', true) - 0.55, hm = w('if you say yes') - 0.1, no = w('nobody brings') - 0.05, pg = w('on a page of mathematics') - 0.1, ye = w('yes is a perfectly') - 0.05, th = w('there or means') - 0.05, one = w('at least one') - 0.1, both = w('and if you\'d like') - 0.1, C = cups(), B = await backdrop(s, 'den'); s.add(C.g); sugar(C, 0); cornerMark(s, 1.6);
			const o = s.word('or', { x: 960, y: 262, s: 150, it: true, c: GO, in: [or, 0.5] }), lt = s.word('tea', { x: 0, y: 0, s: 66, in: [one - 0.1, 0.45] }), lc = s.word('coffee', { x: 0, y: 0, s: 66, in: [one + 0.75, 0.45] });
			s.on((t) => {
				const k = seg(t, 0.05, 1.3), end = 1; s.orbit(key(t, [[-1, -12], [no, 2], [th, -4], [s.b + 1, 5]]), key(t, [[-1, 18], [no, 14.5], [s.b + 1, 13.5]]), key(t, [[-1, 9.9], [no, 8.6], [th, 8.9], [s.b + 1, 8.5]]), [0, 0.80, 0], [0, 26]);
				B(seg(t, 0, 1.4), 1.0 + 0.0035 * t, -0.010 * Math.sin(0.12 * t));
				/* at home: the question is asked, and at the yes nothing happens. On the page: the first, the second, and both */ const off = win(t, hm + 0.9, pg + 0.1, 0.8, 1.0), a = Math.max(0.8 * win(t, te, or + 0.4, 0.35), 0.85 * win(t, one, one + 0.65, 0.3, 0.35), seg(t, both - 0.1, both + 0.5), 0.35 * win(t, ye, th, 0.4)), b = Math.max(0.8 * win(t, co, hm + 0.2, 0.35), 0.85 * win(t, one + 0.85, one + 1.6, 0.3, 0.35), seg(t, both - 0.1, both + 0.5), 0.35 * win(t, ye, th, 0.4)); C.at(t, k * end, a * (1 - off), b * (1 - off)); C.R.uC.value[0].multiplyScalar(1 - 0.42 * off);
				o.o = end * (1 - 0.62 * off); o.k = 1 + 0.12 * win(t, th + 0.6, th + 1.5, 0.35) + 0.06 * win(t, ye, ye + 0.8, 0.3); s.cam.updateMatrixWorld(); by(s, lt, V(-1.35, 0, 1.0)); by(s, lc, V(1.35, 0, 1.0)); lt.q.y = lc.q.y = 905; lt.o = end; lc.o = end; const Aa = Math.max(win(t, one, one + 0.65, 0.3, 0.35), seg(t, both, both + 0.5)), Bb = Math.max(win(t, one + 0.85, one + 1.6, 0.3, 0.35), seg(t, both, both + 0.5)); lt.el.style.color = Aa > 0.5 ? GO : IV; lc.el.style.color = Bb > 0.5 ? GO : IV;
			});
		}
	},
	/* everything on the table has to be exactly right. And the steam asks, because at a table one can ask */
	tidy: {
		a: w("and it's not because") - 0.25, b: w("on a page there's") - 0.3,
		async make(s) {
			const di = w('are difficult') - 0.2, only = w("it's not only that") - 0.1, ta = w('when we talk') - 0.1, gu = w('we guess what') - 0.1, wr = w('and if we guess') - 0.1, as = w('we ask') - 0.1, C = cups(), B = await backdrop(s, 'den'); s.add(C.g); const CO = C.g.children[2] as THREE.Group, S = sugar(C, 0);
			/* two voices go from cup to cup; when a guess was wrong, the steam becomes a question */ const say = [0, 1].map((i) => line(s, () => {}, (['gold', 'rose'] as any)[i], { width: 2.4, halo: 15, waves: 1.2, order: 62, depth: false }, 420)), Q = line(s, () => {}, 'gold', { width: 4.2, halo: 22, waves: 1.3, order: 62, depth: false }, 260), dt = line(s, () => {}, 'gold', { width: 7.5, halo: 26, waves: 1, order: 63, depth: false }, 6), qs = (u: number, q: THREE.Vector3) => { const c = QM(u); return q.set(-1.35 + 0.56 * c[0], 2.02 + 0.56 * c[1], 0); };
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.55, s.b - 0.02), low = win(t, di - 0.6, ta - 0.4, 1.0, 1.2); s.orbit(lerp(5, -5, seg(t, s.a - 0.6, s.b)), lerp(13.5, 19, low), lerp(8.5, 7.2, low), [0, lerp(lerp(0.80, 1.12, seg(t, ta, ta + 1.4)), 0.62, low), lerp(0, 0.25, low)], [0, 26]); B(end, 1.06 + 0.0035 * t, -0.010 * Math.sin(0.12 * t)); CO.rotation.y = lerp(-0.55, 0, seg(t, only + 0.1, only + 0.8)); C.at(t, end, 0.55 + 0.35 * win(t, ta, wr, 0.4) + 0.4 * seg(t, as, as + 0.4), 0.55 + 0.35 * win(t, gu, wr, 0.4)); S((i) => seg(t, di + 0.18 * i, di + 0.55 + 0.18 * i));
				[[ta, 0, 1.75], [gu + 0.25, 1, 1.6]].forEach(([T, i, D]) => { const c = lerp(-1.5, 1.5, clamp((t - T) / D)) * (i ? -1 : 1), k = win(t, T + 0.02, T + D - 0.45, 0.3, 0.4); say[i].lay((x: number, q: THREE.Vector3) => { const X = lerp(-1.02, 1.02, x), e = Math.exp(-(((X - c) / 0.42) ** 2)); return q.set(X, 1.52 + (i ? -0.0 : 0.0) + 0.26 * e * Math.sin((i ? 23 : 31) * X - (i ? -9 : 9) * t) * (0.65 + 0.35 * Math.sin(7 * X + 2 * t)), 0); }); say[i].at(t, 1, 1.1 * end * k); });
				const qg = seg(t, as - 0.15, as + 0.75); Q.lay(qs); Q.at(t, qg, 1.2 * end); const dg = seg(t, as + 0.65, as + 0.95); dt.lay(straight(V(-1.35, 1.60, 0), V(-1.35, 1.603, 0))); dt.at(t, 1, 1.2 * end * dg);
			});
		}
	},
	agreed: {
		a: w("on a page there's") - 0.3, b: w('that has a price') - 0.35,
		async make(s) {
			const no = w('to ask so people') - 0.1, ew = w('what every word') - 0.1, si = w('and every sign') - 0.1, sm = w('down to the smallest') - 0.1, P = await theorem({ order: 4 }), DK = await deskTop(s); s.add(P.g); const big = ['theorem', 'points', 'circle', 'join', 'straight line', 'divide the disk', 'pieces', 'proof'].flatMap((x) => find(x)), sn = ['one', 'plus1', 'c2', 'plus2', 'c4'].map((x) => sg(x)), tiny = [['if', 0], ['no', 0], ['in', 0], ['a', 0], ['of', 0], ['and', 0], ['or', -1], ['any', 0]].filter((x) => x[1] !== -1).flatMap(([x, n]) => { try { return find(x as string, n as number); } catch { return []; } });
			s.on((t) => {
				const k = seg(t, s.a, s.a + 1.0) * (1 - seg(t, s.b - 0.6, s.b - 0.05)), z = seg(t, s.a - 0.5, s.b + 0.6); P.fade(k); P.room(lerp(0.34, 0.46, seg(t, no, no + 1.5))); P.g.rotation.set(0, 0, 0.045); P.g.position.set(0, 0, 0); s.orbit(lerp(-5, 5, z), -9, key(t, [[s.a - 1, 9.6], [no, 8.0], [sm, 7.0], [s.b + 1, 5.9]]), [key(t, [[s.a, 0], [s.b + 1, -0.15]]), key(t, [[s.a, 0.05], [sm - 0.4, 0.15], [s.b + 1, 0.62]]), 0], [0, 0]); DK.at(seg(t, s.a, s.a + 0.7) * (1 - seg(t, s.b - 0.6, s.b - 0.05))); DK.shadow(0, 0, 1.36, 1.72, 0.045, k);
				const L = [...big.map((r, i) => ({ r, k: 0.95 * win(t, ew + 0.17 * i, ew + 0.17 * i + 0.65, 0.2, 0.5) })), ...sn.map((r, i) => ({ r, k: 0.95 * win(t, si + 0.17 * i, si + 0.17 * i + 0.8, 0.2, 0.5), c: [0.42, 0.95, 0.92] as [number, number, number] })), ...tiny.map((r, i) => ({ r, k: 1.0 * seg(t, sm + 0.13 * i, sm + 0.3 + 0.13 * i), c: [1, 0.55, 0.68] as [number, number, number], pad: 11 }))]; P.lamps(L.filter((l) => l.k > 0.004).sort((a, b) => b.k - a.k).slice(0, 8));
			});
		}
	},
	hour: {
		a: w('that has a price') - 0.35, b: w("so let's find out") - 0.35,
		async make(s) {
			const nv = w('a page of a novel') - 0.1, two = w('two minutes') - 0.1, th = w('a page of this') - 0.1, hr = w('an hour') - 0.35, nb = w('and nobody ever') - 0.1, nm = w("that's normal") - 0.1, wt = w("or what you're") - 0.1, N = await page('novel', 4), P = await theorem({ order: 4 }); s.add(N, P.g); 
			const DK = await deskTop(s), WT = await DK.tex('/v7/watch.webp'); const R = 0.56, clock = (x: number, y: number, tint: any) => { const g = new THREE.Group(); g.position.set(x, y, 0.02); s.add(g); const u = { T: { value: WT }, k: { value: 1 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D T; uniform float k; varying vec2 q; void main(){ vec4 c=texture2D(T,q); gl_FragColor=vec4(c.rgb*.92,c.a*k); }' })); m.scale.setScalar(R / DIAL.r); m.position.set((0.5 - DIAL.x) * (R / DIAL.r), (DIAL.y - 0.5) * (R / DIAL.r), 0); m.renderOrder = 6; g.add(m); const ar = line(g, (q, o) => o.set(R * 1.025 * Math.sin(TAU * q * 0.99999), R * 1.025 * Math.cos(TAU * q * 0.99999), 0.01), tint, { width: 4.2, halo: 22, waves: 1.6, order: 9, depth: false }, 400), hd = line(g, () => {}, 'gold', { width: 3.2, halo: 12, waves: 1, order: 10, depth: false }, 8); return { g, at(t: number, m1: number, k: number) { u.k.value = k; g.visible = k > 0.003; ar.at(t, m1, 1.2 * k); const a = TAU * m1; hd.lay(straight(V(-0.14 * R * Math.sin(a), -0.14 * R * Math.cos(a), 0.012), V(0.74 * R * Math.sin(a), 0.74 * R * Math.cos(a), 0.012))); hd.at(t, 1, 1.15 * k); DK.shadow(x, y - 0.22, 0.70, 1.06, 0, 0.8 * k); } }; };
			const c1 = clock(-1.42, 0.36, 'teal'), c2 = clock(3.10, 0.36, 'gold'), t1 = s.word('2 minutes', { x: 0, y: 0, s: 66, c: TE, in: [two, 0.5] }), t2 = s.word('1 hour', { x: 0, y: 0, s: 66, c: GO, in: [hr + 0.6, 0.6] }); const LN = Array.from({ length: 21 }, (_, i) => 190 + 43.1 * i), rows: Rect[] = [...find('let n points lie on a circle and join'), ...find('each of them to every other one'), ...find('if no three lines meet in one point'), ...find('then they divide the disk into')];
			s.on((t) => {
				const k0 = seg(t, s.a, s.a + 0.7), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), z = seg(t, s.a - 0.6, s.b + 1), u = seg(t, wt - 0.3, wt + 1.3); s.orbit(lerp(-4, 4, z), -5, lerp(12.2, lerp(12.0, 10.6, u), z), [lerp(-0.12, 0.55, u), 0.05, 0], [0, 0]); DK.begin(); DK.at(k0 * end); const kn = seg(t, s.a + 0.1, s.a + 0.9) * end * (1 - 0.80 * u), kt = seg(t, s.a + 0.35, s.a + 1.25) * end; void nb; void nm;
				N.scale.setScalar(0.84); N.position.set(-3.30, 0.0, 0.01); N.rotation.set(0, 0, 0.03); N.fade(kn); DK.shadow(-3.30, 0, 1.14, 1.44, 0.03, kn); const q = clamp((t - nv - 0.3) / (two + 0.9 - nv - 0.3)), li = Math.min(20.999, q * 21), rk = win(t, nv, two + 1.0, 0.4, 0.5); N.read(100, 900, LN[Math.floor(li)] ?? 190, 34, 1.4 * rk); N.u.all.value = 0.35;
				P.g.scale.setScalar(0.84); P.g.position.set(1.10, 0.0, 0.01); P.g.rotation.set(0, 0, -0.025); P.fade(kt); P.room(0.55); DK.shadow(1.10, 0, 1.14, 1.44, -0.025, kt); /* the light goes over the first line, and back, and again */ const s0 = th + 0.2, x = t - s0, seq = [0, 1, 0, 1, 2, 1, 2, 3, 2, 0, 2, 3], st = 0.62, i0 = Math.max(0, Math.floor(x / st)), f = seg(x / st - i0, 0.72, 1), rk2 = seg(t, s0 - 0.3, s0 + 0.3); P.lamps(rows.map((r, i) => ({ r, k: rk2 * (x < 0 ? (i ? 0 : 0.9) : 0.9 * ((seq[i0 % 12] === i ? 1 - f : 0) + (seq[(i0 + 1) % 12] === i ? f : 0))) })));
				c1.at(t, (2 / 60) * seg(t, nv + 0.4, two + 0.9), kn * seg(t, nv - 0.4, nv + 0.4)); c2.at(t, Math.max(seg(t, th + 0.4, hr + 1.2), 0), kt * seg(t, th - 0.4, th + 0.4)); by(s, t1, V(-1.42, -1.30, 0)); by(s, t2, V(3.10, -1.30, 0)); t1.o = kn; t2.o = end;
			});
			void [pool, floor, Wire];
		}
	}
};
/** three lumps of sugar that lie about and then put themselves in a row */
function sugar(C: ReturnType<typeof cups>, _n: number) { const m = stuff(C.R, `float g=fb(vO.xy*46.+vO.zz*31.),g2=vn(vO.xz*150.+vO.yy*90.); vec3 b=vec3(.62,.60,.57)*(.80+.35*g); n=bump(n,.0035*(g+g2*.8),1.); float sp=step(.955,g2); c=tone(lit(b,n,24.,.25+1.8*sp,vec3(1.,.97,.9),1.,.35)+b*.03);`), L = [[-0.44, 1.20, 0.5], [0.07, 0.92, -0.35], [0.40, 1.34, 0.9]].map((p) => { const o = new THREE.Group(); put(o, moved(box(0.235, 0.18, 0.235, 0.020, 3), 0, 0.092, 0), m, 15); C.g.add(o); return { o, p }; }), at = (f: (i: number) => number) => L.forEach(({ o, p }, i) => { const k = f(i); o.position.set(lerp(p[0], (i - 1) * 0.36, k), 0.05 * Math.sin(Math.PI * k), lerp(p[1], 1.12, k)); o.rotation.y = lerp(p[2], 0, k); }); at(() => 0); return at; }
/** where the dial sits in the picture of the watch, as parts of its size: centre and the radius of the ring of strokes */
const DIAL = { x: 0.4973, y: 0.4780, r: 0.2165 };
/** a question mark without its dot, written from the upper left */
function QM(u: number): [number, number] { if (u < 0.78) { const a = lerp(1.05 * PI, -0.52 * PI, u / 0.78), r = 0.62 - 0.10 * Math.max(0, u - 0.5); return [r * Math.cos(a), 0.62 + r * Math.sin(a)]; } const z = (u - 0.78) / 0.22, a = -0.52 * PI, r = 0.592, x0 = r * Math.cos(a), y0 = 0.62 + r * Math.sin(a); return [x0 * (1 - z) ** 2 + 2 * z * (1 - z) * -0.02 + 0 * z * z, y0 + (-0.42 - y0) * (z * 0.35 + 0.65 * z * z)]; }
