#!/usr/bin/env python3
"""Build the city backdrops from art/*.jpg.

Each plate becomes two layers: far (the whole plate) and fg (its lower band).
The camera moves the far layer slower, so the town has depth.
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, 'art')
OUT = os.path.join(ROOT, 'assets', 'img')
W, H = 900, 1613          # keeps the 0.558 aspect that the layout expects
MARGIN = 0.022            # trim the printed paper border

# cut = where the foreground band starts, as a share of the plate height
PLATES = {
    'tehran': 0.60,
    'esfahan': 0.58,
    'shiraz': 0.60,
    'tabriz': 0.58,
    'yazd': 0.58,
    'yalda': 0.60,
}


def crop_border(im):
    w, h = im.size
    dx, dy = int(w * MARGIN), int(h * MARGIN)
    return im.crop((dx, dy, w - dx, h - dy))


def cover(im, w, h):
    ar = w / h
    iw, ih = im.size
    if iw / ih > ar:
        nw = int(ih * ar)
        im = im.crop(((iw - nw) // 2, 0, (iw + nw) // 2, ih))
    else:
        nh = int(iw / ar)
        top = int((ih - nh) * 0.42)
        im = im.crop((0, top, iw, top + nh))
    return im.resize((w, h), Image.LANCZOS)


def top_color(im):
    band = im.crop((0, 0, im.width, 26)).resize((1, 1), Image.LANCZOS)
    r, g, b = band.getpixel((0, 0))[:3]
    return '#%02x%02x%02x' % (r, g, b)


def main():
    meta = {}
    for key, cut in PLATES.items():
        src = os.path.join(ART, key + '.jpg')
        im = cover(crop_border(Image.open(src).convert('RGB')), W, H)
        im.save(os.path.join(OUT, 'far_%s.webp' % key), 'WEBP', quality=82, method=6)
        y0 = int(H * cut)
        im.crop((0, y0, W, H)).save(os.path.join(OUT, 'fg_%s.webp' % key),
                                    'WEBP', quality=84, method=6)
        meta[key] = {'aspect': round(W / H, 6), 'base': 0.85, 'cut': cut,
                     'top': top_color(im)}
        print('%-8s cut %.2f top %s' % (key, cut, meta[key]['top']))
    for k, v in meta.items():
        print(k, v)


if __name__ == '__main__':
    main()
