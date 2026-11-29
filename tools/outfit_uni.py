# Ngoại trang dùng chung mọi phái (bản thiết kế chờ duyệt). Dùng: python3 tools/outfit_uni.py am_da,kim_giap <ảnh.png>
import sys, copy
sys.path.insert(0, '/home/user/Game2d/tools')
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import rig3 as R
from outfit_preview import frame

# Ngoại trang dùng chung mọi phái: thay cả áo, kiểu tóc / mũ, phụ kiện. Phái chỉ còn giữ dáng người + vũ khí.
from outfit_defs import U, look, CLR

COLS = [('vodang', 'down', 'idle', 0, 'Võ Đang – trước'), ('vodang', 'dr', 'idle', 0, 'chéo'), ('vodang', 'right', 'walk', 3, 'đi'), ('vodang', 'up', 'idle', 0, 'sau lưng'),
        ('ngamy', 'down', 'idle', 0, 'Nga My'), ('thienvuong', 'down', 'idle', 0, 'Thiên Vương'), ('thieulam', 'dr', 'idle', 0, 'Thiếu Lâm')]

def main(keys, path):
    cw, ch = 190, 230
    W, H = 210 + cw * len(COLS), 40 + ch * len(keys)
    sheet = Image.new('RGBA', (W, H), (24, 22, 38, 255)); d = ImageDraw.Draw(sheet)
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17); fs = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
    for j, c in enumerate(COLS): d.text((210 + j * cw + 40, 12), c[4], fill=(200, 200, 220), font=fs)
    for r, key in enumerate(keys):
        nm, ov = U[key]; y = 40 + r * ch
        d.text((12, y + ch // 2 - 20), '%d. %s' % (r + 1, nm.split(' ')[0] + ' ' + nm.split(' ')[1]), fill=(255, 255, 255), font=font)
        d.text((12, y + ch // 2 + 2), ' '.join(nm.split(' ')[2:]), fill=(255, 255, 255), font=font)
        for j, (cls, v, a, fi, _) in enumerate(COLS):
            im = frame(look(cls, ov), v, a, fi).crop((40, 20, 248, 280)).resize((180, 225), Image.LANCZOS)
            sheet.alpha_composite(im.crop((0, 0, 180, 225)), (210 + j * cw, y))
        print(key, 'ok', flush=True)
    sheet.save(path)

if __name__ == '__main__':
    main(sys.argv[1].split(','), sys.argv[2])
