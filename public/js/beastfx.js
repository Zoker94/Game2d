// Linh thú theo vũ khí Thần Khí Tứ Linh (máy chủ: world.appearance ap[15] = bộ của vũ khí, ap[16] = bộ đang mặc đủ 5 món).
//  - Thanh Long ('tl'): rồng xanh nhỏ uốn lượn bay vòng quanh người – phần thân ở phía sau vẽ trước nhân vật, phía trước vẽ sau.
//  - Chu Tước ('ct'): đôi cánh phượng lửa sau lưng vỗ nhẹ + đuôi lông vũ + tàn lửa bay lên.
//  - Huyền Vũ ('hv'): mai rùa ngọc bích mờ xoay dưới chân.
// Đủ 5 món cùng bộ: linh thú to và sáng hơn. Máy yếu / người ở xa (ent.lod): bản gọn hoặc bỏ.
(function () {
  const TAU = Math.PI * 2;
  const C = {
    tl: { body: ['#06163a', '#1a5cc8', '#3a9bff', '#a8e4ff'], glow: 'rgba(80,170,255,', gold: '#e8c050' },
    ct: { body: ['#3a0806', '#d03a10', '#ff8a2a', '#ffe08a'], glow: 'rgba(255,120,40,', gold: '#ffd24a' }
  };
  const low = () => !!(window.G && G.gfx && G.gfx.lowFx);
  // ---------- Thanh Long ----------
  function dragonPts(x, y, now, seed, big) {
    const N = big ? 22 : 16, R = big ? 40 : 34, pts = [], sp = now / 1100 + seed;
    for (let i = 0; i < N; i++) {
      const a = sp - i * 0.2;
      pts.push([x + Math.cos(a) * R, y - 40 + Math.sin(a) * R * 0.36 + Math.sin(a * 3 + seed) * 6 - 6, Math.sin(a), a]);
    }
    return pts;
  }
  function drawDragon(ctx, pts, big, front) {
    const P = C.tl.body, n = pts.length;
    ctx.lineCap = 'round';
    for (let i = n - 1; i >= 0; i--) {
      const [px, py, depth] = pts[i];
      if ((depth > 0) !== front) continue;   // sin(a) > 0: phía trước người
      const t = i / n, r = (big ? 6 : 5) * (1 - t * 0.7);
      if (i < n - 1) {   // thân liền: nối đoạn tới đốt kế, viền tối + thân lam + sống lưng sáng
        const [nx, ny] = pts[i + 1];
        ctx.strokeStyle = P[0]; ctx.lineWidth = r * 2 + 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();
        ctx.strokeStyle = P[1]; ctx.lineWidth = r * 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();
        ctx.strokeStyle = P[2]; ctx.lineWidth = r; ctx.beginPath(); ctx.moveTo(px, py - r * 0.3); ctx.lineTo(nx, ny - r * 0.3); ctx.stroke();
      }
      ctx.fillStyle = P[3]; ctx.beginPath(); ctx.arc(px, py + r * 0.35, r * 0.3, 0, TAU); ctx.fill();   // vảy bụng
      if (i % 3 === 1 && i < n - 3) {   // vây lưng vàng
        ctx.fillStyle = C.tl.gold; ctx.beginPath(); ctx.moveTo(px - r * 0.6, py - r * 0.6); ctx.lineTo(px, py - r * 1.9); ctx.lineTo(px + r * 0.6, py - r * 0.6); ctx.fill();
      }
      if (i === 0) {   // đầu rồng: sừng vàng, mắt đỏ, râu
        const [qx, qy] = pts[1], ang = Math.atan2(py - qy, px - qx);
        ctx.save(); ctx.translate(px, py); ctx.rotate(ang);
        ctx.fillStyle = P[1]; ctx.strokeStyle = P[0]; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(-4, -r); ctx.lineTo(r + 6, -2); ctx.lineTo(r + 6, 3); ctx.lineTo(-4, r); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = C.tl.gold; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-2, -r * 0.8); ctx.lineTo(-9, -r - 6); ctx.moveTo(1, -r * 0.8); ctx.lineTo(-4, -r - 7); ctx.stroke();
        ctx.fillStyle = '#ff3a2a'; ctx.fillRect(2, -3, 2.4, 2);
        ctx.strokeStyle = P[3]; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(r + 5, 2); ctx.quadraticCurveTo(r + 12, 8, r + 16, 1); ctx.stroke();
        ctx.restore();
        // long châu trước miệng
        const ox = px + Math.cos(ang) * (r + 14), oy = py + Math.sin(ang) * (r + 14);
        const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, 8); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.4, 'rgba(168,228,255,.8)'); g.addColorStop(1, 'rgba(60,150,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, 8, 0, TAU); ctx.fill();
      }
    }
  }
  // ---------- Chu Tước ----------
  function drawWings(ctx, x, y, now, seed, big) {
    const P = C.ct.body, flap = Math.sin(now / 260 + seed) * 0.18, S = big ? 1.25 : 1;
    // quầng lửa sau lưng
    if (!low()) { const g = ctx.createRadialGradient(x, y - 44, 4, x, y - 44, 46 * S); g.addColorStop(0, C.ct.glow + '.35)'); g.addColorStop(1, C.ct.glow + '0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 44, 46 * S, 0, TAU); ctx.fill(); }
    for (const sd of [-1, 1]) {
      ctx.save(); ctx.translate(x + sd * 6, y - 50); ctx.scale(sd * S, S); ctx.rotate(-0.25 + flap);
      for (let f = 0; f < 6; f++) {   // 6 lông vũ toả ra, dài dần
        const a = -0.9 + f * 0.32, L = 24 + f * 4;
        ctx.fillStyle = f % 2 ? P[2] : P[1]; ctx.strokeStyle = P[0]; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(Math.cos(a - 0.18) * L * 0.6, Math.sin(a - 0.18) * L * 0.6, Math.cos(a) * L, Math.sin(a) * L);
        ctx.quadraticCurveTo(Math.cos(a + 0.18) * L * 0.6, Math.sin(a + 0.18) * L * 0.6, 0, 0); ctx.fill(); ctx.stroke();
        ctx.fillStyle = P[3]; ctx.beginPath(); ctx.arc(Math.cos(a) * L * 0.8, Math.sin(a) * L * 0.8, 1.4, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
    // đuôi lông vũ rủ xuống sau lưng
    for (let k = 0; k < 3; k++) {
      const sw = Math.sin(now / 400 + k + seed) * 5;
      ctx.strokeStyle = [P[1], P[2], C.ct.gold][k]; ctx.lineWidth = 3 - k * 0.6;
      ctx.beginPath(); ctx.moveTo(x - 4 + k * 4, y - 36); ctx.quadraticCurveTo(x - 10 + k * 8 + sw, y - 14, x - 14 + k * 12 + sw * 1.6, y + 4); ctx.stroke();
      ctx.fillStyle = C.ct.gold; ctx.beginPath(); ctx.arc(x - 14 + k * 12 + sw * 1.6, y + 4, 2.4, 0, TAU); ctx.fill();
    }
  }
  function embers(ctx, x, y, now, seed, n) {
    for (let i = 0; i < n; i++) {
      const t = ((now / 1400) + i / n + seed * 0.1) % 1, ex = x + Math.sin(i * 7.3 + seed) * 22 + Math.sin(now / 300 + i) * 3, ey = y - 10 - t * 70;
      ctx.globalAlpha = (1 - t) * 0.9; ctx.fillStyle = i % 2 ? '#ffe08a' : '#ff8a2a';
      ctx.beginPath(); ctx.arc(ex, ey, 1.8 * (1 - t) + 0.6, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // ---------- Huyền Vũ ----------
  function drawShell(ctx, x, y, now, big) {
    ctx.save(); ctx.translate(x, y + 2); ctx.scale(1, 0.38); ctx.rotate(now / 3000);
    ctx.globalAlpha = big ? 0.85 : 0.65; ctx.strokeStyle = '#5ff0c8'; ctx.lineWidth = 2.5;
    ctx.fillStyle = 'rgba(58,208,168,.18)'; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, r = big ? 34 : 28; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill();
    const hex = (r) => { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.stroke(); };
    hex(big ? 34 : 28); ctx.lineWidth = 1; hex(big ? 18 : 15);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 15, Math.sin(a) * 15); ctx.lineTo(Math.cos(a) * 28, Math.sin(a) * 28); ctx.stroke(); }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  // ---------- Set Apple: táo xoay quanh người + chữ SET APPLE nhấp nháy dưới chân ----------
  function appleAt(ctx, x, y, r, gold) {
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.3, r * 0.1, x, y, r * 1.1);
    g.addColorStop(0, gold ? '#fff6c0' : '#ffd0d0'); g.addColorStop(0.35, gold ? '#ffd24a' : '#ff3a4a'); g.addColorStop(1, gold ? '#9a6a08' : '#7a0a12');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x - r * 0.33, y, r * 0.75, 0, TAU); ctx.arc(x + r * 0.33, y, r * 0.75, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#5a2a0a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y - r * 0.5); ctx.lineTo(x + r * 0.2, y - r * 1.15); ctx.stroke();
    ctx.fillStyle = '#3ac040'; ctx.beginPath(); ctx.ellipse(x + r * 0.55, y - r * 0.95, r * 0.5, r * 0.22, -0.5, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(x - r * 0.6, y - r * 0.4, 2, 2);
  }
  function apples(ctx, x, y, now, seed, n, front) {
    const N = n >= 5 ? 5 : 3, sp = now / 1300 + seed, R = n >= 5 ? 38 : 32;
    for (let i = 0; i < N; i++) {
      const a = sp + i * TAU / N, dz = Math.sin(a);
      if ((dz > 0) !== front) continue;
      const px = x + Math.cos(a) * R, py = y - 36 + dz * R * 0.32 + Math.sin(now / 380 + i * 2) * 3;
      appleAt(ctx, px, py, 5.2 + dz * 1.2, n >= 5 && i === 0);
    }
  }
  function appleText(ctx, x, y, now, seed, n) {
    const blink = 0.55 + 0.45 * Math.abs(Math.sin(now / 260 + seed));
    ctx.save(); ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)';
    const t = n >= 5 ? '🍎 SET APPLE 🍎' : '🍎 SET APPLE', w = ctx.measureText(t).width;
    const gr = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0), h0 = (now / 12) % 360;
    for (let i = 0; i <= 4; i++) gr.addColorStop(i / 4, `hsl(${(h0 + i * 70) % 360},100%,62%)`);
    ctx.globalAlpha = blink; ctx.strokeText(t, x, y + 16); ctx.fillStyle = gr; ctx.fillText(t, x, y + 16);
    ctx.restore();
  }
  // gọi trước khi vẽ nhân vật (phía sau lưng)
  function back(ctx, x, y, ap, now, seed, lod) {
    if (lod) return;
    if (ap && ap[17] >= 3) apples(ctx, x, y, now, seed || 0, ap[17], false);
    const k = ap && ap[15]; if (!k) return;
    const big = ap[16] === k;
    if (k === 'tl') drawDragon(ctx, dragonPts(x, y, now, seed || 0, big), big, false);
    else if (k === 'ct') drawWings(ctx, x, y, now, seed || 0, big);
    else if (k === 'hv') drawShell(ctx, x, y, now, big);
  }
  // gọi sau khi vẽ nhân vật (phía trước)
  function front(ctx, x, y, ap, now, seed, lod) {
    if (lod) return;
    if (ap && ap[17] >= 3) { apples(ctx, x, y, now, seed || 0, ap[17], true); appleText(ctx, x, y, now, seed || 0, ap[17]); }
    const k = ap && ap[15]; if (!k) return;
    const big = ap[16] === k;
    if (k === 'tl') drawDragon(ctx, dragonPts(x, y, now, seed || 0, big), big, true);
    else if (k === 'ct') embers(ctx, x, y, now, seed || 0, low() ? 4 : big ? 12 : 8);
  }
  window.BeastFx = { back, front };
})();
