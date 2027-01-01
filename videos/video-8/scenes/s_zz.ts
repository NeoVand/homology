import { type Shot } from '../v1/eng';
import { THREE, seg, lerp } from './kit';
import { inside, step, turn, chain, HALF, star, edgeAt, type Kind } from './inside';
const mk = (k: Kind): Shot => ({ a: 0, b: 40, async make(s) { const I = inside(s), d = HALF[k], ST = star(k); s.on((t) => {
	// 0–10: look along one edge at the cubes around it; 10–40: fly
	const E = edgeAt(k); if (t < 10) { const cam = chain(E, turn(0.16, 0.12), step(k, 2, 1.35)); I.at(t, k, 1, cam, { cen: ST, pane: ST.map((_, i) => seg(t, 1 + i, 1.6 + i)) }); }
	else { const x = (0.32 * (t - 10)) % (2 * d), cam = chain(step(k, 2, -x), step(k, 0, 0.10 * Math.sin(0.5 * t)), step(k, 1, 0.08 * Math.sin(0.37 * t)), turn(0.25 * Math.sin(0.3 * t), 0.35 * Math.sin(0.23 * t))); const hd = chain(cam, turn(-0.25 * Math.sin(0.3 * t), -0.35 * Math.sin(0.23 * t)), step(k, 2, 0.55)); I.at(t, k, 1, cam, { lamp: chain(cam, step(k, 2, -0.9)), head: hd, headK: k === 'ball' ? 1 : 0 }); }
	if (location.search.includes("dbg")) I.u.px.value = -0.002; void lerp; void THREE; }); } });
export const shots: Record<string, Shot> = { zflat: mk('flat'), zhyp: mk('hyp'), zball: mk('ball') };
