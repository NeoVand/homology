// The surface y = (k₁x² + k₂z²)/2 near its lowest point (or pass) p = 0, whose
// normal there is the y-axis, and its slices by planes through the normal.

/** Height of the surface over the point (x, z) of the tangent plane. */
export const height = (k1: number, k2: number, x: number, z: number) => (k1 * x * x + k2 * z * z) / 2;

/** Euler's formula: the curvature of the slice in the direction at angle θ from the first principal direction. */
export const normalCurvature = (k1: number, k2: number, theta: number) => k1 * Math.cos(theta) ** 2 + k2 * Math.sin(theta) ** 2;

/** The circle that fits the slice best at p, as (s, y) in the slicing plane: centre (0, 1/k), one arc length σ from p. */
export function fittingCircle(k: number, sigma: number): [number, number] {
	if (Math.abs(k) < 1e-4) return [sigma, (k * sigma * sigma) / 2];
	return [Math.sin(k * sigma) / k, (1 - Math.cos(k * sigma)) / k];
}

export const shapes = {
	ball: [0.85, 0.85],
	egg: [1.1, 0.4],
	cylinder: [0.9, 0],
	saddle: [0.9, -0.75]
} as const;
export type Shape = keyof typeof shapes;
