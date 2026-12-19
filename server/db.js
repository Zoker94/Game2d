// Lưu trữ dữ liệu dạng JSON (ghi nguyên tử, tự động lưu định kỳ).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const FILE = path.join(DATA_DIR, 'db.json');

const defaults = () => ({
  users: {},          // id -> user
  sessions: {},       // token -> { userId, exp }
  guilds: {},         // id -> guild
  admins: {},         // username -> { salt, hash }
  adminSessions: {},  // token -> { username, exp }
  giftcodes: {},      // code -> { reward, uses, maxUses, usedBy: [], exp }
  config: {
    expRate: 1, dropRate: 1, goldRate: 1,
    motd: 'Chào mừng đến với Võ Lâm 2D! Chúc các đại hiệp hành tẩu giang hồ vui vẻ.',
    maintenance: false,
    vipDropBase: 0.004,
    autoEvents: true
  },
  logs: [],           // nhật ký quản trị / hệ thống
  chatLogs: [],
  stats: { created: Date.now(), peakOnline: 0 }
});

let data = defaults();
let dirty = false;
let initialized = false;

// ---------- Cơ sở dữ liệu Postgres (tùy chọn, dùng khi có DATABASE_URL) ----------
// Mỗi người chơi là 1 dòng 'u:<id>', các phần còn lại 's:<tên>'. Chỉ ghi các dòng thay đổi.
const DATABASE_URL = process.env.DATABASE_URL || '';
const TABLE = /^[a-z_][a-z0-9_]{0,40}$/.test(process.env.DB_TABLE || '') ? process.env.DB_TABLE : 'vl_store';   // mỗi server 1 bảng riêng (Tô Châu: vl_store_tochau)
let pool = null;
const lastSaved = new Map();
let saving = null;
// dòng lớn hay đổi (nhật ký hệ thống / chat / Cổ Mộ, câu boss đã nói…): ghi tối đa 10 phút / lần thay vì 15 giây / lần – đỡ tốn hạn mức ghi của gói Postgres.
// Dữ liệu người chơi (u:<id>) vẫn ghi mỗi lần lưu. Tắt máy chủ (flush) thì ghi hết.
const BIG_ROW = 50000, BIG_EVERY = 10 * 60000;
const bigAt = new Map();
let forceAll = false;

function parseLoaded(raw) {
  const d = defaults();
  const out = Object.assign(d, raw);
  out.config = Object.assign(defaults().config, raw.config || {});
  return out;
}

async function init(opts = {}) {
  if (initialized) return data;
  if (DATABASE_URL || opts.pool) {
    if (opts.pool) pool = opts.pool;
    else {
      const { Pool } = require('pg');
      const local = /localhost|127\.0\.0\.1/.test(DATABASE_URL);
      pool = new Pool({ connectionString: DATABASE_URL, ssl: local ? false : { rejectUnauthorized: false }, max: 4, keepAlive: true });
      // kết nối rảnh bị máy chủ CSDL / mạng cắt (ECONNRESET…): chỉ ghi log, lần lưu sau tự mở kết nối mới – KHÔNG để sập cả game
      pool.on('error', e => console.error('[db] mất kết nối Postgres (tự kết nối lại):', e && e.message));
    }
    await pool.query(`CREATE TABLE IF NOT EXISTS ${TABLE} (k TEXT PRIMARY KEY, v JSONB NOT NULL, updated TIMESTAMPTZ DEFAULT now())`);
    const { rows } = await pool.query(`SELECT k, v FROM ${TABLE}`);
    const raw = { users: {} };
    for (const r of rows) {
      const v = typeof r.v === 'string' ? JSON.parse(r.v) : r.v;
      if (r.k.startsWith('u:')) raw.users[r.k.slice(2)] = v;
      else if (r.k.startsWith('s:')) raw[r.k.slice(2)] = v;
      lastSaved.set(r.k, JSON.stringify(v));
    }
    data = parseLoaded(raw);
    console.log(`[db] Postgres: đã tải ${Object.keys(data.users).length} tài khoản`);
  } else {
    loadFile();
  }
  initialized = true;
  return data;
}

function rowsOf() {
  const m = new Map();
  for (const [id, u] of Object.entries(data.users)) m.set('u:' + id, JSON.stringify(u));
  for (const k of Object.keys(data)) if (k !== 'users') m.set('s:' + k, JSON.stringify(data[k]));
  return m;
}

async function savePg() {
  const cur = rowsOf();
  const changed = [];
  const now = Date.now();
  let held = false;
  for (const [k, v] of cur) {
    if (lastSaved.get(k) === v) continue;
    if (!forceAll && k.startsWith('s:') && v.length > BIG_ROW && now - (bigAt.get(k) || 0) < BIG_EVERY) { held = true; continue; }   // dòng lớn: chờ tới lượt
    changed.push([k, v]);
  }
  if (held) dirty = true;   // còn dòng lớn chưa ghi: lần lưu sau xét lại
  const removed = [...lastSaved.keys()].filter(k => !cur.has(k));
  if (!changed.length && !removed.length) return;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (let i = 0; i < changed.length; i += 100) {
      const chunk = changed.slice(i, i + 100);
      const params = [], vals = [];
      chunk.forEach(([k, v], j) => { params.push(k, v); vals.push(`($${j * 2 + 1}, $${j * 2 + 2}::jsonb, now())`); });
      await client.query(`INSERT INTO ${TABLE} (k, v, updated) VALUES ${vals.join(',')} ON CONFLICT (k) DO UPDATE SET v = EXCLUDED.v, updated = now()`, params);
    }
    if (removed.length) await client.query(`DELETE FROM ${TABLE} WHERE k = ANY($1)`, [removed]);
    await client.query('COMMIT');
    for (const [k, v] of changed) { lastSaved.set(k, v); if (k.startsWith('s:') && v.length > BIG_ROW) bigAt.set(k, now); }
    for (const k of removed) lastSaved.delete(k);
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    throw e;
  } finally { client.release(); }
}

// ---------- File JSON (mặc định) ----------
function loadFile() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    if (fs.existsSync(FILE)) data = parseLoaded(JSON.parse(fs.readFileSync(FILE, 'utf8')));
  } catch (e) {
    console.error('[db] load failed, starting fresh:', e.message);
    data = defaults();
  }
}

function load() {
  if (!initialized) { loadFile(); initialized = true; }
  return data;
}

function save() {
  if (!dirty) return saving || Promise.resolve();
  if (pool) {
    if (saving) return saving;
    dirty = false;
    saving = savePg().catch(e => { dirty = true; console.error('[db] save failed:', e.message); }).finally(() => { saving = null; });
    return saving;
  }
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(data));
    fs.renameSync(tmp, FILE);
    dirty = false;
  } catch (e) { console.error('[db] save failed:', e.message); }
  return Promise.resolve();
}

// Ghi toàn bộ thay đổi còn lại (dùng khi tắt máy chủ)
async function flush() {
  if (saving) await saving;
  dirty = true; forceAll = true;
  try { await save(); } finally { forceAll = false; }
}

function markDirty() { dirty = true; }

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}
function verifyPassword(password, rec) {
  if (!rec) return false;
  const h = crypto.scryptSync(password, rec.salt, 64);
  const expected = Buffer.from(rec.hash, 'hex');
  return h.length === expected.length && crypto.timingSafeEqual(h, expected);
}

function log(type, text, extra) {
  data.logs.push({ t: Date.now(), type, text, ...(extra || {}) });
  if (data.logs.length > 2000) data.logs.splice(0, data.logs.length - 2000);
  dirty = true;
}

const newId = () => crypto.randomBytes(8).toString('hex');
const newToken = () => crypto.randomBytes(24).toString('hex');

module.exports = {
  get data() { return data; },
  init, load, save, flush, markDirty, get usingDatabase() { return !!pool; }, hashPassword, verifyPassword, log, newId, newToken
};
