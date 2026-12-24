// Turning a scene by hand: a drag turns it, a throw keeps it going for a moment,
// and left alone it comes back to where it looks best.
export interface Turn {
	yaw: number;
	pitch: number;
	held: boolean;
	/** advance by dt; true while it is still moving */
	step(dt: number): boolean;
	dispose(): void;
}

export function turnable(canvas: HTMLCanvasElement, o: { back?: number; wait?: number; wake: () => void; pitch?: number }): Turn {
	const maxPitch = o.pitch ?? 0.9;
	let id = -1;
	let x = 0;
	let y = 0;
	let vx = 0;
	let vy = 0;
	let since = 99;
	const down = (e: PointerEvent) => {
		if (e.button !== 0 || id >= 0) return;
		id = e.pointerId;
		[x, y, vx, vy] = [e.clientX, e.clientY, 0, 0];
		s.held = true;
		canvas.setPointerCapture(id);
		canvas.style.cursor = 'grabbing';
		o.wake();
	};
	const move = (e: PointerEvent) => {
		if (e.pointerId !== id) return;
		const dx = (e.clientX - x) * 0.0075;
		const dy = (e.clientY - y) * 0.0075;
		[x, y] = [e.clientX, e.clientY];
		s.yaw += dx;
		s.pitch = Math.max(-maxPitch, Math.min(maxPitch, s.pitch + dy));
		vx = 0.6 * vx + 0.4 * dx * 60;
		vy = 0.6 * vy + 0.4 * dy * 60;
		o.wake();
	};
	const up = (e: PointerEvent) => {
		if (e.pointerId !== id) return;
		id = -1;
		since = 0;
		s.held = false;
		canvas.style.cursor = 'grab';
		o.wake();
	};
	canvas.style.cursor = 'grab';
	canvas.style.touchAction = 'pan-y';
	canvas.addEventListener('pointerdown', down);
	canvas.addEventListener('pointermove', move);
	canvas.addEventListener('pointerup', up);
	canvas.addEventListener('pointercancel', up);
	const s: Turn = {
		yaw: 0,
		pitch: 0,
		held: false,
		step(dt) {
			if (s.held) {
				vx *= Math.exp(-dt * 12);
				vy *= Math.exp(-dt * 12);
				return true;
			}
			since += dt;
			s.yaw += vx * dt;
			s.pitch = Math.max(-maxPitch, Math.min(maxPitch, s.pitch + vy * dt));
			vx *= Math.exp(-dt * 2.2);
			vy *= Math.exp(-dt * 2.2);
			if (o.back && since > (o.wait ?? 0.6)) {
				// home is the nearest full turn
				const home = Math.round(s.yaw / (2 * Math.PI)) * 2 * Math.PI;
				const k = 1 - Math.exp(-dt * o.back * Math.min(1, (since - (o.wait ?? 0.6)) * 1.5));
				s.yaw += (home - s.yaw) * k;
				s.pitch -= s.pitch * k;
				if (Math.abs(s.yaw - home) < 1e-4) s.yaw = 0;
				if (Math.abs(s.pitch) < 1e-4) s.pitch = 0;
			}
			return Math.abs(vx) + Math.abs(vy) > 1e-3 || (!!o.back && (s.yaw !== 0 || s.pitch !== 0));
		},
		dispose() {
			canvas.removeEventListener('pointerdown', down);
			canvas.removeEventListener('pointermove', move);
			canvas.removeEventListener('pointerup', up);
			canvas.removeEventListener('pointercancel', up);
		}
	};
	return s;
}
