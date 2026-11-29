#!/usr/bin/env python3
# Dựng sheet ngoại trang (lớp thân "o_<mã>") cho từng phái theo đúng bố cục hàng của sheet nhân vật (tools/rig3.py render_sect),
# rồi cài vào public/assets/chars_hd (ô 288) + public/assets/chars (ô 144), cắt dải theo nhóm động tác, ghi thêm lớp vào <phái>.json.
# Lớp ngoại trang thay lớp thân a0..a3 + mũ h1..h3 (đã gồm tóc / mũ của bộ đồ); vũ khí vẫn dùng lớp w của phái.
# Dùng: python3 tools/outfit_sheets.py <thư mục tạm> <mã phái,...> <mã ngoại trang,...>
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import rig3 as R
from outfit_defs import U, look

def render(cls, oid, outdir):
    L = look(cls, U[oid][1]); B = R.BODY[L['body']]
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
                parts, wp, _ = R.build_parts(L, B, J, {nm: CH[nm][i] for nm in CH}, view, Ps[i], {'a': 0})
                C, Z, O = R.composite(parts, want=True)
                fr.append(np.clip(R.downsample(C), 0, 255).astype(np.uint8))
            for r in range(rpv): rows.append(fr[r * R.COLS:(r + 1) * R.COLS])
    p = os.path.join(outdir, '%s_o_%s.png' % (cls, oid))
    R.save_sheet(rows, p)
    return p

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    jobs = [(c, o, out) for c in sys.argv[2].split(',') for o in sys.argv[3].split(',')]
    from multiprocessing import Pool
    with Pool(min(4, len(jobs))) as pool:
        for p in pool.starmap(render, jobs): print('xong', p, flush=True)
