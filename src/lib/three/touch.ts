// Things in a 3D picture that can be pressed, dragged and reached with the keyboard. Each has an invisible button
// that the picture keeps over it, so that hands, mice, keys and screen readers all find it, and the page still
// scrolls wherever there is nothing to take hold of.
import * as THREE from 'three';
import type { SceneContext } from '$lib/components/three/Scene3D.svelte';
import { clamp } from './motion';

export interface TouchOptions {
	label: string;
	press?: () => void;
	/** the pointer, in pixels of the picture; `start` says that it has just come down */
	drag?: (x: number, y: number, start: boolean) => void;
	drop?: () => void;
	/** arrow keys, one step each */
	key?: (dx: number, dy: number) => void;
	/** what it says of itself as a slider */
	value?: () => { now: number; min: number; max: number; text?: string };
	/** which way the page may still be scrolled from here: a thing that is only dragged sideways leaves the page free */
	scroll?: 'pan-y' | 'none';
	round?: boolean;
}

export class Touch {
	el: HTMLButtonElement;
	/** the reader points at it, or has reached it with the keyboard */
	hot = false;
	held = false;
	private shown = '';

	constructor(
		private ctx: SceneContext,
		private o: TouchOptions
	) {
		const el = (this.el = document.createElement('button'));
		el.type = 'button';
		el.className = 'touch3d' + (o.round ? ' round' : '') + (o.drag ? ' drag' : '');
		el.setAttribute('aria-label', o.label);
		if (o.value) el.setAttribute('role', 'slider');
		el.style.touchAction = o.drag ? (o.scroll ?? 'none') : 'manipulation';
		el.style.display = 'none';
		const warm = (on: boolean) => () => {
			this.hot = on;
			ctx.invalidate();
		};
		el.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && warm(true)());
		el.addEventListener('pointerleave', warm(false));
		el.addEventListener('focus', () => el.matches(':focus-visible') && warm(true)());
		el.addEventListener('blur', warm(false));
		let from: [number, number] | null = null;
		let moved = false;
		const at = (e: PointerEvent): [number, number] => {
			const r = ctx.container.getBoundingClientRect();
			return [e.clientX - r.left, e.clientY - r.top];
		};
		el.addEventListener('pointerdown', (e) => {
			if (e.button || !o.drag) return;
			el.setPointerCapture(e.pointerId);
			from = at(e);
			moved = false;
			this.held = true;
			o.drag(...from, true);
			ctx.invalidate();
		});
		el.addEventListener('pointermove', (e) => {
			if (!from) return;
			const p = at(e);
			if (Math.hypot(p[0] - from[0], p[1] - from[1]) > 4) moved = true;
			o.drag!(...p, false);
			ctx.invalidate();
		});
		const end = () => {
			if (!from) return;
			from = null;
			this.held = false;
			o.drop?.();
			ctx.invalidate();
		};
		el.addEventListener('pointerup', end);
		el.addEventListener('pointercancel', end);
		el.addEventListener('lostpointercapture', end);
		el.addEventListener('click', () => {
			if (moved) return void (moved = false);
			o.press?.();
			ctx.invalidate();
		});
		el.addEventListener('keydown', (e) => {
			const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
			if (!step || !o.key) return;
			e.preventDefault();
			o.key(step[0], step[1]);
			ctx.invalidate();
		});
		ctx.container.append(el);
	}
	/** Lay it over the thing: its middle and its size, in pixels; not there at all when it is off. */
	place(x: number, y: number, w: number, h: number, on = true) {
		const now = on ? `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(0)} ${h.toFixed(0)}` : '';
		if (now !== this.shown) {
			this.shown = now;
			const s = this.el.style;
			s.display = on ? '' : 'none';
			if (!on) this.hot = false;
			s.width = `${w.toFixed(0)}px`;
			s.height = `${h.toFixed(0)}px`;
			s.transform = `translate(${(x - w / 2).toFixed(1)}px, ${(y - h / 2).toFixed(1)}px)`;
		}
		const v = this.o.value?.();
		if (v) {
			this.el.setAttribute('aria-valuemin', String(v.min));
			this.el.setAttribute('aria-valuemax', String(v.max));
			this.el.setAttribute('aria-valuenow', String(v.now));
			if (v.text) this.el.setAttribute('aria-valuetext', v.text);
		}
		return this;
	}
	/** Lay it over a point of a thing, with a size in the picture's own units (and at least `least` pixels). */
	over(thing: THREE.Object3D, w: number, h: number, on = true, least = 30, at = new THREE.Vector3()) {
		thing.updateWorldMatrix(true, false);
		const p = this.ctx.project(thing.localToWorld(at.clone()));
		const k = pixels(this.ctx, thing.getWorldPosition(new THREE.Vector3()));
		return this.place(p.x, p.y, Math.max(least, w * k), Math.max(least, h * k), on && !p.behind);
	}
	name(label: string) {
		if (this.el.getAttribute('aria-label') !== label) this.el.setAttribute('aria-label', label);
		return this;
	}
	remove() {
		this.el.remove();
	}
}

/** How many pixels one unit of length has at the point p. */
export function pixels({ camera, container }: SceneContext, p: THREE.Vector3) {
	const depth = p.clone().applyMatrix4(camera.matrixWorldInverse).z;
	return container.clientHeight / (2 * Math.max(0.01, -depth) * Math.tan((camera.fov * Math.PI) / 360));
}

/** The point of a plane that lies under the pointer (in pixels of the picture), or null where it looks past it. */
export function onPlane({ camera, container }: SceneContext, x: number, y: number, plane: THREE.Plane): THREE.Vector3 | null {
	const ray = new THREE.Raycaster();
	ray.setFromCamera(new THREE.Vector2((x / container.clientWidth) * 2 - 1, 1 - (y / container.clientHeight) * 2), camera);
	return ray.ray.intersectPlane(plane, new THREE.Vector3());
}

export interface View {
	/** what has to be seen: its middle, its width and its height */
	x?: number;
	y?: number;
	w: number;
	h: number;
	/** from how far above one looks, and from the side, in degrees */
	up?: number;
	side?: number;
}
/** Put the camera where the whole of `v` is seen, whatever the shape of the picture. */
export function frame({ camera }: SceneContext, v: View) {
	const half = Math.tan((camera.fov * Math.PI) / 360);
	const d = Math.max(v.h / 2 / half, v.w / 2 / (half * camera.aspect));
	const [a, b] = [((v.up ?? 0) * Math.PI) / 180, ((v.side ?? 0) * Math.PI) / 180];
	camera.position.set((v.x ?? 0) + d * Math.cos(a) * Math.sin(b), (v.y ?? 0) + d * Math.sin(a), d * Math.cos(a) * Math.cos(b));
	camera.lookAt(v.x ?? 0, v.y ?? 0, 0);
	camera.updateMatrixWorld();
	// a depth that is not wasted on the empty space before and behind the things, so that sides that lie close
	// together are still told apart
	[camera.near, camera.far] = [d * 0.2, d * 4];
	camera.updateProjectionMatrix();
}

/**
 * Put the camera as near as it can go with all of these points still in the picture, seen from the side `side` and
 * from `up` above (in degrees). The margins, in pixels, are for what stands round the points: names, haloes.
 */
export function fit({ camera, container }: SceneContext, points: THREE.Vector3[], o: { up?: number; side?: number; left?: number; right?: number; top?: number; bottom?: number } = {}) {
	const [a, b] = [((o.up ?? 0) * Math.PI) / 180, ((o.side ?? 0) * Math.PI) / 180];
	const [sa, ca, sb, cb] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b)];
	const half = Math.tan((camera.fov * Math.PI) / 360);
	const [W, H] = [Math.max(1, container.clientWidth), Math.max(1, container.clientHeight)];
	const room = (pad: number, size: number, k: number) => k * Math.max(0.2, 1 - (2 * pad) / size);
	const [x0, x1] = [room(o.left ?? 12, W, half * camera.aspect), room(o.right ?? 12, W, half * camera.aspect)];
	const [y0, y1] = [room(o.bottom ?? 12, H, half), room(o.top ?? 12, H, half)];
	let [l, r, d, u, front] = [Infinity, -Infinity, Infinity, -Infinity, -Infinity];
	for (const p of points) {
		// how far it is to the right, how far up, and how far towards the camera
		const [x, y, z] = [p.x * cb - p.z * sb, p.y * ca - (p.x * sb + p.z * cb) * sa, p.y * sa + (p.x * sb + p.z * cb) * ca];
		l = Math.min(l, x - x0 * z);
		r = Math.max(r, x + x1 * z);
		d = Math.min(d, y - y0 * z);
		u = Math.max(u, y + y1 * z);
		front = Math.max(front, z);
	}
	const far = Math.max((r - l) / (x0 + x1), (u - d) / (y0 + y1), front + 0.5);
	const [X, Y] = [(l + r + (x0 - x1) * far) / 2, (d + u + (y0 - y1) * far) / 2];
	const at = new THREE.Vector3(X * cb - Y * sa * sb, Y * ca, -X * sb - Y * sa * cb);
	camera.position.set(at.x + far * ca * sb, at.y + far * sa, at.z + far * ca * cb);
	camera.lookAt(at);
	camera.updateMatrixWorld();
	[camera.near, camera.far] = [Math.max(0.05, 0.4 * (far - front)), far * 4];
	camera.updateProjectionMatrix();
	return far;
}

/** A place for the camera on the way from one to another: each is set by its own call, and k goes from 0 to 1. */
export function between({ camera }: SceneContext, k: number, first: () => void, second: () => void) {
	if (k < 1) first();
	if (k <= 0) return;
	const [p, q, near, far] = [camera.position.clone(), camera.quaternion.clone(), camera.near, camera.far];
	second();
	if (k >= 1) return;
	camera.position.lerp(p, 1 - k);
	camera.quaternion.slerp(q, 1 - k);
	[camera.near, camera.far] = [Math.min(camera.near, near), Math.max(camera.far, far)];
	camera.updateMatrixWorld();
	camera.updateProjectionMatrix();
}

/** Turning a thing by dragging anywhere in the picture: `side` and `up` in radians, `up` within its limits. */
export function turnable(ctx: SceneContext, o: { side?: number; up?: number; low?: number; high?: number; reach?: number; on?: () => boolean }) {
	const { canvas, invalidate } = ctx;
	const now = { side: o.side ?? 0, up: o.up ?? 0, held: false };
	const home = { ...now };
	let last: [number, number] | null = null;
	const on = () => o.on?.() ?? true;
	const down = (e: PointerEvent) => {
		if (e.button || !on()) return;
		last = [e.clientX, e.clientY];
		canvas.setPointerCapture(e.pointerId);
	};
	const move = (e: PointerEvent) => {
		if (!last) return;
		now.held = true;
		const k = 0.0085;
		now.side = clamp(now.side + k * (e.clientX - last[0]), home.side - (o.reach ?? Infinity), home.side + (o.reach ?? Infinity));
		now.up = clamp(now.up + k * (e.clientY - last[1]), o.low ?? -1.3, o.high ?? 1.3);
		last = [e.clientX, e.clientY];
		invalidate();
	};
	const end = () => {
		last = null;
		now.held = false;
	};
	canvas.style.touchAction = 'pan-y';
	canvas.addEventListener('pointerdown', down);
	canvas.addEventListener('pointermove', move);
	canvas.addEventListener('pointerup', end);
	canvas.addEventListener('pointercancel', end);
	return Object.assign(now, { cursor: () => (canvas.style.cursor = on() ? 'grab' : '') });
}

/** Change the picture for another one: what is there goes out, `change` is called in the dark, and the new one comes in. */
export function change(ctx: SceneContext, swap: () => void) {
	const layers = [ctx.canvas, ...ctx.container.querySelectorAll<HTMLElement>('.labels')];
	if (ctx.reducedMotion) {
		swap();
		ctx.invalidate();
		return;
	}
	for (const el of layers) el.getAnimations().forEach((a) => a.id === 'change' && a.cancel());
	const go = (from: number, to: number, duration: number) => {
		for (const el of layers) {
			const a = el.animate([{ opacity: from }, { opacity: to }], { duration, easing: 'ease', fill: to ? 'none' : 'forwards' });
			a.id = 'change';
			if (el === ctx.canvas && !to)
				a.onfinish = () => {
					swap();
					ctx.invalidate();
					// one frame later the new picture is on the canvas
					requestAnimationFrame(() => requestAnimationFrame(() => {
						a.cancel();
						for (const x of layers) x.getAnimations().forEach((b) => b.id === 'change' && b.cancel());
						go(0, 1, 420);
					}));
				};
		}
	};
	go(1, 0, 220);
}
