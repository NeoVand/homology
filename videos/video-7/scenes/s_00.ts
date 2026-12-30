import { type Shot } from './kit';
import { house } from './house';
export const shots: Record<string, Shot> = {
	/* only for looking at the model */
	zhouse: { a: 0, b: 60, async make(s) { const H = await house(); s.add(H.g); s.on((t) => { s.orbit(0, 5.2, 15.6, [0, 1.75, 0], [0, 0]); H.at(t, { on: [0, 0, 1, 0, 0, 0, 1, 0, 0], wet: 0, lamps: 0.8 }); }); } },
	zhouse2: { a: 0, b: 60, async make(s) { const H = await house(); s.add(H.g); s.on((t) => { s.orbit(-28, 9, 9, [-1.6, 1.15, 0], [0, 0]); H.at(t, { on: [1, 1, 1, 1, 1, 1, 1, 1, 1], wet: 1, lamps: 1 }); }); } },
};
