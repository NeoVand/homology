// An animation loop for the flat (SVG) figures: it runs only while the figure is on screen.

/** Call `tick(dt)` once per frame (dt in seconds) while `el` can be seen. Returns a function that stops it. */
export function framesWhileVisible(el: Element, tick: (dt: number) => void): () => void {
	let raf = 0;
	let last = 0;
	const loop = (now: number) => {
		tick(Math.min(0.1, (now - last) / 1000));
		last = now;
		raf = requestAnimationFrame(loop);
	};
	const io = new IntersectionObserver((es) => {
		const seen = es[es.length - 1].isIntersecting;
		if (seen && !raf) {
			last = performance.now();
			raf = requestAnimationFrame(loop);
		} else if (!seen && raf) {
			cancelAnimationFrame(raf);
			raf = 0;
		}
	});
	io.observe(el);
	return () => {
		io.disconnect();
		cancelAnimationFrame(raf);
	};
}
