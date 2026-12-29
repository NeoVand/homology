// packing: four pieces, and what they look like when they come back later; then the bag, and the page that goes in last
import { THREE, type Shot, words, seg, win, lerp, key, clamp, V, line, by, block, pebble, page, PW, PH, Climb, Bag, packed, ruler, brush, TAU } from './kit';
import { night } from './s_01';
const w = words('pack');
export const shots: Record<string, Shot> = {
	// the foot of the mountain: seven lights, four pieces of glass, and the places higher up where each of them is needed again
	pieces: {
		a: w('it begins with packing') - 0.35, b: w('so if you know all that') - 0.35,
		make(s) {
			const X = new Climb(s), sky = night(s), T = [w('negative numbers') - 0.1, w('letters points') - 0.1, w('points with an address') - 0.05, w('and the distance') + 0.35], nx = w('the next few videos'), we = w("we don't go through them"), bk = w('every single one'), dg = w('in disguise') - 0.25, rc = w('to recognize it');
			/* front: what we pack. back: what it is called when it comes back. The chapter is where that happens */ const D = [['gold', '-2', '-2\\,[a,b]', 'homology/chains'], ['teal', 'x', '[x]', 'foundations/equivalence'], ['violet', '(3,\\,2)', '3a+2b', 'homology/homology-groups'], ['rose', 'd', '\\mathrm{VR}_d', 'homology/persistence']] as const, id = D.map((d) => X.ids.indexOf(d[3])), BWX = 1.02, BHY = 0.62;
			/* the pieces are drawn on top of the land */ const wipe = new THREE.Mesh(new THREE.PlaneGeometry(0.001, 0.001), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); wipe.renderOrder = 11; wipe.frustumCulled = false; wipe.onBeforeRender = (r: any) => r.clearDepth(); s.add(wipe); const G = s.add(new THREE.Group()), B = D.map(([c], i) => { const g = block(BWX, BHY, 0.20, { tint: c, mix: 0.62, r: 0.06, edge: 0.11, order: 12, glow: 1.15 }); G.add(g); return g; }), f = D.map((d, i) => s.tex(d[1], { x: 0, y: 0, s: 84, in: [T[i] + 0.35, 0.6] })), r = D.map((d) => s.tex(d[2], { x: 0, y: 0, s: 66 }));
			const th = D.map(([c]) => line(s, () => {}, c as any, { width: 1.7, halo: 13, depth: false, order: 9, waves: 2.5 }, 90)), v = V(), F = V(), TO = V();
			s.on((t) => {
				let oy = 0; const z = seg(t, we + 0.5, bk + 0.4), y = seg(t, s.a - 1.5, s.a + 6); F.set(lerp(lerp(-4.8, -3.0, y), 0.9, z), lerp(2.1, 10.2, z), lerp(lerp(17.6, 16.6, y), 26.5, z)); TO.set(lerp(-2.0, 0.0, z), lerp(2.0, 1.9, z), lerp(8, 1, z)); const back = id.map((_, i) => seg(t, bk + 0.45 + 0.35 * i, bk + 1.6 + 0.35 * i));
				X.look(s, t, F, TO, { u: X.station(6) * seg(t, s.a + 0.4, nx + 1.6), ahead: 0.16 + 0.12 * z, far: lerp(0.45, 0.9, z), lit: (k) => { const e = seg(t, s.a + 0.6 + 0.28 * k, s.a + 1.5 + 0.28 * k), j = id.indexOf(k); return k < 7 ? e * lerp(1, 0.6, z) : j >= 0 ? 1.5 * back[j] : 0; }, base: 0.25, off: [0, oy = lerp(-60, -150, z)] }); sky.at(1 - seg(t, s.a, s.a + 0.9));
				/* the four pieces stand in front, fixed to the picture */ const c = s.cam, d = 9, h = (2 * Math.tan((c.fov * Math.PI) / 360) * d) / 1080, end = 1 - seg(t, s.b - 0.7, s.b - 0.05); G.position.copy(c.position); G.quaternion.copy(c.quaternion); G.updateMatrixWorld(true);
				B.forEach((g, i) => { const k = seg(t, T[i], T[i] + 0.9), px = 360 + 400 * i, py = 850 + 5 * Math.sin(1.1 * t + 1.3 * i), turn = seg(t, dg + 0.18 * i, dg + 1.25 + 0.18 * i); g.position.set((px - 960) * h, (540 + oy - py) * h + 0.5 * (1 - k), -d); g.rotation.set(0, Math.PI * turn + 0.10 * Math.sin(0.7 * t + i) * (1 - Math.sin(Math.PI * turn)), 0); const q = 1.62 * h * 181.5 / 1; g.scale.setScalar(Math.max(1e-3, q * 0.92)); g.fade(k * end); g.u.uTime.value = t;
					const co = Math.cos(Math.PI * turn); f[i].el.style.transformOrigin = '50% 50%'; f[i].o = end * clamp(co * 5); r[i].o = end * clamp(-co * 5); f[i].q.x = r[i].q.x = px; f[i].q.y = r[i].q.y = py + 0; f[i].k = r[i].k = 1; squeeze(f[i].el, Math.abs(co)); squeeze(r[i].el, Math.abs(co));
					/* a thread from the piece to the light where it is needed again */ G.localToWorld(v.set((px - 960) * h, (540 + oy - py + 74) * h, -d)); const e = X.spots[id[i]]; const a = v.clone(), m = a.clone().lerp(e, 0.5).add(V((i - 1.5) * 0.35, 0.5, 0.6)); th[i].lay((x, o) => o.set((1 - x) ** 2 * a.x + 2 * x * (1 - x) * m.x + x * x * e.x, (1 - x) ** 2 * a.y + 2 * x * (1 - x) * m.y + x * x * e.y, (1 - x) ** 2 * a.z + 2 * x * (1 - x) * m.z + x * x * e.z)); const on = t > bk + 0.1 && end > 0.003; th[i].mesh.visible = on; if (on) th[i].at(t, seg(t, bk + 0.1 + 0.35 * i, bk + 1.5 + 0.35 * i), 0.85 * end); });
				if (end < 1) sky.at(1 - end); void rc; void by; void win; void pebble; void TAU; void key;
			});
		}
	},
	// the evening before the trip: everything is there; and then the last thing, a page
	bag: {
		a: w('so if you know all that') - 0.4, b: words('found')('then we stop reviewing') - 0.35,
		async make(s) {
			const go = w('go through your bag'), on = w("you're only making sure"), la = w('and the last thing'), rd = w('how to read a page'), de = w('what a definition is for'), pf = w('and what a proof'), B = new Bag(s), I = packed(B, s, { ins: [0, 1, 2, 3].map(() => s.a - 0.6) }), T = brush(), L = ruler(), P = await page('maths', 20), v = V(); B.inn.add(T); T.position.set(0, 0.13, 0.12); T.rotation.set(0, 0.12, 0); T.scale.setScalar(1.12); B.g.add(L); L.position.set(Bag.P.rul.x, Bag.P.rul.y - 0.045, Bag.P.rul.z); s.add(P);
			s.on((t) => {
				const k = seg(t, s.a, s.a + 0.8), op = seg(t, s.a + 0.3, s.a + 2.0), up2 = seg(t, la - 0.7, la + 0.7), up = seg(t, la + 0.3, rd + 0.7), dn = seg(t, s.b - 2.6, s.b - 0.9), end = 1 - seg(t, s.b - 0.75, s.b - 0.05); s.orbit(lerp(-14, 10, seg(t, s.a - 2, s.b + 3)), lerp(38, 35, seg(t, s.a, s.b)), lerp(12.1, 13.4, up * (1 - dn)), [0, 0.95, -0.5], [lerp(0, -420, up2 * (1 - dn)), 14]);
				const miss = 0.5 * op * (0.75 + 0.25 * Math.sin(2.4 * t)); B.at(t, k * end, op, 0, miss); B.g.updateMatrixWorld(true);
				/* the light goes from piece to piece, as when you check them with a finger */ const chk = (t - go) / 0.55; I.forEach((q, i) => { q.g.position.copy(q.home); const hit = Math.exp(-(((chk - i) / 0.55) ** 2)); q.g.position.y += 0.018 * Math.sin(1.3 * t + 1.7 * i) + 0.16 * hit; q.g.rotation.set(-0.34, 0, 0); q.g.fade(k * end); q.g.u.uTime.value = t; B.light(i, q.g.position, q.c, (0.45 + 0.9 * hit) * k * end); by(s, q.lab, q.g.localToWorld(v.set(0, 0, 0.1))); q.lab.o = clamp((op - 0.5) * 3) * end; }); const h5 = Math.exp(-(((chk - 4.2) / 0.7) ** 2)); L.position.y = Bag.P.rul.y - 0.045 + 0.13 * h5; L.fade(t, k * end); B.light(4, L.position, 'gold', (0.4 + 0.8 * h5) * k * end); T.fade(k * end);
				/* the page: it comes up on the right, two of its lines are read, and it goes into the lid of the bag */ const c = s.cam, d = 8.2, h = (2 * Math.tan((12 * Math.PI) / 180) * d) / 1080, a = c.localToWorld(V((1480 - 960 + 420 * up2 * (1 - dn)) * h, (540 - 545) * h - 0.9 * (1 - up), -d)), lid = B.inn.localToWorld(V(0, 0.30, 0.05)), S0 = (870 * h) / PH; P.position.copy(a).lerp(lid, dn); P.position.y += 0.35 * Math.sin(Math.PI * dn); const q1 = c.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -0.10 + 0.04 * Math.sin(0.8 * t), 0.015))), q2 = B.inn.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, Math.PI))); P.quaternion.copy(q1).slerp(q2, seg(t, s.b - 2.5, s.b - 1.2)); P.scale.setScalar(lerp(S0, 0.42, dn)); P.fade(seg(t, la + 0.1, la + 0.8) * end * (1 - 0.0 * dn));
				const r1 = win(t, de - 0.15, pf - 0.25, 0.4, 0.4), r2 = win(t, pf - 0.05, s.b - 2.7, 0.5, 0.5); if (r1 > r2) P.read(104, 896, 186, 78, 1.0 * r1); else P.read(104, 896, 905, 92, 1.0 * r2);
			});
		}
	}
};
/** a flat thing that turns about its upright axis: its text gets narrower with it */
function squeeze(e: HTMLElement, x: number) { const f = e.firstElementChild as HTMLElement | null; if (f) { f.style.display = 'inline-block'; f.style.transform = `scaleX(${Math.max(0.02, x).toFixed(4)})`; } }
void PW;
