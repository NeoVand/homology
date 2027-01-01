import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [sveltekit()],
	cacheDir: '/tmp/claude-0/s/522685247607/scratchpad/film/.vite-v1',
	optimizeDeps: { include: ['three', 'three/addons/lines/LineSegments2.js', 'three/addons/lines/LineSegmentsGeometry.js', 'three/addons/lines/LineMaterial.js', 'katex'] },
	server: { fs: { strict: false }, hmr: false },
	build: {
		target: 'es2022',
		// chapters carry their prerendered math (HTML + MathML for screen readers) in JS
		chunkSizeWarningLimit: 3200
	},
	test: {
		include: ['src/**/*.test.ts'],
		environment: 'node',
		css: { include: [/app\.css/] } // the test of the theme reads the palette in it
	}
});
