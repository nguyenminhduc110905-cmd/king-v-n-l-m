'use strict';
/* Đạo diễn máy quay: đưa máy ra khỏi mắt hiệp sĩ, lia, cắt cảnh, rồi hoà trở lại thật êm */
{
  const { clamp, lerp, ss, rnd: R } = G, V3 = THREE.Vector3, H = G.hyp, P = G.player, PI = Math.PI;
  const M = G.cine = { q: 0, k: 0, to: 0, T: .8, p: new V3(), l: new V3(), fov: 45, t: 0, cam: 1, an: 0, at: 0, aw: 0, aT: 3, hold: 0, gt: 0, gd: 0, clock: 0, vs: null, who: null, f: 1, r: 0 };
  const p0 = new V3(), l0 = new V3(), v = new V3(), hand = new V3(); let f0 = 45, mx = 0, mT = 1, cur = null, len = 1, sd = 0;
  const run = () => { if (cur) cur(clamp(M.t / len), M.t); };
  // f(u, t) đặt M.p (chỗ đặt máy), M.l (điểm nhìn), M.fov. mix: số giây lia từ cảnh trước, 0 là cắt thẳng
  M.shot = (f, T = 4, mix = 0) => { if (mix > 0 && M.q > 0 && cur) { p0.copy(M.p); l0.copy(M.l); f0 = M.fov; mx = mT = mix; } else mx = 0; cur = f; len = T; M.t = 0; M.r = 0; /* r: nghiêng máy */ sd = R(20); run(); boom(0); return T; };
  /* cần máy quay: có tường, sạp hàng hay thân cây chắn giữa ống kính và nhân vật thì thu cần lại, hết chắn thì nới ra từ từ */
  const pt = { x: 0, z: 0 }, wall = (x, z, r) => { pt.x = x; pt.z = z; return W.collide(pt, r); };
  const clear = M.clear = (ax, az, bx, bz, r = .3, skip = .6) => { const d = H(bx - ax, bz - az), n = Math.ceil(d / .45); for (let i = 1; i <= n; i++) { const k = i / n; if (k * d < skip) continue; if (wall(lerp(ax, bx, k), lerp(az, bz, k), r)) return Math.max(0, (k * d - .45) / d); } return 1; };
  const boom = raw => { if (!cur || cur.free) return; const o = cur.from || M.l, f = Math.max(.34, clear(o.x, o.z, M.p.x, M.p.z)); M.f = raw > 0 ? G.damp(M.f, f, f < M.f ? 16 : 2.2, raw) : f; if (M.f < .995) { M.p.x = lerp(o.x, M.p.x, M.f); M.p.z = lerp(o.z, M.p.z, M.f); if (!cur.from) M.p.y = lerp(M.l.y, M.p.y, .35 + .65 * M.f); } };
  M.free = f => { f.free = 1; return f; }; const from = (f, o = P) => { f.from = o; return f; }; // free: khung hình đã dựng sẵn, không cần dò tường; from: gốc của cần máy
  M.out = (T = .8) => { M.to = 1; M.T = T; G.ui.bars(true); };  // rời mắt nhân vật
  M.in = (T = .9) => { M.to = 0; M.T = T; G.ui.bars(false); };   // về lại mắt nhân vật
  M.jump = () => { M.q = M.k = M.to = 1; G.ui.bars(true); };     // cắt thẳng ra ngoài
  M.stop = () => { M.q = M.k = M.to = 0; cur = null; M.who = null; mx = 0; M.an = M.aw = 0; M.hold = M.gt = M.gd = 0; M.vs = null; G.ui.bars(false); };
  M.pose = (an, T = 3, hold = 0) => { if (M.an !== an) { M.an = an; M.at = 0; } M.aT = T; M.hold = hold; M.on = an > 0; };
  M.update = raw => {
    M.clock += raw; if (M.q !== M.to) { const s = raw / M.T; M.q = M.to > M.q ? Math.min(1, M.q + s) : Math.max(0, M.q - s); } M.k = M.q * M.q * M.q * (M.q * (M.q * 6 - 15) + 10); if (M.q <= 0) { if (cur && !M.to) { cur = null; mx = 0; M.who = null; } M.aw = G.damp(M.aw, 0, 9, raw); return; }
    M.t += raw; run(); boom(raw); if (mx > 0) { mx -= raw; const u = clamp(mx / mT), f = u * u * (3 - 2 * u); M.p.lerp(p0, f); M.l.lerp(l0, f); M.fov = lerp(M.fov, f0, f); }
    // máy cầm tay: rung rất nhẹ cho có sức sống
    const t = M.t + sd, a = M.cam * clamp(M.p.distanceTo(M.l) / 5, .25, 1.6); hand.set(Math.sin(t * .83) * .02 + Math.sin(t * 1.9) * .007, Math.sin(t * .67 + 2) * .016 + Math.sin(t * 2.3) * .005, Math.cos(t * .74) * .02).multiplyScalar(a);
    const y = W.ground(M.p.x, M.p.z) + .32; if (M.p.y < y) M.p.y = y;
    if (M.an) { M.at += raw * (M.gt ? GM.ts : 1) / M.aT; /* gt: động tác đi theo nhịp chậm của trận đánh */ if (M.hold) M.at = Math.min(M.hold, M.at); else M.at %= 1; } M.aw = G.damp(M.aw, M.an && M.on ? 1 : 0, 8, raw);
  };
  // trộn vào máy quay chính sau khi góc nhìn thứ nhất đã đặt xong
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), qr = new THREE.Quaternion(), UP = new V3(0, 1, 0), FW = new V3(0, 0, 1);
  M.apply = (cam, sh) => { if (M.k <= 0) return; v.copy(M.p).add(hand); m4.lookAt(v, M.l, UP); q.setFromRotationMatrix(m4); if (M.r) q.multiply(qr.setFromAxisAngle(FW, M.r)); cam.position.lerp(v, M.k); cam.quaternion.slerp(q, M.k); if (sh > 0) { const t = GM.time * 30, s = sh * M.k; cam.position.x += Math.sin(t * 1.3) * s * .06; cam.position.y += Math.sin(t * 1.7) * s * .06; cam.rotateZ(Math.sin(t * 1.1 + 1) * s * .0042); cam.rotateX(Math.sin(t * 1.9) * s * .0036); } };

  /* ---------- thư viện khung hình ---------- */
  const gy = (x, z) => W.ground(x, z), hgt = M.hgt = s => s === P ? 1.64 : s.h ? s.h * .88 : s.d ? s.d.h * (s.off ? .57 : .84) : s.kind === 'child' ? .95 : (s.an === 24 && s.anim !== 0 ? 1.05 : 1.6) * (s.sc || 1); /* anim 0: đang đứng dậy */
  const see = (x, z, tx, tz) => !wall(x, z, .4) && clear(tx, tz, x, z, .22, .5) === 1;
  // tìm góc đặt máy thoáng quanh một điểm: bắt đầu từ góc a, dò dần sang hai bên; also: những người phải cùng lọt vào khung
  const spot = M.spot = (x, z, a, d, also) => { for (let i = 0; i < 17; i++) { const b = a + (i & 1 ? 1 : -1) * ((i + 1) >> 1) * .32, px = x + Math.sin(b) * d, pz = z + Math.cos(b) * d; if (see(px, pz, x, z) && (!also || also.every(o => see(px, pz, o.x, o.z)))) return b; } return null; };
  // cung lia máy: xoay cả cung tới phía thoáng nhất
  const best = (c, r, a0, a1) => { let bo = 0, bs = -1; for (let i = 0; i < 15; i++) { const o = (i & 1 ? 1 : -1) * ((i + 1) >> 1) * .42; let m = 1; for (let k = 0; k <= 4 && m > bs; k++) { const a = lerp(a0, a1, k / 4) + o; m = Math.min(m, clear(c.x, c.z, c.x + Math.sin(a) * r, c.z + Math.cos(a) * r, .35)); } if (m > bs + .02) { bs = m; bo = o; if (m >= 1) break; } } return bo; };
  const at = (x, y, z) => M.l.set(x, y, z), put = (x, y, z) => M.p.set(x, y, z);
  /* s: người được quay, o: người đứng đối diện */
  const BIG = { brute: 1, lord: 1, gareth: 1, caster: 1 }, knd = s => s === P ? 'hero' : s.kind || s.k;
  M.close = (s, o, side = 1, k = 1) => { // cận mặt, máy trôi vào rất chậm; kẻ vác vũ khí to thì quay từ phía tay kia cho khỏi che mặt
    const h = hgt(s), big = BIG[knd(s)]; if (big) side = 1; const z = Math.max(1, h / 1.6, s.off ? (s.sc || 1) * 1.05 : 0) * (big ? 1.18 : 1), a = spot(s.x, s.z, (big ? s.yaw : Math.atan2(o.x - s.x, o.z - s.z)) + side * (big ? .62 : .5), 1.8 * z * k); if (a === null) return null; let hh = h, ht = 0; const yy = t => { if (s !== P) { hh = G.damp(hh, hgt(s), 5, clamp(t - ht, 0, .05)); ht = t; } return (s === P ? P.y : s.y) + hh; }; /* người đang quỳ đứng dậy thì máy nâng theo, không để mất đầu */
    return (u, t) => { const y = yy(t || 0), d = lerp(1.95, 1.62, u) * z * k, b = a + u * .07 * side; put(s.x + Math.sin(b) * d, y + (big ? -.16 : .02) * z, s.z + Math.cos(b) * d); at(s.x, y - .07 * z, s.z); M.fov = 33; };
  };
  M.over = (s, side = 1) => { // qua vai hiệp sĩ
    const a = Math.atan2(s.x - P.x, s.z - P.z), dx = Math.sin(a), dz = Math.cos(a), h = hgt(s), big = clamp(h / 1.7, 1, 2.6), lo = h < 1.3 ? 1 : 0, sd_ = (lo ? 1.02 : .66) * side, x = P.x - dx * (1.15 + big * .35) - dz * sd_, z = P.z - dz * (1.15 + big * .35) + dx * sd_; /* lo: người đang quỳ, máy đứng cao và lệch hơn để khỏi bị mũ che */ if (!see(x, z, P.x, P.z) || !see(x, z, s.x, s.z)) return null;
    return from(u => { const q = .16 * u; put(x + dx * q, P.y + 1.86 - .05 * big + lo * .3, z + dz * q); at(lerp(P.x, s.x, .82), (s === P ? P.y : s.y) + h * .92, lerp(P.z, s.z, .82)); M.fov = lerp(47, 44, u); });
  };
  M.two = (s, side = 1) => { // hai người trong một khung
    const d = H(s.x - P.x, s.z - P.z), h = Math.max(1.6, hgt(s)), a = Math.atan2(s.x - P.x, s.z - P.z) + side * PI / 2, mx_ = (s.x + P.x) / 2, mz = (s.z + P.z) / 2, tp = (s.y ?? P.y) - P.y + h * (s.off ? 1.42 : 1.12), r = Math.max(d * 1.02 + 1.2, h * 1.9, (tp * .5 + .35) / .287), b = d > 7.5 ? null : spot(mx_, mz, a, r, [P, s]); if (b === null || Math.abs(Math.sin(b - a)) > .8) return null;
    return u => { const e = b + (u - .5) * .2 * side; put(mx_ + Math.sin(e) * r, P.y + 1.15 + h * .1, mz + Math.cos(e) * r); at(mx_, P.y + Math.max(.7 + h * .3, tp * .5 + .1), mz); M.fov = lerp(44, 41, u); };
  };
  M.face = (o, side = 1) => M.close(P, o, side, .95); // cận mặt hiệp sĩ
  M.low = (e, side = 1, k = 1) => { // từ sát đất nhìn lên: cho trùm
    if (e.k === 'dragon' && e.hc) { const o = e, m = { get x() { return lerp(o.x, o.hc[1].x, .55); }, get z() { return lerp(o.z, o.hc[1].z, .55); }, get y() { return o.y; }, h: 5.6 }; return M.low(m, side, k * 1.15); }
    const h = e.h || e.d?.h || 2, d = h * 1.35 * k, a = spot(e.x, e.z, Math.atan2(P.x - e.x, P.z - e.z) + side * .42, d) ?? Math.atan2(P.x - e.x, P.z - e.z); return u => { const q = d * lerp(1.12, .86, u), b = a + side * u * .12, x = e.x + Math.sin(b) * q, z = e.z + Math.cos(b) * q; put(x, gy(x, z) + .5 + h * .05, z); at(e.x, e.y + h * lerp(.5, .74, u), e.z); M.fov = 50; };
  };
  M.orbit = (c, r, h, a0, a1, o = {}) => { if (!o.fix) { const q = best(c, Array.isArray(r) ? Math.max(...r) : r, a0, a1); a0 += q; a1 += q; } return u => { const k = o.ease ? ss(0, 1, u) : u, a = lerp(a0, a1, k), q = Array.isArray(r) ? lerp(r[0], r[1], k) : r, y = Array.isArray(h) ? lerp(h[0], h[1], k) : h; put(c.x + Math.sin(a) * q, (c.y ?? gy(c.x, c.z)) + y, c.z + Math.cos(a) * q); at(c.x + (o.sx || 0) * Math.cos(a), (c.y ?? gy(c.x, c.z)) + (o.ly ?? 1.2), c.z - (o.sx || 0) * Math.sin(a)); M.fov = Array.isArray(o.fov) ? lerp(o.fov[0], o.fov[1], k) : o.fov ?? 45; }; };
  M.fly = (a, b, c, d, f = [50, 46]) => { const A = [a[0], gy(a[0], a[2]) + a[1], a[2]], B = [b[0], gy(b[0], b[2]) + b[1], b[2]], C = [c[0], gy(c[0], c[2]) + c[1], c[2]], D = d ? [d[0], gy(d[0], d[2]) + d[1], d[2]] : C, q = u => { const k = u * u * (3 - 2 * u) * .75 + u * .25; put(lerp(A[0], B[0], k), lerp(A[1], B[1], k), lerp(A[2], B[2], k)); at(lerp(C[0], D[0], k), lerp(C[1], D[1], k), lerp(C[2], D[2], k)); M.fov = lerp(f[0], f[1], k); }; q.free = 1; return q; };
  M.back = (d = 3.2, h = 1.9, side = .5) => from(u => { const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), q = lerp(d, d * .8, u); put(P.x - fx * q - fz * side, P.y + h, P.z - fz * q + fx * side); at(P.x + fx * 6, P.y + 1.45, P.z + fz * 6); M.fov = 54; });
  const fw = () => ({ x: P.x - Math.sin(P.yaw), z: P.z - Math.cos(P.yaw) });
  // chuỗi khung cho lời thoại: qua vai, cận, hai người, cận bên kia…
  M.talk = (s, i) => { M.who = s; const L = s === P ? [() => M.face(M.vs || fw(), 1), () => M.face(M.vs || fw(), -1)] : [() => M.over(s, 1), () => M.close(s, P, -1), () => M.two(s, 1), () => M.close(s, P, 1), () => M.over(s, -1), () => M.two(s, -1)]; for (let k = 0; k < L.length; k++) { const f = L[(i + k) % L.length](); if (f) return f; } return M.back(2.4, 1.95, .7); };
}
