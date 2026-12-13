"""Builds every BoostJuku logo asset from one vector mark. Run from anywhere: python3 logo.py

Needs: fontTools, rsvg-convert, TeX Gyre Heros Bold (wordmark) and Inter (share image).
"""
import os
import subprocess

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
HEROS = '/usr/share/texmf/fonts/opentype/public/tex-gyre/texgyreheros-bold.otf'
INTER = '/usr/share/fonts/opentype/inter/'
TEAL = '#11727E'  # --teal-700
WHITE = '#FFFFFF'

# Traced on a 1024x1024 artboard; the mark spans x 237..787, y 248..775.
MARK = ('M290 248H698L787 402L724 512L787 621L698 775H237L411 459H532L417 670H633L664 617'
        'L633 565H532L590 459H633L664 406L633 354H348Z')
MX, MY, MW, MH = 237, 248, 550, 527


def text_path(text, font_file, size, x, baseline, fill, width=None):
    """Text as outlines, so the SVG needs no font. `width` adjusts tracking to an exact width."""
    font = TTFont(font_file)
    cmap, glyphs, upm = font.getBestCmap(), font.getGlyphSet(), font['head'].unitsPerEm
    scale = size / upm
    names = [cmap[ord(c)] for c in text]
    natural = sum(glyphs[n].width for n in names) * scale
    track = 0 if width is None else (width - natural) / (len(names) - 1)
    out, cursor = [], x
    for n in names:
        pen = SVGPathPen(glyphs)
        glyphs[n].draw(pen)
        out.append(f'<path fill="{fill}" transform="translate({cursor:.2f} {baseline}) '
                   f'scale({scale:.5f} {-scale:.5f})" d="{pen.getCommands()}"/>')
        cursor += glyphs[n].width * scale + track
    return ''.join(out)


def svg(w, h, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">{body}</svg>\n'


def mark(fill, x=-MX, y=-MY, scale=1):
    return f'<path fill="{fill}" transform="translate({x} {y}) scale({scale})" d="{MARK}"/>'


def lockup_body(fill):
    # Proportions of the supplied banner: mark 181 tall, cap height 101, total 951 wide.
    k = 181 / MH
    cap = TTFont(HEROS)['OS/2'].sCapHeight / 1000
    return (f'<path fill="{fill}" transform="scale({k}) translate({-MX} {-MY})" d="{MARK}"/>'
            + text_path('BoostJuku', HEROS, 101 / cap, 235, 145, fill, width=716))


def icon(radius, inset=1.0):
    off = 512 * (1 - inset)
    return svg(1024, 1024, f'<rect width="1024" height="1024" rx="{radius}" fill="{TEAL}"/>'
               f'<path fill="{WHITE}" transform="translate({off} {off}) scale({inset})" d="{MARK}"/>')


def write(path, content):
    with open(os.path.join(ROOT, path), 'w', encoding='utf-8') as f:
        f.write(content)


def png(source, path, width):
    subprocess.run(['rsvg-convert', '-w', str(width), '-o', os.path.join(ROOT, path)],
                   input=source.encode(), check=True)


def main():
    os.makedirs(os.path.join(ROOT, 'design/brand'), exist_ok=True)
    marks = {c: svg(MW, MH, mark(v)) for c, v in (('teal', TEAL), ('white', WHITE))}
    lockups = {c: svg(951, 181, lockup_body(v)) for c, v in (('teal', TEAL), ('white', WHITE))}
    write('design/brand/mark.svg', marks['teal'])
    write('design/brand/lockup.svg', lockups['teal'])
    write('design/brand/app-icon.svg', icon(240))

    png(marks['teal'], 'public/brand/mark.png', 256)
    png(marks['white'], 'public/brand/mark-white.png', 256)
    png(lockups['teal'], 'public/brand/lockup.png', 900)
    png(lockups['white'], 'public/brand/lockup-white.png', 900)
    png(marks['teal'], 'design/generators/assets/mark.png', 256)
    png(lockups['teal'], 'design/generators/assets/lock.png', 900)

    png(icon(240), 'app/icon.png', 256)
    png(icon(0), 'app/apple-icon.png', 180)  # iOS rounds the corners itself
    png(icon(240), 'public/icon-192.png', 192)
    png(icon(240), 'public/icon-512.png', 512)
    png(icon(0, 0.9), 'public/icon-maskable-512.png', 512)  # stays inside the safe zone

    k = 130 / 181
    og = (f'<rect width="1200" height="630" fill="{TEAL}"/>'
          f'<g transform="translate({600 - 951 * k / 2} 150) scale({k})">{lockup_body(WHITE)}</g>')
    for text, font, size, baseline in (
            ('Học tiếng Nhật từ số 0 đến N5', 'Inter-Bold.otf', 52, 400),
            ('Miễn phí · Mỗi ngày 15–20 phút · Học ngay, không cần đăng ký',
             'Inter-Regular.otf', 28, 470)):
        f = TTFont(INTER + font)
        cmap, hmtx = f.getBestCmap(), f['hmtx']
        width = sum(hmtx[cmap[ord(c)]][0] for c in text) * size / f['head'].unitsPerEm
        og += text_path(text, INTER + font, size, 600 - width / 2, baseline, WHITE)
    png(svg(1200, 630, og), 'public/brand/og.png', 1200)


if __name__ == '__main__':
    main()
