#!/usr/bin/env python3
"""
Vetoriza a arara do logotipo oficial (assets/source/brand/logo-preta.webp) num SVG animável.

1. Recorta a arara, remove o sol e a folha (fundo do logo) e espelha para olhar para a esquerda.
2. Amplia 4x (pré-multiplicado, sem halo) e fecha micro-furos de antisserrilhado (1–2 px).
3. Classifica os pixels em regiões do próprio desenho: corpo, asa, linhas marrons, branco e escuros.
4. Vetoriza cada região (vtracer) e preenche corpo e asa com os degradês medidos no logo.
5. Acrescenta o olho animável: pupila própria e pálpebra branca recortada no anel do olho.

Os vãos transparentes do logo (separação entre bico, rosto e asa; traços das penas) são preservados:
é a mesma construção do logotipo.

Uso (ferramentas de build, fora do projeto):
  python3 -m venv .venv && .venv/bin/pip install vtracer pillow numpy
  .venv/bin/python scripts/mascot/vectorize-arara.py public/mascot/arara.raw.svg
  npx svgo@3 --config scripts/mascot/svgo.config.mjs -i public/mascot/arara.raw.svg -o public/mascot/arara.svg
"""
import json, re, sys, tempfile, os
import numpy as np
from PIL import Image, ImageFilter
import vtracer

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
SIZE = 1048

def prepare():
    im = Image.open(os.path.join(ROOT, 'assets/source/brand/logo-preta.webp')).convert('RGBA').crop((0, 0, 262, 262)).transpose(Image.FLIP_LEFT_RIGHT)
    a = np.asarray(im).astype(float)
    h, w, _ = a.shape
    yy, xx = np.mgrid[0:h, 0:w]
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    sun = (np.abs(r - 244) < 16) & (np.abs(g - 221) < 18) & (b > 30)
    leaf = (xx < 68) & (yy > 112) & (g > r - 10) & (g > b + 30) & (g > 90)
    kill = sun | leaf
    grown = np.asarray(Image.fromarray((kill * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3))) > 0
    a[..., 3] = np.where(kill | (grown & (al < 250) & ~kill), 0, al)
    pm = a.copy(); pm[..., :3] *= pm[..., 3:4] / 255
    big = np.dstack([np.asarray(Image.fromarray(pm[..., i].astype('uint8')).resize((SIZE, SIZE), Image.LANCZOS)).astype(float) for i in range(4)])
    alpha = big[..., 3]
    rgb = np.where(alpha[..., None] > 0, np.clip(big[..., :3] * 255 / np.maximum(alpha[..., None], 1), 0, 255), 0)
    op = alpha > 127
    # fecha furos de 1–2 px (antisserrilhado), sem fechar os vãos e traços de pena do desenho, que são mais largos
    closed = np.asarray(Image.fromarray((op * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))) > 0
    return rgb.astype(int), closed

def classify(rgb, op):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    core = np.asarray(Image.fromarray((op * 255).astype('uint8')).filter(ImageFilter.MinFilter(11))) > 0
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b)
    wing = op & ((g > r + 12) | (b > r + 12))
    white = op & (mn > 205)
    dark = op & (mx < 75) & core
    brown = op & core & ~wing & ~white & ~dark & (r < 185) & (g < 125) & (b < 80) & (r > 55)
    cls = np.zeros(op.shape, int)
    for k, m in enumerate([op, wing, brown, white, dark], start=1):
        cls[m] = k
    cls = np.asarray(Image.fromarray(cls.astype('uint8')).filter(ImageFilter.ModeFilter(5))).astype(int)
    cls[~op] = 0
    return cls

def trace(mask, speckle):
    with tempfile.TemporaryDirectory() as d:
        src, out = os.path.join(d, 'm.png'), os.path.join(d, 'm.svg')
        Image.fromarray(np.where(mask, 0, 255).astype('uint8')).save(src)
        c = vtracer.Config.bw()
        for k, v in dict(mode='spline', filter_speckle=speckle, corner_threshold=70, length_threshold=4.0, max_iterations=10, splice_threshold=45, path_precision=1).items():
            setattr(c, k, v)
        c.convert_file(src, out)
        s = open(out).read()
    return re.findall(r'<path d="([^"]+)"[^>]*?transform="translate\(([-\d.]+),([-\d.]+)\)"', s) or [(d, '0', '0') for d in re.findall(r'<path d="([^"]+)"', s)]

def main(out_path):
    rgb, op = prepare()
    cls = classify(rgb, op)
    P = {
        'body': trace(cls >= 1, 10),
        'wing': trace(cls == 2, 10),
        'brown': trace(cls == 3, 10),
        'white': trace(cls == 4, 4),
        'dark': trace(cls == 5, 4),
    }
    S = 0.35 * SIZE + SIZE
    def pt(t):
        k = t * S / 1.1225
        return round(0.35 * k, 1), round(k, 1)
    bx1, by1 = pt(0.172); bx2, by2 = pt(0.823); wx1, wy1 = pt(0.656); wx2, wy2 = pt(0.938)
    def paths(n, fill):
        return ''.join(f'<path fill="{fill}" d="{d}" transform="translate({x},{y})"/>' for d, x, y in P[n])
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {SIZE} {SIZE}">
<defs>
<linearGradient id="arara-g-corpo" gradientUnits="userSpaceOnUse" x1="{bx1}" y1="{by1}" x2="{bx2}" y2="{by2}"><stop offset="0" stop-color="#c8241a"/><stop offset=".2" stop-color="#c94b14"/><stop offset=".42" stop-color="#cf7a0b"/><stop offset=".62" stop-color="#dd9f04"/><stop offset=".82" stop-color="#e9c005"/><stop offset="1" stop-color="#ecc803"/></linearGradient>
<linearGradient id="arara-g-asa" gradientUnits="userSpaceOnUse" x1="{wx1}" y1="{wy1}" x2="{wx2}" y2="{wy2}"><stop offset="0" stop-color="#4c9554"/><stop offset=".2" stop-color="#408d6b"/><stop offset=".4" stop-color="#388487"/><stop offset=".6" stop-color="#2e7b92"/><stop offset=".8" stop-color="#29749f"/><stop offset="1" stop-color="#2872a7"/></linearGradient>
<clipPath id="arara-clip-olho"><ellipse cx="334.5" cy="317.5" rx="31" ry="23.5"/></clipPath>
</defs>
<g id="arara-corpo">{paths('body', 'url(#arara-g-corpo)')}</g>
<g id="arara-asa">{paths('wing', 'url(#arara-g-asa)')}</g>
<g id="arara-detalhes">{paths('brown', '#59261c')}{paths('white', '#fefefc')}{paths('dark', '#22160b')}</g>
<g id="arara-olho">
<circle cx="331" cy="306" r="15.5" fill="#fefefc"/>
<g id="arara-pupila"><circle cx="331" cy="306" r="12" fill="#22160b"/><circle cx="327" cy="301.5" r="3.4" fill="#fff" fill-opacity=".9"/></g>
<g clip-path="url(#arara-clip-olho)"><g id="arara-palpebra" transform="translate(0,-52)"><path d="M300 276h70v52q-35.5 14-71 0z" fill="#fefefc"/><path d="M302 327.5q32.5 13 65 0" fill="none" stroke="#22160b" stroke-width="5" stroke-linecap="round"/></g></g>
</g>
</svg>'''
    open(out_path, 'w').write(svg)
    print(out_path, len(svg) // 1024, 'KB', {k: len(v) for k, v in P.items()})

if __name__ == '__main__':
    main(sys.argv[1])
