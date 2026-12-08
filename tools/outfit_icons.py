#!/usr/bin/env python3
# Icon vật phẩm ngoại trang: chân dung nửa người (dựng bằng rig3) trên nền màu theo độ hiếm -> public/assets/outfits/<mã>.png (96x96)
# Dùng: python3 tools/outfit_icons.py am_da,kim_giap,...
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from outfit_defs import U, look
from outfit_preview import frame
RAR = {'rare': ((40, 90, 160), (120, 190, 255)), 'epic': ((70, 30, 110), (210, 140, 255)), 'legendary': ((110, 60, 10), (255, 190, 80))}
RARITY = {'noel': 'legendary', 'am_da': 'epic', 'kim_giap': 'legendary', 'ma_ton': 'legendary', 'trang_nguyen': 'epic', 'vu_co': 'epic', 'han_bang': 'legendary'}
CLS = {'noel': 'vodang', 'am_da': 'vodang', 'kim_giap': 'thienvuong', 'ma_ton': 'vodang', 'trang_nguyen': 'vodang', 'vu_co': 'ngamy', 'han_bang': 'ngamy'}
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'assets', 'outfits')

def icon(oid):
    im = frame(look(CLS[oid], U[oid][1]), 'dr', 'idle', 0)
    bb = im.getchannel('A').getbbox()
    x0, y0, x1, y1 = bb
    h = y1 - y0
    cx = (x0 + x1) // 2
    side = int(h * 0.62)
    crop = im.crop((cx - side // 2, y0 - 6, cx + side // 2, y0 - 6 + side))
    n = 96
    dark, lite = RAR[RARITY[oid]]
    bg = Image.new('RGBA', (n, n))
    g = np.zeros((n, n, 4), np.uint8)
    yy, xx = np.mgrid[0:n, 0:n]
    t = np.clip(np.hypot(xx - n * 0.5, yy - n * 0.4) / (n * 0.7), 0, 1)[..., None]
    g[..., :3] = (np.array(lite) * (1 - t) * 0.55 + np.array(dark) * (0.45 + t * 0.55)).astype(np.uint8)
    g[..., 3] = 255
    bg = Image.fromarray(g, 'RGBA')
    fig = crop.resize((n - 6, n - 6), Image.LANCZOS)
    sh = Image.new('RGBA', fig.size, (0, 0, 0, 0)); sh.putalpha(fig.getchannel('A').filter(ImageFilter.GaussianBlur(3)).point(lambda v: v * 0.6))
    bg.alpha_composite(sh, (5, 6)); bg.alpha_composite(fig, (3, 4))
    mask = Image.new('L', (n, n), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, n - 1, n - 1), 14, fill=255)
    out = Image.new('RGBA', (n, n)); out.paste(bg, (0, 0), mask)
    d = ImageDraw.Draw(out); d.rounded_rectangle((1, 1, n - 2, n - 2), 14, outline=lite + (255,), width=3)
    os.makedirs(OUT, exist_ok=True)
    out.save(os.path.join(OUT, oid + '.png'), optimize=True)
    return oid

if __name__ == '__main__':
    for o in sys.argv[1].split(','): print('icon', icon(o), flush=True)
