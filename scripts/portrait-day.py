#!/usr/bin/env python3
"""The portraits by day: static/portraits/*.webp (gold on black) → static/portraits/day/*.webp.

By night the drawings are gold light on black, and the black vanishes. On paper they have to be dark ink
instead, but turning them inside out would give negatives. So the person is first told from the black
behind them, and is then printed in sepia with light and shadow where they were: a face stays light, a
coat stays dark, and the black around them becomes the white of the paper. The pictures are laid on the
page with the multiply mode. Nothing of the drawing itself is changed. Only light hair that flies about
(FLYAWAY below) needs more: the black between its strands is not part of the head, so out there the
strands themselves are drawn in ink, as an engraver would do it on paper.

    python3 scripts/portrait-day.py [name …]        needs numpy, scipy and pillow
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = Path(__file__).resolve().parent.parent / 'static' / 'portraits'
INK = np.array([52, 30, 10]) / 255
PAPER = np.array([1.0, 1.0, 1.0])
FLYAWAY = {'nash', 'thouless', 'bowditch', 'hobbes', 'laplace', 'whitehead', 'wiles'}  # light hair with loose strands


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def strands(light: np.ndarray, ink: np.ndarray, tone: np.ndarray) -> np.ndarray:
    """Round the solid part of the head, loose light strands become fine dark ones, and the black between them paper."""
    n = light.shape[0]
    solid = nd.binary_opening(nd.gaussian_filter(light, n / 160) > 0.42, iterations=round(n / 70))
    parts, count = nd.label(solid)
    solid = nd.binary_fill_holes(parts == 1 + int(np.argmax(nd.sum(solid, parts, range(1, count + 1)))))
    loose = smooth(nd.distance_transform_edt(~solid), 0.5, n / 90)
    loose = loose * (1 - smooth(np.linspace(0, 1, n)[:, None], 0.47, 0.55))  # hair only, not the shoulders
    return ink * (1 - loose) + 0.8 * np.clip((tone - 0.08) / 0.6, 0, 1) * loose


def day(rgb: np.ndarray, flyaway=False) -> np.ndarray:
    light = rgb.max(axis=2)  # gold: the red channel, in effect
    n = light.shape[0]
    # how much is drawn around each place, whatever the hatching: near 0 in the black behind the person
    near = nd.gaussian_filter(nd.maximum_filter(light, size=max(3, n // 128)), n / 320)
    empty = near < 0.055
    # what is behind the person is the empty part that reaches the top or the sides; dark hair does not
    parts, _ = nd.label(empty)
    rim = np.unique(np.concatenate([parts[0], parts[: int(0.97 * n), 0], parts[: int(0.97 * n), -1]]))
    behind = np.isin(parts, rim[rim > 0])
    person = nd.binary_fill_holes(~behind)
    kinds, count = nd.label(person)
    if count > 1:  # specks are not part of anybody
        sizes = nd.sum(person, kinds, range(1, count + 1))
        person = kinds == 1 + int(np.argmax(sizes))
    # dark folds that run out at the hem of a coat are not gaps in it
    r = n // 14
    whole = nd.gaussian_filter(np.pad(person, r, mode='edge').astype(float), n / 40)[r:-r, r:-r] > 0.5
    y = np.linspace(0, 1, n)[:, None]
    person = np.where(y > 0.66, whole, person)
    person = nd.binary_erosion(person, iterations=round(n / 150))
    matte = nd.gaussian_filter(person.astype(float), n / 640)
    # the shoulders dissolve: by night into the black, by day into the paper
    solid = np.pad(person, ((0, n // 4), (0, 0)), mode='constant').astype(float)
    solid = nd.gaussian_filter(solid, n / 28)[:n]
    drawn = nd.gaussian_filter(nd.maximum_filter(light, size=n // 24), n / 28)
    fade = smooth(solid, 0.42, 0.98) * smooth(drawn, 0.05, 0.3)
    matte = matte * (1 - smooth(y, 0.62, 0.84) * (1 - fade))
    tone = np.clip(light * 1.06, 0, 1) ** 0.82
    ink = matte * (1 - tone)
    if flyaway:
        ink = strands(light, ink, tone)
    return PAPER * (1 - ink[..., None]) + INK * ink[..., None]


def main():
    out = HERE / 'day'
    out.mkdir(exist_ok=True)
    names = sys.argv[1:] or sorted(p.stem for p in HERE.glob('*.webp'))
    for name in names:
        rgb = np.asarray(Image.open(HERE / f'{name}.webp').convert('RGB')).astype(float) / 255
        Image.fromarray((day(rgb, name in FLYAWAY) * 255 + 0.5).astype(np.uint8)).save(out / f'{name}.webp', quality=82, method=6)
        print(name, (out / f'{name}.webp').stat().st_size // 1024, 'kB')


if __name__ == '__main__':
    main()
