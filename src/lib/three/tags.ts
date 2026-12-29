// Names in a 3D picture that can come and go softly, and that keep to a point of a thing wherever it moves.
import * as THREE from 'three';
import type { LabelHandle, SceneContext } from '$lib/components/three/Scene3D.svelte';
import { tex } from '$lib/katex/render';
import { clamp } from './motion';

export interface TagOptions {
	/** in rem */
	size?: number;
	/** a CSS colour */
	color?: string;
	/** plain words instead of a formula */
	words?: boolean;
	/** a soft patch of night (or paper) behind it, where it stands among lines */
	plate?: boolean;
}

export class Tag {
	h: LabelHandle;
	private inner: HTMLSpanElement;
	private last = '';
	private src = '';

	constructor(ctx: SceneContext, src: string, private o: TagOptions = {}) {
		this.h = ctx.label(new THREE.Vector3(), '');
		this.inner = document.createElement('span');
		this.inner.style.cssText = `display:inline-block;font-size:${o.size ?? 1}rem;color:${o.color ?? 'var(--ink-bright)'}`;
		// (as wide as before: what stands beside it need not know)
		if (o.plate) this.inner.style.cssText += ';padding:0.35em 0.6em;margin:-0.35em -0.6em;background:radial-gradient(closest-side, color-mix(in srgb, var(--day, #fffdf7) var(--night, #0a1122) 86%, transparent) 35%, transparent)';
		this.h.el.append(this.inner);
		this.write(src);
	}
	write(src: string) {
		if (src === this.src) return this;
		this.src = src;
		if (this.o.words) this.inner.textContent = src;
		else this.inner.innerHTML = tex(src);
		return this;
	}
	paint(color: string) {
		this.inner.style.color = color;
		return this;
	}
	/** How much of it is there; it may also stand a few pixels beside its point, and be a little larger or smaller. */
	show(k: number, dx = 0, dy = 0, scale = 1) {
		const now = `${clamp(k).toFixed(3)} ${dx.toFixed(1)} ${dy.toFixed(1)} ${scale.toFixed(3)}`;
		if (now === this.last) return this;
		this.last = now;
		this.inner.style.opacity = clamp(k).toFixed(3);
		this.inner.style.transform = dx || dy || scale !== 1 ? `translate(${dx}px, ${dy}px) scale(${scale})` : '';
		return this;
	}
	/** Put it at the point `at` of a thing (in the thing's own coordinates), or of the scene. */
	pin(at: THREE.Vector3, thing?: THREE.Object3D) {
		this.h.position.copy(at);
		if (thing) {
			thing.updateWorldMatrix(true, false);
			thing.localToWorld(this.h.position);
		}
		return this;
	}
}
