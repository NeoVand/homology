import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { dayPreprocess } from './src/lib/theme/preprocess.js';
import { katexPreprocess } from './src/lib/katex/preprocess.js';

const base = process.env.BASE_PATH ?? '';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	// KaTeX first: it turns \( … \) and \[ … \] in markup into prerendered HTML,
	// before Svelte ever sees the TeX braces.
	// Then every colour in the styles and the markup gets its day twin beside it.
	preprocess: [katexPreprocess(), dayPreprocess(), vitePreprocess()],
	kit: {
		adapter: adapter({
			pages: 'build',
			assets: 'build',
			fallback: '404.html',
			precompress: false,
			strict: true
		}),
		paths: {
			base,
			relative: true
		},
		prerender: {
			handleHttpError: 'fail',
			handleMissingId: 'warn'
		}
	},
	compilerOptions: {
		// the Persian pages isolate Latin runs with direction marks, on purpose
		warningFilter: (w) =>
			!['a11y_no_static_element_interactions', 'a11y_click_events_have_key_events', 'bidirectional_control_characters'].includes(w.code)
	}
};

export default config;
