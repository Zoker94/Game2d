// API trang quản trị (admin panel). Mọi route /api/admin/* (trừ login) yêu cầu token quản trị.
const { ITEMS } = require('./data/items');
const { CLASSES } = require('./data/classes');
const { MAPS } = require('./data/maps');
const { BOSSES } = require('./data/monsters');
const { EVENT_INFO } = require('./game/features');
const U = require('./game/util');
const { isOwner } = require('./owner');
const REALM = require('./realm');

module.exports = function adminRoutes(app, { db, world, features, io, rateLimited }) {
  const SESSION_MS = 12 * 3600e3;

  function auth(req, res, next) {
    const t = (req.headers.authorization || '').replace('Bearer ', '');
    const s = db.data.adminSessions[t];
    if (!s || s.exp < Date.now()) return res.status(401).json({ error: 'Chưa đăng nhập quản trị' });
    if (s.userId) { // phiên mở từ trong game bằng tài khoản Google chủ server
      const u = db.data.users[s.userId];
      if (isOwner(u)) { req.admin = u.email; req.isOwner = true; }
      else if (u && u.panel && !u.banned) { req.admin = (u.character ? u.character.name : u.email) + ' (quản trị trang)'; req.isOwner = false; }   // người được chủ server cấp quyền Quản trị trang: ngang admin mật khẩu
      else return res.status(401).json({ error: 'Không có quyền quản trị' });
    } else {
      if (!db.data.admins[s.username] || db.data.config.disablePasswordAdmin) return res.status(401).json({ error: 'Chưa đăng nhập quản trị' });
      req.admin = s.username; req.isOwner = false;
    }
    next();
  }
  const act = (req, text) => db.log('admin', `[${req.admin}] ${text}`);

  app.post('/api/admin/login', (req, res) => {
    if (rateLimited('admin:' + req.ip, 10)) return res.status(429).json({ error: 'Đăng nhập sai quá nhiều lần, thử lại sau 1 phút' });
    if (db.data.config.disablePasswordAdmin) return res.status(403).json({ error: 'Đăng nhập quản trị bằng mật khẩu đã bị chủ server tắt. Hãy vào game bằng tài khoản Google chủ server và gõ /admin' });
    const { username, password } = req.body || {};
    const rec = db.data.admins[String(username || '')];
    if (!rec || !db.verifyPassword(String(password || ''), rec)) {
      db.log('security', `Đăng nhập quản trị thất bại: ${String(username).slice(0, 30)} từ ${req.ip}`);
      return res.status(401).json({ error: 'Sai tài khoản hoặc mật khẩu' });
    }
    const token = db.newToken();
    db.data.adminSessions[token] = { username, exp: Date.now() + SESSION_MS };
    db.log('admin', `${username} đăng nhập trang quản trị từ ${req.ip}`);
    db.markDirty();
    res.json({ token, username, owner: false });
  });

  app.get('/api/admin/whoami', auth, (req, res) => res.json({ name: req.admin, owner: req.isOwner, storage: db.usingDatabase ? 'postgres' : 'file' }));

  app.post('/api/admin/logout', auth, (req, res) => {
    delete db.data.adminSessions[(req.headers.authorization || '').replace('Bearer ', '')];
    res.json({ ok: true });
  });

  app.post('/api/admin/password', auth, (req, res) => {
    const { oldPassword, newPassword } = req.body || {};
    if (!db.verifyPassword(String(oldPassword || ''), db.data.admins[req.admin])) return res.status(400).json({ error: 'Mật khẩu cũ không đúng' });
    if (String(newPassword || '').length < 6) return res.status(400).json({ error: 'Mật khẩu mới tối thiểu 6 ký tự' });
    db.data.admins[req.admin] = db.hashPassword(String(newPassword));
    act(req, 'Đổi mật khẩu quản trị');
    db.markDirty();
    res.json({ ok: true });
  });

  // ----- Tổng quan -----
  app.get('/api/admin/stats', auth, (req, res) => {
    const users = Object.values(db.data.users);
    const chars = users.filter(u => u.character);
    const byClass = {};
    for (const u of chars) byClass[u.character.cls] = (byClass[u.character.cls] || 0) + 1;
    const byMap = {};
    for (const p of world.players.values()) byMap[p.mapId] = (byMap[p.mapId] || 0) + 1;
    const dayAgo = Date.now() - 86400e3;
    res.json({
      online: world.players.size, peakOnline: db.data.stats.peakOnline || 0, perf: world.perf && world.perf.last,
      users: users.length, characters: chars.length, banned: users.filter(u => u.banned).length,
      newToday: users.filter(u => u.createdAt > dayAgo).length, activeToday: users.filter(u => (u.lastLogin || 0) > dayAgo).length,
      guilds: Object.keys(db.data.guilds).length,
      totalGold: chars.reduce((s, u) => s + (u.character.gold || 0), 0),
      totalKnb: chars.reduce((s, u) => s + (u.character.knb || 0), 0),
      taxToday: (() => { const t = db.data.taxStats && db.data.taxStats.days[U.vnDay()]; return t ? (t.market || 0) + (t.trade || 0) : 0; })(),
      taxTotal: (db.data.taxStats && db.data.taxStats.total) || 0,
      avgLevel: chars.length ? +(chars.reduce((s, u) => s + u.character.level, 0) / chars.length).toFixed(1) : 0,
      byClass: Object.fromEntries(Object.entries(byClass).map(([k, v]) => [CLASSES[k].name, v])),
      byMap: Object.fromEntries(Object.entries(byMap).map(([k, v]) => [MAPS[k].name, v])),
      uptime: Math.round(process.uptime()), memory: Math.round(process.memoryUsage().rss / 1048576), storage: db.usingDatabase ? 'postgres' : 'file',
      events: features.eventsView()
    });
  });

  // ----- Người chơi -----
  const userRow = u => ({
    id: u.id, email: u.email || (u.username ? '(tài khoản) ' + u.username : ''), username: u.username || '', gname: u.name, createdAt: u.createdAt, lastLogin: u.lastLogin, banned: !!u.banned, banReason: u.banReason || '',
    muted: u.muted === true || (u.muted && u.muted > Date.now()) ? u.muted : false, isGM: !!u.isAdmin, panel: !!u.panel, tester: !!u.tester, streamer: !!u.streamer, tradeLock: !!u.tradeLock, online: world.players.has(u.id), cloneWarn: u.cloneWarn ? u.cloneWarn.n : 0,
    character: u.character ? { name: u.character.name, cls: u.character.cls, clsName: CLASSES[u.character.cls].name, level: u.character.level, gold: u.character.gold, knb: u.character.knb, map: u.character.map, power: u.character.power, kills: u.character.kills } : null
  });
  app.get('/api/admin/users', auth, (req, res) => {
    const q = String(req.query.q || '').toLowerCase();
    const filter = String(req.query.filter || '');
    let list = Object.values(db.data.users);
    if (q) list = list.filter(u => (u.email || '').toLowerCase().includes(q) || (u.username || '').toLowerCase().includes(q) || (u.name || '').toLowerCase().includes(q) || (u.character && u.character.name.toLowerCase().includes(q)) || u.id === q);
    if (filter === 'online') list = list.filter(u => world.players.has(u.id));
    if (filter === 'banned') list = list.filter(u => u.banned);
    // số tài khoản khác dùng chung thiết bị / vân tay máy (nghi clone)
    const idx = new Map();
    for (const x of Object.values(db.data.users)) for (const k of [...(x.devs || []).map(d => 'd' + d), ...(x.fps || []).map(f => 'f' + f)]) { let s = idx.get(k); if (!s) idx.set(k, s = new Set()); s.add(x.id); }
    const clones = u => { const s = new Set(); for (const k of [...(u.devs || []).map(d => 'd' + d), ...(u.fps || []).map(f => 'f' + f)]) for (const id of idx.get(k) || []) if (id !== u.id) s.add(id); return s.size; };
    if (filter === 'clone') list = list.filter(u => !isOwner(u) && (clones(u) >= 1 || u.cloneWarn));
    list.sort((a, b) => filter === 'clone' ? clones(b) - clones(a) : (b.lastLogin || 0) - (a.lastLogin || 0));
    res.json({ total: list.length, users: list.slice(0, 200).map(u => Object.assign(userRow(u), { clones: clones(u) })) });
  });
  app.get('/api/admin/users/:id', auth, (req, res) => {
    const u = db.data.users[req.params.id];
    if (!u) return res.status(404).json({ error: 'Không tìm thấy' });
    res.json({ ...userRow(u), full: u.character || null });
  });

  function withUser(req, res, fn) {
    const u = db.data.users[req.params.id];
    if (!u) return res.status(404).json({ error: 'Không tìm thấy người chơi' });
    const p = world.players.get(u.id);
    const r = fn(u, p);
    if (p) { world.recalc(p); p.dirtyMe = true; }
    db.markDirty();
    res.json(r || { ok: true, user: userRow(u) });
  }

  app.post('/api/admin/users/:id/update', auth, (req, res) => withUser(req, res, (u, p) => {
    const c = u.character;
    const b = req.body || {};
    if (c) {
      if (b.level != null) { c.level = U.clamp(b.level | 0, 1, U.MAX_LEVEL); c.exp = 0; }
      if (b.gold != null) c.gold = Math.max(0, Math.floor(+b.gold));
      if (b.knb != null) c.knb = Math.max(0, Math.floor(+b.knb));
      if (b.addGold) c.gold = Math.max(0, c.gold + Math.floor(+b.addGold));
      if (b.addKnb) c.knb = Math.max(0, c.knb + Math.floor(+b.addKnb));
      if (b.addExp && p) world.gainExp(p, +b.addExp, true); else if (b.addExp) c.exp += Math.floor(+b.addExp);
      if (b.name && b.name !== c.name) {
        const lower = String(b.name).toLowerCase();
        if (Object.values(db.data.users).some(x => x !== u && x.character && x.character.name.toLowerCase() === lower)) return { error: 'Tên đã tồn tại' };
        c.name = String(b.name).slice(0, 14);
      }
      if (b.addAttr) world.grantPoints(c, 'attr', b.addAttr);   // tặng điểm tiềm năng / võ học để người chơi tự cộng
      if (b.addSp) world.grantPoints(c, 'sp', b.addSp);
      if (b.heal && p) { c.hp = p.stats.maxHp; c.mp = p.stats.maxMp; p.dead = false; }
    }
    if (b.isGM != null) u.isAdmin = !!b.isGM;
    if (b.panel != null) {   // quyền vào trang quản trị (ngang admin mật khẩu) – chỉ chủ server cấp / gỡ
      if (!req.isOwner) return { error: 'Chỉ chủ server được cấp quyền quản trị trang' };
      u.panel = !!b.panel;
      if (!u.panel) for (const [t, s] of Object.entries(db.data.adminSessions)) if (s.userId === u.id) delete db.data.adminSessions[t];   // gỡ quyền: đăng xuất ngay
      act(req, `${u.panel ? 'Cấp' : 'Gỡ'} quyền quản trị trang cho ${u.character ? u.character.name : u.email}`);
      if (p) world.toast(p, u.panel ? '🛡️ Bạn được cấp quyền vào trang quản trị – gõ /admin hoặc bấm nút 🛡️ Quản trị (tải lại trang nếu chưa thấy nút).' : 'Quyền quản trị trang của bạn đã được gỡ.', 'info');
    }
    if (b.tradeLock != null) { u.tradeLock = !!b.tradeLock; if (p) world.toast(p, u.tradeLock ? '🔒 Tài khoản của bạn bị tạm khoá giao dịch' : '🔓 Tài khoản của bạn đã được mở khoá giao dịch', 'info'); }
    if (b.streamer != null) {   // Streamer: danh hiệu 【Streamer】, chữ quảng bá trên màn hình, không vào bảng xếp hạng, gói khởi đầu lần đầu
      u.streamer = !!b.streamer;
      if (world.syncStreamer(u) && p) { world.recalc(p); p.dirtyMe = true; world.toast(p, u.streamer ? '🎥 Bạn được chọn làm Streamer của Võ Lâm 2D!' : 'Quyền Streamer của bạn đã được gỡ.', u.streamer ? 'reward' : 'info'); }
      if (u.streamer && p) world.grantStreamer(p);
    }
    if (b.tester != null) {   // Tester: vào được cả khi bảo trì + danh hiệu 【Tester】
      u.tester = !!b.tester;
      if (world.syncTester(u) && p) { world.recalc(p); p.dirtyMe = true; world.toast(p, u.tester ? '🧪 Bạn được cấp quyền Tester: vào game được cả khi bảo trì, nhận danh hiệu 【Tester】.' : 'Quyền Tester của bạn đã được gỡ.', u.tester ? 'reward' : 'info'); }
    }
    act(req, `Cập nhật người chơi ${c ? c.name : u.email}: ${JSON.stringify(b)}`);
    if (p) world.toast(p, 'Tài khoản của bạn vừa được quản trị viên cập nhật', 'info');
  }));

  // ---- Chống clone: tài khoản liên quan (cùng thiết bị / vân tay máy / IP) và khoá thiết bị ----
  const linkedOf = u => {
    const dv = new Set(u.devs || []), fp = new Set(u.fps || []), ip = new Set(u.ips || []);
    return Object.values(db.data.users).filter(x => x !== u).map(x => {
      const why = [];
      if ((x.devs || []).some(d => dv.has(d))) why.push('cùng thiết bị');
      if ((x.fps || []).some(d => fp.has(d))) why.push('cùng vân tay máy');
      if ((x.ips || []).some(d => ip.has(d))) why.push('cùng IP');
      return why.length ? { ...userRow(x), why, strong: why.some(w => w !== 'cùng IP') } : null;
    }).filter(Boolean).sort((a, b) => b.strong - a.strong || (b.lastLogin || 0) - (a.lastLogin || 0)).slice(0, 100);
  };
  const kickBan = (u, reason) => {
    if (isOwner(u)) return false;
    u.banned = true; u.banReason = String(reason || 'Tạo nhiều tài khoản (clone)').slice(0, 200);
    for (const [t, s] of Object.entries(db.data.sessions)) if (s.userId === u.id) delete db.data.sessions[t];
    const p = world.players.get(u.id);
    if (p) { p.socket.emit('kicked', { reason: 'Tài khoản bị khóa: ' + u.banReason }); world.removePlayer(p); p.socket.disconnect(true); }
    return true;
  };
  app.get('/api/admin/users/:id/linked', auth, (req, res) => {
    const u = db.data.users[req.params.id];
    if (!u) return res.status(404).json({ error: 'Không tìm thấy' });
    const ban = new Set(db.data.config.bannedDevs || []);
    res.json({ list: linkedOf(u), devs: (u.devs || []).length, fps: (u.fps || []).length, devBanned: [...(u.devs || []), ...(u.fps || [])].some(d => ban.has(d)) });
  });
  // khoá thiết bị: thêm mã thiết bị + vân tay máy của tài khoản này vào danh sách đen (không tạo / đăng nhập được từ máy đó),
  // all = khoá luôn mọi tài khoản cùng thiết bị / vân tay
  app.post('/api/admin/users/:id/banDevice', auth, (req, res) => {
    const u = db.data.users[req.params.id];
    if (!u) return res.status(404).json({ error: 'Không tìm thấy' });
    if (isOwner(u)) return res.status(400).json({ error: 'Không thể khóa thiết bị của chủ server' });
    const c = db.data.config, keys = [...(u.devs || []), ...(u.fps || [])];
    if (req.body.unban) { c.bannedDevs = (c.bannedDevs || []).filter(d => !keys.includes(d)); act(req, `Mở khoá thiết bị của ${u.character ? u.character.name : u.email}`); db.markDirty(); return res.json({ ok: true }); }
    c.bannedDevs = [...new Set([...(c.bannedDevs || []), ...keys])].slice(-5000);
    let n = 0;
    if (kickBan(u, req.body.reason)) n++;
    if (req.body.all) for (const x of linkedOf(u)) if (x.strong && kickBan(db.data.users[x.id], req.body.reason)) n++;
    act(req, `Khoá thiết bị của ${u.character ? u.character.name : u.email} (${keys.length} mã) – khoá ${n} tài khoản`);
    db.markDirty();
    res.json({ ok: true, banned: n });
  });
  app.post('/api/admin/users/:id/ban', auth, (req, res) => withUser(req, res, (u, p) => {
    if (isOwner(u) && req.body.banned) return { error: 'Không thể khóa tài khoản chủ server' };
    u.banned = !!req.body.banned;
    u.banReason = String(req.body.reason || '').slice(0, 200);
    if (u.banned) {
      for (const [t, s] of Object.entries(db.data.sessions)) if (s.userId === u.id) delete db.data.sessions[t];
      if (p) { p.socket.emit('kicked', { reason: 'Tài khoản bị khóa: ' + u.banReason }); world.removePlayer(p); p.socket.disconnect(true); }
    }
    act(req, `${u.banned ? 'Khóa' : 'Mở khóa'} ${u.character ? u.character.name : u.email} ${u.banReason}`);
  }));

  app.post('/api/admin/users/:id/reset-password', auth, (req, res) => withUser(req, res, (u) => {
    const np = String(req.body.password || '');
    if (!u.username) return { error: 'Tài khoản này đăng nhập bằng Google, không có mật khẩu' };
    if (np.length < 6) return { error: 'Mật khẩu tối thiểu 6 ký tự' };
    u.pass = db.hashPassword(np);
    for (const [t, s] of Object.entries(db.data.sessions)) if (s.userId === u.id) delete db.data.sessions[t];
    act(req, `Đặt lại mật khẩu cho tài khoản ${u.username}`);
  }));

  app.post('/api/admin/users/:id/mute', auth, (req, res) => withUser(req, res, (u, p) => {
    const mins = +req.body.minutes || 0;
    u.muted = mins > 0 ? Date.now() + mins * 60000 : false;
    if (p) world.toast(p, mins > 0 ? `Bạn bị cấm chat ${mins} phút` : 'Bạn đã được mở chat', mins > 0 ? 'error' : 'info');
    act(req, `${mins > 0 ? 'Cấm chat ' + mins + ' phút' : 'Mở chat'} ${u.character ? u.character.name : u.email}`);
  }));

  app.post('/api/admin/users/:id/kick', auth, (req, res) => withUser(req, res, (u, p) => {
    if (isOwner(u) && !req.isOwner) return { error: 'Không thể kick chủ server' };
    if (p) { p.socket.emit('kicked', { reason: String(req.body.reason || 'Bị quản trị viên mời ra khỏi game') }); world.removePlayer(p); p.socket.disconnect(true); }
    act(req, `Kick ${u.character ? u.character.name : u.email}`);
  }));

  app.post('/api/admin/users/:id/give', auth, (req, res) => withUser(req, res, (u, p) => {
    const { itemId, qty = 1, plus = 0, el, br, gems } = req.body || {};
    if (!ITEMS[itemId] || !u.character) return { error: 'Vật phẩm không hợp lệ' };
    const it = ITEMS[itemId], q = U.clamp(qty | 0, 1, it.type === 'equip' ? 50 : 9999);
    // trang bị: chọn sẵn ngũ hành (kim/moc/thuy/hoa/tho), hệ Nội / Ngoại công, đá khảm (theo số lỗ của phẩm, mỗi loại tối đa SAME_MAX viên)
    let extra = null, note = '';
    if (it.type === 'equip' && (el || br || (Array.isArray(gems) && gems.some(Boolean)))) {
      const AF = require('./data/affixes'), GM = require('./data/gems'), IT = require('./data/items');
      extra = AF.rollAffixes(it);
      if (el) { if (!AF.ELEMENTS[el]) return { error: 'Ngũ hành không hợp lệ' }; extra.el = el; note += ` · hệ ${AF.ELEMENTS[el].name}`; }
      if (br) { if (!IT.BR_ATTR[br]) return { error: 'Hệ Nội / Ngoại không hợp lệ' }; extra.br = br; note += br === 'noi' ? ' · Nội công' : ' · Ngoại công'; }
      const list = (Array.isArray(gems) ? gems : []).filter(Boolean), n = GM.SOCKETS[it.rarity] | 0;
      if (list.length) {
        if (!n) return { error: `${it.name} không có lỗ khảm (chỉ Truyền Kỳ 3 lỗ, Thần Binh 5 lỗ, Hoàn Mỹ 6 lỗ)` };
        if (list.length > n) return { error: `${it.name} chỉ có ${n} lỗ khảm` };
        const per = {};
        for (const g of list) {
          const pg = GM.parseGem(g); if (!pg) return { error: 'Đá khảm không hợp lệ: ' + g };
          per[pg.type] = (per[pg.type] || 0) + 1;
          if (per[pg.type] > GM.SAME_MAX(it.rarity)) return { error: `Mỗi món chỉ khảm được ${GM.SAME_MAX(it.rarity)} viên ${GM.GEM_TYPES[pg.type].name}` };
        }
        extra.gems = list.concat(Array(n - list.length).fill(null));
        note += ` · khảm ${list.length} đá`;
      }
    }
    const P = U.clamp(plus | 0, 0, 15), mk = () => extra ? JSON.parse(JSON.stringify(extra)) : null;
    if (p) { if (extra) for (let i = 0; i < q; i++) world.giveItem(p, itemId, 1, P, false, mk()); else world.giveItem(p, itemId, q, P); }
    else if (extra) { for (let i = 0; i < q; i++) if (!U.addItem(u.character, itemId, 1, P, mk())) world.stash(u.character, itemId, 1, P, false, mk()); }
    else if (!U.addItem(u.character, itemId, q, P)) return { error: 'Túi đồ người chơi đã đầy' };
    if (p) world.toast(p, `Quản trị viên tặng bạn ${it.name}${P ? ' +' + P : ''} x${q}`, 'reward');
    act(req, `Tặng ${it.name}${P ? ' +' + P : ''} x${q}${note} cho ${u.character.name}`);
  }));

  app.post('/api/admin/users/:id/remove-item', auth, (req, res) => withUser(req, res, (u) => {
    if (!u.character) return { error: 'Không có nhân vật' };
    const { uid, slot } = req.body || {};
    if (slot) delete u.character.equip[slot];
    else U.removeByUid(u.character, uid, (u.character.inv.find(x => x.uid === uid) || {}).qty || 1);
    act(req, `Xóa vật phẩm của ${u.character.name}`);
  }));

  app.post('/api/admin/users/:id/teleport', auth, (req, res) => withUser(req, res, (u, p) => {
    const map = req.body.map;
    if (!MAPS[map]) return { error: 'Bản đồ không hợp lệ' };
    if (p) { p.dead = false; if (p.c.hp <= 0) p.c.hp = p.stats.maxHp; world.teleport(p, map); }
    else if (u.character) { u.character.map = map; u.character.x = 0; u.character.y = 0; }
    act(req, `Dịch chuyển ${u.character ? u.character.name : ''} tới ${MAPS[map].name}`);
  }));

  app.post('/api/admin/users/:id/reset-char', auth, (req, res) => withUser(req, res, (u, p) => {
    if (isOwner(u) && !req.isOwner) return { error: 'Không thể xóa nhân vật chủ server' };
    if (p) { p.socket.emit('kicked', { reason: 'Nhân vật đã bị xóa bởi quản trị viên' }); world.removePlayer(p); p.socket.disconnect(true); }
    if (u.character && u.character.guildId) {
      const g = db.data.guilds[u.character.guildId];
      if (g) { delete g.members[u.id]; if (g.leader === u.id) { const next = Object.keys(g.members)[0]; if (next) { g.leader = next; g.members[next] = 'leader'; } else delete db.data.guilds[g.id]; } }
    }
    act(req, `Xóa nhân vật ${u.character ? u.character.name : ''} (${u.email})`);
    u.character = null;
  }));

  app.delete('/api/admin/users/:id', auth, (req, res) => {
    const u = db.data.users[req.params.id];
    if (!u) return res.status(404).json({ error: 'Không tìm thấy' });
    if (isOwner(u)) return res.status(403).json({ error: 'Không thể xóa tài khoản chủ server' });
    const p = world.players.get(u.id);
    if (p) { p.socket.emit('kicked', { reason: 'Tài khoản đã bị xóa' }); world.removePlayer(p); p.socket.disconnect(true); }
    if (u.character && u.character.guildId && db.data.guilds[u.character.guildId]) delete db.data.guilds[u.character.guildId].members[u.id];
    for (const [t, s] of Object.entries(db.data.sessions)) if (s.userId === u.id) delete db.data.sessions[t];
    delete db.data.users[u.id];
    act(req, `Xóa tài khoản ${u.email}`);
    db.markDirty();
    res.json({ ok: true });
  });

  // ----- Thông báo -----
  app.post('/api/admin/broadcast', auth, (req, res) => {
    const text = String(req.body.text || '').slice(0, 300);
    if (!text) return res.status(400).json({ error: 'Nội dung trống' });
    features.announce('📢 [Quản Trị] ' + text);
    if (req.body.popup) io.emit('notice', { text, type: 'admin' });
    act(req, `Thông báo: ${text}`);
    res.json({ ok: true });
  });

  // ----- Cấu hình -----
  app.get('/api/admin/config', auth, (req, res) => { const M = require('./data/maps'); res.json(Object.assign({}, db.data.config, { welcome: world.welcome.cfg, chCount: M.CHANNELS, vipCh: M.VIP_CH, closedCh: db.data.config.closedCh || [], server: { id: REALM.ID, name: REALM.NAME, main: REALM.IS_MAIN }, servers: REALM.IS_MAIN ? require('./realms').list(db, world.players.size) : [{ id: REALM.ID, name: REALM.NAME, open: !!db.data.config.realmOpen, up: true, online: world.players.size, self: 1 }] })); });
  app.post('/api/admin/config', auth, (req, res) => {
    const c = db.data.config, b = req.body || {};
    for (const k of ['expRate', 'dropRate', 'goldRate']) if (b[k] != null) c[k] = U.clamp(+b[k] || 1, 0.1, 100);
    if (b.vipDropBase != null) c.vipDropBase = U.clamp(+b.vipDropBase || 0, 0, 1);
    if (b.motd != null) c.motd = String(b.motd).slice(0, 300);
    if (b.maintMsg != null) c.maintMsg = String(b.maintMsg).slice(0, 500);    // lý do bảo trì (hiện cho người chơi)
    if (b.maintEta != null) c.maintEta = String(b.maintEta).slice(0, 80);     // dự kiến xong (chữ tự do, VD "15:30 hôm nay")
    if (Array.isArray(b.closedCh)) {   // đóng / mở khu: số khu (2.., 21 = VIP); khu 1 luôn mở. Đóng xong chuyển người chơi sang khu đang mở
      c.closedCh = [...new Set(b.closedCh.map(x => x | 0).filter(x => x > 1))];
      const n = world.evacuateClosed();
      act(req, `Khu đang đóng: ${c.closedCh.join(', ') || 'không'} (chuyển ${n} người chơi)`);
    }
    // trang quản trị của chính server con (Tô Châu): báo server chính lưu trạng thái mở / đóng rồi gửi lại -> áp dụng (đá người chơi / thông báo mở cửa)
    if (b.realmOpen && typeof b.realmOpen === 'object' && !REALM.IS_MAIN && b.realmOpen[REALM.ID] != null) {
      const want = !!b.realmOpen[REALM.ID];
      if (!process.send || !process.connected) return res.status(503).json({ error: 'Mất kết nối với server chính, thử lại sau' });
      process.send({ setOpen: want });
      act(req, `${want ? 'MỞ' : 'ĐÓNG'} server ${REALM.NAME}`);
      let n = 0; const wait = () => (!!db.data.config.realmOpen === want || ++n > 20) ? res.json(db.data.config) : setTimeout(wait, 100);
      return wait();
    }
    if (b.realmOpen && typeof b.realmOpen === 'object' && REALM.IS_MAIN) {   // mở / đóng server khác (Tô Châu) cho người chơi vào
      const R = require('./realms'), o = c.realmsOpen = Object.assign({}, c.realmsOpen);
      for (const id of REALM.CHILDREN) if (b.realmOpen[id] != null && !!o[id] !== !!b.realmOpen[id]) {
        o[id] = !!b.realmOpen[id]; R.sendOpen(db, id);
        act(req, `${o[id] ? 'MỞ' : 'ĐÓNG'} server ${REALM.REALMS[id].name}`);
      }
    }
    if (b.maintOpenAt != null) c.maintOpenAt = Math.max(0, +b.maintOpenAt || 0);   // hẹn giờ tự tắt bảo trì (0 = không hẹn)
    if (b.maintenance != null) {
      const was = c.maintenance;
      c.maintenance = !!b.maintenance;
      if (c.maintenance && !was) for (const p of [...world.players.values()]) if (!p.user.isAdmin && !p.user.tester) { p.socket.emit('kicked', { maint: 1, msg: c.maintMsg || '', eta: c.maintEta || '', reason: 'Máy chủ đang bảo trì' }); world.removePlayer(p); p.socket.disconnect(true); }
    }
    if (b.ipLimit != null) c.ipLimit = U.clamp(+b.ipLimit | 0, 0, 50);
    if (b.devLimit != null) c.devLimit = U.clamp(+b.devLimit | 0, 0, 50);
    if (b.hcHour != null) c.hcHour = U.clamp(+b.hcHour | 0, 0, 23);   // Giờ Hỗn Chiến (giờ VN)
    if (b.hcOff != null) c.hcOff = !!b.hcOff;
    if (b.vipExpBonus != null) c.vipExpBonus = U.clamp(+b.vipExpBonus | 0, 0, 300);   // % kinh nghiệm cộng thêm ở Khu VIP so với khu thường
    if (b.tradeLv != null) c.tradeLv = U.clamp(+b.tradeLv | 0, 0, 200);   // cấp tối thiểu để giao dịch / chợ / nhận thưởng mời bạn (0 = không giới hạn)   // số tài khoản tối đa được TẠO trên 1 thiết bị (0 = không giới hạn)   // số tài khoản tối đa cùng lúc / 1 IP (0 = không giới hạn)
    if (b.autoEvents != null) c.autoEvents = !!b.autoEvents;
    if (b.welcome && typeof b.welcome === 'object') world.welcome.save(b.welcome);   // popup chào mừng
    if (b.serverMode === 'test' || b.serverMode === 'open') c.serverMode = b.serverMode;   // Open Test: NPC bán thêm rương mở đồ; Open chính thức: không bán
    if (b.disablePasswordAdmin != null) {
      if (!req.isOwner) return res.status(403).json({ error: 'Chỉ chủ server (tài khoản Google) mới được thay đổi mục này' });
      c.disablePasswordAdmin = !!b.disablePasswordAdmin;
      if (c.disablePasswordAdmin) for (const [t, s] of Object.entries(db.data.adminSessions)) if (!s.userId) delete db.data.adminSessions[t];
    }
    act(req, `Cập nhật cấu hình ${JSON.stringify(b)}`);
    db.markDirty();
    res.json(c);
  });

  // ----- Boss & sự kiện -----
  app.get('/api/admin/events', auth, (req, res) => res.json({ ...features.eventsView(), weatherForce: db.data.config.weatherForce || '', noel: world.noel ? world.noel.cfg : null, info: EVENT_INFO, bossList: Object.values(BOSSES).map(b => ({ id: b.id, name: b.name, lv: b.lv, map: MAPS[b.map].name, every: b.every, offset: b.offset })) }));
  app.post('/api/admin/boss/spawn', auth, (req, res) => {
    const ok = features.spawnBoss(req.body.id);
    act(req, `Triệu hồi boss ${req.body.id}`);
    res.json(ok ? { ok } : { error: 'Boss đang tồn tại hoặc không hợp lệ' });
  });
  app.post('/api/admin/boss/kill', auth, (req, res) => {
    const b = features.bosses[req.body.id];
    if (!b) return res.json({ error: 'Boss không tồn tại' });
    world.maps[b.mon.mapId].monsters.delete(b.mon.id);
    delete features.bosses[req.body.id];
    features.broadcastEvents();
    act(req, `Xóa boss ${req.body.id}`);
    res.json({ ok: true });
  });
  // 🎄 Lễ Hội Giáng Sinh: bật / tắt (lưu lại, không tự hết giờ)
  app.post('/api/admin/noel', auth, (req, res) => {
    if (!world.noel) return res.json({ error: 'Không có' });
    const ok = world.noel.set(!!req.body.on, req.admin);
    act(req, `${req.body.on ? 'Bật' : 'Tắt'} Lễ Hội Giáng Sinh`);
    res.json(ok ? { ok: true } : { error: req.body.on ? 'Sự kiện đang bật rồi' : 'Sự kiện đang tắt rồi' });
  });
  // ❄️ Thời tiết toàn server: '' (tự nhiên) | 'snow' (tuyết rơi) | 'blizzard' (bão tuyết)
  app.post('/api/admin/weather', auth, (req, res) => {
    const k = ['snow', 'blizzard'].includes(req.body.k) ? req.body.k : '';
    db.data.config.weatherForce = k; db.markDirty();
    world.rollWeather(Date.now());
    act(req, `Thời tiết toàn server: ${k || 'tự nhiên'}`);
    res.json({ ok: true, k });
  });
  app.post('/api/admin/event/start', auth, (req, res) => {
    const ok = features.startEvent(req.body.key, U.clamp(+req.body.minutes || 30, 1, 1440));
    act(req, `Bắt đầu sự kiện ${req.body.key}`);
    res.json(ok ? { ok } : { error: 'Sự kiện đang diễn ra hoặc không hợp lệ' });
  });
  app.post('/api/admin/event/stop', auth, (req, res) => {
    const ok = features.stopEvent(req.body.key);
    act(req, `Dừng sự kiện ${req.body.key}`);
    res.json(ok ? { ok } : { error: 'Sự kiện không diễn ra' });
  });

  // ----- Bang hội -----
  app.get('/api/admin/guilds', auth, (req, res) => res.json(Object.values(db.data.guilds).map(g => features.guildView(g, true))));
  app.post('/api/admin/guilds/:id/disband', auth, (req, res) => {
    const g = db.data.guilds[req.params.id];
    if (!g) return res.status(404).json({ error: 'Không tìm thấy' });
    features.disbandGuild(g.id);
    act(req, `Giải tán bang ${g.name}`);
    res.json({ ok: true });
  });
  app.post('/api/admin/guilds/:id/update', auth, (req, res) => {
    const g = db.data.guilds[req.params.id];
    if (!g) return res.status(404).json({ error: 'Không tìm thấy' });
    if (req.body.level != null) g.level = U.clamp(req.body.level | 0, 1, 6);
    if (req.body.fund != null) g.fund = Math.max(0, +req.body.fund | 0);
    if (req.body.name) g.name = String(req.body.name).slice(0, 16);
    if (req.body.notice != null) g.notice = String(req.body.notice).slice(0, 200);
    for (const uid in g.members) { const p = world.players.get(uid); if (p) world.recalc(p); }
    act(req, `Sửa bang ${g.name}`);
    db.markDirty();
    res.json({ ok: true });
  });

  // ----- Gift code -----
  // ----- Nạp tiền (chỉ chủ server được duyệt / sửa tài khoản nhận tiền) -----
  // ----- Sự kiện nạp x2 (chỉ tài khoản đã từng nạp): bật / tắt ở server chính, tự áp cho mọi server -----
  // ----- Boss nói chuyện ở kênh Thế giới (bật / tắt, AI Claude) -----
  app.get('/api/admin/bosschat', auth, (req, res) => res.json(world.bossChat ? world.bossChat.adminView() : { error: 'Không có' }));
  app.post('/api/admin/bosschat', auth, (req, res) => {
    if (!world.bossChat) return res.json({ error: 'Không có' });
    const b = req.body || {}, v = world.bossChat.adminSet(b);
    act(req, `Boss chat: ${'on' in b ? (b.on ? 'bật' : 'tắt') : ''}${'ai' in b ? (b.ai ? ' bật AI' : ' tắt AI') : ''}${typeof b.key === 'string' ? ' đổi khoá AI' : ''}${b.now ? ' cho boss nói ngay' : ''}`);
    res.json(v);
  });
  app.get('/api/admin/x2ev', auth, (req, res) => { const T = require('./game/topup'), e = T.x2ev(); res.json({ on: T.x2evOn(), until: e.until, label: e.label, by: e.by || '', main: !!REALM.IS_MAIN }); });
  app.post('/api/admin/x2ev', auth, (req, res) => {
    if (!REALM.IS_MAIN) return res.json({ error: 'Bật / tắt sự kiện ở trang quản trị server chính (áp cho mọi server)' });
    const T = require('./game/topup'), b = req.body || {}, now = Date.now();
    if (b.on) {
      let until = +b.until || 0;
      if (!until) { const h = Math.max(1, Math.min(72, +b.hours || 0)); until = b.hours ? now + h * 3600e3 : (Math.floor((now + 7 * 3600e3) / 86400e3) + 1) * 86400e3 - 7 * 3600e3 - 1000; }   // mặc định: hết 23:59:59 hôm nay (giờ VN)
      if (until <= now + 60000) return res.json({ error: 'Giờ kết thúc phải sau hiện tại' });
      db.data.config.x2ev = { from: now, until, label: T.vnLabel(until), by: req.admin };
      act(req, `BẬT sự kiện nạp x2 (tài khoản đã từng nạp) tới ${db.data.config.x2ev.label}`);
      world.features.announce(`🔥 SỰ KIỆN NẠP X2 BẮT ĐẦU! Tài khoản ĐÃ TỪNG NẠP nhận GẤP ĐÔI Nguyên Bảo mọi lần nạp tới ${db.data.config.x2ev.label}. Bấm số 💎 trên cùng để nạp.`);
    } else {
      const e = db.data.config.x2ev;
      if (e && e.until > now) { e.until = now; act(req, 'TẮT sự kiện nạp x2'); }
    }
    db.markDirty();
    require('./realms').syncShops(db);   // gửi xuống server con
    const e = T.x2ev(); res.json({ ok: true, on: T.x2evOn(), until: e.until, label: e.label });
  });
  app.get('/api/admin/topups', auth, (req, res) => res.json({ list: world.topup.adminList(String(req.query.status || 'pending')), bank: world.topup.bank, owner: req.isOwner }));
  // ----- Thống kê nạp: đơn ĐÃ CỘNG theo ngày cộng (giờ Việt Nam), lọc khoảng ngày; tổng hợp theo ngày, theo người, chi tiết từng đơn -----
  app.get('/api/admin/topup-stats', auth, (req, res) => {
    const dayOf = t => new Date(t + 7 * 3600e3).toISOString().slice(0, 10), ok = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
    const to = ok(req.query.to) ? req.query.to : U.vnDay(), from = ok(req.query.from) ? req.query.from : '2000-01-01';
    const users = db.data.users, all = Object.values(world.topup.orders).filter(o => o.status === 'done');
    const firstAt = {};   // lần nạp đầu tiên của mỗi tài khoản (để đếm người nạp mới trong khoảng)
    for (const o of all) { const t = o.doneAt || o.at; if (!firstAt[o.uid] || t < firstAt[o.uid]) firstAt[o.uid] = t; }
    const list = all.map(o => Object.assign({}, o, { day: dayOf(o.doneAt || o.at) })).filter(o => o.day >= from && o.day <= to).sort((a, b) => (b.doneAt || b.at) - (a.doneAt || a.at));
    const days = {}, people = {};
    for (const o of list) {
      const d = days[o.day] || (days[o.day] = { day: o.day, n: 0, users: new Set(), amount: 0, knb: 0, bonus: 0, newUsers: 0 });
      d.n++; d.users.add(o.uid); d.amount += o.amount; d.knb += o.knb; d.bonus += o.bonus | 0;
      if (firstAt[o.uid] === (o.doneAt || o.at)) d.newUsers++;
      const u = users[o.uid] || {}, c = u.character || {};
      const q = people[o.uid] || (people[o.uid] = { uid: o.uid, name: c.name || o.name, account: u.email || u.username || '', lv: c.level | 0, vip: world.vip ? world.vip.lv(c) : 0, total: c.topupTotal | 0, n: 0, amount: 0, knb: 0, first: Infinity, last: 0 });
      q.n++; q.amount += o.amount; q.knb += o.knb; q.first = Math.min(q.first, o.doneAt || o.at); q.last = Math.max(q.last, o.doneAt || o.at);
    }
    const sum = { n: list.length, users: Object.keys(people).length, amount: list.reduce((a, o) => a + o.amount, 0), knb: list.reduce((a, o) => a + o.knb, 0), bonus: list.reduce((a, o) => a + (o.bonus | 0), 0),
      newUsers: Object.keys(people).filter(uid => { const d = dayOf(firstAt[uid]); return d >= from && d <= to; }).length,
      auto: list.filter(o => /^tự động/.test(o.by || '')).length, pending: Object.values(world.topup.orders).filter(o => o.status === 'pending').length };
    res.json({ from: from === '2000-01-01' ? '' : from, to, today: U.vnDay(), sum,
      days: Object.values(days).sort((a, b) => b.day < a.day ? -1 : 1).map(d => Object.assign(d, { users: d.users.size })),
      people: Object.values(people).sort((a, b) => b.amount - a.amount),
      orders: list.slice(0, 1000).map(o => ({ code: o.code, name: o.name, uid: o.uid, account: (users[o.uid] || {}).email || '', amount: o.amount, knb: o.knb, bonus: o.bonus | 0, at: o.at, doneAt: o.doneAt, by: o.by || '', note: o.note || '', first: firstAt[o.uid] === (o.doneAt || o.at) ? 1 : 0 })) });
  });
  app.post('/api/admin/topups/:code/approve', auth, (req, res) => {
    if (!req.isOwner) return res.status(403).json({ error: 'Chỉ chủ server được duyệt nạp tiền' });
    const r = world.topup.approve(String(req.params.code), req.admin); res.status(r.error ? 400 : 200).json(r);
  });
  app.post('/api/admin/topups/:code/reject', auth, (req, res) => {
    if (!req.isOwner) return res.status(403).json({ error: 'Chỉ chủ server được từ chối đơn' });
    const r = world.topup.reject(String(req.params.code), req.admin, req.body && req.body.note); res.status(r.error ? 400 : 200).json(r);
  });
  app.post('/api/admin/bank', auth, (req, res) => {
    if (!req.isOwner) return res.status(403).json({ error: 'Chỉ chủ server được sửa' });
    const b = req.body || {}, cur = world.topup.bank;
    db.data.config.bank = { bin: String(b.bin || cur.bin).replace(/\D/g, '').slice(0, 8), bankName: String(b.bankName || cur.bankName).slice(0, 40), acc: String(b.acc || cur.acc).replace(/\s/g, '').slice(0, 24),
      holder: String(b.holder || cur.holder).toUpperCase().slice(0, 60), rate: Math.max(0.1, Math.min(100, +b.rate || cur.rate)), min: Math.max(1000, +b.min || cur.min), max: Math.max(10000, +b.max || cur.max) };
    db.markDirty(); db.log('admin', `${req.admin} sửa tài khoản nhận nạp tiền`);
    if (REALM.IS_MAIN) for (const id of REALM.CHILDREN) require('./realms').sendOpen(db, id);
    res.json({ ok: true, bank: world.topup.bank });
  });
  // ----- Tự động duyệt nạp tiền: webhook từ SePay / Casso (không cần đăng nhập quản trị, xác thực bằng khoá bí mật) -----
  const hookOk = (got) => {
    const h = world.topup.hook, key = String(h.key || process.env.TOPUP_HOOK_KEY || '');
    if (!h.on || key.length < 16) return false;
    const a = Buffer.from(String(got || '')), b = Buffer.from(key);
    return a.length === b.length && require('crypto').timingSafeEqual(a, b);
  };
  // SePay: Cấu hình webhook, chứng thực "API Key" -> header  Authorization: Apikey <khoá>
  app.post('/api/topup/sepay', (req, res) => {
    const m = /^Apikey\s+(.+)$/i.exec(String(req.headers.authorization || ''));
    if (!hookOk(m && m[1].trim())) return res.status(401).json({ success: false });
    const b = req.body || {};
    if (b.transferType && b.transferType !== 'in') return res.json({ success: true });   // tiền ra: bỏ qua
    world.topup.autoMatch({ tx: 'sepay:' + b.id, amount: b.transferAmount, content: [b.content, b.description, b.code].filter(Boolean).join(' '), src: 'SePay' });
    res.json({ success: true });
  });
  // Casso: webhook có "Secure Token" -> header  secure-token: <khoá>
  app.post('/api/topup/casso', (req, res) => {
    if (!hookOk(req.headers['secure-token'])) return res.status(401).json({ error: 1 });
    const list = Array.isArray(req.body && req.body.data) ? req.body.data : [];
    for (const t of list) if (+t.amount > 0) world.topup.autoMatch({ tx: 'casso:' + (t.id || t.tid), amount: t.amount, content: t.description, src: 'Casso' });
    res.json({ error: 0 });
  });
  app.get('/api/admin/topuphook', auth, (req, res) => {   // mọi quản trị viên xem được tiền về không khớp đơn; khoá bí mật chỉ chủ server thấy
    const h = world.topup.hook;
    res.json({ on: !!h.on, key: req.isOwner ? h.key || '' : '', owner: req.isOwner, miss: (db.data.topupMiss || []).slice(0, 50).map((m, i) => Object.assign({ i }, m)) });
  });
  // Rà soát quà nạp đầu: ai đã nhận, còn giữ bao nhiêu (khoá / không khoá), và nhật ký giao dịch / chợ có dính tới đồ nạp đầu
  app.get('/api/admin/firstgift-audit', auth, (req, res) => {
    const isGift = id => id === 'boss_chest' || /^gem_[a-z]+_5$/.test(id);
    const count = (c) => {
      const r = { chestBd: 0, chestFree: 0, gemBd: 0, gemFree: 0 };
      const add = x => { if (!x || !isGift(x.id)) return; const k = (x.id === 'boss_chest' ? 'chest' : 'gem') + (x.bd ? 'Bd' : 'Free'); r[k] += x.qty || 1; };
      (c.inv || []).forEach(add); ((c.bank && c.bank.items) || []).forEach(add); (c.mailbox || []).forEach(add);
      return r;
    };
    const rec = Object.values(db.data.users).filter(u => u.character && u.character.firstTopGift)
      .map(u => Object.assign({ name: u.character.name, at: u.character.firstTopGift }, count(u.character)));
    const since = Math.min(...rec.map(r => r.at), Date.now());
    const names = new Set(rec.map(r => r.name));
    const giftRe = /Rương Thủ Lĩnh|\(Cấp 5\)/;
    const logs = (db.data.logs || []).filter(l => l.t >= since && (l.type === 'trade' || l.type === 'market') && giftRe.test(l.text) && [...names].some(n => l.text.includes(n)))
      .slice(-100).reverse().map(l => ({ t: l.t, type: l.type, text: l.text }));
    const oldest = (db.data.logs || [])[0];
    res.json({ recipients: rec.sort((a, b) => b.at - a.at), logs, logFrom: oldest ? oldest.t : 0 });
  });
  // tiền về không có mã đơn / sai nội dung: chủ server cộng tay cho đúng nhân vật (tạo đơn đã duyệt, có quà nạp đầu, đua top nạp...)
  app.post('/api/admin/topupmiss/:i/credit', auth, (req, res) => {
    if (!req.isOwner) return res.status(403).json({ error: 'Chỉ chủ server được cộng tiền' });
    const m = (db.data.topupMiss || [])[+req.params.i | 0];
    if (!m) return res.status(404).json({ error: 'Không tìm thấy giao dịch' });
    if (m.done) return res.status(400).json({ error: `Giao dịch này đã cộng cho ${m.done.name}` });
    const name = String((req.body || {}).name || '').trim().toLowerCase();
    const u = Object.values(db.data.users).find(x => x.character && x.character.name.toLowerCase() === name);
    if (!u) return res.status(400).json({ error: 'Không tìm thấy nhân vật tên này' });
    const T = world.topup, code = T.newCode();
    T.orders[code] = { code, uid: u.id, name: u.character.name, amount: m.amount, knb: T.knbOf(m.amount), at: Date.now(), status: 'pending', note: 'Cộng tay: ' + String(m.content || '').slice(0, 60) };
    const r = T.approve(code, req.admin);
    if (r.error) return res.status(400).json(r);
    m.done = { name: u.character.name, code, by: req.admin, at: Date.now() };
    db.markDirty(); act(req, `Cộng tay giao dịch ${m.amount}đ "${m.content}" cho ${u.character.name} (đơn ${code})`);
    res.json({ ok: true, code });
  });
  app.post('/api/admin/topuphook', auth, (req, res) => {
    if (!req.isOwner) return res.status(403).json({ error: 'Chỉ chủ server' });
    const b = req.body || {}, h = Object.assign({}, world.topup.hook);
    if (b.newKey) h.key = require('crypto').randomBytes(18).toString('hex');
    if (b.on != null) h.on = !!b.on;
    if (h.on && !(h.key && h.key.length >= 16)) h.key = require('crypto').randomBytes(18).toString('hex');
    db.data.config.topupHook = h; db.markDirty();
    db.log('admin', `${req.admin} ${b.newKey ? 'đổi khoá' : h.on ? 'bật' : 'tắt'} tự động duyệt nạp tiền`);
    res.json({ ok: true, on: !!h.on, key: h.key || '' });
  });
  app.get('/api/admin/giftcodes', auth, (req, res) => res.json(Object.entries(db.data.giftcodes).map(([code, g]) => ({ code, ...g, used: g.usedBy.length, usedBy: undefined }))));
  app.post('/api/admin/giftcodes', auth, (req, res) => {
    const b = req.body || {};
    const code = String(b.code || '').trim().toUpperCase() || Math.random().toString(36).slice(2, 10).toUpperCase();
    if (!/^[A-Z0-9_-]{3,24}$/.test(code)) return res.status(400).json({ error: 'Mã 3-24 ký tự A-Z, 0-9' });
    const items = (b.items || []).filter(x => ITEMS[x[0]]).map(([id, q]) => [id, U.clamp(q | 0, 1, 9999)]);
    db.data.giftcodes[code] = {
      reward: { gold: Math.max(0, +b.gold | 0), knb: Math.max(0, +b.knb | 0), exp: Math.max(0, +b.exp | 0), items },
      maxUses: Math.max(0, +b.maxUses | 0), exp: b.days ? Date.now() + b.days * 86400e3 : 0, usedBy: [], created: Date.now(),
      pub: !!b.pub, bind: !!b.bind, note: String(b.note || '').slice(0, 80), minLv: U.clamp(+b.minLv | 0, 0, U.MAX_LEVEL), minRb: U.clamp(+b.minRb | 0, 0, 99)
    };
    act(req, `Tạo gift code ${code}`);
    db.markDirty();
    res.json({ ok: true, code });
  });
  app.delete('/api/admin/giftcodes/:code', auth, (req, res) => {
    delete db.data.giftcodes[req.params.code];
    act(req, `Xóa gift code ${req.params.code}`);
    db.markDirty();
    res.json({ ok: true });
  });

  // ----- Cổ Mộ Bí Cảnh: ai đã vào hôm nay / ngày khác, giờ vào – ra; tặng thêm lượt -----
  app.get('/api/admin/comu', auth, (req, res) => {
    const day = /^\d{4}-\d{2}-\d{2}$/.test(req.query.day || '') ? req.query.day : U.vnDay();
    const L = (db.data.comuLog || []).filter(x => x.day === day).slice().reverse();
    const inside = [...(world.comu ? world.comu.inst.values() : [])].map(I => { const p = world.players.get(I.uid); return { name: p ? p.c.name : '?', at: I.at, endAt: I.endAt }; });
    const gifts = Object.values(db.data.users).filter(u => u.character && (u.character.comuGift | 0) > 0).map(u => ({ name: u.character.name, n: u.character.comuGift | 0 }));
    const days = [...new Set((db.data.comuLog || []).map(x => x.day))].sort().reverse();
    // người có thể đã mất lượt hôm đó (luật cũ): (1) bảng mời hết giờ chưa kịp bấm -> bị tính là đã gặp; (2) vào Cổ Mộ rồi mất kết nối trước khi hết 30 phút
    const lost = [], now = Date.now(), ALL = db.data.comuLog || [];
    for (const u of Object.values(db.data.users)) {
      const c = u.character; if (!c || u.bot || !c.comu || c.comu.d !== day || !c.comu.shown) continue;
      if (ALL.some(x => x.uid === u.id && x.day === day)) continue;   // có vào / bấm Bỏ qua / để bảng mời hết giờ (đã ghi) -> không phải lỗi
      lost.push({ uid: u.id, name: c.name, lv: c.level, why: 'Bảng mời hết giờ, chưa kịp bấm (đang treo / không ngồi máy) – bị tính là đã gặp', at: 0 });
    }
    for (const x of ALL) {
      if (x.day !== day || x.skip || x.miss) continue;
      const cut = !x.out && now - x.t > 31 * 60000 && !(world.comu && [...world.comu.inst.values()].some(I => I.log === x));
      const early = x.out && x.dc && x.out - x.t < 25 * 60000;
      if (cut || early) lost.push({ uid: x.uid, name: x.name, lv: x.lv, why: `Mất kết nối trong Cổ Mộ – mới ở ${Math.max(1, Math.round(((x.out || x.t) - x.t) / 60000)) || '?'} phút / 30`, at: x.t });
    }
    res.json({ day, today: U.vnDay(), days, list: L, inside, gifts, lost, now });
  });
  app.post('/api/admin/comu/gift', auth, (req, res) => {
    const name = String((req.body || {}).name || '').trim().toLowerCase(), n = U.clamp((req.body || {}).n | 0, 1, 10);
    const u = Object.values(db.data.users).find(x => x.character && x.character.name.toLowerCase() === name);
    if (!u) return res.status(404).json({ error: 'Không tìm thấy nhân vật tên này' });
    const p = world.players.get(u.id), c = p ? p.c : u.character;
    const left = world.comu.gift(c, n, p);
    if (p) p.dirtyMe = true;
    db.markDirty();
    act(req, `Tặng ${n} lượt Cổ Mộ cho ${c.name}`);
    res.json({ ok: true, name: c.name, left, online: !!p });
  });

  // ----- Nhật ký -----
  app.get('/api/admin/logs', auth, (req, res) => {
    const type = req.query.type;
    let l = db.data.logs;
    if (type) l = l.filter(x => x.type === type);
    res.json(l.slice(-300).reverse());
  });
  app.get('/api/admin/chatlogs', auth, (req, res) => {
    const q = String(req.query.q || '').toLowerCase();
    let l = db.data.chatLogs;
    if (q) l = l.filter(x => (x.from || '').toLowerCase().includes(q) || (x.text || '').toLowerCase().includes(q));
    res.json(l.slice(-300).reverse());
  });

  // ----- Dọn dẹp dữ liệu -----
  // ----- Reset trước khi mở máy chủ (chỉ chủ server) -----
  app.get('/api/admin/launch-reset', auth, (req, res) => res.json(Object.assign(world.cleanup.launchPreview(), { owner: req.isOwner })));
  app.get('/api/admin/backup', auth, (req, res) => {   // tải bản sao lưu toàn bộ dữ liệu
    if (!req.isOwner) return res.status(403).json({ error: 'Chỉ chủ server' });
    res.setHeader('Content-Disposition', `attachment; filename="volam-backup-${new Date().toISOString().slice(0, 10)}.json"`);
    res.json(db.data);
  });
  app.post('/api/admin/launch-reset', auth, async (req, res) => {
    if (!req.isOwner) return res.status(403).json({ error: 'Chỉ chủ server được reset máy chủ' });
    if ((req.body && req.body.confirm) !== 'XOA HET') return res.status(400).json({ error: 'Gõ đúng XOA HET để xác nhận' });
    // đá mọi người chơi đang online (trừ quản trị viên) rồi mới xoá
    for (const p of [...world.players.values()]) {
      if (world.cleanup.launchKeep(p.user)) continue;
      try { p.socket.emit('kicked', { reason: 'Máy chủ đang được làm mới để chuẩn bị mở chính thức. Hẹn gặp lại các đại hiệp!' }); world.removePlayer(p); p.socket.disconnect(true); } catch (e) { }
    }
    const r = world.cleanup.launchReset(req.admin);
    try { await db.flush(); } catch (e) { return res.status(500).json({ error: 'Lưu dữ liệu thất bại: ' + e.message }); }
    res.json(Object.assign(r, { restart: true }));
    // khởi động lại tiến trình (pm2 tự chạy lại) để mọi dữ liệu trong bộ nhớ (chợ, tổ đội, bang, người online) sạch hẳn
    setTimeout(() => { for (const p of [...world.players.values()]) try { world.removePlayer(p); } catch (e) { } db.flush().finally(() => process.exit(0)); }, 1500);
  });
  app.get('/api/admin/cleanup', auth, (req, res) => res.json(world.cleanup.preview(Math.max(1, +req.query.days || 180))));
  app.post('/api/admin/cleanup', auth, (req, res) => {
    const C = world.cleanup, b = req.body || {}, days = Math.max(0, +b.days || 0);
    let n = 0, what = '';
    if (b.what === 'logs') { n = C.clearLogs('logs', days); what = `nhật ký hệ thống${days ? ` cũ hơn ${days} ngày` : ''}`; }
    else if (b.what === 'chat') { n = C.clearLogs('chatLogs', days); what = `nhật ký chat${days ? ` cũ hơn ${days} ngày` : ''}`; }
    else if (b.what === 'nochar') { n = C.purgeList(C.find('nochar', 1)); what = 'tài khoản không có nhân vật (tạo hơn 1 ngày)'; }
    else if (b.what === 'inactive') { if (days < 7) return res.json({ error: 'Số ngày không online tối thiểu là 7' }); n = C.purgeList(C.find('inactive', days)); what = `tài khoản không online ${days} ngày`; }
    else if (b.what === 'auto') { db.data.config.autoCleanDays = Math.max(0, Math.min(3650, +b.days | 0)); db.markDirty(); act(req, `Đặt tự dọn tài khoản sau ${db.data.config.autoCleanDays || 'tắt'} ngày`); return res.json({ ok: true }); }
    else return res.json({ error: 'Không rõ thao tác' });
    act(req, `Dọn dẹp: xoá ${n} ${what}`);
    db.log('admin', `[${req.admin}] Dọn dẹp: xoá ${n} ${what}`);
    res.json({ ok: true, n });
  });

  // ----- Dữ liệu tham chiếu -----
  app.get('/api/admin/items', auth, (req, res) => res.json(Object.values(ITEMS).map(i => ({ id: i.id, name: i.name, type: i.type, rarity: i.rarity, lv: i.lv, slot: i.slot, price: i.price,
    icon: i.icon, tier: i.tier, stats: i.stats, desc: i.desc, set: i.set }))));
  // ---- Cửa hàng NPC: sửa danh sách hàng và giá (server/game/shops.js) ----
  const SHOPS = require('./game/shops');
  app.get('/api/admin/shops', auth, (req, res) => res.json(SHOPS.adminList(db)));
  app.post('/api/admin/shops/:npc', auth, (req, res) => {
    const id = req.params.npc;
    if (!SHOPS.DEF[id]) return res.status(400).json({ error: 'NPC không bán đồ' });
    if (!REALM.IS_MAIN) return res.status(400).json({ error: `Cửa hàng NPC của ${REALM.NAME} luôn giống server chính – hãy sửa ở trang quản trị server chính` });
    const cfg = db.data.config, shops = cfg.shops || (cfg.shops = {});
    if (req.body.reset) { delete shops[id]; act(req, `Khôi phục cửa hàng mặc định của ${id}`); }
    else {
      const clean = (arr, k) => (Array.isArray(arr) ? arr : []).slice(0, 300).filter(x => x && ITEMS[x.id]).map(x => ({ id: x.id, [k]: Math.max(0, Math.round(+x[k] || 0)) }));
      const gold = clean(req.body.gold, 'price').map(x => ({ id: x.id, price: x.price || ITEMS[x.id].price }));
      const knb = clean(req.body.knb, 'knb').filter(x => x.knb > 0);
      shops[id] = { gold, knb, base: SHOPS.baseOf(id) };   // base: món mặc định lúc lưu – món mới thêm vào game sau này vẫn tự hiện
      act(req, `Sửa cửa hàng ${id}: ${gold.length} món bán bằng lượng, ${knb.length} món bằng Nguyên Bảo`);
    }
    SHOPS.apply(db); db.markDirty();
    require('./realms').syncShops(db);   // server con (Tô Châu) bán giống hệt
    res.json({ ok: true, list: SHOPS.adminList(db) });
  });
  // boss: chỉ số, giờ xuất hiện, đồ rơi thêm
  const BOSSCFG = require('./game/bosscfg');
  app.get('/api/admin/bosscfg', auth, (req, res) => res.json(BOSSCFG.adminList(db)));
  app.post('/api/admin/bosscfg/:id', auth, (req, res) => {
    const id = req.params.id;
    if (!BOSSCFG.ALL[id]) return res.status(400).json({ error: 'Không có boss này' });
    const cfg = db.data.config, all = cfg.bosses || (cfg.bosses = {});
    if (req.body.reset) { delete all[id]; act(req, `Khôi phục boss ${BOSSCFG.ALL[id].name} về mặc định`); }
    else { all[id] = BOSSCFG.clean(req.body); act(req, `Sửa boss ${BOSSCFG.ALL[id].name}: ${all[id].drops.length} đồ rơi thêm${all[id].noDefault ? ', tắt đồ rơi mặc định' : ''}`); }
    BOSSCFG.apply(db); db.markDirty();
    res.json({ ok: true, list: BOSSCFG.adminList(db) });
  });

  // tỉ lệ cường hoá (không ghi nhật ký quản trị)
  const ENH = require('./data/enhance');
  const enhView = () => ({ rate: ENH.ENHANCE_RATE, def: ENH.DEFAULT_RATE, safe: ENH.ENHANCE_SAFE, max: ENH.ENHANCE_MAX, custom: Array.isArray(db.data.config.enhanceRate),
    cost: Array.from({ length: ENH.ENHANCE_MAX }, (_, p) => ENH.enhanceCost(p, 0)) });
  app.get('/api/admin/enhance', auth, (req, res) => res.json(enhView()));
  app.post('/api/admin/enhance', auth, (req, res) => {
    const cfg = db.data.config;
    if (req.body.reset) delete cfg.enhanceRate;
    else {
      const r = req.body.rate;
      if (!Array.isArray(r) || r.length !== ENH.ENHANCE_MAX) return res.status(400).json({ error: 'Dữ liệu tỉ lệ không hợp lệ' });
      cfg.enhanceRate = r.map(v => Math.round(Math.min(1, Math.max(0, +v || 0)) * 10000) / 10000);
    }
    ENH.applyRates(cfg.enhanceRate);
    io.emit('enhRate', ENH.ENHANCE_RATE);
    db.markDirty();
    res.json({ ok: true, ...enhView() });
  });
  app.get('/api/admin/maps', auth, (req, res) => res.json(Object.values(MAPS).filter(m => world.maps[m.id]).map(m => ({ id: m.id, name: m.name + (m.base ? ' · Khu ' + m.ch : m.chs ? ' · Khu 1' : ''), lv: m.lv, online: world.maps[m.id].players.size, monsters: [...world.maps[m.id].monsters.values()].filter(x => !x.dead).length }))));
  app.post('/api/admin/save', auth, (req, res) => { db.markDirty(); db.save(); act(req, 'Lưu dữ liệu thủ công'); res.json({ ok: true }); });
};
