import { spectrumGLSL } from '$lib/components/home/stardust';
export const stairShader = (N: number) => ({ defines: { NN: N }, vertexShader: /* glsl */ `
		attribute vec3 aCell; // place on the face, from 0 to 1, and the index of the step
		attribute vec2 aSize; // width and height of the face
		attribute vec3 aFace;
		varying vec2 vUv;
		varying vec2 vSize;
		varying vec3 vPos;
		varying float vStep;
		varying float vKind; // 0 top, 1 and 2 the walls
		void main() {
			vUv = aCell.xy;
			vStep = aCell.z;
			vSize = aSize;
			vKind = aFace.y > 0.5 ? 0.0 : (abs(aFace.x) > 0.5 ? 1.0 : 2.0);
			vPos = position;
			gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
		}
	`, fragmentShader: /* glsl */ `
		uniform float uTime;
		uniform float uAt; // where the pearl is, in steps
		uniform float uCount; uniform float uLit[NN]; uniform float uK,uPearl;
		varying vec2 vUv;
		varying vec2 vSize;
		varying vec3 vPos;
		varying float vStep;
		varying float vKind;
		${spectrumGLSL}
		// distance to an edge in pixels, for lines of an even width
		float edge(float d, float w) { return 1.0 - smoothstep(w, w + 1.2, d / fwidth(d)); }
		void main() {
			bool top = vKind < 0.5;
			vec2 at = vUv * vSize;
			float depth = top ? 0.0 : (1.0 - vUv.y) * vSize.y; // below the tread
			float drift = 0.03 * uTime;
			// polished dark glass: slow bands of colour, lying differently on every face
			float s = 0.5 + 0.5 * sin(1.9 * vPos.x - 1.4 * vPos.z + 2.2 * vPos.y + drift * 6.0 + vKind * 2.1);
			float s2 = 0.5 + 0.5 * sin(-1.1 * vPos.x - 2.3 * vPos.z + 0.8 * vPos.y - drift * 4.0 + 1.3 * vStep);
			vec3 sheen = spectrum(0.3 + 0.05 * vPos.x - 0.06 * vPos.z + 0.22 * s2 + 0.08 * vKind + drift * 0.3);
			vec3 col;
			if (top) col = vec3(0.045, 0.06, 0.14) + sheen * (0.2 + 0.34 * s * s2) ;
			else col = vec3(0.018, 0.026, 0.065) + sheen * (vKind < 1.5 ? 0.16 : 0.07) * (0.35 + s) * exp(-0.9 * depth);
			// the pearl lights the steps round it
			float away = abs(vStep - uAt);
			away = min(away, uCount - away);
			col += vec3(1.0, 0.8, 0.48) * (top ? 0.5 : 0.18 * exp(-2.0 * depth)) * exp(-away * away * 0.9) * uPearl;
			// a step that is spoken of
			float lit = uLit[int(vStep + 0.5)];
			col += vec3(1.0, 0.8, 0.48) * lit * (top ? 0.42 : 0.2 * exp(-1.6 * depth));
			// gold edges: all round the tread, and down the walls until they fade
			vec2 q = min(at, vSize - at);
			#ifdef DAY
			// ivory, with the light from above and the same slow bands of colour in it
			if (top) col = mix(vec3(1.0, 0.996, 0.985), sheen, 0.05 + 0.13 * s * s2);
			else col = mix(vKind < 1.5 ? vec3(0.86, 0.865, 0.93) : vec3(0.765, 0.775, 0.875), sheen, 0.1 + 0.1 * s);
			col = mix(col, vec3(0.97, 0.76, 0.3), (top ? 0.42 : 0.3 * exp(-2.0 * depth)) * exp(-away * away * 0.9));
			vec3 gold = vec3(0.67, 0.46, 0.08);
			#else
			vec3 gold = vec3(0.95, 0.76, 0.44);
			#endif
			float g = top ? max(edge(q.x, 0.55), edge(q.y, 0.55)) : max(edge(depth, 0.55), 0.55 * edge(q.x, 0.3)) * exp(-1.1 * depth);
			col = mix(col, gold * (0.85 + 0.5 * exp(-away * away * 0.6)), g * 0.85);
			// the walls sink into the dark
			float a = top ? 1.0 : 1.0 - smoothstep(0.35, 0.97, 1.0 - vUv.y);
			#ifdef DAY
			gl_FragColor = vec4(col, 1.0) * a;
			#else
			gl_FragColor = vec4(col * a, 1.0) * a * uK;
			#endif
		}
	` });
