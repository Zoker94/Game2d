# Ngoại trang dùng chung mọi phái: thay áo, kiểu tóc / mũ, phụ kiện (bộ khung tools/rig3.py). Phái chỉ giữ dáng người + vũ khí.
import copy
import rig3 as R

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
 'noel': ('Áo Giáng Sinh', dict(robe='#c8141c', robe2='#f6f6f6', trim='#ffffff', belt='#1a1210', pants='#a01218', shoe='#1a1210',
     hairstyle='santa', length='long', sleeve='wide', scarf='#2a9a46', bracer='#ffffff', bootcuff='#ffffff', inner=True, pendant='#ffd040', motif='dots', emblem='taiji')),
}

def look(cls, ov):
    L = copy.deepcopy(R.LOOKS[cls])
    for k in CLR: L.pop(k, None)
    L.update(ov)
    if L.get('hair') is None: L['hair'] = '#1e1a26'
    L.setdefault('guard', L['trim'])
    return L

