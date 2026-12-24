// The scenes of the landing page move all the time, but not for nobody: when the
// reader has not touched anything for a while they come gently to rest.
export function pace(reduced: boolean, after = 45) {
	let last = performance.now();
	let m = reduced ? 0 : 1;
	const stir = () => (last = performance.now());
	const kinds = ['pointermove', 'pointerdown', 'scroll', 'keydown', 'touchstart'] as const;
	for (const k of kinds) window.addEventListener(k, stir, { passive: true });
	return {
		/** how fast time runs now: 1, or on its way to 0 */
		step(dt: number): number {
			if (reduced) return 0;
			const want = (performance.now() - last) / 1000 < after ? 1 : 0;
			m += (want - m) * (1 - Math.exp(-dt * (want > m ? 2.5 : 0.7)));
			if (!want && m < 0.002) m = 0;
			return m;
		},
		dispose() {
			for (const k of kinds) window.removeEventListener(k, stir);
		}
	};
}
