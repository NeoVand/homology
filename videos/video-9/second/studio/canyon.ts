// a canyon whose walls are lines of a proof in the language Lean: slabs of slate with lines of light, still water on the ground
import { THREE } from './kit'; import { river } from './river';
/** small true proofs in Lean; Euclid's is the first one. They stand for the millions of lines; the file itself isn't shown */
const CODE = `theorem infinite_primes (n : Nat) : exists p, n ≤ p ∧ Nat.Prime p :=
  let p := Nat.minFac (n ! + 1)
  have h1 : n ! + 1 ≠ 1 := ne_of_gt (succ_lt_succ (factorial_pos n))
  have hp : Nat.Prime p := Nat.minFac_prime h1
  have hn : n ≤ p := le_of_not_ge fun h =>
    have h2 : p ∣ n ! := dvd_factorial (minFac_pos _) h
    have h3 : p ∣ 1 := (Nat.dvd_add_iff_right h2).2 (minFac_dvd _)
    hp.not_dvd_one h3
  ⟨p, hn, hp⟩
#
theorem add_comm (m n : Nat) : m + n = n + m := by
  induction n with
  | zero => rw [Nat.add_zero, Nat.zero_add]
  | succ k ih => rw [Nat.add_succ, Nat.succ_add, ih]
#
theorem sq_sub_sq (a b : Int) : a ^ 2 - b ^ 2 = (a + b) * (a - b) := by
  ring
#
theorem even_or_odd (n : Nat) : Even n ∨ Odd n := by
  induction n with
  | zero => exact Or.inl ⟨0, rfl⟩
  | succ k ih =>
    rcases ih with ⟨r, hr⟩ | ⟨r, hr⟩
    · exact Or.inr ⟨r, by omega⟩
    · exact Or.inl ⟨r + 1, by omega⟩
#
theorem not_forall_of_exists {p : a -> Prop}
    (h : exists x, ¬ p x) : ¬ ∀ x, p x := by
  rintro hall
  obtain ⟨x, hx⟩ := h
  exact hx (hall x)
#
theorem gcd_comm (m n : Nat) : gcd m n = gcd n m :=
  dvd_antisymm
    (dvd_gcd (gcd_dvd_right m n) (gcd_dvd_left m n))
    (dvd_gcd (gcd_dvd_right n m) (gcd_dvd_left n m))
#
theorem sum_range_id (n : Nat) :
    2 * (range (n + 1)).sum id = n * (n + 1) := by
  induction n with
  | zero => simp
  | succ k ih =>
    rw [sum_range_succ, mul_add, ih]
    simp only [id]
    ring
#
lemma comp_assoc (f : c -> d) (g : b -> c) (h : a -> b) :
    (f ∘ g) ∘ h = f ∘ (g ∘ h) := rfl
#
theorem contrapositive {p q : Prop} (h : p -> q) :
    ¬ q -> ¬ p := fun hq hp => hq (h hp)
#
theorem dvd_sub_one {p n : Nat} (h : p ∣ n) (h' : p ∣ n + 1) :
    p = 1 := by
  have : p ∣ (n + 1) - n := Nat.dvd_sub' h' h
  simpa using this`.split('\n#\n').map((b) => b.split('\n'));
const KEY = new Set(['theorem', 'lemma', 'have', 'by', 'let', 'fun', 'with', 'induction', 'exact', 'rw', 'rcases', 'obtain', 'simp', 'ring', 'rintro', 'simpa', 'using', 'only', 'exists']);
export async function canyon(add: (o: THREE.Object3D) => unknown, scene: { r: THREE.WebGLRenderer }) {
	const C = 4, R = 4, PW = 2048, PH = 1152, LN = 17, cv = document.createElement('canvas'); cv.width = C * PW; cv.height = R * PH; const g = cv.getContext('2d')!; g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height); const z = 47, F = `${z}px KaTeX_Typewriter, KaTeX_Main, KaTeX_AMS, "EB Garamond"`; await Promise.all(['KaTeX_Typewriter', 'KaTeX_Main', 'KaTeX_AMS'].map((f) => document.fonts.load(`${z}px ${f}`, 'a≤∧≠∣⟨⟩∃∀∨¬·∘'))); g.font = F; const cw = g.measureText('0').width, lh = PH / LN;
	let b = 0, l = 0; for (let p = 0; p < C * R; p++) { const ox = (p % C) * PW, oy = Math.floor(p / C) * PH; for (let i = 0; i < LN; i++) { const B = CODE[(b * 7) % CODE.length], s = B[l] ?? ''; l++; if (l > B.length) { l = 0; b++; } let x = 0; for (const t of s.split(/([\s()[\]{}:,]+)/)) { g.fillStyle = KEY.has(t) ? '#ffbf66' : /^h\d?$|^h[a-z]?$/.test(t) ? '#9fd6e2' : /^[A-Z]/.test(t) ? '#b9cbf2' : '#f1e6cc'; for (const ch of t) { g.fillText(ch, ox + 46 + x * cw, oy + lh * (i + 0.74)); x++; } } } }
	const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 16; const SW = 4, SH = (SW * PH) / PW, NZ = 58, NY = 15, N = 2 * NZ * NY, geo = new THREE.BoxGeometry(0.3, SH - 0.03, SW - 0.03), info = new Float32Array(4 * N), u = { map: { value: map }, tm: { value: 0 }, read: { value: -1e3 }, k: { value: 1 }, line: { value: new THREE.Vector4(0, 0, 0, 0) } };
	const m = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'attribute vec4 info; varying vec2 q; flat varying vec4 I; varying vec3 n,w; varying float F; void main(){ I=info; vec4 p=instanceMatrix*vec4(position,1.); w=(modelMatrix*p).xyz; n=normal; F=-sign(w.x)*normal.x; q=uv; /* on both walls one reads from left to right */ gl_Position=projectionMatrix*viewMatrix*modelMatrix*p; }', fragmentShader: `uniform sampler2D map; uniform float tm,read,k; uniform vec4 line; varying vec2 q; flat varying vec4 I; varying vec3 n,w; varying float F; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } void main(){ float d=length(w-cameraPosition); vec3 st=vec3(.013,.019,.036)*(.7+.6*h(I.xy)); vec3 c=st*(F>.5?1.:.45); c*=.55+.6*smoothstep(0.,1.,.5+.5*n.y); if(F>.5){ float id=floor(I.x+.5); vec2 pg=vec2(mod(id,4.),floor(id/4.+.001)); vec2 uv=vec2((pg.x+q.x)/4.,1.-(pg.y+1.-q.y)/4.); vec3 t=texture2D(map,uv).rgb; float row=floor((1.-q.y)*17.); float y=w.y; float done=1.-smoothstep(read-.4,read+.4,-w.z); float fr=exp(-pow((-w.z-read)*.30,2.)); float tw=.72+.28*sin(tm*(.3+.5*h(I.xy+row))+6.28*h(I.yx+row*1.7)); c+=t*(.55*tw+.50*done+2.4*fr)*I.z; c+=t*vec3(.6,.35,.10)*done*.35; c+=vec3(.30,.17,.05)*fr*.05; vec2 e=min(q,1.-q)*vec2(4.,2.25); c*=mix(.5,1.,smoothstep(0.,.02,min(e.x,e.y))); } float f=exp(-d*.0155); c=mix(vec3(.009,.014,.036)+vec3(.20,.12,.05)*exp(-.00040*(w.x*w.x*9.+(w.y-5.)*(w.y-5.)*3.))*.16,c,f); gl_FragColor=vec4(c*k*1.35,1.); }` }), N), M = new THREE.Matrix4(), rn = (i: number, a: number) => { const x = Math.sin(i * 127.1 + a * 311.7) * 43758.5453; return x - Math.floor(x); }; let n = 0; for (const s of [-1, 1]) for (let j = 0; j < NZ; j++) for (let i = 0; i < NY; i++) { M.makeTranslation(s * (3.35 + 0.15 + 0.17 * (rn(n, 1) - 0.5) + 0.05 * i * 0.6), SH * (i + 0.5) - 0.4, 14 - (j + 0.5) * SW); m.setMatrixAt(n, M); info.set([Math.floor(rn(n, 2) * 16), rn(n, 3), 0.75 + 0.5 * rn(n, 4), 0], 4 * n); n++; } geo.setAttribute('info', new THREE.InstancedBufferAttribute(info, 4)); m.frustumCulled = false; add(m);
	const wg = new THREE.PlaneGeometry(9, 260, 9, 260).rotateX(-Math.PI / 2); wg.translate(0, 0, -110); const wa = river(0, wg, { wave: 0.55, scale: 0.32, streak: 2.2, deep: '#03070f' }); add(wa.mesh); void scene;
	return { m, u, /** read: how far the reading light has come along the canyon */ at(t: number, s: any, read = -1e3, k = 1) { u.tm.value = t; u.read.value = read; u.k.value = k; wa.at(t, s); } };
}
