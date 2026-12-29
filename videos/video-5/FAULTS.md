# Video 5, careful pass (tick when repaired and checked zoomed)
ENGINE
[x] Thread: arcs stop exactly at lines (cut end), closing circle without bump, head glow soft before closing
[x] Wedge: one shape with outline (fill + radii + emphasised arc)
[x] horizontal line texture in dark backgrounds: not in the 4K film (contrast raised 18 times: only the fine dither, one level)
SCENES
[x] town: numbers/? on busy buildings; bird too big
[x] promise: thick stick vs corners
[x] pour: tiles in flight overlap; 9+16=25 loose; a2 b2 c2 inside squares at the end
[x] frame: triangles fly across the frame; seams; two frames unequal size
[x] wall: footnote patch
[x] garfield: seams, right edge
[x] stairs: stray line at start; 5-line and stair-line double; footnote crossed
[x] seven: bird one wing; bokeh crosses line
[x] clay: hand; glow offset; sqrt2 near tablet
[x] apart: axis numbers small/near dots; labels (4,6), 4 on grid lines
[x] more: plus near blocks
[x] pair: 468 tiles stream across portraits
[x] grow: bars dim/bright flicker 501-508
[x] rat: footnote near box; firing triangles line; cloud passes over the box
[x] crane: faint dashed bits at the right 554.4
[x] ant: solids glow clipped? 632
[x] roll: gap in gold rim 650
[x] same: ring broken at the legs
[x] earth: 704 empty line only
[x] cat: 16 cm mark starts inside the ball
[x] bend: arcs
[x] slices: flying slices overlap -> unroll as two combs, interlock
[x] three: pizza->star cross fade -> cut star out of the pizza
[x] unroll: colours while opening 858
[x] grave: flat gold jagged thing 872.8
[x] spring: end-on ring thick (perspective) ; edge-on circle ; walls 971
[x] sinus: robe looks like a lamp shade
[x] circles: cat outline rough 1020
[x] turns: bump in second turn
[x] post/count: post + base as one solid
[x] answer: numbers on blocks
[x] curved: top of arc
[x] book: first card cropped
[x] page: shadow frame

ENGINE, second round (done)
[x] Wire: joints share the seam, shares add up to one: no sparks, no missing pixels; coordinates from gl_FragCoord
[x] Lines on a ball: the ball steps back in depth (polygonOffset units), halo never bitten
[x] Proof drawings: tidy(): every stretch of line exactly once
[x] dusk(): the lowest strip of a busy picture sinks into the night for a footnote

LAST LOOK, large (done)
[x] arcs and circles: grow exactly to their end, never past it; a closed curve is one line; a full Sector has no seam
[x] lines cover each other instead of adding, so a crossing is never brighter
[x] huge zooms: measure from the middle, or the picture trembles
[x] pale materials do not write depth
[x] taxi close up: painted arches covered the wheels, no doors, no face -> a real model (taxi.py)
[x] Earth: coarse coast and square lights during the dive -> a map eight times as sharp for that region (earth2.webp); rings on the 180 degree line drawn at all three places
[x] same: ring of light evenly round the coin, then exactly on the rim of the wheel
[x] post: loops without hooks
