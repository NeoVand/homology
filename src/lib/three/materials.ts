// The book's 3D look: iridescent "thin-film" glass surfaces with fine
// parametric grid lines, glowing gold curves, and soft luminous points.
//
// By day the same things are made of other stuff: the glass is mother-of-pearl, the curves are
// lacquer lit from above, and light that was added to the dark becomes a faint wash of colour on the
// paper. A material is made for the edition the reader is in; Scene3D builds a scene again when the
// reader changes over, so a figure only has to take its colours from color() and shaderColor(), and
// its glows from glowBlending() and glowOpacity().
import * as THREE from 'three';
import { now, theme } from '$lib/theme';
import { dayText } from '$lib/theme/twin.js';
import { GAP_LAYER, gapGLSL, gapVertexGLSL, type Gaps } from './gaps';

/** The semantic palette, mirrored from app.css. */
export const palette = {
	gold: 0xf3c46c, // a touch richer than the CSS gold so 3D cycles stand out on iridescent glass
	goldDeep: 0xd8b26e,
	goldPale: 0xfff1d0,
	goldBright: 0xf4d79c,
	teal: 0x5fd6cf,
	violet: 0xa493ff,
	rose: 0xf28db6,
	blue: 0x74a9ff,
	green: 0x84d9a2,
	amber: 0xf4b55f,
	red: 0xff7f7f,
	ivory: 0xfbf6e8,
	ink: 0x0c1222
} as const;

export type PaletteName = keyof typeof palette;

/** the same by day: a little lighter than the ink of the page, because shading darkens them */
const dayPalette: Record<PaletteName, number> = {
	gold: 0xc4850f,
	goldDeep: 0xa87a2c,
	goldPale: 0x6b4708,
	goldBright: 0xb0730a,
	teal: 0x0d938b,
	violet: 0x6d53e6,
	rose: 0xd4337f,
	blue: 0x2f6fe0,
	green: 0x2b9156,
	amber: 0xc96a0c,
	red: 0xd43c3c,
	ivory: 0x232a4a,
	ink: 0xfdfbf6
};

/** The definition a shader tests (#ifdef DAY) to shade for paper instead of the night. */
export const dayDefine = (): Record<string, string> => (theme.day ? { DAY: '' } : {});
/** How a glow meets what is behind it: added to the night, laid thinly over the paper. */
export const glowBlending = (): THREE.Blending => (theme.day ? THREE.NormalBlending : THREE.AdditiveBlending);
export const glowOpacity = (night: number, day = night * 0.45): number => (theme.day ? day : night);
/** A colour that fades away as k goes from 1 to 0, for vertex colours: into the dark, or into the paper. */
export function faded(c: THREE.Color, k: number, out = new THREE.Color()): THREE.Color {
	return theme.day ? out.set(0xfbf7ee).lerp(c, k) : out.copy(c).multiplyScalar(k);
}

/**
 * A colour for three.js's built-in materials (MeshBasicMaterial, SpriteMaterial,
 * PointsMaterial…). three.js stores colours in linear space and converts them back
 * to sRGB when it draws, so these come out exactly as the CSS palette. Every colour is
 * given as it looks at night; by day its twin comes back (see $lib/theme).
 */
export function color(c: PaletteName | number | string): THREE.Color {
	if (typeof c === 'string' && c in palette) return new THREE.Color((theme.day ? dayPalette : palette)[c as PaletteName]);
	if (typeof c === 'number') c = '#' + c.toString(16).padStart(6, '0');
	return new THREE.Color(now(c));
}

/**
 * A colour for the book's custom ShaderMaterials (iridescent surfaces, glow tubes).
 * Those shaders write display (sRGB) values directly, so uniforms must hold sRGB
 * numbers — otherwise every palette colour renders darker and more saturated.
 */
export function shaderColor(c: PaletteName | number | string): THREE.Color {
	return color(c).convertLinearToSRGB();
}

/**
 * The daylight body of a glass surface, for shaders that draw one of their own: mother-of-pearl, washed
 * with the film's colours, deeper towards the edge, with a cool shade away from the light (diff: 0–1).
 */
export const pearlGLSL = /* glsl */ `
	vec3 pearl(vec3 sheen, float ndv, float diff, float wash) {
		vec3 shade = mix(vec3(0.7, 0.73, 0.88), vec3(1.0), smoothstep(0.05, 0.95, diff));
		vec3 c = mix(vec3(0.97, 0.975, 1.0), sheen, wash) * shade;
		return mix(c, sheen * vec3(0.6, 0.58, 0.72), 0.75 * pow(1.0 - ndv, 2.6));
	}
`;

/**
 * Lines whose vertex colours carry how strong they are: a colour times a strength from 0 to 1. By night they
 * are added to the dark, so that strength 0 is nothing; by day the strength is how much ink there is.
 */
export function streakMaterial(opacity = 1): THREE.LineBasicMaterial {
	const m = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity, depthWrite: false, blending: glowBlending() });
	if (theme.day)
		m.onBeforeCompile = (s) => {
			s.fragmentShader = s.fragmentShader.replace(
				'#include <color_fragment>',
				`float ink = max(vColor.r, max(vColor.g, vColor.b));
				diffuseColor = vec4(vColor.rgb / max(ink, 1e-4) * 0.5, diffuseColor.a * min(1.0, 1.9 * ink));`
			);
		};
	return m;
}

// ── iridescent surface ─────────────────────────────────────────────────────

// A smooth, time-varying bump field used to "knead" surfaces on the GPU
// (shape-of-a-question), plus one Gaussian "pull" the reader controls with the
// pointer. Their gradient tilts the normals to match.
const wobbleGLSL = /* glsl */ `
	uniform float uWobble;
	uniform float uWobbleT;
	uniform vec3 uPoke;
	uniform float uPokeAmp;
	uniform float uPokeR;
	float wobble(vec3 p, float t) {
		return 0.42 * sin(1.7 * p.x + 0.9 * t) * cos(1.3 * p.y - 0.6 * t)
			+ 0.3 * sin(2.3 * p.z + 1.1 * p.y + 0.7 * t)
			+ 0.18 * sin(3.1 * p.x - 2.2 * p.z + 1.3 * t)
			+ 0.12 * cos(4.2 * p.y + 2.9 * p.z - 0.8 * t);
	}
	vec3 wobbleGrad(vec3 p, float t) {
		float a = 1.7 * p.x + 0.9 * t;
		float b = 1.3 * p.y - 0.6 * t;
		float c = 2.3 * p.z + 1.1 * p.y + 0.7 * t;
		float d = 3.1 * p.x - 2.2 * p.z + 1.3 * t;
		float e = 4.2 * p.y + 2.9 * p.z - 0.8 * t;
		return vec3(
			0.714 * cos(a) * cos(b) + 0.558 * cos(d),
			-0.546 * sin(a) * sin(b) + 0.33 * cos(c) - 0.504 * sin(e),
			0.69 * cos(c) - 0.396 * cos(d) - 0.348 * sin(e)
		);
	}
`;

// A deformation computed elsewhere (a simulation): per (u, v), how far the
// surface has moved (uDisp) and how its normal has turned (uDispN), one texel
// per simulated particle; the GPU interpolates between them.
const dispGLSL = /* glsl */ `
	uniform sampler2D uDisp;
	uniform sampler2D uDispN;
	uniform vec2 uDispRes;
`;

const iridescentVertex = /* glsl */ `
	varying vec3 vNormal;
	varying vec3 vWorldPos;
	varying vec3 vObj;
	varying vec2 vUv;
	#include <common>
	#include <clipping_planes_pars_vertex>
	#ifdef WOBBLE
	${wobbleGLSL}
	#endif
	#ifdef DISP_TEX
	${dispGLSL}
	#endif
	void main() {
		vUv = uv;
		vec3 pos = position;
		vec3 nrm = normal;
		#ifdef WOBBLE
		float s = uWobble * wobble(position, uWobbleT);
		vec3 gr = uWobble * wobbleGrad(position, uWobbleT);
		vec3 dp = position - uPoke;
		float g = uPokeAmp * exp(-dot(dp, dp) / (uPokeR * uPokeR));
		s += g;
		gr -= (2.0 * g / (uPokeR * uPokeR)) * dp;
		pos += normal * s;
		nrm = normalize(normal - (gr - dot(gr, normal) * normal));
		#endif
		#ifdef DISP_TEX
		{
			// texel i sits at u = i / width: sample at its centre
			vec2 tc = uv + 0.5 / uDispRes;
			pos += texture2D(uDisp, tc).xyz;
			nrm = normalize(nrm + texture2D(uDispN, tc).xyz);
		}
		#endif
		vObj = pos;
		vec4 wp = modelMatrix * vec4(pos, 1.0);
		vWorldPos = wp.xyz;
		vNormal = normalize(mat3(modelMatrix) * nrm);
		vec4 mvPosition = viewMatrix * wp;
		gl_Position = projectionMatrix * mvPosition;
		#include <clipping_planes_vertex>
	}
`;

const iridescentFragment = /* glsl */ `
	uniform float uTime;
	uniform float uOpacity;
	uniform float uFade;
	uniform vec2 uGrid;
	uniform float uGridStrength;
	uniform vec3 uGridColor;
	uniform float uFilm;
	uniform float uHue;
	uniform vec3 uTint;
	uniform float uTintMix;
	uniform float uRim;
	uniform float uBrightness;
	uniform vec2 uSheen; // how strong the film's colours are face on, and how much more towards the edge
	uniform vec3 uHighlightColor;
	uniform vec4 uHighlightRect; // (u0, u1, v0, v1) in uv space; highlight band(s)
	uniform float uHighlight;
	uniform float uInnerBrightness;
	uniform vec3 uInnerTint;
	uniform float uInnerTintMix;
	#ifdef IMPLICIT_GRID
	uniform float uCentres[5];
	uniform int uCount;
	uniform float uR;
	#endif
	#ifdef CUTS
	uniform vec4 uCut0;
	uniform vec4 uCut1;
	#endif
	varying vec3 vNormal;
	varying vec3 vWorldPos;
	varying vec3 vObj;
	varying vec2 vUv;
	#include <common>
	#include <clipping_planes_pars_fragment>
	${pearlGLSL}

	// cosine palette tuned to a cyan → violet → rose → gold thin-film sheen
	vec3 film(float t) {
		return 0.52 + 0.48 * cos(6.28318 * (t + vec3(0.02, 0.36, 0.62)));
	}
	// anti-aliased grid line for a coordinate x measured in cells, of screen width w
	float line(float x, float w) {
		float d = abs(fract(x - 0.5) - 0.5) / max(w, 1e-4);
		return (1.0 - smoothstep(0.0, 1.2, d)) * (1.0 - smoothstep(0.25, 0.5, w));
	}
	float gridLine(float coord, float n) {
		if (n <= 0.0) return 0.0;
		float x = coord * n;
		return line(x, fwidth(x));
	}
	void main() {
		#include <clipping_planes_fragment>
		#ifdef CUTS
		if (distance(vObj, uCut0.xyz) < uCut0.w || distance(vObj, uCut1.xyz) < uCut1.w) discard;
		#endif
		// the geometry is oriented outward (see orientOutward), so back faces are the inner side
		bool outer = gl_FrontFacing;
		vec3 N = normalize(vNormal);
		if (!outer) N = -N;
		#if defined(DAY) && defined(INSIDE)
		// (three.js turns front and back round for BackSide, so here the inner side calls itself the front)
		outer = false;
		N = -N;
		#endif
		vec3 V = normalize(cameraPosition - vWorldPos);
		float ndv = clamp(dot(N, V), 0.0, 1.0);
		float fres = pow(1.0 - ndv, 2.2);

		// thin-film interference: hue drifts with viewing angle and a slow shimmer
		float phase = uHue + uFilm * (1.0 - ndv) * 0.9 + 0.06 * sin(vWorldPos.y * 1.7 + vWorldPos.x * 0.9 + uTime * 0.25);
		vec3 sheen = film(phase);

		vec3 L1 = normalize(vec3(0.45, 0.85, 0.55));
		vec3 L2 = normalize(vec3(-0.75, 0.15, -0.45));
		float diff = 0.5 + 0.5 * dot(N, L1);
		float spec = pow(max(dot(N, normalize(L1 + V)), 0.0), 70.0);
		float spec2 = pow(max(dot(N, normalize(L2 + V)), 0.0), 24.0);

		#ifdef DAY
		// from inside, the light comes through the shell: hardly any shade there
		if (!outer) diff = mix(diff, 1.0, 0.65);
		// mother-of-pearl: a pale body with the film's colours washed into it, deeper towards the edge,
		// where one looks through more of it, and a cool shade on the side away from the light
		vec3 shade = mix(vec3(0.7, 0.73, 0.88), vec3(1.0), smoothstep(0.05, 0.95, diff));
		// (under a tint the film stays quiet: blue glass with a rose sheen would be mud)
		vec3 col = pearl(sheen, ndv, diff, (0.2 + 0.16 * uRim) * (1.0 - 0.85 * uTintMix));
		// a tint is stained glass with the light coming through: brighter than the ink of the same name
		vec3 glass = uTint / mix(1.0, max(uTint.r, max(uTint.g, uTint.b)), 0.6);
		col = mix(col, mix(vec3(1.0), glass, 0.5) * shade, uTintMix * (1.0 - 0.4 * fres));
		#else
		vec3 deep = vec3(0.05, 0.08, 0.2);
		vec3 body = mix(deep, vec3(0.16, 0.22, 0.52), diff);
		vec3 col = body * (0.55 + 0.45 * diff);
		col += sheen * (uSheen.x + uSheen.y * fres) * 0.85;
		col += vec3(1.0, 0.96, 0.88) * spec * 0.85;
		col += sheen * spec2 * 0.35;
		col = mix(col, uTint * (0.35 + 0.75 * diff) + sheen * 0.15 * fres, uTintMix);
		#endif

		// highlight band in uv space (used to paint regions on surfaces)
		if (uHighlight > 0.0) {
			float inU = step(uHighlightRect.x, vUv.x) * step(vUv.x, uHighlightRect.y);
			float inV = step(uHighlightRect.z, vUv.y) * step(vUv.y, uHighlightRect.w);
			#ifdef DAY
			col = mix(col, mix(vec3(1.0), uHighlightColor, 0.72) * shade, uHighlight * inU * inV * 0.85);
			#else
			col = mix(col, uHighlightColor * (0.5 + 0.6 * diff) + vec3(0.15) * fres, uHighlight * inU * inV * 0.8);
			#endif
		}

		#ifdef IMPLICIT_GRID
		// implicit surfaces have no (u, v): use the angle around the nearest hole and
		// the angle around the tube, with derivatives immune to the atan branch cut
		float cx = 0.0;
		float best = 1e9;
		for (int i = 0; i < 5; i++) {
			if (i >= uCount) break;
			float dd = abs(vObj.x - uCentres[i]);
			if (dd < best) { best = dd; cx = uCentres[i]; }
		}
		vec2 q = vec2(vObj.x - cx, vObj.z);
		float rho = length(q);
		float th = atan(q.y, q.x) / 6.28318;
		float th2 = atan(-q.y, -q.x) / 6.28318;
		float ph = atan(vObj.y, rho - uR) / 6.28318;
		float ph2 = atan(-vObj.y, -(rho - uR)) / 6.28318;
		float g = max(
			line(th * uGrid.x, min(fwidth(th), fwidth(th2)) * uGrid.x),
			line(ph * uGrid.y, min(fwidth(ph), fwidth(ph2)) * uGrid.y)
		);
		#else
		float g = max(gridLine(vUv.x, uGrid.x), gridLine(vUv.y, uGrid.y));
		#endif
		#ifdef DAY
		col = mix(col, uGridColor, clamp(g * uGridStrength * (0.95 + 0.3 * fres), 0.0, 1.0));
		col += (1.0 - col) * (0.85 * spec + 0.25 * spec2);
		// dimmed is closer to the paper
		col = 1.0 - (1.0 - col) * uBrightness;
		if (!outer) col = mix(col, uInnerTint * shade, uInnerTintMix) * mix(1.0, uInnerBrightness, 0.42);
		#else
		col += uGridColor * g * uGridStrength * (0.55 + 0.45 * fres);

		col += vec3(0.55, 0.78, 1.0) * pow(fres, 3.0) * uRim;
		col *= uBrightness;

		// the inner side (seen through a cut or an open end) is darker and cooler
		if (!outer) col = mix(col, uInnerTint * (0.35 + 0.75 * diff) + sheen * 0.15 * fres, uInnerTintMix) * uInnerBrightness;
		#endif

		float alpha = clamp(mix(uOpacity, 1.0, fres * 0.55) + g * uGridStrength * 0.25, 0.0, 1.0) * uFade;
		#ifndef DAY
		col *= mix(0.4, 1.0, uFade);
		#endif
		gl_FragColor = vec4(col, alpha);
	}
`;

// Depth only: lays down the nearest layer of a glass surface so that its colour
// pass draws that layer alone (no sorting artefacts where a surface overlaps itself).
const prepassFragment = /* glsl */ `
	#ifdef CUTS
	uniform vec4 uCut0;
	uniform vec4 uCut1;
	#endif
	varying vec3 vObj;
	#include <common>
	#include <clipping_planes_pars_fragment>
	void main() {
		#include <clipping_planes_fragment>
		#ifdef CUTS
		if (distance(vObj, uCut0.xyz) < uCut0.w || distance(vObj, uCut1.xyz) < uCut1.w) discard;
		#endif
		gl_FragColor = vec4(1.0);
	}
`;

export interface IridescentOptions {
	opacity?: number;
	/** grid line counts along u and v (0 disables) */
	grid?: [number, number];
	gridStrength?: number;
	gridColor?: PaletteName | number | string;
	/** how strongly hue varies with angle */
	film?: number;
	/** base hue offset 0–1 */
	hue?: number;
	/** optionally tint the surface towards a colour (0–1) */
	tint?: PaletteName | number | string;
	tintMix?: number;
	rim?: number;
	brightness?: number;
	/** at night: how strong the film's colours are where the glass faces the reader, and how much is added
	 *  towards its edge (default [0.28, 0.72]). A flat pane seen from the side turns chalky with that much:
	 *  give it [0.2, 0.26]. */
	sheen?: [number, number];
	side?: THREE.Side;
	depthWrite?: boolean;
	clippingPlanes?: THREE.Plane[];
	/** knead the surface on the GPU: uniforms uWobble (amplitude) and uWobbleT (time),
	 *  plus one pull uPoke (centre, object space), uPokeAmp and uPokeR (radius) */
	wobble?: boolean;
	/** a deformation from textures over (u, v): uDisp (displacement), uDispN (change
	 *  of normal), uDispRes (their size); see elasticTorus.ts */
	displacement?: boolean;
	/** grid lines for implicit surfaces without (u, v): around these hole centres (x) */
	implicitGrid?: { centres: number[]; R: number };
	/** allow two round holes to be cut (uniforms uCut0, uCut1 = centre xyz, radius) */
	cuts?: boolean;
	/** how the inner side looks where it shows (only meaningful for oriented geometry) */
	inner?: { brightness?: number; tint?: PaletteName | number | string; tintMix?: number };
}

export function iridescent(o: IridescentOptions = {}): THREE.ShaderMaterial {
	const transparent = (o.opacity ?? 0.92) < 1;
	const defines: Record<string, string> = dayDefine();
	if (o.side === THREE.BackSide) defines.INSIDE = '';
	const uniforms: Record<string, THREE.IUniform> = {
		uTime: { value: 0 },
		uOpacity: { value: o.opacity ?? 0.92 },
		uFade: { value: 1 },
		uGrid: { value: new THREE.Vector2(...(o.grid ?? [32, 16])) },
		uGridStrength: { value: o.gridStrength ?? 0.28 },
		uGridColor: { value: shaderColor(o.gridColor ?? 0xbfe4ff) },
		uFilm: { value: o.film ?? 1.1 },
		uHue: { value: o.hue ?? 0.0 },
		uTint: { value: washColor(o.tint ?? 'violet').convertLinearToSRGB() },
		uTintMix: { value: o.tintMix ?? 0 },
		uRim: { value: o.rim ?? 0.6 },
		uBrightness: { value: o.brightness ?? 1 },
		uSheen: { value: new THREE.Vector2(...(o.sheen ?? [0.28, 0.72])) },
		uHighlightColor: { value: shaderColor('gold') },
		uHighlightRect: { value: new THREE.Vector4(0, 0, 0, 0) },
		uHighlight: { value: 0 },
		uInnerBrightness: { value: o.inner?.brightness ?? 1 },
		uInnerTint: { value: shaderColor(o.inner?.tint ?? 0x1b2a6b) },
		uInnerTintMix: { value: o.inner?.tintMix ?? 0 }
	};
	if (o.wobble) {
		defines.WOBBLE = '';
		uniforms.uWobble = { value: 0 };
		uniforms.uWobbleT = { value: 0 };
		uniforms.uPoke = { value: new THREE.Vector3() };
		uniforms.uPokeAmp = { value: 0 };
		uniforms.uPokeR = { value: 0.5 };
	}
	if (o.displacement) {
		defines.DISP_TEX = '';
		uniforms.uDisp = { value: null };
		uniforms.uDispN = { value: null };
		uniforms.uDispRes = { value: new THREE.Vector2(1, 1) };
	}
	if (o.implicitGrid) {
		defines.IMPLICIT_GRID = '';
		const centres = new Array(5).fill(0);
		o.implicitGrid.centres.slice(0, 5).forEach((c, i) => (centres[i] = c));
		uniforms.uCentres = { value: centres };
		uniforms.uCount = { value: Math.min(5, o.implicitGrid.centres.length) };
		uniforms.uR = { value: o.implicitGrid.R };
	}
	if (o.cuts) {
		defines.CUTS = '';
		uniforms.uCut0 = { value: new THREE.Vector4(0, 0, 0, 0) };
		uniforms.uCut1 = { value: new THREE.Vector4(0, 0, 0, 0) };
	}
	return new THREE.ShaderMaterial({
		vertexShader: iridescentVertex,
		fragmentShader: iridescentFragment,
		defines,
		uniforms,
		transparent,
		side: o.side ?? THREE.DoubleSide,
		depthWrite: o.depthWrite ?? !transparent,
		clipping: !!o.clippingPlanes,
		clippingPlanes: o.clippingPlanes ?? null
	});
}

/**
 * Make a geometry's winding (and its normals) face outward, so that front faces
 * are the outside of a closed surface whichever way its parametrization runs.
 * Uses the sign of the enclosed volume; idempotent. Returns true if it flipped.
 */
export function orientOutward(geometry: THREE.BufferGeometry): boolean {
	if (geometry.userData.oriented) return !!geometry.userData.flipped;
	const pos = geometry.attributes.position;
	const index = geometry.index;
	const count = index ? index.count : pos.count;
	const vi = (k: number) => (index ? index.getX(k) : k);
	const a = new THREE.Vector3();
	const b = new THREE.Vector3();
	const c = new THREE.Vector3();
	const ab = new THREE.Vector3();
	const ac = new THREE.Vector3();
	let volume = 0;
	for (let k = 0; k + 2 < count; k += 3) {
		a.fromBufferAttribute(pos, vi(k));
		b.fromBufferAttribute(pos, vi(k + 1));
		c.fromBufferAttribute(pos, vi(k + 2));
		volume += a.dot(ab.crossVectors(b, c));
	}
	const flip = volume < 0;
	if (flip) {
		if (index) {
			const arr = index.array;
			for (let k = 0; k + 2 < count; k += 3) {
				const t = arr[k + 1];
				arr[k + 1] = arr[k + 2];
				arr[k + 2] = t;
			}
			index.needsUpdate = true;
		} else {
			for (const attr of Object.values(geometry.attributes) as THREE.BufferAttribute[]) {
				const n = attr.itemSize;
				const arr = attr.array;
				for (let k = 0; k + 2 < count; k += 3)
					for (let j = 0; j < n; j++) {
						const t = arr[(k + 1) * n + j];
						arr[(k + 1) * n + j] = arr[(k + 2) * n + j];
						arr[(k + 2) * n + j] = t;
					}
				attr.needsUpdate = true;
			}
		}
	}
	// the normal attribute must agree with the (possibly new) winding
	const nrm = geometry.attributes.normal as THREE.BufferAttribute | undefined;
	if (nrm) {
		let agree = 0;
		const n = new THREE.Vector3();
		const step = Math.max(3, Math.floor(count / 3 / 400) * 3);
		for (let k = 0; k + 2 < count; k += step) {
			a.fromBufferAttribute(pos, vi(k));
			b.fromBufferAttribute(pos, vi(k + 1));
			c.fromBufferAttribute(pos, vi(k + 2));
			ab.subVectors(b, a);
			ac.subVectors(c, a);
			ab.cross(ac);
			n.fromBufferAttribute(nrm, vi(k));
			agree += ab.dot(n);
		}
		if (agree < 0) {
			const arr = nrm.array;
			for (let k = 0; k < arr.length; k++) arr[k] = -arr[k];
			nrm.needsUpdate = true;
		}
	}
	geometry.userData.oriented = true;
	geometry.userData.flipped = flip;
	return flip;
}

/** The depth-only twin of a surface material (same vertex shader, so the depths match). */
function depthPrepass(face: THREE.ShaderMaterial): THREE.ShaderMaterial {
	const shared: Record<string, THREE.IUniform> = {};
	for (const k of ['uWobble', 'uWobbleT', 'uPoke', 'uPokeAmp', 'uPokeR', 'uDisp', 'uDispN', 'uDispRes', 'uCut0', 'uCut1'])
		if (face.uniforms[k]) shared[k] = face.uniforms[k];
	return new THREE.ShaderMaterial({
		vertexShader: iridescentVertex,
		fragmentShader: prepassFragment,
		defines: { ...face.defines },
		uniforms: shared,
		colorWrite: false,
		depthWrite: true,
		side: THREE.DoubleSide,
		// push the stored depth back a hair, so the colour pass of the same layer (and
		// curves lying on the surface) always pass the depth test
		polygonOffset: true,
		polygonOffsetFactor: 1,
		polygonOffsetUnits: 1,
		clipping: face.clipping,
		clippingPlanes: face.clippingPlanes
	});
}

export interface GlassOptions extends IridescentOptions {
	/**
	 * 'nearest' (default): only the nearest layer of the surface is drawn, so it
	 * reads as a solid, translucent shell; 'all': every layer shows through
	 * (only for surfaces that never overlap themselves on screen).
	 */
	layers?: 'nearest' | 'all';
}

/**
 * The book's glass surface: an iridescent shell whose nearest layer is drawn
 * once, correctly, from any angle. Things behind it are hidden (use the `xray`
 * option of glowTube to show hidden curves faintly). The inner side, where a
 * cut or an open end shows it, is darker and cooler.
 */
export function glassMesh(geometry: THREE.BufferGeometry, o: GlassOptions = {}): THREE.Group {
	orientOutward(geometry);
	const g = new THREE.Group();
	const face = iridescent({
		...o,
		side: THREE.DoubleSide,
		depthWrite: false,
		inner: { brightness: o.inner?.brightness ?? 0.62, tint: o.inner?.tint ?? 0x1b2a6b, tintMix: o.inner?.tintMix ?? 0.4 }
	});
	// the depth comes first: made first, it is also drawn first when both have to wait their turn (setGlassFade)
	const mp = (o.layers ?? 'nearest') === 'nearest' ? new THREE.Mesh(geometry, depthPrepass(face)) : null;
	const mf = new THREE.Mesh(geometry, face);
	mf.renderOrder = 2;
	if (mp) {
		mp.renderOrder = -1;
		g.add(mp, mf);
		g.userData.prepass = mp;
	} else {
		// keep the colour pass second, so children[1] is always the visible mesh
		g.add(new THREE.Group(), mf);
	}
	g.userData.materials = [face];
	return g;
}

/**
 * Fade a glass surface in or out (x from 0 to 1). All the way only its nearest side shows, as when it is
 * whole; without that it would seem to turn inside out. Whole, it lays down its depth before anything else is
 * drawn; while it fades, just before its own colour, so that whatever stands behind it is drawn already and
 * shows through.
 */
export function setGlassFade(g: THREE.Object3D, x: number) {
	for (const m of (g.userData.materials ?? []) as THREE.ShaderMaterial[]) m.uniforms.uFade.value = x;
	const pre = g.userData.prepass as THREE.Mesh | undefined;
	if (pre) {
		pre.userData.order ??= pre.renderOrder;
		const whole = x > 0.995;
		// (a transparent material waits for its turn among the others, from far to near)
		(pre.material as THREE.Material).transparent = !whole;
		pre.renderOrder = whole ? pre.userData.order : g.children[1].renderOrder;
	}
	g.visible = x > 0.001;
}

/** Advance time uniforms on every iridescent material in a subtree. */
export function tickMaterials(root: THREE.Object3D, t: number) {
	root.traverse((o) => {
		const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | THREE.ShaderMaterial[] | undefined;
		if (!m) return;
		const list = Array.isArray(m) ? m : [m];
		for (const mm of list) if (mm.uniforms?.uTime) mm.uniforms.uTime.value = t;
	});
}

// ── glowing tubes (curves) ─────────────────────────────────────────────────

const glowVertex = /* glsl */ `
	varying vec3 vNormal;
	varying vec3 vWorldPos;
	varying float vViewZ;
	#ifdef GAPS
	${gapVertexGLSL}
	#endif
	#ifdef FLOW
	varying float vAlong;
	#endif
	void main() {
		#ifdef GAPS
		gapVertex();
		#endif
		#ifdef FLOW
		vAlong = uv.x;
		#endif
		vec4 wp = modelMatrix * vec4(position, 1.0);
		vWorldPos = wp.xyz;
		vNormal = normalize(mat3(modelMatrix) * normal);
		vec4 vp = viewMatrix * wp;
		vViewZ = -vp.z;
		gl_Position = projectionMatrix * vp;
	}
`;

const glowCoreFragment = /* glsl */ `
	uniform vec3 uColor;
	uniform float uIntensity;
	uniform float uOpacity;
	varying vec3 vNormal;
	varying vec3 vWorldPos;
	#ifdef GAPS
	${gapGLSL}
	#endif
	#ifdef FLOW
	uniform float uTime;
	uniform float uFlowCount;
	varying float vAlong;
	#endif
	void main() {
		vec3 N = normalize(vNormal);
		vec3 V = normalize(cameraPosition - vWorldPos);
		float ndv = abs(dot(N, V));
		float core = pow(ndv, 1.6);
		#ifdef DAY
		// lacquer: lit from above, darker towards its edges, with a small bright highlight
		vec3 Nf = dot(N, V) < 0.0 ? -N : N;
		vec3 L = normalize(vec3(0.45, 0.85, 0.55));
		vec3 col = uColor * (0.7 + 0.18 * core + 0.2 * (0.5 + 0.5 * dot(Nf, L)));
		col += (1.0 - col) * 0.5 * pow(max(dot(Nf, normalize(L + V)), 0.0), 36.0);
		// dimmed is closer to the paper
		col = mix(vec3(0.965, 0.95, 0.92), col, clamp(uIntensity, 0.0, 1.0));
		#else
		// peak ≈ 1.05 × the palette colour, so bright tubes keep their hue instead of
		// bleaching to white; a faint sheen along the centre line suggests a glossy tube
		vec3 col = uColor * (0.6 + 0.45 * core) * uIntensity;
		col += mix(uColor, vec3(1.0), 0.35) * pow(ndv, 12.0) * 0.12 * uIntensity;
		#endif
		#ifdef FLOW
		// the way the curve runs: pulses of light drifting along it, each brightening slowly towards a
		// sharp head that points forward (its middle a little ahead of its edges)
		float x = fract(vAlong * uFlowCount - 0.3 * uTime + 0.25 * (1.0 - ndv));
		float pulse = pow(x, 3.0) * (1.0 - smoothstep(0.8, 1.0, x));
		#ifdef DAY
		col = mix(col, mix(uColor, vec3(1.0), 0.75), 0.85 * pulse);
		#else
		col = mix(col, mix(uColor, vec3(1.0), 0.5) * 1.12 * uIntensity, 0.6 * pulse);
		#endif
		#endif
		float a = uOpacity;
		#ifdef GAPS
		a *= gapAlpha();
		if (a < 0.01) discard;
		#endif
		gl_FragColor = vec4(col, a);
	}
`;

const haloFragment = /* glsl */ `
	uniform vec3 uColor;
	uniform float uIntensity;
	varying vec3 vNormal;
	varying vec3 vWorldPos;
	void main() {
		vec3 N = normalize(vNormal);
		vec3 V = normalize(cameraPosition - vWorldPos);
		float ndv = abs(dot(N, V));
		float a = pow(ndv, 2.4) * 0.38 * uIntensity;
		#ifdef DAY
		gl_FragColor = vec4(uColor, 0.34 * a);
		#else
		gl_FragColor = vec4(uColor * a, a);
		#endif
	}
`;

export function glowCore(c: PaletteName | number | string = 'gold', intensity = 1, opacity = 1) {
	return new THREE.ShaderMaterial({
		vertexShader: glowVertex,
		fragmentShader: glowCoreFragment,
		defines: dayDefine(),
		uniforms: {
			uColor: { value: shaderColor(c) },
			uIntensity: { value: intensity },
			uOpacity: { value: opacity }
		},
		transparent: opacity < 1
	});
}

export function glowHalo(c: PaletteName | number | string = 'gold', intensity = 1) {
	return new THREE.ShaderMaterial({
		vertexShader: glowVertex,
		fragmentShader: haloFragment,
		defines: dayDefine(),
		uniforms: { uColor: { value: shaderColor(c) }, uIntensity: { value: intensity } },
		transparent: true,
		depthWrite: false,
		blending: glowBlending()
	});
}

/**
 * The hidden part of a curve or point, drawn faintly: the material passes the
 * depth test only where something nearer (a surface) covers it.
 */
export function ghostCore(c: PaletteName | number | string, opacity: number) {
	const m = glowCore(c, 0.9, opacity);
	m.transparent = true;
	m.depthWrite = false;
	m.depthFunc = THREE.GreaterDepth;
	notOnBeads(m);
	return m;
}

/**
 * A bead is solid: it marks the pixels it covers, and the faint line behind it is not drawn over them. (Glass
 * is different: lines do show through it.)
 */
const BEAD = 1;
function markBead(m: THREE.Material) {
	m.stencilWrite = true;
	m.stencilRef = BEAD;
	m.stencilZPass = THREE.ReplaceStencilOp;
}
function notOnBeads(m: THREE.Material) {
	m.stencilWrite = true; // (three.js tests the stencil only when this is on; the operations keep it as it is)
	m.stencilRef = BEAD;
	m.stencilFunc = THREE.NotEqualStencilFunc;
}

/**
 * Make a tube's core leave gaps where other strands pass over it (see gaps.ts). The tube's geometry must
 * run along it with uv.x from 0 to 1 (as THREE.TubeGeometry does); `radius` is the tube's and `length`
 * the length of its curve, in world units.
 */
export function cutGaps(core: THREE.Mesh, gaps: Gaps, radius: number, length: number, closed: boolean) {
	const geo = core.geometry;
	const n = geo.getAttribute('position').count;
	geo.setAttribute('gapId', new THREE.BufferAttribute(new Float32Array(n).fill(gaps.id()), 1));
	const m = core.material as THREE.ShaderMaterial;
	m.defines = { ...m.defines, GAPS: '' };
	Object.assign(m.uniforms, gaps.uniforms, {
		// the gap is a little over half the tube's radius wide; a strand cuts one when it is nearer by more
		// than the tube's own thickness, and is not the same tube less than nine diameters further along
		// (a tight bend seen end on hides a little of itself, and that is no crossing)
		uGapWidth: { value: 0.6 * radius },
		uGapThick: { value: 1.25 * radius },
		uGapLength: { value: length },
		uGapArc: { value: 18 * radius },
		uGapClosed: { value: closed ? 1 : 0 }
	});
	m.transparent = true;
	m.needsUpdate = true;
	core.layers.enable(GAP_LAYER);
}

/** A glowing tube along a curve: bright core + soft additive halo. */
export function glowTube(
	curve: THREE.Curve<THREE.Vector3>,
	o: {
		color?: PaletteName | number | string;
		radius?: number;
		segments?: number;
		halo?: boolean;
		haloScale?: number;
		intensity?: number;
		closed?: boolean;
		radialSegments?: number;
		/** opacity of the parts hidden behind surfaces, drawn faintly as in a line
		 *  drawing (default 0.28; 0 hides them) */
		xray?: number;
		/** for knots: the lower strand stops short of the upper one at every crossing (see gaps.ts) */
		gaps?: Gaps;
		/** show which way the curve runs: light chevrons about this far apart, drifting along it (they move
		 *  with uTime, which Scene3D advances when it animates) */
		flow?: number;
	} = {}
): THREE.Group {
	const radius = o.radius ?? 0.025;
	const segs = o.segments ?? 200;
	const rs = o.radialSegments ?? 10;
	const g = new THREE.Group();
	const coreGeo = new THREE.TubeGeometry(curve, segs, radius, rs, o.closed ?? false);
	const core = new THREE.Mesh(coreGeo, glowCore(o.color ?? 'gold', o.intensity ?? 1));
	core.renderOrder = 5;
	g.add(core);
	if (o.halo !== false) {
		const halo = new THREE.Mesh(
			new THREE.TubeGeometry(curve, segs, radius * (o.haloScale ?? 3.2), rs, o.closed ?? false),
			glowHalo(o.color ?? 'gold', o.intensity ?? 1)
		);
		halo.renderOrder = 6;
		g.add(halo);
	}
	const xray = o.xray ?? 0.28;
	if (xray > 0) {
		const ghost = new THREE.Mesh(coreGeo, ghostCore(o.color ?? 'gold', xray));
		ghost.renderOrder = 9;
		g.add(ghost);
	}
	if (o.gaps) cutGaps(core, o.gaps, radius, curve.getLength(), o.closed ?? false);
	if (o.flow) showFlow(core.material as THREE.ShaderMaterial, Math.round(curve.getLength() / o.flow));
	return g;
}

/** The round ends of a line that is still growing: a small ball sits just inside its first and its last ring. */
function roundEnds(core: THREE.Mesh, from: number, to: number) {
	const p = (core.geometry as THREE.TubeGeometry).parameters;
	const ends = (core.userData.ends ??= [0, 1].map(() => {
		const ball = new THREE.Mesh(new THREE.SphereGeometry(0.985 * p.radius, 20, 14), core.material);
		ball.userData.end = true;
		ball.renderOrder = core.renderOrder;
		core.add(ball);
		return ball;
	})) as THREE.Mesh[];
	const pos = core.geometry.attributes.position;
	const around = p.radialSegments;
	ends.forEach((ball, k) => {
		ball.visible = to > from && (from > 0 || to < p.tubularSegments || !p.closed);
		ball.position.set(0, 0, 0);
		const first = (k ? to : from) * (around + 1);
		for (let j = first; j < first + around; j++) {
			ball.position.x += pos.getX(j) / around;
			ball.position.y += pos.getY(j) / around;
			ball.position.z += pos.getZ(j) / around;
		}
	});
}

/** Draw a glow tube only as far as the fraction `to` of its length (and only from `from` on), with round ends. */
export function growTube(g: THREE.Object3D, to: number, from = 0) {
	const at = (x: number, n: number) => Math.round(Math.max(0, Math.min(1, x)) * n);
	const tubes: THREE.Mesh[] = [];
	g.traverse((o) => {
		if ((o as THREE.Mesh).geometry instanceof THREE.TubeGeometry) tubes.push(o as THREE.Mesh);
	});
	for (const m of tubes) {
		const p = (m.geometry as THREE.TubeGeometry).parameters;
		const [a, b] = [at(from, p.tubularSegments), at(to, p.tubularSegments)];
		m.geometry.setDrawRange(6 * p.radialSegments * a, 6 * p.radialSegments * Math.max(0, b - a));
		// (the bright core only: the glow round it and the faint line behind the glass fade out by themselves)
		if (m.renderOrder === 5) roundEnds(m, a, b);
	}
	g.visible = to > from + 1e-4;
}

/** Fade a glow tube, a glowing point, or a group of them, in or out (k from 0 to 1). */
export function setGlowFade(g: THREE.Object3D, k: number) {
	g.visible = k > 0.003;
	if (!g.visible) return;
	g.traverse((o) => {
		const m = (o as THREE.Mesh).material as (THREE.ShaderMaterial & THREE.SpriteMaterial) | undefined;
		if (!m || Array.isArray(m)) return;
		const u = m.uniforms as Record<string, THREE.IUniform> | undefined;
		const whole = (m.userData.whole ??= { opacity: u?.uOpacity?.value ?? m.opacity, intensity: u?.uIntensity?.value, transparent: m.transparent });
		if (u?.uOpacity) {
			u.uOpacity.value = whole.opacity * k;
			m.transparent = whole.transparent || k < 1;
		} else if (u?.uIntensity) u.uIntensity.value = whole.intensity * k;
		else if (!u && whole.transparent) m.opacity = whole.opacity * k;
	});
}

/**
 * Show which way a tube runs: `count` pulses of light along it (its geometry must run along it with uv.x
 * from 0 to 1), drifting forward as uTime advances (Scene3D advances it when the scene animates).
 */
export function showFlow(m: THREE.ShaderMaterial, count: number) {
	m.defines = { ...m.defines, FLOW: '' };
	Object.assign(m.uniforms, { uTime: { value: 0 }, uFlowCount: { value: Math.max(1, count) } });
	m.needsUpdate = true;
}

const gradientVertex = /* glsl */ `
	attribute vec3 color;
	varying vec3 vNormal;
	varying vec3 vWorldPos;
	varying vec3 vColor;
	varying float vViewZ;
	#ifdef GAPS
	${gapVertexGLSL}
	#endif
	void main() {
		#ifdef GAPS
		gapVertex();
		#endif
		vec4 wp = modelMatrix * vec4(position, 1.0);
		vWorldPos = wp.xyz;
		vNormal = normalize(mat3(modelMatrix) * normal);
		vColor = color;
		vec4 vp = viewMatrix * wp;
		vViewZ = -vp.z;
		gl_Position = projectionMatrix * vp;
	}
`;

/**
 * A glow tube whose colour changes along its length: `colorAt(u)` gives the
 * colour at the fraction u ∈ [0, 1] of the way along. Used to show a map of a
 * circle onto a curve: points of the same colour correspond.
 */
export function gradientTube(
	curve: THREE.Curve<THREE.Vector3>,
	colorAt: (u: number) => THREE.Color,
	o: { radius?: number; segments?: number; closed?: boolean; haloScale?: number; intensity?: number; radialSegments?: number; gaps?: Gaps } = {}
): THREE.Group {
	const radius = o.radius ?? 0.05;
	const segs = o.segments ?? 400;
	const rs = o.radialSegments ?? 10;
	const g = new THREE.Group();
	const paint = (geo: THREE.TubeGeometry) => {
		const uv = geo.getAttribute('uv');
		const col = new Float32Array(uv.count * 3);
		for (let i = 0; i < uv.count; i++) {
			const c = theme.day ? colorAt(uv.getX(i)).clone().convertLinearToSRGB() : colorAt(uv.getX(i));
			col.set([c.r, c.g, c.b], i * 3);
		}
		geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
		return geo;
	};
	const core = new THREE.Mesh(
		paint(new THREE.TubeGeometry(curve, segs, radius, rs, o.closed ?? true)),
		new THREE.ShaderMaterial({
			vertexShader: gradientVertex,
			defines: dayDefine(),
			fragmentShader: glowCoreFragment.replace('uniform vec3 uColor;', 'varying vec3 vColor;').replaceAll('uColor', 'vColor'),
			uniforms: { uIntensity: { value: o.intensity ?? 1 }, uOpacity: { value: 1 } }
		})
	);
	core.renderOrder = 5;
	if (o.gaps) cutGaps(core, o.gaps, radius, curve.getLength(), o.closed ?? true);
	const halo = new THREE.Mesh(
		paint(new THREE.TubeGeometry(curve, segs, radius * (o.haloScale ?? 2.6), rs, o.closed ?? true)),
		new THREE.ShaderMaterial({
			vertexShader: gradientVertex,
			defines: dayDefine(),
			fragmentShader: haloFragment.replace('uniform vec3 uColor;', 'varying vec3 vColor;').replaceAll('uColor', 'vColor'),
			uniforms: { uIntensity: { value: o.intensity ?? 1 } },
			transparent: true,
			depthWrite: false,
			blending: glowBlending()
		})
	);
	halo.renderOrder = 6;
	g.add(core, halo);
	return g;
}

/** An arrowhead on a curve: a small cone whose middle is at the fraction `at` of the way along, pointing forward. */
export function arrowHead(curve: THREE.Curve<THREE.Vector3>, at: number, o: { color?: PaletteName | number | string; size?: number; xray?: number } = {}): THREE.Group {
	const size = o.size ?? 0.2;
	const geo = new THREE.ConeGeometry(size * 0.4, size, 20);
	const g = new THREE.Group();
	const head = new THREE.Mesh(geo, glowCore(o.color ?? 'gold', 1.05));
	head.renderOrder = 6;
	g.add(head);
	const xray = o.xray ?? 0.28;
	if (xray > 0) {
		const ghost = new THREE.Mesh(geo, ghostCore(o.color ?? 'gold', xray));
		ghost.renderOrder = 9;
		g.add(ghost);
	}
	const e = 1e-3;
	const dir = curve.getPoint(Math.min(1, at + e), new THREE.Vector3()).sub(curve.getPoint(Math.max(0, at - e), new THREE.Vector3()));
	g.position.copy(curve.getPoint(at, new THREE.Vector3()));
	g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
	return g;
}

/** Recolour a glow tube/point group in place. */
export function setGlowColor(root: THREE.Object3D, c: PaletteName | number | string, intensity?: number) {
	const col = shaderColor(c);
	root.traverse((o) => {
		const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined;
		if (m?.uniforms?.uColor) {
			m.uniforms.uColor.value.copy(col);
			if (intensity !== undefined && m.uniforms.uIntensity) m.uniforms.uIntensity.value = intensity;
		}
	});
}

// ── luminous points ────────────────────────────────────────────────────────

const dots = new Map<string, THREE.Texture>();
function softDot(name: string, stops: [number, number][]): THREE.Texture {
	const had = dots.get(name);
	if (had) return had;
	const s = 128;
	const c = document.createElement('canvas');
	c.width = c.height = s;
	const ctx = c.getContext('2d')!;
	const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
	for (const [at, a] of stops) g.addColorStop(at, `rgba(255,255,255,${a})`);
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, s, s);
	const tex = new THREE.CanvasTexture(c);
	tex.colorSpace = THREE.SRGBColorSpace;
	dots.set(name, tex);
	return tex;
}
/** A soft round dot with a halo: a star by night; by day a clear dot with a breath of colour round it. */
export function dotTexture(): THREE.Texture {
	return theme.day
		? softDot('day', [[0, 1], [0.2, 1], [0.27, 0.32], [0.45, 0.1], [0.75, 0.02], [1, 0]])
		: softDot('night', [[0, 1], [0.12, 0.95], [0.28, 0.35], [0.6, 0.07], [1, 0]]);
}
/** The halo alone, for the light round something that is drawn already. */
export function haloTexture(): THREE.Texture {
	return theme.day ? softDot('halo', [[0, 0.42], [0.25, 0.26], [0.5, 0.1], [0.75, 0.025], [1, 0]]) : dotTexture();
}

/**
 * Judge a sprite's depth as if it stood a little nearer to the reader (by a share of its own width). A halo is
 * a flat picture through the middle of its point, and the surface or the line on which the point sits would
 * otherwise cut it in half.
 */
function ahead(m: THREE.SpriteMaterial, share: number) {
	const at = 'gl_Position = projectionMatrix * mvPosition;';
	m.onBeforeCompile = (s) => {
		s.vertexShader = s.vertexShader.replace(
			at,
			`${at}
	{
		vec4 nearer = projectionMatrix * vec4(mvPosition.xy, min(mvPosition.z + ${share.toFixed(3)} * scale.x, 0.5 * mvPosition.z), 1.0);
		gl_Position.z = nearer.z / nearer.w * gl_Position.w;
	}`
		);
	};
	m.customProgramCacheKey = () => `ahead ${share}`;
}

/** A glowing point: a solid bead plus an additive sprite halo. */
export function glowPoint(
	pos: THREE.Vector3 | [number, number, number],
	o: {
		color?: PaletteName | number | string;
		size?: number;
		halo?: number;
		/** opacity of the bead where a surface hides it (default 0.28; 0 hides it) */
		xray?: number;
	} = {}
): THREE.Group {
	const g = new THREE.Group();
	const p = Array.isArray(pos) ? new THREE.Vector3(...pos) : pos;
	g.position.copy(p);
	const size = o.size ?? 0.06;
	// (round enough for its outline to stay a circle on the sharpest screens)
	const beadGeo = new THREE.SphereGeometry(size, 48, 32);
	const bead = new THREE.Mesh(beadGeo, glowCore(o.color ?? 'ivory', 1.1));
	bead.renderOrder = 7;
	markBead(bead.material);
	const spriteMat = new THREE.SpriteMaterial({
		map: haloTexture(),
		color: color(o.color ?? 'gold'),
		transparent: true,
		depthWrite: false,
		blending: glowBlending(),
		opacity: 0.9
	});
	ahead(spriteMat, 0.28);
	// at night the halo is light and lies over its bead too; by day it is a shade, and would only darken it
	if (theme.day) notOnBeads(spriteMat);
	const sprite = new THREE.Sprite(spriteMat);
	const hs = size * (o.halo ?? 9);
	sprite.scale.set(hs, hs, 1);
	sprite.renderOrder = 8;
	// children[0] is the bead and children[1] the halo sprite (figures rely on this)
	g.add(bead, sprite);
	const xray = o.xray ?? 0.28;
	if (xray > 0) {
		const ghost = new THREE.Mesh(beadGeo, ghostCore(o.color ?? 'ivory', xray));
		ghost.renderOrder = 9;
		g.add(ghost);
	}
	return g;
}

/** Many soft points at once (point clouds, starfields). */
export function pointCloud(
	positions: Float32Array | number[],
	o: { color?: PaletteName | number | string; size?: number; opacity?: number; colors?: Float32Array } = {}
): THREE.Points {
	const geo = new THREE.BufferGeometry();
	geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3));
	if (o.colors) geo.setAttribute('color', new THREE.BufferAttribute(o.colors, 3));
	const mat = new THREE.PointsMaterial({
		size: o.size ?? 0.08,
		map: dotTexture(),
		color: o.colors ? 0xffffff : color(o.color ?? 'gold'),
		vertexColors: !!o.colors,
		transparent: true,
		opacity: o.opacity ?? 1,
		depthWrite: false,
		blending: glowBlending(),
		sizeAttenuation: true
	});
	return new THREE.Points(geo, mat);
}

/** The colour of a thin layer over an area: deep gold laid thinly would be brown, so by day a wash of gold is a lighter one. */
export function washColor(c: PaletteName | number | string): THREE.Color {
	const night = typeof c === 'string' && c in palette ? palette[c as PaletteName] : c;
	return theme.day ? new THREE.Color(dayText(typeof night === 'number' ? '#' + night.toString(16).padStart(6, '0') + '40' : night, 'wash').replace(/^rgba\(([^)]*),[^,]*\)$/, 'rgb($1)')) : color(c);
}

/** A flat, softly lit translucent material for faces of complexes. */
export function faceMaterial(c: PaletteName | number | string = 'violet', opacity = 0.35) {
	return new THREE.MeshBasicMaterial({
		color: washColor(c),
		transparent: true,
		opacity,
		side: THREE.DoubleSide,
		depthWrite: false
	});
}

/** Dispose every geometry/material/texture in a subtree. */
export function disposeTree(root: THREE.Object3D) {
	root.traverse((o) => {
		const mesh = o as THREE.Mesh;
		mesh.geometry?.dispose?.();
		const m = mesh.material as THREE.Material | THREE.Material[] | undefined;
		if (!m) return;
		for (const mm of Array.isArray(m) ? m : [m]) {
			for (const v of Object.values(mm)) if (v instanceof THREE.Texture && ![...dots.values()].includes(v)) v.dispose();
			mm.dispose();
		}
	});
}
