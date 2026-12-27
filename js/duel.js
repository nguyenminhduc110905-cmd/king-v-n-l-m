'use strict';
/* Phân cảnh ghì kiếm khi đánh trùm: hai lưỡi khoá vào nhau, bấm liên tục để đẩy lùi.
   Lời trùm nói lúc sang giai đoạn mới hiện thành phụ đề ngay trong trận, không dừng trận đánh */
{
  const { rnd: R, clamp, lerp, damp, ss } = G, P = G.player, Q = G.cine, H = G.hyp, PI = Math.PI, V3 = THREE.Vector3;
  const S = (n, a, g, v) => SND.play(n, a, g, v), $ = id => document.getElementById(id), gy = (x, z) => W.ground(x, z);
  const D = G.duel = { on: 0, e: null, k: 0 };
  /* kịch bản cho từng trùm ở từng giai đoạn */
  const PLAN = {
    grumak: [0, { lock: 1 }],
    gareth: [0, { lock: 1, noi: [['Gareth', 'Ngươi đánh như kẻ chẳng còn gì để mất.'], ['Văn Lâm', 'Ta không nhớ mình từng có gì.'], ['Gareth', 'Vậy là ngươi may mắn hơn ta!']] }],
    morgath: [0, { noi: [['Morgath', 'Ngươi không muốn biết ai ngồi ở ghế thứ ba sao?'], ['Văn Lâm', 'Muốn.'], ['Morgath', 'Vậy hạ kiếm xuống, và uống đi!']] }],
    lord: [0, { noi: [['Mordath', 'Vợ ngươi mở cửa, rồi hỏi ngươi là ai. Đúng không?'], ['Văn Lâm', 'Cô ấy vẫn dọn ba cái bát.'], ['Mordath', 'Câm đi! Không ai dọn bát cho ta cả!']] }, { lock: 1 }]
  };
  D.plan = e => PLAN[e.id] && PLAN[e.id][e.ph] || {};
  const btn = t => { $('bDuel').className = t ? 'show lock' : ''; if (!t) { G.ui.tip(null); return; } G.ui.icon2('bDuel', 'do_'); GM.tip('duellock', t); };
  D.press = () => { if (!D.on || !D.live) return; const b = $('bDuel'); b.classList.add('on'); D.k = Math.min(1, D.k + .062); GM.shake = Math.max(GM.shake, .28); S('clang', 0, 0, .35); sparks(10); setTimeout(() => b.classList.remove('on'), 70); };
  D.release = () => { $('bDuel').classList.remove('on'); };
  const b = $('bDuel'); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch { } D.press(); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => D.release());

  /* ---------- hai diễn viên ---------- */
  const face = (a, b) => Math.atan2(b.x - a.x, b.z - a.z), act = (an, T, at = 0, h = 0) => { Q.an = an; Q.at = at; Q.aT = T; Q.hold = h; Q.on = 1; Q.aw = Math.max(Q.aw, .6); }, foe = (an, T, at = 0, h = 1) => { const f = D.f; f.an = an; f.T = T; f.at = at; f.h = h; };
  const X_ = new V3();
  /* hai lưỡi có thật sự chạm nhau không: tìm hai điểm gần nhất trên hai lưỡi */
  const XB = new V3(), touch = (m, o) => { const a = G.fin.joint(m, 1024), b = G.fin.joint(o, 1024), k = o.sc || 1; X_.set(0, 0, 1).applyQuaternion(a.q); XB.set(0, 0, 1).applyQuaternion(b.q); let q = 1e9, c = [m.x, m.y + 1.6, m.z]; for (let i = 0; i <= 9; i++) for (let j = 0; j <= 9; j++) { const u = -.15 + i * .085, v = (-.2 + j * .11) * k, x = a.p.x + X_.x * u, y = a.p.y + X_.y * u, z = a.p.z + X_.z * u, w = Math.hypot(x - b.p.x - XB.x * v, y - b.p.y - XB.y * v, z - b.p.z - XB.z * v); if (w < q) { q = w; c = [x, y, z]; } } return [q, c]; };
  const fit = (e, an) => { const z = () => ({ l: new Float32Array(G.NK), o: new Float32Array(G.NK), k: -1, w: 0, t: G.U.time.value }), o = { an, at: .5, aw: 1, y: 0, x: 0, seed: .3, phase: 0, mv: 0, guard: 0, death: 0, stun: 0, fl: 0, stw: 0 }; let b = 9, g = 2.2; for (let q = 1.5; q < 3.6; q += .07) { const [w, c] = touch({ ...o, kind: 'hero', an: 57, sc: 1, z: 0, yaw: 0, ps: z() }, { ...o, kind: e.k, k: e.k, sc: e.sc, z: q, yaw: PI, ps: z() }), s = w + Math.max(0, 1.75 - c[1]) * .4; if (s < b) { b = s; g = q; } } D.fw = b; return g; };
  const sparks = n => { const c = D.c; if (!c) return; FX.burst(c[0], c[1], c[2], n, 6.5, [[1, .9, .6], [1, .68, .28], [1, .98, .9]], { s: .04, L: .42, g: 9, up: 1 }); FX.glow(c[0], c[1], c[2], 1, 1, .8, .45, .7); };
  /* đặt hai người đối mặt qua tâm (cx, cz), góc a, mỗi bên cách r */
  const put = (a, rh, rb) => { const e = D.e, s = Math.sin(a), c = Math.cos(a); P.x = D.cx + s * rh; P.z = D.cz + c * rh; e.x = D.cx - s * rb; e.z = D.cz - c * rb; P.y = gy(P.x, P.z); e.y = gy(e.x, e.z); P.yaw = Math.atan2(P.x - e.x, P.z - e.z); e.yaw = face(e, P); P.vx = P.vz = 0; const m = G.life.me; m.x = P.x; m.y = P.y; m.z = P.z; m.yaw = P.yaw + PI; m.an = Q.an; m.at = Q.at; m.aw = Q.aw; };
  /* chỗ đứng thoáng: tâm dịch dần về giữa sân tới khi cả vòng đi được */
  const room = r => { const e = D.e, L = GM.leash || { x: e.x, z: e.z }, mx = (P.x + e.x) / 2, mz = (P.z + e.z) / 2; for (let i = 0; i <= 10; i++) { const x = lerp(mx, L.x, i / 10), z = lerp(mz, L.z, i / 10); let ok = 1; for (let k = 0; k < 12 && ok; k++) if (!W.free(x + Math.sin(k * .5236) * r, z + Math.cos(k * .5236) * r, .7) || Math.abs(gy(x + Math.sin(k * .5236) * r, z + Math.cos(k * .5236) * r) - gy(x, z)) > .9) ok = 0; if (ok) { D.cx = x; D.cz = z; return; } } D.cx = L.x; D.cz = L.z; };
  const wait = T => { const t = GM.time; return () => GM.time - t > T; };

  /* ---------- khung hình bám theo hai người đang chuyển động ---------- */
  const side = (r0, h, sd, f, off = 0) => u => { const w = D.r ? D.r[0] + D.r[1] : 0, r = r0 + (D.wz = lerp(D.wz || 0, Math.max(0, w - r0 * .92) * .85, .1)); /* hai người bật ra xa thì máy lùi theo, không ai lọt khỏi khung */ const a = D.a + sd * (PI / 2 - .32 + off + u * .35), m = (D.mr = lerp(D.mr || 0, ((D.r || [0, 0])[0] - (D.r || [0, 0])[1]) / 2, .12)), x = D.cx + Math.sin(D.a) * m, z = D.cz + Math.cos(D.a) * m, y = gy(x, z); Q.p.set(x + Math.sin(a) * r, y + h, z + Math.cos(a) * r); Q.l.set(x, y + D.hh, z); Q.fov = lerp(f[0], f[1], u); };
  const behind = (d, sd, h) => u => { const e = D.eo, a = D.a, s = Math.sin(a), c = Math.cos(a); Q.p.set(P.x + s * d + c * sd, P.y + h, P.z + c * d - s * sd); Q.l.set(lerp(P.x, e.x, .8), e.y + e.d.h * .66, lerp(P.z, e.z, .8)); Q.fov = 46 - 3 * u; };

  const open = (e, r) => { D.on = 1; D.e = D.eo = e; D.mr = 0; D.wz = 0; D.lw = 0; D.r = null; G.life.me.fk = null; D.live = D.hot = 0; D.k = 0; D.c = null; D.f = { an: 0, at: 0, T: 1, h: 1 }; D.sp = 0; e.du = 1; P.inv = 99; P.lift = 0; if (P.mount) { GM.endRide(); P.ride = 0; } for (const o of [...GM.D, ...GM.K]) if (o !== e) o.du = 2; GM.shots = GM.shots.filter(s => s.own === 'p'); GM.fires.length = 0; G.camp.film(1); Q.pose(0); Q.aw = 0; Q.who = e; Q.gt = 1; e.st = 'go'; e.t = 0; e.M = null; e.stun = 0; e.kx = e.kz = 0; room(r); D.a = Math.atan2(P.x - e.x, P.z - e.z); D.hh = lerp(1.25, e.d.h * .56, .72);
    for (const o of [...GM.D, ...GM.K]) if (o !== e && !o.death) { const dx = o.x - D.cx, dz = o.z - D.cz, d = H(dx, dz) || 1, m = r + 3.4; if (d < m) W.move(o, D.cx + dx / d * m, D.cz + dz / d * m, o.r || .4); } };
  /* không để ai bị đẩy lọt ra sau tường: đi từng bước từ tâm sân tới chỗ đang đứng, vướng thì dừng lại */
  const inside = (o, r) => { const p = { x: D.cx, z: D.cz }, n = 14, x0 = D.cx, z0 = D.cz, x1 = o.x, z1 = o.z; W.collide(p, r); for (let i = 1; i <= n; i++) W.move(p, lerp(x0, x1, i / n), lerp(z0, z1, i / n), r); if (H(p.x - x1, p.z - z1) > .15) { o.x = p.x; o.z = p.z; } };
  const close = () => { const e = D.e; if (e && !e.death) { inside(e, e.r); inside(P, .42); } btn(''); G.ui.tip(null); G.ui.talk(null); D.on = D.live = 0; P.speed = 0; Q.gt = 0; if (e) { e.du = 0; e.aw = 0; e.look = undefined; } for (const o of [...GM.D, ...GM.K]) o.du = 0; D.e = null; D.c = null; G.life.me.fk = null; G.life.me.look = 0; };
  D.clear = () => { if (D.on || D.e) close(); $('bDuel').className = ''; };
  const harm = (e, k, stun) => { e.du = 0; GM.hit(e, e.max * k, { sk: 1, kb: 0, stag: 1, duel: 1, dir: [-Math.sin(D.a), .4, -Math.cos(D.a)] }); if (!e.death && !e.fin && !e.off) { e.stun = Math.max(e.stun, stun); e.po = 0; } e.du = 1; };
  const ouch = k => { P.hp = Math.max(1, P.hp - P.max * k); G.ui.pain(); GM.shake = 1; };

  /* ---------- ghì kiếm ---------- */
  function* lock(e, k0 = .5) {
    const sc = Math.max(1, e.d.h / 2.15), an = e.d.h > 2.6 ? 61 : 58, gap = fit(e, an), sd = 1; /* hiệp sĩ luôn ở bên trái khung hình, nút bấm bên phải không che ai */ D.k = k0; D.gap = [gap * .5, gap * .5]; const r = 2.9 + e.d.h * 1.12; P.speed = 0; e.mv = 0;
    /* cùng lao vào */
    const g0 = [3.4, 3 + sc]; act(57, .5, 0, .42); foe(an, .55, 0, .42); Q.shot(side(r + 1.2, 1.2, sd, [50, 44]), 1); if (Q.q < 1) Q.out(.18); S('charge', 0, 0, .7); S('armor', 0, 0, .8); D.go = { t: 0, T: .52, a: g0 }; yield wait(.42); act(57, 2.6, .5, 0); foe(an, 2.8, .5, 0); yield wait(.1);
    D.go = null; D.hot = 1; S('parry'); S('break', 0, 0, .7); S('clang'); GM.shake = 1.1; G.ui.flash('white'); GM.slow(.12, .5); D.c = touch(G.life.me, e)[1]; sparks(46); FX.flare(...D.c, 1.5, .25, 0xfff0d0); FX.ring(D.cx, D.cz, 4.5, .5, 0xffd9a0, 1); D.hh = Math.min(D.hh, 1.08); Q.shot(side(r * 1.04, 1.02, sd, [46, 40], .12), 7); yield wait(.12);
    btn('Bấm liên tục để đẩy lùi!'); D.live = 1; D.t = 0; const bot = D.hard = .12 + .03 * (e.ph || 0); yield () => D.k >= .965 || D.k <= 0 || D.t > 7; const win = D.k > .5; D.live = D.hot = 0; btn('');
    if (win) { S('break'); S('crit'); GM.slow(.14, .5); D.c = touch(G.life.me, e)[1]; sparks(50); FX.flare(...D.c, 1.3, .25, 0xfff0d0); act(2, .85, .2); foe(an, 9, .5, .5); D.push = 1; Q.shot(behind(2.6, .95 * sd, 1.5), 1.6); yield wait(.2); S('heavy', 1); yield wait(.12); S('cut'); harm(e, .07, 3.2); e.aw = 0; D.f.an = 0; GM.shake = 1; GM.slow(.25, .35); FX.streak([e.x + Math.cos(D.a) * 1.4, e.y + e.d.h * .72, e.z - Math.sin(D.a) * 1.4], [e.x - Math.cos(D.a) * 1.4, e.y + e.d.h * .42, e.z + Math.sin(D.a) * 1.4], .1, .5, 0xfff0d0); yield wait(.75); }
    else { S('hithv'); S('slam'); foe(an, .6, .1, .95); act(0, 1); D.push = -1; ouch(.12); D.c = touch(G.life.me, e)[1]; sparks(30); Q.shot(side(r, 1.3, sd, [48, 46]), 1.4); G.life.me.fl = 1; yield wait(.8); }
    D.push = 0; return win;
  }

  D.play = function* (e) { // gọi từ camp.rage2
    GM.shake = .8; open(e, 3.2 + e.d.h * .3); Q.shot(Q.low(e, Math.random() < .5 ? 1 : -1, 1), 1.6); Q.jump(); yield wait(.95); if (!e.death && !e.fin && !e.off) { e.stun = 0; yield* lock(e); }
    const st = e.stun; close(); if (e.death || e.fin || e.off) { if (GM.state === 'scene' && !G.fin.on) yield* G.camp.eyes(.6); P.inv = .8; return; } e.stun = st; Q.pose(0); P.yaw = Math.atan2(P.x - e.x, P.z - e.z); P.pitch = 0; W.collide(P, .42); yield* G.camp.eyes(.55); P.inv = .9; e.cd = Math.max(e.cd, .7);
  };

  D.step = dt => {
    if (!D.on) return; const e = D.e; if (!e || P.dead) { D.clear(); return; } if (e.death || e.off || e.fin) { D.live = 0; return; } D.t = (D.t || 0) + dt; const raw = dt / Math.max(.05, GM.ts), f = D.f; if (P.inv < 5) P.inv = 99;
    if (e.stun <= 0) { if (f.an) { e.an = f.an; e.aw = damp(e.aw, 1, 12, dt); f.at += dt / f.T; if (f.h) f.at = Math.min(f.h, f.at); else if (f.at >= 1) f.at = f.an === 58 || f.an === 61 ? .5 : 0; e.at = f.at; } else e.aw = damp(e.aw, 0, 10, dt); } else e.aw = 0;
    e.fl = Math.max(0, (e.fl || 0) - dt * 2); const me = G.life.me; me.fl = Math.max(0, me.fl - dt * 2); e.guard = 0;
    if (D.go) { const g = D.go; g.a ||= [H(P.x - D.cx, P.z - D.cz), H(e.x - D.cx, e.z - D.cz)]; g.t += dt; const u = clamp(g.t / g.T), k = u * u; D.r = [lerp(g.a[0], D.gap[0], k), lerp(g.a[1], D.gap[1], k)]; D.sp = 6.5; if (u >= 1) D.go = null; } else if (!D.push && D.gap) D.r = D.gap.slice(); D.r ||= [2, 2];
    if (D.live) { /* trùm đè xuống, người chơi đẩy lên; vài nhịp trùm dồn sức mạnh hơn */ D.k = clamp(D.k - D.hard * (1 + .7 * Math.max(0, Math.sin(D.t * 2.6))) * dt); D.kk = damp(D.kk ?? D.k, D.k, 8, raw); const s = (D.kk - .5) * 1.5; D.r = [D.gap[0] - s, D.gap[1] + s]; if (Math.random() < dt * 16) { D.c = touch(me, e)[1]; sparks(3); } if (Math.random() < dt * 5) { FX.smoke(P.x, P.y + .1, P.z, .3, [.5, .45, .38], .25); FX.smoke(e.x, e.y + .1, e.z, .5, [.5, .45, .38], .25); } GM.shake = Math.max(GM.shake, .1 + .16 * Math.abs(D.kk - .5)); /* hai người vừa ghì vừa xoay quanh nhau tìm thế */ D.lw = damp(D.lw || 0, Math.sin(D.t * .9 + .5) * .3 + .1, 3, dt); D.a += D.lw * dt; D.sp = .25; } else if (!D.go) { D.sp = 0; D.kk = undefined; }
    if (D.hot && Q.an === 57 && Q.at < .5) Q.at = .5; if (D.push) { const d = D.r, k = 1 - Math.exp(-6 * dt); if (D.push > 0) d[1] += (D.gap[1] + 2.6 * Q.clear(D.cx, D.cz, e.x - Math.sin(D.a) * 1.2, e.z - Math.cos(D.a) * 1.2, e.r, .3) - d[1]) * k; if (D.push < 0) d[0] += (D.gap[0] + 2.8 - d[0]) * k; }
    put(D.a, D.r[0], D.r[1]); { /* chân bước thật: đi ngang, lùi, trụ lại khi ghì; chỉ lúc lao vào nhau mới chạy */ const on = !D.go, lk = D.hot; me.sc = me.sc || 1; G.feet(me, dt, on, lk ? .15 : .17, lk ? .27 : .16); G.feet(e, dt, on && e.stun <= 0, lk ? .17 : .18, lk ? .27 : .17); } P.speed = damp(P.speed || 0, D.sp, 8, dt); P.bob += P.speed * dt * G.nhip(P.speed); e.mv = damp(e.mv, clamp(D.sp / 5.2 / Math.sqrt(e.sc || 1), 0, 1), 8, dt); e.phase += D.sp * dt * G.nhip(D.sp, e.sc || 1);
    if (D.live) $('bDuel').style.setProperty('--c', Math.round(D.k * 360) + 'deg');
  };
}
