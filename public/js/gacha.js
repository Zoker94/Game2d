// 🐢 Huyền Vũ Bảo Hạp (server/game/gacha.js): quay bằng Nguyên Bảo săn bộ Thần Khí Huyền Vũ (vũ khí + dây chuyền + nhẫn).
// Mở từ Kỳ Trân Các (tab Nguyên Bảo → nút 🐢 Huyền Vũ Bảo Hạp).
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => UI.esc(String(s == null ? '' : s));
  const fmt = n => (n || 0).toLocaleString('vi-VN');
  let d = null, busy = false;
  const emit = (e, x) => G.socket.emit(e, x);
  function open() {
    if ($('hv-box')) return;
    const b = document.createElement('div'); b.id = 'hv-box';
    b.innerHTML = '<div class="hv-card"><div class="hv-head"><b>🐢 HUYỀN VŨ BẢO HẠP</b><button class="hv-x">✕</button></div><div class="hv-body"><p class="muted">Đang tải…</p></div></div>';
    (document.getElementById('screen-game') || document.body).appendChild(b);
    b.querySelector('.hv-x').onclick = () => b.remove();
    b.onclick = e => { if (e.target === b) b.remove(); };
    emit('gacha', { op: 'view' });
  }
  const icon = id => `<img src="${UI.iconUrl(id)}" width="40" height="40" alt="">`;
  function render(res) {
    const b = $('hv-box'); if (!b || !d) return;
    const H = G.data.hvSet, hs = (G.me && G.me.stats && G.me.stats.hvSet) || { lv: 0 };
    const items = G.data.items;
    const body = b.querySelector('.hv-body');
    body.innerHTML = `
      <div class="hv-intro">Bộ <b style="color:#3ad0a8">Thần Khí Huyền Vũ</b> – chủ về <b>Sinh lực & Phòng thủ</b>. Đeo đủ 3 món mở <b>KÍCH ẨN</b> theo mốc cường hoá thấp nhất của 3 món:</div>
      <div class="hv-tiers">${H.tiers.map((t, i) => `<div class="${hs.lv > i ? 'on' : ''}">${hs.lv > i ? '✔' : '🔒'} ${esc(t.d)}</div>`).join('')}</div>
      <div class="hv-pieces">${d.pieces.map(x => `<div class="hv-piece ${x.has ? 'has' : ''}">${icon(x.id)}<div><b class="r-divine-t">${esc(items[x.id] ? items[x.id].name.replace('Thần Khí · ', '') : x.id)}</b><div class="small">${x.has ? '✅ Đã có' : 'Chưa có'}</div>
        <button class="btn small" data-hvex="${x.k}" ${d.frags >= d.fragEx ? '' : 'disabled'} title="Đổi bằng ${d.fragEx} Tinh Phách">Đổi ${d.fragEx} 💠</button></div></div>`).join('')}</div>
      <div class="hv-stat">💎 Nguyên Bảo: <b>${fmt(d.knb)}</b> · 💠 Tinh Phách: <b>${fmt(d.frags)}</b>/${d.fragEx} · Tỉ lệ ra Thần Khí mỗi lượt: <b>${d.rate}%</b> · Bảo hiểm: còn <b style="color:#ffd76a">${d.left}</b> lượt chắc chắn ra Thần Khí</div>
      <div class="hv-btns"><button class="btn primary" data-hvspin="1" ${busy ? 'disabled' : ''}>Quay x1 · ${d.cost[1]} 💎</button><button class="btn primary" data-hvspin="10" ${busy ? 'disabled' : ''}>Quay x10 · ${d.cost[10]} 💎</button></div>
      ${res && res.length ? `<div class="hv-res">${res.map(r => r.gold ? `<div class="hv-r"><span style="font-size:26px">💰</span><small>${fmt(r.gold)}</small></div>` : `<div class="hv-r ${r.big ? 'big' : ''}">${icon(r.id)}<small>${r.q > 1 ? 'x' + r.q : esc((items[r.id] || {}).name || '').replace('Thần Khí · ', '')}</small></div>`).join('')}</div>` : ''}
      <div class="small muted">Mỗi lượt kèm ${d.fragPer} Huyền Vũ Tinh Phách. Phần thưởng khác: Rương Thủ Lĩnh, Đá May Mắn, Thiên Tinh Thạch, Bảo Hiểm Phù, Huyền Tinh Thạch, Rương Bí Ẩn, Linh Thú Đan, ngân lượng. Mọi phần thưởng là đồ khoá. Vũ khí Huyền Vũ theo phái của bạn (đổi phái thì đổi theo).</div>`;
    body.querySelectorAll('[data-hvspin]').forEach(x => x.onclick = () => {
      const n = +x.dataset.hvspin;
      if (n === 10 && !confirm(`Quay 10 lượt Huyền Vũ Bảo Hạp với ${d.cost[10]} Nguyên Bảo?`)) return;
      busy = true; render(); b.querySelector('.hv-card').classList.add('spin');
      setTimeout(() => emit('gacha', { op: 'spin', n }), 450);
      setTimeout(() => { busy = false; }, 1500);
    });
    body.querySelectorAll('[data-hvex]').forEach(x => x.onclick = () => { const p = d.pieces.find(y => y.k === x.dataset.hvex); if (confirm(`Đổi ${d.fragEx} Tinh Phách lấy ${items[p.id].name}?`)) emit('gacha', { op: 'ex', k: p.k }); });
  }
  function onData(x) {
    d = x; busy = false;
    const b = $('hv-box'); if (b) b.querySelector('.hv-card').classList.remove('spin');
    if (x.res && x.res.some(r => r.big) && window.GameAudio) try { GameAudio.sfx('enhOk'); } catch (e) { }
    render(x.res);
  }
  const bind = () => { if (window.G && G.socket && !G.socket._hvBound) { G.socket._hvBound = 1; G.socket.on('gacha', onData); } };
  setInterval(bind, 1000);
  window.Gacha = { open };
})();
