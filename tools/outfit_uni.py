# Ngoại trang dùng chung mọi phái (bản thiết kế chờ duyệt). Dùng: python3 tools/outfit_uni.py am_da,kim_giap <ảnh.png>
import sys, copy
sys.path.insert(0, '/home/user/Game2d/tools')
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import rig3 as R
from outfit_preview import frame

# Ngoại trang dùng chung mọi phái: thay cả áo, kiểu tóc / mũ, phụ kiện. Phái chỉ còn giữ dáng người + vũ khí.
CLR = ['kasaya', 'beads', 'wraps', 'patches', 'scarf', 'shawl', 'armor', 'veil', 'mask', 'horns', 'headband', 'emblem', 'talisman', 'sash', 'bandolier',
       'pouches', 'rope', 'gourd', 'stick', 'apron', 'sleevecol', 'sleeveband', 'braid', 'hairribbon', 'frontlocks', 'mustache', 'beard', 'bracer', 'barefoot', 'motif', 'pendant', 'inner', 'bootcuff']
U = {
 'am_da': ('Ám Dạ Sát Thủ', dict(robe='#16141c', robe2='#2a1830', trim='#c81e2e', belt='#c81e2e', pants='#121016', shoe='#0a080c', hair='#0e0c12',
     hairstyle='hat', straw='#1c1a22', mask='#0e0c12', length='mid', sleeve='tight', scarf='#c81e2e', bandolier=True, pouches=True, bracer='#2a1830', eyecol='#ff3040')),
 'kim_giap': ('Kim Giáp Tướng Quân', dict(robe='#8a1414', robe2='#3a0c0c', trim='#ffd040', belt='#ffd040', pants='#2a1414', shoe='#1a0c0c', hair='#1a1210',
     hairstyle='warrior', headband='#ffd040', armor=True, steel='#e0a830', metal='#fff0a0', length='mid', sleeve='tight', emblem='bagua', motif='dots', bracer='#e0a830')),
 'ma_ton': ('Ma Tôn Huyết Ảnh', dict(robe='#120a10', robe2='#6a0a18', trim='#ff2a3a', belt='#6a0a18', pants='#0c060a', shoe='#08040a', hair='#e8e4f0',
     hairstyle='topknot', longhair=True, horns='#3a0e18', length='long', sleeve='wide', shawl='#6a0a18', motif='coin', talisman=True, eyecol='#ff2030', inner=True, pendant='#ff2a3a')),
 'trang_nguyen': ('Trạng Nguyên Hồng Bào', dict(robe='#c41a26', robe2='#ffd8a0', trim='#ffd040', belt='#ffd040', pants='#5a0c12', shoe='#1a0c0c', hair='#14101a',
     hairstyle='official', length='long', sleeve='wide', sleevecol='#ffd040', emblem='taiji', motif='cloud', sash=True, inner=True, pendant='#ffd040', mustache=True)),
 'vu_co': ('Tây Vực Vũ Cơ', dict(robe='#18a0a0', robe2='#ffe6a0', trim='#ffd040', belt='#ffd040', pants='#7a1e8a', shoe='#ffd040', hair='#2a160e',
     hairstyle='turban', silver='#ffe08a', veil='#7a1e8a', braid=True, length='mid', sleeve='tight', shawl='#ffe6a0', sleeveband=True, motif='coin', bracer='#ffd040', pendant='#ffd040')),
 'han_bang': ('Hàn Băng Tiên Tử', dict(robe='#e8faff', robe2='#7cc8ff', trim='#2a78b0', belt='#7cc8ff', pants='#cfeeff', shoe='#2a78b0', hair='#dff4ff',
     hairstyle='buns', longhair=True, frontlocks=True, hairribbon='#7cdcff', length='long', sleeve='wide', shawl='#ffffff', scarf='#7cdcff', kasaya='#7cc8ff', beads=True, motif='wave', inner=True, pendant='#7cdcff', eyecol='#2a9aff')),
}

def look(cls, ov):
    L = copy.deepcopy(R.LOOKS[cls])
    for k in CLR: L.pop(k, None)
    L.update(ov)
    if L.get('hair') is None: L['hair'] = '#1e1a26'
    L.setdefault('guard', L['trim'])
    return L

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
