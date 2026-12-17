// Ảnh asset vẽ tay (public/assets). Có ảnh thì dùng ảnh, chưa có thì dùng sprite vẽ thủ tục cũ.
(function () {
  const BASE = '/assets/';
  // lưu hình ảnh trên máy người chơi bằng Service Worker (cần https hoặc localhost; không có thì vẫn dùng bộ nhớ đệm thường của trình duyệt)
  if ('serviceWorker' in navigator && window.AV && window.isSecureContext) navigator.serviceWorker.register('/sw.js?b=' + (window.BUILD || '') + '&a=' + window.AV).catch(() => { });
  const VQ = window.AV ? '?v=' + window.AV : '';   // phiên bản hình ảnh: trình duyệt lưu lâu, không hỏi lại máy chủ mỗi lần vào game
  // Nhân vật (vẽ bởi tools/rig2.py): ô gốc 144x144, chân ở (72, 128). Khung trả về là canvas 144 nhưng mọi chỗ vẽ
  // thu về 96x96 (x2/3, chân (48, 86)) để giữ chi tiết trên màn hình mật độ cao. Mỗi môn phái có các lớp ghép:
  //   chars/<cls>.json          hàng của từng động tác (đứng, đi, chạy, đánh, ra chiêu, trúng đòn, ngã, cưỡi...)
  //   chars/<cls>_a0..a3.png    thân theo kiểu áo (vải / giáp da / giáp sắt / thần giáp)
  //   chars/<cls>_am1..am3.png  phần kim loại của áo (xám) -> tô màu theo phẩm chất
  //   chars/<cls>_w0..w2.png    vũ khí (thường / tinh luyện / thần binh), đã trừ sẵn chỗ bị thân che
  //   chars/<cls>_h1..h3.png    mũ, _hm1..hm3 kim loại mũ;  _fxu / _fxo hiệu ứng dưới / trên nhân vật
  // Mỗi động tác có các hướng (meta anims[].views): xuống, lên, phải, + chéo xuống-phải / chéo lên-phải với đứng, đi, chạy
  // (trái = lật). Động tác > 8 khung xuống dòng: mỗi hướng chiếm rpv hàng.
  // Mỗi lớp được cắt thành dải theo nhóm động tác (tools/splitsheets.py): <cls>_<lớp>-<nhóm>.png, meta.parts = { nhóm: [hàng đầu, số hàng] }.
  // Trình duyệt chỉ giải mã dải đang dùng (~3–7MB) thay vì cả sheet 38MB – chỗ đông nhiều phái không còn tràn bộ nhớ giải mã.
  const CLASSES = ['thieulam', 'ngudoc', 'thienvuong', 'caibang', 'vodang', 'ngamy', 'thuyyen', 'conlon', 'duongmon'];
  // Bộ hình nét cao (tools/rig3.py, ô 288 – gấp đôi): máy tính dùng chars_hd/; điện thoại, máy yếu, tiết kiệm dữ liệu dùng
  // chars/ (cùng hình mới thu về ô 144). Chọn trong Cài đặt → Đồ họa (lưu vl_hdchar: auto | on | off, áp dụng khi tải lại trang).
  const HD = (() => {
    let o = 'auto'; try { o = localStorage.getItem('vl_hdchar') || 'auto'; } catch (e) { }
    if (o === 'on') return true;
    if (o === 'off') return false;
    const cn = navigator.connection || {};
    if (cn.saveData || /(^|-)2g$/.test(cn.effectiveType || '') || (navigator.deviceMemory || 8) < 4) return false;
    return !matchMedia('(pointer: coarse)').matches;   // máy tính: nét cao; điện thoại mặc định bản thường (ảnh nét giải mã tốn gấp 4 bộ nhớ)
  })();
  const K = HD ? 2 : 1, CDIR = HD ? 'chars_hd/' : 'chars/';
  const SRC = 144 * K, CELL = 96, FOOT_X = 48, FOOT_Y = 86;
  const STATE_ANIM = { idle: 'idle', walk: 'walk', run: 'run', atk: 'attack', cast: 'cast', hurt: 'hurt', dead: 'death',
                       ride: 'ride', ride_atk: 'ride_attack', ride_cast: 'ride_cast', ride_hurt: 'ride_hurt', med: 'meditate', moto: 'ride_moto' };   // moto: lái xe máy, 2 tay nắm ghi-đông
  // Quái / boss: thêm tên quái (id trong server/data/monsters.js) vào đây khi có ảnh
  // public/assets/monsters/<id>.png (ảnh nền trong suốt, chân nhân vật ở đáy ảnh).
  const MONSTERS = [];

  const imgs = {}, META = {};
  function load(path) {
    return new Promise(res => {
      const im = new Image();
      im.decoding = 'async';
      // giải mã ảnh ngoài luồng chính trước khi dùng: lần vẽ đầu không bị khựng vì giải mã sheet lớn
      im.onload = () => (im.decode ? im.decode().catch(() => { }) : Promise.resolve()).then(() => res(im));
      im.onerror = () => res(null);
      im.src = BASE + path + VQ;
    });
  }
  // tải theo nhu cầu: kiểu đồ nào xuất hiện mới tải ảnh đó
  const loading = {};
  function need(key) {
    if (imgs[key] || loading[key]) return imgs[key] || null;
    loading[key] = load(CDIR + key + '.png').then(im => { if (im) imgs[key] = im; });
    return null;
  }
  const jobs = [];
  // màn chờ chỉ đợi dữ liệu khung hình (nhẹ); ảnh nhân vật các phái (~4MB) tải ngầm sau khi vào, vẽ tạm hình cũ tới khi xong
  for (const c of CLASSES) jobs.push(fetch(BASE + CDIR + c + '.json' + VQ).then(r => r.ok ? r.json() : null).then(j => { if (j) META[c] = j; }).catch(() => { }));
  // biểu tượng vật phẩm vẽ mới (tools/icons.py)
  let ICONS = null;
  jobs.push(Promise.all([load('icons.png'), fetch(BASE + 'icons.json' + VQ).then(r => r.ok ? r.json() : null).catch(() => null)]).then(([im, j]) => { if (im && j) ICONS = { im, j }; }));
  for (const n of MONSTERS) jobs.push(load('monsters/' + n + '.png').then(im => { if (im) imgs['m:' + n] = im; }));
  const ready = Promise.all(jobs);
  // chỉ tải trước phái của tài khoản đang đăng nhập (nếu nhớ); phái khác tải khi thật sự cần vẽ (gặp người chơi phái đó,
  // màn tạo nhân vật). Trước đây tải cả 9 phái (~18 ảnh, mỗi ảnh ~38MB khi giải mã) làm tốn RAM/pin trên điện thoại.
  ready.then(() => {
    let mine = null; try { mine = localStorage.getItem('vl_cls'); } catch (e) { }
    if (mine && CLASSES.includes(mine)) loadClass(mine);
  });
  // chờ ảnh của một phái (dùng khi vào game)
  function loadClass(cls) { need(cls + '_a0-idle'); need(cls + '_a0-walk'); if (cls !== 'caibang') need(cls + '_w0-idle'); return Promise.all([loading[cls + '_a0-idle'], loading[cls + '_w0-idle']].filter(Boolean)); }

  // canvas 144x144 bị đẩy khỏi bộ nhớ đệm được dùng lại (tạo canvas mới liên tục rất tốn trên điện thoại)
  const pool = [];
  const mk = (w, h) => {
    if (w === SRC && h === SRC && pool.length) {
      const c = pool.pop(), x = c.getContext('2d');
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.shadowBlur = 0; x.clearRect(0, 0, w, h);
      return [c, x];
    }
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x];
  };
  // ngân sách ghép khung mới cho mỗi khung hình (game.js gọi frameBudget đầu mỗi khung): chỗ đông người, khung chưa có
  // trong bộ nhớ đệm vượt ngân sách thì vẽ tạm bản nhanh (thân + vũ khí) và để khung sau ghép tiếp – không dồn hết vào một khung
  let budget = 0, budgetAt = -1e9;
  function frameBudget(n) { budget = n; budgetAt = performance.now(); }
  const overBudget = () => performance.now() - budgetAt < 200 && budget <= 0;
  // bộ nhớ đệm khung đã ghép: đầy thì bỏ dần khung cũ nhất (không xoá sạch một lần gây khựng hình)
  // điện thoại giữ ít hơn (400 khung ~ 33MB thay vì 900 ~ 75MB)
  const coarse = matchMedia('(pointer: coarse)').matches;
  const cacheMap = new Map(), CACHE_MAX = HD ? (coarse ? 300 : 900) : (coarse ? 400 : 900);   // mỗi khung 144x144 ~ 83KB, 288x288 ~ 330KB
  const put = (k, v) => {
    cacheMap.set(k, v);
    if (cacheMap.size > CACHE_MAX) { const it = cacheMap.keys(); for (let i = 0; i < 200; i++) { const k = it.next().value, old = cacheMap.get(k); cacheMap.delete(k); if (old && old.width === SRC && old.height === SRC && pool.length < 120) pool.push(old); } }
    return v;
  };
  const hitOf = k => { const v = cacheMap.get(k); if (v) { cacheMap.delete(k); cacheMap.set(k, v); } return v; };   // dùng lại thì đưa lên cuối hàng
  // chưa có ảnh thì bắt đầu tải (vẽ tạm hình cũ tới khi xong); noLoad: chỉ hỏi, không tải (màn chờ đầu game)
  const has = (cls, noLoad) => {
    if (imgs[cls + '_a0-idle'] && META[cls]) return true;
    if (!noLoad && META[cls]) loadClass(cls);
    return false;
  };
  // dải ảnh của một lớp chứa hàng row: { im (null nếu đang tải / lớp trống), y: toạ độ y của hàng trong dải, key }
  function partOf(cls, row) {
    const ps = META[cls].parts;
    for (const k in ps) { const [r0, n] = ps[k]; if (row >= r0 && row < r0 + n) return [k, r0]; }
    return ['idle', 0];
  }
  function layerOf(cls, name, part) {
    const m = META[cls];
    if (!m || m.layers.indexOf(name) < 0 || (m.empty && m.empty[name] && m.empty[name].indexOf(part) >= 0)) return null;
    return need(cls + '_' + name + '-' + part);
  }
  const layerEmpty = (cls, name, part) => { const m = META[cls]; return !m || m.layers.indexOf(name) < 0 || !!(m.empty && m.empty[name] && m.empty[name].indexOf(part) >= 0); };
  // (hàng, cột) của khung: trạng thái game -> động tác trong sheet; ngã = khung cuối của động tác ngã
  // dir: 0 xuống, 1 trái, 2 phải, 3 lên, 4 chéo xuống-phải, 5 chéo xuống-trái, 6 chéo lên-phải, 7 chéo lên-trái (trái = lật)
  const VIEW_OF = ['down', 'right', 'right', 'up', 'dr', 'dr', 'ur', 'ur'];
  const FLIP = [false, true, false, false, false, true, false, true];
  const isFlip = dir => !!FLIP[dir];
  function cellOf(cls, dir, state, i) {
    const m = META[cls], a = m.anims[STATE_ANIM[state] || 'idle'] || m.anims.idle;
    const col = state === 'dead' ? a.n - 1 : ((i % a.n) + a.n) % a.n;
    const views = a.views || m.views, cols = m.cols || 8, rpv = a.rpv || 1;
    let vi = views.indexOf(VIEW_OF[dir] || 'down');
    if (vi < 0) vi = views.indexOf('right');   // động tác không có hướng chéo: dùng nhìn nghiêng
    return [a.row + vi * rpv + Math.floor(col / cols), col % cols];
  }
  function frameCount(cls, state) { const m = META[cls], a = m && m.anims[STATE_ANIM[state]]; return a ? a.n : 1; }
  function frameMs(cls, state) { const m = META[cls], a = m && m.anims[STATE_ANIM[state]]; return a ? a.ms : [100]; }
  // ----- trang bị -> kiểu hình -----
  const METAL = ['#a8b0bc', '#4fa3ff', '#b060ff', '#ffb02a', '#ff3030', '#ffe6a0'];   // Thường / Hiếm / VIP / Truyền Kỳ / Thần Binh / Hoàn Mỹ (vàng sáng)
  // ap = [bậc vũ khí, độ hiếm vũ khí, +vũ khí, bậc áo, độ hiếm áo, +áo, bậc nón, thú cưỡi, độ hiếm nón]
  function lookOf(ap) {
    ap = ap || [];
    const at = ap[3] == null ? -1 : ap[3], ht = ap[6] == null ? -1 : ap[6], wt = ap[0] == null ? -1 : ap[0];
    return {
      a: at < 2 ? 0 : at < 4 ? 1 : at < 6 ? 2 : 3, ar: ap[4] || 0,
      h: ht < 0 ? 0 : ht < 3 ? 1 : ht < 5 ? 2 : 3, hr: ap[8] || 0,
      w: wt < 3 ? 0 : wt < 5 ? 1 : 2,
      c: ap[11] == null ? -1 : ap[11], cr: ap[12] || 0,   // áo choàng: bậc (-1 = không mặc), độ hiếm
      o: ap[13] || (ap[14] ? '_s_' + ap[14] : ''),   // ngoại trang (server/data/outfits.js): nhuộm lại màu áo; không mặc ngoại trang mà mặc áo Tứ Linh: nhuộm màu bộ
      s: ap[13] ? '' : ap[14] || '',
      ws: ap[15] || ''   // vũ khí Thần Khí Tứ Linh: lớp vũ khí riêng 'w<bộ>' (tools/beast_weapons.py)
    };
  }
  // ----- ngoại trang: nhuộm bộ áo của phái sang bảng màu mới, giữ nguyên nếp vải / bóng -----
  // Bộ khung (tools/rig3.py) tô vải = màu gốc trộn về màu tối SH hoặc màu sáng LI. Với mỗi điểm ảnh: tìm màu vải gốc + mức trộn t
  // khớp nhất, rồi áp cùng mức trộn lên màu mới. Da (skin) giữ nguyên. Màu vải gốc từng phái lấy từ LOOKS của bộ khung.
  const CLOTH = {"vodang":{"skin":"#f3c9a4","robe":"#eef2f8","robe2":"#bccbe6","trim":"#2f4f9a","pants":"#4a5574","belt":"#2f4f9a","bootcuff":"#eef2f8"},"ngamy":{"skin":"#f7d0b2","robe":"#fbeaf0","robe2":"#f2b0c8","trim":"#d6457e","pants":"#f0b8cc","belt":"#d6457e"},"thuyyen":{"skin":"#f7d0b2","robe":"#3e70c8","robe2":"#a8d2ff","trim":"#e4f2ff","pants":"#25407a","belt":"#1d3572"},"thieulam":{"skin":"#e9b98f","robe":"#efa132","robe2":"#d27a20","trim":"#8a3a18","pants":"#f1e0b4","belt":"#8a3a18","kasaya":"#b23a1c"},"thienvuong":{"skin":"#e6b48a","robe":"#c42a22","robe2":"#7a1814","trim":"#f0bc4a","pants":"#3a2a2e","belt":"#3a2418"},"duongmon":{"skin":"#efc4a0","robe":"#2f6e3c","robe2":"#1b3a24","trim":"#121a16","pants":"#1d2a20","belt":"#5a4128"},"ngudoc":{"skin":"#e9bf98","robe":"#5c2484","robe2":"#2c1444","trim":"#9ee04e","pants":"#361852","belt":"#2c1444"},"caibang":{"skin":"#dca67a","robe":"#c9bea9","robe2":"#8a7a66","trim":"#7a5e44","pants":"#9a6436","belt":"#6a4a30"},"conlon":{"skin":"#f0c6a0","robe":"#f2c24e","robe2":"#5b2e80","trim":"#5b2e80","pants":"#4a2a5a","belt":"#5b2e80","sleevecol":"#5b2e80"}};
  // áo Thần Khí Tứ Linh (không mặc ngoại trang): nhuộm thân áo theo màu bộ + viền giáp cùng tông
  const BEAST_DYE = {
    _s_hv: { colors: { robe: '#1f8a70', robe2: '#5adcb8', trim: '#e8c050', pants: '#0e5a4a', belt: '#e8c050', bootcuff: '#5adcb8', sleevecol: '#0e5a4a' } },
    _s_tl: { colors: { robe: '#1a5cc8', robe2: '#6ab8ff', trim: '#e8c050', pants: '#0c2f72', belt: '#e8c050', bootcuff: '#6ab8ff', sleevecol: '#0c2f72' } },
    _s_ap: { colors: { robe: '#e8283a', robe2: '#ff7a7a', trim: '#ffd24a', pants: '#2a8a3a', belt: '#ffd24a', bootcuff: '#ff7a7a', sleevecol: '#a8101c' } },
    _s_ct: { colors: { robe: '#d03a10', robe2: '#ff9a3a', trim: '#ffd24a', pants: '#6a1408', belt: '#ffd24a', bootcuff: '#ff9a3a', sleevecol: '#6a1408' } }
  };
  const METAL_SET = { hv: '#3ad0a8', tl: '#4aa8ff', ct: '#ff7a2a', ap: '#ffd24a' };
  const SH = [44, 26, 72], LI = [255, 244, 214];
  const hexRGB = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const dyeRules = {};
  function rulesOf(cls, oid) {
    const k = cls + ':' + oid; if (dyeRules[k]) return dyeRules[k];
    const O = BEAST_DYE[oid] || (window.G && G.data && G.data.outfits && G.data.outfits[oid]), C = CLOTH[cls];
    if (!O || !C) return (dyeRules[k] = null);
    const rules = [];
    for (const role in C) {
      if (role === 'skin') { rules.push({ s: hexRGB(C.skin), t: null }); continue; }
      const tg = O.colors[role === 'kasaya' ? 'trim' : role];
      if (tg) rules.push({ s: hexRGB(C[role]), t: hexRGB(tg) });
    }
    return (dyeRules[k] = rules);
  }
  const [dcv, dcx] = mk(SRC, SRC);
  function dyed(im, sx, sy, cls, oid) {
    const R = rulesOf(cls, oid);
    if (!R) return null;
    dcx.setTransform(1, 0, 0, 1, 0, 0); dcx.clearRect(0, 0, SRC, SRC); dcx.drawImage(im, sx, sy, SRC, SRC, 0, 0, SRC, SRC);
    const id = dcx.getImageData(0, 0, SRC, SRC), d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 8) continue;
      const r = d[i], g = d[i + 1], b = d[i + 2];
      let best = 1e9, bt = 0, br = null, bdir = null;
      for (const ru of R) {
        const s0 = ru.s;
        for (const dir of [SH, LI]) {   // điểm ảnh = gốc + t·(hướng - gốc)
          const vx = dir[0] - s0[0], vy = dir[1] - s0[1], vz = dir[2] - s0[2], L2 = vx * vx + vy * vy + vz * vz || 1;
          let t = ((r - s0[0]) * vx + (g - s0[1]) * vy + (b - s0[2]) * vz) / L2;
          t = t < -0.08 ? -0.08 : t > 0.8 ? 0.8 : t;
          const ex = r - (s0[0] + vx * t), ey = g - (s0[1] + vy * t), ez = b - (s0[2] + vz * t), e = ex * ex + ey * ey + ez * ez;
          if (e < best) { best = e; bt = t; br = ru; bdir = dir; }
        }
      }
      if (!br || !br.t || best > 22 * 22) continue;   // da hoặc màu không thuộc vải: giữ nguyên
      const T = br.t;
      d[i] = T[0] + (bdir[0] - T[0]) * bt; d[i + 1] = T[1] + (bdir[1] - T[1]) * bt; d[i + 2] = T[2] + (bdir[2] - T[2]) * bt;
    }
    dcx.putImageData(id, 0, 0);
    return dcv;
  }
  // ----- phi phong (áo choàng) vẽ bằng code, gắn theo vai của từng khung hình -----
  // màu vải theo bậc: Bố, Bì, Ngân Văn, Kim Tuyến, Huyền Vũ, Long Văn, Thiên Tàm, Tử Hà, Cửu Long, Hỗn Nguyên
  const CAPE = [['#8a7a60', '#5e523f'], ['#7a4a2a', '#4e2c16'], ['#4e5e78', '#2e3a4e'], ['#8e1e1e', '#561010'], ['#1e2a3c', '#0e1622'],
    ['#6e1212', '#3e0808'], ['#e6e0d0', '#a8a090'], ['#5a2a8e', '#341656'], ['#c4921c', '#7a5608'], ['#1a1622', '#08060c'],
    ['#1e7a6a', '#0c4038'], ['#a0141e', '#4a060a'], ['#f0e6b8', '#b09a50']];   // bậc 100 / 110 / 120: ngọc bích, huyết hồng, kim bạch
  const CAPE_TRIM = ['#c8b48a', '#4fa3ff', '#c060ff', '#ffb02a'];
  // khung thân (không tính vũ khí) của ô trong sheet: đỉnh đầu, chân, tâm và bề rộng vai – đo một lần rồi nhớ
  const boxCache = {};
  const [bcv, bcx] = mk(SRC, SRC);
  function bodyBox(cls, im, row, col, y) {   // y: toạ độ của hàng trong dải ảnh
    const k = cls + ':' + row + ':' + col;
    if (boxCache[k]) return boxCache[k];
    bcx.clearRect(0, 0, SRC, SRC); bcx.drawImage(im, col * SRC, y, SRC, SRC, 0, 0, SRC, SRC);
    const d = bcx.getImageData(0, 0, SRC, SRC).data, A = (x, y) => d[(y * SRC + x) * 4 + 3] > 40;
    let top = -1, bot = -1;
    for (let y = 0; y < SRC && top < 0; y++) for (let x = 0; x < SRC; x++) if (A(x, y)) { top = y; break; }
    for (let y = SRC - 1; y >= 0 && bot < 0; y--) for (let x = 0; x < SRC; x++) if (A(x, y)) { bot = y; break; }
    if (top < 0) return (boxCache[k] = null);
    const h = bot - top, sy = Math.round(top + h * 0.21);
    let l = SRC, r = 0;
    for (let y = sy; y < sy + Math.max(3, h * 0.06); y++) for (let x = 0; x < SRC; x++) if (A(x, y)) { if (x < l) l = x; if (x > r) r = x; }
    if (r < l) { l = 66 * K; r = 78 * K; }
    const sw = Math.max(10, Math.min(30, (r - l) / K));
    // trả về theo toạ độ ô 144 (áo choàng vẽ thủ tục dùng toạ độ này; bộ nét vẽ với x.scale(K))
    return (boxCache[k] = { top: top / K, bot: bot / K, h: h / K, sy: sy / K, cx: (l + r) / 2 / K, sw });
  }
  // part: 'back' (vẽ dưới thân) | 'front' (vẽ đè lên thân: lưng khi quay đi, quai cài khi nhìn trước)
  function drawCape(x, view, b, state, i, L, part) {
    if (!b || L.c < 0 || state === 'dead') return;
    const [main, dark] = CAPE[Math.max(0, Math.min(CAPE.length - 1, L.c))], trim = CAPE_TRIM[L.cr] || CAPE_TRIM[0];
    const move = state === 'run' ? 1 : state === 'walk' ? 0.55 : state === 'atk' || state === 'cast' ? 0.7 : 0;
    const ride = state.startsWith('ride'), sit = state === 'med' || ride;
    const len = b.h * (sit ? 0.42 : 0.6), w = b.sw, ph = i * 1.3, wv = Math.sin(ph) * (1.5 + move * 2.5);
    const sy = b.sy, cx = b.cx;
    const back = view === 'up' || view === 'ur';
    if (part === 'front' && !back) {   // nhìn trước / nghiêng: chỉ thấy quai cài trên vai
      if (view === 'down' || view === 'dr') {
        x.strokeStyle = dark; x.lineWidth = 2.2; x.beginPath(); x.moveTo(cx - w * 0.48, sy - 1); x.quadraticCurveTo(cx, sy + 5, cx + w * 0.48, sy - 1); x.stroke();
        x.fillStyle = trim; x.beginPath(); x.arc(cx + (view === 'dr' ? 2 : 0), sy + 3.2, 2.1, 0, 6.3); x.fill();
      } else { x.fillStyle = trim; x.fillRect(cx + w * 0.12, sy, 2, 2); }
      return;
    }
    if (part === 'back' && back) return;
    const g = x.createLinearGradient(0, sy, 0, sy + len);
    g.addColorStop(0, main); g.addColorStop(1, dark);
    x.save();
    if (L.cr === 3) { x.shadowColor = trim; x.shadowBlur = 6; }   // Truyền Kỳ: viền sáng
    x.fillStyle = g; x.strokeStyle = trim; x.lineWidth = L.cr ? 1.6 : 1;
    x.beginPath();
    if (view === 'right' || view === 'dr') {
      // nhìn nghiêng (quay phải): vạt áo buông sau lưng, chạy thì tung về phía sau
      const fl = move * w * 1.25, by = sy + len * (1 - move * 0.28), tail = cx - w * 0.8 - fl;
      x.moveTo(cx + w * (view === 'dr' ? 0.3 : 0.12), sy - 1);
      x.quadraticCurveTo(cx + w * 0.35, sy + len * 0.5, cx + w * 0.25 + wv * 0.4, sy + len * 0.95);
      x.quadraticCurveTo((cx + tail) / 2, by + 4 + wv, tail + wv, by - move * 6);
      x.quadraticCurveTo(cx - w * 0.85 - fl * 0.5, sy + len * 0.35, cx - w * 0.38, sy - 1);
      x.closePath(); x.fill();
      // mặt lót tối + nếp gấp
      x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.moveTo(cx - w * 0.3, sy); x.quadraticCurveTo(cx - w * 0.55 - fl * 0.5, sy + len * 0.4, tail + wv, by - move * 6); x.lineTo(tail + wv + 4, by - move * 6 + 2); x.quadraticCurveTo(cx - w * 0.3 - fl * 0.3, sy + len * 0.45, cx - w * 0.15, sy); x.fill();
      x.beginPath(); x.moveTo(cx + w * 0.25 + wv * 0.4, sy + len * 0.95); x.quadraticCurveTo((cx + tail) / 2, by + 4 + wv, tail + wv, by - move * 6); x.stroke();
    } else {
      // nhìn trước (sau lưng thân) hoặc nhìn sau (phủ lưng)
      const tw = w * (back ? 0.46 : 0.5), bw = w * (back ? 0.85 : 0.95) + move * 3, sh = view === 'ur' ? -w * 0.18 : 0, by = sy + len;
      x.moveTo(cx - tw + sh, sy - (back ? 2 : 0));
      if (back) x.quadraticCurveTo(cx + sh, sy - 6, cx + tw + sh, sy - 2);   // cổ áo tròn theo vai
      else x.lineTo(cx + tw + sh, sy);
      x.quadraticCurveTo(cx + bw * 0.9 + sh, sy + len * 0.5, cx + bw + sh + wv, by);
      for (let k = 1; k <= 4; k++) { const t = k / 4, hx = cx + bw + sh - 2 * bw * t + wv * (1 - 2 * t); x.quadraticCurveTo(hx + bw * 0.25, by + (k % 2 ? 3 : -1) + Math.sin(ph + k) * move * 2, hx, by + (k % 2 ? 0 : 2)); }
      x.quadraticCurveTo(cx - bw * 0.9 + sh, sy + len * 0.5, cx - tw + sh, sy - (back ? 2 : 0));
      x.closePath(); x.fill();
      if (back) {
        x.shadowBlur = 0;
        x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 1.2;   // nếp gấp dọc
        for (const f of [-0.45, 0, 0.45]) { x.beginPath(); x.moveTo(cx + sh + f * tw, sy + 4); x.quadraticCurveTo(cx + sh + f * bw * 0.9 + wv * 0.5, sy + len * 0.6, cx + sh + f * bw + wv, by - 2); x.stroke(); }
        if (L.c >= 5) {   // bậc cao: hoa văn sau lưng
          const ey = sy + len * 0.36, r = w * 0.22, ex = cx + sh + wv * 0.3;
          x.fillStyle = trim; x.globalAlpha = 0.9;
          for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; x.beginPath(); x.ellipse(ex + Math.cos(a) * r * 0.55, ey + Math.sin(a) * r * 0.55, r * 0.5, r * 0.26, a, 0, 6.3); x.fill(); }   // hoa 4 cánh
          x.globalAlpha = 1; x.fillStyle = dark; x.beginPath(); x.arc(ex, ey, r * 0.24, 0, 6.3); x.fill();
        }
        x.strokeStyle = trim; x.lineWidth = L.cr ? 1.8 : 1; x.beginPath(); x.moveTo(cx - tw + sh, sy - 2); x.quadraticCurveTo(cx + sh, sy - 6, cx + tw + sh, sy - 2); x.stroke();   // cổ áo
      }
      // viền gấu áo
      x.strokeStyle = trim; x.lineWidth = L.cr ? 1.6 : 1;
      x.beginPath(); x.moveTo(cx + bw + sh + wv, by); for (let k = 1; k <= 4; k++) { const t = k / 4, hx = cx + bw + sh - 2 * bw * t + wv * (1 - 2 * t); x.quadraticCurveTo(hx + bw * 0.25, by + (k % 2 ? 3 : -1) + Math.sin(ph + k) * move * 2, hx, by + (k % 2 ? 0 : 2)); } x.stroke();
    }
    x.restore();
  }
  // tô màu phẩm chất lên lớp kim loại xám (chế độ hòa 'color': giữ sáng tối, lấy sắc màu phẩm chất)
  const [tcv, tcx] = mk(SRC, SRC);
  function tinted(im, sx, sy, color) {
    tcx.globalCompositeOperation = 'source-over'; tcx.clearRect(0, 0, SRC, SRC);
    tcx.drawImage(im, sx, sy, SRC, SRC, 0, 0, SRC, SRC);
    // tô kiểu kim loại: phủ 62% màu phẩm chất, giữ lại ánh thép (trước phủ đặc 100% nên giáp trông như nhựa)
    tcx.globalCompositeOperation = 'color'; tcx.fillStyle = color; tcx.globalAlpha = 0.62; tcx.fillRect(0, 0, SRC, SRC); tcx.globalAlpha = 1;
    tcx.globalCompositeOperation = 'destination-in'; tcx.drawImage(im, sx, sy, SRC, SRC, 0, 0, SRC, SRC);
    tcx.globalCompositeOperation = 'source-over';
    return tcv;
  }
  // quầng sáng vũ khí theo phẩm chất (tô màu lớp vũ khí của khung hình rồi loang ra xung quanh)
  function weaponGlow(cls, dir, state, i, color, ap) {
    if (state === 'dead' || !has(cls)) return null;
    const LK = lookOf(ap), w = LK.ws && !layerEmpty(cls, 'w' + LK.ws, 'idle') ? LK.ws : LK.w;   // vũ khí Tứ Linh: quầng sáng theo đúng hình vũ khí mới
    const [row, col] = cellOf(cls, dir, state, i), [part, r0] = partOf(cls, row);
    const im = layerOf(cls, 'w' + w, part) || imgs[cls + '_w0-' + part];
    if (!im) return null;
    const key = 'wg:' + cls + w + ':' + dir + ':' + state + ':' + i + ':' + color;
    { const hit = hitOf(key); if (hit) return hit; }
    if (overBudget()) return null;   // hết ngân sách khung này: bỏ quầng sáng một lúc
    budget--;
    const [m, mx] = mk(SRC, SRC);
    if (isFlip(dir)) { mx.translate(SRC, 0); mx.scale(-1, 1); }
    mx.drawImage(im, col * SRC, (row - r0) * SRC, SRC, SRC, 0, 0, SRC, SRC);
    mx.setTransform(1, 0, 0, 1, 0, 0);
    mx.globalCompositeOperation = 'source-in'; mx.fillStyle = color; mx.fillRect(0, 0, SRC, SRC);
    const [c, x] = mk(SRC, SRC);
    for (const [dx, dy, a] of [[-3, 0, 0.3], [3, 0, 0.3], [0, -3, 0.3], [0, 3, 0.3], [-2, -2, 0.5], [2, 2, 0.5], [2, -2, 0.5], [-2, 2, 0.5], [0, 0, 0.5]]) { x.globalAlpha = a; x.drawImage(m, dx * K, dy * K); }   // bộ nét: loang gấp đôi để cùng cỡ
    return put(key, c);
  }
  // dir: 0 xuống, 1 trái, 2 phải, 3 lên; state: idle | walk | run | atk | cast | hurt | dead | ride | ride_atk | ride_cast | ride_hurt
  // Trả về canvas SRC x SRC (144, hoặc 288 với bộ nét) – mọi chỗ vẽ ra 96x96 tại x-48, y-86.
  const [qcv, qcx] = mk(SRC, SRC);
  function charFrame(cls, dir, state, i, ap) {
    const L = lookOf(ap);
    const [row, col] = cellOf(cls, dir, state, i), [part, r0] = partOf(cls, row), sx = col * SRC, sy = (row - r0) * SRC;
    const body = layerOf(cls, 'a' + L.a, part), base = need(cls + '_a0-' + part);
    if (!body && !base) {   // dải động tác này chưa tải xong: tạm dùng tư thế đứng
      if (state === 'moto' || !META[cls].anims[STATE_ANIM[state]]) return charFrame(cls, dir, 'ride', i, ap);   // dáng lái xe chưa tải / bản cũ: ngồi như cưỡi ngựa
      if (state !== 'idle' && imgs[cls + '_a0-idle']) return charFrame(cls, dir, 'idle', 0, ap);
      qcx.setTransform(1, 0, 0, 1, 0, 0); qcx.clearRect(0, 0, SRC, SRC); return qcv;
    }
    const w0 = layerEmpty(cls, 'w0', part) ? null : need(cls + '_w0-' + part);
    const wsl = L.ws && !layerEmpty(cls, 'w' + L.ws, part) ? layerOf(cls, 'w' + L.ws, part) : null;   // chưa tải xong: tạm vũ khí thường (không lưu đệm)
    const wpn = wsl || layerOf(cls, 'w' + L.w, part) || w0 || null;
    // ngoại trang thiết kế riêng (sheet): lớp thân riêng 'o_<mã>' thay áo + mũ của trang bị; dải chưa có (vd lái xe) thì dùng thân thường
    const OD = L.o && window.G && G.data && G.data.outfits && G.data.outfits[L.o];
    const osheet = !!(OD && OD.sheet && !layerEmpty(cls, 'o_' + L.o, part));
    const oimg = osheet ? layerOf(cls, 'o_' + L.o, part) : null;
    const helm = L.h && !osheet ? layerOf(cls, 'h' + L.h, part) : null;
    const metal = L.a && L.ar && !osheet ? layerOf(cls, 'am' + L.a, part) : null, hmetal = L.h && L.hr && !osheet ? layerOf(cls, 'hm' + L.h, part) : null;
    const fxu = layerOf(cls, 'fxu', part), fxo = layerOf(cls, 'fxo', part);
    const key = cls + ':' + dir + ':' + state + ':' + i + ':' + (body ? L.a + '.' + L.ar + (metal ? 'm' : '') : 'x') + ':' + (wsl ? 's' + L.ws : wpn ? L.w : 'x') + ':' + (helm ? L.h + '.' + L.hr + (hmetal ? 'm' : '') : 0) + (fxo ? 'f' : '') + (L.c >= 0 ? ':c' + L.c + '.' + L.cr : '') + (L.o ? ':o' + L.o + (osheet ? 's' : '') : '');
    { const hit = hitOf(key); if (hit) return hit; }
    if (overBudget() && (body || base) && !L.o) {   // bản nhanh, không lưu: thân + vũ khí (ngoại trang luôn vẽ đủ để không nháy màu gốc)
      qcx.setTransform(1, 0, 0, 1, 0, 0); qcx.clearRect(0, 0, SRC, SRC);
      if (!state.startsWith('ride')) { qcx.fillStyle = 'rgba(0,0,0,0.3)'; qcx.beginPath(); qcx.ellipse(72 * K, 128 * K, (state === 'dead' ? 33 : 19) * K, 6 * K, 0, 0, Math.PI * 2); qcx.fill(); }
      if (isFlip(dir)) { qcx.translate(SRC, 0); qcx.scale(-1, 1); }
      qcx.drawImage(body || base, sx, sy, SRC, SRC, 0, 0, SRC, SRC);
      if (wpn) qcx.drawImage(wpn, sx, sy, SRC, SRC, 0, 0, SRC, SRC);
      return qcv;
    }
    budget--;
    const [c, x] = mk(SRC, SRC);
    if (!state.startsWith('ride')) { x.fillStyle = 'rgba(0,0,0,0.3)'; x.beginPath(); x.ellipse(72 * K, 128 * K, (state === 'dead' ? 33 : 19) * K, 6 * K, 0, 0, Math.PI * 2); x.fill(); }
    if (isFlip(dir)) { x.translate(SRC, 0); x.scale(-1, 1); }
    const put2 = im => { if (im) x.drawImage(im, sx, sy, SRC, SRC, 0, 0, SRC, SRC); };
    const cb = L.c >= 0 && base ? bodyBox(cls, base, row, col, sy) : null, cview = VIEW_OF[dir] || 'down';
    put2(fxu);
    const cape = part => { if (!cb) return; x.save(); x.scale(K, K); drawCape(x, cview, cb, state, i, L, part); x.restore(); };   // vẽ theo toạ độ ô 144
    cape('back');   // phi phong sau lưng (nhìn trước / nghiêng)
    if (osheet) put2(oimg || base);   // ngoại trang thiết kế riêng (chưa tải xong: tạm thân gốc, không lưu đệm)
    else { const dy = L.o ? dyed(body || base, sx, sy, cls, L.o) : null; if (dy) x.drawImage(dy, 0, 0); else put2(body || base); }   // ngoại trang đổi màu: thân áo đã nhuộm
    if (metal) x.drawImage(tinted(metal, sx, sy, METAL_SET[L.s] || METAL[L.ar]), 0, 0);
    cape('front');  // quay lưng: phi phong phủ lên thân; nhìn trước: quai cài vai
    put2(wpn);
    if (helm) { put2(helm); if (hmetal) x.drawImage(tinted(hmetal, sx, sy, METAL[L.hr]), 0, 0); }
    put2(fxo);
    // ảnh chưa tải xong thì không lưu bộ nhớ đệm để lần sau vẽ đúng
    const miss = n => !layerEmpty(cls, n, part) && !imgs[cls + '_' + n + '-' + part];   // lớp có hình ở dải này mà chưa tải xong
    if (!body || (osheet && !oimg) || (L.ws && miss('w' + L.ws)) || (L.w && miss('w' + L.w)) || (!L.w && miss('w0')) || (L.h && miss('h' + L.h)) || (L.a && L.ar && miss('am' + L.a)) || (L.h && L.hr && miss('hm' + L.h)) || miss('fxo') || miss('fxu')) return c;
    return put(key, c);
  }
  // ----- người cưỡi: sheet có sẵn động tác ngồi yên (cưỡi, đánh, ra chiêu, trúng đòn khi cưỡi); hông ở y = 66 (ô 96) -----
  function riderFrame(cls, dir, state, i, ap) {
    const st = state === 'atk' ? 'ride_atk' : state === 'cast' ? 'ride_cast' : state === 'hurt' ? 'ride_hurt' : state === 'moto' && META[cls] && META[cls].anims.ride_moto ? 'moto' : 'ride';
    return charFrame(cls, dir, st, i, ap);
  }
  // ----- thú cưỡi (ảnh tools/mounts2.py): ô 192 vẽ ra x2/3, nhìn ngang quay phải, kèm điểm yên (hông người cưỡi) từng khung -----
  let MOUNT_META = null;
  const MOUNT_K = 0.62;   // thu nhỏ mọi thú cưỡi cho cân với dáng nhân vật (người cưỡi giữ nguyên cỡ)
  fetch(BASE + 'mounts.json' + VQ).then(r => r.ok ? r.json() : null).then(j => { MOUNT_META = j; }).catch(() => { });
  const mountImgs = {}, mountLoading = {};
  // view: 'side' | 'down' | 'up'. Nhìn trước/sau có 2 lớp: back vẽ trước người cưỡi, front vẽ đè lên.
  function mountFrame(id, moving, t, view, full) {
    if (!MOUNT_META || !MOUNT_META.seat[id]) return null;
    if (!mountImgs[id]) {
      if (!mountLoading[id]) mountLoading[id] = load('mounts/' + id + '.png').then(im => { if (im) mountImgs[id] = im; });
      return null;
    }
    // thú làm từ sheet riêng (tools/spriteup.py) có cỡ ô, số khung, hàng, điểm chân riêng trong MOUNT_META.per[id]
    const M = (MOUNT_META.per && MOUNT_META.per[id]) || MOUNT_META;
    const seats = MOUNT_META.seats && MOUNT_META.seats[id];
    if (!view || !seats || !seats[view]) view = 'side';
    const [fs, fn] = M.frames[moving ? 'run' : 'idle'];
    const k = Math.floor(t / (moving ? (M.runMs || 95) : (M.idleMs || 700))) % fn;
    const col = fs + k, [cw, ch] = M.cell;
    const rows = (M.rows && M.rows[view]) || [0];
    const s = (M.scale || 1) * (full ? 1 : MOUNT_K);   // thú vẽ mới (tools/mounts2.py): ô 192 thu về x2/3; MOUNT_K thu nhỏ cho vừa dáng nhân vật
    const foot = view === 'side' ? M.foot : (M.footFB || M.foot);
    const seat = seats ? seats[view][col] : MOUNT_META.seat[id][col];
    return {
      img: mountImgs[id], sx: col * cw, cw, ch, dw: cw * s, dh: ch * s, k, view,
      sy: rows[0] * ch, fy: rows[1] != null ? rows[1] * ch : -1,
      foot: [foot[0] * s, foot[1] * s], seat: [seat[0] * s, seat[1] * s],
      grips: M.grips && M.grips[view] && M.grips[view][col] ? M.grips[view][col].map(g => [g[0] * s, g[1] * s]) : null   // tay nắm (xe máy): người cưỡi đặt tay lên
    };
  }
  // ----- cây cối / bụi / đá / nấm cho map cỏ (ảnh tools/nature.py): [x, y, w, h, gốc x, gốc y] -----
  let NATURE = null;
  Promise.all([load('nature.png'), fetch(BASE + 'nature.json' + VQ).then(r => r.ok ? r.json() : null).catch(() => null)])
    .then(([im, j]) => { if (im && j) NATURE = { im, j }; });
  function nature(name) {
    const r = NATURE && NATURE.j[name];
    return r ? { img: NATURE.im, sx: r[0], sy: r[1], w: r[2], h: r[3], ax: r[4], ay: r[5] } : null;
  }
  // ----- quái vật (ảnh tools/monsters.py) -----
  // 'side': nhìn ngang quay phải (game tự lật), cột đứng4 đi6 đánh4 trúng1 chết1
  // 'rig' : quái hình người 4 hướng như nhân vật (hàng xuống / lên / phải, hàng 3 cột 0 là ngã)
  let MON_META = null;
  fetch(BASE + 'monsters.json' + VQ).then(r => r.ok ? r.json() : null).then(j => { MON_META = j; }).catch(() => { });
  const monImgs = {}, monLoading = {};
  const MON_N = { idle: 4, walk: 6, atk: 4, cast: 4, hurt: 1, dead: 1 };
  // quái sự kiện mượn hình vẽ có sẵn (G.data.monsters[id].art)
  const artOf = id => (window.G && G.data && G.data.monsters && G.data.monsters[id] && G.data.monsters[id].art) || id;
  // tải trước ảnh quái (màn hình chờ chuyển bản đồ)
  function loadMonster(id) {
    id = artOf(id);
    if (monImgs[id] || !MON_META || !MON_META.mon[id]) return Promise.resolve();
    if (!monLoading[id]) monLoading[id] = load('monsters/' + id + '.png').then(im => { if (im) monImgs[id] = im; });
    return monLoading[id];
  }
  function monsterFrame(id, state, i, dir) {
    id = artOf(id);
    const m = MON_META && MON_META.mon[id];
    if (!m) return null;
    const img = monImgs[id];
    if (!img) {
      if (!monLoading[id]) monLoading[id] = load('monsters/' + id + '.png').then(im => { if (im) monImgs[id] = im; });
      return null;
    }
    let row = 0, col;
    if (m.k === 'rig') {
      if (state === 'dead') { row = 3; col = 0; }
      else { row = dir === 0 ? 0 : dir === 3 ? 1 : 2; col = MON_META.frames.rig[state] + (i % MON_N[state]); }
    } else {
      if (state === 'cast') state = 'atk';
      col = MON_META.frames.side[state] + (i % MON_N[state]);
    }
    return { img, sx: col * m.w, sy: row * m.h, w: m.w, h: m.h, fx: m.fx, fy: m.fy, top: m.top, half: m.half, rig: m.k === 'rig' };
  }
  // ----- NPC vẽ mới (tools/npcs2.py): hàng 0 nhìn xuống, hàng 1 nhìn nghiêng; 4 khung đứng thở -----
  let NPC_META = null; const npcImgs = {}, npcLoading = {};
  fetch(BASE + 'npcs.json' + VQ).then(r => r.ok ? r.json() : null).then(j => { NPC_META = j; }).catch(() => { });
  function npcFrame(id, i, side) {
    if (!NPC_META || NPC_META.ids.indexOf(id) < 0) return null;
    const img = npcImgs[id];
    if (!img) { if (!npcLoading[id]) npcLoading[id] = load('npcs/' + id + '.png').then(im => { if (im) npcImgs[id] = im; }); return null; }
    const c = NPC_META.cell, k = NPC_META.scale || 1;   // NPC vẽ mới: ô 144 thu về x2/3 cho cân với nhân vật
    return { img, sx: (i % 4) * c, sy: side ? c : 0, w: c, h: c, dw: c * k, dh: c * k, fx: NPC_META.foot[0] * k, fy: NPC_META.foot[1] * k, k };
  }
  // đổi map: bỏ ảnh quái không còn trên map mới cho trình duyệt thu hồi bộ nhớ (cần lại thì tải lại từ cache HTTP)
  function retainMonsters(ids) {
    const keep = new Set([...ids].map(artOf));
    for (const id of Object.keys(monImgs)) if (!keep.has(id)) { delete monImgs[id]; delete monLoading[id]; }
  }
  function monsterReady(id) { id = artOf(id); return !!(MON_META && MON_META.mon[id]); }
  function monsterTop(id) { id = artOf(id); const m = MON_META && MON_META.mon[id]; return m && monImgs[id] ? m.top : 0; }
  // ảnh đại diện lấy khuôn mặt làm tâm (mũ cao như nón lá, mũ giáp bị cắt bớt phần chóp)
  function avatar(cls, size, ap) {
    size = size || 64;
    const f = charFrame(cls, 0, 'idle', 0, ap);
    const [c, x] = mk(size, size);
    x.imageSmoothingEnabled = true;
    x.drawImage(f, (72 - 17) * K, 17 * K, 34 * K, 34 * K, 0, 0, size, size);
    return c;
  }

  const procPlayer = Sprites.playerSprite;
  // tương thích chỗ cũ: frame > 0 khi đang đi; atk: true/'atk'/'skill'/'hurt'/'dead'
  Sprites.playerSprite = function (cls, colors, dir, frame, atk, ap) {
    if (!has(cls, true)) return procPlayer.call(this, cls, colors, dir, frame, !!atk, ap);   // hình thủ tục; nơi gọi tự quyết định có tải ảnh không
    const state = atk === 'skill' ? 'cast' : atk === true ? 'atk' : typeof atk === 'string' ? atk : frame > 0 ? 'walk' : 'idle';
    return charFrame(cls, dir, state, frame || 0, ap);
  };

  const procIcon = Sprites.itemIcon;
  const GEAR_ICON = new Set(['weapon', 'w_sword', 'w_saber', 'w_staff', 'w_mace', 'w_dart', 'w_dual', 'w_glove', 'w_talisman', 'helmet', 'armor', 'boots', 'ring', 'amulet', 'gloves', 'pants', 'cloak']);
  // icon ngoại trang thiết kế riêng: ảnh chân dung assets/outfits/<mã>.png (tools/outfit_icons.py)
  const ofImgs = {}, ofLoading = {};
  Sprites.ofReady = id => !!ofImgs[id];
  Sprites.itemIcon = function (icon, rarity, rcolor, tier) {
    if (typeof icon === 'string' && icon.startsWith('nx:')) {   // vật phẩm Giáng Sinh (public/js/xmas.js)
      const c = window.Xmas && Xmas.icon(icon.slice(3));
      return c || procIcon.call(this, 'lantern', rarity, rcolor, tier);
    }
    if (typeof icon === 'string' && icon.startsWith('of:')) {
      const id = icon.slice(3), im = ofImgs[id];
      if (!im) { if (!ofLoading[id]) ofLoading[id] = load('outfits/' + id + '.png').then(r => { if (r) { ofImgs[id] = r; if (window.UI && UI.refreshPanel) try { UI.refreshPanel(true); } catch (e) { } } }); return procIcon.call(this, 'armor', rarity, rcolor, 5); }
      const ck = 'ic:' + icon; { const hit = hitOf(ck); if (hit) return hit; }
      const n = (ICONS && ICONS.j.size) || 96, [c, x] = mk(n, n);
      x.drawImage(im, 0, 0, n, n);
      return put(ck, c);
    }
    if (!ICONS) return procIcon.apply(this, arguments);
    let key = icon;
    if (GEAR_ICON.has(icon)) key = icon + ':' + (tier >= 4 ? 2 : tier >= 2 ? 1 : 0) + ':' + (typeof rarity === 'string' ? rarity : 'common');
    const i = ICONS.j.i[key];
    if (i == null) return procIcon.apply(this, arguments);
    const ck = 'ic:' + key;
    { const hit = hitOf(ck); if (hit) return hit; }
    const n = ICONS.j.size, cols = ICONS.j.cols;
    const [c, x] = mk(n, n);
    x.drawImage(ICONS.im, (i % cols) * n, Math.floor(i / cols) * n, n, n, 0, 0, n, n);
    return put(ck, c);
  };

  const procMonster = Sprites.monsterSprite;
  Sprites.monsterSprite = function (type, info, frame, dir) {
    const im = imgs['m:' + type];
    if (!im) return procMonster.apply(this, arguments);
    const key = 'm:' + type + ':' + (frame % 2);
    { const hit = hitOf(key); if (hit) return hit; }
    const [c, x] = mk(64, 64);
    const s = Math.min(60 / im.width, 62 / im.height), w = Math.round(im.width * s), h = Math.round(im.height * s);
    x.fillStyle = 'rgba(0,0,0,0.28)'; x.beginPath(); x.ellipse(32, 60, w * 0.3, 4, 0, 0, Math.PI * 2); x.fill();
    x.drawImage(im, 32 - w / 2, 62 - h + (frame % 2), w, h - (frame % 2));
    return put(key, c);
  };

  // HTML biểu tượng kỹ năng cho nút bấm / bảng võ công
  // ảnh vẽ bằng tools/skillicons.py: public/assets/skills/<mã chiêu>.png (Long Ấn: dr_fire / dr_water / dr_ice)
  function skillIconUrl(cls, s) {
    return s && s.id ? BASE + 'skills/' + s.id + '.png' + VQ : null;
  }
  function skillIconHTML(cls, s) {
    const url = skillIconUrl(cls, s);
    if (!url) return '';
    return `<i class="sk-img" style="background-image:url('${url}');--skc:${s.color || '#ffd76a'}"></i>`;
  }

  window.Assets = { MOUNT_K, HD, K, ready, loadClass, loadMonster, retainMonsters, imgs, has, nature, charFrame, frameBudget, frameCount, frameMs, SRC, riderFrame, mountFrame, monsterFrame, monsterReady, monsterTop, npcFrame, weaponGlow, avatar, lookOf, CELL, FOOT_X, FOOT_Y, CLASSES, MONSTERS, skillIconUrl, skillIconHTML };
})();
