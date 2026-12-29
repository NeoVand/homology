"""The 72 portraits of the fifth film as points in 784 dimensions, and the directions from which figure 0.5.8 (in the chapter on
distance) looks at them.

Every portrait is cut into 28 x 28 tiles, as in portrait-scales.py. The first direction u points from Leibniz to Descartes; at right angles to
it, the portraits differ most in the directions q1, q2 and q3. All four have length 1, so every picture made with them is a true shadow. The
file has these four coordinates of everybody, and the real distance between any two (times 100, for i > j in the order 10, 20, 21, 30, ...).

Writes src/lib/figures/prelude/distance/shadow.json. Run it from the root of the repository after a portrait has changed:
    python3 scripts/portrait-shadow.py        needs numpy and pillow
"""
import json

import numpy as np
from PIL import Image

OUT = 'src/lib/figures/prelude/distance/shadow.json'
keys = json.load(open('src/lib/figures/prelude/distance/scales.json'))['keys']
part, top = 0.82, 0.06  # the same square out of every portrait as in portrait-scales.py
a, h, t = int((0.5 - part / 2) * 640), int(part * 640), int(top * 640)


def tiles(k):
    g = Image.open(f'static/portraits/{k}.webp').convert('L').convert('F').crop((a, t, a + h, t + h))
    return np.asarray(g.resize((28, 28), Image.BOX), float).ravel() / 255


X = np.array([tiles(k) for k in keys])
d, l = keys.index('descartes'), keys.index('leibniz')
u = (X[d] - X[l]) / np.linalg.norm(X[d] - X[l])
Y = X - X.mean(0)
q = np.linalg.svd(Y - np.outer(Y @ u, u), full_matrices=False)[2][:3]
C = Y @ np.vstack([u, q]).T
D = np.linalg.norm(X[:, None] - X[None], axis=2)
print('Descartes and Leibniz:', round(D[d, l], 3))
json.dump(
    {'keys': keys, 'c': [[round(float(x), 3) for x in r] for r in C], 'far': [round(100 * D[i, j]) for i in range(len(keys)) for j in range(i)]},
    open(OUT, 'w'),
    separators=(',', ':'),
)
