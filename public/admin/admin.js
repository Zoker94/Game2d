// Trang quản trị Võ Lâm 2D
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => (n || 0).toLocaleString('vi-VN');
  const dt = t => t ? new Date(t).toLocaleString('vi-VN') : '-';
  // phiên mở từ trong game (lệnh /admin) truyền qua #t=...
  const hashT = (location.hash.match(/[#&]t=([a-f0-9]+)/) || location.search.match(/[?&]t=([a-f0-9]+)/) || [])[1];
  if (hashT) { sessionStorage.setItem('vl_admin', hashT); sessionStorage.removeItem('vl_admin_user'); history.replaceState(null, '', location.pathname); }
  let token = sessionStorage.getItem('vl_admin');
  if (window.REALM) { $('realm-tag').textContent = '🏯 Server ' + REALM.name; document.title = 'Quản Trị · ' + REALM.name; }
  let WHO = { name: '', owner: false, storage: 'file' };
  let view = 'dashboard';
  let itemsCache = null, mapsCache = null;

  async function api(path, body, method) {
    const res = await fetch('/api/admin' + path, {
      method: method || (body ? 'POST' : 'GET'),
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: body ? JSON.stringify(body) : undefined
    });
    const j = await res.json().catch(() => ({}));
    if (res.status === 401) { logoutLocal(); throw new Error(j.error || 'Hết phiên đăng nhập'); }
    if (!res.ok || j.error) throw new Error(j.error || 'Lỗi');
    return j;
  }
  function toast(msg, err) { const d = document.createElement('div'); d.textContent = msg; if (err) d.className = 'e'; $('toast').appendChild(d); setTimeout(() => d.remove(), 3500); }
  async function run(fn, okMsg) { try { const r = await fn(); if (okMsg) toast(okMsg); return r; } catch (e) { toast(e.message, true); } }

  // ---------- Đăng nhập ----------
  $('login-form').onsubmit = async e => {
    e.preventDefault();
    $('l-err').textContent = '';
    try {
      const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: $('l-user').value.trim(), password: $('l-pass').value }) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error);
      token = j.token; sessionStorage.setItem('vl_admin', token); sessionStorage.setItem('vl_admin_user', j.username);
      start();
    } catch (err) { $('l-err').textContent = err.message; }
  };
  function logoutLocal() { token = null; sessionStorage.removeItem('vl_admin'); $('app').classList.add('hidden'); $('login').classList.remove('hidden'); }
  $('logout').onclick = async () => { await run(() => api('/logout', {})); logoutLocal(); };

  async function start() {
    try { WHO = await api('/whoami'); } catch (e) { return; }
    $('login').classList.add('hidden'); $('app').classList.remove('hidden');
    $('who').textContent = (WHO.owner ? '👑 ' : '👤 ') + WHO.name + (WHO.owner ? ' (chủ server)' : '');
    show(view);
  }
  document.querySelectorAll('nav a').forEach(a => a.onclick = () => { show(a.dataset.v); document.querySelector('aside').classList.remove('open'); });
  $('menu-toggle').onclick = () => document.querySelector('aside').classList.toggle('open');
  $('refresh').onclick = () => show(view);
  $('save-now').onclick = () => run(() => api('/save', {}), 'Đã lưu dữ liệu');
  $('m-close').onclick = closeModal;
  $('modal').onclick = e => { if (e.target.id === 'modal') closeModal(); };
  function openModal(title, html) { $('m-title').textContent = title; $('m-body').innerHTML = html; $('modal').classList.remove('hidden'); }
  function closeModal() { $('modal').classList.add('hidden'); }

  const TITLES = { dashboard: 'Tổng quan', users: 'Quản lý người chơi', events: 'Sự kiện & Boss', broadcast: 'Gửi thông báo', guilds: 'Bang hội', giftcodes: 'Gift code', topups: 'Nạp tiền (duyệt đơn)', topstats: 'Thống kê nạp', shops: 'Cửa hàng NPC', enhance: 'Tỉ lệ cường hoá', bosscfg: 'Boss & đồ rơi', config: 'Cấu hình server', chat: 'Nhật ký chat', comu: 'Cổ Mộ Bí Cảnh', logs: 'Nhật ký hệ thống', cleanup: 'Dọn dẹp dữ liệu', launch: 'Reset dữ liệu trước khi mở máy chủ', account: 'Tài khoản quản trị' };
  async function show(v) {
    view = v;
    document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.dataset.v === v));
    $('view-title').textContent = TITLES[v];
    $('view').innerHTML = '<p class="muted">Đang tải...</p>';
    try { await VIEWS[v]($('view')); } catch (e) { $('view').innerHTML = `<p class="err">${esc(e.message)}</p>`; }
  }

  const bars = obj => { const max = Math.max(1, ...Object.values(obj)); return '<div class="bars">' + Object.entries(obj).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div><span>${esc(k)}</span><i style="width:${v / max * 60}%"></i><b>${v}</b></div>`).join('') + '</div>'; };

  const VIEWS = {
    async dashboard(el) {
      const s = await api('/stats');
      const up = `${Math.floor(s.uptime / 3600)}g ${Math.floor(s.uptime % 3600 / 60)}p`;
      el.innerHTML = (s.storage !== 'postgres' ? `<div class="card" style="border-color:#ef4444;background:#3a1414"><h3 style="color:#ff8a8a">⚠ Dữ liệu đang lưu vào file tạm – SẼ MẤT khi cập nhật / khởi động lại trên Render</h3><div class="small">Vào Render → dịch vụ game → <b>Environment</b> → thêm biến <b>DATABASE_URL</b> = chuỗi kết nối Postgres (Neon, miễn phí) → Save. Sau đó dữ liệu sẽ được lưu vĩnh viễn.</div></div>` : '') + `<div class="grid">
        ${[['Đang online', s.online], ['Cao điểm online', s.peakOnline], ['Tổng tài khoản', s.users], ['Nhân vật', s.characters], ['Mới (24h)', s.newToday], ['Hoạt động (24h)', s.activeToday], ['Bang hội', s.guilds], ['Bị khóa', s.banned], ['Cấp trung bình', s.avgLevel], ['Tổng ngân lượng', fmt(s.totalGold)], ['Tổng nguyên bảo', fmt(s.totalKnb)], ['Thuế thu hôm nay', fmt(s.taxToday || 0)], ['Tổng thuế đã rút', fmt(s.taxTotal || 0)], ['RAM / Uptime', s.memory + 'MB · ' + up]].map(([l, v]) => `<div class="stat"><div class="v">${v}</div><div class="l">${l}</div></div>`).join('')}
      </div><br>
      ${s.perf ? `<div class="card"><h3>⚙️ Hiệu năng máy chủ (1 phút gần nhất)</h3><div class="small">Vòng xử lý: trung bình <b>${s.perf.tickAvg}ms</b>, lâu nhất <b style="color:${s.perf.tickMax > 50 ? '#ff8a8a' : 'inherit'}">${s.perf.tickMax}ms</b> (ổn: dưới 20ms) · Độ trễ máy chủ: p99 <b style="color:${s.perf.loopP99 > 100 ? '#ff8a8a' : 'inherit'}">${s.perf.loopP99}ms</b>, tệ nhất <b>${s.perf.loopMax}ms</b> (trên 100ms người chơi sẽ thấy giật) · RAM ${s.perf.heapMB}/${s.perf.rssMB} MB · ${s.perf.players} người online</div></div><br>` : ''}
      <div class="cols"><div class="card"><h3>Môn phái</h3>${bars(s.byClass)}</div><div class="card"><h3>Người chơi theo bản đồ</h3>${Object.keys(s.byMap).length ? bars(s.byMap) : '<p class="muted">Chưa có ai online</p>'}</div></div>
      <div class="card"><h3>Sự kiện đang diễn ra</h3>${s.events.list.filter(e => e.active).map(e => `<span class="tag on">${e.icon} ${esc(e.name)}</span> `).join('') || '<span class="muted">Không có</span>'}
      <h3 style="margin-top:12px">Boss</h3>${s.events.bosses.map(b => `<div>${b.alive ? '🔴' : '⚪'} ${esc(b.name)} (Lv${b.lv}) – ${esc(b.mapName)} – ${b.alive ? 'Đang xuất hiện' : 'sau ' + b.next + ' phút'}</div>`).join('')}</div>`;
    },

    async users(el) {
      el.innerHTML = `<div class="card"><div class="row"><label style="flex:1">Tìm kiếm (tài khoản, email, tên nhân vật, ID)<input id="u-q"></label>
        <label>Lọc<select id="u-f"><option value="">Tất cả</option><option value="online">Đang online</option><option value="banned">Bị khóa</option><option value="clone">🔗 Nghi clone (chung thiết bị)</option></select></label><button class="btn primary" id="u-go">Tìm</button></div></div>
        <div class="card" id="u-list"></div>`;
      const load = async () => {
        const r = await api(`/users?q=${encodeURIComponent($('u-q').value)}&filter=${$('u-f').value}`);
        $('u-list').innerHTML = `<p class="muted small">${r.total} kết quả${r.total > 200 ? ' (hiện 200)' : ''}</p><div style="overflow:auto"><table><tr><th>Nhân vật</th><th>Môn phái</th><th>Cấp</th><th>Ngân lượng</th><th>KNB</th><th>Tài khoản / Email</th><th>Đăng nhập cuối</th><th>Trạng thái</th><th></th></tr>
          ${r.users.map(u => `<tr><td><b>${esc(u.character ? u.character.name : '—')}</b></td><td>${esc(u.character ? u.character.clsName : '')}</td><td>${u.character ? u.character.level : ''}</td><td>${u.character ? fmt(u.character.gold) : ''}</td><td>${u.character ? fmt(u.character.knb) : ''}</td>
          <td class="small">${esc(u.email)}</td><td class="small">${dt(u.lastLogin)}</td>
          <td>${u.online ? '<span class="tag on">Online</span>' : '<span class="tag off">Offline</span>'} ${u.clones ? `<span class="tag ban" title="Số tài khoản khác dùng chung thiết bị / vân tay máy">🔗 ${u.clones}</span>` : ''} ${u.cloneWarn ? `<span class="tag mute" title="Lúc tạo, thiết bị đã có ${u.cloneWarn} tài khoản – chỉ cảnh báo, game không tự khoá">⚠ Nghi clone</span>` : ''} ${u.banned ? '<span class="tag ban">Khóa</span>' : ''} ${u.muted ? '<span class="tag mute">Cấm chat</span>' : ''} ${u.isGM ? '<span class="tag gm">GM</span>' : ''}${u.panel ? ' <span class="tag gm">🛡️ Quản trị trang</span>' : ''} ${u.tradeLock ? '<span class="tag ban">🔒 Khoá GD</span>' : ''} ${u.tester ? '<span class="tag tester">🧪 Tester</span>' : ''} ${u.streamer ? '<span class="tag tester" style="background:#5a1450;color:#ffb0f0">🎥 Streamer</span>' : ''}</td>
          <td><button class="btn small" data-u="${u.id}">Chi tiết</button></td></tr>`).join('')}</table></div>`;
        $('u-list').querySelectorAll('[data-u]').forEach(b => b.onclick = () => userDetail(b.dataset.u, load));
      };
      $('u-go').onclick = load;
      $('u-q').onkeydown = e => { if (e.key === 'Enter') load(); };
      $('u-f').onchange = load;
      await load();
    },

    async events(el) {
      const d = await api('/events');
      const RISKY = { daiHoi: 1, hoaSon: 1, tongKim: 1, congThanh: 1, thuHo: 1 }, live = d.list.filter(e => e.active && RISKY[e.key]);
      const warn = live.length ? `<div class="card" style="border-color:#e0a040"><b>⚠️ Đang diễn ra: ${live.map(e => e.icon + ' ' + esc(e.name)).join(', ')}</b><div class="small">Cập nhật / khởi động lại máy chủ lúc này sẽ làm mất trận đấu đang diễn ra. Boss, Nhân Đôi KN, Đua Top Săn Quái, Bảo Rương, Hoa Đăng thì được giữ nguyên khi cập nhật.</div></div>` : `<div class="card"><div class="small">✅ Cập nhật lúc này an toàn: boss đang sống (máu, bảng sát thương) và các sự kiện đang chạy được giữ nguyên sau khi khởi động lại.</div></div>`;
      const wf = d.weatherForce || '', wbtn = (k, t) => `<button class="btn small ${wf === k ? 'ok' : ''}" data-wx="${k}" ${wf === k ? 'disabled' : ''}>${t}</button>`;
      const wx = `<div class="card"><h3>❄️ Thời tiết toàn server</h3><p class="small muted">Bật tuyết cho mọi bản đồ (trừ hang động, phó bản). Tuyết rơi càng lâu mặt đất càng phủ trắng (khoảng 20 phút phủ kín, Bão tuyết nhanh gấp đôi); tắt thì tuyết tan dần trong ~10 phút và thời tiết trở lại tự nhiên.</p>
        <div class="row" style="gap:6px">${wbtn('', '☀️ Tự nhiên (tắt)')}${wbtn('snow', '🌨️ Tuyết rơi')}${wbtn('blizzard', '❄️ Bão tuyết')}</div></div>`;
      const nz = d.noel || {};
      const bc = await api('/bosschat').catch(() => null);
      const bcCard = bc && !bc.error ? `<div class="card"><h3>👹 Boss nói chuyện ở kênh Thế giới</h3>
        <p class="small muted">Khoảng 30 phút một boss lên kênh Thế giới nói một câu (sắp xuất hiện, đang ở đâu, thù người vừa hạ mình, trêu boss khác…). Người chơi gọi tên boss thì boss trả lời sau vài giây. Không bao giờ lặp lại câu đã nói (đã nói ${bc.used} câu). Lần nói tới sau khoảng ${bc.nextIn} phút.</p>
        <div class="row" style="gap:6px;flex-wrap:wrap">${bc.on ? '<span class="tag on">Đang bật</span> <button class="btn small danger" data-bc=\'{"on":0}\'>Tắt</button>' : '<span class="tag off">Tắt</span> <button class="btn small ok" data-bc=\'{"on":1}\'>Bật</button>'}
          <button class="btn small" data-bc='{"now":1}'>Cho 1 boss nói ngay</button></div>
        <h4 style="margin:10px 0 4px">🤖 Trả lời bằng AI (Claude) – tuỳ chọn</h4>
        <p class="small muted">Có khoá API của Anthropic thì boss trả lời tự nhiên như người thật, hiểu được người chơi nói gì (tốn phí API theo số tin). Không có khoá / AI lỗi thì boss dùng câu ghép sẵn.${bc.sdk ? '' : ' <b style="color:#e06050">Máy chủ chưa cài thư viện AI – cập nhật lại máy chủ.</b>'}</p>
        <div class="row" style="gap:6px;flex-wrap:wrap">${bc.ai ? '<span class="tag on">AI đang bật</span> <button class="btn small danger" data-bc=\'{"ai":0}\'>Tắt AI</button>' : '<span class="tag off">AI tắt</span> <button class="btn small ok" data-bc=\'{"ai":1}\'>Bật AI</button>'}
          <span class="small">${bc.hasKey ? '🔑 Đã có khoá' + (bc.envKey ? ' (biến môi trường)' : '') : '⚠️ Chưa có khoá'}</span>
          <input id="bc-key" type="password" placeholder="Dán khoá API (sk-ant-...)" style="min-width:220px"> <button class="btn small" id="bc-save">Lưu khoá</button></div></div>` : '';
      el.innerHTML = warn + wx + bcCard + `<div class="card"><h3>🎄 Lễ Hội Giáng Sinh</h3>
        <p class="small muted">Bật thì sự kiện chạy liên tục tới khi tắt (khởi động lại máy chủ vẫn giữ). Khi bật: quái rơi Kẹo Giáng Sinh, Hộp Quà xuất hiện mỗi 30 phút ở các bãi luyện, Quà Noel mỗi ngày, đổi quà (có ngoại trang Áo Giáng Sinh), tuyết rơi khắp bản đồ. Tắt thì ngừng rơi Kẹo, dọn Hộp Quà; Kẹo người chơi đang có vẫn giữ (bật lại mùa sau dùng tiếp). Mỗi lần bật lại, giới hạn đổi quà "cả sự kiện" được làm mới.</p>
        <div>${nz.on ? `<span class="tag on">Đang diễn ra</span> từ ${new Date(nz.at).toLocaleString('vi-VN')} <button class="btn small danger" id="noel-off">Tắt sự kiện</button>` : `<span class="tag off">Tắt</span> <button class="btn small ok" id="noel-on">🎄 Bật Lễ Hội Giáng Sinh</button>`}</div></div>
        <div class="card"><h3>Sự kiện</h3><table><tr><th>Sự kiện</th><th>Trạng thái</th><th>Thời lượng (phút)</th><th></th></tr>
        ${d.list.map(e => `<tr><td>${e.icon} <b>${esc(e.name)}</b><div class="small muted">${esc(e.desc)}</div></td><td>${e.active ? `<span class="tag on">Đang diễn ra</span><div class="small">đến ${new Date(e.until).toLocaleTimeString('vi-VN')}</div>` : '<span class="tag off">Tắt</span>'}</td>
        <td><input type="number" value="${e.key === 'quiz' ? 1 : 30}" min="1" style="width:80px" id="dur-${e.key}"></td>
        <td>${e.active ? `<button class="btn small danger" data-stop="${e.key}">Dừng</button>` : `<button class="btn small ok" data-start="${e.key}">Bắt đầu</button>`}</td></tr>`).join('')}</table></div>
        <div class="card"><h3>Boss thế giới</h3><table><tr><th>Boss</th><th>Cấp</th><th>Bản đồ</th><th>Lịch</th><th>Trạng thái</th><th></th></tr>
        ${d.bosses.map(b => { const info = d.bossList.find(x => x.id === b.id); return `<tr><td>👑 ${esc(b.name)}</td><td>${b.lv}</td><td>${esc(b.mapName)}</td><td class="small">Mỗi ${info.every} phút (lệch ${info.offset}p)</td>
        <td>${b.alive ? `<span class="tag ban">Đang xuất hiện ${Math.round(b.hp / b.maxHp * 100)}%</span>` : `<span class="tag off">Sau ${b.next} phút</span>`}</td>
        <td>${b.alive ? `<button class="btn small danger" data-bkill="${b.id}">Xóa</button>` : `<button class="btn small ok" data-bspawn="${b.id}">Triệu hồi ngay</button>`}</td></tr>`; }).join('')}</table></div>`;
      { const b = $('noel-on'); if (b) b.onclick = async () => { await run(() => api('/noel', { on: true }), 'Đã bật Lễ Hội Giáng Sinh'); show('events'); }; }
      { const b = $('noel-off'); if (b) b.onclick = async () => { if (!confirm('Tắt Lễ Hội Giáng Sinh?')) return; await run(() => api('/noel', { on: false }), 'Đã tắt Lễ Hội Giáng Sinh'); show('events'); }; }
      el.querySelectorAll('[data-bc]').forEach(b => b.onclick = async () => { await run(() => api('/bosschat', JSON.parse(b.dataset.bc)), 'Đã lưu'); show('events'); });
      { const s = el.querySelector('#bc-save'); if (s) s.onclick = async () => { const k = el.querySelector('#bc-key').value.trim(); if (!k && !confirm('Xoá khoá AI đã lưu?')) return; await run(() => api('/bosschat', { key: k }), k ? 'Đã lưu khoá' : 'Đã xoá khoá'); show('events'); }; }
      el.querySelectorAll('[data-wx]').forEach(b => b.onclick = async () => { await run(() => api('/weather', { k: b.dataset.wx }), 'Đã đổi thời tiết'); show('events'); });
      el.querySelectorAll('[data-start]').forEach(b => b.onclick = async () => { await run(() => api('/event/start', { key: b.dataset.start, minutes: +$('dur-' + b.dataset.start).value }), 'Đã bắt đầu sự kiện'); show('events'); });
      el.querySelectorAll('[data-stop]').forEach(b => b.onclick = async () => { await run(() => api('/event/stop', { key: b.dataset.stop }), 'Đã dừng sự kiện'); show('events'); });
      el.querySelectorAll('[data-bspawn]').forEach(b => b.onclick = async () => { await run(() => api('/boss/spawn', { id: b.dataset.bspawn }), 'Đã triệu hồi boss'); show('events'); });
      el.querySelectorAll('[data-bkill]').forEach(b => b.onclick = async () => { await run(() => api('/boss/kill', { id: b.dataset.bkill }), 'Đã xóa boss'); show('events'); });
    },

    async broadcast(el) {
      el.innerHTML = `<div class="card"><h3>Gửi thông báo toàn server</h3><label>Nội dung<textarea id="b-text" rows="3" maxlength="300"></textarea></label>
        <label style="flex-direction:row;align-items:center;gap:6px;margin:8px 0"><input type="checkbox" id="b-popup"> Hiện hộp thoại bật lên cho mọi người chơi</label>
        <button class="btn primary" id="b-send">📢 Gửi</button></div>`;
      $('b-send').onclick = () => run(() => api('/broadcast', { text: $('b-text').value, popup: $('b-popup').checked }), 'Đã gửi thông báo').then(r => { if (r) $('b-text').value = ''; });
    },

    async guilds(el) {
      const list = await api('/guilds');
      el.innerHTML = `<div class="card"><table><tr><th>Bang hội</th><th>Cấp</th><th>Bang chủ</th><th>Thành viên</th><th>Quỹ</th><th>Thành lập</th><th></th></tr>
        ${list.map(g => `<tr><td><b>${esc(g.name)}</b></td><td>${g.level}</td><td>${esc(g.leader)}</td><td>${g.count}/${g.max}</td><td>${fmt(g.fund)}</td><td class="small">${dt(g.created)}</td>
        <td><button class="btn small" data-g="${g.id}">Chi tiết</button> <button class="btn small danger" data-gd="${g.id}">Giải tán</button></td></tr>`).join('') || '<tr><td colspan="7" class="muted">Chưa có bang hội</td></tr>'}</table></div>`;
      el.querySelectorAll('[data-gd]').forEach(b => b.onclick = async () => { if (confirm('Giải tán bang hội này?')) { await run(() => api(`/guilds/${b.dataset.gd}/disband`, {}), 'Đã giải tán'); show('guilds'); } });
      el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
        const g = list.find(x => x.id === b.dataset.g);
        openModal('Bang ' + g.name, `<div class="row"><label>Tên<input id="g-name" value="${esc(g.name)}"></label><label>Cấp<input id="g-level" type="number" value="${g.level}" min="1" max="6"></label><label>Quỹ<input id="g-fund" type="number" value="${g.fund}"></label><label style="flex:1">Thông báo<input id="g-notice" value="${esc(g.notice)}"></label><button class="btn primary" id="g-save">Lưu</button></div>
          <h3>Thành viên</h3><table><tr><th>Tên</th><th>Cấp</th><th>Chức vụ</th><th>Cống hiến</th></tr>${g.members.map(m => `<tr><td>${m.online ? '🟢' : '⚫'} ${esc(m.name)}</td><td>${m.level}</td><td>${m.role}</td><td>${fmt(m.contrib)}</td></tr>`).join('')}</table>`);
        $('g-save').onclick = async () => { await run(() => api(`/guilds/${g.id}/update`, { name: $('g-name').value, level: +$('g-level').value, fund: +$('g-fund').value, notice: $('g-notice').value }), 'Đã lưu'); closeModal(); show('guilds'); };
      });
    },

    // ---- Cửa hàng NPC: sửa hàng bán và giá của từng NPC (server/game/shops.js) ----
    async shops(el) {
      const [list, items] = await Promise.all([api('/shops'), getItems(), loadIcons().catch(() => null)]);
      const byId = Object.fromEntries(items.map(i => [i.id, i]));
      let cur = list[0] && list[0].id, edit = null;
      const pick = id => { const n = list.find(x => x.id === id); cur = id; edit = { gold: n.gold.map(x => ({ ...x })), knb: n.knb.map(x => ({ ...x })) }; };
      pick(cur);
      const row = (x, k) => { const it = byId[x.id]; return `<tr data-k="${k}" data-id="${x.id}"><td>${iconImg(it)}</td><td><a href="#" data-info="${x.id}" style="color:${RCOL[it && it.rarity] || '#fff'}">${esc(it ? it.name : x.id)}</a><div class="small muted">${esc(x.id)}</div></td>
        <td><input type="number" min="1" value="${k === 'gold' ? x.price : x.knb}" data-pr style="width:110px"> ${k === 'gold' ? '💰' : '💎'}${k === 'gold' && it && x.price !== it.price ? `<div class="small muted">gốc ${fmt(it.price)}</div>` : ''}</td>
        <td><button class="btn small" data-up>▲</button><button class="btn small" data-down>▼</button><button class="btn small danger" data-del>✕</button></td></tr>`; };
      function render() {
        const n = list.find(x => x.id === cur);
        el.innerHTML = (/^\/s\/[a-z]+\//.test(location.pathname) && window.REALM ? `<div class="card" style="border-color:#d4a017"><b>🔗 Cửa hàng NPC của server ${esc(REALM.name)} luôn giống hệt server chính (Tương Dương).</b><div class="small muted">Muốn đổi hàng / giá: sửa ở trang quản trị server chính, ở đây tự cập nhật theo.</div></div>` : '') + `<div class="card"><div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><b>NPC:</b><select id="sh-npc">${list.map(x => `<option value="${x.id}" ${x.id === cur ? 'selected' : ''}>${esc(x.name)}${x.custom ? ' ✏️' : ''}</option>`).join('')}</select>
          <span class="small muted">${n.custom ? '✏️ Đang dùng hàng do quản trị viên sửa' : 'Đang dùng hàng mặc định'}</span><span class="spacer"></span>
          <button class="btn primary" id="sh-save">💾 Lưu cửa hàng</button><button class="btn" id="sh-reset">↺ Khôi phục mặc định</button></div>
          <p class="small muted">Sửa giá ngay trong ô, ▲▼ đổi thứ tự hiện trong cửa hàng, ✕ bỏ khỏi cửa hàng. Bấm tên đồ để xem chi tiết. Nhớ bấm Lưu – người chơi mở lại NPC là thấy hàng mới.</p></div>
          <div class="cols"><div class="card"><h3>💰 Bán bằng ngân lượng (${edit.gold.length})</h3><table><tbody>${edit.gold.map(x => row(x, 'gold')).join('') || '<tr><td class="muted">Trống</td></tr>'}</tbody></table></div>
          <div class="card"><h3>💎 Bán bằng Nguyên Bảo (${edit.knb.length})</h3><table><tbody>${edit.knb.map(x => row(x, 'knb')).join('') || '<tr><td class="muted">Trống</td></tr>'}</tbody></table></div></div>
          <div class="card"><h3>➕ Thêm vật phẩm vào cửa hàng</h3>
            <input id="sh-q" type="search" style="width:100%;max-width:520px" placeholder="🔍 Tìm vật phẩm (VD: kiem than, ruong, ngoc, lv60, than binh)…" autocomplete="off">
            <div id="sh-res" class="shres"></div><div id="sh-pick"></div></div>`;
        $('sh-npc').onchange = e => { pick(e.target.value); render(); };
        $('sh-save').onclick = () => run(async () => { const r = await api('/shops/' + cur, { gold: edit.gold, knb: edit.knb }); list.splice(0, list.length, ...r.list); pick(cur); render(); }, 'Đã lưu cửa hàng');
        $('sh-reset').onclick = () => { if (confirm('Khôi phục hàng mặc định của NPC này?')) run(async () => { const r = await api('/shops/' + cur, { reset: 1 }); list.splice(0, list.length, ...r.list); pick(cur); render(); }, 'Đã khôi phục'); };
        el.querySelectorAll('tr[data-id]').forEach(tr => {
          const k = tr.dataset.k, arr = edit[k], idx = () => arr.findIndex(x => x.id === tr.dataset.id);
          tr.querySelector('[data-pr]').onchange = e => { const v = Math.max(1, Math.round(+e.target.value || 1)); arr[idx()][k === 'gold' ? 'price' : 'knb'] = v; };
          tr.querySelector('[data-del]').onclick = () => { arr.splice(idx(), 1); render(); };
          tr.querySelector('[data-up]').onclick = () => { const i = idx(); if (i > 0) { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; render(); } };
          tr.querySelector('[data-down]').onclick = () => { const i = idx(); if (i < arr.length - 1) { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; render(); } };
        });
        el.querySelectorAll('[data-info]').forEach(a => a.onclick = e => { e.preventDefault(); openModal('Chi tiết vật phẩm', itemCard(byId[a.dataset.info])); });
        // tìm đồ: hiện icon + tên, bấm vào xem chi tiết rồi nhập giá để thêm
        const q = $('sh-q'), res = $('sh-res');
        const keys = items.map(i => [i, fold(`${i.name} ${i.id.replace(/_/g, ' ')} ${RN[i.rarity] || ''} lv${i.lv || ''}`)]);
        q.oninput = () => {
          const words = fold(q.value).split(/\s+/).filter(Boolean);
          if (!words.length) { res.innerHTML = ''; return; }
          const found = keys.filter(([, t]) => words.every(w => t.includes(w))).slice(0, 40).map(([i]) => i);
          res.innerHTML = found.map(i => `<button class="shitem" data-add="${i.id}" title="${esc(i.name)}">${iconImg(i, 40)}<span style="color:${RCOL[i.rarity] || '#fff'}">${esc(i.name)}</span><small>${RN[i.rarity] || ''}${i.lv ? ' · Lv' + i.lv : ''}</small></button>`).join('') || '<p class="muted">Không tìm thấy</p>';
          res.querySelectorAll('[data-add]').forEach(b => b.onclick = () => {
            const it = byId[b.dataset.add];
            $('sh-pick').innerHTML = itemCard(it) + `<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><label>Giá ngân lượng <input type="number" id="sh-pg" min="1" value="${it.price || 1000}" style="width:120px"></label><button class="btn primary" id="sh-addg">➕ Bán bằng ngân lượng</button>
              <label>Giá Nguyên Bảo <input type="number" id="sh-pk" min="1" value="10" style="width:90px"></label><button class="btn primary" id="sh-addk">➕ Bán bằng Nguyên Bảo</button></div>`;
            $('sh-addg').onclick = () => { if (edit.gold.some(x => x.id === it.id)) return toast('Đã có trong danh sách ngân lượng', true); edit.gold.push({ id: it.id, price: Math.max(1, Math.round(+$('sh-pg').value || it.price)) }); render(); toast('Đã thêm – nhớ bấm Lưu'); };
            $('sh-addk').onclick = () => { if (edit.knb.some(x => x.id === it.id)) return toast('Đã có trong danh sách Nguyên Bảo', true); edit.knb.push({ id: it.id, knb: Math.max(1, Math.round(+$('sh-pk').value || 1)) }); render(); toast('Đã thêm – nhớ bấm Lưu'); };
          });
        };
      }
      render();
    },
    // tự động duyệt: webhook SePay / Casso báo tiền về -> khớp mã đơn trong nội dung -> cộng Nguyên Bảo
    async topupHook(card, el) {
      if (!card) return;
      const h = await api('/topuphook'), base = location.origin;
      card.innerHTML = `<h3>⚡ Tự động duyệt <span style="color:${h.on ? '#4ade80' : '#ff9a7a'}">${h.on ? '● ĐANG BẬT' : '○ ĐANG TẮT'}</span></h3>
        <p class="muted small">Dịch vụ SePay (sepay.vn) hoặc Casso (casso.vn) đọc giao dịch tài khoản ngân hàng, tiền về là gọi sang máy chủ game. Nội dung có mã đơn (VLxxxxxx) và đủ tiền thì Nguyên Bảo được cộng ngay, không cần bấm Duyệt. Chuyển thiếu / sai nội dung thì vẫn chờ bạn duyệt tay.</p>
        ${h.owner ? `<div class="row"><button class="btn ${h.on ? '' : 'primary'}" id="hk-on">${h.on ? 'Tắt tự động duyệt' : 'Bật tự động duyệt'}</button><button class="btn" id="hk-key">Tạo khoá mới</button></div>` : ''}
        ${h.key ? `<table>
          <tr><td>Khoá bí mật</td><td><code>${esc(h.key)}</code> <button class="btn" data-cp="${esc(h.key)}">Chép</button></td></tr>
          <tr><td>SePay – URL webhook</td><td><code>${esc(base)}/api/topup/sepay</code> <button class="btn" data-cp="${esc(base)}/api/topup/sepay">Chép</button><div class="muted small">Kiểu chứng thực: <b>API Key</b> – dán khoá bí mật ở trên. Sự kiện: <b>Có tiền vào</b>.</div></td></tr>
          <tr><td>Casso – URL webhook</td><td><code>${esc(base)}/api/topup/casso</code> <button class="btn" data-cp="${esc(base)}/api/topup/casso">Chép</button><div class="muted small">Ô <b>Secure Token</b>: dán khoá bí mật ở trên.</div></td></tr></table>` : ''}
        <h4>💸 Tiền về nhưng không tự duyệt được (${h.miss.filter(m => !m.done).length} chưa xử lý)</h4>
        <p class="muted small">Người chơi chuyển khoản <b>không có mã đơn</b> (không tạo đơn trong game / ghi sai nội dung) thì không có đơn nào để duyệt – tiền chỉ hiện ở đây. Hỏi người chơi tên nhân vật rồi bấm <b>Cộng cho nhân vật</b>${h.owner ? '' : ' (chỉ chủ server)'}.</p>
        <table class="tp-orders"><tr><th>Lúc</th><th>Số tiền</th><th>Nội dung chuyển khoản</th><th>Lý do</th><th></th></tr>${h.miss.map(m => `<tr><td data-l="Lúc">${dt(m.at)}</td><td data-l="Số tiền"><b>${fmt(m.amount)}đ</b></td><td data-l="Nội dung CK">${esc(m.content)}<div class="muted small">${esc(m.src)}</div></td><td data-l="Lý do">${esc(m.why)}</td><td class="tp-act">${m.done ? `<span style="color:#4ade80">✅ Đã cộng cho ${esc(m.done.name)}</span>` : h.owner ? `<button class="btn primary" data-credit="${m.i}">Cộng cho nhân vật…</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">Không có</td></tr>'}</table>`;
      card.querySelectorAll('[data-credit]').forEach(b => b.onclick = async () => { const m = h.miss.find(x => x.i === +b.dataset.credit); const name = prompt(`Cộng ${fmt(m.amount)}đ (nội dung: "${m.content}") cho nhân vật tên:`); if (!name) return; if (!confirm(`Cộng ${fmt(m.amount)}đ cho ${name}? Chỉ làm khi chắc chắn đây là tiền của người này.`)) return; await run(() => api('/topupmiss/' + m.i + '/credit', { name }), 'Đã cộng Nguyên Bảo'); VIEWS.topups(el); });
      if (h.owner) card.querySelector('#hk-on').onclick = async () => { await run(() => api('/topuphook', { on: !h.on }), h.on ? 'Đã tắt' : 'Đã bật'); VIEWS.topupHook(card, el); };
      if (h.owner) card.querySelector('#hk-key').onclick = async () => { if (h.key && !confirm('Tạo khoá mới? Khoá cũ hết hiệu lực – phải dán khoá mới vào SePay / Casso.')) return; await run(() => api('/topuphook', { newKey: 1 }), 'Đã tạo khoá mới'); VIEWS.topupHook(card, el); };
      card.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => { try { navigator.clipboard.writeText(b.dataset.cp); b.textContent = 'Đã chép'; } catch (e) { prompt('Chép:', b.dataset.cp); } });
    },
    async topups(el, st) {
      st = st || el._st || 'pending'; el._st = st;
      const d = await api('/topups?status=' + st), b = d.bank;
      const S = { pending: ['⏳ Chờ duyệt', '#ffd76a'], done: ['✅ Đã cộng', '#4ade80'], rejected: ['❌ Từ chối', '#ff7a7a'], cancelled: ['Huỷ', '#999'], expired: ['⌛ Quá hạn', '#c8a060'] };
      const total = d.list.filter(o => o.status === 'done').reduce((a, o) => a + o.amount, 0);
      const xe = await api('/x2ev').catch(() => null);
      const x2Card = xe ? `<div class="card" style="border-color:${xe.on ? '#ff6a3a' : '#555'};${xe.on ? 'background:#2a1208' : ''}"><h3>🔥 Sự kiện nạp x2 <span class="small muted">(chỉ tài khoản đã từng nạp · lần nạp đầu vẫn dùng x2 nạp đầu riêng)</span></h3>
          <p>Trạng thái: ${xe.on ? `<b style="color:#4ade80">ĐANG BẬT</b> – kết thúc <b>${esc(xe.label)}</b>${xe.by ? ` · bật bởi ${esc(xe.by)}` : ''}` : '<b style="color:#aaa">Đang tắt</b>'}</p>
          ${xe.main ? `<div class="row" style="gap:6px;flex-wrap:wrap;align-items:end">
            <button class="btn ${xe.on ? '' : 'primary'}" data-x2on="0">${xe.on ? 'Đổi giờ kết thúc:' : 'BẬT'} tới 23:59 hôm nay</button>
            <label>hoặc trong<input id="x2-h" type="number" min="1" max="72" value="6" style="width:60px"> giờ</label><button class="btn" data-x2on="h">${xe.on ? 'Đổi' : 'BẬT'}</button>
            ${xe.on ? '<button class="btn red" id="x2-off">TẮT ngay</button>' : ''}</div>
            <p class="small muted">Bật là thông báo ngay cho cả server, ghim chạy chữ + nhắc mỗi 15 phút tới khi hết giờ; áp cho mọi server (Tương Dương, Tô Châu). Đơn tạo trong giờ sự kiện, tiền về trễ ≤ 30 phút vẫn được x2.</p>`
          : '<p class="small muted">Bật / tắt ở trang quản trị server chính (áp cho mọi server).</p>'}</div>` : '';
      el.innerHTML = x2Card + `<div class="card"><h3>Tài khoản nhận tiền</h3>${d.owner ? `<div class="row">
          <label>Mã BIN ngân hàng<input id="bk-bin" value="${esc(b.bin)}" style="width:90px"></label><label>Tên ngân hàng<input id="bk-name" value="${esc(b.bankName)}" style="width:120px"></label>
          <label>Số tài khoản<input id="bk-acc" value="${esc(b.acc)}" style="width:160px"></label><label>Chủ tài khoản<input id="bk-holder" value="${esc(b.holder)}" style="width:180px"></label>
          <label>NB / 1.000đ<input id="bk-rate" type="number" step="0.1" value="${b.rate}" style="width:70px"></label><label>Tối thiểu<input id="bk-min" type="number" value="${b.min}" style="width:100px"></label><label>Tối đa<input id="bk-max" type="number" value="${b.max}" style="width:110px"></label>
          <button class="btn" id="bk-save">Lưu</button></div><p class="muted small">MB Bank BIN 970422 · Vietcombank 970436 · Techcombank 970407 · BIDV 970418 · VietinBank 970415 · ACB 970416</p>`
        : `<p>${esc(b.bankName)} · ${esc(b.acc)} · ${esc(b.holder)} · 1.000đ = ${b.rate} NB</p><div class="card" style="border-color:#e8b860;background:#2a2110;margin:8px 0 0"><b style="color:#ffd76a">🔒 Bạn đang đăng nhập bằng tài khoản quản trị (mật khẩu) nên chỉ xem được, không có nút Duyệt.</b><div class="small" style="margin-top:4px">Để duyệt đơn: vào game bằng <b>tài khoản Google chủ server</b> → bấm nút <b>🛡️ Quản trị</b> (góc phải màn hình game) hoặc gõ <b>/admin</b> ở khung chat. Trang quản trị mở ra từ đó sẽ có nút <b>Duyệt / Từ chối</b>.</div></div>`}</div>
        <div class="card" id="hook-card"><h3>⚡ Tự động duyệt</h3><p class="muted">Đang tải…</p></div>
        <div class="card" id="fg-card"><h3>🔍 Kiểm tra đồ nạp đầu</h3><p class="muted small">Xem ai đã nhận quà nạp đầu, còn giữ bao nhiêu (đồ khoá / không khoá) và có giao dịch, bán chợ nào dính tới Rương Thủ Lĩnh / Ngọc cấp 5 không.</p><button class="btn primary" id="fg-run">Kiểm tra ngay</button><div id="fg-out"></div></div>
        <div class="card"><h3>Đơn nạp</h3><div class="row">${Object.entries({ pending: 'Chờ duyệt', done: 'Đã cộng', rejected: 'Từ chối', expired: 'Quá hạn', cancelled: 'Người chơi huỷ', all: 'Tất cả' }).map(([k, n]) => `<button class="btn ${k === st ? 'primary' : ''}" data-st="${k}">${n}</button>`).join('')}</div>
        <p class="muted small">Đối chiếu sao kê ngân hàng: đúng <b>số tiền</b> và <b>nội dung</b> (mã đơn) thì bấm Duyệt – Nguyên Bảo cộng ngay cho người chơi (kể cả đang offline).${st === 'done' || st === 'all' ? ` Tổng đã cộng trong danh sách: <b>${fmt(total)}đ</b>.` : ''}</p>
        <table class="tp-orders"><tr><th>Mã đơn / nội dung CK</th><th>Nhân vật</th><th>Số tiền</th><th>Nguyên Bảo</th><th>Tạo lúc</th><th>Trạng thái</th><th></th></tr>
        ${d.list.map(o => `<tr><td data-l="Mã đơn"><b>${esc(o.code)}</b></td><td data-l="Nhân vật">${esc(o.name)}${o.online ? ' 🟢' : ''}<div class="muted small">${esc(o.account)}</div></td><td data-l="Số tiền"><b>${fmt(o.amount)}đ</b></td><td data-l="Nguyên Bảo">${fmt(o.knb)}</td><td data-l="Tạo lúc">${dt(o.at)}</td>
          <td data-l="Trạng thái" style="color:${(S[o.status] || [])[1]}">${(S[o.status] || [o.status])[0]}${o.by ? `<div class="muted small">${esc(o.by)} · ${dt(o.doneAt)}</div>` : ''}${o.note ? `<div class="muted small">${esc(o.note)}</div>` : ''}</td>
          <td class="tp-act">${d.owner && (o.status === 'pending' || o.status === 'expired') ? `<button class="btn primary" data-ok="${esc(o.code)}">Duyệt</button> <button class="btn" data-no="${esc(o.code)}">Từ chối</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">Không có đơn</td></tr>'}</table></div>`;
      el.querySelectorAll('[data-st]').forEach(x => x.onclick = () => VIEWS.topups(el, x.dataset.st));
      el.querySelectorAll('[data-x2on]').forEach(x => x.onclick = async () => { const h = x.dataset.x2on === 'h' ? +el.querySelector('#x2-h').value : 0; if (!confirm(`Bật sự kiện nạp x2 ${h ? 'trong ' + h + ' giờ' : 'tới 23:59 hôm nay'} cho tài khoản đã từng nạp?`)) return; await run(() => api('/x2ev', { on: 1, hours: h || undefined }), 'Đã bật sự kiện nạp x2'); VIEWS.topups(el); });
      { const o = el.querySelector('#x2-off'); if (o) o.onclick = async () => { if (!confirm('Tắt sự kiện nạp x2 ngay?')) return; await run(() => api('/x2ev', { on: 0 }), 'Đã tắt'); VIEWS.topups(el); }; }
      el.querySelectorAll('[data-ok]').forEach(x => x.onclick = async () => { const o = d.list.find(y => y.code === x.dataset.ok); if (!confirm(`Duyệt đơn ${o.code}: ${fmt(o.amount)}đ -> +${o.knb} Nguyên Bảo cho ${o.name}?\nChỉ duyệt khi đã thấy tiền về đúng số tiền và nội dung.`)) return; await run(() => api('/topups/' + o.code + '/approve', {}), 'Đã cộng Nguyên Bảo'); VIEWS.topups(el); });
      el.querySelectorAll('[data-no]').forEach(x => x.onclick = async () => { const note = prompt('Lý do từ chối (người chơi sẽ thấy):', 'Chưa nhận được tiền'); if (note == null) return; await run(() => api('/topups/' + x.dataset.no + '/reject', { note }), 'Đã từ chối'); VIEWS.topups(el); });
      VIEWS.topupHook($('hook-card'), el);
      $('fg-run').onclick = async () => {
        const r = await run(() => api('/firstgift-audit')); if (!r) return;
        const free = r.recipients.filter(x => x.chestFree || x.gemFree);
        $('fg-out').innerHTML = `<p style="margin-top:8px"><b>${r.recipients.length}</b> nhân vật đã nhận quà nạp đầu · <b style="color:${r.logs.length ? '#ff8a8a' : '#4ade80'}">${r.logs.length}</b> giao dịch / bán chợ dính tới Rương Thủ Lĩnh hoặc Ngọc cấp 5 · <b style="color:${free.length ? '#ffd76a' : '#4ade80'}">${free.length}</b> người đang giữ loại đồ này ở dạng KHÔNG khoá</p>
          <p class="muted small">Đồ khoá không thể giao dịch / bán chợ (máy chủ chặn). Rương / ngọc không khoá có thể đến từ nguồn khác (sự kiện, Tống Kim, ghép ngọc...). Nhật ký chỉ lưu 2.000 dòng gần nhất (từ ${dt(r.logFrom)}).</p>
          ${r.logs.length ? `<h4>Giao dịch / chợ cần xem</h4><table class="tp-orders"><tr><th>Lúc</th><th>Loại</th><th>Nội dung</th></tr>${r.logs.map(l => `<tr><td data-l="Lúc">${dt(l.t)}</td><td data-l="Loại">${l.type === 'trade' ? 'Giao dịch' : 'Chợ'}</td><td data-l="Nội dung">${esc(l.text)}</td></tr>`).join('')}</table>` : '<p style="color:#4ade80">✅ Không có giao dịch / bán chợ nào của người nhận quà dính tới Rương Thủ Lĩnh hoặc Ngọc cấp 5.</p>'}
          <h4>Người đã nhận quà</h4><table class="tp-orders"><tr><th>Nhân vật</th><th>Nhận lúc</th><th>Rương (khoá / không khoá)</th><th>Ngọc cấp 5 (khoá / không khoá)</th></tr>${r.recipients.map(x => `<tr><td data-l="Nhân vật"><b>${esc(x.name)}</b></td><td data-l="Nhận lúc">${dt(x.at)}</td><td data-l="Rương">🔒 ${x.chestBd} / <span style="color:${x.chestFree ? '#ffd76a' : 'inherit'}">${x.chestFree}</span></td><td data-l="Ngọc cấp 5">🔒 ${x.gemBd} / <span style="color:${x.gemFree ? '#ffd76a' : 'inherit'}">${x.gemFree}</span></td></tr>`).join('') || '<tr><td colspan="4" class="muted">Chưa ai nhận</td></tr>'}</table>`;
      };
      const sv = $('bk-save'); if (sv) sv.onclick = async () => { await run(() => api('/bank', { bin: $('bk-bin').value, bankName: $('bk-name').value, acc: $('bk-acc').value, holder: $('bk-holder').value, rate: $('bk-rate').value, min: $('bk-min').value, max: $('bk-max').value }), 'Đã lưu'); VIEWS.topups(el); };
    },
    async topstats(el) {
      const S = el._ts || (el._ts = { from: '', to: '', q: '', who: '' });
      const vn = t => new Date(t + 7 * 3600e3).toISOString().slice(0, 10);
      const shift = n => vn(Date.now() - n * 86400000);
      const R = { 'Hôm nay': [shift(0), shift(0)], 'Hôm qua': [shift(1), shift(1)], '7 ngày': [shift(6), shift(0)], '30 ngày': [shift(29), shift(0)], 'Tháng này': [shift(0).slice(0, 8) + '01', shift(0)], 'Tất cả': ['', ''] };
      const d = await api('/topup-stats?from=' + S.from + '&to=' + S.to), s = d.sum;
      const box = (t, v, sub) => `<div class="card" style="flex:1;min-width:140px;margin:0"><div class="small muted">${t}</div><div style="font-size:22px;font-weight:800;color:#ffd76a">${v}</div>${sub ? `<div class="small muted">${sub}</div>` : ''}</div>`;
      const mx = Math.max(1, ...d.days.map(x => x.amount));
      const who = S.who, q = S.q.trim().toLowerCase();
      const orders = d.orders.filter(o => (!who || o.uid === who) && (!q || (o.name + ' ' + o.account + ' ' + o.code).toLowerCase().includes(q)));
      el.innerHTML = `<div class="card"><div class="row" style="flex-wrap:wrap;gap:6px;align-items:end">
          ${Object.keys(R).map(k => `<button class="btn small ${R[k][0] === S.from && R[k][1] === (S.to || '') ? 'primary' : ''}" data-rg="${k}">${k}</button>`).join('')}
          <label>Từ ngày<input type="date" id="ts-from" value="${S.from}"></label><label>Đến ngày<input type="date" id="ts-to" value="${S.to || d.to}"></label><button class="btn primary" id="ts-go">Xem</button></div>
          <p class="small muted">Tính các đơn <b>đã cộng Nguyên Bảo</b>, theo ngày cộng (giờ Việt Nam)${d.from ? ` · từ <b>${d.from}</b>` : ' · từ lúc mở máy chủ'} đến <b>${d.to}</b>. Đang chờ duyệt: <b>${s.pending}</b> đơn.</p></div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">
          ${box('💰 Tổng tiền nạp', fmt(s.amount) + 'đ', `${fmt(s.knb)} Nguyên Bảo${s.bonus ? ` · thưởng x2: +${fmt(s.bonus)}` : ''}`)}
          ${box('🧾 Số đơn', fmt(s.n), `${s.auto} tự động · ${s.n - s.auto} duyệt tay`)}
          ${box('👤 Người nạp', fmt(s.users), `${s.newUsers} người nạp lần đầu`)}
          ${box('📊 Trung bình / đơn', s.n ? fmt(Math.round(s.amount / s.n)) + 'đ' : '–', s.users ? `${fmt(Math.round(s.amount / s.users))}đ / người` : '')}
        </div>
        <div class="card"><h3>📅 Theo ngày</h3><table class="tp-orders"><tr><th>Ngày</th><th>Tiền nạp</th><th></th><th>Đơn</th><th>Người</th><th>Người mới</th><th>Nguyên Bảo</th></tr>
          ${d.days.map(x => `<tr><td data-l="Ngày"><b>${x.day.split('-').reverse().join('/')}</b></td><td data-l="Tiền nạp"><b style="color:#4ade80">${fmt(x.amount)}đ</b></td><td style="width:30%"><i style="display:block;height:10px;border-radius:5px;background:linear-gradient(90deg,#c8902a,#ffd76a);width:${x.amount / mx * 100}%"></i></td><td data-l="Đơn">${x.n}</td><td data-l="Người">${x.users}</td><td data-l="Người mới">${x.newUsers || ''}</td><td data-l="Nguyên Bảo">${fmt(x.knb)}${x.bonus ? ` <span class="small muted">(+${fmt(x.bonus)} x2)</span>` : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">Không có đơn nạp nào</td></tr>'}</table></div>
        <div class="card"><h3>👤 Theo người nạp</h3><p class="small muted">Bấm tên để lọc chi tiết đơn của người đó.</p><table class="tp-orders"><tr><th>#</th><th>Nhân vật</th><th>Tài khoản</th><th>Tiền nạp (khoảng này)</th><th>Số lần</th><th>Lần đầu</th><th>Lần cuối</th><th>VIP</th><th>Tổng nạp từ trước tới nay</th></tr>
          ${d.people.map((x, i) => `<tr><td>${i + 1}</td><td data-l="Nhân vật"><a href="#" data-who="${esc(x.uid)}" style="color:${x.uid === who ? '#ffd76a' : '#fff'}"><b>${esc(x.name)}</b></a> <span class="small muted">cấp ${x.lv}</span></td><td data-l="Tài khoản" class="small">${esc(x.account)}</td><td data-l="Tiền nạp"><b style="color:#4ade80">${fmt(x.amount)}đ</b><div class="small muted">${fmt(x.knb)} NB</div></td><td data-l="Số lần">${x.n}</td><td data-l="Lần đầu" class="small">${dt(x.first)}</td><td data-l="Lần cuối" class="small">${dt(x.last)}</td><td data-l="VIP">${x.vip ? '👑 ' + x.vip : ''}</td><td data-l="Tổng nạp">${fmt(x.total)}đ</td></tr>`).join('') || '<tr><td colspan="9" class="muted">Chưa có ai</td></tr>'}</table></div>
        <div class="card"><h3>🧾 Chi tiết từng đơn${who ? ` – ${esc((d.people.find(x => x.uid === who) || {}).name || '')} <button class="btn small" id="ts-clr">✕ Bỏ lọc</button>` : ''}</h3>
          <div class="row"><label style="flex:1">Tìm tên / tài khoản / mã đơn<input id="ts-q" value="${esc(S.q)}"></label></div>
          <table class="tp-orders"><tr><th>Cộng lúc</th><th>Nhân vật</th><th>Số tiền</th><th>Nguyên Bảo</th><th>Mã đơn</th><th>Duyệt bởi</th><th>Ghi chú</th></tr>
          ${orders.map(o => `<tr><td data-l="Cộng lúc" class="small">${dt(o.doneAt || o.at)}<div class="muted">tạo ${dt(o.at)}</div></td><td data-l="Nhân vật"><b>${esc(o.name)}</b>${o.first ? ' <span class="tag on">Nạp đầu</span>' : ''}<div class="small muted">${esc(o.account)}</div></td><td data-l="Số tiền"><b style="color:#4ade80">${fmt(o.amount)}đ</b></td><td data-l="Nguyên Bảo">${fmt(o.knb)}${o.bonus ? `<div class="small" style="color:#ffd76a">+${fmt(o.bonus)} x2</div>` : ''}</td><td data-l="Mã đơn" class="small">${esc(o.code)}</td><td data-l="Duyệt bởi" class="small">${esc(o.by)}</td><td data-l="Ghi chú" class="small">${esc(o.note)}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">Không có đơn</td></tr>'}</table>
          ${d.orders.length >= 1000 ? '<p class="small muted">Chỉ hiện 1.000 đơn mới nhất – thu hẹp khoảng ngày để xem đủ.</p>' : ''}</div>`;
      const go = () => VIEWS.topstats(el);
      el.querySelectorAll('[data-rg]').forEach(b => b.onclick = () => { [S.from, S.to] = R[b.dataset.rg]; S.who = ''; go(); });
      $('ts-go').onclick = () => { S.from = $('ts-from').value; S.to = $('ts-to').value; go(); };
      el.querySelectorAll('[data-who]').forEach(a => a.onclick = e => { e.preventDefault(); S.who = S.who === a.dataset.who ? '' : a.dataset.who; go(); });
      { const c = $('ts-clr'); if (c) c.onclick = () => { S.who = ''; go(); }; }
      const qi = $('ts-q'); qi.oninput = () => { S.q = qi.value; clearTimeout(S.tm); S.tm = setTimeout(() => { const p = qi.selectionStart; go().then(() => { const n = $('ts-q'); if (n) { n.focus(); n.setSelectionRange(p, p); } }); }, 350); };
    },
    async giftcodes(el) {
      const [codes, items] = await Promise.all([api('/giftcodes'), getItems()]);
      el.innerHTML = `<div class="card"><h3>Tạo gift code</h3><div class="row">
        <label>Mã (để trống = ngẫu nhiên)<input id="gc-code" maxlength="24" style="text-transform:uppercase"></label>
        <label>Ngân lượng<input id="gc-gold" type="number" value="0" style="width:110px"></label><label>Nguyên bảo<input id="gc-knb" type="number" value="0" style="width:90px"></label>
        <label>Kinh nghiệm<input id="gc-exp" type="number" value="0" style="width:110px"></label>
        <label>Số lượt tối đa (0 = vô hạn)<input id="gc-max" type="number" value="0" style="width:110px"></label><label>Hạn (ngày, 0 = vĩnh viễn)<input id="gc-days" type="number" value="0" style="width:90px"></label>
        <label>Cấp tối thiểu<input id="gc-minlv" type="number" value="0" style="width:80px"></label><label title="Số lần Trùng Sinh tối thiểu (0 = không yêu cầu)">Trùng Sinh tối thiểu<input id="gc-minrb" type="number" value="0" min="0" style="width:80px"></label></div>
        <div class="row" style="margin-top:8px"><label style="flex:1">Ghi chú (hiện trong game)<input id="gc-note" maxlength="80" placeholder="VD: Quà ra mắt máy chủ"></label>
        <label style="flex-direction:row;align-items:center;gap:6px"><input id="gc-pub" type="checkbox"> Công khai trong game (người chơi thấy và bấm nhận)</label><label style="flex-direction:row;align-items:center;gap:6px"><input id="gc-bind" type="checkbox" checked> 🔒 Đồ khoá (không giao dịch / bán chợ được)</label></div>
        <div class="row" style="margin-top:8px"><label style="flex:1">Vật phẩm${itemSearchHtml('gc-item')}<select id="gc-item">${itemOptions(items)}</select></label><label>SL<input id="gc-qty" type="number" value="1" style="width:70px"></label><button class="btn" id="gc-add">+ Thêm</button></div>
        <div class="items" id="gc-items" style="margin:8px 0"></div><button class="btn primary" id="gc-create">Tạo gift code</button></div>
        <div class="card"><h3>Danh sách</h3><table><tr><th>Mã</th><th>Phần thưởng</th><th>Đã dùng</th><th>Hết hạn</th><th></th></tr>
        ${codes.map(c => `<tr><td><b>${esc(c.code)}</b>${c.pub ? ' <span class="small" style="color:#4ade80">● công khai</span>' : ''}${c.note ? `<div class="small muted">${esc(c.note)}</div>` : ''}${c.minLv ? `<div class="small muted">Cấp ${c.minLv}+</div>` : ''}${c.minRb ? `<div class="small muted">Trùng Sinh ${c.minRb}+</div>` : ''}</td><td class="small">${rewardStr(c.reward, items)}</td><td>${c.used}${c.maxUses ? '/' + c.maxUses : ''}</td><td class="small">${c.exp ? dt(c.exp) : 'Vĩnh viễn'}</td><td><button class="btn small danger" data-del="${esc(c.code)}">Xóa</button></td></tr>`).join('') || '<tr><td colspan="5" class="muted">Chưa có</td></tr>'}</table></div>`;
      const sel = [];
      const draw = () => { $('gc-items').innerHTML = sel.map(([id, q], i) => `<span class="item">${esc(items.find(x => x.id === id).name)} x${q} <a data-rm="${i}" style="cursor:pointer">✕</a></span>`).join(''); $('gc-items').querySelectorAll('[data-rm]').forEach(a => a.onclick = () => { sel.splice(+a.dataset.rm, 1); draw(); }); };
      bindItemSearch('gc-item', items);
      $('gc-add').onclick = () => { if (!$('gc-item').value) return; sel.push([$('gc-item').value, +$('gc-qty').value || 1]); draw(); };
      $('gc-create').onclick = async () => {
        const r = await run(() => api('/giftcodes', { code: $('gc-code').value, gold: +$('gc-gold').value, knb: +$('gc-knb').value, exp: +$('gc-exp').value, maxUses: +$('gc-max').value, days: +$('gc-days').value, minLv: +$('gc-minlv').value, minRb: +($('gc-minrb') ? $('gc-minrb').value : 0), note: $('gc-note').value, pub: $('gc-pub').checked, bind: $('gc-bind').checked, items: sel }));
        if (r) { toast('Đã tạo mã ' + r.code); show('giftcodes'); }
      };
      el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { await run(() => api('/giftcodes/' + encodeURIComponent(b.dataset.del), null, 'DELETE'), 'Đã xóa'); show('giftcodes'); });
    },

    // boss: chỉ số, giờ xuất hiện, đồ rơi thêm (tỉ lệ, số lượng, ai nhận)
    async bosscfg(el) {
      const [list0, items] = await Promise.all([api('/bosscfg'), getItems(), loadIcons().catch(() => null)]);
      let list = list0, cur = list[0].id, edit = null;
      const byId = Object.fromEntries(items.map(i => [i.id, i]));
      const KIND = { field: 'Boss dã ngoại (theo giờ)', world: '🌍 Boss thế giới', summon: '🔴 Boss triệu hồi Thần Binh' };
      const TO = { ground: '🎁 Rơi ra đất (ai nhặt được)', top: '🥇 Vào túi người sát thương cao nhất', all: '👥 Mỗi người tham gia tự quay' };
      const pick = id => { const b = list.find(x => x.id === id); cur = id; edit = { ...b.ov, noDefault: b.noDefault, drops: b.drops.map(x => ({ ...x })) }; };
      pick(cur);
      const pctTxt = v => (Math.round(v * 10000) / 100);
      function render() {
        const b = list.find(x => x.id === cur);
        const dropRows = edit.drops.map((x, i) => { const it = byId[x.id]; return `<tr data-i="${i}"><td>${iconImg(it)}</td><td><a href="#" data-info="${x.id}" style="color:${RCOL[it && it.rarity] || '#fff'}">${esc(it ? it.name : x.id)}</a><div class="small muted">${esc(x.id)}</div></td>
          <td><input type="number" data-f="chance" min="0" max="100" step="0.1" value="${pctTxt(x.chance)}" style="width:80px"> %</td>
          <td><input type="number" data-f="min" min="1" value="${x.min}" style="width:64px"> – <input type="number" data-f="max" min="1" value="${x.max}" style="width:64px"></td>
          <td><select data-f="to">${Object.entries(TO).map(([k, t]) => `<option value="${k}" ${x.to === k ? 'selected' : ''}>${t}</option>`).join('')}</select></td>
          <td><button class="btn small danger" data-del>✕</button></td></tr>`; }).join('');
        const num = (k, label, def, hint, step = 1) => `<label>${label}<input type="number" id="bc-${k}" min="0" step="${step}" value="${edit[k] || ''}" placeholder="${def}" style="width:150px"><span class="small muted">${hint}</span></label>`;
        el.innerHTML = `<div class="card en-guide"><h3>📖 Hướng dẫn</h3><ol>
            <li>Chọn boss ở ô <b>Boss</b>. Boss có dấu ✏️ là đang dùng cấu hình đã sửa.</li>
            <li><b>Chỉ số</b>: để trống = giữ mặc định (số mờ trong ô). Sinh lực / phòng thủ áp dụng cho <b>lần xuất hiện kế tiếp</b> (boss đang sống giữ nguyên). Boss đánh theo <b>% sinh lực tối đa</b> người trúng – VD 3.5 = mỗi đòn thường mất 3,5% máu (chiêu thức tăng theo cùng tỉ lệ). Boss triệu hồi đánh số cố định (mặc định 10.000–20.000).</li>
            <li><b>Chu kỳ xuất hiện</b> (boss dã ngoại / thế giới): số phút giữa 2 lần ra. VD 60 = mỗi giờ.</li>
            <li><b>Đồ rơi thêm</b>: tìm vật phẩm ở ô cuối trang → bấm để thêm. Mỗi dòng: <b>tỉ lệ %</b> (100 = chắc chắn, 0.5 = 1/200 lần hạ), <b>số lượng</b> ngẫu nhiên từ–đến, <b>người nhận</b>:
              <ul><li>🎁 <b>Rơi ra đất</b>: rải quanh xác boss, ai nhanh tay thì nhặt.</li><li>🥇 <b>Người sát thương cao nhất</b>: vào thẳng túi (đầy túi thì gửi thư).</li><li>👥 <b>Mỗi người tham gia</b>: mọi người góp ≥0,5% sát thương đều được quay tỉ lệ riêng.</li></ul>
              Tỉ lệ ở đây là con số chính xác, <b>không</b> nhân với "hệ số rơi đồ" ở Cấu hình server.</li>
            <li><b>Tắt đồ rơi mặc định</b>: bỏ hết đồ boss vốn rơi (xem mô tả bên dưới), chỉ rơi danh sách bạn đặt. Boss thế giới vẫn phát Nguyên Bảo theo hạng.</li>
            <li>Bấm <b>💾 Lưu boss</b> – đồ rơi áp dụng ngay từ lần hạ boss kế tiếp. <b>↺ Mặc định</b> xoá mọi chỉnh sửa của boss đang chọn.</li></ol></div>
          <div class="card"><div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><b>Boss:</b><select id="bc-boss">${list.map(x => `<option value="${x.id}" ${x.id === cur ? 'selected' : ''}>${x.custom ? '✏️ ' : ''}${esc(x.name)} (cấp ${x.lv})</option>`).join('')}</select>
            <span class="small muted">${KIND[b.kind]}${b.map ? ' · ' + esc(b.map) : ''}</span><span class="spacer" style="flex:1"></span>
            <button class="btn primary" id="bc-save">💾 Lưu boss</button><button class="btn" id="bc-reset">↺ Mặc định</button></div></div>
          <div class="card"><h3>⚙️ Chỉ số</h3><div class="row" style="gap:12px;flex-wrap:wrap">
            ${num('hp', 'Sinh lực', fmt(b.def.hp), 'Hiện tại: ' + fmt(b.cur.hp))}
            ${num('def', 'Phòng thủ', fmt(b.def.def), 'Hiện tại: ' + fmt(b.cur.def))}
            ${b.kind === 'summon' ? num('dmgMin', 'Sát thương thấp nhất', '10000', 'mỗi đòn') + num('dmgMax', 'Sát thương cao nhất', '20000', 'mỗi đòn')
              : num('pct', 'Sát thương mỗi đòn (% máu)', b.def.pct, 'mặc định ' + b.def.pct + '%', 0.1)}
            ${b.def.every ? num('every', 'Chu kỳ xuất hiện (phút)', b.def.every, 'Hiện tại: ' + b.cur.every + ' phút') : ''}</div></div>
          <div class="card"><h3>🎁 Đồ rơi mặc định</h3><p class="small">${esc(b.defaultText)}</p>
            <label style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" id="bc-nodef" ${edit.noDefault ? 'checked' : ''}> <b>Tắt đồ rơi mặc định</b> – chỉ rơi danh sách bên dưới</label></div>
          <div class="card"><h3>➕ Đồ rơi thêm (${edit.drops.length})</h3><div style="overflow:auto"><table><tr><th></th><th>Vật phẩm</th><th>Tỉ lệ</th><th>Số lượng</th><th>Người nhận</th><th></th></tr>${dropRows || '<tr><td colspan="6" class="muted">Chưa có – tìm vật phẩm bên dưới để thêm</td></tr>'}</table></div>
            <input id="bc-q" type="search" style="width:100%;max-width:520px;margin-top:10px" placeholder="🔍 Tìm vật phẩm để thêm (VD: ruong, thien tinh, truyen ky lv60, than binh)…" autocomplete="off">
            <div id="bc-res" class="shres"></div><div id="bc-pick"></div></div>`;
        const sync = () => { for (const k of ['hp', 'def', 'pct', 'dmgMin', 'dmgMax', 'every']) { const i = $('bc-' + k); if (i) edit[k] = +i.value || 0; } edit.noDefault = $('bc-nodef').checked; };
        $('bc-boss').onchange = e => { pick(e.target.value); render(); };
        $('bc-save').onclick = () => run(async () => { sync(); const r = await api('/bosscfg/' + cur, edit); list = r.list; pick(cur); render(); }, 'Đã lưu boss');
        $('bc-reset').onclick = () => { if (confirm('Xoá mọi chỉnh sửa của boss này, về mặc định?')) run(async () => { const r = await api('/bosscfg/' + cur, { reset: 1 }); list = r.list; pick(cur); render(); }, 'Đã về mặc định'); };
        el.querySelectorAll('tr[data-i]').forEach(tr => {
          const x = edit.drops[+tr.dataset.i];
          tr.querySelectorAll('[data-f]').forEach(inp => inp.onchange = () => { const f = inp.dataset.f; x[f] = f === 'to' ? inp.value : f === 'chance' ? Math.min(100, Math.max(0, +inp.value || 0)) / 100 : Math.max(1, Math.round(+inp.value || 1)); if (x.max < x.min) x.max = x.min; });
          tr.querySelector('[data-del]').onclick = () => { sync(); edit.drops.splice(+tr.dataset.i, 1); render(); };
        });
        el.querySelectorAll('[data-info]').forEach(a => a.onclick = e => { e.preventDefault(); openModal('Chi tiết vật phẩm', itemCard(byId[a.dataset.info])); });
        const q = $('bc-q'), res = $('bc-res');
        const keys = items.map(i => [i, fold(`${i.name} ${i.id.replace(/_/g, ' ')} ${RN[i.rarity] || ''} lv${i.lv || ''}`)]);
        q.oninput = () => {
          const words = fold(q.value).split(/\s+/).filter(Boolean);
          if (!words.length) { res.innerHTML = ''; return; }
          const found = keys.filter(([, t]) => words.every(w => t.includes(w))).slice(0, 40).map(([i]) => i);
          res.innerHTML = found.map(i => `<button class="shitem" data-add="${i.id}" title="${esc(i.name)}">${iconImg(i, 40)}<span style="color:${RCOL[i.rarity] || '#fff'}">${esc(i.name)}</span><small>${RN[i.rarity] || ''}${i.lv ? ' · Lv' + i.lv : ''}</small></button>`).join('') || '<p class="muted">Không tìm thấy</p>';
          res.querySelectorAll('[data-add]').forEach(btn => btn.onclick = () => {
            const it = byId[btn.dataset.add];
            $('bc-pick').innerHTML = itemCard(it) + `<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px;align-items:flex-end">
              <label>Tỉ lệ %<input type="number" id="bp-ch" min="0" max="100" step="0.1" value="10" style="width:80px"></label>
              <label>Số lượng từ<input type="number" id="bp-min" min="1" value="1" style="width:70px"></label><label>đến<input type="number" id="bp-max" min="1" value="1" style="width:70px"></label>
              <label>Người nhận<select id="bp-to">${Object.entries(TO).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label>
              <button class="btn primary" id="bp-add">➕ Thêm vào đồ rơi</button></div>`;
            $('bp-add').onclick = () => { sync(); const min = Math.max(1, Math.round(+$('bp-min').value || 1)); edit.drops.push({ id: it.id, chance: Math.min(100, Math.max(0, +$('bp-ch').value || 0)) / 100, min, max: Math.max(min, Math.round(+$('bp-max').value || min)), to: $('bp-to').value }); render(); toast('Đã thêm – nhớ bấm Lưu boss'); };
          });
        };
      }
      render();
    },

    // tỉ lệ cường hoá thành công từng cấp (+0→+1 … +14→+15)
    async enhance(el) {
      let d = await api('/enhance');
      const pct = v => Math.round(v * 1000) / 10;
      const draw = () => {
        const rows = d.rate.map((v, i) => {
          const c = d.cost[i], risky = i >= d.safe;
          return `<tr${risky ? ' class="risky"' : ''}><td><b>+${i} → +${i + 1}</b>${risky ? ' <span class="tag red">rủi ro</span>' : ''}</td>
            <td><input type="number" class="en-in" data-i="${i}" min="0" max="100" step="0.5" value="${pct(v)}" style="width:90px"> %</td>
            <td class="muted">${pct(d.def[i])}%</td>
            <td class="muted">${c.stone} Huyền Tinh${c.stone2 ? ` + ${c.stone2} Thiên Tinh` : ''}</td>
            <td class="muted en-avg" data-i="${i}"></td></tr>`;
        }).join('');
        el.innerHTML = `<div class="card en-guide"><h3>📖 Hướng dẫn</h3>
          <ol>
            <li>Mỗi dòng là <b>một lần đập</b> từ cấp hiện tại lên cấp kế tiếp. Ví dụ dòng <b>+9 → +10</b> = 35% nghĩa là cứ 100 lần đập đồ +9 thì khoảng 35 lần lên +10.</li>
            <li>Nhập số <b>phần trăm (0–100)</b>, cho phép số lẻ (VD 2.5). <b>100</b> = chắc chắn thành công, <b>0</b> = không bao giờ lên được cấp đó.</li>
            <li>Từ <b>+${d.safe}</b> trở lên (dòng màu đỏ) là cấp <b>rủi ro</b>: thất bại mà không có Bảo Hiểm Phù thì đồ <b>rớt về +1</b>. Dưới +${d.safe} thất bại chỉ mất nguyên liệu, giữ nguyên cấp.</li>
            <li>Cột <b>"Trung bình cần"</b> cho biết trung bình phải đập bao nhiêu lần mới lên được cấp đó (= 100 ÷ tỉ lệ). Dùng để ước lượng lượng đá người chơi phải bỏ ra.</li>
            <li>Bấm <b>💾 Lưu tỉ lệ</b>: áp dụng <b>ngay lập tức</b> cho lần đập kế tiếp, không cần khởi động lại máy chủ. Bảng Thợ Rèn của người chơi đang online tự cập nhật con số hiển thị.</li>
            <li><b>↺ Về mặc định</b>: trả toàn bộ về tỉ lệ gốc của game (cột "Mặc định").</li>
            <li>Nút nhanh <b>×0.5 / ×0.8 / ×1.2 / ×1.5</b> nhân toàn bộ bảng (chỉ điền vào ô, chưa lưu) – xem lại rồi mới bấm Lưu.</li>
            <li>Thay đổi ở trang này <b>không ghi vào nhật ký hệ thống</b> và <b>không thông báo</b> cho người chơi. Lưu ý: bảng Thợ Rèn trong game hiển thị tỉ lệ đang áp dụng (người chơi luôn thấy đúng con số khi đập).</li>
          </ol>
          <p class="muted">Gợi ý: cấp càng cao tỉ lệ nên càng thấp; tránh để cấp sau cao hơn cấp trước. Mặc định +12→+15 lần lượt 10% · 6% · 3%.</p></div>
          <div class="card"><div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">
            <b>Trạng thái:</b> ${d.custom ? '<span class="tag gold">Đang dùng tỉ lệ tuỳ chỉnh</span>' : '<span class="tag">Đang dùng mặc định</span>'}
            <span style="flex:1"></span>
            ${[0.5, 0.8, 1.2, 1.5].map(k => `<button class="btn small" data-k="${k}">×${k}</button>`).join('')}
            <button class="btn primary" id="en-save">💾 Lưu tỉ lệ</button><button class="btn" id="en-reset">↺ Về mặc định</button></div>
          <table class="tbl en-tbl"><thead><tr><th>Lần đập</th><th>Tỉ lệ thành công</th><th>Mặc định</th><th>Nguyên liệu (đá)</th><th>Trung bình cần</th></tr></thead><tbody>${rows}</tbody></table></div>`;
        const avg = () => el.querySelectorAll('.en-in').forEach(inp => { const v = +inp.value, a = el.querySelector(`.en-avg[data-i="${inp.dataset.i}"]`); a.textContent = v > 0 ? `~${(100 / v).toFixed(v >= 50 ? 1 : 0)} lần` : 'không thể'; inp.classList.toggle('warn', v < 0 || v > 100); });
        el.querySelectorAll('.en-in').forEach(i => i.oninput = avg); avg();
        el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { el.querySelectorAll('.en-in').forEach(i => { i.value = Math.min(100, Math.round(+i.value * +b.dataset.k * 10) / 10); }); avg(); });
        $('en-save').onclick = () => run(async () => {
          const rate = [...el.querySelectorAll('.en-in')].map(i => +i.value);
          if (rate.some(v => !Number.isFinite(v) || v < 0 || v > 100)) throw new Error('Tỉ lệ phải từ 0 đến 100');
          d = await api('/enhance', { rate: rate.map(v => v / 100) }); draw(); toast('Đã lưu tỉ lệ cường hoá – áp dụng ngay');
        });
        $('en-reset').onclick = () => { if (!confirm('Trả toàn bộ tỉ lệ cường hoá về mặc định?')) return; run(async () => { d = await api('/enhance', { reset: 1 }); draw(); toast('Đã về tỉ lệ mặc định'); }); };
      };
      draw();
    },

    async config(el) {
      const c = await api('/config');
      el.innerHTML = `<div class="card"><h3>Tỉ lệ</h3><div class="row">
        <label>Nhân kinh nghiệm<input id="c-exp" type="number" step="0.1" value="${c.expRate}"></label>
        <label>Nhân tỉ lệ rơi đồ<input id="c-drop" type="number" step="0.1" value="${c.dropRate}"></label>
        <label>Nhân ngân lượng<input id="c-gold" type="number" step="0.1" value="${c.goldRate}"></label>
        <label>Tỉ lệ rơi đồ VIP cơ bản (0-1)<input id="c-vip" type="number" step="0.001" value="${c.vipDropBase}"></label></div></div>
        <div class="card"><h3>Server</h3><label>Thông điệp chào mừng (MOTD)<textarea id="c-motd" rows="2">${esc(c.motd)}</textarea></label>
        <label style="flex-direction:row;align-items:center;gap:6px;margin-top:8px"><input type="checkbox" id="c-auto" ${c.autoEvents ? 'checked' : ''}> Tự động chạy sự kiện theo lịch</label>
        <label style="flex-direction:row;align-items:center;gap:6px;margin-top:8px"><input type="checkbox" id="c-maint" ${c.maintenance ? 'checked' : ''}> <b style="color:#ff8a8a">Chế độ bảo trì</b> (đá tất cả người chơi ra, trừ GM và Tester – cấp quyền Tester ở trang Người chơi)</label>
        <label style="margin-top:6px">Lý do bảo trì (người chơi thấy khi bị đá ra / mở game)<textarea id="c-mmsg" rows="2" maxlength="500" placeholder="VD: Cập nhật phiên bản mới, thêm phó bản và sửa lỗi">${esc(c.maintMsg || '')}</textarea></label>
        <label style="margin-top:6px">Dự kiến xong<input id="c-meta" maxlength="80" placeholder="VD: 15:30 hôm nay" value="${esc(c.maintEta || '')}"></label>
        <label style="margin-top:6px">⏰ Tự động tắt bảo trì (mở cửa) lúc – để trống nếu không hẹn<input id="c-mopen" type="datetime-local" value="${c.maintOpenAt > Date.now() ? new Date(c.maintOpenAt - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''}"></label>
        <p class="small muted">Người chơi thấy kèm nút 💬 Vào nhóm Zalo để theo dõi tin. Nhập lý do trước rồi mới tích Chế độ bảo trì và bấm Lưu.</p>
        ${c.servers && c.servers.length ? `<div class="card" style="margin:10px 0;border-color:#d0a85a"><h3>🌐 Server (máy chủ)</h3><p class="small muted">Mỗi server có tài khoản, nhân vật, dữ liệu riêng hoàn toàn. Người chơi chọn server ở màn đăng nhập. Server chưa mở: chỉ quản trị viên / tester vào được.</p>
          ${c.servers.map(v => v.id === 'tuongduong' ? `<div class="row" style="gap:8px;align-items:center">🏯 <b>${esc(v.name)}</b> <span class="small muted">(server chính · ${v.online} online · mở / đóng bằng Chế độ bảo trì ở trên)</span></div>` : `<div class="row" style="gap:8px;align-items:center;margin-top:6px">🏯 <b>${esc(v.name)}</b> <span class="small ${v.open ? '' : 'muted'}">${v.open ? '🟢 Đang mở' : '🔒 Chưa mở'} · ${v.up ? v.online + ' online' : '⚠ đang khởi động'}</span>
            <button class="btn ${v.open ? '' : 'primary'}" data-realm="${v.id}" data-open="${v.open ? 0 : 1}">${v.open ? 'Đóng server' : '🚀 Mở server ' + esc(v.name)}</button>
            ${v.self ? '' : `<a class="btn" href="/s/${v.id}/admin/" target="_blank">Quản trị ${esc(v.name)} ↗</a>`}</div>`).join('')}</div>` : ''}
        <div class="card" style="margin:10px 0;border-color:#5a8ad0"><h3>🗺️ Khu bản đồ luyện công</h3><p class="small muted">Bỏ tích để ĐÓNG khu ở mọi bản đồ luyện công. Người đang ở khu bị đóng (kể cả đang treo máy) được tự động chuyển sang khu đang mở, giữ nguyên vị trí. Khu 1 luôn mở.</p>
          <div class="row" style="flex-wrap:wrap;gap:12px">${Array.from({ length: c.chCount || 3 }, (_, i) => i + 1).concat([c.vipCh || 21]).map(n => `<label style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" data-ch="${n}" ${(c.closedCh || []).includes(n) ? '' : 'checked'} ${n === 1 ? 'disabled' : ''}> ${n === (c.vipCh || 21) ? '👑 Khu VIP' : 'Khu ' + n}${n === 1 ? ' (luôn mở)' : ''}</label>`).join('')}</div>
          <button class="btn primary" id="ch-save" style="margin-top:8px">Lưu khu</button></div>
        <label style="margin-top:8px">Số tài khoản đăng nhập cùng lúc tối đa trên 1 địa chỉ IP (0 = không giới hạn)<input id="c-iplim" type="number" min="0" max="50" value="${c.ipLimit == null ? 0 : c.ipLimit}" style="width:90px"></label>
        <label style="margin-top:8px">Ngưỡng CẢNH BÁO clone: thiết bị đã có từ số tài khoản này trở lên thì tài khoản mới bị gắn ⚠ Nghi clone (KHÔNG chặn tạo, không tự khoá – quản trị viên xem ở Người chơi › lọc Nghi clone rồi tự khoá) (0 = tắt cảnh báo)<input id="c-devlim" type="number" min="0" max="50" value="${c.devLimit == null ? 5 : c.devLimit}" style="width:90px"></label>
        <label style="margin-top:8px">Cấp tối thiểu để giao dịch, mở sạp / mua ở Chợ Phiên và nhận thưởng mời bạn – chống nuôi tài khoản clone (0 = không giới hạn)<input id="c-tradelv" type="number" min="0" max="200" value="${c.tradeLv == null ? 30 : c.tradeLv}" style="width:90px"></label>
        <label style="margin-top:8px">% kinh nghiệm cộng thêm ở Khu VIP (cần Vé Treo Máy, cấm đồ sát) so với khu thường<input id="c-pkxp" type="number" min="0" max="300" value="${c.vipExpBonus == null ? 20 : c.vipExpBonus}" style="width:90px"></label>
        <label style="margin-top:8px">⚔️ Giờ Hỗn Chiến mỗi tối (giờ bắt đầu, kéo dài 30 phút – PK tự do ở bãi luyện từ cấp 30, không tính tội)<input id="c-hch" type="number" min="0" max="23" value="${c.hcHour == null ? 21 : c.hcHour}" style="width:90px"></label>
        <label style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" id="c-hcoff" ${c.hcOff ? 'checked' : ''}> Tắt Giờ Hỗn Chiến</label>
        <label style="margin-top:8px">Chế độ máy chủ<select id="c-mode"><option value="test" ${c.serverMode === 'test' ? 'selected' : ''}>🧪 Open Test – NPC bán thêm rương mở đồ (Rương Bí Ẩn, Rương Thủ Lĩnh)</option><option value="open" ${c.serverMode !== 'test' ? 'selected' : ''}>🚀 Open chính thức – NPC KHÔNG bán rương mở đồ</option></select></label></div>
        <div class="card"><h3>🎉 Popup chào mừng (hiện khi người chơi vào game)</h3>
        <label style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" id="w-on" ${c.welcome.on ? 'checked' : ''}> Bật popup chào mừng</label>
        <label style="margin-top:6px">Tiêu đề<input id="w-title" maxlength="80" value="${esc(c.welcome.title || '')}"></label>
        <label style="margin-top:6px">Dòng phụ<input id="w-sub" maxlength="160" value="${esc(c.welcome.sub || '')}"></label>
        <label style="flex-direction:row;align-items:center;gap:6px;margin-top:8px"><input type="checkbox" id="w-x2" ${c.welcome.x2 ? 'checked' : ''}> <b style="color:#ffd76a">X2 nạp lần đầu</b> – lần nạp đầu tiên của mỗi nhân vật được gấp đôi Nguyên Bảo (tắt là hết ưu đãi + popup không quảng cáo nữa)</label>
        <label style="flex-direction:row;align-items:center;gap:6px;margin-top:8px"><input type="checkbox" id="w-race" ${c.welcome.race ? 'checked' : ''}> Hiện <b>Đua Top Tuần</b> trong popup (top 3 từng bảng, hạng của người chơi, phần thưởng, đếm ngược)</label>
        <label style="margin-top:6px">Gift code hiện trong popup (để trống = không hiện; tạo / sửa phần thưởng ở mục Gift code)<input id="w-gift" maxlength="24" value="${esc(c.welcome.gift || '')}" style="width:160px"></label>
        <label style="margin-top:6px">Tính năng nổi bật (mỗi dòng 1 ý, tối đa 12 dòng)<textarea id="w-feat" rows="8">${esc((c.welcome.features || []).join('\n'))}</textarea></label></div>
        <button class="btn primary" id="c-save">💾 Lưu cấu hình</button>`;
      document.querySelectorAll('[data-realm]').forEach(bt => bt.onclick = async () => { const id = bt.dataset.realm, open = bt.dataset.open === '1', nm = (c.servers.find(x => x.id === id) || {}).name; if (!confirm(open ? `MỞ server ${nm} cho mọi người chơi vào?` : `ĐÓNG server ${nm}? Người chơi đang ở trong (trừ quản trị viên / tester) sẽ bị ngắt kết nối.`)) return; await run(() => api('/config', { realmOpen: { [id]: open } }), open ? `Đã mở server ${nm}` : `Đã đóng server ${nm}`); show('config'); });
      $('ch-save').onclick = async () => { const closedCh = [...document.querySelectorAll('[data-ch]')].filter(x => !x.checked && +x.dataset.ch > 1).map(x => +x.dataset.ch); if (closedCh.length && !confirm(`Đóng ${closedCh.map(n => n === (c.vipCh || 21) ? 'Khu VIP' : 'Khu ' + n).join(', ')}? Người chơi đang ở đó sẽ được chuyển sang khu đang mở.`)) return; await run(() => api('/config', { closedCh }), 'Đã lưu khu'); };
      $('c-save').onclick = () => run(() => api('/config', { expRate: +$('c-exp').value, dropRate: +$('c-drop').value, goldRate: +$('c-gold').value, vipDropBase: +$('c-vip').value, motd: $('c-motd').value, autoEvents: $('c-auto').checked, maintenance: $('c-maint').checked, maintMsg: $('c-mmsg').value, maintEta: $('c-meta').value, maintOpenAt: $('c-mopen').value ? new Date($('c-mopen').value).getTime() : 0, serverMode: $('c-mode').value, ipLimit: +$('c-iplim').value, devLimit: +$('c-devlim').value, tradeLv: +$('c-tradelv').value, vipExpBonus: +$('c-pkxp').value, hcHour: +$('c-hch').value, hcOff: $('c-hcoff').checked, welcome: { on: $('w-on').checked, title: $('w-title').value, sub: $('w-sub').value, x2: $('w-x2').checked, race: $('w-race').checked, gift: $('w-gift').value, features: $('w-feat').value } }), 'Đã lưu cấu hình');
    },

    async chat(el) {
      el.innerHTML = `<div class="card"><div class="row"><label style="flex:1">Tìm theo tên/nội dung<input id="ch-q"></label><button class="btn primary" id="ch-go">Tìm</button></div></div><div class="card" id="ch-list"></div>`;
      const load = async () => {
        const l = await api('/chatlogs?q=' + encodeURIComponent($('ch-q').value));
        const CH = { world: 'Thế giới', map: 'Bản đồ', guild: 'Bang', pm: 'Mật', sys: 'Hệ thống' };
        $('ch-list').innerHTML = l.map(m => `<div class="chatline"><span class="t">${dt(m.t)}</span><b>[${CH[m.ch] || m.ch}]</b> <b>${esc(m.from)}</b>${m.to ? ' → ' + esc(m.to) : ''}: ${esc(m.text)}</div>`).join('') || '<p class="muted">Trống</p>';
      };
      $('ch-go').onclick = load; $('ch-q').onkeydown = e => { if (e.key === 'Enter') load(); };
      await load();
    },

    async launch(el) {
      const d = await api('/launch-reset');
      el.innerHTML = `<div class="card" style="border-color:#c0392b"><h3>🚀 Xoá toàn bộ dữ liệu người chơi để mở máy chủ chính thức</h3>
        <p>Sẽ <b style="color:#ff6b6b">XOÁ ${fmt(d.remove)} / ${fmt(d.total)} tài khoản</b> cùng mọi thứ liên quan: nhân vật, đồ đạc, bang hội (${fmt(d.guilds)}), bạn bè, sư đồ, gian hàng chợ,
          đơn nạp (${fmt(d.topups)}), nhật ký chat (${fmt(d.chat)} dòng), báo danh sự kiện, chủ thành, Minh Chủ, bảng xếp hạng, thống kê thuế, nhật ký hệ thống.</p>
        <p><b>Giữ lại ${d.keep.length} tài khoản quản trị</b> (nhân vật của họ được giữ nguyên, chỉ bỏ bang / bạn bè / sư đồ):</p>
        <table><tr><th>Tài khoản</th><th>Nhân vật</th><th></th></tr>${d.keep.map(k => `<tr><td>${esc(k.email)}</td><td>${esc(k.name)}</td><td>${k.owner ? '👑 Chủ server' : 'GM'}</td></tr>`).join('')}</table>
        <p class="muted small">Cũng giữ: tài khoản đăng nhập trang quản trị, cấu hình máy chủ, cửa hàng NPC, tỉ lệ cường hoá, tài khoản nhận nạp tiền, gift code (đặt lại danh sách người đã nhận).
          Máy chủ tự ghi một bản sao lưu ra file trên VPS trước khi xoá, sau đó tự khởi động lại (mất khoảng 10–20 giây).</p>
        ${d.owner ? `<div class="row" style="margin:10px 0"><a class="btn" href="/api/admin/backup" id="lr-dl">⬇️ Tải bản sao lưu về máy trước (khuyên dùng)</a></div>
        <div class="row"><label>Gõ <b>XOA HET</b> để xác nhận<input id="lr-confirm" placeholder="XOA HET" autocomplete="off"></label><button class="btn danger" id="lr-go">🗑️ Xoá toàn bộ & khởi động lại</button></div>`
        : '<p class="err">Chỉ chủ server (tài khoản Google) mới được thực hiện.</p>'}</div>`;
      const dl = $('lr-dl');
      if (dl) dl.onclick = async e => {   // tải kèm mã đăng nhập quản trị
        e.preventDefault();
        const r = await fetch('/api/admin/backup', { headers: { Authorization: 'Bearer ' + token } });
        if (!r.ok) return toast('Không tải được bản sao lưu', true);
        const blob = await r.blob(), a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = 'volam-backup-' + new Date().toISOString().slice(0, 10) + '.json'; a.click();
        toast('Đã tải bản sao lưu');
      };
      const go = $('lr-go');
      if (go) go.onclick = async () => {
        if ($('lr-confirm').value.trim() !== 'XOA HET') return toast('Gõ đúng XOA HET để xác nhận', true);
        if (!confirm(`XOÁ VĨNH VIỄN ${d.remove} tài khoản người chơi và mọi dữ liệu liên quan?\nKhông thể hoàn tác (chỉ khôi phục được từ bản sao lưu).`)) return;
        const r = await run(() => api('/launch-reset', { confirm: 'XOA HET' }));
        if (r) { el.innerHTML = `<div class="card"><h3>✅ Đã xoá ${fmt(r.removed)} tài khoản, giữ ${fmt(r.kept)} tài khoản quản trị</h3><p>Bản sao lưu trên VPS: <code>${esc(r.backup)}</code></p><p>Máy chủ đang khởi động lại, đợi khoảng 20 giây rồi bấm Làm mới.</p></div>`; }
      };
    },
    async cleanup(el) {
      const days = +($('cl-days') && $('cl-days').value) || 180;
      const d = await api('/cleanup?days=' + days);
      const la = d.lastAuto;
      el.innerHTML = `<div class="card"><h3>Tổng quan</h3><p>${fmt(d.users)} tài khoản · ${fmt(d.logs)} dòng nhật ký hệ thống · ${fmt(d.chatLogs)} dòng chat.</p>
          <p class="small muted">Tài khoản chủ server, quản trị viên và người đang online không bao giờ bị xoá. Xoá tài khoản là <b>không hoàn tác được</b> (mất cả nhân vật, đồ, gian hàng).</p></div>
        <div class="card"><h3>📜 Dọn nhật ký</h3><div class="row"><label>Giữ lại<select id="cl-logdays"><option value="0">Xoá hết</option><option value="7">7 ngày gần nhất</option><option value="30" selected>30 ngày gần nhất</option><option value="90">90 ngày gần nhất</option></select></label>
          <button class="btn danger" id="cl-logs">Dọn nhật ký hệ thống</button><button class="btn danger" id="cl-chat">Dọn nhật ký chat</button></div></div>
        <div class="card"><h3>👤 Tài khoản không có nhân vật</h3><p><b>${fmt(d.nochar)}</b> tài khoản tạo hơn 7 ngày mà chưa từng tạo nhân vật.</p><button class="btn danger" id="cl-nochar">Xoá tài khoản không có nhân vật (tạo hơn 1 ngày)</button></div>
        <div class="card"><h3>💤 Tài khoản lâu không online</h3><div class="row"><label>Không online từ<input id="cl-days" type="number" min="7" value="${d.days}" style="width:90px"> ngày</label><button class="btn" id="cl-count">Đếm lại</button></div>
          <p><b>${fmt(d.inactive)}</b> tài khoản không online từ ${d.days} ngày trở lên.</p><button class="btn danger" id="cl-inactive">Xoá các tài khoản này</button></div>
        <div class="card"><h3>⏰ Tự động dọn mỗi ngày (04:07)</h3><div class="row"><label>Tự xoá tài khoản không online quá<input id="cl-auto" type="number" min="0" value="${d.autoCleanDays}" style="width:90px"> ngày</label><button class="btn ok" id="cl-auto-save">Lưu</button></div>
          <p class="small muted">0 = tắt. Mặc định 180 ngày (6 tháng). Cùng lúc đó tự xoá tài khoản tạo hơn 7 ngày chưa có nhân vật và chat cũ hơn 30 ngày.</p>
          ${la ? `<p class="small">Lần tự dọn gần nhất: ${dt(la.at)} – xoá ${la.inactive} tài khoản không online, ${la.nochar} tài khoản không có nhân vật, ${la.chat} dòng chat.</p>` : '<p class="small muted">Chưa chạy lần nào.</p>'}</div>`;
      const go = async (body, q) => { if (!confirm(q)) return; const r = await run(() => api('/cleanup', body)); if (r) { toast(`Đã xoá ${fmt(r.n || 0)} mục`); show('cleanup'); } };
      $('cl-logs').onclick = () => go({ what: 'logs', days: +$('cl-logdays').value }, 'Dọn nhật ký hệ thống?');
      $('cl-chat').onclick = () => go({ what: 'chat', days: +$('cl-logdays').value }, 'Dọn nhật ký chat?');
      $('cl-nochar').onclick = () => go({ what: 'nochar' }, `Xoá ${d.nochar}+ tài khoản không có nhân vật? Không hoàn tác được.`);
      $('cl-inactive').onclick = () => go({ what: 'inactive', days: +$('cl-days').value }, `Xoá ${d.inactive} tài khoản không online từ ${$('cl-days').value} ngày? Không hoàn tác được.`);
      $('cl-count').onclick = () => show('cleanup');
      $('cl-auto-save').onclick = async () => { const r = await run(() => api('/cleanup', { what: 'auto', days: +$('cl-auto').value })); if (r) { toast('Đã lưu'); show('cleanup'); } };
    },

    async comu(el) {
      let day = '';
      const hm = t => t ? new Date(t).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' }) : '';
      el.innerHTML = `<div class="card"><h3>🎁 Tặng lượt vào Cổ Mộ</h3>
        <div class="row"><label style="flex:1">Tên nhân vật<input id="cm-name"></label><label>Số lượt<input id="cm-n" type="number" min="1" max="10" value="1" style="width:70px"></label><button class="btn primary" id="cm-give">Tặng</button></div>
        <p class="small muted">Lượt tặng không tính vào lượt mỗi ngày. Người chơi (cấp 10+) tự luyện công ở bãi luyện khu thường sẽ gặp lối vào trong vòng 1 phút (không áp dụng ở Khu VIP, trong thành, lúc đang dùng Vé Treo Máy). Đang offline thì gặp khi vào game ra bãi.</p></div>
        <div class="card" id="cm-out"></div>`;
      const load = async () => {
        const d = await api('/comu' + (day ? '?day=' + day : ''));
        day = d.day;
        const dur = x => x.out ? Math.max(1, Math.round((x.out - x.t) / 60000)) + ' phút' : '';
        const st = x => x.skip ? '<span class="tag off">Bỏ qua</span>' : x.out ? '<span class="tag">Đã ra</span>' : (d.day === d.today && d.now - x.t < 31 * 60000 ? '<span class="tag on">Đang trong</span>' : '<span class="tag off">Không rõ giờ ra</span>');
        const went = d.list.filter(x => !x.skip && !x.miss);
        $('cm-out').innerHTML = `<div class="row"><label>Ngày<select id="cm-day">${[...new Set([d.today, ...d.days])].map(x => `<option ${x === d.day ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
          <div class="small" style="align-self:end">${went.length} lượt vào · ${new Set(went.map(x => x.name)).size} người · ${d.list.filter(x => x.skip).length} lượt bỏ qua${d.inside.length ? ` · <b>Đang trong Cổ Mộ:</b> ${d.inside.map(x => esc(x.name)).join(', ')}` : ''}</div></div>
          ${d.lost && d.lost.length ? `<div class="card" style="border-color:#d4a017;margin:8px 0"><h4 style="margin:0 0 6px">⚠ Có thể đã mất lượt (${d.lost.length} người) – bấm Đền để tặng lại 1 lượt</h4>
            <table><tr><th>Nhân vật</th><th>Cấp</th><th>Lúc vào</th><th>Lý do</th><th></th></tr>${d.lost.map(x => `<tr><td data-l="Nhân vật"><b>${esc(x.name)}</b></td><td data-l="Cấp">${x.lv}</td><td data-l="Lúc vào">${hm(x.at)}</td><td data-l="Lý do" class="small">${esc(x.why)}</td><td><button class="btn small primary" data-cmgive="${esc(x.name)}">🎁 Đền 1 lượt</button></td></tr>`).join('')}</table></div>` : '<p class="small muted">Không thấy ai mất lượt trong ngày này.</p>'}
          ${d.gifts.length ? `<p class="small">Lượt tặng chưa dùng: ${d.gifts.map(g => `<b>${esc(g.name)}</b> (${g.n})`).join(', ')}</p>` : ''}
          <table><tr><th>Nhân vật</th><th>Trạng thái</th><th>Cấp</th><th>Vào lúc</th><th>Ra lúc</th><th>Thời gian</th><th>Bãi luyện</th><th>Quái hạ</th><th>Nguồn</th></tr>
          ${d.list.filter(x => !x.miss).map(x => `<tr><td data-l="Nhân vật"><b>${esc(x.name)}</b></td><td data-l="Trạng thái">${st(x)}</td><td data-l="Cấp">${x.lv}</td><td data-l="Vào">${hm(x.t)}</td><td data-l="Ra">${hm(x.out)}</td><td data-l="Thời gian">${dur(x)}</td><td data-l="Bãi">${esc(x.map || '')}</td><td data-l="Quái">${x.out && !x.skip ? x.kills | 0 : ''}</td><td data-l="Nguồn">${x.gift ? '🎁 Admin tặng' : 'Hằng ngày'}</td></tr>`).join('') || '<tr><td colspan="9" class="muted">Chưa ai vào Cổ Mộ ngày này</td></tr>'}</table>
          ${d.list.some(x => x.miss) ? `<h4 style="margin:12px 0 4px">⏰ Bảng mời đã hiện nhưng KHÔNG bấm Vào trong 3 phút – đã MẤT LƯỢT hôm đó</h4>
          <table><tr><th>Nhân vật</th><th>Số lần hiện</th><th>Lần đầu</th><th>Lần cuối</th><th>Cấp</th></tr>${Object.values(d.list.filter(x => x.miss).reduce((g, x) => { const o = g[x.uid] || (g[x.uid] = Object.assign({}, x, { n: 0, t: x.t, out: x.out || x.t })); o.n += x.n || 1; o.t = Math.min(o.t, x.t); o.out = Math.max(o.out, x.out || x.t); return g; }, {})).map(x => `<tr><td data-l="Nhân vật"><b>${esc(x.name)}</b></td><td data-l="Số lần">${x.n || 1} lần</td><td data-l="Lần đầu">${hm(x.t)}</td><td data-l="Lần cuối">${hm(x.out)}</td><td data-l="Cấp">${x.lv}</td></tr>`).join('')}</table>` : ''}`;
        $('cm-day').onchange = e => { day = e.target.value; load(); };
        document.querySelectorAll('[data-cmgive]').forEach(b => b.onclick = async () => { if (!confirm(`Đền 1 lượt Cổ Mộ cho ${b.dataset.cmgive}?`)) return; await run(async () => { const r = await api('/comu/gift', { name: b.dataset.cmgive, n: 1 }); toast(`Đã đền ${r.name}: còn ${r.left} lượt tặng`); }); load(); });
      };
      $('cm-give').onclick = async () => {
        const name = $('cm-name').value.trim(); if (!name) return;
        await run(async () => { const r = await api('/comu/gift', { name, n: +$('cm-n').value || 1 }); toast(`Đã tặng ${r.name}: còn ${r.left} lượt tặng${r.online ? ' (đang online)' : ' (offline)'}`); });
        load();
      };
      await load();
    },

    async logs(el) {
      el.innerHTML = `<div class="card"><div class="row"><label>Loại<select id="lg-t"><option value="">Tất cả</option><option value="admin">Quản trị</option><option value="security">Bảo mật</option><option value="user">Người dùng</option><option value="drop">Rơi đồ VIP</option><option value="boss">Boss</option><option value="event">Sự kiện</option><option value="guild">Bang hội</option><option value="giftcode">Gift code</option></select></label></div></div><div class="card" id="lg-list"></div>`;
      const load = async () => {
        const l = await api('/logs?type=' + $('lg-t').value);
        $('lg-list').innerHTML = `<table><tr><th>Thời gian</th><th>Loại</th><th>Nội dung</th></tr>${l.map(x => `<tr><td class="small">${dt(x.t)}</td><td><span class="tag off">${esc(x.type)}</span></td><td>${esc(x.text)}</td></tr>`).join('')}</table>`;
      };
      $('lg-t').onchange = load;
      await load();
    },

    async account(el) {
      const cfg = await api('/config');
      const ownerCard = `<div class="card" style="max-width:560px"><h3>👑 Quyền chủ server</h3>
        <div class="small">Đang đăng nhập: <b>${esc(WHO.name)}</b> ${WHO.owner ? '(chủ server – toàn quyền)' : '(admin bằng mật khẩu)'}</div>
        <p class="small muted">Chủ server là tài khoản Google đặt trong biến ADMIN_EMAILS (mặc định nguyendung.itcv@gmail.com). Trong game gõ <b>/admin</b> để mở trang này, <b>/help</b> để xem lệnh.</p>
        <label style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" id="dpa" ${cfg.disablePasswordAdmin ? 'checked' : ''} ${WHO.owner ? '' : 'disabled'}> Tắt đăng nhập admin bằng mật khẩu (zoker941) – chỉ chủ server mới vào được</label>
        ${WHO.owner ? '' : '<p class="small err">Chỉ chủ server mới thay đổi được mục này.</p>'}</div>`;
      if (WHO.owner) { el.innerHTML = ownerCard; $('dpa').onchange = e => run(() => api('/config', { disablePasswordAdmin: e.target.checked }), e.target.checked ? 'Đã tắt đăng nhập bằng mật khẩu' : 'Đã bật lại đăng nhập bằng mật khẩu'); return; }
      el.innerHTML = ownerCard + `<div class="card" style="max-width:420px"><h3>Đổi mật khẩu quản trị</h3>
        <label>Mật khẩu hiện tại<input id="pw-old" type="password"></label><br><label>Mật khẩu mới<input id="pw-new" type="password"></label><br><label>Nhập lại mật khẩu mới<input id="pw-new2" type="password"></label><br>
        <button class="btn primary" id="pw-save">Đổi mật khẩu</button></div>`;
      $('pw-save').onclick = () => {
        if ($('pw-new').value !== $('pw-new2').value) return toast('Mật khẩu nhập lại không khớp', true);
        run(() => api('/password', { oldPassword: $('pw-old').value, newPassword: $('pw-new').value }), 'Đã đổi mật khẩu');
      };
    }
  };

  async function getItems() { if (!itemsCache) itemsCache = await api('/items'); return itemsCache; }
  // ---- icon vật phẩm lấy từ bộ icon của game (/assets/icons.png + icons.json), cùng cách chọn ô như máy khách ----
  let ICONS = null;
  const GEAR_ICON = new Set(['weapon', 'w_sword', 'w_saber', 'w_staff', 'w_mace', 'w_dart', 'w_dual', 'w_glove', 'w_talisman', 'helmet', 'armor', 'boots', 'ring', 'amulet', 'gloves', 'pants', 'cloak']);
  async function loadIcons() {
    if (ICONS) return ICONS;
    const [j, im] = await Promise.all([fetch('/assets/icons.json').then(r => r.json()), new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = '/assets/icons.png'; })]);
    return (ICONS = { j, im, cache: {} });
  }
  function iconSrc(it) {
    if (!ICONS || !it) return '';
    let key = it.icon;
    if (GEAR_ICON.has(it.icon)) key = it.icon + ':' + (it.tier >= 4 ? 2 : it.tier >= 2 ? 1 : 0) + ':' + (it.rarity || 'common');
    if (ICONS.cache[key] != null) return ICONS.cache[key];
    const i = ICONS.j.i[key];
    if (i == null) return (ICONS.cache[key] = '');
    const n = ICONS.j.size, cols = ICONS.j.cols, c = document.createElement('canvas'); c.width = c.height = n;
    c.getContext('2d').drawImage(ICONS.im, (i % cols) * n, Math.floor(i / cols) * n, n, n, 0, 0, n, n);
    return (ICONS.cache[key] = c.toDataURL());
  }
  const RCOL = { common: '#d0d0d0', rare: '#4fa3ff', epic: '#c060ff', legendary: '#ff9b2f', divine: '#ff3a3a' };
  const STN = { atk: 'Tấn công', def: 'Phòng thủ', hp: 'Sinh lực', mp: 'Nội lực', crit: 'Chí mạng', spd: 'Tốc độ' };
  const iconImg = (it, sz = 32) => { const s = iconSrc(it); return s ? `<img src="${s}" width="${sz}" height="${sz}" class="ic" alt="">` : `<span class="ic ph" style="width:${sz}px;height:${sz}px"></span>`; };
  function itemCard(it) {
    if (!it) return '';
    const st = it.stats ? Object.entries(it.stats).map(([k, v]) => `<div>${STN[k] || k}: +${v}${k === 'crit' ? '%' : ''}</div>`).join('') : '';
    return `<div class="itemcard">${iconImg(it, 64)}<div><b style="color:${RCOL[it.rarity] || '#fff'}">${esc(it.name)}</b><div class="small muted">${esc(it.id)} · ${RN[it.rarity] || 'Thường'}${it.lv ? ' · Cấp ' + it.lv : ''}${it.slot ? ' · ' + esc(it.slot) : ''} · Giá gốc ${fmt(it.price)} lượng</div>${st ? `<div class="small">${st}</div>` : ''}${it.desc ? `<div class="small muted">${esc(it.desc)}</div>` : ''}</div></div>`;
  }
  async function getMaps() { if (!mapsCache) mapsCache = await api('/maps'); return mapsCache; }
  const RN = { common: 'Thường', rare: 'Hiếm', epic: 'VIP', legendary: 'Truyền Kỳ', divine: 'Thần Binh' };
  const EL_NAME = { kim: 'Kim (tấn công)', moc: 'Mộc (sinh lực)', thuy: 'Thủy (nội lực, thủ)', hoa: 'Hỏa (chí mạng)', tho: 'Thổ (phòng thủ)' };
  const GEM_SOCK = { legendary: 3, divine: 5, perfect: 6 };
  const GEM_OPTS = [['ruby', 'Hồng Ngọc (công)'], ['emerald', 'Lục Bảo (máu)'], ['sapphire', 'Lam Ngọc (nội lực, thủ)'], ['topaz', 'Hoàng Ngọc (thủ)'], ['amethyst', 'Tử Tinh (chí mạng)']]
    .map(([t, n]) => `<optgroup label="${n}">${['Sơ', 'Trung', 'Thượng', 'Cực', 'Thần'].map((L, i) => `<option value="gem_${t}_${i + 1}">${n.split(' (')[0]} ${L} (cấp ${i + 1})</option>`).join('')}</optgroup>`).join('');
  function itemOptions(items) { return items.map(i => `<option value="${i.id}">${esc(i.name)} [${RN[i.rarity]}] Lv${i.lv}</option>`).join(''); }
  // ô tìm vật phẩm phía trên danh sách chọn: gõ không dấu được, tìm theo tên, mã, độ hiếm, cấp ("lv40")
  const fold = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  function itemSearchHtml(selId) { return `<input id="${selId}-q" type="search" placeholder="🔍 Tìm vật phẩm (VD: kiem than, ngoc boi, lv40, hiem)…" autocomplete="off" style="margin-bottom:4px"><span class="small muted" id="${selId}-n"></span>`; }
  function bindItemSearch(selId, items) {
    const q = $(selId + '-q'), sel = $(selId), n = $(selId + '-n');
    if (!q || !sel) return;
    // mỗi từ gõ vào phải khớp đầu một từ của vật phẩm; khớp trọn từ được xếp lên trước ("than" → Thần trước Thanh)
    const keys = new Map(items.map(i => [i.id, fold(`${i.name} ${i.id.replace(/_/g, ' ')} ${i.id} ${RN[i.rarity]} lv${i.lv}`).split(/\s+/)]));
    const score = (toks, words) => { let sc = 0; for (const w of words) { if (toks.includes(w)) sc += 2; else if (toks.some(t => t.startsWith(w))) sc += 1; else return -1; } return sc; };
    q.oninput = () => {
      const words = fold(q.value).split(/\s+/).filter(Boolean);
      const list = !words.length ? items : items.map((i, k) => [i, score(keys.get(i.id), words), k]).filter(x => x[1] >= 0).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(x => x[0]);
      sel.innerHTML = list.length ? itemOptions(list) : '<option value="">— Không tìm thấy —</option>';
      n.textContent = words.length ? `${list.length} kết quả` : '';
    };
    q.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); sel.focus(); } };
  }
  function rewardStr(r, items) {
    const p = [];
    if (r.gold) p.push(fmt(r.gold) + ' lượng'); if (r.knb) p.push(r.knb + ' KNB'); if (r.exp) p.push(fmt(r.exp) + ' KN');
    for (const [id, q] of r.items || []) { const it = items.find(x => x.id === id); p.push(`${it ? it.name : id} x${q}`); }
    return esc(p.join(', ')) || '-';
  }

  async function userDetail(id, reload) {
    const [u, items, maps] = await Promise.all([api('/users/' + id), getItems(), getMaps()]);
    const c = u.full;
    const itemName = iid => { const it = items.find(x => x.id === iid); return it ? `<span class="r-${it.rarity}">${esc(it.name)}</span>` : iid; };
    openModal(`${c ? c.name : '(Chưa tạo nhân vật)'} · ${u.email}`, `
      <div class="small muted">ID: ${u.id} · Tên Google: ${esc(u.gname)} · Tạo: ${dt(u.createdAt)} · Đăng nhập: ${dt(u.lastLogin)}</div>
      <div style="margin:6px 0">${u.online ? '<span class="tag on">Online</span>' : '<span class="tag off">Offline</span>'} ${u.banned ? `<span class="tag ban">Khóa: ${esc(u.banReason)}</span>` : ''} ${u.muted ? '<span class="tag mute">Cấm chat</span>' : ''} ${u.isGM ? '<span class="tag gm">GM</span>' : ''}${u.panel ? ' <span class="tag gm">🛡️ Quản trị trang</span>' : ''} ${u.tradeLock ? '<span class="tag ban">🔒 Khoá GD</span>' : ''} ${u.tester ? '<span class="tag tester">🧪 Tester</span>' : ''} ${u.streamer ? '<span class="tag tester" style="background:#5a1450;color:#ffb0f0">🎥 Streamer</span>' : ''}</div>
      ${c ? `<div class="card"><h3>Chỉnh sửa nhân vật (${esc(u.character.clsName)})</h3><div class="row">
        <label>Tên<input id="e-name" value="${esc(c.name)}" style="width:130px"></label><label>Cấp<input id="e-level" type="number" value="${c.level}" style="width:80px"></label>
        <label>Ngân lượng<input id="e-gold" type="number" value="${c.gold}" style="width:120px"></label><label>Nguyên bảo<input id="e-knb" type="number" value="${c.knb}" style="width:100px"></label>
        <label>+ Kinh nghiệm<input id="e-exp" type="number" value="0" style="width:110px"></label><label title="Người chơi tự cộng trong bảng Nhân vật. Số âm để thu lại.">+ Điểm tiềm năng (đã tặng ${c.attrBonus | 0})<input id="e-attr" type="number" value="0" style="width:90px"></label><label title="Người chơi tự cộng trong bảng Võ Công. Số âm để thu lại.">+ Điểm võ học (đã tặng ${c.spBonus | 0})<input id="e-sp" type="number" value="0" style="width:90px"></label><button class="btn primary" id="e-save">Lưu</button>${u.online ? '<button class="btn" id="e-heal">Hồi đầy máu</button>' : ''}</div>
        <div class="small muted" style="margin-top:6px">Bản đồ: ${esc(c.map)} · Lực chiến: ${fmt(c.power)} · Quái: ${fmt(c.kills)} · PK: ${fmt(c.pvpKills)} · Boss: ${fmt(c.bossKills)} · Chết: ${fmt(c.deaths)} · Thời gian chơi: ${Math.round((c.playTime || 0) / 60)} phút</div></div>
      <div class="card"><h3>Tặng vật phẩm</h3><div class="row"><label style="flex:1">Vật phẩm${itemSearchHtml('e-item')}<select id="e-item">${itemOptions(items)}</select></label><label>SL<input id="e-qty" type="number" value="1" style="width:70px"></label><label>Cường hóa<input id="e-plus" type="number" value="0" min="0" max="15" style="width:70px"></label><button class="btn ok" id="e-give">Tặng</button></div><div id="e-eqopt"></div></div>
      <div class="card"><h3>Trang bị</h3><div class="items">${Object.entries(c.equip).map(([s, e]) => e ? `<span class="item">${itemName(e.id)}${e.plus ? ' +' + e.plus : ''} <a data-rmslot="${s}" style="cursor:pointer" title="Xóa">✕</a></span>` : '').join('') || '<span class="muted">Không</span>'}</div>
        <h3 style="margin-top:10px">Túi đồ (${c.inv.length}/${48 + Math.min(48, c.invExtra | 0)})</h3><div class="items">${c.inv.map(s => `<span class="item">${itemName(s.id)}${s.plus ? ' +' + s.plus : ''}${s.qty > 1 ? ' x' + s.qty : ''} <a data-rm="${s.uid}" style="cursor:pointer" title="Xóa">✕</a></span>`).join('') || '<span class="muted">Trống</span>'}</div></div>
      <div class="card"><h3>Dịch chuyển</h3><div class="row"><select id="e-map">${maps.map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select><button class="btn" id="e-tp">Dịch chuyển</button></div></div>` : ''}
      <div class="card"><h3>Quản lý tài khoản</h3><div class="row">
        ${u.username ? `<label>Mật khẩu mới cho "${esc(u.username)}"<input id="e-newpass" type="text" placeholder="tối thiểu 6 ký tự"></label><button class="btn" id="e-resetpass">Đặt lại mật khẩu</button>` : ''}
        <label>Lý do khóa<input id="e-reason" value="${esc(u.banReason)}"></label>${u.banned ? '<button class="btn ok" id="e-unban">Mở khóa</button>' : '<button class="btn danger" id="e-ban">Khóa tài khoản</button>'}
        <label>Cấm chat (phút, 0 = bỏ)<input id="e-mute" type="number" value="60" style="width:100px"></label><button class="btn" id="e-mutebtn">Áp dụng</button>
        ${u.online ? '<button class="btn" id="e-kick">Kick</button>' : ''}
        <button class="btn" id="e-tradelock" title="Khoá giao dịch: không giao dịch với người khác, không mua bán ở chợ, không góp quỹ bang">${u.tradeLock ? '🔓 Mở khoá giao dịch' : '🔒 Khoá giao dịch'}</button>
        <button class="btn" id="e-gm">${u.isGM ? 'Bỏ quyền GM' : 'Cấp quyền GM'}</button>
        ${WHO.owner ? `<button class="btn" id="e-panel" title="Vào trang quản trị từ trong game (gõ /admin), quyền ngang admin mật khẩu: không duyệt nạp, không reset máy chủ">${u.panel ? '🛡️ Gỡ quyền Quản trị trang' : '🛡️ Cấp quyền Quản trị trang'}</button>` : ''}
        <button class="btn" id="e-tester" title="Tester: vào game được cả khi máy chủ bảo trì, có danh hiệu 【Tester】 hiệu ứng riêng">${u.tester ? '🧪 Bỏ Tester' : '🧪 Cấp quyền Tester'}</button>
        <button class="btn" id="e-streamer" title="Streamer: danh hiệu 【Streamer】, chữ quảng bá volam2d.com luôn hiện trên màn hình, không vào bảng xếp hạng. Lần đầu nhận cấp 99 + full Truyền Kỳ + 1000 Huyền Tinh + 200 triệu lượng + 100.000 Nguyên Bảo">${u.streamer ? '🎥 Bỏ Streamer' : '🎥 Chọn làm Streamer'}</button></div>
        <div class="row" style="margin-top:10px">${c ? '<button class="btn danger" id="e-reset">Xóa nhân vật</button>' : ''}<button class="btn danger" id="e-del">Xóa tài khoản</button></div></div>
      <div class="card"><h3>🔗 Tài khoản liên quan (chống clone)</h3><div id="e-linked" class="small muted">Đang tải…</div></div>`);
    api('/users/' + id + '/linked').then(L => {
      const box = $('e-linked'); if (!box) return;
      const strong = L.list.filter(x => x.strong).length;
      box.innerHTML = `<div class="small muted" style="margin-bottom:6px">Thiết bị đã ghi: ${L.devs} mã · ${L.fps} vân tay máy${L.devBanned ? ' · <span class="tag ban">Thiết bị đang bị khoá</span>' : ''}. <b>Cùng thiết bị / vân tay</b> gần như chắc chắn là cùng một người; <b>cùng IP</b> có thể chỉ là chung wifi / nhà mạng.</div>
        ${L.list.length ? `<table><tr><th>Nhân vật</th><th>Cấp</th><th>Tài khoản</th><th>Liên quan</th><th>Đăng nhập</th><th>Trạng thái</th><th></th></tr>${L.list.map(x => `<tr><td><b>${esc(x.character ? x.character.name : '—')}</b></td><td>${x.character ? x.character.level : ''}</td><td class="small">${esc(x.email)}</td>
          <td>${x.why.map(w => `<span class="tag ${w === 'cùng IP' ? 'off' : 'ban'}">${w}</span>`).join(' ')}</td><td class="small">${dt(x.lastLogin)}</td><td>${x.online ? '<span class="tag on">Online</span>' : ''} ${x.banned ? '<span class="tag ban">Khóa</span>' : ''}</td><td><button class="btn small" data-lu="${x.id}">Chi tiết</button></td></tr>`).join('')}</table>` : '<p class="muted">Không có tài khoản nào dùng chung thiết bị / IP.</p>'}
        <div class="row" style="margin-top:8px">${L.devBanned ? '<button class="btn ok" id="e-devunban">Mở khoá thiết bị</button>' : `<button class="btn danger" id="e-devban">🚫 Khoá thiết bị này</button>${strong ? `<button class="btn danger" id="e-devbanall">🚫 Khoá thiết bị + ${strong} tài khoản cùng thiết bị</button>` : ''}`}</div>
        <div class="small muted">Khoá thiết bị: khoá tài khoản này và chặn máy đó tạo / đăng nhập tài khoản (kể cả đổi IP, xoá dữ liệu trình duyệt). Lý do lấy ở ô "Lý do khóa" phía trên.</div>`;
      box.querySelectorAll('[data-lu]').forEach(b => b.onclick = () => userDetail(b.dataset.lu, reload));
      const on2 = (bid, fn) => { const b = $(bid); if (b) b.onclick = fn; };
      on2('e-devban', async () => { if (confirm('Khoá thiết bị và tài khoản này?')) { await run(() => api(`/users/${id}/banDevice`, { reason: $('e-reason').value || 'Tạo nhiều tài khoản (clone)' }), 'Đã khoá thiết bị'); again(); } });
      on2('e-devbanall', async () => { if (confirm(`Khoá thiết bị và ${strong + 1} tài khoản dùng chung thiết bị?`)) { await run(() => api(`/users/${id}/banDevice`, { all: true, reason: $('e-reason').value || 'Tạo nhiều tài khoản (clone)' }), 'Đã khoá thiết bị và các tài khoản clone'); again(); } });
      on2('e-devunban', async () => { await run(() => api(`/users/${id}/banDevice`, { unban: true }), 'Đã mở khoá thiết bị'); again(); });
    }).catch(() => { const box = $('e-linked'); if (box) box.textContent = 'Không tải được'; });
    const again = async () => { await userDetail(id, reload); reload && reload(); };
    const on = (bid, fn) => { const b = $(bid); if (b) b.onclick = fn; };
    on('e-save', async () => { await run(() => api(`/users/${id}/update`, { name: $('e-name').value, level: +$('e-level').value, gold: +$('e-gold').value, knb: +$('e-knb').value, addExp: +$('e-exp').value || 0, addAttr: +$('e-attr').value || 0, addSp: +$('e-sp').value || 0 }), 'Đã lưu'); again(); });
    on('e-heal', () => run(() => api(`/users/${id}/update`, { heal: true }), 'Đã hồi máu'));
    bindItemSearch('e-item', items);
    // trang bị: chọn sẵn ngũ hành, hệ Nội / Ngoại công, đá khảm (số ô theo số lỗ của phẩm)
    const eqOpt = () => {
      const it = items.find(i => i.id === $('e-item').value), box = $('e-eqopt'); if (!box) return;
      if (!it || it.type !== 'equip') { box.innerHTML = ''; return; }
      const n = GEM_SOCK[it.rarity] | 0;
      box.innerHTML = `<div class="row" style="margin-top:6px;flex-wrap:wrap;gap:6px"><label>Ngũ hành<select id="e-el"><option value="">Ngẫu nhiên</option>${Object.entries(EL_NAME).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
        <label>Hệ<select id="e-br"><option value="">Ngẫu nhiên</option><option value="ngoai">Ngoại công</option><option value="noi">Nội công</option></select></label></div>
        ${n ? `<div class="small muted" style="margin-top:6px">Khảm đá (${n} lỗ${it.rarity === 'perfect' ? ', mỗi loại tối đa 2 viên' : ', mỗi loại tối đa 1 viên'}):</div><div class="row" style="flex-wrap:wrap;gap:6px">${Array.from({ length: n }, (_, i) => `<select class="e-gem" title="Lỗ ${i + 1}"><option value="">Lỗ ${i + 1}: trống</option>${GEM_OPTS}</select>`).join('')}</div>` : '<div class="small muted" style="margin-top:6px">Phẩm này không có lỗ khảm.</div>'}`;
    };
    { const sel = $('e-item'); if (sel) { sel.addEventListener('change', eqOpt); const q = $('e-item-q'); if (q) q.addEventListener('input', () => setTimeout(eqOpt, 0)); eqOpt(); } }
    on('e-give', async () => {
      if (!$('e-item').value) return toast('Chưa chọn vật phẩm');
      const body = { itemId: $('e-item').value, qty: +$('e-qty').value, plus: +$('e-plus').value };
      if ($('e-el')) { body.el = $('e-el').value || undefined; body.br = $('e-br').value || undefined; body.gems = [...document.querySelectorAll('.e-gem')].map(x => x.value).filter(Boolean); }
      await run(() => api(`/users/${id}/give`, body), 'Đã tặng'); again(); });
    on('e-tp', () => run(() => api(`/users/${id}/teleport`, { map: $('e-map').value }), 'Đã dịch chuyển'));
    on('e-ban', async () => { if (confirm('Khóa tài khoản này?')) { await run(() => api(`/users/${id}/ban`, { banned: true, reason: $('e-reason').value }), 'Đã khóa'); again(); } });
    on('e-unban', async () => { await run(() => api(`/users/${id}/ban`, { banned: false }), 'Đã mở khóa'); again(); });
    on('e-resetpass', async () => { await run(() => api(`/users/${id}/reset-password`, { password: $('e-newpass').value }), 'Đã đặt lại mật khẩu'); });
    on('e-mutebtn', async () => { await run(() => api(`/users/${id}/mute`, { minutes: +$('e-mute').value }), 'Đã áp dụng'); again(); });
    on('e-kick', async () => { await run(() => api(`/users/${id}/kick`, {}), 'Đã kick'); again(); });
    on('e-panel', async () => { if (!u.panel && !confirm(`Cấp quyền vào TRANG QUẢN TRỊ cho ${u.name || ''}?\nNgười này xem / sửa được người chơi, sự kiện, cửa hàng, cấu hình… (ngang admin mật khẩu; không duyệt nạp, không reset máy chủ).`)) return; await run(() => api(`/users/${id}/update`, { panel: !u.panel }), 'Đã cập nhật'); again(); });
    on('e-gm', async () => { await run(() => api(`/users/${id}/update`, { isGM: !u.isGM }), 'Đã cập nhật'); again(); });
    on('e-tradelock', async () => { await run(() => api(`/users/${id}/update`, { tradeLock: !u.tradeLock }), u.tradeLock ? 'Đã mở khoá giao dịch' : 'Đã khoá giao dịch'); again(); });
    on('e-streamer', async () => { if (!u.streamer && !confirm('Chọn người này làm Streamer? Lần đầu sẽ nhận cấp 99, full đồ Truyền Kỳ, 1000 Huyền Tinh Thạch, 200 triệu lượng, 100.000 Nguyên Bảo (đồ khoá).')) return; await run(() => api(`/users/${id}/update`, { streamer: !u.streamer }), u.streamer ? 'Đã bỏ Streamer' : 'Đã chọn làm Streamer'); again(); });
    on('e-tester', async () => { await run(() => api(`/users/${id}/update`, { tester: !u.tester }), u.tester ? 'Đã bỏ quyền Tester' : 'Đã cấp quyền Tester – vào được cả khi bảo trì'); again(); });
    on('e-reset', async () => { if (confirm('XÓA nhân vật? Không thể hoàn tác!')) { await run(() => api(`/users/${id}/reset-char`, {}), 'Đã xóa nhân vật'); again(); } });
    on('e-del', async () => { if (confirm('XÓA toàn bộ tài khoản? Không thể hoàn tác!')) { await run(() => api(`/users/${id}`, null, 'DELETE'), 'Đã xóa tài khoản'); closeModal(); reload && reload(); } });
    document.querySelectorAll('#m-body [data-rm]').forEach(a => a.onclick = async () => { await run(() => api(`/users/${id}/remove-item`, { uid: a.dataset.rm }), 'Đã xóa'); again(); });
    document.querySelectorAll('#m-body [data-rmslot]').forEach(a => a.onclick = async () => { await run(() => api(`/users/${id}/remove-item`, { slot: a.dataset.rmslot }), 'Đã xóa'); again(); });
  }

  if (token) start();
})();
