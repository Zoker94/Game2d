// Icon vẽ riêng cho đồ Tứ Linh (server/data/items.js BEAST_SETS): 'tl:<loại>' Thanh Long, 'ct:<loại>' Chu Tước.
// Loại: kiểu vũ khí (w_sword, w_staff…), 'amulet' (dây chuyền), 'ring' (nhẫn trái). Vẽ trên lưới 48x48 rồi phóng 2 lần (96x96).
//  - Thanh Long: rồng xanh phương Đông – vảy lam ngọc, long châu phát sáng, viền vàng, tia sét.
//  - Chu Tước: chim lửa phương Nam – lông vũ đỏ cam, hoả châu rực, viền vàng, tàn lửa.
(function () {
  const cache = {};
  const PAL = {
    tl: { c: ['#06163a', '#0c2f72', '#1a5cc8', '#3a9bff', '#a8e4ff'], glow: 'rgba(70,160,255,.5)', orb: ['#ffffff', '#a8e4ff', '#3a9bff', '#1a5cc8'], halo: 'rgba(160,230,255,.75)', halo0: 'rgba(60,150,255,0)', paper: '#eaf4ff' },
    ct: { c: ['#3a0806', '#7a1408', '#d03a10', '#ff8a2a', '#ffe08a'], glow: 'rgba(255,110,40,.5)', orb: ['#ffffff', '#fff0a0', '#ffa030', '#e0401a'], halo: 'rgba(255,200,120,.8)', halo0: 'rgba(255,90,20,0)', paper: '#fff4e0' },
    ap: { c: ['#3a0408', '#a8101c', '#e8283a', '#ff6a6a', '#ffd0d0'], glow: 'rgba(255,60,80,.5)', orb: ['#ffffff', '#ff9a9a', '#e8283a', '#8a0a14'], halo: 'rgba(255,140,150,.7)', halo0: 'rgba(255,40,60,0)', paper: '#fff0f0' }
  };
  // Set Apple: quả táo đỏ bóng, cuống nâu, lá xanh (dùng làm ngọc giữa áo / mũ / giày / găng)
  function apple(g, x, y, r) {
    const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.3, r * 0.1, x, y, r * 1.1);
    gr.addColorStop(0, '#ffd0d0'); gr.addColorStop(0.3, '#ff4a5a'); gr.addColorStop(1, '#8a0a14');
    g.fillStyle = gr; g.beginPath(); g.arc(x - r * 0.35, y, r * 0.75, 0, Math.PI * 2); g.arc(x + r * 0.35, y, r * 0.75, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#5a2a0a'; g.lineWidth = Math.max(0.8, r * 0.18); g.beginPath(); g.moveTo(x, y - r * 0.55); g.lineTo(x + r * 0.15, y - r * 1.1); g.stroke();
    g.fillStyle = '#3ac040'; g.beginPath(); g.ellipse(x + r * 0.5, y - r * 0.95, r * 0.45, r * 0.2, -0.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(x - r * 0.6, y - r * 0.35, Math.max(1, r * 0.25), Math.max(1, r * 0.25));
  }
  // mũ / giày / găng (dùng cho Set Apple; bảng màu pal, ngọc giữa deco)
  function gear(g, kind, pal, deco) {
    const [d0, d1, d2, d3] = pal; g.lineJoin = 'round'; g.strokeStyle = d0; g.lineWidth = 1.2;
    if (kind === 'helmet') {
      g.fillStyle = d1; g.beginPath(); g.moveTo(10, 36); g.quadraticCurveTo(10, 12, 24, 10); g.quadraticCurveTo(38, 12, 38, 36); g.closePath(); g.fill(); g.stroke();
      { const gr = g.createLinearGradient(10, 0, 38, 0); gr.addColorStop(0, d1); gr.addColorStop(0.5, d3); gr.addColorStop(1, d1); g.fillStyle = gr; g.beginPath(); g.moveTo(13, 34); g.quadraticCurveTo(13, 15, 24, 13); g.quadraticCurveTo(35, 15, 35, 34); g.closePath(); g.fill(); }
      g.fillStyle = GOLD[1]; g.fillRect(9, 33, 30, 5); g.fillStyle = GOLD[3]; g.fillRect(9, 33, 30, 1.5);
      for (const x of [16, 24, 32]) { g.fillStyle = GOLD[2]; g.beginPath(); g.moveTo(x - 3, 14); g.lineTo(x, 4 + (x === 24 ? -2 : 2)); g.lineTo(x + 3, 14); g.fill(); }   // vương miện
      deco(g, 24, 24, 5.5);
    } else if (kind === 'boots') {
      for (const ox of [0, 18]) {
        g.fillStyle = d1; g.beginPath(); g.moveTo(8 + ox, 8); g.lineTo(20 + ox, 8); g.lineTo(20 + ox, 34); g.lineTo(26 + ox, 38); g.lineTo(26 + ox, 44); g.lineTo(6 + ox, 44); g.lineTo(8 + ox, 30); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = d2; g.fillRect(10 + ox, 10, 8, 22);
        g.fillStyle = GOLD[2]; g.fillRect(7 + ox, 8, 14, 4); g.fillRect(6 + ox, 41, 20, 3);
        deco(g, 14 + ox, 22, 3.2);
      }
    } else {   // gloves
      g.fillStyle = d1; g.beginPath(); g.moveTo(12, 44); g.lineTo(12, 18); g.lineTo(36, 18); g.lineTo(38, 44); g.closePath(); g.fill(); g.stroke();
      for (let i = 0; i < 4; i++) { const sh = i === 0 || i === 3 ? 4 : 0; g.fillStyle = i % 2 ? d2 : d3; g.fillRect(12 + i * 6.3, 8 + sh, 5, 12 - sh); g.fillStyle = GOLD[2]; g.fillRect(12 + i * 6.3, 8 + sh, 5, 2); }
      g.fillStyle = GOLD[1]; g.fillRect(11, 38, 28, 5); deco(g, 25, 29, 6);
    }
  }
  let T = 'tl', AZ = PAL.tl.c;
  const GOLD = ['#7a4a10', '#b8860b', '#e8c050', '#fff0a0'];
  // long châu: ngọc tròn phát sáng, có xoáy mây bên trong
  function pearl(g, x, y, r) {
    const gl = g.createRadialGradient(x, y, 0, x, y, r * 2.2);
    gl.addColorStop(0, PAL[T].halo); gl.addColorStop(1, PAL[T].halo0);
    g.fillStyle = gl; g.beginPath(); g.arc(x, y, r * 2.2, 0, Math.PI * 2); g.fill();
    const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    const O = PAL[T].orb; gr.addColorStop(0, O[0]); gr.addColorStop(0.35, O[1]); gr.addColorStop(0.8, O[2]); gr.addColorStop(1, O[3]);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 0.8; g.beginPath(); g.arc(x, y, r * 0.55, Math.PI * 0.2, Math.PI * 1.3); g.stroke();
    g.strokeStyle = AZ[1]; g.lineWidth = 0.8; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
  }
  // móng rồng vàng giữ long châu (3 vuốt)
  function claws(g, x, y, r) {
    g.fillStyle = GOLD[2]; g.strokeStyle = GOLD[0]; g.lineWidth = 0.8;
    for (const a of [Math.PI * 0.6, Math.PI * 0.5 + Math.PI, Math.PI * 1.9]) {
      g.beginPath();
      g.moveTo(x + Math.cos(a - 0.35) * (r + 3), y + Math.sin(a - 0.35) * (r + 3));
      g.quadraticCurveTo(x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5), x + Math.cos(a + 0.5) * (r - 1), y + Math.sin(a + 0.5) * (r - 1));
      g.lineTo(x + Math.cos(a + 0.2) * (r + 1), y + Math.sin(a + 0.2) * (r + 1));
      g.closePath(); g.fill(); g.stroke();
    }
  }
  // thân rồng uốn lượn dọc một đường cong, có vảy và vây lưng
  function dragon(g, pts, w) { if (T === 'ct') return phoenix(g, pts, w); return dragonBody(g, pts, w); }
  // Chu Tước: thân lửa uốn theo đường cong, lông vũ toả ra hai bên, đầu chim có mào
  function phoenix(g, pts, w) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } const l = pts[pts.length - 1]; g.lineTo(l[0], l[1]); };
    // lông vũ: tại mỗi điểm giữa, một chiếc lông nhọn hướng ra ngoài
    for (let i = 1; i < pts.length - 1; i++) {
      const [x, y] = pts[i], [x0, y0] = pts[i - 1], a = Math.atan2(y - y0, x - x0) + (i % 2 ? Math.PI / 2 : -Math.PI / 2), L = w * 2.6;
      g.fillStyle = i % 2 ? AZ[3] : AZ[2]; g.strokeStyle = AZ[0]; g.lineWidth = 0.6;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.5) * L * 0.6, y + Math.sin(a + 0.5) * L * 0.6, x + Math.cos(a) * L, y + Math.sin(a) * L);
      g.quadraticCurveTo(x + Math.cos(a - 0.5) * L * 0.6, y + Math.sin(a - 0.5) * L * 0.6, x, y); g.fill(); g.stroke();
      g.fillStyle = AZ[4]; g.fillRect(x + Math.cos(a) * L * 0.7 - 0.5, y + Math.sin(a) * L * 0.7 - 0.5, 1.2, 1.2);
    }
    g.strokeStyle = AZ[0]; g.lineWidth = w + 2; path(); g.stroke();
    g.strokeStyle = AZ[2]; g.lineWidth = w; path(); g.stroke();
    g.strokeStyle = AZ[4]; g.lineWidth = w * 0.4; path(); g.stroke();
    const [hx, hy] = pts[pts.length - 1], [px, py] = pts[pts.length - 2], a = Math.atan2(hy - py, hx - px);
    g.save(); g.translate(hx, hy); g.rotate(a);
    g.fillStyle = AZ[3]; g.strokeStyle = AZ[0]; g.lineWidth = 1;
    g.beginPath(); g.arc(0, 0, w * 0.9, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = GOLD[2]; g.beginPath(); g.moveTo(w * 0.7, -1); g.lineTo(w * 0.7 + 4, 0.5); g.lineTo(w * 0.7, 1.5); g.fill();   // mỏ vàng
    g.fillStyle = AZ[4]; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-1 + i, -w * 0.8); g.lineTo(-4 + i * 2, -w * 0.8 - 4 - i); g.lineTo(i + 0.5, -w * 0.7); g.fill(); }   // mào lửa
    g.fillStyle = '#2a0a04'; g.fillRect(0.5, -1, 1.4, 1.4);
    g.restore();
  }
  function dragonBody(g, pts, w) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } const l = pts[pts.length - 1]; g.lineTo(l[0], l[1]); };
    g.strokeStyle = AZ[0]; g.lineWidth = w + 2; path(); g.stroke();
    g.strokeStyle = AZ[2]; g.lineWidth = w; path(); g.stroke();
    g.strokeStyle = AZ[3]; g.lineWidth = w * 0.45; path(); g.stroke();
    g.setLineDash([1, 2]); g.strokeStyle = AZ[4]; g.lineWidth = 1; path(); g.stroke(); g.setLineDash([]);
    // đầu rồng ở điểm cuối: sừng vàng + mắt đỏ
    const [hx, hy] = pts[pts.length - 1], [px, py] = pts[pts.length - 2], a = Math.atan2(hy - py, hx - px);
    g.save(); g.translate(hx, hy); g.rotate(a);
    g.fillStyle = AZ[2]; g.strokeStyle = AZ[0]; g.lineWidth = 1;
    g.beginPath(); g.moveTo(-3, -w * 0.9); g.lineTo(5, -w * 0.5); g.lineTo(6, w * 0.3); g.lineTo(-3, w * 0.9); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = GOLD[2]; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-2, -w * 0.8); g.lineTo(-7, -w * 1.8); g.moveTo(0, -w * 0.7); g.lineTo(-3, -w * 1.9); g.stroke();
    g.fillStyle = '#ff3a2a'; g.fillRect(1, -w * 0.35, 2, 1.5);
    g.strokeStyle = AZ[4]; g.lineWidth = 0.8; g.beginPath(); g.moveTo(5, w * 0.1); g.quadraticCurveTo(10, w * 0.6, 12, -w * 0.2); g.stroke();   // râu rồng
    g.restore();
  }
  function blade(g, x0, y0, x1, y1, w) {   // lưỡi thẳng lam ngọc, gân vàng giữa
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const pt = (t, o) => [x0 + dx * t + nx * o, y0 + dy * t + ny * o];
    g.beginPath(); g.moveTo(...pt(0, -w)); g.lineTo(...pt(0.86, -w)); g.lineTo(...pt(1, 0)); g.lineTo(...pt(0.86, w)); g.lineTo(...pt(0, w)); g.closePath();
    const gr = g.createLinearGradient(...pt(0, -w), ...pt(0, w)); gr.addColorStop(0, AZ[4]); gr.addColorStop(0.5, AZ[3]); gr.addColorStop(1, AZ[1]);
    g.fillStyle = gr; g.fill(); g.strokeStyle = AZ[0]; g.lineWidth = 1; g.stroke();
    g.strokeStyle = GOLD[2]; g.lineWidth = 0.8; g.beginPath(); g.moveTo(...pt(0.04, 0)); g.lineTo(...pt(0.8, 0)); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.moveTo(...pt(0.05, -w * 0.55)); g.lineTo(...pt(0.84, -w * 0.55)); g.stroke();
  }
  function guard(g, x, y, a) {   // chắn tay hình đầu rồng vàng
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = GOLD[2]; g.strokeStyle = GOLD[0]; g.lineWidth = 1;
    g.beginPath(); g.moveTo(-8, -2); g.quadraticCurveTo(0, -6, 8, -2); g.lineTo(6, 3); g.quadraticCurveTo(0, 0, -6, 3); g.closePath(); g.fill(); g.stroke();
    g.restore();
  }
  function bolt(g, x, y, s) {   // Thanh Long: tia sét nhỏ · Chu Tước: tàn lửa
    if (T === 'ct') { for (let i = 0; i < 3; i++) { const fx = x + i * s * 0.25, fy = y + s * (0.9 - i * 0.3); g.fillStyle = i % 2 ? '#ffe08a' : '#ff8a2a'; g.beginPath(); g.moveTo(fx, fy - s * 0.35); g.quadraticCurveTo(fx + s * 0.18, fy, fx, fy + s * 0.12); g.quadraticCurveTo(fx - s * 0.18, fy, fx, fy - s * 0.35); g.fill(); } return; }
    g.strokeStyle = '#e8f6ff'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * 0.5, y + s * 0.5); g.lineTo(x + s * 0.1, y + s * 0.55); g.lineTo(x + s * 0.6, y + s); g.stroke();
  }

  // Áo (giáp) và Quần: hoạ tiết theo bộ – vảy rồng / lông vũ, ngọc ở giữa, viền vàng. pal: bảng màu 5 sắc, deco(g,x,y,r): vẽ ngọc / mai rùa
  function garment(g, kind, pal, deco, motif) {
    const [d0, d1, d2, d3, d4] = pal;
    g.lineJoin = 'round';
    if (kind === 'armor') {
      // thân áo
      g.fillStyle = d1; g.strokeStyle = d0; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(14, 9); g.lineTo(34, 9); g.lineTo(37, 22); g.lineTo(35, 42); g.lineTo(13, 42); g.lineTo(11, 22); g.closePath(); g.fill(); g.stroke();
      { const gr = g.createLinearGradient(12, 0, 36, 0); gr.addColorStop(0, d1); gr.addColorStop(0.5, d2); gr.addColorStop(1, d1); g.fillStyle = gr; g.beginPath(); g.moveTo(16, 11); g.lineTo(32, 11); g.lineTo(34, 22); g.lineTo(33, 40); g.lineTo(15, 40); g.lineTo(14, 22); g.closePath(); g.fill(); }
      motif(g, 15, 15, 18, 22);
      // vai giáp
      for (const sx of [1, -1]) { const x = sx > 0 ? 9 : 39; g.fillStyle = d2; g.strokeStyle = d0; g.beginPath(); g.ellipse(x, 14, 7, 5, sx * 0.4, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = GOLD[2]; g.beginPath(); g.ellipse(x, 13, 4, 2, sx * 0.4, 0, Math.PI * 2); g.fill(); }
      // cổ áo chữ V + viền vàng
      g.strokeStyle = GOLD[2]; g.lineWidth = 1.6; g.beginPath(); g.moveTo(18, 9); g.lineTo(24, 18); g.lineTo(30, 9); g.stroke();
      g.fillStyle = GOLD[1]; g.fillRect(14, 30, 20, 3); g.fillStyle = GOLD[3]; g.fillRect(14, 30, 20, 1);
      deco(g, 24, 24, 4.5);
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(16, 13); g.lineTo(15, 28); g.stroke();
    } else {   // pants
      g.fillStyle = d1; g.strokeStyle = d0; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(12, 10); g.lineTo(36, 10); g.lineTo(38, 44); g.lineTo(27, 44); g.lineTo(24, 22); g.lineTo(21, 44); g.lineTo(10, 44); g.closePath(); g.fill(); g.stroke();
      { const gr = g.createLinearGradient(10, 0, 38, 0); gr.addColorStop(0, d1); gr.addColorStop(0.25, d2); gr.addColorStop(0.5, d1); gr.addColorStop(0.75, d2); gr.addColorStop(1, d1); g.fillStyle = gr; g.beginPath(); g.moveTo(13, 13); g.lineTo(35, 13); g.lineTo(36.5, 42); g.lineTo(28.5, 42); g.lineTo(24, 20); g.lineTo(19.5, 42); g.lineTo(11.5, 42); g.closePath(); g.fill(); }
      motif(g, 12, 20, 10, 20); motif(g, 27, 20, 10, 20);
      // thắt lưng vàng + ngọc
      g.fillStyle = GOLD[1]; g.fillRect(11, 8, 26, 6); g.fillStyle = GOLD[3]; g.fillRect(11, 8, 26, 1.5);
      deco(g, 24, 11, 3.2);
      // ống quần bó viền
      g.fillStyle = GOLD[2]; g.fillRect(10, 41, 11, 3); g.fillRect(27, 41, 11, 3);
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(14, 16); g.lineTo(13, 38); g.stroke();
    }
  }
  function weapon(g, t) {
    switch (t) {
      case 'w_staff':
        dragon(g, [[8, 44], [14, 34], [10, 28], [20, 24], [16, 16], [26, 14]], 3);
        g.strokeStyle = GOLD[0]; g.lineWidth = 3; g.beginPath(); g.moveTo(6, 46); g.lineTo(34, 16); g.stroke();
        g.strokeStyle = GOLD[2]; g.lineWidth = 1.5; g.beginPath(); g.moveTo(6, 46); g.lineTo(34, 16); g.stroke();
        claws(g, 37, 11, 6); pearl(g, 37, 11, 6); bolt(g, 40, 22, 7); break;
      case 'w_mace':
        g.strokeStyle = '#3a2410'; g.lineWidth = 4; g.beginPath(); g.moveTo(7, 43); g.lineTo(27, 21); g.stroke();
        g.fillStyle = GOLD[2]; g.fillRect(5, 41, 6, 4); g.fillRect(22, 23, 6, 3);
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.fillStyle = i % 2 ? GOLD[2] : AZ[3]; g.beginPath(); g.moveTo(32 + Math.cos(a - 0.3) * 10, 16 + Math.sin(a - 0.3) * 10); g.lineTo(32 + Math.cos(a) * 17, 16 + Math.sin(a) * 17); g.lineTo(32 + Math.cos(a + 0.3) * 10, 16 + Math.sin(a + 0.3) * 10); g.fill(); }
        g.fillStyle = AZ[1]; g.beginPath(); g.arc(32, 16, 10, 0, Math.PI * 2); g.fill();
        pearl(g, 32, 16, 7); break;
      case 'w_dart':
        for (let i = 0; i < 4; i++) { g.save(); g.translate(24, 24); g.rotate(i * Math.PI / 2 + 0.3); blade(g, 0, 0, 0, -21, 4); g.restore(); }
        claws(g, 24, 24, 6); pearl(g, 24, 24, 6); bolt(g, 36, 34, 8); break;
      case 'w_saber':
        g.beginPath(); g.moveTo(12, 34); g.quadraticCurveTo(26, 30, 41, 5); g.quadraticCurveTo(35, 26, 15, 39); g.closePath();
        { const gr = g.createLinearGradient(12, 34, 41, 5); gr.addColorStop(0, AZ[1]); gr.addColorStop(0.5, AZ[3]); gr.addColorStop(1, AZ[4]); g.fillStyle = gr; } g.fill();
        g.strokeStyle = AZ[0]; g.lineWidth = 1; g.stroke();
        g.strokeStyle = GOLD[2]; g.lineWidth = 0.8; g.beginPath(); g.moveTo(17, 34); g.quadraticCurveTo(28, 27, 37, 12); g.stroke();
        g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.moveTo(14, 33); g.quadraticCurveTo(27, 28, 40, 7); g.stroke();
        g.strokeStyle = '#2a1608'; g.lineWidth = 4; g.beginPath(); g.moveTo(4, 45); g.lineTo(12, 37); g.stroke();
        guard(g, 13, 37, -0.8); pearl(g, 4, 45, 2.5); bolt(g, 30, 34, 8); break;
      case 'w_dual':
        blade(g, 10, 40, 30, 5, 3); blade(g, 38, 40, 18, 5, 3);
        g.strokeStyle = '#2a1608'; g.lineWidth = 3; g.beginPath(); g.moveTo(5, 46); g.lineTo(11, 39); g.moveTo(43, 46); g.lineTo(37, 39); g.stroke();
        guard(g, 11, 39, -0.5); guard(g, 37, 39, 0.5);
        pearl(g, 24, 22, 4); break;
      case 'w_glove':
        g.fillStyle = AZ[1]; g.beginPath(); g.moveTo(12, 44); g.lineTo(12, 18); g.lineTo(36, 18); g.lineTo(38, 44); g.closePath(); g.fill();
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.strokeStyle = AZ[3]; g.lineWidth = 0.8; g.beginPath(); g.arc(15 + c * 6 + (r % 2) * 3, 24 + r * 5, 3, 0, Math.PI); g.stroke(); }   // vảy rồng
        for (let i = 0; i < 4; i++) { const sh = i === 0 || i === 3 ? 4 : 0; g.fillStyle = AZ[2]; g.fillRect(12 + i * 6.3, 8 + sh, 5, 12 - sh); g.fillStyle = GOLD[2]; g.beginPath(); g.moveTo(12 + i * 6.3, 8 + sh); g.lineTo(14.5 + i * 6.3, 3 + sh); g.lineTo(17 + i * 6.3, 8 + sh); g.fill(); }   // móng vuốt vàng
        g.fillStyle = GOLD[1]; g.fillRect(11, 39, 28, 5); pearl(g, 25, 30, 5); break;
      case 'w_talisman':
        g.save(); g.translate(24, 24); g.rotate(-0.25);
        g.fillStyle = PAL[T].paper; g.fillRect(-11, -20, 22, 40); g.fillStyle = AZ[2]; g.fillRect(-11, -20, 22, 3); g.fillRect(-11, 17, 22, 3);
        g.strokeStyle = '#d0302a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-6, -13); g.lineTo(6, -13); g.moveTo(0, -13); g.lineTo(0, 12); g.moveTo(-6, 12); g.lineTo(6, 12); g.stroke();
        g.restore();
        dragon(g, [[10, 40], [18, 36], [14, 28], [26, 26], [22, 16], [34, 12]], 2.5);
        pearl(g, 39, 8, 3.5); bolt(g, 36, 30, 9); break;
      default:   // w_sword
        dragon(g, [[6, 26], [12, 32], [18, 22], [26, 26], [30, 14], [38, 12]], 2.2);
        blade(g, 12, 36, 43, 5, 3.5);
        g.strokeStyle = '#2a1608'; g.lineWidth = 4; g.beginPath(); g.moveTo(4, 44); g.lineTo(12, 36); g.stroke();
        guard(g, 12, 36, -0.8); pearl(g, 4, 44, 2.6);
    }
  }
  // hoạ tiết vải: Thanh Long – vảy rồng hình vòng cung; Chu Tước – lông vũ nhọn
  function motif(g, x, y, w, h) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    if (T === 'ap') { for (let r = 0; r < h / 6 + 1; r++) for (let c = 0; c < w / 6 + 1; c++) { g.fillStyle = (r + c) % 2 ? AZ[3] : '#ffd24a'; g.beginPath(); g.arc(x + c * 6 + (r % 2) * 3, y + r * 6, 1.1, 0, Math.PI * 2); g.fill(); } }
    else if (T === 'ct') { for (let r = 0; r < h / 5; r++) for (let c = 0; c < w / 4 + 1; c++) { const fx = x + c * 4 + (r % 2) * 2, fy = y + r * 5; g.fillStyle = r % 2 ? AZ[3] : AZ[2]; g.beginPath(); g.moveTo(fx, fy); g.quadraticCurveTo(fx + 2, fy + 2, fx, fy + 5); g.quadraticCurveTo(fx - 2, fy + 2, fx, fy); g.fill(); } }
    else { g.strokeStyle = AZ[3]; g.lineWidth = 0.8; for (let r = 0; r < h / 3.5; r++) for (let c = 0; c < w / 4 + 1; c++) { g.beginPath(); g.arc(x + c * 4 + (r % 2) * 2, y + r * 3.5, 2.2, 0, Math.PI); g.stroke(); } }
    g.restore();
  }
  function draw(theme, kind) {
    T = theme; AZ = PAL[T].c;
    const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d');
    // hào quang theo bộ + chút vàng
    const gr = g.createRadialGradient(24, 24, 2, 24, 24, 26);
    gr.addColorStop(0, PAL[T].glow); gr.addColorStop(0.6, 'rgba(255,200,80,.14)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 48, 48);
    if (kind === 'amulet') {   // dây chuyền: dây vàng, rồng / chim lửa cuộn quanh ngọc
      g.strokeStyle = GOLD[1]; g.lineWidth = 2; g.setLineDash([2, 1.5]); g.beginPath(); g.moveTo(9, 2); g.quadraticCurveTo(10, 20, 24, 20); g.quadraticCurveTo(38, 20, 39, 2); g.stroke(); g.setLineDash([]);
      g.fillStyle = GOLD[2]; g.fillRect(22, 18, 4, 4);
      dragon(g, [[14, 30], [16, 42], [30, 44], [36, 32], [30, 24], [20, 25]], 3);
      pearl(g, 25, 33, 6.5); bolt(g, 5, 30, 8);
    } else if (kind === 'ring') {   // Long Trảo Giới: vòng vàng chạm vảy, vuốt rồng giữ long châu
      g.lineWidth = 5;
      { const rg = g.createLinearGradient(0, 24, 0, 44); rg.addColorStop(0, GOLD[3]); rg.addColorStop(0.5, GOLD[2]); rg.addColorStop(1, GOLD[0]); g.strokeStyle = rg; }
      g.beginPath(); g.ellipse(24, 33, 14, 10, 0, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = AZ[2]; g.lineWidth = 1; g.setLineDash([2, 2]); g.beginPath(); g.ellipse(24, 33, 14, 10, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
      g.strokeStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(24, 33, 11.5, 7.5, 0, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(24, 33, 16, 12, 0, Math.PI * 1.1, Math.PI * 1.5); g.stroke();
      g.fillStyle = GOLD[1]; g.fillRect(18, 21, 12, 4);
      claws(g, 24, 14, 7); pearl(g, 24, 14, 7);
      g.fillStyle = '#fff'; for (const [x, y, s] of [[8, 8, 2], [40, 6, 2]]) { g.fillRect(x - s, y, s * 2 + 1, 1); g.fillRect(x, y - s, 1, s * 2 + 1); }
    } else if (kind === 'armor' || kind === 'pants') garment(g, kind, AZ, T === 'ap' ? apple : pearl, motif);
    else if (kind === 'helmet' || kind === 'boots' || kind === 'gloves') gear(g, kind, AZ, T === 'ap' ? apple : pearl);
    else weapon(g, kind);
    const o = document.createElement('canvas'); o.width = o.height = 96; const og = o.getContext('2d');
    og.imageSmoothingEnabled = false; og.drawImage(c, 0, 0, 96, 96);
    return o;
  }
  function beastIcon(theme, kind) { const k = theme + ':' + kind; return cache[k] || (cache[k] = draw(theme, kind)); }
  const prev = window.Sprites && Sprites.itemIcon;
  if (prev) Sprites.itemIcon = function (icon) {
    const m = typeof icon === 'string' && /^(tl|ct|ap):(.+)$/.exec(icon);
    if (m) return beastIcon(m[1], m[2]);
    return prev.apply(this, arguments);
  };
  window.BeastIcons = { icon: beastIcon };
})();
