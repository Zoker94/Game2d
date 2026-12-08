// 🎄 Lễ Hội Giáng Sinh – phần hình ảnh trên máy người chơi (server/game/noel.js bật / tắt từ trang quản trị).
// Tối ưu: chỉ tải 1 ảnh gom (assets/xmas.png ~260KB + xmas.json) KHI sự kiện đang bật; trang trí sinh 1 lần cho mỗi bản đồ
// (lưới ô 4x4 để lọc nhanh theo khung nhìn), vẽ bằng drawImage cắt từ ảnh gom, không bóng mờ / không hiệu ứng nặng.
//  - Trang trí bản đồ: thành / môn phái: cây thông lớn, nhà gỗ, quầy chợ Noel, bảng Merry Christmas, đèn đường, người tuyết,
//    tuần lộc, chim cánh cụt, gấu trắng, xe trượt tuyết, đống quà…; bãi luyện: thông phủ tuyết, người tuyết, đèn, hàng rào (thưa).
//  - Quái sự kiện (Hộp Quà 3 màu, Người Tuyết Tinh Nghịch): vẽ bằng hình Noel (G.data.monsters[type].xmas).
//  - Icon vật phẩm 'nx:<tên>' (Kẹo, Hộp Quà, Tất, Mũ Noel).
//  - Giao diện: thêm lớp body.xmas (style.css) – viền tuyết trên bảng, tông đỏ / xanh, nút 🎄 Giáng Sinh ở góc màn hình.
(function () {
  let on = false, img = null, meta = null, loading = false;
  const decoCache = new Map();   // khoá bản đồ -> { list, grid }
  const icons = {};
  const G4 = 64 * 4;

  function active() { return !!(window.G && G.events && G.events.list && G.events.list.some(e => e.key === 'noel' && e.active)); }
  function ensure() {
    if (img || loading) return;
    loading = true;
    const v = window.AV ? '?v=' + window.AV : '';
    fetch('/assets/xmas.json' + v).then(r => r.json()).then(j => {
      const im = new Image();
      im.onload = () => { meta = j; img = im; for (const k in icons) delete icons[k]; if (window.UI && UI.refreshPanel) try { UI.refreshPanel(true); } catch (e) { } };
      im.src = '/assets/xmas.png' + v;
    }).catch(() => { loading = false; });
  }
  // gọi khi nhận danh sách sự kiện: bật / tắt giao diện Noel
  function sync() {
    const a = active();
    if (a === on) return;
    on = a;
    document.body.classList.toggle('xmas', on);
    if (on) ensure();
    hudChip();
  }
  function hudChip() {   // nút to giữa màn hình che mất thông tin -> bỏ; giờ bấm chữ "🎄 Giáng Sinh ▸" ở dòng sự kiện dưới tên bản đồ
    const old = document.getElementById('xmas-chip'); if (old) old.remove();
    return;
    let b = null;
    b = document.createElement('button');
    b.id = 'xmas-chip'; b.title = 'Lễ Hội Giáng Sinh: Quà Noel, đổi quà bằng Kẹo';
    b.innerHTML = '<i>🎄</i><span>Giáng Sinh</span>';
    b.onclick = e => { e.stopPropagation(); if (window.UI) { UI.openPanel('events'); setTimeout(() => { const t = document.querySelector('[data-tab="noel"]'); if (t) t.click(); }, 60); } };
    (document.getElementById('screen-game') || document.body).appendChild(b);
  }

  // ----- trang trí bản đồ -----
  function rng(seed) { let s = 0; for (const ch of String(seed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  const TOWN = ['tree', 'sign', 'house', 'stall', 'tree_house', 'sleigh_gifts', 'santa', 'snowman', 'reindeer', 'elf', 'deer_gift', 'penguin', 'polar_bear', 'globe',
    'gift_red', 'gift_green', 'gift_white', 'lamp', 'lamp', 'lamp', 'lamp', 'ornament_post', 'ornament_post',
    'snow_tree', 'snow_tree', 'snow_tree', 'snow_tree', 'snow_trees', 'snow_trees', 'fence', 'fence'];   // bớt đồ ở thành để quảng trường máy quay Huyền Vũ rộng rãi
  const FIELD = ['snow_tree', 'snow_trees', 'snowman', 'lamp', 'snow_tree', 'ornament_post', 'fence', 'snow_trees', 'gift_red', 'snow_tree', 'penguin', 'lamp', 'snow_tree', 'gift_green', 'snow_trees', 'reindeer', 'igloo', 'snow_tree'];
  const BIG = { tree: 2.6, house: 3, stall: 2.6, tree_house: 2.8, sleigh_gifts: 2, igloo: 2, fireplace: 2, snow_trees: 2, snow_tree: 1.6, sign: 1.6, fence: 1.6, sleigh: 1.8 };
  function build(m) {
    const key = m.key || m.id;
    if (decoCache.has(key)) return decoCache.get(key);
    const T = 64, R = rng(key), out = [];
    const town = !!(m.safe || m.town || m.sect);
    if (!m.instance && m.tiles) {
      const solid = G.solid || new Set(), tall = (window.Sprites && Sprites.TALL) || new Set();
      const block = (x, y) => x < 1 || y < 1 || x >= m.w - 1 || y >= m.h - 1 || solid.has(m.tiles[y * m.w + x]) || tall.has(m.tiles[y * m.w + x]) || (window.WorldArt && WorldArt.buildingAt && WorldArt.buildingAt(x, y));
      const avoid = [...(m.npcs || []).map(n => [n.x, n.y, n.id && n.id.startsWith('hv_may') ? 3.6 : 2.4, n.id && n.id.startsWith('hv_may')]), ...(m.portals || []).map(p => [p.x, p.y, 3.2])];
      let cx = m.w / 2, cy = m.h / 2;
      if (town && m.npcs && m.npcs.length) { cx = m.npcs.reduce((a, n) => a + n.x, 0) / m.npcs.length; cy = m.npcs.reduce((a, n) => a + n.y, 0) / m.npcs.length; }
      const cand = [];
      for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) {
        if (block(x, y) || block(x, y - 1)) continue;
        if (avoid.some(([ax, ay, r]) => Math.hypot(ax - x, ay - y) < r)) continue;
        cand.push([x, y, town ? Math.hypot(x - cx, y - cy) + R() * 6 : R()]);
      }
      cand.sort((a, b) => a[2] - b[2]);
      const names = town ? (m.sect ? TOWN.slice(0, 24) : TOWN) : FIELD.slice(0, Math.max(8, Math.min(FIELD.length, Math.round(m.w * m.h / 260))));
      let ci = 0;
      for (const n of names) {
        const need = BIG[n] || 1.25;
        for (let tries = 0; ci < cand.length && tries < cand.length; tries++, ci++) {
          const [x, y] = cand[ci];
          if (out.some(d => Math.hypot(d.tx - x, d.ty - y) < Math.max(need, d.need))) continue;
          if (need >= 2 && (block(x - 1, y) || block(x + 1, y))) continue;   // đồ to: cần chỗ rộng
          if (need >= 1.6 && avoid.some(([ax, ay, r, hv]) => hv && Math.hypot(ax - x, ay - y) < r + need * 1.4)) continue;   // đồ to không che máy quay
          out.push({ n, tx: x, ty: y, need, x: (x + 0.5) * T + (R() - 0.5) * 12, y: (y + 0.85) * T, ph: R() * 6, fl: R() < 0.5 });
          ci++; break;
        }
      }
    }
    const grid = new Map();
    for (const d of out) { const k = Math.floor(d.x / G4) + ',' + Math.floor(d.y / G4); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(d); }
    const v = { list: out, grid };
    decoCache.set(key, v);
    return v;
  }
  function collect(list, cam, vw, vh) {
    if (!on || !img || !G.map) return;
    const v = build(G.map);
    if (!v.list.length) return;
    const gx0 = Math.floor((cam.x - 160) / G4), gx1 = Math.floor((cam.x + vw + 160) / G4), gy0 = Math.floor((cam.y - 60) / G4), gy1 = Math.floor((cam.y + vh + 200) / G4);
    for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++) {
      const a = v.grid.get(gx + ',' + gy); if (!a) continue;
      for (const d of a) list.push({ y: d.y, k: 'xmas', o: d });
    }
  }
  function blit(ctx, n, x, y, flip, scale) {
    const f = meta && meta.f[n]; if (!f) return 0;
    const K = meta.k, w = f[2] / K * (scale || 1), h = f[3] / K * (scale || 1);
    if (flip) { ctx.save(); ctx.translate(Math.round(x), 0); ctx.scale(-1, 1); ctx.drawImage(img, f[0], f[1], f[2], f[3], Math.round(-w / 2), Math.round(y - h), w, h); ctx.restore(); }
    else ctx.drawImage(img, f[0], f[1], f[2], f[3], Math.round(x - w / 2), Math.round(y - h), w, h);
    return h;
  }
  // ánh đèn vàng (vẽ sẵn 1 lần)
  let glowC = null;
  function glow() { if (glowC) return glowC; glowC = document.createElement('canvas'); glowC.width = glowC.height = 64; const g = glowC.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(255,220,120,.55)'); gr.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return glowC; }
  function draw(ctx, it, now) {
    const d = it.o;
    const flip = d.fl && /^(santa|reindeer|penguin|polar_bear|elf|sleigh|sleigh_gifts|deer_gift)$/.test(d.n);
    const h = blit(ctx, d.n, d.x, d.y, flip);
    if ((d.n === 'lamp' || d.n === 'tree' || d.n === 'tree_house' || d.n === 'fireplace') && h) {   // đèn / cây thông lấp lánh nhẹ (1 lần vẽ ảnh có sẵn)
      const a = 0.55 + Math.sin(now / 520 + d.ph) * 0.25;
      ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter';
      const s = d.n === 'lamp' ? 56 : 90, oy = d.n === 'lamp' ? h * 0.82 : d.n === 'fireplace' ? h * 0.35 : h * 0.55;
      ctx.drawImage(glow(), d.x - s / 2, d.y - oy - s / 2, s, s);
      ctx.restore();
    }
  }
  // quái sự kiện vẽ bằng hình Noel; trả false để vẽ kiểu cũ khi chưa tải ảnh
  function drawMon(ctx, e, info, now) {
    if (!img || !meta || !meta.f[info.xmas]) return false;
    const bob = Math.sin(now / 380 + (e.x % 7)) * 1.5, hit = e.hitAt && now - e.hitAt < 120;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(e.x, e.y + 1, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
    if (hit) ctx.globalAlpha = 0.6;
    const h = blit(ctx, info.xmas, e.x, e.y + bob, false, info.xmas === 'snowman' ? 1 : 1.15);
    ctx.globalAlpha = 1;
    ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.fillStyle = info.xmas === 'snowman' ? '#bfe8ff' : '#ffd76a';
    ctx.strokeText(info.name, e.x, e.y - h - 6); ctx.fillText(info.name, e.x, e.y - h - 6);
    ctx.restore();
    return true;
  }
  // icon vật phẩm 'nx:<tên>'
  function icon(name) {
    if (!img) { ensure(); return null; }   // có vật phẩm Noel trong túi (kể cả khi sự kiện đã tắt): tải ảnh gom
    if (!meta || !meta.f[name]) return null;
    if (icons[name]) return icons[name];
    const f = meta.f[name], c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), s = Math.min(58 / f[2], 58 / f[3]), w = f[2] * s, h = f[3] * s;
    g.drawImage(img, f[0], f[1], f[2], f[3], (64 - w) / 2, (64 - h) / 2, w, h);
    return (icons[name] = c);
  }
  function iconUrl(name) { const c = icon(name); return c ? c.toDataURL() : ''; }
  window.Xmas = { sync, build, collect, draw, drawMon, icon, iconUrl, ready: () => !!img, get on() { return on; } };
})();
