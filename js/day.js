'use strict';
/* Hướng dẫn. Mỗi lần chỉ dạy một việc: thẻ nhỏ phía trên nói phải làm gì, bàn tay đặt ngay trên nút cần bấm và làm mẫu động tác,
   vòng sáng khép dần vào nút báo đúng lúc. Lần đầu đỡ và né thì thời gian đứng lại chờ người chơi. Làm sai thì nói sai ở đâu rồi cho làm lại. */
{
  const { clamp, lerp, angd } = G, H = G.hyp, P = G.player, D = GM.dem, $ = id => document.getElementById(id), S = (n, i = 0, t = 0, v = 1) => SND.play(n, i, t, v);
  const X = G.day = { on: 0, bo: 0, clk: 0 }, tx = (a, b) => G.touch ? a : b, cls = (id, c, v) => $(id).classList.toggle(c, !!v);
  const OK = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 33l14 14 26-29" fill="none" stroke="currentColor" stroke-width="8.500" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  /* bàn tay làm mẫu và vòng sáng báo nhịp: một phần tử duy nhất, gắn thẳng vào nút đang dạy nên luôn nằm đúng chỗ */
  const tro = document.createElement('i'); tro.id = 'tro'; tro.innerHTML = '<svg class="v" viewBox="-60 -60 120 120"><circle class="a" r="44"/><circle class="b" r="44" pathLength="1"/><circle class="n" r="44"/></svg><svg class="t" viewBox="0 0 64 64"><path d="M27 8a5 5 0 0 1 10 0v20l12.500 2.500c5 1 8 4 7.500 9l-1.500 12c-1 7-5 10.500-12 10.500h-9c-5 0-8-2-10.500-6L11.500 38c-3-5 3-9.500 7.500-6l8 6.500z"/></svg>';
  const nhip = tro.querySelector('.n'); let cur = null, e = null, canh = null, giu = null, phan = 0, them = null, lt = 0, vs = -1;

  /* ---------- thẻ và bàn tay ---------- */
  const pips = k => { const C = $('hdC').children; for (let i = 0; i < C.length; i++) if (!C[i].className && i < k) { C[i].className = 'ok'; S('xp' + Math.min(4, i + 1), 0, 0, .8); } };
  const ghi = (id, t) => { const e = $(id); if (e._t !== t) { e._t = t; e.textContent = t; } }; const the = c => { cur = c; $('hdI').className = c.k || ''; $('hdI').innerHTML = G.icon(c.i); ghi('hdT', c.t); ghi('hdP', c.p); $('hdC').innerHTML = c.n ? '<i></i>'.repeat(c.n) : ''; const E = $('hd'); E.className = ''; void E.offsetWidth; E.className = 'show'; lt = 0; };
  const doi = (p, t) => { if (t) ghi('hdT', t); ghi('hdP', p); cls('hd', 'sai', 0); };
  /* nói chỗ sai, rồi trả lại lời dạy */
  const loi = p => { doi(p); const E = $('hd'); E.classList.remove('sai'); void E.offsetWidth; E.classList.add('sai'); lt = 2.6; };
  const chi = (k, id, r = 44) => { vs = -1; nhip.style.opacity = 0; document.querySelector('.day')?.classList.remove('day'); if (!k) { tro.className = ''; tro.remove(); return; } const b = id ? $(id) : $('hud'); b.appendChild(tro); tro.className = k + (G.touch ? '' : ' chuot'); for (const c of tro.querySelectorAll('circle')) c.setAttribute('r', r); if (id && id[0] === 'b') b.classList.add('day'); };
  const tat = () => { cur = null; chi(null); $('hd').className = ''; $('hdBo').classList.remove('show'); $('act-pad').classList.remove('hoc', 'quang'); canh = giu = null; phan = 0; };
  const doan = (i, n) => { $('hdS').innerHTML = Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'ok' : k === i ? 'cu' : ''}"></i>`).join(''); };

  /* ---------- công cụ cho từng bước ---------- */
  const cho = f => () => X.bo || f(), nghi = T => { const t = X.clk; return () => X.bo || X.clk - t > T; }, song = () => e && !e.death && GM.D.includes(e), par = () => P.par || 0;
  const xong = function* (T = .8) { pips(9); chi(null); canh = giu = null; phan = 0; lt = 0; $('hdI').className = 'ok'; $('hdI').innerHTML = OK; cls('hd', 'ok', 1); S('level', 0, 0, .5); P.hp = Math.min(P.max, P.hp + P.max * .35); yield nghi(T); };
  let sp = null; const LI = { max: 9e6, nofin: 1, k_t: .8 }, moi = (k, o) => { e = sp(k, { ...LI, ...o }); return e; };
  /* sửa con quỷ đang có thay vì gọi con mới, để bài học liền mạch */
  const sua = o => { if (!song()) moi('grunt', { cd: 1 }); return Object.assign(e, o); };

  /* ---------- các bước ---------- */
  function* nhe() {
    moi('grunt', { only: [], cd: 9 }); the({ i: 'chem', k: 'do', t: 'Chém nhẹ', p: tx('Chạm nút kiếm. Chạm liền tay để nối thành chuỗi.', 'Bấm chuột trái. Bấm liền tay để nối thành chuỗi.'), n: 3 }); chi('cham', 'bAtk', 50); const a = D.nhe; let w = null;
    giu = () => { if (P.sw && P.sw !== w && P.sw.t > .55) { w = P.sw; if (D.nhe === a + (giu.n || 0) && H(e.x - P.x, e.z - P.z) > 3.2) loi('Còn xa quá. Lại gần quỷ rồi chém.'); giu.n = D.nhe - a; } };
    yield cho(() => { pips(D.nhe - a); return D.nhe - a >= 3; }); yield* xong();
  }
  function* manh() {
    sua({ only: null, grd0: 1, guardT: -.01, cd: 99, stun: 0 }); the({ i: 'chem', k: 'do', t: 'Chém mạnh', p: tx('Quỷ giơ vũ khí đỡ. Giữ nút kiếm tới khi vòng sáng đầy, rồi thả.', 'Quỷ giơ vũ khí đỡ. Giữ chuột trái tới khi vòng sáng đầy, rồi thả.') }); chi('giu', 'bAtk', 50); const a = D.pg, t0 = X.clk; let n = D.nhg;
    giu = () => { e.cd = 99; e.gc = 0; if (e.guardT > 0) e.guardT = -.01; }; yield cho(() => { if (D.nhg > n) { n = D.nhg; if (X.clk - t0 > 1.2) loi('Chém nhẹ bị chặn lại. Giữ lâu hơn rồi mới thả.'); } return D.pg > a; }); yield* xong(.5);
  }
  function* ket() {
    sua({ grd0: 0, guardT: 9, guard: 0, cd: 99, nofin: 0, max: 4000, hp: 201 }); giu = () => { if (!e.fin) { e.cd = 99; e.guardT = 9; e.stun = Math.max(e.stun, .3); } else if (e.fin === 1) e.ft = 9; }; the({ i: 'ket', k: 'ket', t: 'Kết liễu', p: 'Quỷ choáng rồi. Chém thêm một nhát!' }); chi('cham', 'bAtk', 50); yield cho(() => e.fin || !song());
    if (!X.bo && song()) { doi(tx('Nó quỵ xuống. Chạm nút đỏ để kết liễu.', 'Nó quỵ xuống. Bấm F để kết liễu.')); chi('cham', 'bFin', 46); yield cho(() => e.fin > 1 || !song()); } chi(null); giu = null; yield cho(() => !song() && GM.state === 'play' && !G.fin.on); yield* xong();
  }
  function* chan() {
    moi('grunt', { only: ['chem'], cd: 1.4 }); the({ i: 'do_', t: 'Đỡ đòn', p: tx('Quỷ chém thì giữ nút đỡ. Kiếm chặn đòn, chỉ mất chút máu.', 'Quỷ chém thì giữ chuột phải. Kiếm chặn đòn, chỉ mất chút máu.'), n: 2 }); chi('giu', 'bBlock', 38); const a = D.do + par(); let n = D.dau; yield cho(() => { if (D.dau > n) { n = D.dau; loi('Trúng đòn rồi. Giữ nút đỡ trước khi quỷ chém tới.'); } pips(D.do + par() - a); return D.do + par() - a >= 2; }); yield* xong();
  }
  /* chờ đỡ hoặc né chính xác, rồi chờ phản kích. cung: thời gian đứng lại chờ */
  function* phanKich(k, cung, c1, c2) {
    for (; !X.bo;) {
      sua({ only: [k === 'do' ? 'chem' : 'bo'] }); e.cd = Math.min(e.cd, 1.2); the(c1); chi('cham', k === 'do' ? 'bBlock' : 'bDodge', 38); const q = () => k === 'do' ? par() : D.nex, a = q(), b = D.pk; canh = { k, cung, sai: 0 }; yield cho(() => q() > a); canh = null; vs = -1; nhip.style.opacity = 0; if (X.bo) return;
      if (c2) the(c2); else doi('Quỷ hở sườn. Phản kích ngay!'); chi('cham', 'bAtk', 50); phan = cung ? 2 : 1; yield cho(() => D.pk > b || !(P.counter > 0) && !(P.sw && P.sw.rp)); phan = 0; if (D.pk > b) { yield cho(() => !(P.sw && P.sw.rp)); return; } loi('Chậm mất rồi. Nút kiếm sáng vàng thì chém liền.'); yield nghi(1.4);
    }
  }
  function* chuan() {
    yield* phanKich('do', 1, { i: 'do_', k: 'vang', t: 'Đỡ chính xác', p: tx('Đừng giữ. Vòng sáng khép vào nút thì chạm đỡ một cái.', 'Đừng giữ. Vòng sáng khép vào nút thì bấm chuột phải một cái.') }, { i: 'chem', k: 'vang', t: 'Phản kích', p: tx('Khiên hiện ra là quỷ hở sườn. Chạm nút kiếm!', 'Khiên hiện ra là quỷ hở sườn. Bấm chuột trái!') }); yield* xong();
  }
  function* tu() { yield* phanKich('do', 0, { i: 'do_', k: 'vang', t: 'Tự làm lại', p: 'Lần này thời gian không đứng lại. Đỡ đúng lúc rồi phản kích.' }); yield* xong(); }
  function* ne() {
    yield* phanKich('ne', 1, { i: 'ne', k: 'xanh', t: 'Né đòn', p: tx('Quỷ loé đỏ: đòn này không đỡ được. Chạm nút né đúng lúc.', 'Quỷ loé đỏ: đòn này không đỡ được. Bấm phím cách đúng lúc.') }, { i: 'chem', k: 'xanh', t: 'Phản kích', p: 'Quỷ lỡ đà, thời gian chậm lại. Chém ngay!' }); if (!X.bo) yield* xong(.6);
    if (!X.bo) { sua({ nofin: 0, max: 130, hp: 130 }); yield* phanKich('ne', 0, { i: 'ne', k: 'xanh', t: 'Tự né một lần', p: tx('Kéo cần để chọn hướng né. Né tốn 10 mana.', 'Giữ W A S D để chọn hướng né. Né tốn 10 mana.') }); yield* xong(); }
    if (song()) { e.nofin = 0; e.hp = Math.min(e.hp, 60); e.max = 130; }
  }
  /* Thánh Quang Trảm: giữ đủ lâu, thả đúng hướng. Thả sớm hay chém trượt thì nói rõ rồi cho làm lại, mana đầy sẵn */
  function* quang() {
    if (e && song()) { e.nofin = 1; e.hp = 0; GM.kill(e); } yield cho(() => !GM.D.some(q => !q.death) && GM.state === 'play' && !G.fin.on); if (X.bo) return; const i = P.slots.indexOf('tram'), id = 's' + i; if (i < 0) return; $('act-pad').classList.add('quang'); moi('grunt', { only: [], cd: 9 });
    for (; !X.bo;) {
      P.mp = P.mmax; P.cd.tram = 0; the({ i: 'tram', k: 'vang', t: 'Thánh Quang Trảm', p: tx('Quay mặt về phía quỷ, rồi giữ nút này.', `Quay mặt về phía quỷ, rồi giữ phím ${i + 1}.`), n: 3 }); chi('giu', id, 33); let k = 0, sm = GM.som || 0, hp = 0, w = null; const on = () => P.cg && P.cg.id === 'tram' && P.cg.on;
      yield cho(() => { if ((GM.som || 0) > sm) { sm = GM.som; loi('Thả sớm quá. Giữ lâu hơn một chút.'); } return on(); }); if (X.bo) break; chi(null); doi('Càng giữ, kiếm càng sáng và càng to. Đợi đủ ba chấm.', 'Tụ lực'); hp = e.hp;
      yield cho(() => { if (on()) { k = P.cg.t; pips(Math.floor(k + .02)); if (k > 2.4) doi('Thả tay để chém!'); return false; } return true; }); if (X.bo) break; w = P.sw; if (!w || w.key !== 'tram') { loi((GM.som || 0) > sm ? 'Thả sớm quá. Giữ lâu hơn một chút.' : 'Né hay chém thì mất thế. Giữ nút tới khi đủ ba chấm.'); yield nghi(1.7); continue; }
      yield cho(() => !(P.sw && P.sw === w)); yield nghi(.35); if (X.bo) break; if (k < 1.8) { loi('Được rồi, nhưng mới tụ có chút. Giữ gần đủ 3 giây xem.'); yield nghi(2); continue; } if (!(e.hp < hp)) { loi('Chém trượt. Nhìn thẳng vào quỷ rồi mới thả tay.'); yield nghi(2); continue; } break;
    }
    if (!X.bo) { pips(9); S('level', 0, 0, .5); giu = () => { if (e.k) e.hp = Math.max(e.hp, 1e6); }; doi('Quỷ giẫm lên vết nứt thì đi chậm, đánh chậm. Tốn 100 mana, hồi 120 giây.', 'Vết nứt'); yield nghi(4.2); GM.tips.bai_tram = 1; yield* xong(.7); }
    P.mp = P.mmax; P.cd.tram = 0; if (song()) { e.nofin = 0; e.only = null; e.cd = 1.5; e.max = 130; e.hp = Math.min(e.hp, 60); }
  }
  function* khoa() {
    if (GM.D.some(q => !q.death)) { the({ i: 'chem', k: 'do', t: 'Hạ nốt con quỷ', p: 'Chém nhẹ, chém mạnh hay kết liễu đều được.' }); yield cho(() => !GM.D.some(q => !q.death) && GM.state === 'play' && !G.fin.on); } if (X.bo) return;
    const a = sp('grunt', { only: [], cd: 9, max: 110 }), b = sp('imp', { only: [], cd: 9 }); e = a; giu = () => { for (const q of [a, b]) if (q.only) q.hp = q.max; }; the({ i: 'ngam', t: 'Khoá mục tiêu', p: tx('Chạm nút vòng ngắm: mắt luôn bám theo một kẻ.', 'Bấm T: mắt luôn bám theo một kẻ.') }); chi('cham', 'bLock', 32); yield cho(() => P.lockOn && P.tl);
    if (!X.bo) { S('xp2', 0, 0, .8); doi(tx('Vuốt mạnh sang bên để đổi sang kẻ kia.', 'Rê chuột mạnh sang bên để đổi sang kẻ kia.'), 'Đổi mục tiêu'); chi('vuot'); const t = P.tl; giu = () => { a.hp = a.max; b.hp = b.max; /* bàn tay vuốt về đúng phía con quỷ kia đang đứng */ const o = P.tl === a ? b : a, g = q => Math.atan2(q.x - P.x, q.z - P.z); if (P.tl) tro.classList.toggle('trai', angd(g(P.tl), g(o)) > 0); }; yield cho(() => P.tl && P.tl !== t || !P.lockOn); }
    if (!X.bo) { yield* xong(.7); a.only = b.only = null; a.cd = 1; b.cd = 2; the({ i: 'chem', k: 'do', t: 'Hạ cả hai', p: tx('Dùng mọi thứ vừa học. Chạm vòng ngắm lần nữa để tắt khoá.', 'Dùng mọi thứ vừa học. Bấm T lần nữa để tắt khoá.'), n: 2 }); const n = () => (a.death || !GM.D.includes(a) ? 1 : 0) + (b.death || !GM.D.includes(b) ? 1 : 0); yield cho(() => { pips(n()); return n() > 1 && GM.state === 'play' && !G.fin.on; }); yield* xong(); }
  }
  function* thanh() {
    let ch = 0; const f = () => { ch = 1; }; addEventListener('pointerdown', f, true); for (const [i, k, t, p, el] of [['tim', 'do', 'Máu', 'Thanh đỏ. Cạn là ngã xuống, lên cấp sẽ hồi lại.', 'hl'], ['phep', 'xanh', 'Mana', 'Thanh xanh. Né và kĩ năng đều tốn, đứng yên cũng tự hồi.', 'mp'], ['lua', 'vang', 'Nộ', 'Thanh vàng. Chém trúng và đỡ trúng thì đầy, để tung chiêu nộ.', 'rg']]) { if (X.bo) break; ch = 0; the({ i, k, t, p }); $(el).parentNode.classList.add('day'); const t0 = X.clk; yield cho(() => X.clk - t0 > 4 || ch && X.clk - t0 > 1); $(el).parentNode.classList.remove('day'); S('click', 0, 0, .5); } removeEventListener('pointerdown', f, true); $('hdI').className = 'ok';
  }

  /* cả buổi tập. s: gọi quỷ ra trong sân */
  X.run = function* (s) {
    sp = s; X.on = 1; X.bo = 0; $('hdBo').classList.add('show'); $('act-pad').classList.add('hoc'); const L = [nhe, manh, ket, chan, chuan, tu, ne, quang, khoa, thanh]; for (let i = 0; i < L.length && !X.bo; i++) { doan(i, L.length); yield* L[i](); } const bo = X.bo; tat(); X.on = 0; X.bo = 0; if (P.lockOn) GM.lock(); P.hp = P.max; P.mp = P.mmax;
    if (bo) for (const q of [...GM.D]) if (!q.death) { q.nofin = 1; q.hp = 0; GM.kill(q); } if (!bo) for (const k of ['guard', 'ct', 'fin', 'khoa', 'khoa2']) GM.tips[k] = 1; e = null; yield () => !GM.D.some(q => !q.death) && GM.state === 'play' && !G.fin.on;
  };
  /* trước khi rút kiếm: tập đi và nhìn quanh. toi() đúng là đã tới nơi */
  X.di = function* (toi) {
    X.bo = 0; $('hdS').innerHTML = ''; const x = P.x, z = P.z; the({ i: 'giay', t: 'Di chuyển', p: tx('Đặt ngón trái lên màn hình rồi kéo để đi. Kéo hết cỡ để chạy.', 'Giữ phím W A S D để đi.') }); if (G.touch) chi('keo', 'nub'); yield () => toi() || H(P.x - x, P.z - z) > 2.4; if (!toi()) { yield* xong(.6); the({ i: 'mat', t: 'Nhìn quanh', p: tx('Vuốt nửa phải màn hình để xoay mắt.', 'Rê chuột để xoay mắt.') }); chi('vuot'); let a = 0, y = P.yaw, h = P.pitch; yield () => { a += Math.abs(angd(y, P.yaw)) + Math.abs(P.pitch - h); y = P.yaw; h = P.pitch; return toi() || a > .8; }; }
    if (!toi()) { yield* xong(.6); the({ i: 'chem', k: 'vang', t: 'Tới thanh kiếm', p: 'Đi theo dấu thoi vàng.' }); yield toi; } tat();
  };
  /* bài học ngắn về sau: hiện khi vừa có kĩ năng hay chiêu nộ mới, dùng thử là tắt */
  const phim = id => 'Phím ' + (P.slots.indexOf(id) + 1), BAI = {
    tram: () => ({ i: 'tram', k: 'vang', v: 'giu', t: 'Thánh Quang Trảm', p: tx('Giữ để tụ lực, tối đa 3 giây, rồi thả ra chém thẳng. Tốn 100 mana, hồi 120 giây.', 'Giữ ' + phim('tram').toLowerCase() + ' để tụ lực, tối đa 3 giây, rồi thả ra chém thẳng. Tốn 100 mana, hồi 120 giây.'), id: 's' + P.slots.indexOf('tram'), ok: () => P.cd.tram > 0 }),
    song: () => ({ i: 'song', k: 'vang', t: 'Kiếm khí', p: tx('Chạm: một đường kiếm khí. Giữ 2 giây: ba đường.', phim('song') + ': một đường kiếm khí. Giữ 2 giây: ba đường.'), id: 's' + P.slots.indexOf('song'), ok: () => P.cd.song > 0 }), kiem: () => ({ i: 'kiem', k: 'vang', t: 'Vạn kiếm', p: tx('Chạm: mưa kiếm dội xuống quanh ngươi. Tốn hết mana.', phim('kiem') + ': mưa kiếm dội xuống quanh ngươi. Tốn hết mana.'), id: 's' + P.slots.indexOf('kiem'), ok: () => P.cd.kiem > 0 }),
    no: () => ({ i: GM.SP[P.sp].i, k: 'vang', t: GM.SP[P.sp].n, p: tx('Chạm nút vàng để tung chiêu.', 'Phím R để tung chiêu.') + (GM.own().length > 1 ? tx(' Giữ để đổi chiêu khác.', ' Phím Q để đổi chiêu khác.') : ''), id: 'bRage', ok: () => P.rage < 50 || Object.values(P.rcd).some(v => v > 0) }) };
  X.them = k => { if (GM.vip || GM.tips['bai_' + k]) return; them = { k, t: 0, on: 0 }; };
  /* chỉ thẳng vào một nút giữa trận: X.moi(thẻ) rồi X.moi() để cất */ X.moi = b => { if (!b) return tat(); $('hdS').innerHTML = ''; the({ ...b, p: tx(b.p, b.p2 || b.p) }); chi('cham', b.id, 34); };
  X.clear = () => { them = null; X.on = X.bo = 0; e = null; tat(); };

  /* ---------- mỗi khung hình ---------- */
  X.update = raw => {
    X.clk += raw; const play = GM.state === 'play' && !P.dead; if (lt > 0 && (lt -= raw) <= 0 && cur) doi(cur.p);
    X.mo = !!cur; if (them && !X.on && play && !cur === !them.on) { if (!them.on) { if (GM.boss || G.camp.keep || them.w > 0 && (them.w -= raw) > 0) return; const b = BAI[them.k](); if (!$(b.id)) { them = null; return; } them.on = b; GM.tips['bai_' + them.k] = 1; $('hdS').innerHTML = ''; the(b); chi(b.v || 'cham', b.id, b.id === 'bRage' ? 34 : 33); } them.t += raw; if (GM.boss && !them.on.ok()) { /* trùm xuất hiện: cất thẻ để không che thanh máu, xong trận mới hiện lại */ GM.tips['bai_' + them.k] = 0; them = { k: them.k, t: 0, on: 0, w: 12 }; tat(); } else if (them.t > 9 || them.on.ok()) { them = null; tat(); } }
    if (cur && tro.className.startsWith('keo')) tro.style.opacity = H(G.input.move.x, G.input.move.y) > .1 ? 0 : 1; else tro.style.opacity = ''; if (!X.on) return; giu?.(); let gap = 0, v = 9;
    if (canh && play && song()) {
      const m = e.M, h = e.st === 'mv' && m && m.h && m.h[e.i], I = G.input, dd = canh.k === 'do', C = () => dd ? par() : D.nex; if (h) {
        if (!canh.m) { canh.m = 1; canh.tha = 0; canh.a = [D.do + (P.eva || 0), D.dau, C()]; } v = (h.t - e.t) / (e.k_ || 1) + Math.max(0, e.hd || 0) + Math.max(0, e.khg || 0); const gan = H(P.x - e.x, P.z - e.z) - .42 < h.rg + e.r * .4 + .3; let bam = dd ? I.bq > 0 || P.block && P.blockT < .2 : P.dodge > 0;
        if (canh.cung && gan && !canh.tha) {
          if (v < .13) { /* dọn đường cho cú bấm sắp tới: bỏ nhát chém dở, bỏ thế đỡ cũ, hồi nút né */ if (P.sw && !P.sw.rp) { P.sw = null; P.lt = P.lw = 0; VM.stop(1); } P.bP = -9; P.dodgeCd = 0; P.mp = Math.max(P.mp, 30); if (dd && P.block && I.bq > 0 && P.blockT > .02) P.block = false; }
          if (bam && v < .24) { canh.tha = 1; GM.slowT = 0; } else if (v < .5) { GM.slow(v < .13 ? .012 : lerp(.16, 1, clamp((v - .13) / .37)), .12); gap = v < .16 ? 1 : 0; if (gap && !canh.g) { canh.g = 1; S('slow', 0, 0, .8); } }
        }
      } else if (canh.m && (canh.w = (canh.w || 0) + raw) > .4) { /* đòn vừa qua, chờ một chút vì cú bấm hơi trễ vẫn được tính: chưa đúng lúc thì nói rõ sớm hay trễ */ canh.m = canh.g = canh.w = 0; if (C() === canh.a[2]) { const som = D.do + (P.eva || 0) > canh.a[0], tre = D.dau > canh.a[1]; if (som || tre) { loi(som ? 'Sớm quá. Đợi vòng sáng chạm vào nút.' : 'Trễ quá. Bấm sớm hơn một chút.'); if (++canh.sai > 1) canh.cung = 1; } } }
    }
    if (canh) { cls('hd', 'gap', gap); if (gap !== canh.gg) { canh.gg = gap; if (gap) ghi('hdT', canh.k === 'do' ? 'Đỡ ngay!' : 'Né ngay!'); else if (cur) ghi('hdT', cur.t); } const q = v > 0 && v < .95 ? Math.round((1 + 1.5 * clamp((v - .1) / .85)) * 100) / 100 : 0; if (q !== vs) { vs = q; nhip.style.opacity = q ? 1 : 0; if (q) nhip.style.transform = `scale(${q})`; nhip.style.stroke = q && q < 1.1 ? '#ffd65a' : ''; } }
    if (phan && play && P.counter > 0) { if (P.sw && P.sw.rp) { if (phan > 1) GM.slowT = 0; phan = 0; } else if (phan > 1 && P.cT - P.counter > .3) { P.counter = Math.max(P.counter, .9); GM.slow(.07, .12); } }
  };
  $('hdBo').addEventListener('click', q => { q.preventDefault(); if (X.on) { X.bo = 1; S('click'); } }); addEventListener('keydown', q => { if (X.on && q.key.toLowerCase() === 'x' && GM.state === 'play') X.bo = 1; }); $('hdBo').textContent = tx('Bỏ qua', 'X: bỏ qua');
  X.tro = chi;
}
