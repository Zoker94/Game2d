// lưới an toàn: lỗi mạng / kết nối CSDL rơi vãi (ECONNRESET, ETIMEDOUT, EPIPE…) chỉ ghi log, không làm sập máy chủ;
// lỗi khác vẫn thoát để pm2 khởi động lại sạch sẽ
const NET_ERR = /ECONNRESET|ETIMEDOUT|EPIPE|ECONNREFUSED|ENOTFOUND|EAI_AGAIN|ERR_IPC_CHANNEL_CLOSED|Connection terminated|terminating connection/i;
process.on('uncaughtException', e => {
  if (e && (NET_ERR.test(e.code || '') || NET_ERR.test(e.message || ''))) { console.error('[mạng] bỏ qua lỗi kết nối:', e.code || '', e.message); return; }
  console.error('Lỗi nghiêm trọng, khởi động lại:', e); process.exit(1);
});
process.on('unhandledRejection', e => {
  if (e && (NET_ERR.test(e.code || '') || NET_ERR.test(e.message || ''))) { console.error('[mạng] bỏ qua lỗi kết nối (promise):', e.code || '', e.message); return; }
  console.error('Promise lỗi chưa xử lý:', e);
});
// Điểm khởi động: kết nối dữ liệu (Postgres nếu có DATABASE_URL, ngược lại file JSON) rồi chạy game.
const db = require('./db');
db.init()
  .then(() => require('./app'))
  .catch(e => { console.error('Không thể khởi động:', e); process.exit(1); });
