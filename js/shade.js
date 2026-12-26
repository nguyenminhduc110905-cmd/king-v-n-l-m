'use strict';
/* Lướt bóng: hoạt ảnh riêng của né chính xác. Thời gian gần như dừng, chỗ vừa đứng còn lại một cái bóng xanh hứng trọn đòn rồi vỡ,
   người chơi xoay kiếm lướt nửa vòng ra sau lưng quỷ. Phản kích sau đó là ba nhát chém liên hoàn cùng những cái bóng. */
{
  const { rnd: R, clamp, lerp, damp, angd, ss } = G, H = G.hyp, P = G.player, PI = Math.PI, S = (n, v = 1) => SND.play(n, 0, 0, v), X = G.shade = { L: [], k: 0, r: 0 }, BL = [.5, .76, 1], WH = [.86, .95, 1], COL = 0x9cc8ff;
  let C = null;
  X.init = scene => { C = new G.Ghosts(scene, 'hero', 10); };
  /* một cái bóng: a độ đậm, T sống bao lâu (giây thật), to điểm lao tới, brk lúc vỡ */
  const add = X.add = o => { if (X.L.length > 9) X.L.shift(); const g = { x: 0, y: 0, z: 0, yaw: 0, phase: 0, mv: 0, an: 0, at: 0, aw: 0, vr: 1, seed: .2, death: 0, guard: 0, fl: 0, stw: 0, sc: 1, flash: 0, t: 0, T: .7, a: .9, d: 0, ...o }; g.x0 = g.x; g.z0 = g.z; X.L.push(g); return g; };
  const shatter = g => { const x = g.x, y = g.y, z = g.z; FX.burst(x, y + 1.15, z, 34, 6, [BL, WH, [.3, .55, 1]], { s: .085, L: .7, g: 2 }); for (let i = 0; i < 26; i++) FX.p(x + R(-.35, .35), y + R(.1, 1.85), z + R(-.35, .35), R(-1.6, 1.6), R(-.2, 1.8), R(-1.6, 1.6), R(.35, .9), R(.05, .13), Math.random() < .5 ? BL : WH, 1, 1, .5); FX.glow(x, y + 1.1, z, 1.7, .5, .75, 1, .8); FX.flare(x, y + 1.2, z, .8, .22, 0xd8eaff); S('ring', .5); };
  const live = e => e && !e.death && !e.off, mid = e => e.hc ? e.hc[1] : e;

  /* bắt đầu lướt: gọi lúc né chính xác */
  X.go = e => {
    if (GM.state !== 'play') return; const m = G.input.move, foe = live(e) && !e.air && e.k !== 'dragon' && !(P.mount > 0) && H(e.x - P.x, e.z - P.z) < 7 + e.r ? e : null, side = Math.abs(P.dx * Math.cos(P.yaw) - P.dz * Math.sin(P.yaw)) > .25 ? Math.sign(P.dx * Math.cos(P.yaw) - P.dz * Math.sin(P.yaw)) : Math.random() < .5 ? 1 : -1;
    const v = X.v = { t: 0, T: foe ? .65 : .47, e: foe, n: 0, s: side, brk: 0 }; P.ev = 1; P.sw = null; P.block = false; P.hold = P.charge = 0; GM.slow(foe ? .07 : .14, v.T); P.inv = Math.max(P.inv, .5); VM.play('lach', v.T); VM.key = 'lach'; S('dash', .9); S('rush', .7); S('slow', .8);
    if (!(P.mount > 0)) { const x = P.dox ?? P.x, z = P.doz ?? P.z, a = foe ? Math.atan2(foe.x - x, foe.z - z) : P.yaw + PI; v.g = add({ x, z, y: W.ground(x, z), yaw: a, an: 33, at: .5, aw: .55, a: 1, T: 1.1 }); }
    if (!foe) return;
    /* chọn bên còn chỗ trống để lướt vòng ra sau lưng */
    v.a0 = Math.atan2(P.x - foe.x, P.z - foe.z); v.r0 = H(P.x - foe.x, P.z - foe.z); v.r1 = foe.r + (foe.d.big ? 2.3 : 1.75); const room = sg => { let n = 0, L = GM.leash; for (let i = 1; i <= 4; i++) { const a = v.a0 + sg * i * .5, x = foe.x + Math.sin(a) * v.r1, z = foe.z + Math.cos(a) * v.r1, q = { x: P.x, y: P.y, z: P.z }; q.x = foe.x + Math.sin(a) * v.r1; q.z = foe.z + Math.cos(a) * v.r1; W.move(q, x, z, P.r); if (H(q.x - x, q.z - z) < .12 && !(L && H(x - L.x, z - L.z) > L.r)) n++; else break; } return n; };
    const a1 = Math.atan2(P.dx, P.dz); /* né sang bên nào thì vòng theo bên ấy */ const sg = Math.sign(Math.sin(a1 - v.a0)) || side, n = room(sg), n2 = n < 3 ? room(-sg) : 0; v.sg = n2 > n ? -sg : sg; v.arc = Math.min(foe.d.big ? 1.7 : 2.15, Math.max(n, n2) * .5 + .1);
  };
  /* chạy trong bước di chuyển của người chơi; trả về true khi đang tự lướt */
  X.step = dt => {
    const v = X.v; if (!P.ev || !v) return false; const raw = dt / Math.max(.03, GM.ts); if (GM.state !== 'play' || P.dead) { P.ev = 0; X.v = null; return false; }
    v.t += raw; const k = clamp(v.t / v.T), e = v.e; if (v.g && !v.brk && v.t > .24) { v.brk = 1; v.g.t = v.g.T; shatter(v.g); }
    if (k >= 1 || (G.input.tap || G.input.up || G.input.atk) && k > .72) { P.ev = 0; X.v = null; P.dodge = 0; P.vx = P.vz = 0; GM.slowT = 0; if (e) GM.slow(.42, .44); return false; }
    if (!e) return false; P.dodge = 0; P.vx = P.vz = 0; P.speed = 0; G.input.up = G.input.up && k > .16; /* bấm chém ngay trong lúc lướt bóng thì nhớ lại, lướt xong là phản kích */
    const u = 1 - (1 - clamp(v.t / (v.T * .82))) ** 2.4, a = v.a0 + v.sg * v.arc * u, r = lerp(v.r0, v.r1, ss(0, .7, u)), ox = P.x, oz = P.z; W.move(P, e.x + Math.sin(a) * r, e.z + Math.cos(a) * r, P.r); const L = GM.leash; if (L) { const d = H(P.x - L.x, P.z - L.z); if (d > L.r) { P.x = L.x + (P.x - L.x) / d * L.r; P.z = L.z + (P.z - L.z) / d * L.r; } } else if (GM.lane) GM.lane(P);
    P.y = damp(P.y, W.ground(P.x, P.z), 16, raw); P.bob += H(P.x - ox, P.z - oz) * 1.5; let w = angd(P.yaw + PI, Math.atan2(e.x - P.x, e.z - P.z)); if (v.g) { /* thoáng liếc về phía cái bóng để thấy nó hứng đòn */ const q = angd(Math.atan2(e.x - P.x, e.z - P.z), Math.atan2(v.g.x - P.x, v.g.z - P.z)); w += clamp(q, -.5, .5) * .75 * (1 - ss(.4, .75, k)); } P.yaw += w * (1 - Math.exp(-13 * raw)); P.pitch = damp(P.pitch, clamp(Math.atan2(e.y + e.d.h * .5 - P.y - 1.55, Math.max(1.4, H(e.x - P.x, e.z - P.z))), -.2, .3), 6, raw);
    /* dải bóng để lại dọc đường lướt */
    if (v.n < 4 && u > [.12, .34, .56, .78][v.n]) { v.n++; add({ x: ox, y: P.y, z: oz, yaw: Math.atan2(P.x - ox, P.z - oz), phase: P.bob, mv: 1, a: .5 + v.n * .07, T: .62, lead: .12 }); }
    return true;
  };
  /* bóng lao xuyên qua quỷ và chém: sd bên nào, an thế chém */
  X.cut = (t, sd, an = 1) => {
    if (!live(t)) return; const c = mid(t), f = P.yaw + PI, r = (t.hc ? 1.6 : t.r) + 2.1, a = f + PI + sd * 1.15, x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r, y = W.ground(x, z), yaw = Math.atan2(c.x - x, c.z - z); add({ x, y, z, yaw, an, at: .3, aw: 1, a: 1, T: .5, to: [c.x + Math.sin(yaw) * r * .9, c.z + Math.cos(yaw) * r * .9], cut: an, tg: c, h: t.d.h }); FX.glow(x, y + 1.1, z, 1.3, .5, .75, 1, .6);
  };
  X.mark = (t, i) => { if (!live(t)) return; const c = mid(t), y = (t.hc ? c.y : t.y + t.d.h * .55); FX.slash(c.x, y, c.z, P.yaw, 1.7 + t.r, COL, i ? -1 : 1, i ? -.7 : .7); FX.burst(c.x, y, c.z, 14, 7, [BL, WH], { s: .07, L: .45, g: 3 }); };
  X.update = raw => {
    const v = P.ev && X.v; X.k = damp(X.k, v ? Math.sin(clamp(v.t / v.T) * PI) : 0, 14, raw); X.r = damp(X.r, v ? (v.e ? v.sg : v.s) * Math.sin(clamp(v.t / v.T) * PI) : 0, 12, raw);
    if (GM.state === 'title' || GM.state === 'story') { X.L.length = 0; return; }
    for (let i = X.L.length - 1; i >= 0; i--) { const g = X.L[i]; g.t += raw; const q = clamp(g.t / g.T); if (g.t >= g.T) { X.L.splice(i, 1); continue; } if (g.to) { const u = 1 - (1 - q) ** 2; g.x = lerp(g.x0, g.to[0], u); g.z = lerp(g.z0, g.to[1], u); g.y = W.ground(g.x, g.z) + (g.h > 2.6 ? Math.sin(u * PI) * (g.h - 1.8) * .62 : 0); /* quỷ to thì bóng nhảy lên mà chém */ g.at = lerp(.28, .8, q); } g.d = ss(.35, 1, q); if (Math.random() < raw * 30 * (1 - q) && H(g.x - P.x, g.z - P.z) > 1.4) FX.p(g.x + R(-.4, .4), g.y + R(.1, 1.8), g.z + R(-.4, .4), 0, R(.2, .9), 0, R(.12, .4), R(.04, .09), Math.random() < .5 ? BL : WH, .9, 1); g.flash = g.a * (g.lead ? ss(0, g.lead, g.t) : 1) * (1 - ss(.3, 1, q)); }
  };
  X.draw = () => { C.begin(); const c = GM.cam.position; for (const g of X.L) if (g.flash > .02 && (g.x - c.x) ** 2 + (g.z - c.z) ** 2 > .5) C.put(g); C.end(); };
  X.clear = () => { X.L.length = 0; X.v = null; P.ev = 0; };
}
