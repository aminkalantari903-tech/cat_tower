#!/usr/bin/env python3
"""Rebuild the small art pieces that carry the cat design.

- balloon_cat: the orange tabby balloon becomes a black paper cat.
- sw_*: city menu thumbnails, cut from the same plates as the backdrops.
"""
import colorsys
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, 'assets', 'img')
INK = (23, 22, 27)
CITIES = ['tehran', 'esfahan', 'shiraz', 'tabriz', 'yazd']


def blacken(path):
    im = Image.open(path).convert('RGBA')
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 8:
                continue
            hh, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            deg = hh * 360
            if 8 <= deg <= 45 and s > 0.22 and v > 0.18:
                px[x, y] = INK + (a,)
    im.save(path, 'WEBP', quality=88, method=6)
    print('recolored', path)


def thumb(key):
    src = os.path.join(IMG, 'far_%s.webp' % key)
    im = Image.open(src).convert('RGB')
    w, h = im.size
    side = int(w * 0.62)
    top = int(h * 0.46)
    im = im.crop(((w - side) // 2, top, (w + side) // 2, top + side)).resize((200, 200), Image.LANCZOS)
    im.save(os.path.join(IMG, 'sw_%s.webp' % key), 'WEBP', quality=86, method=6)
    print('thumb', key)


def main():
    blacken(os.path.join(IMG, 'balloon_cat.webp'))
    for c in CITIES:
        thumb(c)


if __name__ == '__main__':
    main()
