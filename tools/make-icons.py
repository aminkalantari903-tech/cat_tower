#!/usr/bin/env python3
"""Draw the app icon and write PNG files. Uses only the standard library.

The icon is a paper cat on the game's indigo background, so it matches the
look of the start screen without needing an image editor.
"""
import math
import os
import struct
import zlib

BG_DARK = (0xe4, 0xcf, 0xa8)
BG_LITE = (0xf7, 0xec, 0xd6)
CREAM = (0xf7, 0xef, 0xdb)
CREAM_SHADE = (0x1c, 0x1a, 0x20)
INK = (0x17, 0x16, 0x1b)
ORANGE = (0xe8, 0x9a, 0x3c)
PINK = (0xdd, 0x8a, 0x6d)
TEAL = (0x2c, 0x86, 0x8e)


def clamp(v, a=0.0, b=1.0):
    return a if v < a else b if v > b else v


def mix(c1, c2, t):
    return tuple(c1[i] + (c2[i] - c1[i]) * t for i in range(3))


def sd_rrect(x, y, hw, hh, r):
    qx = abs(x) - hw + r
    qy = abs(y) - hh + r
    return math.hypot(max(qx, 0.0), max(qy, 0.0)) + min(max(qx, qy), 0.0) - r


def sd_ellipse(x, y, rx, ry):
    return (math.hypot(x / rx, y / ry) - 1.0) * min(rx, ry)


def seg_dist(x, y, ax, ay, bx, by):
    dx, dy = bx - ax, by - ay
    t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))
    return math.hypot(x - (ax + dx * t), y - (ay + dy * t))


def inside_tri(x, y, a, b, c):
    d1 = (x - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (y - b[1])
    d2 = (x - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (y - c[1])
    d3 = (x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])
    neg = d1 < 0 or d2 < 0 or d3 < 0
    pos = d1 > 0 or d2 > 0 or d3 > 0
    return not (neg and pos)


def sd_tri(x, y, a, b, c):
    d = min(
        seg_dist(x, y, a[0], a[1], b[0], b[1]),
        seg_dist(x, y, b[0], b[1], c[0], c[1]),
        seg_dist(x, y, c[0], c[1], a[0], a[1]),
    )
    return -d if inside_tri(x, y, a, b, c) else d


def layers(scale, size):
    """Shapes in unit coordinates (0..1 across the icon), drawn back to front."""
    s = scale

    def at(u, v):
        return 0.5 + (u - 0.5) / s, 0.5 + (v - 0.5) / s

    out = []

    def shape(fn, color, alpha=1.0):
        def cov(u, v):
            return clamp(0.5 - fn(*at(u, v)) * size) * alpha
        out.append((cov, color))

    # orange sun disc behind the cat
    shape(lambda u, v: sd_ellipse(u - 0.5, v - 0.40, 0.30, 0.30), ORANGE)
    shape(lambda u, v: sd_ellipse(u - 0.5, v - 0.40, 0.255, 0.255), BG_LITE)
    # black cat body, then head on top
    shape(lambda u, v: sd_ellipse(u - 0.5, v - 0.70, 0.145, 0.115), INK)
    shape(lambda u, v: sd_ellipse(u - 0.5, v - 0.44, 0.195, 0.170), INK)
    # ears
    shape(lambda u, v: sd_tri(u, v, (0.32, 0.395), (0.325, 0.235), (0.455, 0.335)), INK)
    shape(lambda u, v: sd_tri(u, v, (0.68, 0.395), (0.675, 0.235), (0.545, 0.335)), INK)
    # big cream eyes with black pupils
    shape(lambda u, v: sd_ellipse(u - 0.428, v - 0.432, 0.050, 0.050), CREAM)
    shape(lambda u, v: sd_ellipse(u - 0.572, v - 0.432, 0.050, 0.050), CREAM)
    shape(lambda u, v: sd_ellipse(u - 0.438, v - 0.436, 0.021, 0.023), INK)
    shape(lambda u, v: sd_ellipse(u - 0.562, v - 0.436, 0.021, 0.023), INK)
    # nose and mouth
    shape(lambda u, v: sd_tri(u, v, (0.478, 0.500), (0.522, 0.500), (0.5, 0.524)), PINK)
    # teal scarf under the chin
    shape(lambda u, v: sd_rrect(u - 0.5, v - 0.615, 0.125, 0.028, 0.024), TEAL)
    return out


def render(size, corner, scale):
    px = bytearray()
    rows = []
    layer_list = layers(scale, size)
    for y in range(size):
        row = bytearray()
        py = y + 0.5
        for x in range(size):
            pxx = x + 0.5
            u, v = pxx / size, py / size
            # background: soft radial light in the middle
            r = math.hypot(u - 0.5, v - 0.42) / 0.78
            col = mix(BG_LITE, BG_DARK, clamp(r) ** 1.4)
            alpha = 1.0
            if corner > 0:
                d = sd_rrect(pxx - size / 2, py - size / 2, size / 2, size / 2, corner * size)
                alpha = clamp(0.5 - d)
            for cov, c in layer_list:
                a = cov(u, v)
                if a <= 0:
                    continue
                col = mix(col, c, a)
                alpha = alpha + (1.0 - alpha) * a
            row += bytes((int(col[0]), int(col[1]), int(col[2]), int(alpha * 255)))
        rows.append(row)
        px += b"\x00" + bytes(row)
    return px


def write_png(path, size, corner, scale):
    raw = render(size, corner, scale)
    def chunk(tag, data):
        body = tag + data
        return struct.pack(">I", len(data)) + body + struct.pack(">I", zlib.crc32(body) & 0xFFFFFFFF)
    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(raw, 9))
    png += chunk(b"IEND", b"")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(png)
    print(f"{path}: {size}x{size}, {len(png)} bytes")


def main():
    write_png("icons/icon-192.png", 192, 0.22, 1.0)
    write_png("icons/icon-512.png", 512, 0.22, 1.0)
    write_png("icons/maskable-512.png", 512, 0, 0.78)
    write_png("icons/apple-touch-icon.png", 180, 0, 1.0)


if __name__ == "__main__":
    main()
