# Xem trước ngoại trang thiết kế lại (đổi kiểu dáng bằng bộ khung rig3, chưa dùng trong game).
# Dùng: python3 tools/outfit_preview.py <mã phái> goc,hac_long,xich_hoa,bang_tam,hong_lien <ảnh ra.png>  (cần numpy, scipy, pillow)
import sys, os, copy, time
sys.path.insert(0, '/home/user/Game2d/tools')
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import rig3 as R

# Thiết kế ngoại trang: đổi KIỂU DÁNG (vạt áo, tay áo, giáp, khăn, choàng, sừng, mạng che...) + bảng màu
OUT = {
  'goc': ('Áo môn phái (gốc)', {}),
  'hac_long': ('Hắc Long Bào', dict(robe='#1c1c26', robe2='#3a2c18', trim='#e2b23e', belt='#e2b23e', pants='#15151c', shoe='#0e0e12',
        length='long', sleeve='wide', armor=True, motif='cloud', emblem='bagua', cape='#e2b23e', horns='#2a2430', inner=True, pendant='#ffd040', steel='#3a3646', metal='#e2b23e')),
  'bang_tam': ('Băng Tâm Ngọc Y', dict(robe='#a6e6ff', robe2='#e8faff', trim='#2a78b0', belt='#2a78b0', pants='#cfeeff', shoe='#2a78b0',
        length='long', sleeve='wide', shawl='#ffffff', scarf='#7cdcff', kasaya='#e8faff', sleeveband=True, bracer='#d4ebff', silver='#e8faff', emblem='taiji', motif='wave', inner=True, pendant='#7cdcff', talisman=True, armor=False, hairribbon='#bff2ff')),
  'xich_hoa': ('Xích Hỏa Chiến Bào', dict(robe='#cf2414', robe2='#ff9422', trim='#2c1a10', belt='#ffd040', pants='#3a1a12', shoe='#1a0c08',
        length='mid', sleeve='tight', armor=True, scarf='#ff6a1a', headband='#ffd040', bracer='#2c1a10', motif='dots', kasaya=None, steel='#8a2a18', metal='#ffc040')),
  'hong_lien': ('Hồng Liên Tiên Y', dict(robe='#ff7eb2', robe2='#ffd2e6', trim='#ffffff', belt='#c2306e', pants='#f8bcd4', shoe='#c2306e',
        length='long', sleeve='wide', shawl='#ffffff', scarf='#ff3a8a', kasaya='#c2306e', beads=True, hairribbon='#ff3a8a', frontlocks=True, motif='plum', inner=True, pendant='#ff6aa6', armor=False, emblem='bagua')),
}

def frame(L, view, anim='idle', fi=0):
    B = R.BODY[L['body']]
    defs = R.chains_for(L, B); R.CHAINS_CACHE[L['name']] = defs
    name, n, dur, loop = [a for a in R.ANIMS if a[0] == anim][0]
    f = R.anim_pose(L, B, name)
    ts = [i / n for i in range(n)]
    times = [t * dur for t in ts]
    speed = {'walk': 100.0, 'run': 270.0}.get(name, 0.0)
    Ps = [f(t) for t in ts]
    for P in Ps: P['fallmode'] = 'side'
    Js = [R.solve(B, P) for P in Ps]
    CH = R.simulate(defs, Js, times, speed, loop, dur)
    i = fi
    lay = R.render_layers(L, B, Js[i], {nm: CH[nm][i] for nm in CH}, view, name, ts[i], f, Ps[i])
    im = np.zeros((R.OUT, R.OUT, 4), np.float32)
    for k in ('fxu', 'a0', 'w0', 'fxo'):
        x = lay.get(k)
        if x is None: continue
        a = x[..., 3:4] / 255.0
        im[..., :3] = im[..., :3] * (1 - a) + x[..., :3] * a
        im[..., 3:4] = np.maximum(im[..., 3:4], x[..., 3:4])
    return Image.fromarray(np.clip(im, 0, 255).astype(np.uint8), 'RGBA')

def main(cls, outs, path):
    views = [('down', 'idle', 0), ('dr', 'idle', 0), ('right', 'walk', 3), ('up', 'idle', 0)]
    cw, ch = 210, 230
    W, H = 200 + cw * len(views), 40 + ch * len(outs)
    sheet = Image.new('RGBA', (W, H), (24, 22, 38, 255))
    d = ImageDraw.Draw(sheet)
    try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18); fs = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
    except Exception: font = fs = None
    d.text((12, 10), 'Phái: ' + R.LOOKS[cls]['name'], fill=(255, 220, 120), font=font)
    for j, (v, a, fi) in enumerate(views): d.text((200 + j * cw + 60, 12), {'down': 'Trước', 'dr': 'Chéo', 'right': 'Nghiêng (đi)', 'up': 'Sau lưng'}[v], fill=(200, 200, 220), font=fs)
    for r, oid in enumerate(outs):
        nm, ov = OUT[oid]
        L = copy.deepcopy(R.LOOKS[cls]); L.update({k: v for k, v in ov.items()})
        for k in [k for k, v in L.items() if v is None]: del L[k]
        if not L.get('armor'): L.pop('armor', None)
        y = 40 + r * ch
        d.text((12, y + ch // 2 - 10), nm, fill=(255, 255, 255), font=font)
        for j, (v, a, fi) in enumerate(views):
            t0 = time.time()
            im = frame(L, v, a, fi).crop((40, 20, 248, 280)).resize((200, 250), Image.LANCZOS)
            sheet.alpha_composite(im.crop((0, 15, 200, 245)), (200 + j * cw, y))
        print(cls, oid, 'ok', flush=True)
    sheet.save(path)

if __name__ == '__main__':
    cls = sys.argv[1]; outs = sys.argv[2].split(','); main(cls, outs, sys.argv[3])
