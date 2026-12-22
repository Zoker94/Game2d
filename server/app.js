const fs = require('fs');
const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');
const { OAuth2Client } = require('google-auth-library');

const db = require('./db');
const { CLASSES } = require('./data/classes');
const { ITEMS, RARITY, SLOTS } = require('./data/items');
const { MONSTERS, BOSSES, SUMMON_BOSSES } = require('./data/monsters');
const { MAPS } = require('./data/maps');
const { NPCS } = require('./data/npcs');
const { World } = require('./game/world');
const { Features } = require('./game/features');
const U = require('./game/util');
const adminRoutes = require('./admin');
const { isOwner, ADMIN_EMAILS } = require('./owner');
const REALM = require('./realm');   // server đang chạy: Tương Dương (chính) / Tô Châu (tiến trình con)
const realms = REALM.IS_MAIN ? require('./realms') : null;

const PORT = process.env.PORT || 3000;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const ALLOW_DEV_LOGIN = process.argv.includes('--dev') || /^(1|true|yes)$/i.test(process.env.ALLOW_DEV_LOGIN || '');
const ADMIN_USER = process.env.ADMIN_USER || 'zoker941';
const ADMIN_PASS = process.env.ADMIN_PASS || 'huongchi1';
const SESSION_MS = 30 * 86400e3;

db.load();
// Tạo tài khoản quản trị mặc định
if (!db.data.admins[ADMIN_USER]) {
  db.data.admins[ADMIN_USER] = db.hashPassword(ADMIN_PASS);
  db.log('admin', `Khởi tạo tài khoản quản trị ${ADMIN_USER}`);
  db.markDirty();
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1); // chạy sau proxy (Render, Nginx...) để lấy đúng IP người chơi
// IP thật của người chơi: Cloudflare (cf-connecting-ip) > Nginx (x-real-ip) > x-forwarded-for > kết nối trực tiếp
function realIp(h, addr) {
  const cf = String(h['cf-connecting-ip'] || '').trim(), xr = String(h['x-real-ip'] || '').trim();
  const xff = String(h['x-forwarded-for'] || '').split(',').map(s => s.trim()).filter(Boolean);
  return (cf || xr || xff[xff.length - 1] || addr || '').replace(/^::ffff:/, '');
}
const privateIp = ip => !ip || /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1$|fc|fd|fe80)/i.test(ip);
app.use((req, res, next) => { Object.defineProperty(req, 'ip', { value: realIp(req.headers, req.socket.remoteAddress), configurable: true }); next(); });
if (realms) app.use(realms.httpProxy);   // /s/tochau/... -> server Tô Châu (trước express.json để giữ nguyên thân yêu cầu)
app.use(express.json({ limit: '200kb' }));
const server = http.createServer(app);
// nén gói tin lớn (trạng thái bản đồ đông người, dữ liệu túi đồ...): gói nhỏ hơn 1KB gửi thẳng để đỡ tốn CPU máy chủ
const io = new Server(server, { cors: { origin: false }, pingInterval: 10000, pingTimeout: 20000, perMessageDeflate: { threshold: 1024 }, destroyUpgrade: !realms });
if (realms) server.on('upgrade', realms.upgrade);   // WebSocket của server Tô Châu đi qua server chính
// server con chưa được mở: chỉ quản trị viên / tester vào được
const realmClosed = () => !REALM.IS_MAIN && !db.data.config.realmOpen;

const world = new World(io, db);
const features = new Features(world, db);
world.party = new (require('./game/party').Party)(world);
world.dungeon = new (require('./game/dungeon').Dungeon)(world);
world.sect = new (require('./game/sect').Sect)(world);
world.daihoi = new (require('./game/daihoi').DaiHoi)(world, features, db);
world.hoason = new (require('./game/hoason').HoaSon)(world, features, db);
world.tongkim = new (require('./game/tongkim').TongKim)(world, features, db);
new (require('./game/siege').Siege)(world, features, db);   // gắn world.siege
new (require('./game/mentor').Mentor)(world, db);   // gắn world.mentor (sư đồ)
new (require('./game/night').Night)(world, features, db);   // gắn world.night (quái đêm, rương ẩn, Thương Nhân Bí Ẩn)
new (require('./game/fishing').Fishing)(world, features, db);   // gắn world.fishing (câu cá, nấu ăn)
new (require('./game/topup').Topup)(world, db);
new (require('./game/rebirth').Rebirth)(world);   // trùng sinh – Chết Đi Sống Lại   // gắn world.topup (nạp Nguyên Bảo qua chuyển khoản)
new (require('./game/guildx').GuildX)(world, features, db);   // gắn world.guildx (nhiệm vụ bang, boss bang)
new (require('./game/presence').Presence)(world);
new (require('./game/treasure').Treasure)(world);
new (require('./game/weekrace').WeekRace)(world, features, db);
new (require('./game/cockfight').Cockfight)(world, features, db);   // gắn world.cockfight (chọi gà – Trường Gà ở Tương Dương)   // gắn world.weekRace (đua top tuần, tự trao thưởng cuối tuần)
new (require('./game/welcome').Welcome)(world, db);   // gắn world.welcome (popup chào mừng, x2 nạp đầu, gift code tân thủ)   // gắn world.treasure (Tàng Bảo Đồ, đào Thần Khí)   // gắn world.presence (bảng xác nhận có mặt trong sự kiện, chống treo máy)
world.cleanup = new (require('./game/cleanup').Cleanup)(world, features, db);
require('./game/shops').apply(db);   // cửa hàng NPC do quản trị viên sửa
require('./game/bosscfg').apply(db);   // chỉ số / giờ xuất hiện boss do quản trị viên sửa
require('./data/enhance').applyRates(db.data.config.enhanceRate);   // tỉ lệ cường hoá do quản trị viên sửa
world.divine = new (require('./game/divine').Divine)(world);
world.mining = new (require('./game/mining').Mining)(world);
world.comu = new (require('./game/comu').Comu)(world);
new (require('./game/bosschat').BossChat)(world);   // boss nói chuyện ở kênh Thế giới
world.hc = new (require('./game/huyetchien').HuyetChien)(world);
world.referral = new (require('./game/referral').Referral)(world);
new (require('./game/extra').Extra)(world);
new (require('./game/gacha').Gacha)(world);   // 🐢 Huyền Vũ Bảo Hạp (quay Thần Khí Huyền Vũ bằng Nguyên Bảo)
new (require('./game/vip').Vip)(world);
new (require('./game/pets').Pets)(world);
new (require('./game/bots').Bots)(world);
new (require('./game/noel').Noel)(world, features, db);   // gắn world.noel (Lễ Hội Giáng Sinh – bật / tắt ở trang quản trị)   // gắn world.bots (bot treo máy ở bãi luyện)   // gắn world.pets (thú cưng)   // gắn world.vip (VIP, Thẻ Tháng, Tích Nạp / Tích Tiêu)   // gắn world.extra (mua thêm lượt bằng Nguyên Bảo)
const { Social } = require('./game/social');
const social = new Social(world, features, db);
world.start();
// khởi động lại khi đang có người treo máy ở bãi luyện: treo tiếp cho họ (xem shutdown bên dưới)
if (Array.isArray(db.data.resumeAuto)) {
  const n = world.autoSrv.restore(db.data.resumeAuto);
  delete db.data.resumeAuto; db.markDirty();
  if (n) console.log(`Treo tiếp cho ${n} người chơi đang treo máy trước khi khởi động lại`);
}
// khởi động lại (cập nhật bản mới) khi đang có boss / sự kiện: dựng lại y như cũ (xem shutdown bên dưới)
if (db.data.resumeWorld) {
  try { const n = require('./game/resume').restore(world, db.data.resumeWorld); if (n) console.log('Giữ lại sau khởi động:', JSON.stringify(n)); } catch (e) { console.error('resume', e); }
  delete db.data.resumeWorld; db.markDirty();
}

// ---------------- Hỗ trợ xác thực ----------------
function createSession(userId) {
  const token = db.newToken();
  db.data.sessions[token] = { userId, exp: Date.now() + SESSION_MS };
  db.markDirty();
  return token;
}
function userFromToken(token) {
  const s = token && db.data.sessions[token];
  if (!s) return null;
  if (s.exp < Date.now()) { delete db.data.sessions[token]; return null; }
  return db.data.users[s.userId] || null;
}
function cleanupSessions() {
  const now = Date.now();
  for (const [t, s] of Object.entries(db.data.sessions)) if (s.exp < now) delete db.data.sessions[t];
  for (const [t, s] of Object.entries(db.data.adminSessions)) if (s.exp < now) delete db.data.adminSessions[t];
}
// Mở cửa thoải mái (giai đoạn open server): tắt giới hạn tài khoản online theo IP, nới giới hạn đăng nhập. Clone theo thiết bị chỉ cảnh báo, không chặn.
// Vẫn chặn tài khoản / thiết bị bị quản trị viên khoá. Đổi thành false để bật lại các giới hạn.
const OPEN_FREE = true;
const CLONE_LIM = 5;   // số tài khoản tối đa được tạo trên 1 thiết bị (chống nuôi clone)
const loginHits = new Map();
function rateLimited(ip, max = 20) {
  if (OPEN_FREE) max *= 5;   // nhiều người chung mạng (4G, quán net) đăng nhập cùng lúc
  const now = Date.now();
  const rec = loginHits.get(ip) || { n: 0, reset: now + 60000 };
  if (now > rec.reset) { rec.n = 0; rec.reset = now + 60000; }
  rec.n++;
  loginHits.set(ip, rec);
  return rec.n > max;
}
function publicUser(u) {
  return { id: u.id, name: u.name, username: u.username || null, owner: isOwner(u), panel: !!u.panel, email: u.email, avatar: u.avatar, hasChar: !!u.character, character: u.character ? { name: u.character.name, cls: u.character.cls, level: u.character.level, branch: u.character.branch || null } : null };
}

const googleClient = GOOGLE_CLIENT_ID ? new OAuth2Client(GOOGLE_CLIENT_ID) : null;

// ---------------- API công khai ----------------
app.get('/api/config', (req, res) => {
  res.json({ server: { id: REALM.ID, name: REALM.NAME }, closed: realmClosed(), googleClientId: GOOGLE_CLIENT_ID, devLogin: ALLOW_DEV_LOGIN, motd: db.data.config.motd, maintenance: db.data.config.maintenance, maintMsg: db.data.config.maintenance ? db.data.config.maintMsg || '' : '', maintEta: db.data.config.maintenance ? db.data.config.maintEta || '' : '', maintOpenAt: db.data.config.maintenance ? db.data.config.maintOpenAt || 0 : 0, now: Date.now(), online: require('./onlineshow').shown(REALM.ID, world.players.size, !realmClosed() && !db.data.config.maintenance) });
});

// danh sách server (màn đăng nhập chọn server). Chỉ server chính trả lời; server con không có danh sách
app.get('/api/servers', (req, res) => {
  if (!realms) return res.json({ list: [{ id: REALM.ID, name: REALM.NAME, open: !realmClosed(), up: true, online: world.players.size }] });
  res.json({ list: realms.list(db, world.players.size, true) });
});

app.post('/api/auth/google', async (req, res) => {
  if (rateLimited(req.ip)) return res.status(429).json({ error: 'Thử lại sau ít phút' });
  if (!googleClient) return res.status(500).json({ error: 'Máy chủ chưa cấu hình GOOGLE_CLIENT_ID' });
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: String(req.body.credential || ''), audience: GOOGLE_CLIENT_ID });
    const pl = ticket.getPayload();
    if (!pl || !pl.sub) throw new Error('invalid');
    if (pl.email && pl.email_verified === false) return res.status(403).json({ error: 'Email Google chưa xác minh' });
    let user = Object.values(db.data.users).find(u => u.googleId === pl.sub), created = false;
    if (!user) {
      const bl = devCreateBlocked(req.body, req.ip); if (bl) return res.status(403).json({ error: bl });
      created = true;
      const id = db.newId();
      user = db.data.users[id] = { id, googleId: pl.sub, email: pl.email || '', name: pl.name || 'Hiệp khách', avatar: pl.picture || '', createdAt: Date.now(), banned: false, muted: false };
      cloneWarn(user, req.body);
      db.log('user', `Tài khoản mới liên kết Google: ${user.email}`);
    }
    if (created) world.referral.apply(user, req.body.ref, req.ip, req.body.dev);   // tài khoản mới qua link mời
    if (!isOwner(user) && devBanned(req.body)) return res.status(403).json({ error: devBanned(req.body) });
    world.referral.touch(user, req.ip, req.body.dev, req.body.fp);
    user.lastLogin = Date.now();
    if (pl.email) user.email = pl.email;
    if (isOwner(user)) { user.isAdmin = true; user.banned = false; } // chủ server luôn có quyền, không thể bị khóa
    if (user.banned) return res.status(403).json({ error: 'Tài khoản đã bị khóa' + (user.banReason ? ': ' + user.banReason : '') });
    db.markDirty();
    res.json({ token: createSession(user.id), user: publicUser(user) });
  } catch (e) {
    res.status(401).json({ error: 'Xác thực Google thất bại' });
  }
});

// ---------- Chống clone: mỗi thiết bị (mã thiết bị lưu bền + vân tay máy) chỉ được TẠO tối đa devLimit tài khoản (mặc định 3; 0 = tắt) ----------
// đổi IP, xoá dữ liệu trình duyệt, mở ẩn danh vẫn bị nhận ra nhờ vân tay máy. Quản trị viên khoá được cả thiết bị (bannedDevs).
const cleanDev = v => String(v || '').replace(/[^a-z0-9]/gi, '').slice(0, 40);
const cleanFp = v => String(v || '').replace(/[^a-z0-9]/gi, '').slice(0, 24);
// dải mạng: IPv4 lấy 3 số đầu (/24), IPv6 lấy 3 nhóm đầu (/48) – cùng nhà / cùng trạm phát
const netOf = ip => { ip = String(ip || '').replace(/^::ffff:/, ''); return ip.includes(':') ? ip.split(':').slice(0, 3).join(':') : ip.split('.').slice(0, 3).join('.'); };
// tài khoản cùng máy: cùng mã thiết bị (chắc chắn), hoặc cùng vân tay máy VÀ cùng dải mạng (vân tay giống nhau ở các máy cùng đời
// nên không chặn chỉ vì trùng vân tay – trường hợp đó hiện ở trang quản trị để xem xét và khoá tay)
function devAccounts(dev, fp, ip) {
  dev = cleanDev(dev); fp = cleanFp(fp); const net = ip ? netOf(ip) : '';
  return Object.values(db.data.users).filter(u => !isOwner(u) && !u.isAdmin && ((dev && (u.devs || []).includes(dev)) ||
    (fp && net && (u.fps || []).includes(fp) && (u.ips || []).some(x => netOf(x) === net))));
}
function devBanned(b) {
  const dev = cleanDev(b && b.dev), fp = cleanFp(b && b.fp), ban = db.data.config.bannedDevs || [];
  return (dev && ban.includes(dev)) || (fp && ban.includes(fp)) ? 'Thiết bị này đã bị khoá do vi phạm. Liên hệ quản trị viên qua nhóm Zalo.' : null;
}
// Chỉ chặn tạo tài khoản khi QUẢN TRỊ VIÊN đã khoá thiết bị. Vượt số tài khoản / thiết bị (devLimit) thì KHÔNG chặn nữa
// (nhận diện máy hay nhầm: cùng đời máy + cùng mạng 4G / quán net) – chỉ đánh dấu cảnh báo để quản trị viên xem và tự khoá.
function devCreateBlocked(b, ip) {
  const bn = devBanned(b); if (bn) return bn;
  const lim = db.data.config.devLimit == null ? CLONE_LIM : db.data.config.devLimit | 0;
  if (b && lim > 0 && (b.dev || b.fp)) { const n = devAccounts(b.dev, b.fp, ip).length; if (n >= lim) b._cloneN = n; }
  return null;
}
// tài khoản vừa tạo trên máy đã có nhiều tài khoản: ghi cảnh báo (trang quản trị › Người chơi › lọc Nghi clone)
function cloneWarn(user, b) {
  if (!b || !b._cloneN) return;
  user.cloneWarn = { n: b._cloneN, at: Date.now() };
  db.log('clone', `⚠ Nghi clone: ${user.username || user.email || user.name} tạo trên thiết bị đã có ${b._cloneN} tài khoản (chỉ cảnh báo, không chặn)`);
}

// Đăng nhập thử nghiệm (CHỈ bật khi ALLOW_DEV_LOGIN=1, dùng cho môi trường phát triển)
// ---------- Đăng ký / đăng nhập bằng tài khoản & mật khẩu ----------
const USERNAME_RE = /^[a-zA-Z0-9_]{4,20}$/;
const findByUsername = name => { const l = String(name || '').toLowerCase(); return Object.values(db.data.users).find(u => u.username && u.username.toLowerCase() === l); };

app.post('/api/auth/register', (req, res) => {
  if (rateLimited('reg:' + req.ip, 5)) return res.status(429).json({ error: 'Bạn đăng ký quá nhiều lần, thử lại sau 1 phút' });
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');
  if (!USERNAME_RE.test(username)) return res.status(400).json({ error: 'Tên tài khoản 4-20 ký tự, chỉ gồm chữ không dấu, số và dấu _' });
  if (password.length < 6 || password.length > 64) return res.status(400).json({ error: 'Mật khẩu từ 6 đến 64 ký tự' });
  if (findByUsername(username)) return res.status(409).json({ error: 'Tên tài khoản đã có người dùng' });
  const bl = devCreateBlocked(req.body, req.ip); if (bl) return res.status(403).json({ error: bl });
  const id = db.newId();
  const user = db.data.users[id] = { id, username, pass: db.hashPassword(password), email: '', name: username, avatar: '', createdAt: Date.now(), lastLogin: Date.now(), banned: false, muted: false };
  cloneWarn(user, req.body);
  world.referral.apply(user, req.body.ref, req.ip, req.body.dev);   // tạo qua link mời (trước khi ghi IP / thiết bị của chính mình)
  world.referral.touch(user, req.ip, req.body.dev, req.body.fp);
  db.log('user', `Đăng ký tài khoản mới: ${username}`);
  db.markDirty();
  res.json({ token: createSession(user.id), user: publicUser(user) });
});

app.post('/api/auth/login', (req, res) => {
  if (rateLimited('login:' + req.ip, 10)) return res.status(429).json({ error: 'Đăng nhập sai quá nhiều lần, thử lại sau 1 phút' });
  const user = findByUsername(req.body.username);
  if (!user || !user.pass || !db.verifyPassword(String(req.body.password || ''), user.pass)) return res.status(401).json({ error: 'Sai tên tài khoản hoặc mật khẩu' });
  if (user.banned) return res.status(403).json({ error: 'Tài khoản đã bị khóa' + (user.banReason ? ': ' + user.banReason : '') });
  if (!isOwner(user) && devBanned(req.body)) return res.status(403).json({ error: devBanned(req.body) });
  world.referral.touch(user, req.ip, req.body.dev, req.body.fp);
  user.lastLogin = Date.now();
  db.markDirty();
  res.json({ token: createSession(user.id), user: publicUser(user) });
});

app.post('/api/auth/password', (req, res) => {
  const user = userFromToken((req.headers.authorization || '').replace('Bearer ', ''));
  if (!user || !user.pass) return res.status(401).json({ error: 'Không hỗ trợ' });
  if (!db.verifyPassword(String(req.body.oldPassword || ''), user.pass)) return res.status(400).json({ error: 'Mật khẩu cũ không đúng' });
  const np = String(req.body.newPassword || '');
  if (np.length < 6 || np.length > 64) return res.status(400).json({ error: 'Mật khẩu mới từ 6 đến 64 ký tự' });
  user.pass = db.hashPassword(np);
  db.markDirty();
  res.json({ ok: true });
});

app.post('/api/auth/dev', (req, res) => {
  if (!ALLOW_DEV_LOGIN) return res.status(404).json({ error: 'Không hỗ trợ' });
  const key = String(req.body.name || '').trim().slice(0, 30);
  if (!key) return res.status(400).json({ error: 'Nhập tên' });
  const gid = 'dev:' + key.toLowerCase();
  let user = Object.values(db.data.users).find(u => u.googleId === gid);
  if (!user) {
    const bl = devCreateBlocked(req.body, req.ip); if (bl) return res.status(403).json({ error: bl });
    const id = db.newId();
    user = db.data.users[id] = { id, googleId: gid, email: key + '@dev.local', name: key, avatar: '', createdAt: Date.now(), banned: false, muted: false };
    cloneWarn(user, req.body);
    world.referral.apply(user, req.body.ref, req.ip, req.body.dev);
  }
  world.referral.touch(user, req.ip, req.body.dev, req.body.fp);
  if (user.banned) return res.status(403).json({ error: 'Tài khoản đã bị khóa' });
  user.lastLogin = Date.now();
  db.markDirty();
  res.json({ token: createSession(user.id), user: publicUser(user) });
});

app.get('/api/me', (req, res) => {
  const u = userFromToken((req.headers.authorization || '').replace('Bearer ', ''));
  if (!u) return res.status(401).json({ error: 'Phiên đăng nhập hết hạn' });
  res.json({ user: publicUser(u) });
});

app.post('/api/auth/logout', (req, res) => {
  const t = (req.headers.authorization || '').replace('Bearer ', '');
  delete db.data.sessions[t];
  db.markDirty();
  res.json({ ok: true });
});

let gamedataCache = null;
app.get('/api/gamedata', (req, res) => {
  if (!gamedataCache) {
    const mons = {};
    for (const m of [...Object.values(MONSTERS), ...Object.values(BOSSES), ...Object.values(SUMMON_BOSSES)]) mons[m.id] = { name: m.name, lv: m.lv, sprite: m.sprite, color: m.color, boss: !!m.boss, el: m.el, art: m.art, size: m.size, world: m.world };
    mons.chest = { name: 'Bảo Rương', lv: 1, sprite: 'chest', color: '#ffd700' };
    mons.dem_ruong = { name: 'Dạ Minh Rương', lv: 1, sprite: 'chest', color: '#a080ff', hidden: 1 };
    for (const [id, m] of Object.entries(require('./game/daihoi').DH_MONS)) mons[id] = { name: m.name, lv: m.lv, sprite: m.sprite, color: m.color, boss: !!m.boss, el: 'kim', art: m.art };
    for (const [id, m] of Object.entries(require('./game/noel').NOEL_MONS)) mons[id] = { name: m.name, lv: 1, sprite: m.sprite, color: m.color, boss: false, xmas: m.xmas };   // quái sự kiện Giáng Sinh (vẽ ở xmas.js)
    for (const [id, m] of Object.entries(require('./game/siege').SIEGE_MONS)) mons[id] = { name: m.name, lv: m.lv, sprite: m.sprite, color: m.color, boss: false, el: 'kim', seal: 1 };
    for (const [id, m] of Object.entries(require('./game/tongkim').TK_MONS)) mons[id] = { name: m.name, lv: m.lv, sprite: m.sprite, color: m.color, boss: !!m.boss, el: 'kim', art: m.art, tk: m.side };
    const maps = {};
    for (const id in MAPS) {
      if (MAPS[id].instance || MAPS[id].base) continue;   // bản đồ phó bản tạm thời, bản sao của khu
      const m = MAPS[id], boss = Object.values(BOSSES).find(b => b.map === id);
      maps[id] = { name: m.name, lv: m.lv, pvp: m.pvp, safe: m.safe, theme: m.theme, minLv: m.minLv, tourney: m.tourney, town: m.town, sect: m.sect, duel: !!m.duelArena,
        portals: m.portals.map(p => ({ to: p.to, side: p.side })), boss: boss ? boss.name : null, mons: [...new Set((m.spawns || []).map(s => s.mon))] };
    }
    const npcs = {};
    for (const id in NPCS) npcs[id] = { name: NPCS[id].name, sprite: NPCS[id].sprite, color: NPCS[id].color };
    const E = require('./data/enhance');
    const M = require('./data/mounts');
    const mountExp = {};
    for (let l = 1; l <= M.MOUNT_MAX; l++) mountExp[l] = M.mountExpNext(l);
    gamedataCache = { enhance: { max: E.ENHANCE_MAX, safe: E.ENHANCE_SAFE, rate: E.ENHANCE_RATE, cost: Array.from({ length: 15 }, (_, p) => Array.from({ length: require('./data/items').TIERS.length }, (_, t) => E.enhanceCost(p, t))) },
      skillMax: require('./data/skillbooks').SKILL_MAX, outfits: require('./data/outfits').OUTFITS,
      branchFreeLv: require('./data/branches').BRANCH_FREE_LV, dragons: require('./data/dragons').DRAGONS, jianghu: require('./data/jianghu').JIANGHU, titles: require('./data/titles').TITLES, divineSets: Object.assign({}, require('./data/items').DIVINE_SETS, require('./data/items').SPECIAL_SETS), hvSet: require('./data/items').HV_SET, beastSets: require('./data/items').BEAST_SETS, mounts: M.MOUNTS, mountGear: require('./data/mountgear').clientConfig(), mountMax: M.MOUNT_MAX, mountExp, classes: CLASSES, story: require('./data/story'), gems: require('./data/gems').clientConfig(), attrs: require('./data/attrs').ATTRS, attrSuggest: require('./data/attrs').ATTR_SUGGEST, attrPerLv: require('./data/attrs').ATTR_PER_LEVEL, items: ITEMS, rarity: RARITY, brStat: require('./data/items').BR_STAT, brOffK: require('./data/items').BR_OFF_K, brAttr: require('./data/items').BR_ATTR, gearCap: require('./data/affixes').GEAR_CAP, critMax: 5, slots: Object.assign(Object.fromEntries(Object.entries(SLOTS).map(([k, v]) => [k, v.name])), { ring2: 'Nhẫn' }), monsters: mons, maps, npcs,
      elements: require('./data/affixes').ELEMENTS, affixes: Object.fromEntries(Object.entries(require('./data/affixes').AFFIX).map(([k, a]) => [k, { name: a.name, text: a.text }])), khac: require('./data/affixes').KHAC };
  }
  // nén gzip một lần rồi giữ lại (dữ liệu ~260KB -> ~40KB)
  if (!gamedataCache.skillStatus) {   // mô tả chiêu thức + hiệu ứng khống chế cho bảng Võ Công
    const { LORE } = require('./data/skilllore');
    for (const cl of Object.values(CLASSES)) for (const b of Object.values(cl.branches || {})) for (const sk of b.skills) if (LORE[sk.id]) sk.lore = LORE[sk.id];
    gamedataCache.skillStatus = require('./game/world').SKILL_STATUS;
  }
  if (!gamedataGz) gamedataGz = require('zlib').gzipSync(JSON.stringify(gamedataCache), { level: 9 });
  const tag = '"gd-' + BUILD + '"';   // dữ liệu game (bản đồ, vật phẩm…) chỉ đổi khi cập nhật: không đổi thì trả 304, khỏi tải lại
  res.set({ 'Cache-Control': 'no-cache', ETag: tag });
  if (req.headers['if-none-match'] === tag) return res.status(304).end();
  if (/\bgzip\b/.test(req.headers['accept-encoding'] || '')) res.set({ 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' }).type('json').send(gamedataGz);
  else res.json(gamedataCache);
});
let gamedataGz = null;

app.get('/api/leaderboard', (req, res) => {
  if (!features.lb.level) features.computeLeaderboard();
  res.json(features.lb);
});

adminRoutes(app, { db, world, features, io, rateLimited });

// ---------------- File tĩnh + đánh số phiên bản (không cần xóa cache khi cập nhật) ----------------
// BUILD đổi mỗi lần mã nguồn đổi (cả giao diện lẫn máy chủ): trang HTML luôn tải mới và gắn ?v=BUILD vào mọi file JS/CSS,
// người chơi đang mở bản cũ sẽ bị chặn bằng bảng "Phiên bản mới" cho tới khi tải lại trang.
// file có ?v được lưu lâu (immutable); file khác (hình, json) trình duyệt luôn hỏi lại (ETag → 304 nếu không đổi).
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const { CHANGELOG } = require('./data/changelog');
const BUILD = (() => {
  if (process.env.RENDER_GIT_COMMIT) return process.env.RENDER_GIT_COMMIT.slice(0, 10);
  const h = require('crypto').createHash('sha1');
  const walk = d => { for (const f of fs.readdirSync(d).sort()) { const fp = path.join(d, f), st = fs.statSync(fp); if (st.isDirectory()) walk(fp); else h.update(fp + st.size + ':' + st.mtimeMs); } };
  try { walk(PUBLIC_DIR); walk(__dirname); } catch (e) { h.update(String(Date.now())); }
  return h.digest('hex').slice(0, 10);
})();
// Hình ảnh / âm thanh trong public/assets lưu hẳn trên máy người chơi:
//  - mỗi file có mã băm nội dung (ASSET_MAN); URL gắn ?v=ASSET_VER nên trình duyệt giữ lâu (immutable), không hỏi lại máy chủ
//  - Service Worker (public/sw.js) cất vào bộ nhớ đệm của trình duyệt, chỉ tải lại đúng file nào có mã băm đổi
const ASSET_MAN = (() => {
  const m = {}, root = path.join(PUBLIC_DIR, 'assets'), crypto = require('crypto');
  const walk = d => { for (const f of fs.readdirSync(d).sort()) { const fp = path.join(d, f); if (fs.statSync(fp).isDirectory()) walk(fp); else m['/assets/' + path.relative(root, fp).split(path.sep).join('/')] = crypto.createHash('sha1').update(fs.readFileSync(fp)).digest('hex').slice(0, 10); } };
  try { walk(root); } catch (e) { }
  return m;
})();
// nhạc nền (public/music): phát dần bằng thẻ <audio>, KHÔNG qua Service Worker (để trình duyệt tự xin từng đoạn – Range);
// URL gắn ?v=MUSIC_VER (mã băm nội dung) nên trình duyệt giữ lâu, đổi file nhạc thì tự tải lại
const MUSIC_VER = (() => {
  const h = require('crypto').createHash('sha1'), dir = path.join(PUBLIC_DIR, 'music');
  try { for (const f of fs.readdirSync(dir).sort()) h.update(f).update(fs.readFileSync(path.join(dir, f))); } catch (e) { }
  return h.digest('hex').slice(0, 10);
})();
const ASSET_VER = require('crypto').createHash('sha1').update(JSON.stringify(ASSET_MAN)).digest('hex').slice(0, 10);
app.get('/asset-manifest.json', (req, res) => { res.set('Cache-Control', 'no-cache'); res.json({ v: ASSET_VER, files: ASSET_MAN }); });
// lịch sử cập nhật cho mục Cài đặt (người mới xem lại các bản cập nhật trước)
app.get('/api/changelog', (req, res) => { res.set('Cache-Control', 'no-cache'); res.json({ build: BUILD, list: CHANGELOG }); });
const htmlCache = {};
function sendHtml(res, file) {
  let html = htmlCache[file];
  if (!html) {
    html = fs.readFileSync(path.join(PUBLIC_DIR, file), 'utf8')
      .replace(/(src|href)="(\/[^"?#]+\.(?:js|css))"/g, `$1="$2?v=${BUILD}"`)
      .replace('<head>', `<head><script>window.BUILD=${JSON.stringify(BUILD)};window.AV=${JSON.stringify(ASSET_VER)};window.MV=${JSON.stringify(MUSIC_VER)}</script>`);
    htmlCache[file] = html;
  }
  res.set('Cache-Control', 'no-cache').type('html').send(html);
}
app.get('/', (req, res) => sendHtml(res, 'home.html'));   // trang chủ (giới thiệu, tải app, nút Chơi ngay)
app.get(['/server', '/server/', '/server.html'], (req, res) => sendHtml(res, 'server.html'));   // trang chọn server (Tương Dương / Tô Châu)
app.get(['/play', '/play/', '/index.html'], (req, res) => sendHtml(res, 'index.html'));   // game
app.get(['/admin', '/admin/', '/admin/index.html'], (req, res) => sendHtml(res, 'admin/index.html'));
// nén gzip file mã (js / css / json) – nén một lần, giữ trong bộ nhớ theo thời điểm sửa file
const gzCache = new Map();
app.use((req, res, next) => {
  if (req.method !== 'GET' || !/\.(js|css|json)$/.test(req.path) || !/\bgzip\b/.test(req.headers['accept-encoding'] || '')) return next();
  const fp = path.join(PUBLIC_DIR, path.normalize(decodeURIComponent(req.path)).replace(/^(\.\.[\/\\])+/, ''));
  if (!fp.startsWith(PUBLIC_DIR)) return next();
  fs.stat(fp, (err, st) => {
    if (err || !st.isFile()) return next();
    const tag = '"gz-' + st.size.toString(36) + '-' + Math.round(st.mtimeMs).toString(36) + '"';
    res.set({ 'Cache-Control': req.query.v ? 'public, max-age=31536000, immutable' : 'no-cache', ETag: tag, Vary: 'Accept-Encoding' });
    if (req.headers['if-none-match'] === tag) return res.status(304).end();
    let c = gzCache.get(fp);
    if (!c || c.tag !== tag) { c = { tag, buf: require('zlib').gzipSync(fs.readFileSync(fp), { level: 9 }) }; gzCache.set(fp, c); }
    res.set('Content-Encoding', 'gzip').type(path.extname(fp)).send(c.buf);
  });
});
app.use(express.static(PUBLIC_DIR, {
  extensions: ['html'], cacheControl: false,
  setHeaders: (res) => res.set('Cache-Control', res.req && res.req.query && res.req.query.v ? 'public, max-age=31536000, immutable' : 'no-cache')
}));

// ---------------- Socket.IO ----------------
io.use((socket, next) => {
  const user = userFromToken(socket.handshake.auth && socket.handshake.auth.token);
  if (!user) return next(new Error('auth'));
  if (user.banned) return next(new Error('banned'));
  if (realmClosed() && !user.isAdmin && !user.tester && !isOwner(user)) return next(new Error('closed'));   // server Tô Châu chưa mở
  if (db.data.config.maintenance && !user.isAdmin && !user.tester) return next(new Error('maintenance'));   // Tester do quản trị viên chọn được vào cả khi bảo trì
  // giới hạn số tài khoản đăng nhập cùng lúc trên 1 địa chỉ IP (cấu hình ipLimit, mặc định 3; 0 = tắt). Quản trị viên không tính.
  socket.ip = realIp(socket.handshake.headers, socket.handshake.address);
  const lim = db.data.config.ipLimit | 0;   // mặc định tắt: nhiều người 4G / quán net / ký túc xá dùng chung 1 IP
  if (!OPEN_FREE && lim > 0 && !privateIp(socket.ip) && !user.isAdmin && !isOwner(user)) {   // IP nội bộ = proxy không gửi IP thật: không chặn
    const ids = new Set();
    for (const s of io.sockets.sockets.values()) if (s.ip === socket.ip && s.user && s.user.id !== user.id && !s.user.isAdmin) ids.add(s.user.id);
    if (ids.size >= lim) return next(Object.assign(new Error('iplimit'), { data: { lim } }));
  }
  const ha = socket.handshake.auth || {};
  if (!isOwner(user) && !user.isAdmin && devBanned(ha)) return next(new Error('banned'));
  world.referral.touch(user, socket.ip, ha.dev, ha.fp);   // ghi thiết bị / vân tay cả với phiên đăng nhập cũ (không qua màn đăng nhập)
  socket.user = user;
  next();
});

const NAME_RE = /^[\p{L}\p{N}_]{3,14}$/u;

// gói tin có chuỗi hoặc khoá trùng tên thuộc tính của Object.prototype: tra bảng ITEMS[x], ROUTES[x]… sẽ ra hàm / prototype
const PROTO_NAMES = new Set(Object.getOwnPropertyNames(Object.prototype));
function protoKey(v, depth) {
  if (typeof v === 'string') return PROTO_NAMES.has(v);
  if (!v || typeof v !== 'object' || depth > 4) return false;
  if (Array.isArray(v)) { for (let i = 0; i < v.length && i < 300; i++) if (protoKey(v[i], depth + 1)) return true; return false; }
  for (const k of Object.keys(v)) if (PROTO_NAMES.has(k) || protoKey(v[k], depth + 1)) return true;
  return false;
}
io.on('connection', socket => {
  const user = socket.user;
  let player = null;

  { // nhớ IP / thiết bị cả khi vào bằng phiên cũ (không qua trang đăng nhập): link mời bạn chặn tự mời chính mình
    world.referral.touch(user, socket.ip, socket.handshake.auth && socket.handshake.auth.dev);
  }
  const hello = () => socket.emit('hello', { user: publicUser(user), motd: db.data.config.motd, build: BUILD, news: CHANGELOG[0] || null });
  hello();

  const on = (ev, fn) => socket.on(ev, (...args) => {
    if (args.some(a => protoKey(a, 0))) return;   // chặn khoá kiểu "__proto__", "constructor"… (làm hỏng dữ liệu / sập máy chủ)
    try { fn(...args); } catch (e) { console.error(`[socket ${ev}]`, e); }
    if (player && player.c && !Number.isFinite(player.c.gold)) { console.error(`[socket ${ev}] vàng không hợp lệ, đặt lại 0`); player.c.gold = 0; }
  });
  const inGame = fn => (...args) => { if (player && world.players.get(user.id) === player) fn(...args); };

  on('createChar', ({ name, cls, branch } = {}) => {
    if (user.character) return socket.emit('toast', { text: 'Tài khoản đã có nhân vật', type: 'error' });
    name = String(name || '').trim();
    if (!NAME_RE.test(name)) return socket.emit('toast', { text: 'Tên 3-14 ký tự, chỉ gồm chữ, số, dấu _', type: 'error' });
    if (!CLASSES[cls]) return socket.emit('toast', { text: 'Môn phái không hợp lệ', type: 'error' });
    const lower = name.toLowerCase();
    if (Object.values(db.data.users).some(u => u.character && u.character.name.toLowerCase() === lower)) return socket.emit('toast', { text: 'Tên nhân vật đã tồn tại', type: 'error' });
    user.character = U.newCharacter(name, cls);
    if (branch === 'noi' || branch === 'ngoai') user.character.branch = branch;   // hệ võ công chọn ngay khi tạo nhân vật
    db.log('user', `Tạo nhân vật ${name} (${CLASSES[cls].name})`, { user: user.id });
    db.markDirty();
    hello();
  });

  on('enter', () => {
    if (!user.character || player) return;
    player = world.addPlayer(user, socket);
    social.notifyFriends(player, true);
    if (user.character.guildId) socket.join('guild:' + user.character.guildId);
    features.ensureDaily(player);
    socket.emit('events', features.eventsView());
    socket.emit('daily', features.dailyView(player));
    socket.emit('checkin', features.checkinState(player));   // chưa điểm danh hôm nay: máy khách nhắc + chấm đỏ
    socket.emit('chat', { ch: 'sys', from: 'Hệ Thống', text: db.data.config.motd, t: Date.now() });
    (db.data.config.pins || []).forEach((x, i) => setTimeout(() => socket.connected && features.showPin(x, socket), 4000 + i * 20000));   // vào game thấy ngay thông báo ghim
    if (world.isGm(player)) features.sendPins(player);
    if (isOwner(user)) {
      socket.emit('chat', { ch: 'sys', from: 'Hệ Thống', text: '🛡️ Bạn là chủ server. Gõ /admin để mở trang quản trị, /help để xem lệnh.', t: Date.now() });
      if (!db.usingDatabase) socket.emit('notice', { text: '⚠ CẢNH BÁO: Máy chủ chưa cấu hình DATABASE_URL. Dữ liệu đang lưu vào file tạm và SẼ MẤT mỗi lần cập nhật / khởi động lại trên Render. Hãy thêm DATABASE_URL (Neon) trong Render → Environment.', type: 'admin' });
    }
    world.story.onJoin(player);
    setTimeout(() => socket.connected && player && world.welcome.send(player), 1800);   // popup chào mừng (tắt / sửa ở Cấu hình server)
    world.autoSrv.greet(player);
    if (world.vip) world.vip.remind(player);
    world.referral.onEnter(player);
    if (!user.character.tutorial.done) socket.emit('chat', { ch: 'sys', from: 'Hệ Thống', text: 'Mẹo: Làm theo khung Hướng Dẫn Tân Thủ ở góc trái để nhận quà!', t: Date.now() });
  });

  on('move', inGame(d => world.handleMove(player, d)));
  on('skill', inGame(d => world.useSkill(player, d && d.idx, d && d.target)));
  on('respawn', inGame(d => world.respawn(player, d && d.mode)));
  on('extra', inGame(d => world.extra.action(player, d)));
  on('gacha', inGame(d => world.gacha.action(player, d)));
  on('vip', inGame(d => world.vip.action(player, d)));
  on('pets', inGame(d => world.pets.action(player, d)));
  on('noel', inGame(d => world.noel.action(player, d)));   // Lễ Hội Giáng Sinh: Quà Noel, đổi quà   // bảng Thú cưng   // bảng Đặc Quyền   // mua thêm lượt (Kỳ Trân Các)
  on('dodge', inGame(d => world.dodge(player, d)));
  on('story', inGame(d => world.story.action(player, d)));
  on('pickup', inGame(d => world.pickupItem(player, d && typeof d.id === 'string' ? d.id : null)));
  on('mailbox', inGame(() => world.claimMailbox(player)));
  on('useItem', inGame(d => world.useItem(player, d && d.uid, d && d.n)));
  on('quickUse', inGame(d => {
    const kind = d && d.kind === 'mp' ? 'mp' : 'hp';
    if (!world.quickUse(player, kind, d && d.auto)) { if (d && d.auto) socket.emit('noPot', { kind }); else world.toast(player, 'Không còn thuốc!', 'error'); }
  }));
  on('equip', inGame(d => world.equip(player, d && d.uid, d && d.side)));
  on('mine', inGame(d => world.mining.dig(player, d && d.id)));
  on('comu', inGame(d => world.comu.action(player, d)));
  on('hc', inGame(d => world.hc.action(player, d)));
  on('ref', inGame(d => world.referral.action(player, d)));
  on('title', inGame(d => world.selectTitle(player, d && typeof d.id === 'string' ? d.id : null)));
  on('unequip', inGame(d => world.unequip(player, d && d.slot)));
  on('discard', inGame(d => world.discard(player, d && d.uid)));
  on('discardMany', inGame(d => world.discardMany(player, d && d.uids)));
  on('sortInv', inGame(() => world.sortInv(player)));
  on('npc', inGame(d => world.talkNpc(player, d && d.id)));
  on('buy', inGame(d => world.buy(player, d || {})));
  on('bank', inGame(d => world.bankOp(player, d)));
  on('pkMode', inGame(d => world.setPkMode(player, d && d.mode)));
  on('escort', inGame(d => world.escort.action(player, d)));
  on('sell', inGame(d => world.sell(player, d || {})));
  on('attr', inGame(d => world.attrAction(player, d)));
  on('meditate', inGame(() => world.toggleMeditate(player)));
  on('autoSrv', inGame(d => world.autoSrv.setState(player, d)));   // trạng thái tự động để máy chủ treo hộ khi rời trang
  on('away', inGame(d => world.autoSrv.setAway(player, d && d.v)));
  on('hb', inGame(() => world.autoSrv.heartbeat(player)));   // nhịp tim: mất nhịp lâu thì máy chủ treo hộ
  on('captcha', inGame(d => player.fishCap ? world.fishing.capAnswer(player, d) : world.autoSrv.captchaAnswer(player, d)));   // trả lời mã xác nhận treo máy
  on('channels', inGame(() => socket.emit('channels', world.channelsView(player))));   // danh sách khu của bản đồ đang đứng
  on('channel', inGame(d => world.switchChannel(player, d && d.ch)));
  on('craftCloak', inGame(d => world.craftCloak(player, d)));   // áo choàng ở bản đồ môn phái
  on('meFull', inGame(() => { player._meSent = null; player.dirtyMe = true; }));   // client mất bản cũ: gửi lại đủ
  on('party', inGame(d => world.party.action(player, d)));
  on('recall', inGame(() => world.startRecall(player)));
  on('rename', inGame(d => world.renameChar(player, d)));
  on('dungeon', inGame(d => world.dungeon.action(player, d)));
  on('market', inGame(d => world.market.action(player, d)));
  on('pg', cb => { if (typeof cb === 'function') cb(); });   // đo độ trễ mạng (ô FPS | ms trên HUD)
  on('sect', inGame(d => world.sect.action(player, d)));
  on('daihoi', inGame(d => {
    if (!d) return;
    if (d.op === 'enter' && world.nearNpc(player, 'dh_su_gia')) world.daihoi.enter(player);
    else if (d.op === 'leave' && player.mapId === 'dai_hoi') world.daihoi.leave(player);
    else if (d.op === 'view') world.daihoi.sync(player);
  }));
  on('hoason', inGame(d => world.hoason.action(player, d)));
  on('tongkim', inGame(d => world.tongkim.action(player, d)));
  on('siege', inGame(d => world.siege.action(player, d)));
  on('mentor', inGame(d => world.mentor.action(player, d)));
  on('mystery', inGame(d => world.night.action(player, d)));
  on('fish', inGame(d => world.fishing.action(player, d)));
  on('topup', inGame(d => world.topup.action(player, d)));
  on('guildx', inGame(d => world.guildx.action(player, d)));
  on('evCheck', inGame(d => world.presence.answer(player, d)));
  on('treasure', inGame(d => world.treasure.action(player, d)));
  on('cockfight', inGame(d => world.cockfight.action(player, d)));
  on('sellMany', inGame(d => world.sellMany(player, d && d.uids)));
  on('enhance', inGame(d => world.enhance(player, d || {})));
  on('gem', inGame(d => world.gems.action(player, d)));
  on('inherit', inGame(d => world.inherit(player, d || {})));
  on('flipBranch', inGame(d => world.flipBranch(player, d || {})));
  on('changeClass', inGame(d => world.changeClass(player, d || {})));
  on('mount', inGame(d => d && world.mountAction(player, d)));
  on('outfit', inGame(d => world.outfitAction(player, d)));   // mặc / cởi ngoại trang
  on('rebirth', inGame(d => world.rebirth.action(player, d)));
  on('dragon', inGame(d => d && world.selectDragon(player, d.el)));
  on('jianghu', inGame(d => d && world.selectJh(player, String(d.k || ''))));
  on('skillOp', inGame(d => d && world.skillAction(player, d)));
  on('adminPanel', () => features.openAdminPanel(user, socket));
  on('teleport', inGame(d => {
    if (!world.nearNpc(player, 'xa_phu')) return world.toast(player, 'Hãy gặp Xa Phu để đi xe', 'error');
    if (world.outlawBlock(player, 'đi xe Xa Phu – phải tự chạy bộ qua các bản đồ')) return;
    let t = require('./data/npcs').TELEPORTS.find(x => x.map === (d && d.map));
    const sm = require('./data/sect').SECT_MAP;
    if (!t && d && Object.values(sm).includes(d.map)) t = { map: d.map, price: sm[player.c.cls] === d.map ? 0 : 300 };   // bản đồ môn phái
    if (!t) return;
    if (player.c.gold < t.price) return world.toast(player, 'Không đủ ngân lượng', 'error');
    if (player.c.level < (MAPS[t.map].minLv || 1)) return world.toast(player, `Cần cấp ${MAPS[t.map].minLv}`, 'error');
    player.c.gold -= t.price;
    world.teleport(player, t.map);
  }));
  on('tutorialClaim', inGame(() => world.claimTutorial(player)));
  on('daily', inGame(() => { world.story.check(player); socket.emit('daily', features.dailyView(player)); }));
  on('dailyClaim', inGame(d => features.claimDaily(player, d && d.id)));
  on('eventPanel', inGame(() => socket.emit('eventPanel', features.eventPanel(player))));
  on('wheel', inGame(() => features.spinWheel(player)));
  on('checkin', inGame(d => features.doCheckin(player, !!(d && d.fix))));
  on('giftcode', inGame(d => features.redeemCode(player, d && d.code)));
  on('giftcodes', inGame(() => socket.emit('giftcodes', features.giftView(player))));
  on('lantern', inGame(d => features.exchangeLantern(player, d && d.idx)));
  on('chat', inGame(d => features.chat(player, d || {})));
  on('guild', inGame(d => d && d.op ? features.guildAction(player, d) : features.guildPanel(player)));
  on('lb', inGame(() => { if (!features.lb.level) features.computeLeaderboard(); socket.emit('lb', features.lb); }));
  on('online', inGame(() => socket.emit('online', [...world.players.values()].filter(p => user.isAdmin || isOwner(user) || !world.gmOn(p, 'hide')).map(p => ({ name: p.c.name, cls: p.c.cls, level: p.c.level, map: MAPS[p.mapId].name })))));
  on('setQuick', inGame(d => { if (d && ITEMS[d.id]) { if (d.kind === 'mp') player.c.quickMp = d.id; else player.c.quickHp = d.id; player.dirtyMe = true; } }));

  on('inspect', inGame(d => d && social.inspect(player, d.name != null ? null : d.id, d.name != null ? String(d.name).slice(0, 20) : null)));
  on('friend', inGame(d => d && social.friend(player, d)));
  on('trade', inGame(d => d && social.trade(player, d)));
  on('duel', inGame(d => world.duel.action(player, d)));
  on('blockInv', inGame(d => world.setBlockInv(player, d)));
  on('hideGear', inGame(d => { player.c.hideGear = !!(d && d.on); player.dirtyMe = true; db.markDirty(); }));   // Cài đặt: ẩn trang bị khi người khác xem thông tin
  on('ginvite', inGame(d => d && social.guildInvite(player, d)));

  socket.on('disconnect', () => {
    if (!player) return;
    social.leave(player);
    // đang bật tự động ở bãi luyện: máy chủ giữ nhân vật lại treo hộ (tối đa 8 giờ), vào lại là nhận lại
    if (world.players.get(user.id) === player && world.autoSrv.canOffline(player)) world.autoSrv.goOffline(player);
    else world.removePlayer(player);
  });
});

// Lưu định kỳ
setInterval(() => {
  for (const p of world.players.values()) { p.c.x = p.x; p.c.y = p.y; p.c.map = p.mapId; }
  db.markDirty();
  db.save();
}, 15000);
setInterval(cleanupSessions, 3600e3);
try { if (REALM.IS_MAIN) world.adminPackOnce('thanhvan', 'thanhvan_1', { knb: 8000, gold: 5000000000 }); } catch (e) { console.error('quà admin', e); }
// code đền bù sự cố máy chủ 18–19/12: 100 Nguyên Bảo, cần đã Trùng Sinh ≥ 1 lần, hạn 24 giờ kể từ lần khởi động đầu tiên có bản này (mỗi server tạo 1 lần)
if (!db.data.giftcodes.DENBU1912 && !db.data.config.denbu1912) {
  db.data.giftcodes.DENBU1912 = { reward: { gold: 0, knb: 100, exp: 0, items: [] }, maxUses: 0, exp: Date.now() + 86400e3, usedBy: [], created: Date.now(), pub: true, bind: false, note: 'Đền bù sự cố máy chủ tối 18–19/12', minLv: 0, minRb: 1 };
  db.data.config.denbu1912 = 1; db.log('giftcode', 'Tạo code đền bù DENBU1912 (100 Nguyên Bảo, Trùng Sinh ≥ 1, hạn 24 giờ)'); db.markDirty();
}
// quà toàn server 22/12 (chủ server yêu cầu): mọi nhân vật +100.000 Nguyên Bảo, +100.000.000 lượng – chạy 1 lần mỗi server (cờ config.gift2212)
if (!db.data.config.gift2212) {
  let n = 0;
  for (const u of Object.values(db.data.users)) { const c = u && u.character; if (!c) continue; c.knb = (c.knb | 0) + 100000; c.gold = (+c.gold || 0) + 100000000; c.gift2212Note = 1; n++; }
  db.data.config.gift2212 = Date.now(); db.log('admin', `Quà toàn server 22/12: ${n} nhân vật +100.000 Nguyên Bảo, +100.000.000 lượng`); db.markDirty();
  console.log(`[quà toàn server] đã tặng ${n} nhân vật`);
}
try { world.lockOldLanterns(); } catch (e) { console.error('khoá Hoa Đăng cũ', e); }   // 1 lần: Hoa Đăng cũ trong túi / Tiền Trang / Hòm Đồ / chợ thành đồ khoá
if (!db.data.config.cloneFix5) { db.data.config.cloneFix5 = 1; db.data.config.devLimit = CLONE_LIM; if ((db.data.config.tradeLv | 0) < 30) db.data.config.tradeLv = 30; db.markDirty(); }   // clone tối đa 5 / thiết bị, giao dịch từ cấp 30
if (!db.data.config.ipLimFix) { db.data.config.ipLimFix = 1; if (db.data.config.ipLimit == null || db.data.config.ipLimit === 3) db.data.config.ipLimit = 0; db.markDirty(); }   // bỏ giới hạn 3 tài khoản / IP (chặn nhầm người chơi dùng chung mạng)
// Hẹn giờ mở cửa: tới config.maintOpenAt (ms) thì tự tắt bảo trì, người chơi vào được (đặt ở trang quản trị > Cấu hình)
const OPEN_SEED = Date.UTC(2026, 10, 5, 12, 0);   // lịch Open server: 19:00 ngày 05/11/2026 giờ Việt Nam
if (!db.data.config.openSeeded) {
  db.data.config.openSeeded = 1;
  if (Date.now() < OPEN_SEED) { db.data.config.maintOpenAt = OPEN_SEED; if (db.data.config.maintenance) db.data.config.maintEta = '19:00 tối nay (05/11)'; }
  db.markDirty();
}
setInterval(() => {
  const c = db.data.config;
  if (!c.maintOpenAt || Date.now() < c.maintOpenAt) return;
  c.maintOpenAt = 0;
  if (c.maintenance) {
    c.maintenance = false; c.maintEta = '';
    console.log('[open] Hết giờ hẹn: tắt bảo trì, mở cửa cho người chơi');
    try { db.log('admin', 'Tự động tắt bảo trì theo giờ hẹn – máy chủ mở cửa'); } catch (e) { }
    io.emit('chat', { ch: 'sys', from: 'Hệ Thống', t: Date.now(), text: '🎉 Máy chủ đã mở cửa! Chào mừng các đại hiệp vào giang hồ Võ Lâm 2D.' });
  }
  db.markDirty(); db.save();
}, 5000);

// Giữ máy chủ miễn phí (Render) không bị ngủ: tự gọi địa chỉ công khai mỗi 10 phút
const KEEP_AWAKE_URL = process.env.KEEP_AWAKE_URL || process.env.RENDER_EXTERNAL_URL;
if (KEEP_AWAKE_URL && process.env.KEEP_AWAKE !== '0') {
  setInterval(() => { fetch(KEEP_AWAKE_URL.replace(/\/$/, '') + '/api/config').catch(() => {}); }, 10 * 60000);
}

let shuttingDown = false;
async function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log('Đang lưu dữ liệu...');
  try { db.data.resumeAuto = world.autoSrv.snapshot(); } catch (e) { console.error(e); }   // ai đang treo máy: khởi động xong treo tiếp
  try { db.data.resumeWorld = require('./game/resume').snapshot(world); } catch (e) { console.error(e); }   // boss / sự kiện đang chạy: khởi động xong giữ nguyên
  for (const p of [...world.players.values()]) world.removePlayer(p);
  try { await db.flush(); } catch (e) { console.error(e); }
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
if (realms) process.on('exit', () => realms.stopAll());
// ----- server con (Tô Châu): nhận lệnh mở / đóng + tiền nạp từ server chính qua kênh IPC -----
if (!REALM.IS_MAIN && process.send) {
  process.on('disconnect', shutdown);   // server chính dừng / khởi động lại: lưu dữ liệu rồi dừng theo
  process.on('message', m => {
    if (!m || typeof m !== 'object') return;
    if (m.open != null) {
      const c = db.data.config, was = !!c.realmOpen;
      c.realmOpen = !!m.open; db.markDirty();
      if (was && !c.realmOpen) for (const p of [...world.players.values()]) if (!p.user.isAdmin && !p.user.tester && !isOwner(p.user)) { p.socket.emit('kicked', { reason: `Server ${REALM.NAME} đã tạm đóng` }); world.removePlayer(p); p.socket.disconnect(true); }
      if (!was && c.realmOpen) { db.log('admin', `Server ${REALM.NAME} mở cửa`); io.emit('chat', { ch: 'sys', from: 'Hệ Thống', t: Date.now(), text: `🎉 Server ${REALM.NAME} đã chính thức mở cửa!` }); }
    }
    if (m.bank) { db.data.config.bank = m.bank; db.markDirty(); }
    if (m.x2ev !== undefined) { db.data.config.x2ev = m.x2ev || null; db.markDirty(); }   // sự kiện nạp x2 theo server chính
    if (m.shops && typeof m.shops === 'object') { db.data.config.shops = m.shops; require('./game/shops').apply(db); db.markDirty(); }   // cửa hàng NPC theo server chính   // tài khoản nhận nạp tiền theo server chính
    if (m.topup && world.topup) world.topup.autoMatch(m.topup);
  });
  process.on('error', e => console.error('[ipc] mất liên lạc với server chính:', e && e.message));   // server chính vừa tắt / khởi động lại: không sập theo
  setInterval(() => { try { if (process.connected) process.send({ online: world.players.size, maint: !!db.data.config.maintenance }, () => { }); } catch (e) { } }, 10000);   // kèm trạng thái bảo trì cho trang chọn server
}

server.listen(PORT, () => {
  console.log(`Võ Lâm 2D – server ${REALM.NAME} đang chạy tại http://localhost:${PORT}`);
  if (process.send) try { process.send({ ready: 1 }); } catch (e) { }
  if (realms) realms.start(db);
  console.log(`Trang quản trị: http://localhost:${PORT}/admin/`);
  console.log('Chủ server (Google):', ADMIN_EMAILS.join(', '));
  console.log(db.usingDatabase ? 'Lưu dữ liệu: Postgres (DATABASE_URL)' : 'Lưu dữ liệu: file ' + (process.env.DATA_DIR || 'data/') + 'db.json');
  if (!GOOGLE_CLIENT_ID) console.warn('⚠ Chưa đặt GOOGLE_CLIENT_ID - đăng nhập Google sẽ không hoạt động.');
  if (ALLOW_DEV_LOGIN) console.warn('⚠ ALLOW_DEV_LOGIN đang bật - chỉ dùng khi phát triển!');
});

module.exports = { app, server, world, features };
