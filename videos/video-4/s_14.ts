// the notebook of Descartes, its last journey, and the pages on the line
import { type Shot, words, seg, win, lerp, key } from '../v1/eng';
import { who } from '../v1/who';
import * as RV from './river';
const w = words('seine');
export const shots: Record<string, Shot> = {
	// it opens, and there it is, in ink: eight solid right angles, whatever the solid
	notebook: {
		a: w('descartes knew that') - 0.4, b: w('when he died') - 0.35,
		async make(s) {
			const he = w('he wrote it in'), b = RV.notebook(), c = RV.candle(b.R, { order: 60 }), tb = RV.table(b.R); b.g.position.set(-1.0, -b.base, 0); c.g.position.set(-4.35, 0, -3.3); s.add(tb.g); s.add(b.g); s.add(c.g); await RV.riverReady();
			await who(s, 'descartes', { x: 1660, y: 380, w: 330, size: 44, in: s.a + 0.7, out: s.b - 0.5 }); void he;
			s.on((t) => { const k = seg(t, s.a, s.a + 1.2), op = key(t, [[s.a + 0.6, 0], [he + 1.6, 1]]); b.at(t, { open: op, k }); const f = c.at(t, 1); b.R.uL.value[0].set(-4.6, c.top + 1.6, -1.6, 7); b.R.uC.value[0].set(1.7, 1.07, 0.49).multiplyScalar(f); b.R.uL.value[1].set(-2.5, 6.0, 8.0, 9); b.R.uC.value[1].set(0.52, 0.4, 0.27); const S = b.shape, x = b.g.position.x; tb.box[0].set(x - 0.1, x + b.W, b.HC, b.T + 0.19); tb.box[1].set(Math.min(x + S.left, x), Math.max(x, x + S.left), b.HC, Math.max(0.2, S.ly + 0.2)); const z = seg(t, he - 1, s.b + 1); s.orbit(lerp(-14, -9, z), lerp(43, 50, z), lerp(16.2, 15, z), [lerp(0.75, 0.55, z), 0.2, -0.75]); });
		}
	},
	// the last miles of the Seine: the boat goes down, and three nights pass over the water
	seine: {
		a: w('when he died') - 0.4, b: w('then somebody fished') - 0.35,
		async make(s) {
			const sk = w('and on the last few miles') + 1.2, gone = w('the boat sank in the seine', true), th = gone + 3, r = RV.river(); s.add(r.g); await RV.riverReady();
			s.on((t) => { const m = Math.min(1, Math.max(0, (t - th) / (s.b + 0.2 - th))) * 3, i = Math.min(2, Math.floor(m)), f = m - i; /* the moon goes over the town three times; between two nights there is a little daylight */ const mx = m <= 0 ? 15.2 : i === 0 && f < 1 ? lerp(15.2, 34, f) : lerp(-34, 34, f), y = 9.6 - 13 * (Math.abs(mx) / 34) ** 3; r.at(t, { az: 0, x: lerp(-2.6, 0.3, seg(t, s.a - 2, sk + 1.5)), speed: 1 - seg(t, sk - 0.6, sk + 1), sunk: t < sk ? t - sk : 1.25 * (t - sk), moon: [mx, y], dawn: Math.max(0, 1 - Math.abs(mx) / 34 < 0.25 && m > 0 ? 1 - (1 - Math.abs(mx) / 34) / 0.25 : 0), k: seg(t, s.a, s.a + 1) } as any); s.orbit(0, 5.5, lerp(15.4, 14.2, seg(t, s.a, s.b)), [0.4, 1.75, 0]); });
		}
	},
	drying: {
		a: w('then somebody fished') - 0.4, b: w('years later a young') - 0.35,
		async make(s) {
			const r = RV.drying(); s.add(r.g); await RV.riverReady();
			s.on((t) => { r.at(t, { wet: 1 - 0.85 * seg(t, s.a, s.b + 1), k: seg(t, s.a, s.a + 1) } as any); s.orbit(lerp(-9, -3, seg(t, s.a - 1, s.b + 1)), 5, 14.2, [0, 1.05, 0]); });
		}
	},
	// thirty years later: the same page, in another hand. Then the old one is gone, and only the copy is left
	copy: {
		a: w('years later a young') - 0.4, b: w('and maybe you remember the two') - 0.35,
		async make(s) {
			const co = w('copied some of those'), lo = w('the notebook is lost'), r = (RV as any).copying(); s.add(r.g); await RV.riverReady(); await who(s, 'leibniz', { x: 1610, y: 420, w: 440, size: 50, in: s.a + 0.5, out: s.b - 0.5 });
			s.on((t) => { const m = 0.5 - 0.5 * Math.cos((Math.PI * (t - s.a)) / (s.b - s.a)); s.orbit(lerp(-9, -3, m), lerp(44, 48, m), lerp(15, 14.4, m), [0, 0.1, -0.75]); r.at(t, { k: seg(t, s.a, s.a + 1), write: key(t, [[co - 0.6, 0], [w('the paper suffered') + 0.4, 1]]), old: 1 - seg(t, lo - 0.1, lo + 2) }); });
		}
	}
};

void win;
