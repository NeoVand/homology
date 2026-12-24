<script lang="ts">
	// The sense of rotation of an oriented triangle: three quarters of a circle
	// with an open arrowhead. Goes inside an <Svg>.
	let { x, y, r = 20, dir = 1, color = 'var(--violet)', width = 2 }: { x: number; y: number; r?: number; dir?: 1 | -1; color?: string; width?: number } = $props();

	// the arc starts lower right and leaves a gap at the bottom right, on the side it came from
	const d = $derived.by(() => {
		const at = (deg: number) => [x + r * Math.cos((deg * Math.PI) / 180), y - r * Math.sin((deg * Math.PI) / 180)];
		const [x0, y0] = at(dir > 0 ? -25 : 205);
		const deg = dir > 0 ? 250 : -70;
		const [x1, y1] = at(deg);
		// the direction of travel at the end, and the two barbs of the arrowhead
		const a = ((deg + dir * 82) * Math.PI) / 180;
		const u = [Math.cos(a), -Math.sin(a)];
		const s = Math.max(5.5, r * 0.34);
		const barb = (sg: number) => `${x1 - s * u[0] - sg * 0.72 * s * u[1]} ${y1 - s * u[1] + sg * 0.72 * s * u[0]}`;
		return `M ${x0} ${y0} A ${r} ${r} 0 1 ${dir > 0 ? 0 : 1} ${x1} ${y1} M ${barb(1)} L ${x1} ${y1} L ${barb(-1)}`;
	});
</script>

<path {d} style="stroke:{color}; stroke-width:{width}" />

<style>
	path {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
