"""The portraits of the book as one cloud of points (figure 3.8.2, in the chapter on
persistent homology; how many there are stands in its title and text), from the fourth film.

Every portrait is cut into 28 x 28 tiles, so it is a list of 784 numbers. From these lists come the distances between any
two portraits, and the shadows of the cloud (principal components). The places on the map are the widest shadow, stretched
to the frame and moved apart until nobody hides anybody.

Writes static/cloud/night.webp and day.webp (all heads, cut out, 9 across) and
src/lib/figures/homology/persistence/faces.json and tiles.json. Run it from the root of the repository after a portrait has changed:
    python3 scripts/portrait-cloud.py        needs numpy, scipy and pillow
"""
import glob
import json
import os

import numpy as np
from PIL import Image
from scipy import ndimage as nd

keys = sorted(os.path.basename(p)[:-5] for p in glob.glob('static/portraits/*.webp'))
n = len(keys)
ACROSS, CELL = 9, 208

# ── 784 numbers for each ───────────────────────────────────────────────────────────────────────────────────────────
part, top = 0.82, 0.06  # the same square out of every portrait
a, h = int((0.5 - part / 2) * 640), int(part * 640)


def tiles(k):
    g = np.asarray(Image.open(f'static/portraits/{k}.webp').convert('L').resize((640, 640), Image.LANCZOS), float) / 255
    g = g[int(top * 640) : int(top * 640) + h, a : a + h]
    return (np.asarray(Image.fromarray((g * 255).astype('uint8')).resize((28, 28), Image.BOX), float) / 255).ravel()


A = np.array([tiles(k) for k in keys])
A /= A.max(1, keepdims=True)
D = np.sqrt(((A[:, None] - A[None]) ** 2).sum(-1))
U, s, V = np.linalg.svd(A - A.mean(0), full_matrices=False)
X = (A - A.mean(0)) @ V.T
# (the sign of a direction is arbitrary: bald heads and white beards to the right, dark curls to the left and down)
for q, (k, sign) in enumerate((('eilenberg', 1), ('descartes', -1), ('alexandrov', 1))):
    if X[keys.index(k), q] * sign < 0:
        X[:, q] *= -1


# ── the map ────────────────────────────────────────────────────────────────────────────────────────────────────────
def rank(v):
    return np.argsort(np.argsort(v)) / (n - 1) * 2 - 1


def relax(Q, wide, high, w, h, rounds=30000):
    """Whoever is still too close is moved apart, now and then along the longer way, until nobody hides anybody."""
    rng = np.random.default_rng(1)
    best = (0, Q)
    for it in range(rounds):
        d = Q[:, None] - Q[None]
        ox, oy = w - np.abs(d[..., 0]), h - np.abs(d[..., 1])
        hit = (ox > 0) & (oy > 0)
        np.fill_diagonal(hit, False)
        if it % 25 == 0:
            m = (np.maximum(np.abs(d[..., 0]) / w, np.abs(d[..., 1]) / h) + 9 * np.eye(n)).min()
            if m > best[0]:
                best = (m, Q.copy())
            if m > 0.9:
                break
        flip = np.triu(rng.random(ox.shape) < 0.12, 1)
        ax = (ox / w < oy / h) ^ (flip | flip.T)
        F = np.zeros_like(Q)
        F[:, 0] += np.where(hit & ax, ox * np.sign(d[..., 0] + 1e-9), 0).sum(1) * 0.12
        F[:, 1] += np.where(hit & ~ax, oy * np.sign(d[..., 1] + 1e-9), 0).sum(1) * 0.12
        Q = np.clip(Q + F, [-wide, -high], [wide, high])
    return best[1]


def spread(wide, high, w=0.80, h=0.86, even=0.38):
    P = X[:, :2] / np.abs(X[:, :2]).max(0)
    P = (1 - even) * P + even * np.c_[rank(P[:, 0]), rank(P[:, 1])]
    Q = P * [wide * 0.967, high * 0.965]
    T = Q.copy()
    for it in range(8000):
        F = (T - Q) * (0.02 if it < 4000 else 0.004 if it < 6000 else 0)
        d = Q[:, None] - Q[None]
        ox, oy = w - np.abs(d[..., 0]), h - np.abs(d[..., 1])
        hit = (ox > 0) & (oy > 0)
        np.fill_diagonal(hit, False)
        ax = ox / w < oy / h
        F[:, 0] += np.where(hit & ax, ox * np.sign(d[..., 0] + 1e-9), 0).sum(1) * 0.12
        F[:, 1] += np.where(hit & ~ax, oy * np.sign(d[..., 1] + 1e-9), 0).sum(1) * 0.12
        Q += F
        Q = np.clip(Q, [-wide, -high], [wide, high])
    Q = relax(Q, wide, high, w, h)
    print('true to the shadow:', [round(np.corrcoef(Q[:, i], X[:, i])[0, 1], 3) for i in (0, 1)])
    return Q


# ── the heads, cut out ─────────────────────────────────────────────────────────────────────────────────────────────
S = 448
yy, xx = np.mgrid[0:S, 0:S] / S
DISK = np.hypot(*np.mgrid[-15:16, -15:16]) <= 15.5


def head(k):
    im = np.asarray(Image.open(f'static/portraits/{k}.webp').convert('RGB').resize((S, S), Image.LANCZOS))
    m = nd.gaussian_filter(im.max(2).astype(float), 2) > 9
    m = nd.binary_closing(np.pad(m, 32), DISK)[32:-32, 32:-32]
    parts, _ = nd.label(m)
    m = nd.binary_fill_holes(parts == 1 + np.argmax(np.bincount(parts.ravel())[1:]))
    soft = nd.gaussian_filter(nd.binary_erosion(m, np.ones((5, 5)), border_value=1).astype(float), 2.2)
    r = np.hypot((xx - 0.5) / 0.5, (yy - 0.48) / 0.53)
    soft *= 1 - np.clip((r - 0.82) / 0.18, 0, 1)
    return soft * (1 - np.clip((yy - 0.80) / 0.17, 0, 1) ** 1.5)


masks = [head(k) for k in keys]
os.makedirs('static/cloud', exist_ok=True)
for name, folder in (('night', ''), ('day', 'day/')):
    sheet = Image.new('RGBA', (ACROSS * CELL, -(-n // ACROSS) * CELL))
    for i, k in enumerate(keys):
        im = np.asarray(Image.open(f'static/portraits/{folder}{k}.webp').convert('RGB').resize((S, S), Image.LANCZOS))
        card = Image.fromarray(np.dstack([im, (np.clip(masks[i], 0, 1) * 255).astype(np.uint8)]))
        sheet.paste(card.resize((CELL, CELL), Image.LANCZOS), (i % ACROSS * CELL, i // ACROSS * CELL))
    sheet.save(f'static/cloud/{name}.webp', quality=82, method=6, exact=True)
    print(name, sheet.size, os.path.getsize(f'static/cloud/{name}.webp') // 1024, 'KB')

pairs = [(i, j) for i in range(n) for j in range(i)]
r3 = lambda M, d=3: np.round(M, d).tolist()
json.dump(
    dict(
        keys=keys,
        # the widest shadows, and a poor one: two directions in which the pictures hardly differ
        shadow=r3(X[:, :3]),
        poor=r3((A - A.mean(0)) @ V[[52, 57]].T),
        map=r3(spread(6.2, 3.02, 0.80, 0.86, 0.55), 2),
        tall=r3(spread(3.6, 4.9, 0.8, 0.88, 0.55), 2),
        # a hundred times the distance, for the pairs (1,0), (2,0), (2,1), (3,0), ...
        distances=[round(100 * D[i, j]) for i, j in pairs],
    ),
    open('src/lib/figures/homology/persistence/faces.json', 'w'),
    separators=(',', ':'),
)
# the tiles of a few more people to compare with Descartes (his and those of Leibniz are in src/lib/three/grays.json)
json.dump({k: r3(A[keys.index(k)]) for k in ('gauss', 'noether', 'eilenberg')}, open('src/lib/figures/homology/persistence/tiles.json', 'w'), separators=(',', ':'))
