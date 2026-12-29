"""Who looks like whom, at ten scales (figure 0.5.7, in the chapter on distance), from the fifth film.

Each of the 72 portraits that the film had is cut into 1 x 1, 2 x 2, 4 x 4 … 448 x 448 tiles. At each of these scales, everybody has somebody
who is closest: the one with the smallest distance, which is the root of the sum of the squares of all differences.

(The set is fixed, so that the film and the text of the chapter stay right when the book gets more portraits.)

Writes src/lib/figures/prelude/distance/scales.json. Run it from the root of the repository after a portrait has changed:
    python3 scripts/portrait-scales.py        needs numpy and pillow
"""
import glob
import json
import os

import numpy as np
from PIL import Image

OUT = 'src/lib/figures/prelude/distance/scales.json'
LATER = {'archimedes', 'cicero', 'fourier', 'garfield'}  # came after the film; so does everybody new
keys = json.load(open(OUT))['keys'] if os.path.exists(OUT) else sorted({os.path.basename(p)[:-5] for p in glob.glob('static/portraits/*.webp')} - LATER)
SIZES = [1, 2, 4, 7, 14, 28, 56, 112, 224, 448]
part, top = 0.82, 0.06  # the same square out of every portrait as in portrait-cloud.py
a, h = int((0.5 - part / 2) * 640), int(part * 640)

faces = [Image.open(f'static/portraits/{k}.webp').convert('L').convert('F').crop((a, int(top * 640), a + h, int(top * 640) + h)) for k in keys]
near, far = [[] for _ in keys], [[] for _ in keys]
for n in SIZES:
    A = np.array([np.asarray(f.resize((n, n), Image.BOX), float).ravel() / 255 for f in faces])
    G = A @ A.T
    s = np.diag(G)
    D = np.sqrt(np.maximum(s[:, None] + s[None] - 2 * G, 0))
    np.fill_diagonal(D, np.inf)
    for i in range(len(keys)):
        j = int(D[i].argmin())
        near[i].append(j)
        far[i].append(float(f'{D[i, j]:.4g}'))

json.dump({'sizes': SIZES, 'keys': keys, 'near': near, 'distance': far}, open(OUT, 'w'), separators=(',', ':'))
for k in ('descartes', 'euler', 'galois', 'gauss'):
    i = keys.index(k)
    print(k, [(n, keys[j], d) for n, j, d in zip(SIZES, near[i], far[i])])
