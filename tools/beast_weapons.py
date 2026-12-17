#!/usr/bin/env python3
# Dựng lớp vũ khí Thần Khí Tứ Linh ("wtl" Thanh Long, "wct" Chu Tước, "whv" Huyền Vũ) cho từng phái theo đúng bố cục hàng của
# sheet nhân vật (tools/rig3.py render_sect, cùng cách tools/outfit_sheets.py), dùng rig3.weapon_parts(..., theme=...).
# Cài bằng: python3 tools/install_outfits.py <thư mục tạm>  (nhận cả file <phái>_w<bộ>.png – xem mẫu tên bên dưới)
# Dùng: python3 tools/beast_weapons.py <thư mục tạm> [phái,...] [tl,ct,hv]
#       python3 tools/beast_weapons.py --preview <ảnh.png>   (xem trước: 9 phái x 3 bộ, tư thế đứng + đánh)
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import rig3 as R

CLS = ['thieulam', 'thienvuong', 'duongmon', 'ngudoc', 'ngamy', 'thuyyen', 'caibang', 'vodang', 'conlon']

def frame_layers(L, B, J, CH, view, P, theme):
    pr = R.mkproj(view)
    parts, wp, _ = R.build_parts(L, B, J, CH, view, P, {'a': 0})
    C, Z, O = R.composite(parts, want=True)
    body = R.downsample(C)
    Cw, _ = R.layer(wp + R.weapon_parts(L, J, pr, CH, 2, theme), Z)
    return body, R.downsample(Cw)

def render(cls, theme, outdir):
    L = R.LOOKS[cls]; B = R.BODY[L['body']]
    defs = R.chains_for(L, B); R.CHAINS_CACHE[L['name']] = defs
    rows = []
    for name, n, dur, loop in R.ANIMS:
        f = R.anim_pose(L, B, name)
        ts = [i / n for i in range(n)] if loop else R.FRAME_T[name]
        times = [t * dur for t in ts]
        views = R.VIEWS + R.DIAG if name in R.DIAG_ANIMS else R.VIEWS
        rpv = -(-n // R.COLS)
        speed = {'walk': 100.0, 'run': 270.0}.get(name, 0.0)
        for view in views:
            Ps = [f(t) for t in ts]
            for P in Ps: P['fallmode'] = 'back' if view == 'right' else 'side'
            Js = [R.solve(B, P) for P in Ps]
            CH = R.simulate(defs, Js, times, speed, loop, dur)
            fr = []
            for i, J in enumerate(Js):
                _, w = frame_layers(L, B, J, {nm: CH[nm][i] for nm in CH}, view, Ps[i], theme)
                fr.append(np.clip(w, 0, 255).astype(np.uint8))
            for r in range(rpv): rows.append(fr[r * R.COLS:(r + 1) * R.COLS])
    p = os.path.join(outdir, '%s_w%s.png' % (cls, theme))
    R.save_sheet(rows, p)
    return p

def preview(path):
    tiles = []
    for cls in CLS:
        L = R.LOOKS[cls]; B = R.BODY[L['body']]
        defs = R.chains_for(L, B); R.CHAINS_CACHE[L['name']] = defs
        row = []
        for theme in (None, 'tl', 'ct', 'hv'):
            for name, ti, view in (('idle', 0, 'down'), ('attack', 5, 'right')):
                f = R.anim_pose(L, B, name)
                n = [a for a in R.ANIMS if a[0] == name][0]
                ts = [i / n[1] for i in range(n[1])] if n[3] else R.FRAME_T[name]
                times = [t * n[2] for t in ts]
                Ps = [f(t) for t in ts]
                for P in Ps: P['fallmode'] = 'back' if view == 'right' else 'side'
                Js = [R.solve(B, P) for P in Ps]
                CH = R.simulate(defs, Js, times, 0.0, n[3], n[2])
                i = min(ti, len(Js) - 1)
                CHi = {nm: CH[nm][i] for nm in CH}
                if theme is None:   # bản gốc (vũ khí Thần Binh cấp cao nhất) để so sánh
                    pr = R.mkproj(view)
                    parts, wp, _ = R.build_parts(L, B, Js[i], CHi, view, Ps[i], {'a': 0})
                    C, Z, O = R.composite(parts, want=True); body = R.downsample(C)
                    w = None if L['weapon'] == 'palm' else R.downsample(R.layer(wp + R.weapon_parts(L, Js[i], pr, CHi, 2), Z)[0])
                else:
                    body, w = frame_layers(L, B, Js[i], CHi, view, Ps[i], theme)
                im = Image.fromarray(np.clip(body, 0, 255).astype(np.uint8), 'RGBA')
                if w is not None: im.alpha_composite(Image.fromarray(np.clip(w, 0, 255).astype(np.uint8), 'RGBA'))
                row.append(im)
        tiles.append(row)
        print('xem trước', cls, flush=True)
    cw, ch = tiles[0][0].size
    sheet = Image.new('RGBA', (cw * 8, ch * len(tiles)), (40, 38, 50, 255))
    for r, row in enumerate(tiles):
        for c, im in enumerate(row): sheet.alpha_composite(im, (c * cw, r * ch))
    sheet.save(path)

if __name__ == '__main__':
    if sys.argv[1] == '--preview':
        preview(sys.argv[2]); sys.exit()
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    cls = sys.argv[2].split(',') if len(sys.argv) > 2 else CLS
    th = sys.argv[3].split(',') if len(sys.argv) > 3 else ['tl', 'ct', 'hv']
    jobs = [(c, t, out) for c in cls for t in th]
    from multiprocessing import Pool
    with Pool(min(4, len(jobs))) as pool:
        for p in pool.starmap(render, jobs): print('xong', p, flush=True)
