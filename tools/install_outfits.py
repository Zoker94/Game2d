#!/usr/bin/env python3
# Cài sheet ngoại trang (tools/outfit_sheets.py) vào game: chars_hd (ô 288) + chars (ô 144), cắt dải theo nhóm động tác như splitsheets.py,
# ghi thêm lớp "o_<mã>" vào <phái>.json (layers / empty). Dải không có trong sheet (lái xe máy) -> ghi vào empty, game dùng thân thường.
# Dùng: python3 tools/install_outfits.py <thư mục sheet>
import glob, json, os, sys, re
import numpy as np
from PIL import Image

src = sys.argv[1]
HD, SD = 'public/assets/chars_hd', 'public/assets/chars'

def sd_of(im):
    a8 = np.asarray(im.convert('RGBA')).astype(np.float32)
    h, w = a8.shape[0] // 2, a8.shape[1] // 2
    a = a8[..., 3:4] / 255.0
    q = (a8[..., :3] * a).reshape(h, 2, w, 2, 3).sum((1, 3)); A = a.reshape(h, 2, w, 2, 1).sum((1, 3))
    out = np.zeros((h, w, 4), np.uint8)
    out[..., :3] = np.clip(q / np.maximum(A, 1e-6), 0, 255); out[..., 3] = np.where(A[..., 0] >= 2, 255, 0)
    return Image.fromarray(out, 'RGBA').quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)

def split(im, D, cls, layer, meta):
    cell = meta['cell']; empty = []
    alpha = im.convert('RGBA').getchannel('A')
    for p, (r0, n) in meta['parts'].items():
        box = (0, r0 * cell, im.width, (r0 + n) * cell)
        if (r0 + n) * cell > im.height or alpha.crop(box).getbbox() is None: empty.append(p); continue
        kw = {'transparency': im.info['transparency']} if 'transparency' in im.info else {}
        im.crop(box).save(f'{D}/{cls}_{layer}-{p}.png', optimize=True, **kw)
    if layer not in meta['layers']: meta['layers'].append(layer)
    meta.setdefault('empty', {})
    if empty: meta['empty'][layer] = empty
    else: meta['empty'].pop(layer, None)

for f in sorted(glob.glob(src + '/*_o_*.png') + glob.glob(src + '/*_w[a-z][a-z].png')):   # ngoại trang o_<mã> và vũ khí Tứ Linh w<bộ> (tools/beast_weapons.py)
    m = re.match(r'(.+?)_(o_.+|w[a-z]{2})\.png$', os.path.basename(f)); cls, layer = m.group(1), m.group(2)
    hd = Image.open(f); hd.load()
    for D, im in ((HD, hd), (SD, sd_of(hd))):
        jf = f'{D}/{cls}.json'; meta = json.load(open(jf))
        split(im, D, cls, layer, meta)
        json.dump(meta, open(jf, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('cài', cls, layer, flush=True)
