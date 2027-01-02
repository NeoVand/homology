# Authoring guide — *Homology & Cohomology: an illustrated journey*

This is the house style and technical handbook for writing chapters of the book.
Read it fully before writing. It is long because the book is ambitious: an
interactive, beautifully illustrated textbook that takes a reader with **no
background** in algebra, topology or category theory all the way to a genuine
understanding of homology and cohomology.

---

## 1. Who we are writing for

- A curious, intelligent adult who has forgotten most school algebra, has never
  seen a proof, and has never heard of a group, a topological space, a manifold,
  a differential form or a category.
- They are willing to work, but they need **every** idea motivated, explained
  slowly, shown in pictures, and tried out by hand.
- They will read on a laptop or a phone, often in several sittings.

**Our promise to the reader:** nothing is used before it is explained; every new
symbol is read aloud the first time; every abstraction is preceded by at least
one concrete example; every important idea has a picture; every chapter tells
you why you are learning what you are learning.

## 2. Voice and pedagogy

1. **Concrete → abstract.** Start every new idea with a specific example the
   reader can see or play with (a triangle, a clock, a loop on a doughnut), then
   generalize. Climb the "ladder of abstraction" one rung at a time.
2. **Over-explain.** If you think a step is obvious, explain it anyway. Say what
   the symbols mean in words. Expand abbreviations. Write the intermediate step.
   Prefer two short sentences to one clever one.
3. **Motivate before defining.** Pose the question first ("which edge-labelings
   come from a potential?"), let the reader feel the need, then give the
   definition as the answer.
4. **Several models for key ideas** (Thurston): give 2–3 complementary pictures
   of the big concepts (e.g. kernel = "what gets crushed" = "solutions of the
   homogeneous equation" = "quiet patterns").
5. **Say where an intuition breaks** (Tao: rigour destroys *bad* intuition). Pair
   each intuition box with a *Careful* box when the picture can mislead.
6. **Honesty.** Never say something false to simplify. If you simplify, say so
   ("this is not quite the full definition; the complete one is …").
7. **Rhythm.** Prose → picture → definition → example → check-yourself → next idea.
   Avoid walls of text: a paragraph is 2–6 sentences; a section is 400–1200 words.
8. **Warmth.** Second person ("you"), encouraging, occasionally playful, never
   condescending. No hype ("mind-blowing"), no filler ("it is important to note").
9. **The four recurring ideas.** The whole book restages four ideas; name them
   when they reappear so homology feels like a reunion:
   **quotients** (identify things), **kernel & image** (what's crushed / what's
   reached), **formal sums** (inventories of pieces), **reversed arrows**
   (preimages, transposes, pullbacks, cochains).
10. **Payoff.** Each foundations/topology chapter should say where its ideas pay
    off later (use the `<Ahead>` callout near the start).

### Prose that carries the reader

The mathematics can be right and the page still lose people. After every section ask: *could a newcomer have been thrown
off here?* That question outranks every other rule of style.

- **One picture, one word.** Settle the words of a chapter when they first appear and keep them: a loop stays a *loop*, a
  cavity a *cavity*. Explain a word at its first use in the book, however ordinary it looks (*torus*, *independent*,
  *modulo*, \(\cos\)), and never lean on something that a later chapter teaches. If a passage needs more than the reader
  has, say so, and tell them what they may skip.
- **One idea to a paragraph,** two to six sentences. When a paragraph holds a definition, a proof and an anecdote, it is
  three paragraphs.
- **Example first, then the general statement;** and after a general statement one line that says it again in plain words.
- **Say the real thing.** Prefer the concrete noun and the active verb: "the band slides off", not "a contraction can be
  performed". Let numbers and pictures do the amazing. No announcements ("Here is the idea that unlocks everything",
  "The most important example"), no worn-out phrases ("two sides of one coin"), no hype.
- **Names first.** A story begins with who and what: "Emmy Noether, …", not "One of the great algebraists of the century …".
- **Humour is welcome when it is true** and helps to remember. One joke per idea; do not explain it; never at the reader's
  expense, and never call a thing easy, obvious or trivial.
- **Watch the tics.** Long dashes: a handful in a chapter at most, where the voice really breaks off; otherwise a full stop,
  a comma, a colon or brackets. "Exactly" only for a count or for *if and only if*. Not every paragraph may end on an
  epigram. "It is no accident", "That is why", "Here is", "Notice that": once each, if at all.
- **Quote rarely,** when the words are better than ours. Otherwise say it ourselves and cite. We do not talk about our
  workshop (test suites, how a picture was computed).
- **Spelling is British** (colour, centre, anticlockwise, -ise), with full stops and commas outside the quotation marks
  unless they belong to the quotation.

### Chapters that hold hands

- **Open by taking the reader's hand where the last chapter left it**, with one or two sentences: what they now have, what is
  still missing, the question this chapter answers.
- **Close by opening the next door.** The last sentence of the running text (before the exercises) hands over to the next
  chapter by name.
- **Greet old friends.** When something comes back, recall it in a clause ("the gluing words of <Ref …/>") instead of teaching
  it again as if it were new, and say what is new this time. If something was a riddle earlier, say that this is its answer.
- **Keep promises.** Before you write "we will prove this in …", look whether that chapter does. When another chapter
  promises something of yours, deliver it, in words the reader will recognise.
- **Name the four recurring ideas** (rule 9), announced in 0.1 and given to the reader one at a time: *quotients* in 1.2,
  *kernel and image* in 1.3, *formal sums* in 1.4, *reversed arrows* in 1.5.

## 3. Anatomy of a chapter

A chapter is one Svelte file: `src/routes/(book)/<part>/<slug>/+page.svelte`.
The layout adds the title block (part, number, title, subtitle, reading time,
prerequisites), the sidebar, numbered section headings and the next-chapter card,
all from `src/lib/content/toc.ts`. **You write only the body.**

Required shape:

```svelte
<script lang="ts">
	import Epigraph from '$lib/components/prose/Epigraph.svelte';
	import Ahead from '$lib/components/prose/Ahead.svelte';
	// … other components and your figures
</script>

<Epigraph author="Henri Poincaré" source="Science and Method (1908)">Mathematics is the art of giving the same name to different things.</Epigraph>

<p class="lead">One or two inviting paragraphs that pose the chapter's question.</p>

<Ahead><p>Why this matters for homology / cohomology, in plain words.</p></Ahead>

<h2 id="first-section">First section title</h2>
<p>…</p>

<!-- 5–9 h2 sections, each with a kebab-case id (used for the sidebar and links) -->

<h2 id="exercises">Exercises</h2>
<!-- 4–8 <Exercise> blocks with solutions -->

<h2 id="summary">Summary</h2>
<Recap>…bullets…</Recap>

<h2 id="further-reading">Further reading</h2>
<FurtherReading items={[…]} />
```

**Targets per chapter:** 4,500–8,000 words of prose; **at least 5 figures, at
least 3 of them interactive** (2D or 3D); 4–8 exercises with full solutions;
glossary entries for every term introduced.

**Figure numbers** are `num="<chapter>.<k>"` in document order (`2.4.1`,
`2.4.2`, …), and the prose refers to them the same way ("see Figure 2.4.3").
`src/lib/content/chapters.test.ts` enforces the numbering and the closing
sections (exercises, summary, further reading).

Use `<h3>` for subsections inside an `<h2>`. Do not use `<h1>` (the layout owns
it). Headings may contain math.

## 4. Writing math

Math is written directly in the template and rendered **at build time**:

- inline: `\( H_n(X) = \ker \partial_n / \im \partial_{n+1} \)`
- display: `\[ \partial_{n-1} \circ \partial_n = 0 \]`

Rules (the build enforces them with clear errors):

- Math may appear anywhere in template **text**, including inside components'
  children and headings — but **not inside an attribute string**. If a title,
  caption or label needs math, pass it as a snippet:
  ```svelte
  <Definition>
  	{#snippet head()}The group \(\Z/n\){/snippet}
  	<p>…</p>
  </Definition>
  ```
  Callouts accept `title="plain text"` or a `head` snippet. Figures take a
  `caption` snippet.
- Display math may sit inside a `<p>` or between paragraphs.
- TeX errors fail the build and print the file, line and formula.
- Never put a literal `{` or `}` in prose outside math (Svelte reads them as
  expressions). Inside math they are fine.
- For math that changes with the reader's input, use the runtime component
  `<TeX tex={…} display? />` with a JS string (remember to escape backslashes, or
  use `String.raw\`\frac{a}{b}\``).
- Inside SVG figures, use `<SvgTeX x y tex />`.
- Punctuation written straight after inline math (`\(x\).`) is kept on the same
  line as the formula automatically, so do not put a space before it.
- Every rendered formula gets `role="math"` and an `aria-label` with its TeX
  source (KaTeX's HTML output is otherwise hidden from screen readers).

### Macros (defined in `src/lib/katex/macros.js`)

`\N \Z \Q \R \C \F \RP \CP`, `\im \coker \rank \Hom \Ext \Tor \id \dR \sgn \supp`,
`\Set \Top \Grp \Ab \Vect \Ch`, `\op` (superscript op), `\lra`, `\xto{f}`,
`\ip{a}{b}` (⟨a, b⟩), `\abs{x}`, `\norm{x}`, `\set{…}`, `\setb{x}{P(x)}` (set-builder).
Semantic colour macros (match the palette, see §6): `\cyc{…}` gold, `\bdy{…}` teal,
`\chn{…}` violet, `\hole{…}` rose, `\hlb{…}` blue, `\hlg{…}` green.

### Notation conventions (use these everywhere)

| Concept | Write | Notes |
|---|---|---|
| integers mod n | `\Z/n` (and `\Z/2`) | never `\Z_n`; say once that \(\Z/2\) is also written \(\mathbb F_2\) |
| maps | `f\colon X \to Y`, `x \mapsto x^2` | composition `g\circ f`, read "g after f" |
| preimage | `f^{-1}(B)` | exists even if f is not invertible |
| identity | `\id_X` | |
| isomorphic / homeomorphic | `\cong` | |
| homotopy equivalent | `\simeq` | |
| equivalence relation | `\sim`, class `[x]` | quotient set `X/{\sim}` |
| abelian groups | additive: `a+b`, `0`, `-a`, direct sum `\oplus` | general groups multiplicative `gh`, identity `e` |
| quotient group | `G/H`, cosets `a + H` | |
| transpose | `A^{\mathsf T}` | |
| spheres, disks | `S^n`, `D^n` | torus `T^2`, Klein bottle `K`, projective plane `\RP^2`, genus-g surface `\Sigma_g` |
| unit interval | `I = [0,1]` | |
| simplices | `\sigma, \tau`; oriented simplex `[v_0, v_1, \dots, v_k]` | standard simplex `\Delta^n` |
| number of k-simplices | `n_k` | |
| chains | `C_k(K)`, `C_k(K;\Z/2)`, `C_k(K;G)` | boundary `\partial_k` |
| cycles, boundaries | `Z_k = \ker\partial_k`, `B_k = \im\partial_{k+1}` | |
| homology | `H_k(X)`, `H_k(X;G)`, class `[z]` | reduced `\tilde H_k` |
| Betti numbers | `b_k` | say once that data science often writes \(\beta_k\) |
| Euler characteristic | `\chi(X)` | |
| boundary formula | `\partial[v_0,\dots,v_k] = \sum_{i=0}^k (-1)^i [v_0,\dots,\hat v_i,\dots,v_k]` | vertices labelled by integers; simplices written in increasing order; edges oriented from lower to higher label |
| cochains | `C^k(K;G) = \Hom(C_k(K),G)` | coboundary `\delta`, with `(\delta\varphi)(\sigma) = \varphi(\partial\sigma)` (no extra sign) |
| cocycles etc. | `Z^k, B^k, H^k(X;G)` | pairing `\ip{\varphi}{c}` |
| induced maps | `f_*` (homology, pushes forward), `f^*` (cohomology, pulls back) | |
| cup / cap | `\smile`, `\frown` | `(\alpha\smile\beta)(\sigma)=\alpha(\sigma|_{[v_0..v_p]})\,\beta(\sigma|_{[v_p..v_{p+q}]})` |
| forms | `\Omega^k(M)`, `d`, `\wedge`, `H^k_{\dR}(M)` | |
| categories | `\Set, \Top, \Ab, \Grp, \Vect`; functor `F\colon\mathcal C\to\mathcal D`; natural transformation `\eta\colon F\Rightarrow G` | |
| persistence | Vietoris–Rips `\mathrm{VR}_r(P)` with **radius** convention r: edge when distance ≤ 2r | bars half-open `[b,d)` |

## 5. Concept ledger — who introduces what

Introduce a concept only in the chapter listed here. Other chapters may **recall**
it in a sentence and link back with `<Ref to="…" />` and `<Term t="…">`. If your
chapter needs something earlier chapters don't provide, teach a short "just in
time" version and flag it in your final report.

- **0.1 The Shape of a Question** — informal: what topology studies, invariants, "holes", coffee cup = doughnut, Euler's formula teaser, roadmap. No formal definitions.
- **0.2 to 0.6, the packing** — everything from school the book uses, made from + − × ÷, in five short chapters with one question each. Every paragraph that a later chapter needs has an id: link there with `<Ref to="prelude/…" hash="…">` at the first use in a chapter, and do not explain it again. What the book uses beyond this list it must build itself (complex numbers in 3.6, calculus in 4.3, the logarithm in 4.1). Links from before the split (`/prelude/toolkit/#coordinates`) are sent on by `src/lib/content/moved.ts`.
- **0.2 Numbers and Letters** (`prelude/toolkit`) — what does it take to undo everything? The self-test, fractions, the number line, negative numbers, absolute value, letters and brackets, equations (one unknown, two unknowns), inequalities, completing the square.
- **0.3 What Comes Back** (`prelude/remainders`) — what day is it in 2¹⁰⁰ days? Powers (0, negative, (−1)ⁿ), polynomials, remainders and congruence, primes, gcd/lcm, counting (products, n!, n choose k), Σ and telescoping sums.
- **0.4 An Address for Every Point** (`prelude/addresses`) — where is a point? Coordinates, adding points, the walk from a to b, equations as shapes, graphs and slope, angles, angle sum of a triangle, and the turns of any polygon, which make one whole turn.
- **0.5 How Far?** (`prelude/distance`) — how far apart are two addresses? Pythagoras and its converse, areas, roots, why the taxi's seven never turns into five, three ways to measure (bird, taxi, king) and the three rules of a distance in plain words (2.1 has the definition and the formulas), distance in the plane, in space and in ℝⁿ, the dot product as a test for right angles, portraits as points, what a shadow leaves out, a first look at a cloud with a ring.
- **0.6 Once Around** (`prelude/circle`) — where are you on the circle, and how often have you been round? π and how it is trapped between two polygons (Archimedes, al-Kashi), one step outside costs 2π steps more (`#one-step-outside`, taken up in 4.8), the area of a disk, radians as radii laid along the rim (`#radians`; no formula before that uses them), cos and sin as the point on the unit circle (and why sine is called sine), turning a point, the number of turns round a boat in a pond (a whole number, which only a pull across the boat can change; 2.3 takes it up), who is who on that pond (the path is a cycle, the lamp a cocycle; 3.1 and 4.1 look back to it), what is not in the bag.
- **0.7 How to Read Mathematics** (`prelude/reading-math`) — why does one page take an hour? A formula is a sentence that somebody has shortened (820 to 1637, `#sentence`; 0.2 links to it), letters for numbers, Viète 1591 and Descartes 1637 (`#letters-for-numbers`), what a page leaves out on purpose, a first look at three kinds of sentences with a question each (the example is the number of turns of 0.6, called the winding number here in plain words; 2.3 defines it), one page read together (the cake with n candles, `#one-page`; n choose 2 and n choose 4 slowly, by what they count, `#choose-four`) and the four questions for every page (`#four-questions`), conjectures (four fates; evidence is not proof; Goldbach), the definition of homology as a house with nine windows (`#destination`; 3.3 greets it again), kernel and image as what goes into the rule ∂ and what comes out (`#kernel-and-image`), what "they only differ by the edge of a patch" means, with one colour for each word: first walk gold, second walk blue, edge of the patch rose (`#differ-by-an-edge`).
- **0.8 What the Text Says** (`prelude/logic`) — axioms (`#axioms`: why one needs a beginning, Euclid's five, the fifth replaced; `#rules-of-the-game`: axioms as definitions; `#no-belief`), who is who on a page (`#statements`: axiom, definition, lemma, proposition, theorem, corollary, conjecture, example, remark, and a family tree of each kind), definitions as tests, hypotheses; and/or/not (`#and-or-not`), implication (`#if-then`: as a promise; vacuous truth), converse vs contrapositive (`#converse`), iff, ∀/∃ (`#quantifiers`) and their order (`#order`), negation (`#negation`).
- **0.9 How a Proof Works** (`prelude/proofs`) — proof shapes (direct, contrapositive, contradiction, `#double-inclusion`, induction, `#well-defined`), the set phrases (`#phrases`), how to read a proof (`#how-to-read`), symbol dictionary and Greek letters by role (`#symbols`), levels of sameness (`#sameness`: =, ≅, ≃, ∼, :=), subscripts push forward / superscripts pull back (`#push-pull`), a first lemma read line by line: ∂∂ = 0 for a triangle (`#one-lemma`; 3.2 does it for every dimension), and three proofs to play with (`#three-proofs`, from the ninth film): the walk across the bridges (`#bridges`; 3.1 looks back to it), Euclid's machine that always finds one more prime (`#euclids-machine`), the flooded planet, which shows why corners − walls + fields = 2 and where that breaks on a torus (`#flood`; 2.6 does it with two trees).
  Links from before the split (`/prelude/reading-math/#quantifiers`) are sent on by `moved.ts`, as for 0.2.
- **1.1 Sets and Functions** — sets, ∈, ⊆, ∅, the number sets ℕ ℤ ℚ ℝ, intervals on the number line (closed, open, half-open, endless; the unit interval I), ∪ ∩ ∖, complement, Cartesian product, functions (domain, codomain, image, preimage), injective/surjective/bijective, composition, identity, inverses, commutative diagrams ("dots and arrows" vocabulary seed), finite cardinality (brief: countable/uncountable).
- **1.2 Equivalence and Quotients** — relations, equivalence relations (reflexive/symmetric/transitive), classes, partitions, quotient set X/∼, projection map, well-defined functions on quotients, examples: parity, clock arithmetic ℤ/n as a set, fractions, rotations, *gluing preview* ([0,1] with 0∼1 is a circle).
- **1.3 Groups** — operations, group axioms, examples (ℤ, ℤ/n, symmetries of a triangle D₃, rotations, ℝ under +), abelian groups (additive notation), subgroups, generators, cyclic groups, order, the lemma on gcd (d = sa + tb, `lem-gcd`), homomorphisms, kernel, image, isomorphism, Cayley tables, why non-abelian groups exist (D₃) and why abelian ones suffice for homology.
- **1.4 Abelian Groups and Formal Sums** — cosets, quotient groups (ℤ/nℤ by collapsing; ℝ/ℤ as a circle), first isomorphism theorem, direct sums, free abelian groups and formal ℤ-linear combinations (*chains preview*), bases and rank, generators and relations, classification of finitely generated abelian groups ℤ^r ⊕ ℤ/d₁ ⊕ … with d₁|d₂|…, torsion, exact sequences (first look: im = ker; short exact sequences).
- **1.5 Linear Algebra** — vector spaces over ℝ and ℤ/2, span, independence, basis, dimension, linear maps as matrices, matrix product = composition, kernel, image, rank, rank–nullity, row reduction, quotient spaces, solving Ax=b, Lights Out over ℤ/2, dual space V*, transpose, "im A = (ker Aᵀ)^⊥"-style duality (cohomology preview), matrices over ℤ, Smith normal form, reading off ℤ^r ⊕ torsion.
- **2.1 Spaces and Continuity** — distance/metric spaces, open balls, open & closed sets, topological space axioms, subspace & product topology, continuity (ε–δ intuition; preimage of open is open), homeomorphism, invariants (connectedness, path-connectedness, compactness intuitively, cut points, letters of the alphabet), Hausdorff (brief).
- **2.2 Gluing Spaces Together** — quotient topology, gluing diagrams and edge words: circle, cylinder, Möbius band, torus aba⁻¹b⁻¹, Klein bottle abab⁻¹, sphere aa⁻¹, ℝP² (aa or abab), embedding vs immersion, wedge ∨, cone, suspension, collapsing X/A, genus-g words.
- **2.3 Homotopy** — paths, homotopy of maps, homotopy equivalence, deformation retraction (annulus→circle, Möbius→circle, punctured torus→figure eight, ℝⁿ→point), contractible, loops, the fundamental group π₁ (loop composition), π₁(S¹)=ℤ and winding number, every field between the lines of a loop has its own (`#every-field`: how a computer fills a letter), π₁ of the figure eight is non-abelian, simply connected.
- **2.4 Manifolds and Surfaces** — locally Euclidean, charts, atlases, transition maps, dimension, examples, manifolds with boundary, smooth manifolds, tangent spaces, orientability (ant on a Möbius band), connected sum, classification of closed surfaces (S², Σ_g, sums of ℝP²'s), genus.
- **2.5 Simplicial Complexes** — simplices, faces, barycentric coordinates, simplicial complexes (closure & intersection rules), abstract simplicial complexes, realization, triangulations (hollow triangle, hollow tetrahedron, 3×3 torus grid, 7-vertex torus, 6-vertex ℝP²), orientation of simplices, simplicial maps, barycentric subdivision, Δ-complexes (brief), CW complexes (cells, attaching maps; torus = 1 vertex + 2 edges + 1 face).
- **2.6 The Euler Characteristic** — V−E+F, Euler/Descartes, proof idea, invariance under subdivision, Lhuilier's torus, χ = 2−2g and 2−k, χ for CW complexes, classification by (orientability, χ), foreshadow χ = b₀ − b₁ + b₂.
- **3.1 Cycles and Boundaries** — graphs first: cycles = even-degree edge sets, symmetric difference, cycle space, spanning trees & fundamental cycles, b₁ = E − V + c (Kirchhoff), b₀ = components; then fill in triangles: boundaries; **"a hole is a cycle that is not a boundary"**; homologous cycles (they sweep out a surface between them); loops on sphere/torus; 2-cycles and voids; the "how many holes does a straw have" debate.
- **3.2 Chains and the Boundary Operator** — C_k(K;ℤ/2) as sets of simplices with symmetric difference, mod-2 boundary ("faces counted an odd number of times"), ∂∂ = 0 mod 2 (each face counted twice), then orientations, C_k(K;ℤ), signed boundary, ∂∂=0 with signs, chain complexes, boundary matrices.
- **3.3 Homology Groups** — Z_k, B_k, B_k ⊆ Z_k, H_k = Z_k/B_k, classes, Betti numbers, b_k = n_k − rank ∂_k − rank ∂_{k+1}, full computations (point, two points, circle, disk, sphere, torus, wedge of circles), H₀ = components, reduced homology, Euler–Poincaré χ = Σ(−1)^k b_k, and the cliffhanger: mod 2 cannot tell the torus from the Klein bottle.
- **3.4 Computing Homology** — boundary matrices, rank by row reduction (ℤ/2, ℚ), Smith normal form over ℤ, torsion, Klein bottle H₁ = ℤ ⊕ ℤ/2, ℝP² H₁ = ℤ/2 and H₂ = 0 (∂ of all triangles = 2c), orientability and top homology, coefficients ℤ vs ℤ/2 vs ℚ, the live **homology calculator**, generators.
- **3.5 Maps, Invariance, and First Triumphs** — simplicial maps, chain maps, induced maps, functoriality, homotopy invariance (chain homotopy idea), singular homology, Hₙ(Sⁿ) ≠ 0, no-retraction, Brouwer fixed point theorem, invariance of dimension, degree, antipodal map, hairy ball theorem, Hurewicz H₁ = π₁^ab (commutator loop), Lefschetz (glimpse), Jordan curve (statement).
- **3.6 Exact Sequences and Mayer–Vietoris** — exactness, SES of chain complexes → LES (connecting map), relative homology, LES of a pair, excision (intuition), good pairs, Mayer–Vietoris (spheres, torus, Klein bottle), cellular chain complex, degrees, cellular computations (surfaces from words, ℝPⁿ), complex numbers from scratch (`complex-numbers`: i² = −1 as a quarter turn, distances multiply and angles add, conjugate, reciprocal, ℂ²), ℂPⁿ.
- **3.7 Knots and Links** — knots, links, ambient isotopy (vs homeomorphism and homotopy), mirror images and chirality, connected sum, prime knots, diagrams, crossing number, Reidemeister moves, knot invariants, writhe, Fox colourings and the determinant, knot complements (H₁ = ℤ by Mayer–Vietoris, meridian, longitude, linking number), the knot group (Wirtinger presentation recalled from 2.3; colourings = homomorphisms to dihedral groups), braids and Artin's presentation, closure, Alexander's and Markov's theorems, Seifert surfaces and Seifert's algorithm, χ = 2 − 2g − b, genus and its additivity, the Alexander polynomial (infinite cyclic cover, Seifert matrix), Conway's skein relation, the Kauffman bracket and Jones polynomial, Khovanov homology, which invariants separate which knots. Knots appear earlier as examples in 2.1 (one circle, many knots) and 2.3 (lassos and D₃).
- **3.8 Persistent Homology** — point clouds, scale, Čech & Vietoris–Rips (radius convention), nerve theorem (statement), filtrations, births/deaths, barcodes, diagrams, elder rule, stability theorem (statement), the reduction algorithm, applications with citations.
- **4.1 Cochains** — potentials on vertices, values on edges, δ as discrete gradient/curl, Kirchhoff's voltage law, "which edge labellings are gradients?", closed vs exact, the impossible staircase, Penrose triangle, arbitrage, H⁰ = locally constant functions, H¹ as obstruction, Hodge decomposition preview.
- **4.2 Cohomology Groups** — Cᵏ = Hom(C_k, G), δ = ∂ᵀ, δδ=0, Zᵏ, Bᵏ, Hᵏ, computations (circle, torus, sphere, ℝP², Klein bottle, with ℤ and ℤ/2), pairing ⟨φ, c⟩, contravariance f*, Universal Coefficient Theorem and the torsion shift.
- **4.3 Differential Forms** — vector calculus refresher, covectors, 1-forms as stacks of sheets, line integrals, wedge product, k-forms, exterior derivative d (grad/curl/div), d∘d=0, pullback, integration, generalized Stokes. Calculus is taught here from nothing: the slope at one spot (Figure 4.3.1), six rules for derivatives (sum, product, chain …), the running total (`running-total`, the fundamental theorem), mixed derivatives.
- **4.4 de Rham Cohomology** — closed/exact forms, H^k_dR, H⁰, the angle form dθ on ℝ²∖0 (∮ = 2π·winding), H¹_dR(S¹)=ℝ, Poincaré lemma, homotopy invariance, de Rham's theorem, integration pairing, physics (conservative fields, Ampère, Aharonov–Bohm).
- **4.5 The Cup Product** — wedge product on cohomology, simplicial cup product, graded commutativity, ring of T², T² vs S¹∨S¹∨S², ℝP² with ℤ/2, ℝPⁿ, ℂPⁿ, Künneth (glimpse), intersections.
- **4.6 Poincaré Duality** — fundamental class, dual cell decomposition, Hᵏ ≅ H_{n−k}, cap product, intersection numbers, consequences (symmetric Betti numbers, χ = 0 in odd dimensions), intersection form & signature (glimpse), ℤ/2 version for non-orientable, Alexander & Lefschetz duality (glimpse).
- **4.7 Sheaves and Čech Cohomology** — covers, nerves, nerve theorem, Čech cochains and cohomology (circle with 3 arcs; the 2-arc subtlety), presheaves, sheaves (locality & gluing), examples (continuous/locally constant functions, branches of √z and log z), sheaf cohomology as failure to glue, Penrose triangle, Leray, applications (sensor networks, cellular sheaves). \(e^{i\theta}\) as a name for a point of the unit circle; complex numbers themselves belong to 3.6 and are only recalled here. The logarithm ln belongs to 4.1.
- **4.8 Curvature and Characteristic Classes** — vector bundles (tangent bundle, Möbius line bundle), sections, hairy ball revisited, Poincaré–Hopf, Euler class, Gauss–Bonnet ∫K dA = 2πχ, Chern class/number, Dirac monopole & charge quantization, Berry phase and topological insulators (glimpse; a Chern number added up over the torus of momenta, Figure 4.8.11), Stiefel–Whitney w₁ and orientability. The angle excess on the sphere is proved (six slices, Figure 4.8.8); for other surfaces it is quoted.
- **5.1 Categories and Functors** — categories, examples, commutative diagrams, functors (co/contravariant), Hₙ and Hⁿ as functors, natural transformations (V→V** natural, V→V* not), Hurewicz and connecting maps as natural, universal properties (products, coproducts, kernels, cokernels), abelian categories (glimpse), Brouwer via functoriality.
- **5.2 Homological Algebra** — chain complexes & chain maps as a category, chain homotopy, snake lemma (diagram chase), LES from SES, Hom and ⊗, resolutions, Ext and Tor, both UCTs, Künneth, spectral sequences (what/why), Eilenberg–Steenrod axioms.
- **5.3 Horizons** — Hodge theory (harmonic forms, graph Hodge Laplacian, HodgeRank), generalized cohomology (K-theory, cobordism), homotopy groups πₙ (abelian for n ≥ 2: Figure 5.3.5), applications (TDA, sensor networks, robotics, neuroscience, topological phases; the quantum Hall staircase, Figure 5.3.8), a study path.

**Spine examples to reuse:** the hollow triangle (circle), the hollow tetrahedron
(sphere), the square torus aba⁻¹b⁻¹ (3×3 grid), the Klein bottle abab⁻¹, ℝP²
(6-vertex), the punctured plane ℝ²∖0 with the angle form, Lights Out, the
Königsberg bridges, letters of the alphabet, the coffee cup and doughnut.

**Rolling up the square.** Everywhere in the book the horizontal side a (gold) of the
glued square runs round the *tube* of the torus and the vertical side b (teal, in some
figures rose) round the *hole*, as chapter 2.2 introduces it. On the round torus this is
the map `(x, y) ↦ torus(u = y, v = x)`, which keeps the orientation: counterclockwise in the
square is counterclockwise seen from outside (`torusMap` in
`src/lib/figures/homology/homology-groups/surface3d.ts`, `orientedTorus` in
`src/lib/figures/cohomology/cup-product/bands3d.ts`; use one of these). A class of degree 1
is drawn as a *fence*, the curve whose crossings it counts. The fence of α (gold, α(a) = 1)
is parallel to b: it runs round the hole and counts trips round the tube. The fence of β
(teal, β(b) = 1) runs round the tube and counts trips round the hole.

**Two editions.** The book exists in English (`/…`) and in Persian (`/fa/…`). Each chapter has
one page per language with the same skeleton, and the two share their figures, whose words go
through `t(english, persian)` from `$lib/i18n`. A change to one page is a change to both:
`src/lib/content/parity.test.ts` compares headings, figures, theorems, exercises, citations and
formulas. In Persian the page runs from right to left, and panels that stand side by side in
HTML change places (on a phone they stand one above the other), so neither edition may say
“on the left” or “on the right” about a panel: name it by what it shows. `docs/PERSIAN.md`
has the voice, the typography and the word list.

## 6. Colour semantics (prose *and* figures)

| Colour | CSS var / TeX macro / three.js | Meaning |
|---|---|---|
| gold | `var(--gold-bright)` / `\cyc{}` / `'gold'` | cycles; the thing being measured; primary highlight |
| teal | `var(--teal)` / `\bdy{}` / `'teal'` | boundaries; exact things; "it bounds" |
| violet | `var(--violet)` / `\chn{}` / `'violet'` | chains; general elements; selections |
| rose | `var(--rose)` / `\hole{}` / `'rose'` | holes; obstructions; non-trivial classes |
| blue | `var(--blue)` / `\hlb{}` / `'blue'` | neutral structure; examples |
| green | `var(--green)` / `\hlg{}` / `'green'` | exercises; success; "consistent" |
| amber | `var(--amber)` | warnings |

Surfaces use the iridescent material. The background is always the panel that
`Figure` provides (night sky, or paper by day); never paint one of your own.

### Night and day

The book has two editions: a dark one (gold and ivory on a night sky) and a light one (navy ink
on ivory paper). It opens in the one the reader's device asks for, until they use the switch in
the top bar; then their choice is remembered. **You only ever draw the night.** Write
colours as you always would: the build gives each its day twin (`$lib/theme/twin.js` holds the
rules, `$lib/theme/preprocess.js` writes both into the styles and the markup). A glow becomes a
faint wash, the dark halo behind a label becomes paper, gold is deep in letters and lighter on
lines. The night edition is never changed by any of this, and a test says so.

What the build cannot see is a colour that a script hands out:

| Where the colour goes | Write | Why |
|---|---|---|
| an attribute, a style, KaTeX, a label | `both('#5fd6cf')` | both colours at once; CSS picks the right one at any moment |
| a 2D canvas | `now('#5fd6cf')`, and read `theme.day` in the `$effect` that draws | a canvas takes one colour, so it is drawn again when the reader changes over |
| three.js | the helpers of `$lib/three` (`color`, `glowTube`, `iridescent` …) | they make the material for the present edition; `Scene3D` builds the scene again when it changes |
| your own shader | `defines: dayDefine()` and `#ifdef DAY` | add light by night, take it away by day: `col += …` has nothing to add on white paper |

All of these come from `$lib/theme`, except `dayDefine`, which is in `$lib/three/materials`.

- **When a twin is not good enough**, choose it yourself: `both('#f9e9c4', '#c9932f')` in a script,
  `var(--day, #c9932f) var(--night, #f9e9c4)` in a style, or a rule that begins with
  `:global(html[data-theme='day'])`. A thing that has one colour in any light, such as a printed map,
  goes between `/* same by day */` and `/* /same by day */`.
- **Thin layers of gold** go beige by day. Backgrounds and fills are looked after; in three.js use
  `washColor('gold')` for a thin sheet.
- **Words for colours**: gold, teal, violet, rose and blue are true in both editions. White, dark,
  bright and pale are not. Say what the thing is (“the moving point”), or write
  `<Tone night="white" day="dark" />`.
- **Portraits** are gold on black. After adding one, run `python3 scripts/portrait-day.py name`
  to print it in sepia for the day.
- Look at every new figure in both editions: the sun or moon in the top bar changes over.

## 7. Components

All live in `src/lib/components/`. Import them explicitly.

### Prose (`prose/`)

| Component | Use |
|---|---|
| `Epigraph author source` + text child | opening quote — **verified quotes only** (§10) |
| `Definition`, `Theorem`, `Proposition`, `Lemma`, `Corollary` | formal statements (`title` or `head` snippet; optional `id` for links; `label` to override e.g. "Theorem (Brouwer)") |
| `Proof` | proof body; a ∎ is added automatically |
| `Example`, `Intuition`, `KeyIdea`, `Warning` (label "Careful"), `Remark`, `History`, `Recap`, `Question` ("Pause and ponder"), `Notation`, `Ahead` ("Where this is going") | callouts, all `title`/`head`/`id` |
| `Exercise level={1|2|3} title` + `{#snippet hint()}` + `{#snippet solution()}` | exercises; hint and solution are collapsible |
| `Conjecture k="key"` + a short child paragraph | an open (or recently settled) problem from `src/lib/content/conjectures.ts`; the record supplies the statement, status badge, what is known, a way in and the citations, and the box joins the Open Problems page. The child ties it to the section. Each record is shown exactly once, in its `chapter` (tested). Statuses carry the date `ASOF`; when a claim is unrefereed say so, and re-check every status before changing `ASOF`. |
| `Figure size="normal|wide|full" title hint num` + `{#snippet caption()}` | wraps every figure; `hint` says how to interact ("Drag to rotate · click an edge") |
| `SignNote to="part/slug"` + one short sentence | the quiet footnote of a figure, inside `Figure` after the figure itself: names a sign that the figure uses before its chapter, and links that chapter. Only where the sign has no name yet |
| `Term t="glossary-key"` + text | glossary popover; use on first use of a term from another chapter |
| `Ref to="part/slug" hash?` | cross-reference link (renders "§3.2 Chains and…" if no children) |
| `Hl k="key" c="gold|teal|…"` | linked highlighting: hovering sets `hl.key` (from `$lib/stores/ui.svelte`) so your figure can emphasise the matching object |
| `Scrub bind:value min max step format` | inline draggable number in prose |
| `TeX tex display?` | runtime math |
| `MatrixView M rowLabels colLabels highlightRows highlightCols cellClass caption onhover onclick` | interactive matrices |
| `FurtherReading items` | annotated reading list (`{title, author, url, note, kind, free}`) |
| `Aside` | small marginal remark |

### The film of a chapter

The films of the course are listed in `$lib/content/films.ts` (number, YouTube id, chapter, title in both languages, length); their
pictures lie in `static/pictures/films`. A film that stands in the list appears below the title of its chapter by itself, in both
languages. YouTube is only loaded when the reader presses play.

### UI controls (`ui/`)

`Slider bind:value min max step label format`, `Toggle bind:checked label`,
`Segmented bind:value options=[{value,label}]`, `Button variant="ghost|gold|subtle" onclick`,
`StepControls bind:step count labels interval`, `Controls` (a styled bar to hold
controls under a figure: `<Controls>…</Controls>`).

The one main action of a place is `variant="gold"`: tinted glass (`--glass…` in
`app.css`), never a solid block of gold. Badges and pressed chips are tinted too:
`color-mix(in srgb, var(--gold) 15–22%, transparent)` with a thin edge of the same
colour. `DuoIcon` draws a two-colour icon that moves when it is pointed at; the
reference pages and their icons are listed in `$lib/content/shelf.ts`.

### 2D diagrams (`svg/`)

- `Svg viewBox maxHeight label` — responsive canvas with shared defs:
  arrowheads `marker-end="url(#arrow-gold)"` (also teal, violet, rose, blue,
  green, amber, ivory, dim), mid-arrows `url(#arrowmid-…)`, filters `url(#glow)`,
  `url(#glow-strong)`, gradient `url(#vertex-fill)`.
- `SvgTeX x y tex size color w h anchor` — KaTeX label inside SVG.
- `ComplexView2D K pos selected vertexColor edgeColor triColor edgeLabel
  vertexLabel triLabel orient interactive onpick onhover` — draws a simplicial
  complex from the math engine; indices are `K.simplices[k]` indices. Use it for
  chains, cycles, cochains (edge labels), boundary demos. Must be inside `<Svg>`.
- `GluingSquare preset="torus|klein|rp2|sphere|cylinder|mobius|plain" x y size corners sides`
  — gluing diagram with arrows; inside `<Svg>`.

Write your own SVG freely for anything else. Keep strokes ~1.5–3px, use the
palette, label with `SvgTeX`, and make everything work at 360px wide.

**Vector fields.** Small arrows, centred on their grid points, at most about 60% of the
distance between neighbours, so that no two ever touch; let colour or a flow texture carry
the field and let the arrows only say which way. Leave out the arrows that would lie under
a loop, a zero or a handle.

**Numbers in discs, diamonds and pills.** Leave air: the ink of the label reaches about 60%
of the way from the centre to the edge. `fitLabel(r, '+1')` from
`$lib/components/svg/fit` gives the size; centre it with `dy="0.36em"` and
`text-anchor="middle"`. A diamond has to be larger than a disc for the same label.

**Focus.** The focus ring is for the keyboard. Never style `:focus` in a figure, only
`:focus-visible`, and never let `onfocus` switch on a highlight that a mouse click would leave
behind (test `e.currentTarget.matches(':focus-visible')` first). `app.css` and the root layout
keep the rings of clicked shapes away.

### Highlighting symbols in a formula

Use `FormulaPicker` (`$lib/components/ui/FormulaPicker.svelte`): it measures the ink of the symbols
(`$lib/katex/ink`) and lays a frame of even width round them. Never give a background to an `\htmlClass`
span: KaTeX puts the space between symbols inside the span, so the highlight comes out lopsided.

### 3D (`three/` and `$lib/three/*`)

```svelte
<script lang="ts">
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { glassMesh, iridescent, glowTube, glowPoint } from '$lib/three/materials';
	import { torus, surfaceGeometry, SurfaceCurve, loopPath } from '$lib/three/surfaces';

	let p = $state(1); // reactive input from a slider
	let api: { setP(v: number): void } | null = null;

	function setup({ scene, THREE, invalidate, label }: SceneContext) {
		const f = torus(1.6, 0.6);
		scene.add(glassMesh(surfaceGeometry(f, 160, 64), { opacity: 0.85, grid: [48, 20] }));
		let loop = glowTube(new SurfaceCurve(f, loopPath(p, 1)), { color: 'gold', closed: true });
		scene.add(loop);
		label([0, 1.2, 0], 'a (TeX via $lib/katex/render tex())', { className: 'gold' });
		api = {
			setP(v) {
				scene.remove(loop);
				loop = glowTube(new SurfaceCurve(f, loopPath(v, 1)), { color: 'gold', closed: true });
				scene.add(loop);
				invalidate();
			}
		};
		return { dispose: () => (api = null) };
	}
	// Read the reactive value FIRST. The scene is created lazily (when scrolled into
	// view), so on the effect's first run `api` is null; writing `api?.setP(p)` would
	// short-circuit before `p` is read, the effect would track nothing, and the slider
	// would silently do nothing.
	$effect(() => {
		const v = p;
		api?.setP(v);
	});
</script>

<Figure size="wide" hint="Drag to rotate">
	<Scene3D {setup} height={440} controls={{ autoRotate: true }} camera={{ position: [0, 3, 6.5] }}
		label="Describe the figure for screen readers" />
	{#snippet caption()}What to notice, in one or two sentences, with math \(a\).{/snippet}
</Figure>
```

- `Scene3D` creates its WebGL context lazily when scrolled into view, renders
  only while visible, caps live contexts, and disposes everything in the scene
  graph automatically. Props: `setup`, `height`, `camera {position,target,fov}`,
  `controls` (`false` or `{autoRotate, zoom, pan, minDistance, maxDistance, …}`),
  `animate` (render every frame; needed for shimmer/animations), `label`, and
  children (HTML overlay).
- `setup(ctx)` may return `{ update(t, dt), dispose() }`. `ctx` has `THREE, scene,
  camera, renderer, controls, canvas, container, reducedMotion, invalidate(),
  onFrame(cb), label(pos, html, {className, normal}), pick(event, objects),
  project(v)`. Label `className` may be `gold teal violet rose blue small tag`.
- Materials (`$lib/three/materials`): `iridescent(opts)`, `glassMesh(geometry,
  opts)` (two-pass transparent), `glowTube(curve, {color, radius, closed, halo})`,
  `glowPoint(pos, {color, size})`, `pointCloud(positions, opts)`,
  `faceMaterial(color, opacity)`, `setGlowColor(obj, color)`, `palette`.
  Iridescent options: `opacity, grid:[u,v], gridStrength, gridColor, film, hue,
  tint, tintMix, rim, brightness, clippingPlanes`; `uniforms.uHighlight /
  uHighlightRect / uHighlightColor` paint a uv-rectangle.
- Surfaces (`$lib/three/surfaces`): `torus, sphere, cylinder, annulus, disk, plane,
  mobius, kleinBottle, kleinFigure8, boy` (ℝP²), `surfaceGeometry(fn, su, sv)`,
  `surfaceNormal` (points *inward* on the torus and the cylinder), `outwardNormal(fn, u, v, target)`,
  `SurfaceCurve(fn, path, offset)` (offset > 0 lies outside), `loopPath(p, q)`, `smoothLoop(points)`.
- Curves by formula: `curveOf((s, p) => p.set(…))`, `flatCircle(r, y)`; `arrowHead(curve, at, {color, size})`
  (in materials) shows which way a curve runs.
- Several things side by side (`$lib/three/shelf`): `shelf(ctx, n, (w, h) => places)` gives `{slots, label, update}`;
  each thing keeps its place on the plate and turns about its own centre, in one scene instead of n.
  Use a long lens (`fov: 9`, camera about 20 away). Figures 0.9.5, 2.5.12, 3.1.8, 3.5.10.
- Things that are whole in space and end up flat (`$lib/three/press`): `presser(camera)` gives `at(s, whole, out)`, the
  turn of a thing that is pressed flat by `s`; whole, it turns with the drag; flat, it faces the reader and only leans.
  Figures 2.6.2, 2.6.3, 2.6.9.
- Everyday objects (`$lib/three/everyday`): `mug()`, `trousers()`, `shirt()`, meshed from a formula by
  `meshField` in `$lib/three/implicit`, with charts so that parts can be coloured.
- Real stone, wood, brass and water (`$lib/three/real`): `lamps(ctx, reach)` sets a warm lamp with shadows, a light from behind and a room that
  metal reflects, for night and day; `stuff({map, scale, …})` is a material with a pattern laid on from three sides; `pattern(name)` loads
  limestone, moss, walnut or slate. Figures 0.9.9 (`$lib/three/euclid-machine`) and 0.9.10 (`$lib/three/planet`). Load them with `import()`.
- Flat or one-sided things should sway (`rotation.y = 0.5 * sin t`) rather than spin, so that they are never seen edge on.
- Complexes (`$lib/three/complex3d`): `buildComplex3D(K, positions, opts)` →
  `{group, setEdge(i,c), setVertex(i,c), setFace(i,c), reset(), pickables}`;
  `solids.tetrahedron()`, `solids.octahedron()`.
- **Reactivity pitfall:** in `$effect`, read every reactive value before any
  `api?.…` call (see the example above), or make `api` itself `$state`.
- **Colours in custom shaders:** pass `shaderColor(name)` (not `color(name)`) to
  ShaderMaterial uniforms; `color()` is for three.js built-in materials. The
  helpers in `materials.ts` already do this.
- Keep it light: ≤ 6 Scene3D per chapter; reuse geometry; no per-frame
  allocation in `update`; respect `ctx.reducedMotion` for auto-play.

### Math engine (`$lib/math/*`, tested)

- `new SimplicialComplex(simplices)` (faces added automatically; vertices are
  integers) → `.simplices[k]`, `.count(k)`, `.fVector`, `.indexOf(s)`,
  `.boundaryMatrix(k)`, `.boundaryColumns(k)`, `.boundary(k, chain)`,
  `.coboundary(k, cochain)`, `.eulerCharacteristic()`, `.maximal()`, `.induced(pred)`.
- `isClosedSurface(K)`, `isOrientable(K)`.
- `homology(K, 'Z'|'Z2'|'Q')` → `[{rank, torsion}]`; `cohomology(K, coeff)`;
  `bettiNumbers(K)`; `groupName(g)` ("ℤ² ⊕ ℤ/2"), `groupTeX(g)`.
- `new Z2HomologyBasis(K, k, preferredCycles?)` → `.generators`, `.isCycle(chain)`,
  `.isBoundary(chain)`, `.classOf(chain)`; `boundaryZ2(K, k, chain)`.
- `smith(M)` (invariant factors), `rankZ2(M)`, `rankQ(M)`, `transpose`, `matmul`,
  `BitVec`, `conjugateGradient`.
- Examples (`$lib/math/examples`): `point, twoPoints, interval, circle(n), disk,
  figureEight, sphereTetra, sphereOcta, ball, torus7, projectivePlane6, mobius5,
  torusGrid(n,m), kleinGrid(n,m), genus2, gridSurface(kind,n,m)` (kind torus,
  klein, cylinder, mobius; returns `{complex, vertexGrid, flatTriangles}`), and the
  `examples` registry.
- Persistence (`$lib/math/persistence`): `ripsPersistence(points, maxScale)` →
  `{simplices, bars}`; `ripsAt(f, eps)`; `bettiAt(f, eps)`; sample clouds
  `noisyCircle, twoCircles, figureEightCloud, blobCloud`; `mulberry32(seed)`.
- Hodge (`$lib/math/hodge`): `hodgeDecompose(K, edgeValues)` →
  `{potential, gradient, curl, harmonic, circulation}`.

Note that `ripsPersistence` uses the *diameter* as the edge parameter: an edge appears
at its length. If you present the radius convention, an edge of length L appears at
radius r = L/2 — convert in the UI.

## 8. Figure design rules

1. **One idea per figure.** Before building, write the caption: what should the
   reader notice? If you can't say it in two sentences, split the figure.
2. **Interactive = something to discover.** Give the reader a question to answer
   by playing ("Can you find a loop that is not a boundary?"), immediate visual
   feedback, and a readout (numbers/formulas updating live).
3. **Affordances:** every interactive figure sets `hint` on `<Figure>`; clickable
   things change on hover; controls are labelled.
4. **Readouts with math:** show live formulas (`<TeX>`) beside the picture, e.g.
   \(V − E + F = 8 − 12 + 6 = 2\).
5. **Step-throughs** for processes (row reduction, gluing, boundary of a
   boundary): use `StepControls`, one change per step, with a label per step.
6. **Mobile:** must work at 360–400px width; touch targets ≥ 32px; no hover-only
   information.
7. **Accessibility:** `label` on Scene3D and Svg; keyboard focus for clickable
   SVG items when practical; never encode meaning only in colour (also use
   shape, labels or thickness).
8. **Motion:** auto-rotation and auto-play only when `prefers-reduced-motion` is
   off (`ctx.reducedMotion`). Animations ease (no linear jerks), 300–900ms.
9. **Beauty:** iridescent surfaces with fine grid lines, glowing gold cycles,
   soft halos, generous padding, centred compositions, consistent palette. Look
   at your screenshots and polish until it looks like a page from a luxurious
   illustrated book.

## 9. Files you own, and files you must not touch

- **Own:** your chapter routes `src/routes/(book)/<part>/<slug>/+page.svelte`;
  a folder for your figure components `src/lib/figures/<part>/<slug>/` (create it;
  PascalCase `.svelte` files and `.ts` helpers; optional `*.test.ts`); one
  glossary file per chapter `src/lib/content/glossary/<part>--<slug>.ts`
  exporting `entries: GlossaryEntry[]` (see `types.ts` and the example
  `homology--homology-groups.ts`).
- **Do not edit** anything else (shared components, styles, the TOC, other
  chapters, configs, package.json). Several authors work in parallel; edits
  outside your area will be lost or cause conflicts. If a shared component
  lacks something you need, copy it into your figures folder and adapt it, and
  mention it in your final report.
- No new npm dependencies.

## 10. Quotes, history and sources

- **Only verified quotes.** Use quotes from the verified banks in the research
  reports (`research-prereqs.md` "Epigraph bank", `research-homology.md` §8.2,
  `research-cohomology.md` when available) or quotes you verify yourself against
  a primary/trustworthy source. If you can't verify, don't quote. No invented or
  misattributed quotes (e.g. "Point set topology is a disease…" is misattributed
  — never use it).
- Portraits in history boxes (`people="bott,hirzebruch"`): a new drawing in `static/portraits` also needs an
  entry in `$lib/content/people` and its three numbers (crown, chin, middle of the head) in
  `$lib/content/portraits`; from these every portrait is framed inside the box with heads of the same size.
  Every portrait is then drawn once more with one or two others, as one plate, so that they all match (people
  who share a box always together): `scripts/portrait-plates.py` has the steps (sheet, draw, cut) and the prompt.
  Last, `scripts/portrait-day.py` prints it in sepia for the light edition.
- History boxes: dates and names must be right; prefer one vivid, accurate
  detail over a list.
- Further reading: real books, papers, notes and videos with working URLs, taken
  from the research reports or verified by you.

## 11. Checking your work (required before you finish)

1. `npm run check` — TeX-aware svelte-check; **0 errors** and no warnings in your files.
2. `npm test` — passes (add tests for any computed claims you make). Whole-book
   tests check that every glossary entry's math compiles, that its anchor and
   see-also keys exist, that every `<Term t="…">` resolves, and that figures
   are numbered in order.
3. `npm run build` — passes (TeX errors fail here with file:line).
4. Screenshots: serve the build and photograph your pages at desktop and phone sizes:
   ```sh
   (cd build && python3 -m http.server <PORT> >/dev/null 2>&1 &)
   SHOT=/tmp/claude-0/-home-user-homology/8d8977ca-b54f-5fd0-91c6-dd0b17902683/scratchpad/shot.mjs
   FULL=1 WAIT=2500 node $SHOT http://localhost:<PORT> ./screenshots /topology/spaces/
   SCROLL=2400 WAIT=3000 node $SHOT http://localhost:<PORT> ./screenshots /topology/spaces/   # a viewport at y=2400 (3D figures initialise when scrolled into view)
   W=390 H=844 FULL=1 SUFFIX=-mobile node $SHOT http://localhost:<PORT> ./screenshots /topology/spaces/
   ```
   Then open the PNGs with the Read tool and **look**. Fix overlaps, cramped
   labels, illegible colours, empty canvases, broken layouts on mobile.
   (WebGL works in this headless browser via SwiftShader.)
5. Re-read your chapter as the beginner reader. Is every symbol explained? Is
   there a picture for every big idea? Would you enjoy reading it?
6. Commit your work on your branch with clear messages. Do not push.
