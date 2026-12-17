// 🎰 Máy quay Thần Khí Tứ Linh (server/game/gacha.js): Huyền Vũ (6 máy ở Tương Dương), Thanh Long (5 máy ở Long Môn Trấn),
// Chu Tước (5 máy ở Thành Đô Phủ); mỗi máy ra 1 món (vũ khí theo phái / dây chuyền / nhẫn / áo / quần). Bảng quay chỉ hiện các máy cùng bộ.
//  - drawMachine: vẽ máy trên bản đồ (phần tĩnh vẽ sẵn 1 lần, mỗi khung chỉ thêm đèn nhấp nháy / rung khi có người quay).
//  - Bảng quay: máy to rung + viên nang rơi; trúng nhỏ: viên nang bật mở, quà nảy ra; trúng lớn (Thần Khí): loé sáng, tia sáng xoay, mưa kim tuyến.
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => UI.esc(String(s == null ? '' : s));
  const fmt = n => (n || 0).toLocaleString('vi-VN');
  const emit = (e, x) => G.socket.emit(e, x);
  const MC = {   // màu từng máy
    wp: { a: '#e8403a', b: '#8a1410', c: '#ffd76a', name: 'Thần Binh' },
    amulet: { a: '#3ad0a8', b: '#0e5a4a', c: '#bff8ea', name: 'Hộ Tâm Liên' },
    ring: { a: '#ffc840', b: '#8a5a08', c: '#fff2b0', name: 'Quy Giáp Giới', side: 'Nhẫn Trái' },
    ringr: { a: '#c8a8ff', b: '#3a2a6a', c: '#ffffff', name: 'Thiên Cơ', side: 'Nhẫn Phải', rainbow: 1 },
    armor: { a: '#2a9a7a', b: '#0a3a30', c: '#bff8ea', name: 'Quy Giáp Bào', side: 'Áo' },
    pants: { a: '#1f7a60', b: '#08302a', c: '#9ff5dc', name: 'Trấn Hải Khố', side: 'Quần' },
    tlwp: { a: '#3a8aff', b: '#0c2f72', c: '#e8c050', name: 'Thần Binh' },
    tlamulet: { a: '#5ab4ff', b: '#0c2f72', c: '#a8e4ff', name: 'Long Châu Liên' },
    tlring: { a: '#e8c050', b: '#7a4a10', c: '#a8e4ff', name: 'Long Trảo Giới', side: 'Nhẫn Trái' },
    tlarmor: { a: '#1a5cc8', b: '#06163a', c: '#a8e4ff', name: 'Long Lân Giáp', side: 'Áo' },
    tlpants: { a: '#2a6ae0', b: '#06163a', c: '#e8c050', name: 'Phi Vân Khố', side: 'Quần' },
    ctwp: { a: '#ff5a1a', b: '#7a1408', c: '#ffe08a', name: 'Thần Binh' },
    ctamulet: { a: '#ff8a2a', b: '#7a1408', c: '#fff0a0', name: 'Hỏa Linh Liên' },
    ctring: { a: '#ffc840', b: '#8a5a08', c: '#ff8a2a', name: 'Phượng Vũ Giới', side: 'Nhẫn Trái' },
    ctarmor: { a: '#d03a10', b: '#3a0806', c: '#ffe08a', name: 'Hỏa Vũ Bào', side: 'Áo' },
    ctpants: { a: '#b02a08', b: '#3a0806', c: '#ff8a2a', name: 'Niết Bàn Khố', side: 'Quần' }
  };
  const GRP = k => k.startsWith('tl') ? 'tl' : k.startsWith('ct') ? 'ct' : 'hv';
  const GINFO = { hv: { name: 'Huyền Vũ', title: '🐢 HUYỀN VŨ BẢO HẠP', label: 'HUYỀN VŨ', glow: '58,208,168' }, tl: { name: 'Thanh Long', title: '🐉 THANH LONG BẢO HẠP', label: 'THANH LONG', glow: '70,150,255' }, ct: { name: 'Chu Tước', title: '🔥 CHU TƯỚC BẢO HẠP', label: 'CHU TƯỚC', glow: '255,110,40' } };
  const PRICE = k => k === 'ringr' ? 10 : 5;   // giá 1 lượt hiện dưới máy trên bản đồ (bảng quay lấy giá từ máy chủ)
  let d = null, cur = 'wp', busy = false, anim = null;
  const fx = {};   // hiệu ứng máy trên bản đồ: k -> { t0, big }

  // ---------- vẽ máy ----------
  const statics = {};
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function staticMachine(k) {   // ô 64x96 (toạ độ thế giới), vẽ gấp 2
    if (statics[k]) return statics[k];
    const S = 2, c = document.createElement('canvas'); c.width = 64 * S; c.height = 96 * S;
    const g = c.getContext('2d'); g.scale(S, S); const C = MC[k];
    // thân tủ
    let gr = g.createLinearGradient(8, 0, 56, 0);
    if (C.rainbow) ['#ff5a5a', '#ffc040', '#fff26a', '#5aff8a', '#5ad8ff', '#8a7aff', '#ff6ae0'].forEach((x, i, a) => gr.addColorStop(i / (a.length - 1), x));
    else { gr.addColorStop(0, C.b); gr.addColorStop(0.45, C.a); gr.addColorStop(1, C.b); }
    g.fillStyle = gr; rr(g, 10, 44, 44, 46, 5); g.fill();
    g.strokeStyle = '#1a1018'; g.lineWidth = 1.5; g.stroke();
    // đế
    g.fillStyle = '#2a2230'; rr(g, 6, 86, 52, 8, 3); g.fill();
    // cửa nhận quà
    g.fillStyle = '#120c14'; rr(g, 22, 72, 20, 11, 2); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(23, 73, 18, 2);
    // khe xu + bảng tên
    g.fillStyle = C.c; rr(g, 14, 48, 36, 9, 2); g.fill(); g.fillStyle = C.b; g.textAlign = 'center'; { const L = GINFO[GRP(k)].label; let fs = 7; g.font = 'bold 7px sans-serif'; const w = g.measureText(L).width; if (w > 33) fs = Math.max(4.5, 7 * 33 / w); g.font = `bold ${fs}px sans-serif`; g.fillText(L, 32, 55); }
    g.fillStyle = '#111'; g.fillRect(45, 60, 2, 7);
    // vòm kính
    g.fillStyle = 'rgba(190,235,255,.28)'; g.beginPath(); g.arc(32, 26, 22, 0, Math.PI * 2); g.fill();
    // viên nang trong vòm
    const R = (() => { let s = k.length * 97 + 13; return () => (s = (s * 9301 + 49297) % 233280) / 233280; })();
    const cols = ['#ff5050', '#50c8ff', '#ffd040', '#7aff7a', '#ff8ae0', '#ffffff'];
    for (let i = 0; i < 16; i++) {
      const a = R() * Math.PI * 2, rad = R() * 15, x = 32 + Math.cos(a) * rad, y = 30 + Math.abs(Math.sin(a)) * rad * 0.6 + R() * 4;
      g.fillStyle = cols[i % cols.length]; g.beginPath(); g.arc(x, y, 4.2, Math.PI, 0); g.fill();
      g.fillStyle = '#f4f4f4'; g.beginPath(); g.arc(x, y, 4.2, 0, Math.PI); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 0.6; g.beginPath(); g.arc(x, y, 4.2, 0, Math.PI * 2); g.stroke();
    }
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.beginPath(); g.arc(32, 26, 22, 0, Math.PI * 2); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(24, 16, 5, 9, -0.6, 0, Math.PI * 2); g.fill();
    // vành vòm + nắp
    g.fillStyle = C.b; rr(g, 8, 42, 48, 5, 2); g.fill();
    g.fillStyle = C.a; g.beginPath(); g.arc(32, 4, 6, Math.PI, 0); g.fill(); g.fillStyle = C.c; g.fillRect(30, 0, 4, 3);
    return (statics[k] = c);
  }
  const iconImgs = {};
  function iconImg(id) { if (iconImgs[id]) return iconImgs[id]; const im = new Image(); im.src = UI.iconUrl(id); return (iconImgs[id] = im); }
  function pieceOf(k) {   // trùng server/game/gacha.js pieceId
    if (k === 'ringr') return 'hv_ring_r';
    const g = GRP(k), s = g === 'hv' ? k : k.slice(2);
    return s === 'wp' ? `${g}_wp_${(G.me && G.me.cls) || 'vodang'}` : `${g}_${s}`;
  }
  // vẽ máy tại (x, y = chân máy). t: thời gian; st: { t0, big } hiệu ứng đang chạy
  function paint(ctx, k, x, y, sc, now, st) {
    const C = MC[k], age = st ? now - st.t0 : 1e9, act = age < 1600, big = st && st.big && age < 3200;
    const shake = act && age < 900 ? Math.sin(age / 22) * 1.6 * (1 - age / 900) : 0;
    ctx.save(); ctx.translate(x + shake * sc, y); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(0, 0, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
    if (big) {   // trúng lớn: hào quang đỏ – vàng
      const p = 0.5 + 0.5 * Math.sin(now / 90);
      const gr = ctx.createRadialGradient(0, -48, 6, 0, -48, 70); gr.addColorStop(0, `rgba(255,220,90,${0.55 + p * 0.3})`); gr.addColorStop(1, 'rgba(255,40,20,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, -48, 70, 0, Math.PI * 2); ctx.fill();
    }
    ctx.drawImage(staticMachine(k), -32, -96, 64, 96);
    // icon món trên thân máy
    const im = iconImg(pieceOf(k)); if (im.complete && im.naturalWidth) ctx.drawImage(im, -9, -38, 18, 18);
    // núm vặn (xoay khi quay)
    const ang = act ? age / 120 : 0;
    ctx.save(); ctx.translate(12, -27); ctx.rotate(ang); ctx.fillStyle = '#e8e8f0'; ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = C.b; ctx.fillRect(-4, -1, 8, 2); ctx.restore();
    // đèn chạy quanh vòm
    for (let i = 0; i < 8; i++) {
      const a = Math.PI + (i / 7) * Math.PI, on = (Math.floor(now / (act ? 60 : 260)) + i) % 3 === 0;
      ctx.fillStyle = on ? (big ? '#ff5a3a' : C.c) : 'rgba(80,70,90,.8)';
      ctx.beginPath(); ctx.arc(Math.cos(a) * 24, -70 + Math.sin(a) * 24, 1.7, 0, Math.PI * 2); ctx.fill();
    }
    // viên nang lăn ra cửa
    if (act && age > 500 && age < 1600) {
      const p = Math.min(1, (age - 500) / 400), bx = -2 + p * 8, by = -16 + Math.abs(Math.sin(p * Math.PI * 2)) * -3;
      ctx.fillStyle = big ? '#ff3030' : C.a; ctx.beginPath(); ctx.arc(bx, by, 3.6, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by, 3.6, 0, Math.PI); ctx.fill();
    }
    // lấp lánh khi vừa quay
    if (act) for (let i = 0; i < (big ? 10 : 4); i++) {
      const t = ((age / 700) + i * 0.17) % 1, a = i * 2.4;
      ctx.globalAlpha = 1 - t; ctx.fillStyle = big ? (i % 2 ? '#ffd040' : '#ff5a3a') : C.c;
      ctx.fillRect(Math.cos(a) * (14 + t * 26), -50 + Math.sin(a) * (10 + t * 22) - t * 14, 2, 2);
    }
    ctx.globalAlpha = 1; ctx.restore();
  }
  // gọi từ vòng vẽ NPC (game.js); trả về đỉnh để đặt tên
  function drawMachine(ctx, n, nx, ny, now) {
    const k = n.id.replace('hv_may_', '');
    if (!MC[k]) return null;
    const st = fx[k], top = ny + 22 - 132;
    paint(ctx, k, nx, ny + 22, 1.3, now, st);
    ctx.save(); ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)';
    const ms = d && d.ms && d.ms[k];   // số lần mình đã quay máy này (sau lần mở bảng gần nhất)
    ctx.font = 'bold 11px sans-serif'; ctx.fillStyle = '#ffd76a';
    const t1 = ms ? `Bạn: ${ms.n}/${d.pity} · bấm để quay ${PRICE(k)}💎` : `Bấm để quay · ${PRICE(k)}💎 / lượt`;
    ctx.strokeText(t1, nx, ny + 40); ctx.fillText(t1, nx, ny + 40);
    if (st && st.name && now - st.t0 < 2600) {   // ai vừa quay: chữ bay lên
      const a = (now - st.t0) / 2600;
      ctx.globalAlpha = 1 - a; ctx.font = 'bold 13px sans-serif'; ctx.fillStyle = st.big ? '#ff6a4a' : '#bff8ea';
      const t2 = st.big ? `🎉 ${st.name} trúng ${k === 'ringr' ? 'Nhẫn Hoàn Mỹ' : 'Thần Khí'}!` : `${st.name} quay x${st.n || 1}`;
      ctx.strokeText(t2, nx, top - 18 - a * 26); ctx.fillText(t2, nx, top - 18 - a * 26);
    }
    ctx.restore();
    return top;
  }

  // ---------- bảng quay ----------
  function open(k) {
    if (MC[k]) cur = k;
    let b = $('hv-box');
    if (!b) {
      b = document.createElement('div'); b.id = 'hv-box';
      b.innerHTML = '<div class="hv-card"><div class="hv-head"><b class="hv-title"></b><button class="hv-x">✕</button></div><div class="hv-tabs"></div><div class="hv-stage"><canvas id="hv-cv" width="440" height="300"></canvas></div><div class="hv-body"><p class="muted">Đang tải…</p></div></div>';
      (document.getElementById('screen-game') || document.body).appendChild(b);
      b.querySelector('.hv-x').onclick = close;
      b.onclick = e => { if (e.target === b) close(); };
      loop();
    }
    b.querySelector('.hv-title').textContent = GINFO[GRP(cur)].title;
    emit('gacha', { op: 'view', k: cur });
  }
  function close() { const b = $('hv-box'); if (b) b.remove(); anim = null; }
  const icon = id => `<img src="${UI.iconUrl(id)}" width="40" height="40" alt="">`;
  function render() {
    const b = $('hv-box'); if (!b || !d) return;
    const gk = d.g || 'hv', GI = GINFO[gk], H = gk === 'hv' ? G.data.hvSet : (G.data.beastSets || {})[gk], hs = d.set || { lv: 0 }, items = G.data.items, KS = d.ks || ['wp', 'amulet', 'ring', 'ringr'];
    b.querySelector('.hv-title').textContent = GI.title;
    b.querySelector('.hv-tabs').style.gridTemplateColumns = `repeat(${KS.length > 4 ? 3 : 4}, 1fr)`;
    b.querySelector('.hv-tabs').innerHTML = KS.map(k => { const p = d.pieces.find(x => x.k === k); return `<button class="hv-tab ${k === cur ? 'on' : ''}" data-hvk="${k}" style="--mc:${MC[k].a}">${icon(p.id)}<span>${esc(MC[k].name)}${MC[k].side ? ` <i class="hv-side">${MC[k].side}</i>` : ''}${p.has ? ' ✅' : ''}</span></button>`; }).join('');
    b.querySelectorAll('[data-hvk]').forEach(x => x.onclick = () => { if (busy) return; cur = x.dataset.hvk; render(); });
    const cost = (d.costs && d.costs[cur]) || d.cost;
    const p = d.pieces.find(x => x.k === cur), ms = (d.ms && d.ms[cur]) || { n: 0, t: 0, g: 0, left: d.pity };
    b.querySelector('.hv-body').innerHTML = `
      <div class="hv-stat">Máy này ra: <b class="r-${(items[p.id] || {}).rarity || 'divine'}-t">${esc(items[p.id] ? items[p.id].name : p.id)}</b> · tỉ lệ trúng <b>${d.rate}%</b> / lượt</div>
      <div class="hv-count"><div class="hv-cn"><span>🎰 Đã quay</span><b>${fmt(ms.t)}</b><small>lần</small></div><div class="hv-cn"><span>🏆 Đã trúng</span><b>${fmt(ms.g)}</b><small>${cur === 'ringr' ? 'Nhẫn Hoàn Mỹ' : 'Thần Khí'}</small></div><div class="hv-cn hot"><span>🛡 Còn</span><b>${ms.left}</b><small>lần chắc chắn trúng</small></div></div>
      <div class="hv-pity"><i style="width:${Math.min(100, ms.n / d.pity * 100)}%"></i><span>Bảo hiểm ${ms.n}/${d.pity} – quay đủ ${d.pity} lần chưa trúng thì lần thứ ${d.pity} chắc chắn ra ${cur === 'ringr' ? 'Nhẫn Hoàn Mỹ' : 'Thần Khí'}</span></div>
      <div class="hv-stat">💎 Nguyên Bảo: <b>${fmt(d.knb)}</b> · 💠 ${esc(GI.name)} Tinh Phách: <b>${fmt(d.frags)}</b>/${d.fragEx} ${(d.noEx || []).includes(cur) ? '<small class="muted">(máy này không đổi bằng Tinh Phách)</small>' : `<button class="btn small" data-hvex="${cur}" ${d.frags >= d.fragEx ? '' : 'disabled'}>Đổi món này (${d.fragEx} 💠)</button>`}</div>
      <div class="hv-btns"><button class="btn primary" data-hvspin="1" ${busy ? 'disabled' : ''}>Quay x1 · ${cost[1]} 💎</button><button class="btn primary" data-hvspin="10" ${busy ? 'disabled' : ''}>Quay x10 · ${cost[10]} 💎</button></div>
      <div class="hv-res" id="hv-res"></div>
      ${cur === 'ringr' ? '<div class="hv-stat" style="color:#e8dcff">🌈 Nhẫn Phải phẩm <b class="r-perfect-t">Hoàn Mỹ</b>: cấp 1 đã đeo được, Sinh lực và Phòng thủ mạnh hơn mọi món Thần Khí. Chỉ đeo ở ô Nhẫn phải, không tính vào kích ẩn bộ Huyền Vũ.</div>' : ''}
      ${H ? `<div class="hv-tiers"><b>Kích ẩn khi đeo đủ 3 món</b> (vũ khí + dây chuyền + nhẫn trái cùng bộ ${esc(GI.name)}), theo mốc cường hoá thấp nhất:${H.tiers.map((t, i) => `<div class="${hs.lv > i ? 'on' : ''}">${hs.lv > i ? '✔' : '🔒'} ${esc(t.d)}</div>`).join('')}${H.full ? `<div class="${d.s5 >= 5 ? 'on' : ''}">${d.s5 >= 5 ? '✔' : '🔒'} ${esc(H.full.d)} <small>(đang mặc ${d.s5 || 0}/5)</small></div>` : ''}</div>` : ''}
      <div class="small muted">Mỗi lượt kèm ${d.fragPer} ${esc(GI.name)} Tinh Phách. Quà khác: ngân lượng, Huyền Tinh Thạch, Linh Thú Đan, Tinh Phách, Rương Bí Ẩn; hiếm: Thiên Tinh Thạch, Đá May Mắn, Bảo Hiểm Phù, Rương Thủ Lĩnh. Mỗi máy đếm bảo hiểm riêng. Mọi phần thưởng là đồ khoá.</div>`;
    b.querySelectorAll('[data-hvspin]').forEach(x => x.onclick = () => {
      const n = +x.dataset.hvspin;
      if ((d.knb | 0) < cost[n]) return UI.toast(`Cần ${cost[n]} Nguyên Bảo`, 'error');
      if (n === 10) return ask(`Quay <b>10 lượt</b> máy <b>${esc(MC[cur].name)}</b> với <b>${cost[10]} 💎</b>?`, () => go(n));
      go(n);
    });
    function go(n) {
      busy = true; render();
      anim = { t0: performance.now(), k: cur, phase: 'spin', res: null, big: false };
      setTimeout(() => emit('gacha', { op: 'spin', n, k: cur }), 700);
      setTimeout(() => { if (busy) { busy = false; render(); } }, 6000);
    }
    body().querySelectorAll('[data-hvex]').forEach(x => x.onclick = () => ask(`Đổi <b>${d.fragEx} Tinh Phách</b> lấy <b>${esc(items[p.id].name)}</b>?`, () => emit('gacha', { op: 'ex', k: cur })));
  }
  // hộp hỏi trong game (không dùng hộp thoại của trình duyệt – trên điện thoại làm màn hình nhảy)
  function ask(html, ok) {
    const b = $('hv-box'); if (!b) return;
    const o = document.createElement('div'); o.className = 'hv-ask';
    o.innerHTML = `<div class="hv-ask-c"><div>${html}</div><div class="hv-ask-b"><button class="btn" data-a="0">Huỷ</button><button class="btn primary" data-a="1">Đồng ý</button></div></div>`;
    o.onclick = e => { const a = e.target.dataset && e.target.dataset.a; if (e.target === o || a === '0') o.remove(); else if (a === '1') { o.remove(); ok(); } };
    b.appendChild(o);
  }
  const body = () => $('hv-box').querySelector('.hv-body');
  function showRes(res) {
    const el = $('hv-res'); if (!el) return;
    const items = G.data.items;
    el.innerHTML = res.map((r, i) => r.gold ? `<div class="hv-r" style="animation-delay:${i * 90}ms"><span style="font-size:26px">💰</span><small>${fmt(r.gold)}</small></div>`
      : `<div class="hv-r ${r.big ? 'big' : ''}" style="animation-delay:${i * 90}ms">${icon(r.id)}<small>${r.q > 1 ? 'x' + r.q : esc((items[r.id] || {}).name || '').replace('Thần Khí · ', '')}</small></div>`).join('');
  }
  // vòng vẽ sân khấu: máy to + hiệu ứng
  function loop() {
    const cv = $('hv-cv'); if (!cv) return;
    const g = cv.getContext('2d'), now = performance.now(), W = cv.width, H = cv.height;
    g.clearRect(0, 0, W, H);
    const gr = g.createRadialGradient(W / 2, H * 0.55, 10, W / 2, H * 0.55, W * 0.6); gr.addColorStop(0, `rgba(${GINFO[GRP(cur)].glow},.18)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const k = (anim && anim.k) || cur;
    const st = anim ? { t0: anim.t0, big: anim.big && anim.phase !== 'spin' } : null;
    if (anim && anim.big && anim.phase === 'reveal') bigFx(g, W, H, now - anim.t1);
    paint(g, k, W / 2, H - 22, 2.6, now, anim && anim.phase === 'spin' ? { t0: anim.t0, big: false } : st);
    if (anim && anim.phase === 'reveal' && !anim.big && now - anim.t1 < 900) {   // trúng nhỏ: viên nang bật mở
      const t = (now - anim.t1) / 900;
      g.save(); g.translate(W / 2 + 26, H - 50 - t * 40); g.globalAlpha = 1 - t;
      g.fillStyle = MC[k].a; g.beginPath(); g.arc(-t * 22, -t * 10, 10, Math.PI, 0); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(t * 22, t * 6, 10, 0, Math.PI); g.fill();
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = i % 2 ? '#fff' : MC[k].c; g.fillRect(Math.cos(a) * t * 60, Math.sin(a) * t * 60, 3, 3); }
      g.restore();
    }
    requestAnimationFrame(loop);
  }
  // trúng lớn: tia sáng xoay + mưa kim tuyến + chữ lớn
  const conf = [];
  function bigFx(g, W, H, age) {
    if (age > 4200) return;
    const cx = W / 2, cy = H * 0.42;
    g.save(); g.translate(cx, cy); g.rotate(age / 900);
    for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.fillStyle = i % 2 ? 'rgba(255,215,90,.22)' : 'rgba(255,70,40,.18)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-18, -260); g.lineTo(18, -260); g.closePath(); g.fill(); }
    g.restore();
    if (age < 120) { g.fillStyle = `rgba(255,255,230,${1 - age / 120})`; g.fillRect(0, 0, W, H); }
    if (conf.length < 70 && age < 2500) for (let i = 0; i < 3; i++) conf.push({ x: Math.random() * W, y: -10, vy: 1.5 + Math.random() * 2.5, vx: (Math.random() - 0.5) * 1.5, c: ['#ffd040', '#ff4a3a', '#fff', '#3ad0a8'][i % 4], r: Math.random() * 6 });
    for (let i = conf.length - 1; i >= 0; i--) { const p = conf[i]; p.x += p.vx; p.y += p.vy; p.r += 0.2; g.fillStyle = p.c; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillRect(-3, -1.5, 6, 3); g.restore(); if (p.y > H + 10) conf.splice(i, 1); }
  }
  function bigBanner(res) {   // thẻ lớn giữa màn hình
    const it = res.find(r => r.big), items = G.data.items; if (!it) return;
    const o = document.createElement('div'); o.id = 'hv-win';
    o.innerHTML = `<div class="hv-win-card"><div class="hv-win-t">${items[it.id].rarity === 'perfect' ? '🌈 HOÀN MỸ · NHẪN PHẢI 🌈' : `✨ THẦN KHÍ ${GINFO[GRP(cur)].label} ✨`}</div><img src="${UI.iconUrl(it.id)}" width="96" height="96"><div class="hv-win-n r-${items[it.id].rarity}-t">${esc(items[it.id].name)}</div>${it.at ? `<div class="small" style="color:#ffd76a">Trúng ở lần quay thứ ${it.at} của máy này</div>` : ''}<div class="small">Chạm để tiếp tục</div></div>`;
    document.body.appendChild(o); o.onclick = () => o.remove(); setTimeout(() => o.isConnected && o.remove(), 6000);
  }
  function onData(x) {
    d = x;
    if (anim && x.res) {   // kết quả về: chờ máy quay xong rồi mở
      const wait = Math.max(0, 1100 - (performance.now() - anim.t0));
      setTimeout(() => {
        anim.phase = 'reveal'; anim.t1 = performance.now(); anim.big = !!x.big; anim.res = x.res;
        busy = false; render(); showRes(x.res);
        if (window.GameAudio) try { GameAudio.sfx(x.big ? 'levelup' : 'enhOk'); } catch (e) { }
        if (x.big) bigBanner(x.res);
      }, wait);
    } else { busy = false; render(); if (x.res) showRes(x.res); }
  }
  function onFx(x) { if (MC[x.k]) fx[x.k] = { t0: performance.now(), big: !!x.big, name: x.name, n: x.n | 0 }; }
  const bind = () => { if (window.G && G.socket && !G.socket._hvBound) { G.socket._hvBound = 1; G.socket.on('gacha', onData); G.socket.on('gachaFx', onFx); } };
  setInterval(bind, 1000);
  window.Gacha = { open, drawMachine };
})();
