'use strict';
/* Đời sống: dân chạy loạn, dân làng lúc yên bình, đuốc, khói bếp, đàn quạ; gom mọi nhân vật vào lô vẽ */
{
  const R = G.rnd, H = G.hyp, P = G.player, { damp, clamp, angd, ss, lerp } = G, L = G.life = { folk: [], mode: 'none' };
  const COL = [[.45, .2, .18], [.25, .33, .42], [.42, .4, .22], [.5, .36, .2], [.32, .26, .2], [.55, .5, .4], [.24, .34, .24], [.4, .24, .34]];
  const CAP = { hero: 3, paladin: 12, gareth: 5, knight: 14, king: 1, merlin: 1, man: 14, woman: 10, nang: 1, smith: 1, child: 2, horse: 8, mount: 3, bard: 2, bard_sat: 2, bard_hoa: 2, bard_vay: 2, crown: 2, toc: 2, imp: 24, grunt: 22, caster: 18, brute: 9, lord: 5 };
  /* đường chạy loạn theo chương: từ chỗ có quỷ về phía an toàn */
  const RUN = { 1: { p: [[0, 34], [1, 54], [2, 72], [-6, 100], [-26, 140], [-44, 176]], n: 8 }, 4: { p: [[14, 134], [8, 116], [4, 96], [2, 72], [1, 46], [0, 16]], n: 7 } };
  const WALK = [[-12, 4], [-12, -6], [-12, -21], [0, -23], [12, -21], [12, -6], [12, 4], [12, 17], [0, 17], [-12, 17]];
  let crows, bub = []; const C = L.C = {};
  L.init = scene => {
    for (const k in CAP) C[k] = new G.Crowd(scene, k, CAP[k]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .3, 0, 0, -.3, .08, 0, 0, 0, 0, .12, 0, 0, -.12, .75, .0, -.05, 0, 0, .12, 0, 0, -.12, -.75, 0, -.05], 3)); const m = new THREE.MeshBasicMaterial({ color: 0x15120f, side: THREE.DoubleSide }); G.hook(m, 'crow', s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.y+=abs(position.x)*sin(uTime*9.+instanceMatrix[3].x*.3)*.7;'); }); crows = new THREE.InstancedMesh(g, m, 14); crows.frustumCulled = false; scene.add(crows);
    const el = document.getElementById('bubbles'); for (let i = 0; i < 2; i++) { const e = document.createElement('p'); el.append(e); bub.push({ e, t: 0, o: null }); }
  };
  const folk = (i, x, z, o) => { const w = i % 5 < 2; return { kind: w ? 'woman' : 'man', vr: w ? 1 : 1 + i % 2 * 2, x, z, y: W.ground(x, z), yaw: R(6), phase: R(6), mv: 0, an: 0, at: 0, aw: 0, seed: (i * .37 + .1) % 1, r: .35, stk: 0, sideT: 0, col: COL[i % COL.length], sp: R(4.1, 5), i: 0, ...o }; };
  // chọn dân theo tình cảnh: 'war' chạy loạn, 'calm' đi lại trong làng
  L.reset = () => {
    L.folk.length = 0; bub.forEach(b => { b.t = 0; b.e.style.opacity = 0; }); const ch = G.camp.ch, q = RUN[ch];
    if (L.mode === 'war' && q && G.camp.cp === 0) { const L_ = [0]; for (let i = 1; i < q.p.length; i++) L_.push(L_[i - 1] + H(q.p[i][0] - q.p[i - 1][0], q.p[i][1] - q.p[i - 1][1])); for (let k = 0; k < q.n; k++) { let s = 6 + k * 13 + R(-3, 3), i = 1; while (i < q.p.length - 1 && L_[i] < s) i++; const f = clamp((s - L_[i - 1]) / (L_[i] - L_[i - 1])), a = q.p[i - 1], b = q.p[i], o = folk(k + ch, lerp(a[0], b[0], f) + R(-2, 2), lerp(a[1], b[1], f) + R(-2, 2), { run: q.p, i, off: R(-2.4, 2.4), wait: k * .4 }); L.folk.push(o); } }
    if (L.mode === 'calm') for (let k = 0; k < 9; k++) { const n = WALK[k]; L.folk.push(folk(k, n[0] + R(-1, 1), n[1] + R(-1, 1), { walk: k, wait: R(0, 5), sp: R(1, 1.4) })); }
  };
  const step = (o, dt) => {
    if (o.wait > 0) { o.wait -= dt; o.mv = damp(o.mv, 0, 8, dt); }
    else if (o.run) { const t = o.run[o.i], x = t[0] + o.off, z = t[1]; if (H(x - o.x, z - o.z) < 2.2) { if (++o.i >= o.run.length) return true; } else G.go(o, x, z, o.sp, dt); if (o.z > P.z + 55 && G.camp.ch === 1 || H(o.x - P.x, o.z - P.z) > 120) return true; }
    else if (o.walk !== undefined) { const t = WALK[o.walk]; if (H(t[0] - o.x, t[1] - o.z) < 1) { o.walk = (o.walk + (o.seed < .5 ? 1 : WALK.length - 1)) % WALK.length; if (Math.random() < .4) o.wait = R(2, 6); } else G.go(o, t[0], t[1], o.sp, dt); }
    o.y = damp(o.y, W.ground(o.x, o.z), 14, dt); if (o.run && !o.said && H(o.x - P.x, o.z - P.z) < 7 && GM.state === 'play') { o.said = 1; if (o.seed < .55) L.speak(o, G.pick(['Quỷ! Chạy mau!', 'Cứu làng với!'])); }
  };
  const M = new THREE.Matrix4(), q4 = new THREE.Quaternion(), eu = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  L.update = dt => {
    for (let i = L.folk.length - 1; i >= 0; i--) if (step(L.folk[i], dt)) L.folk.splice(i, 1);
    const cp = GM.cam.position, nt = G.U.night.value, calm = L.mode === 'calm';
    if (calm) for (const s of W.smoke) { s.t -= dt; if (s.t <= 0) { s.t = s.big ? .5 : R(.9, 1.6); if (H(s.x - cp.x, s.z - cp.z) < 80) { const n = 1 - nt * .75; FX.smoke(s.x, s.y, s.z, s.big ? .8 : .55, [.4 * n, .38 * n, .36 * n], .2); } } }
    // đuốc: sáng đều, chỉ lung linh rất nhẹ
    const n = ss(.1, .7, nt); for (const t of W.torches) { const dx = t.x - cp.x, dz = t.z - cp.z, d2 = dx * dx + dz * dz; if (d2 > 9000) continue; const f = .97 + Math.sin(GM.time * 6 + t.k) * .035, a = t.lamp ? n : .55 + .45 * n; if (a < .05) continue; FX.glow(t.x, t.y, t.z, t.s * (1.5 + 2.4 * n) * f, 1, .52, .16, .42 * a); FX.glow(t.x, t.y, t.z, t.s * .55, 1, .85, .5, a); if (!t.lamp && d2 < 480 && Math.random() < dt * 6) FX.p(t.x + R(-.06, .06), t.y, t.z + R(-.06, .06), 0, R(.6, 1.4), 0, .55, t.s * .26, EM, .9, 1, 0, 0, .02); }
    for (let i = 0; i < 14; i++) { const a = GM.time * (.32 + i % 4 * .03) + i * 1.7, r = 9 + i % 5 * 3.4, cx = i < 7 ? 0 : 204, cz = i < 7 ? -40 : -186; v.set(cx + Math.cos(a) * r, (i < 7 ? 34 : 48) + Math.sin(a * 1.3 + i) * 4, cz + Math.sin(a) * r); q4.setFromEuler(eu.set(0, -a, .25)); M.compose(v, q4, one); crows.setMatrixAt(i, M); } crows.instanceMatrix.needsUpdate = true;
  };
  const EM = [1, .5, .13];
  L.speak = (o, t) => { const b = bub.find(b => b.t <= 0); if (!b) return; b.t = 2.6; b.o = o; b.e.textContent = t; };
  L.bubbles = (dt, cam, w, h) => { for (const b of bub) { if (b.t <= 0) continue; b.t -= dt; v.set(b.o.x, b.o.y + 2.35, b.o.z).project(cam); const on = v.z < 1 && b.t > 0 && Math.abs(v.x) < 1.1 && GM.state === 'play'; b.e.style.opacity = on ? Math.min(1, b.t * 3, (2.6 - b.t) * 5) : 0; if (on) b.e.style.transform = `translate(${((v.x + 1) / 2 * w).toFixed(1)}px,${((1 - v.y) / 2 * h).toFixed(1)}px) translate(-50%,-100%)`; } };
  /* thân của hiệp sĩ: hiện khi máy quay rời khỏi đầu; còn lại chỉ đổ bóng xuống đất (sc âm) */
  const me = L.me = { kind: 'hero', x: 0, y: 0, z: 0, yaw: 0, phase: 0, mv: 0, an: 0, at: 0, aw: 0, vr: 1, seed: .2, flash: 0, death: 0, guard: 0, fl: 0, stw: 0, sc: -1, col: [1, 1, 1], look: 0 };
  const hero = () => {
    const Q = G.cine; if (P.bare && Q.k < .02 || GM.state === 'story') return; const r = G.kysi.rider(), c = GM.cam.position, by = P.mount > 0 && Q.k < .02 || H(P.x - c.x, P.z - c.z, (P.y + 1.5 - c.y) * .6) < (G.kysi.xep ? 1.9 : .85); /* đứng sát ống kính thì chỉ đổ bóng, không che khung hình */ me.x = P.x; me.y = P.y + (P.lift || 0); me.z = P.z; me.yaw = P.yaw + Math.PI; me.mv = clamp((P.speed || 0) / 5.4); me.phase = P.bob; me.guard = P.block || Q.gd ? 1 : 0; me.sc = Q.k > .004 && !by ? 1 : -1; me.an = Q.an; me.at = Q.at; me.aw = Q.aw; me.vr = VM.vr || 1; me.rl = P.bare || P.free || G.excal.giu || GM.state === 'talk' ? 20 : 0; /* lúc trò chuyện kiếm nằm trong vỏ, không chắn mặt ai */ me.rd = 0; if (r) { /* ngồi trên lưng ngựa, tay cầm giáo */ me.x = r.x; me.y = r.y; me.z = r.z; me.yaw = r.yaw; me.rd = r.w; me.rm = r.m; me.rp = r.ph; me.rl_ = -r.rear * .55; me.mv = 0; me.guard = 0; if (r.w > .3 || G.kysi.st !== 1) { me.an = r.an; me.at = r.at; me.aw = 1; } if (G.kysi.st !== 1) me.rl = G.kysi.kiem ? 0 : 20; }
    if (P.dead) { me.aw = 0; me.death = Math.min(.39, P.dead * .3); } else me.death = 0; G.fin.me(me); C.hero.put(me); G.kho?.neck(me, me.sc > 0 && P.bua && !(me.rd > .3));
  };
  L.draw = () => { // đưa mọi nhân vật vào lô vẽ
    const c = GM.cam.position, st = GM.state === 'story', far = 120 * 120, Q = G.cine, film = !st && Q.k > .5; for (const k in C) C[k].begin(); /* lúc quay phim: ai đứng chắn giữa ống kính và nhân vật chính thì không vẽ */ const bx = Q.l.x - c.x, bz = Q.l.z - c.z, bl = H(bx, bz) || 1, near = o => { const x = o.x - c.x, z = o.z - c.z; if (x * x + z * z >= far) return false; if (!film || o === GM.boss || Q.who === o) return true; const u = (x * bx + z * bz) / bl; if (x * x + z * z < 5.3) return false; return !(bl < 6.5 && u > 0 && u < bl - .9 && Math.abs(x * bz - z * bx) / bl < .95); };
    for (const o of L.folk) if (near(o) && !(st && (o.x - c.x) ** 2 + (o.z - c.z) ** 2 < 16)) C[o.kind].put(o); for (const n of GM.N) if (C[n.kind] && near(n)) { C[n.kind].put(n); if (n.cr) C.crown.put(n); if (n.kind === 'child') C.toc.put(n); } const rd = G.story.riders(); if (rd) for (const r of rd) C.horse.put(r); hero(); G.kysi.draw(C);
    const du = G.duel; for (const k of GM.K) if (near(k) && !(du.on && H(k.x - du.cx, k.z - du.cz) < 9.5) && !(film && GM.state === 'talk' && k.id !== 'gareth' && ((k.x - c.x) ** 2 + (k.z - c.z) ** 2 < 14 || Q.who && (k.x - Q.who.x) ** 2 + (k.z - Q.who.z) ** 2 < 4))) (C[k.kind] || C.knight).put(k); /* quân cứu viện lùi khỏi khung hình lúc trò chuyện */ for (const e of GM.D) if (e.vis = e.k !== 'dragon' && near(e) && !(du.on && e !== du.eo && H(e.x - du.cx, e.z - du.cz) < 9.5)) { C[e.k].put(e); if (!e.death && !e.off && !e.fin && e.hp < e.max && e !== GM.boss && e !== GM.mini && GM.state === 'play' && (e.x - P.x) ** 2 + (e.z - P.z) ** 2 < 900) FX.bar(e.x, e.y + e.d.h + .15, e.z, Math.max(0, e.hp / e.max), e.d.big ? 1.5 : .75); } G.fin.draw(C); G.arts.draw(C); G.anh.draw(); G.mini.draw(); G.shade.draw(); for (const k in C) C[k].end();
  };
}
