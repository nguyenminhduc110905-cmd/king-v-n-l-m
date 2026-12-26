'use strict';
/* Bốn mức độ khó. Mức Thường (1) là số đo gốc của game, ba mức kia nhân lên từ đó.
   hp, bo: máu quái và máu trùm; dm: sát thương; sp: nhịp ra đòn; di: bước chân; cd: quãng nghỉ giữa hai đòn; so: số lượng;
   mel, xa: thêm mấy kẻ được đánh gần, bắn xa cùng lúc; gap: hai kẻ ra đòn cách nhau ít nhất mấy giây;
   lien: [tỉ lệ nối đòn, nối tối đa]; ph: tỉ lệ trùm dùng sớm bộ chiêu của giai đoạn sau; ham: tỉ lệ ghìm đòn đánh lừa;
   do_, ne: thấy người chơi vung kiếm thì đỡ, thì nhảy tránh; phat: chớp lúc người chơi niệm chú; vay: vòng ra sau lưng tới góc nào;
   don: đoán trước hướng chạy khi bắn; mat: nhìn thấy từ xa bao nhiêu; ran: rồng thêm mấy nhát; pw: nới thời gian đỡ và né chính xác; cn: đỡ hay né chính xác chỉ làm quái choáng đúng ngần này giây */
{
  const { rnd: R, clamp, pick, angd } = G, H = G.hyp, P = G.player, F = GM.foe, { M, hit, slam, fx, ball } = F, SA = (n, e, a, r) => SND.at(n, e.x, e.z, a, r);
  const L = GM.MUC = [
    { n: 'Dễ', s: 'Quái ít và chậm', i: 'muc0', hp: .7, bo: .72, dm: .65, sp: .9, di: .94, cd: 1.35, so: .7, mel: -1, xa: 0, gap: .95, lien: [0, 0], ph: 0, ham: 0, do_: 0, ne: 0, phat: 0, vay: 0, don: .25, mat: 13, ran: 0, pw: .07 },
    { n: 'Thường', s: 'Cân bằng', i: 'muc1', hp: 1, bo: 1, dm: 1, sp: 1, di: 1, cd: 1, so: 1, mel: 0, xa: 0, gap: .6, lien: [0, 0], ph: 0, ham: 0, do_: 0, ne: 0, phat: 0, vay: 0, don: .4, mat: 15, ran: 0, pw: 0 },
    { n: 'Khó', s: 'Đông và dồn dập', i: 'muc2', hp: 1.35, bo: 1.18, dm: 1.15, sp: 1.12, di: 1.07, cd: .76, so: 1.35, mel: 1, xa: 1, gap: .42, lien: [.38, 1], ph: .3, ham: .12, do_: .35, ne: .28, phat: .5, vay: 1.25, don: .65, mat: 18, ran: 1, pw: 0 },
    { n: 'No hope', s: 'Không nương tay', i: 'muc3', hp: 1.44, bo: 1.24, dm: 1.17, sp: 1.17, di: 1.1, cd: .66, so: 1.4, mel: 1, xa: 1, gap: .4, lien: [.5, 2], ph: .63, ham: .22, do_: .54, ne: .45, phat: .9, vay: 2.1, don: .77, mat: 20, ran: 1, pw: 0, bien: 1, cn: .25 }
  ];
  const PW = GM.PW, DW = GM.DW, TR = [.09, .07, .055, .04], lv = () => clamp(Math.round(G.set.muc), 0, 3);
  /* lúc học ở đầu game thì ai cũng gặp quái mức Thường */
  GM.mk = () => P.safe > 0 ? L[1] : L[lv()]; GM.lv = lv;
  GM.muc = i => { G.set.muc = clamp(i | 0, 0, 3); const m = L[lv()]; GM.PW = PW + m.pw; GM.DW = DW + m.pw; GM.TR = TR[lv()]; G.saveSet(); GM.hop(); }; { const m = L[lv()]; GM.PW = PW + m.pw; GM.DW = DW + m.pw; GM.TR = TR[lv()]; }

  /* ---------- đòn liên hoàn chỉ có ở Khó và No hope ---------- */
  Object.assign(M, {
    cao3: { T: 1.85, an: [1, 2, 1], r: [0, 1.9], h: [hit(.5, 1.6, .9, .8), hit(.92, 1.6, .9, .8), hit(1.34, 1.7, 1, 1)], lg: [.34, 1.36, 2.8] },
    chem3: { T: 2.65, an: [1, 2, 3], r: [0, 2.6], h: [hit(.6, 2.4, .95, .85), hit(1.12, 2.5, 1.05, .85), hit(1.92, 2.7, .6, 1.4, { red: 1 })], lg: [.4, 1.94, 3.6] },
    quet2: { T: 2.6, an: [1, 2], r: [0, 3.4], h: [hit(.95, 3.5, 1.35, .85), hit(1.65, 3.5, 1.35, .9)], lg: [.7, 1.68, 2.8] },
    qdap: { T: 3.05, an: [1, 5], r: [0, 3.4], h: [hit(.95, 3.5, 1.35, .85), slam(2.12, 2.2, 3.4, 1.2)], lg: [.7, 1.5, 2] },
    cauq: { T: 1.7, an: 6, r: [3, 17], far: 1, h: [fx(.9, (e, t) => { for (const a of [-.2, 0, .2]) ball(e, t, 13.5, { a, m: .8 }); })] },
    /* Mordath lượt 2: nhảy bổ, rồi kiếm khí toả ra tám hướng */
    kv: { T: 2.6, an: 9, r: [3, 22], h: [slam(1.25, 0, 4.8, 1.2), fx(1.68, e => { const a = Math.atan2(P.x - e.x, P.z - e.z); for (let i = 0; i < 8; i++) F.wave(e, a + i * Math.PI / 4, 15, .8, 0xff2414); FX.ring(e.x, e.z, 6, .5, 0xff2414, 1); })], jump: [.45, 1.25] },
    cau5: { T: 2.6, an: 6, r: [4, 17], far: 1, h: [0, 1, 2, 3, 4].map(i => fx(.8 + i * .27, (e, t) => ball(e, t, 14.5, { m: .75 }))) }
  });
  const K = { imp: [['cao', 'cao3', 'nhay'], ['cao3', 'cao3', 'nhay', 'cao']], grunt: [['chem', 'chem2', 'chem3', 'bo'], ['chem2', 'chem3', 'chem3', 'bo']], caster: [['cau', 'cau3', 'cauq'], ['cau3', 'cauq', 'cau5', 'cauq']], brute: [['dap', 'quet', 'quet2'], ['dap', 'quet2', 'qdap', 'quet2']] };
  for (const k in K) GM.DK[k].them = [null, null, ...K[k]];
  /* bộ chiêu lúc này của một kẻ */
  F.bo = e => { const d = e.d, m = GM.mk(); if (d.po) return d.mv[Math.min(e.ph + (m.ph && Math.random() < m.ph ? 1 : 0), d.mv.length - 1)]; return m.lien[1] && d.them ? d.them[L.indexOf(m)] : d.mv; };
  /* nối đòn: quyết định ngay ở nhát cuối, thu thế nhanh rồi tung chiêu kế tiếp. Song sinh thì vẫn thay phiên nhau */
  F.noi = e => { const [p, n] = GM.mk().lien; return n > 0 && !e.only && !e.calm && !(e.tw && !e.tw.death) && (e.noin || 0) < n && Math.random() < p ? 1 : 0; };

  /* ---------- số lượng: bớt kẻ yếu trước, thêm thì xen kẽ các loại đang có ---------- */
  const W_ = { imp: 0, caster: 1, grunt: 2, brute: 9 };
  GM.dong = L0 => {
    const m = GM.mk(), n = L0.length, A = [...L0]; if (!n || m.so === 1) return A; let k = Math.round(n * m.so);
    if (m.so < 1) { k = Math.max(1, k); while (A.length > k) { let b = 0; A.forEach((q, i) => { if (W_[q] <= W_[A[b]]) b = i; }); A.splice(b, 1); } return A; }
    k = Math.min(Math.max(k, n + 1), Math.max(n, G.tier ? 9 : 7)); const S = L0.filter(q => q !== 'brute'), hard = L.indexOf(m) === 3; if (!S.length) S.push('grunt');
    for (let i = 0; A.length < k; i++) { let q = S[i % S.length]; if (hard && q === 'imp' && i % 2) q = 'grunt'; if (q === 'caster' && A.filter(z => z === 'caster').length > 2) q = 'grunt'; A.push(q); } return A;
  };

  /* ---------- quan sát người chơi: đỡ hoặc nhảy tránh khi thấy kiếm vung, chớp thời cơ khi hiệp sĩ đứng niệm chú ---------- */
  let sw0 = null, bz0 = false;
  F.tri = () => {
    const m = GM.mk(), s = P.sw, sw = s && s !== sw0 && !s.sk ? s : null, bz = !!(P.cg || P.sw && P.sw.sk || P.charge > .55), bz1 = bz && !bz0; sw0 = s; bz0 = bz; if (GM.state !== 'play' || !m.do_ || !sw && !bz1) return; let n = 0;
    for (const e of GM.D) {
      if (e.death || e.calm || e.fin || e.off || e.d.po || e.k === 'dragon' || e.st !== 'go' || e.stun > 0 || e.only || e.hv || e.du || e.air || e.khg > 0 || e.vy !== undefined || e.tg !== P) continue; const d = H(e.x - P.x, e.z - P.z), a = Math.atan2(e.x - P.x, e.z - P.z);
      if (bz1 && d < 9 && n < 2 && Math.random() < m.phat) { n++; e.cd = Math.min(e.cd, .12); }
      if (!sw || e.d.big || d > 3.7 || GM.time < (e.lachT || 0) || Math.abs(angd(P.yaw + Math.PI, a)) > .75) continue; const hv = sw.hv || /^[hg]/.test(sw.key);
      if (e.d.grd && !hv && Math.random() < m.do_) { e.guardT = -.01; e.lachT = GM.time + 2.2; }
      else if (Math.random() < m.ne) { /* nhảy lùi chéo ra khỏi tầm kiếm */ const b = a + (Math.random() < .5 ? -1 : 1) * R(.5, 1.1), v = R(9, 11.5); e.kx += Math.sin(b) * v; e.kz += Math.cos(b) * v; e.lachT = GM.time + R(2.4, 3.6) / m.sp; e.cd = Math.min(e.cd, R(.35, .7)); SA('armor', e, 0, 22); for (let i = 0; i < 3; i++) FX.smoke(e.x + R(-.3, .3), e.y + .12, e.z + R(-.3, .3), .4, [.5, .46, .4], .28); }
    }
  };
}
