'use strict';
/* Luật chơi: người chơi, ba thanh máu/mana/nộ, giáp, đòn đánh, đỡ chuẩn, né hoàn hảo, kĩ năng, chiêu nộ, ngựa */
const GM = G.game = { state: 'title', D: [], K: [], N: [], orbs: [], shots: [], fires: [], jobs: [], boss: null, horse: null, use: null, time: 0, shake: 0, ts: 1, slowT: 0, slowK: 1, tips: {} };
const P = G.player = {};
{
  const { rnd: R, clamp, lerp, damp, angd, ss, pick } = G, H = G.hyp, S = (n, a, g, v) => SND.play(n, a, g, v), SA = (n, e, a, r) => SND.at(n, e.x, e.z, a, r);
  const fwd = () => [-Math.sin(P.yaw), -Math.cos(P.yaw)];
  GM.fwd = fwd;

  /* ---------- chỉ số: điểm nhận được sau mỗi chương ---------- */
  GM.ST = {
    suc: { n: 'Sức mạnh', i: 'chem' }, mau: { n: 'Máu', i: 'tim' }, phep: { n: 'Phép', i: 'phep' }, nhanh: { n: 'Nhanh nhẹn', i: 'giay' }
  }; GM.CAP = 8;
  GM.calc = (q = P.st) => ({ atk: 20 * (1 + .14 * q.suc), max: Math.round(130 * (1 + .15 * q.mau)), mmax: Math.round(100 * (1 + .1 * q.phep)), pow: 1 + .1 * q.phep, qk: 1 + .04 * q.nhanh, mvk: 1 + .018 * q.nhanh, win: .012 * q.nhanh });
  GM.restat = () => { const f = P.max ? P.hp / P.max : 1; const q = P.arx ? P.ar / P.arx : 1, bu = GM.BU[P.bua] || {}; Object.assign(P, GM.calc()); if (bu.mau) P.max = Math.round(P.max * (1 + bu.mau)); P.hp = Math.max(1, Math.round(P.max * f)); P.arx = Math.round(GM.AR[P.arm || 'thep'].v * (1 + .06 * P.st.mau)); P.ar = P.arx * q; if (G.anh?.god > 0) { P.max *= G.anh.HP; P.hp = Math.max(1, Math.round(P.max * f)); } /* giáp hoàng kim: máu gấp đôi */ /* mana: gốc 100, bùa Giọt Hồ Thiêng và lộc trong rương làm thanh dài thêm; 5 giây hồi 10% cả thanh */ if (bu.mana) P.mmax += bu.mana; if (P.mbT > 0) P.mmax += 30; P.mreg = P.mmax * .02 * (P.arm === 'phu' ? 1.5 : 1); P.mp = Math.min(P.mp ?? P.mmax, P.mmax); if (P.bua === 'mat') P.win += .06; }; GM.NE = 10; // mana cho một lần né
  GM.wear = id => { P.arm = id; P.arx = 0; GM.restat(); VM.armor?.(id); };
  GM.need = l => 55 + 30 * (l - 1);
  /* ---------- kĩ năng dùng mana ---------- */
  GM.SK = {
    song: { n: 'Kiếm khí', cd: 3, mp: 30, T: 1.02 },
    tram: { n: 'Thánh Quang Trảm', cd: 120, mp: 100, T: 1.02 }, kiem: { n: 'Vạn kiếm', cd: 50, mp: 30, het: 1, T: 1 } // dồn hết mana đang có, ít nhất 30; càng nhiều càng mạnh
  };
  /* ---------- chiêu nộ, xếp theo thứ tự nhận được: Tường thánh có sẵn, Kiếm thánh học cuối cùng. Vòng tròn chọn chiêu cũng xếp theo thứ tự này ---------- */
  GM.SP = {
    tuong: { n: 'Tường thánh', i: 'tuong', cd: 80, nu: 50, T: 1.5, an: 'tuong', d: 'Chặn 10 đòn' },
    ks: { n: 'Thánh kỵ sĩ', i: 'no', cd: 80, nu: 50, T: 2.3, an: 'goi', d: '10 kỵ sĩ, 30 giây' },
    bach: { n: 'Kỵ sĩ trắng', i: 'bach', cd: 300, nu: 100, d: 'Mọc cánh, cưỡi bạch mã 75 giây, mỗi nhát giáo phóng kiếm khí. Giữ nút chém: xuống ngựa, choáng mọi kẻ địch trong 200 m' },
    sach: { n: 'Thánh thư', i: 'sach', cd: 80, nu: 50, T: 1.8, an: 'sach', d: 'Hồi 50% máu và giáp' },
    tho: { n: 'Thổ thuật', i: 'tho', cd: 110, nu: 100, d: 'Nhấc bổng cả bầy rồi cho nổ tung, dưới 20% máu là gục' },
    asang: { n: 'Kiếm Ánh Sáng', i: 'asang', cd: 40, nu: 50, d: '8 kiếm bay quanh người, đánh xa 100 m. Chạm: phóng một thanh. Giữ: phóng hết' },
    troi: { n: 'Tai họa của Chúa trời', i: 'troi', cd: 80, nu: 100, d: 'Giáp hoàng kim 60 giây, máu gấp đôi. Mỗi nhát chém phóng kiếm khí, thêm 200 sát thương, càng chém càng nhanh tới gấp đôi' },
    thanh: { n: 'Kiếm thánh', i: 'thanh', cd: 150, nu: 100, d: 'Linh hồn nhà vua trồi lên từ hồ, vung kiếm ba nhát' },
    vuc: { n: 'Kiếm Vực', i: 'vuc', cd: 600, nu: 100, d: 'Lãnh địa 500 m, 50 giây: kẻ địch đứng im, mỗi nhát chém trúng tất cả. Giữ nút chém: năm kiếm cắm vào một điểm, kiếm cuối to gấp 5' }
  };
  /* ---------- giáp: đỡ thay 60% sát thương cho tới khi vỡ ---------- */
  GM.AR = {
    thep: { n: 'Giáp hiệp sĩ', v: 50, nt: 'Kỷ luật', d: 'đỡ hoặc né chính xác thì hồi 25% giáp' },
    grumak: { n: 'Giáp Grumak', v: 95, nt: 'Địa chấn', d: 'đòn mạnh rung đất, đỡ gần như không mất máu' },
    hac: { n: 'Giáp Hắc Kỵ', v: 110, nt: 'Bóng đêm', d: 'né xong chém mạnh gấp rưỡi, đòn chém +12%' },
    phu: { n: 'Giáp Huyết Thuật', v: 100, nt: 'Hút máu', d: 'chém trúng thì hồi máu, mana hồi nhanh gấp rưỡi' },
    da: { n: 'Giáp Người Đá', v: 130, nt: 'Thân đá', d: 'không bị đánh bật, giáp tự liền lại' },
    rong: { n: 'Giáp Vảy Rồng', v: 150, nt: 'Long hoả', d: 'đòn mạnh thiêu đốt, bớt 30% lửa và đòn đỏ' },
    bang: { n: 'Giáp Băng', v: 165, nt: 'Hàn khí', d: 'kẻ đánh ngươi hoặc trúng đòn mạnh bị chậm lại' }
  };
  /* ---------- bùa hộ mệnh: đeo một lá, treo ở chuôi kiếm và trước ngực ---------- */
  GM.BU = {
    ngua: { n: 'Ngựa gỗ của Lyn', i: 'ngua', d: 'Cứu ngươi một lần khi sắp gục', o: 'Quà của một đứa trẻ' },
    soi: { n: 'Nanh Sói', i: 'soi', d: 'Hạ một kẻ địch hồi 4% máu', ch: 1 },
    mat: { n: 'Mắt Quạ', i: 'mat', d: 'Đỡ và né chính xác dễ hơn', ch: 2 },
    huy: { n: 'Huy hiệu mờ tên', i: 'huy', d: 'Phản kích mạnh hơn 30%', o: 'Kỉ vật của một hiệp sĩ' },
    giot: { n: 'Giọt Hồ Thiêng', i: 'giot', d: 'Thêm 50 mana', mana: 50, ch: 3 },
    nhan: { n: 'Nhẫn Nàng Hồ', i: 'nhan', d: 'Nâng mana từ 100 lên 200', mana: 100, ch: 4, o: 'Quà của Nàng Hồ' },
    lua: { n: 'Than Hồng', i: 'lua', d: 'Nộ đầy nhanh hơn 30%', ch: 4 },
    /* nh: bùa chỉ rơi và chỉ có tác dụng ở mức No hope. mau: phần máu cộng thêm; mana: số mana cộng thêm */
    tim: { n: 'Tim Hồng Ngọc', i: 'btim', d: 'Thêm 25% máu', mau: .25, ch: 1, nh: 1 },
    trang: { n: 'Trăng Lam', i: 'btrang', d: 'Thêm 80 mana', mana: 80, ch: 2, nh: 1 },
    nhat: { n: 'Nhật Nguyệt', i: 'bnhat', d: 'Thêm 20% máu và 60 mana', mau: .2, mana: 60, ch: 3, nh: 1 },
    chen: { n: 'Chén Avalon', i: 'bchen', d: 'Thêm 40% máu và 100 mana', mau: .4, mana: 100, ch: 4, nh: 2 }
  };
  GM.nh = () => Math.round(G.set.muc) === 3; GM.ok = k => !GM.BU[k]?.nh || GM.nh();
  /* ---------- giáp ngựa: bạch mã mặc khi được gọi bằng chiêu Kỵ sĩ trắng. r: khuôn giáp ---------- */
  GM.GN = {
    bac: { n: 'Giáp Bạch Mã', r: 'bard', d: 'Bộ giáp đầu tiên của bạch mã' },
    sat: { n: 'Giáp Hắc Thiết', r: 'bard_sat', d: 'Trên yên bớt 40% sát thương', ch: 3 },
    hoa: { n: 'Giáp Hoàng Kim', r: 'bard_hoa', d: 'Cưỡi lâu thêm 25 giây', ch: 4 },
    vay: { n: 'Giáp Vảy Rồng', r: 'bard_vay', d: 'Kẻ bị ngựa húc bốc cháy', ch: 5 }
  };
  /* nhận món mới: ô còn trống thì đeo luôn, món chưa xem có chấm vàng trong kho đồ */
  const LOOT = [['bus', 'nhan'], ['bus', 'tim'], ['bus', 'soi'], ['bus', 'trang'], ['bus', 'mat'], ['bus', 'nhat'], ['bus', 'giot'], ['gns', 'sat'], ['bus', 'chen'], ['bus', 'lua'], ['gns', 'hoa'], ['gns', 'vay']], of = k => k === 'bus' ? GM.BU : GM.GN;
  GM.take = (id, k = 'bus') => { const q = of(k)[id]; if (!q || P[k].includes(id)) return null; P[k].push(id); P.nw.push(id); if (k === 'bus') { if (!P.bua || q.nh > 1 && GM.BU[P.bua].nh) GM.tie(id); /* Chén Avalon hơn hẳn ba lá kia nên thay luôn */ } else if (P.gn === 'bac') P.gn = id; G.kho?.dot(); return q; };
  GM.tie = id => { P.bua = id; P.bq = ''; GM.restat(); VM.bua?.(id); };
  /* đổi mức giữa chừng: rời No hope thì cất bùa riêng của nó, quay lại thì đeo như cũ */
  GM.hop = () => { const b = P.bua, q = P.bq; if (b && !GM.ok(b)) { GM.tie(P.bus.find(GM.ok) || ''); P.bq = b; } else if (q && GM.ok(q) && P.bus.includes(q)) GM.tie(q); G.kho?.dot(); };
  /* bậc của chương: Hồ Thiêng mang số 6 trong bản lưu nhưng nằm giữa chương 3 và 4 */
  GM.bac = ch => ch === 6 ? 3.5 : ch;
  /* vào chương ở mức No hope: bùa riêng của các chương trước mà chưa có thì trao luôn */
  GM.bu = ch => { ch = GM.bac(ch); if (GM.nh()) for (const k in GM.BU) if (GM.BU[k].nh && GM.BU[k].ch < ch && GM.take(k)) P.mp = P.mmax; };
  GM.find = ch => { ch = GM.bac(ch); const q = LOOT.find(([k, i]) => of(k)[i].ch <= ch && !P[k].includes(i) && GM.ok(i)); return q ? [GM.take(q[1], q[0]), q[0]] : null; }; /* rương: món sớm nhất còn thiếu, bỏ lỡ rương này thì rương sau vẫn có */
  GM.mc = id => GM.vip ? 0 : GM.SK[id].mp;
  /* mật khẩu: mượn đủ ba chiêu tốn mana. Chiêu mượn (P.muon) không ghi vào bản lưu, tắt mật khẩu là trả lại */
  GM.chieu = () => { if (GM.vip) { for (const k in GM.SK) if (!P.slots.includes(k)) { P.slots.push(k); P.muon.push(k); } } else if (P.muon.length) { P.slots = P.slots.filter(k => !P.muon.includes(k)); P.muon = []; } };
  const rank = () => 1 + (P.st.phep >= 3) + (P.st.phep >= 6);

  GM.reset = () => {
    for (const k in P) delete P[k];
    Object.assign(P, { x: 0, z: 0, y: 0, yaw: 0, pitch: 0, r: .42, level: 1, xp: 0, pts: 0, kills: 0, st: { suc: 0, mau: 0, phep: 0, nhanh: 0 }, slots: [], muon: [], vp: 0, bus: [], bua: '', bq: '', gns: ['bac'], gn: 'bac', nw: [], het: 0, arm: 'thep', arms: ['thep'], sp: 'tuong', sps: ['tuong'], rcd: {}, rage: 100 });
    P.hp = P.max = 1; GM.restat(); GM.fresh(); GM.tips = {}; VM.glow = 0; VM.fire = P.fire = false; VM.armor?.('thep'); VM.bua?.('');
  };
  // dọn sân: mỗi khi vào chương mới hoặc chơi lại từ mốc
  GM.fresh = () => {
    G.anh.clear(); G.vuc.clear();
    Object.assign(P, { cho: [], bw: 1, hp: P.max, mp: P.mmax, ar: P.arx, rage: P.rage || 0, rcd: P.rcd || {}, haste: 0, cd: {}, vx: 0, vz: 0, lx: 0, lz: 0, lt: 0, sw: null, hold: 0, charge: 0, hc: 0, mount: 0, ride: 0, combo: 0, comboT: 0, block: false, blockT: 9, dodge: 0, dodgeT: 9, dodgeCd: 0, inv: 0, counter: 0, ck: 'p', ct: null, lw: 0, bP: -9, holy: 0, bob: 0, sprint: 0, speed: 0, hurtT: 9, dead: 0, aimT: null, tl: null, sq: 0, safe: 0, chill: 0, bong: 0 });
    Object.assign(GM, { D: [], K: [], N: [], orbs: [], shots: [], fires: [], jobs: [], boss: null, horse: null, use: null, slowT: 0, slowK: 1, ts: 1, shake: 0, pal: 0, wall: null, mini: null }); G.mini.clear(); G.mini.gift = null; G.kysi.clear(); VM.stop(); FX.wipe(); G.fin.clear(); G.duel.clear(); G.arts.clear(); G.tram.clear(); G.shade.clear(); G.don.clear(); G.day.clear(); G.loi.hush(); G.phys.clear(); if (P.mbT) { P.mbT = 0; GM.restat(); } G.dragon.hide(); SND.heat = 0;
  };
  GM.after = (t, f) => GM.jobs.push([GM.time + t, f]);
  GM.slow = (k, T) => { GM.slowK = k; GM.slowT = Math.max(GM.slowT, T); }; // chậm thời gian, vào ra êm
  GM.scale = raw => { if (GM.slowT > 0) GM.slowT -= raw; const t = GM.slowT > 0 ? GM.slowK : 1; GM.ts = damp(GM.ts, t, t < GM.ts ? 40 : 11, raw); return raw * GM.ts; };
  GM.punch = (p, y = 0, r = 0) => { GM.cv = GM.cv || [0, 0, 0]; GM.cv[0] += p; GM.cv[1] += y; GM.cv[2] += r; };
  GM.kickv = (a) => { GM.shake = Math.max(GM.shake, a); };
  /* đếm từng việc người chơi làm được, cho buổi tập: chém nhẹ, chém mạnh, chém vào thế đỡ, phá thế đỡ, phản kích, đỡ, trúng đòn, né chính xác */ GM.dem = { nhe: 0, nang: 0, nhg: 0, pg: 0, pk: 0, do: 0, dau: 0, nex: 0 };
  GM.tip = (k, t) => { if (GM.tips[k] || G.day.on || G.arts.on) return; GM.tips[k] = 1; G.ui.tip(t); };
  const say = (t, c = 'good') => { const [fx, fz] = fwd(); FX.num(P.x + fx * 1.8, P.y + (c === 'do' && !GM.boss && !GM.mini ? 2.2 : 1.92) + P.ride * .8, P.z + fz * 1.8, t, c); };

  /* ---------- nộ và mana ---------- */
  GM.rageAdd = v => { if (P.bua === 'lua') v *= 1.3; const a = P.rage; P.rage = Math.min(100, P.rage + v); if (a < 100 && P.rage >= 100) { S('full'); GM.tip('no', 'Nộ đã đầy: đủ cho một chiêu mạnh hoặc hai chiêu vừa'); } };
  const mana = v => { P.mp = Math.min(P.mmax, P.mp + v); };

  /* ---------- người chơi đánh trúng ---------- */
  const spark = (x, y, z, n = 10) => FX.burst(x, y, z, n, 6, [[1, .88, .55], [1, .66, .25]], { s: .045, L: .35, g: 9 });
  /* máu bắn theo đúng chiều lưỡi kiếm vừa đi qua: [sang phải, lên, ra trước] */
  const CUT = { n0: [-1, -.35, .4], n1: [1, .7, .35], n2: [-1, .15, .4], n3: [.1, .35, 1], h0: [.1, .3, .9], h1: [-1, .2, .5], h2: [0, .3, 1], rp: [-1, .4, .6], rd: [1, .4, .5] };
  const spray = (o, e) => { const c = !o.sk && P.sw && CUT[P.sw.key], [fx, fz] = fwd(); if (c) return [-fz * c[0] + fx * c[2], c[1], fx * c[0] + fz * c[2]]; const x = e.x - P.x, z = e.z - P.z, l = H(x, z) || 1; return [x / l + R(-.4, .4), R(.3, .9), z / l + R(-.4, .4)]; };
  GM.hit = (e, amt, o = {}) => {
    if (e.death || e.off || e.st === 'rise' && e.t < .3) return 0;
    const cnt = o.rp; if (!o.sk) GM.dem[cnt ? 'pk' : o.heavy ? 'nang' : 'nhe']++;
    const fin = o.heavy && !cnt && e.stun > 0 && (e.d.big || e.d.po); if (fin) { amt *= 1.75; say('Đòn kết', 'crit'); S('crit'); S('slam', 0, 0, .7); GM.slow(.16, .42); GM.shake = 1; GM.fp = 20; e.stun = Math.min(e.stun, .7); const [fx, fz] = fwd(), x = P.x + fx * 1.9, z = P.z + fz * 1.9; FX.ring(e.x, e.z, 6 + e.r, .7, 0xffd98a, 1); FX.burst(x, P.y + 1.6, z, 60, 12, [[1, .85, .45], [1, .55, .15], [1, .97, .85]], { s: .1, L: .8, g: 5 }); FX.glow(x, P.y + 1.6, z, 3.2, 1, .8, .4, .9); }
    if (G.kysi.pow()) amt *= G.kysi.x5; /* trên lưng bạch mã */ if (G.anh.god > 0 && !o.sk) amt *= G.anh.AT; if (P.fire && !o.sk) amt *= 1.15; if (!o.sk) amt *= G.giap.mul(e); if (cnt && P.bua === 'huy') amt *= 1.3; amt *= R(.92, 1.08); const fr = Math.abs(angd(e.yaw, Math.atan2(P.x - e.x, P.z - e.z))) < 1.1, h = e.d.h * .56, a = Math.atan2(P.x - e.x, P.z - e.z), q = o.at || { x: e.x + Math.sin(a) * e.r * .7, y: e.y + h, z: e.z + Math.cos(a) * e.r * .7 };
    if (e.guard > .5 && fr && !o.sk && !(e.stun > 0)) {
      if (o.heavy) { GM.foe.breakGuard(e); spark(q.x, q.y, q.z, 22); S('hithv'); amt *= .8; } else { spark(q.x, q.y, q.z, 14); S('clang'); GM.punch(.02, R(-.025, .025), .014); VM.bite(.09); amt *= .12; GM.tip('guard', 'Quỷ đang đỡ: giữ nút kiếm để chém mạnh'); GM.dem.nhe--; GM.dem.nhg++; GM.foe.guarded(e); if (G.anh.god > 0) amt += G.anh.PL; hurtFoe(e, amt, P, { kb: .6, gd: 1 }); FX.num(q.x, q.y + .7, q.z, Math.round(amt)); return amt; }
    } else { FX.blood(q.x, q.y, q.z, o.heavy ? 20 : o.quiet ? 6 : 12, o.dir || spray(o, e)); if (!o.quiet) G.mau.vet(e, q, !o.sk && P.sw && CUT[P.sw.key]); if (!o.mute) S(o.heavy ? 'hithv' : 'hit'); if (P.fire && !o.sk) FX.burst(q.x, q.y, q.z, 8, 4, [[1, .5, .1], [1, .25, .04]], { s: .1, L: .5 }); }
    if (e.stun > 0) amt *= 1.5; if (G.anh.god > 0 && !o.sk) amt += G.anh.PL; /* giáp hoàng kim: mỗi nhát chém thêm 200 */ hurtFoe(e, amt, P, o); if (!o.quiet) FX.num(q.x, (o.at ? q.y : e.y + e.d.h * .8) + .3, q.z, Math.round(amt), cnt ? 'crit' : e.stun > 0 || o.heavy ? 'big' : ''); GM.rageAdd(o.sk ? .8 : o.heavy ? 5 : 3); if (!o.sk) G.giap.hit(e, amt, q, o); return amt;
  };
  const hurtFoe = GM.hurtFoe = (e, amt, by, o = {}) => {
    if (e.death || e.off || e.du && !o.duel) return; if (e.fin) { G.fin.struck(e, by, o); return; } if (e.arm) amt *= e.arm; const hp0 = e.hp; e.hp -= amt; e.flash = 1; if (e.hp > 0 && !o.gd) G.loi.cry(e, o.heavy || o.rp || o.stag || amt > e.max * .22, by === P ? 1 : .5); const a = Math.atan2(e.x - by.x, e.z - by.z), k = (o.kb ?? 3) * (e.d.big ? .12 : 1); e.kx += Math.sin(a) * k; e.kz += Math.cos(a) * k; e.fl = Math.min(1, (e.fl || 0) + (o.heavy ? 1 : .75)); GM.foe.flinch(e, by, o, CUT); if (o.lui) GM.foe.lui(e, a, o.lui);
    if (e.k === 'dragon') G.dragon.hurt(e, amt, o); else GM.foe.reel(e, amt, by, o); if (by === P) e.aggro = 6; if (e.hp <= e.max * .05 && G.fin.down(e, by, o, hp0, amt)) return; if (e.hp <= 0) { if (e.last) { e.hp = 1; if (!e.off) { e.off = 1; e.last(e); } return; } kill(e); }
  };
  const kill = GM.kill = e => {
    e.death = .001; e.st = 'dead'; e.stun = 0; P.kills++; if (P.bua === 'soi' && P.hp > 0 && !P.dead) P.hp = Math.min(P.max, P.hp + P.max * .04); SA(e.d.ds, e, 0, e.d.big ? 80 : 30); FX.embers(e.x, e.y + .4, e.z, e.d.big ? 24 : 6, e.r); if (!e.ash) FX.stain(e.x + R(-.3, .3), e.z + R(-.3, .3), .55 + e.r * .8, .45, 22, G.mau.on() ? { gr: 3.2 } : {}); GM.rageAdd(e.d.big ? 18 : 6); const n = Math.min(14, Math.ceil(e.d.xp / 4)); for (let i = 0; i < n; i++) orb(e.x, e.y + 1, e.z, e.d.xp / n); if (e.heal || Math.random() < .12) orb(e.x, e.y + 1, e.z, 0, .16);
    if (e.mini) G.mini.dead(e);
    if (e === GM.boss) { GM.boss = null; if (!e.fin) { GM.slow(.22, 1.5); GM.shake = 1.4; } S('gate'); for (const d of GM.D) if (!d.death) { d.hp = 0; kill(d); } GM.shots = GM.shots.filter(s => s.own === 'p'); }
  };
  const orb = (x, y, z, v, heal = 0) => { if (GM.orbs.length > 90) GM.orbs.shift(); GM.orbs.push({ x, y, z, vx: R(-2.4, 2.4), vy: R(3, 5), vz: R(-2.4, 2.4), v, heal, t: 0 }); }; GM.orb = orb;

  /* ---------- người chơi bị đánh: đỡ thường mất chút máu; đỡ hoặc né đúng lúc làm quỷ choáng và mở đòn phản kích ---------- */
  GM.PW = .24; GM.DW = .27; GM.CT = 1.9; // khung thời gian đỡ chính xác, né chính xác, và khoảng được phản kích
  GM.TR = .07; const toi = s => Math.abs(angd(P.yaw + Math.PI, Math.atan2(s.x - P.x, s.z - P.z))) < 1.3, xet = ok => { const L = P.cho; P.cho = []; for (const c of L) ok(c) ? GM.hurt(c.amt, c.src, { ...c.o, tre: 1 }) : P.cho.push(c); }, tre = dt => { if (!P.cho.length) return; if (GM.state !== 'play') { P.cho.length = 0; return; } xet(c => (c.t -= dt) <= 0); };
  GM.hurt = (amt, src, o = {}) => { // trả về miss / parry / block / hit
    if (P.dead || GM.state !== 'play') return 'miss'; const [fx, fz] = fwd();
    if (P.dodge > 0 || P.inv > 0) {
      if (P.dodge > 0 && !o.dot && P.dodgeT < GM.DW + P.win && !P.pd) { P.pd = 1; perfect(src); } if (P.dodge > 0 && !o.dot) P.eva = (P.eva || 0) + 1; return 'miss';
    }
    if (o.far) return 'miss'; if (GM.wall) { if (!o.dot) wallHit(src); return 'miss'; }
    /* bấm trễ vài phần trăm giây vẫn tính: đòn tới nơi được giữ lại một chớp mắt, trong lúc đó kịp đỡ hay né thì thành đỡ chính xác, né chính xác */
    if (!o.dot && !o.tre && P.cho.length < 4 && !(P.block && !o.un && toi(src))) { P.cho.push({ amt, src, o, t: GM.TR }); return 'cho'; } if (P.arm === 'rong' && (o.un || src.k === 'dragon')) amt *= .7; if (P.mount > 0 && P.gn === 'sat') amt *= .6;
    const fr = toi(src); if (!o.dot) VM.kick = 1;
    if (P.block && fr && !o.un) {
      if (P.blockT < (GM.PW + P.win) * P.bw && !o.np) { parry(src, o); return 'parry'; }
      /* đỡ thường: thép chạm thép, người bị đẩy lùi nửa bước, chỉ mất chút máu */
      GM.dem.do++; const [x, y, z] = edge(.62); spark(x, y, z, 16); FX.flare(x, y, z, .5, .1, 0xffe2b0); S('block'); amt *= P.arm === 'grumak' ? .04 : .13; GM.shake = Math.max(GM.shake, .32); GM.punch(-.035, R(-.02, .02), R(-.04, .04)); P.vx -= fx * 3; P.vz -= fz * 3;
    } else {
      if (!o.dot) GM.dem.dau++; S('hurt'); GM.shake = Math.max(GM.shake, o.dot ? .15 : .55); if (!o.dot || P.hurtT > .8) G.ui.pain(); P.hurtT = 0;
      if (!o.dot) { const st = P.arm === 'da' ? .2 : 1, s = (Math.sign(angd(P.yaw + Math.PI, Math.atan2(src.x - P.x, src.z - P.z))) || 1) * st; GM.punch(-.05 * st, s * .05, s * .07); const d = H(P.x - src.x, P.z - src.z) || 1, k = (o.kb || 2.6) * st; P.vx += (P.x - src.x) / d * k; P.vz += (P.z - src.z) / d * k; if (P.charge && amt > P.max * .1) P.hold = P.charge = 0; G.mini.struck(src); }
    }
    if (P.sw && P.sw.sk) amt *= .7; if (P.ar > 0) { const a = Math.min(P.ar, amt * .6); P.ar -= a; amt -= a; if (P.ar < 1) { P.ar = 0; S('break', 0, 0, .7); spark(P.x + fx, P.y + 1.2, P.z + fz, 20); } } if (P.safe) amt = Math.min(amt, Math.max(0, P.hp - P.max * P.safe)); P.hp -= amt; const bl = P.block && fr && !o.un; if (P.hp <= 0) die(); else if (!bl) o.hit?.(); return bl ? 'block' : 'hit';
  };
  /* một điểm trên lưỡi kiếm đang cầm, quy ra toạ độ thế giới */
  const ev = new THREE.Vector3(), edge = GM.edge = (t, H_ = VM.h, B_ = VM.b) => { const c = GM.cam, k = Math.tan(c.fov * Math.PI / 360) / Math.tan(VM.cam.fov * Math.PI / 360); ev.copy(H_).addScaledVector(B_, t * VM.sz); ev.x *= k; ev.y *= k; ev.multiplyScalar(1.25); c.localToWorld(ev); return [ev.x, ev.y, ev.z]; };
  const open = (k, src) => { const e = src.e || src.src || src; P.ck = k; P.ct = e.d && !e.death && 'st' in e ? e : null; P.counter = P.cT = GM.CT + (k === 'd' ? .3 : 0); GM.tip('ct', 'Quỷ choáng: chém ngay để phản kích'); return P.ct; };
  const parry = (src, o) => {
    const ke = src.e || src, cp = G.don.contact(ke), [x, y, z] = cp; P.par = (P.par || 0) + 1; P.bP = -9; /* đỡ trúng thì lần bấm kế tiếp lại được đủ khung thời gian */ say('Đỡ chính xác', 'do'); S('parry'); spark(x, y, z, 8); FX.glow(x, y, z, .5, 1, .8, .42, .5); G.don.vang(ke, cp); G.ui.flash('do'); GM.slow(.12, .16); GM.shake = Math.max(GM.shake, .4); GM.punch(.035, 0, .03); { const an = (src.e || src).an; VM.play(an === 2 || an !== 1 && P.par % 2 ? 'par2' : 'par', .46); } P.inv = .45; P.hold = P.charge = 0; P.block = false; P.blockT = 9; G.giap.ok(); GM.rageAdd(9); GM.fp = -12;
    const e = open('p', src); if (e) GM.foe.parried(e, o);
  };
  const perfect = src => { GM.dem.nex++; say('Né chính xác'); P.inv = .6; G.giap.ok(); GM.rageAdd(8); GM.fp = 13; P.bP = -9; G.ui.flash('time'); const e = open('d', src); if (e && H(e.x - P.x, e.z - P.z) < 7 + e.r) GM.foe.dodged(e); G.shade.go(e); G.don.xanh(e && H(e.x - P.x, e.z - P.z) < 9 + e.r ? e : null); /* hoạt ảnh lướt bóng */ };
  const die = () => {
    if (P.bua === 'ngua') { /* ngựa gỗ vỡ thay cho chủ */ P.bus = P.bus.filter(i => i !== 'ngua'); P.het = 1; GM.tie(''); P.hp = P.max * .6; P.inv = 2; S('holy'); G.ui.flash('gold'); FX.ring(P.x, P.z, 9, 1, 0xffd98a, 1); GM.D.forEach(e => { if (!e.death && H(e.x - P.x, e.z - P.z) < 8 && !e.d.big) { e.stun = 1.6; e.kx += (e.x - P.x) * 2; e.kz += (e.z - P.z) * 2; } }); G.ui.toast('Ngựa gỗ của Lyn'); return; }
    P.hp = 0; P.dead = .001; GM.state = 'dead'; GM.slow(.3, 1.4); SND.once('lose'); G.ui.show('hud', false); SND.heat = 0; P.hold = P.charge = 0; endRide(1); GM.best(); G.camp.fall(); setTimeout(() => G.ui.dead(), 2900);
  };

  /* ---------- kinh nghiệm: lên cấp được điểm, tiêu ở trại ---------- */
  const gain = v => { P.xp += v; while (P.xp >= GM.need(P.level)) { P.xp -= GM.need(P.level); P.level++; P.pts++; P.hp = Math.min(P.max, P.hp + P.max * .25); G.fin.after(() => { S('level'); FX.ring(P.x, P.z, 5, .8, 0xffc65a, 1); G.ui.lvup(); }); } };

  /* ---------- đòn đánh ---------- */
  const inC = (x, z, r, rg, arc) => { const dx = x - P.x, dz = z - P.z, d = H(dx, dz); return d < rg + r && (d < r + .5 || Math.abs(angd(P.yaw + Math.PI, Math.atan2(dx, dz))) < arc); };
  const inArc = (e, rg, arc) => { if (!e.hc) return !e.air && inC(e.x, e.z, e.r, rg, arc) ? e : null; for (const c of e.hc) if (c.y < P.y + 3.4 && inC(c.x, c.z, c.r, rg, arc)) return { x: lerp(c.x, P.x, .3), y: Math.min(c.y, P.y + 1.8), z: lerp(c.z, P.z, .3) }; return null; };
  const aim = (rg = 4.4) => { { const e = P.tl; if (e && !e.death && !e.air && !e.off && H(e.x - P.x, e.z - P.z) - e.r < rg && Math.abs(angd(P.yaw + Math.PI, Math.atan2(e.x - P.x, e.z - P.z))) < 1.2) return e; } let b = null, s = 1e9; for (const e of GM.D) { if (e.death || e.air || e.off) continue; const dx = e.x - P.x, dz = e.z - P.z, d = H(dx, dz) - e.r, a = Math.abs(angd(P.yaw + Math.PI, Math.atan2(dx, dz))); if (d < rg && a < 1) { const q = d + a * 2.6 + (e.fin ? 2 : 0); if (q < s) { s = q; b = e; } } } return b; };
  const act = (key, T, fn, o = {}) => { const A = VM.play(key, T); P.sw = { key, T, t: 0, hits: o.hits || [A.hit], i: 0, fn, sk: o.sk, hv: o.hv, out: A.out ?? .7 }; P.hold = P.charge = 0; return P.sw; };
  /* khoá mục tiêu: bật nút thì mắt bám theo một kẻ địch, vuốt mạnh sang bên để đổi mục tiêu. Tắt nút thì máy quay hoàn toàn theo tay người chơi */
  const reachL = e => e.k === 'dragon' ? 80 : e === GM.boss ? 44 : 30, okL = (e, k = 1) => !!e && !e.death && !e.off && !e.calm && GM.D.includes(e) && H(e.x - P.x, e.z - P.z) < reachL(e) * k, angE = e => Math.atan2(e.x - P.x, e.z - P.z);
  const seek = (sg = 0, from = null, rg = 99) => { let b = null, s = 1e9; const a0 = from ? angE(from) : P.yaw + Math.PI; for (const e of GM.D) { if (e === from || !okL(e) || H(e.x - P.x, e.z - P.z) > rg && e !== GM.boss) continue; const a = angd(a0, angE(e)), d = H(e.x - P.x, e.z - P.z); if (sg && a * sg < .03) continue; const q = d * (sg ? .12 : .35) + Math.abs(a) * 7 + (e.fin ? 5 : 0) - (e === GM.boss && !sg ? 2 : 0); if (q < s) { s = q; b = e; } } return b; };
  const setL = t => { P.tl = t; P.sq = 0; P.lookT = 9; if (t) S('choose', 0, 0, .5); };
  GM.lock = () => { if (P.lockOn) { P.lockOn = 0; P.tl = null; S('click'); return; } const t = seek(); if (!t) return; P.lockOn = 1; setL(t); GM.tip('khoa2', 'Vuốt mạnh sang bên để đổi mục tiêu'); };
  GM.sweep = (v, dt) => { if (!P.tl) return; P.sq = (P.sq || 0) * Math.exp(-dt * 6) + v; if (Math.abs(P.sq) < .42) return; const t = seek(Math.sign(P.sq), P.tl); P.sq = 0; if (t) setL(t); };
  const follow = dt => {
    P.lookT = (P.lookT ?? 9) + dt; if (!P.lockOn) { P.tl = null; return; }
    if (!okL(P.tl, 1.25) || P.tl.fin && P.tl !== GM.boss) { const n = seek(0, null, 18); if (n && !(P.tl && P.tl.fin && n.fin)) setL(n); else if (!okL(P.tl, 1.25)) P.tl = null; }
    const t = P.tl, C = t && P.counter > 0 && P.ct === t; if (!t || P.sw && P.sw.tg || P.lookT < .4 && !C || P.dodge > .22) return;
    const air = t.k === 'dragon', gd = air && !t.air, hd = t.hc && t.hc[1], tx = gd ? lerp(t.x, hd.x, .72) : t.x, tz = gd ? lerp(t.z, hd.z, .72) : t.z, d = Math.max(1.6, H(tx - P.x, tz - P.z)), a = angd(P.yaw + Math.PI, Math.atan2(tx - P.x, tz - P.z)), dead = .05, m = Math.abs(a) - dead, w = C ? 1 : Math.min(1, (P.lookT - .4) * 2.5); if (m > 0) P.yaw += Math.sign(a) * m * (1 - Math.exp(-(C ? 7.5 / Math.max(.25, GM.ts) : 4.5) * w * dt));
    const y = gd ? lerp(t.y + 1.5, hd.y + .5, .78) : t.y + (air ? 0 : t.d.h * (t.d.h > 2.8 ? .74 : .6)), p = clamp(Math.atan2(y - P.y - 1.68 - P.ride * .8, d), -.3, air ? t.air ? .62 : .5 : .6); P.pitch += (p - P.pitch) * (1 - Math.exp(-(t.d.h > 2.8 && p > P.pitch ? 4 : 2.4) * w * dt)); /* trùm cao: ngước đủ để luôn thấy trọn đầu */
  };
  /* bước chân theo đòn: dồn trọng tâm trong lúc lấy đà, bàn chân đặt xuống đúng lúc lưỡi kiếm tới */
  const lunge = (t, w, far = 1.5) => {
    if (t && t.hc) { const c = t.hc[1]; t = { x: c.x, z: c.z, r: c.r }; } P.aimT = t; const [fx, fz] = fwd(), hit = w.hits[0] * w.T * (1 - w.t / w.hits[0]); let v = .4, dx = fx, dz = fz; if (t) { const l = H(t.x - P.x, t.z - P.z) || 1, d = l - t.r; dx = (t.x - P.x) / l; dz = (t.z - P.z) / l; v = clamp(d - 1.4, 0, far); }
    P.lw = hit * .28; P.lT = P.lt = Math.max(.2, hit * .78); const a = v * 2 / P.lT; P.lx = dx * a; P.lz = dz * a; if (v > .5) after(w, hit * .98, () => S('stomp', 0, .05, .5 + v * .25)); };
  /* làm một việc giữa chừng đòn đánh, bỏ qua nếu đòn đã bị ngắt */
  const after = (w, t, f) => GM.after(Math.max(0, t), () => { if (P.sw === w) f(); });
  const LT = [['n0', 1.05, 1.75, 3, 1.15, .9], ['n1', 1.02, 1.75, 3, 1.15, -.9], ['n2', 1.08, 2, 3.1, 1.3, .9], ['n3', 1.2, 3, 3.9, .55, 0]];
  /* nhịp đánh nhanh thêm của giáp hoàng kim */ const nhanh = () => Math.min(3, (G.anh.god > 0 ? G.anh.tk : 1) * G.vuc.nh); /* trong lãnh địa cũng càng chém càng nhanh */
  const light = c0 => { if (G.kysi.pow()) { G.anh.swing(G.kysi.light(act, strike, after, 0), 2, 0, after); return; } const c = P.comboT > 0 ? P.combo : 0; if (G.vuc.on) { /* trong lãnh địa có bộ nhát chém riêng */ const [k, T, m, d] = G.vuc.LV[c]; P.combo = (c + 1) % 4; const w = act(k, T / (P.qk * nhanh()), () => { GM.punch(c === 3 ? -.07 : -.022, d * .034, d * -.03); strike(m, 9, 3, {}); }); w.pn = P.prs === 1 ? P.pn : -1; S('armor', 0, 0, .8); S('charge', 0, .1, .22); after(w, w.hits[0] * w.T - .2, () => S('heavy', c % 3)); G.anh.swing(w, m, 0, after, c); lunge(aim(), w); return; } const [k, T, m, rg, arc, d] = LT[c]; P.combo = (c + 1) % 4; const w = act(k, T / (P.qk * nhanh()), () => { GM.punch(c === 3 ? .02 : -.006, d * .012, d * -.01); strike(m, rg, arc, { kb: c === 3 ? 6 : 3.4 }); }); w.pn = P.prs === 1 ? P.pn : -1; S('armor', 0, 0, .55); after(w, w.hits[0] * w.T - .17, () => S('light', c)); G.anh.swing(w, m, 0, after, c); lunge(aim(), w); };
  const heavy = c => {
    const k = P.hc; P.hc = (k + 1) % 3; P.combo = 0; const w = act('h' + k, [1.36, 1.32, 1.28][k] / (Math.sqrt(P.qk) * nhanh()), () => {
      const m = 3 + 2.3 * c; GM.punch(k === 0 ? -.05 : -.01, k === 1 ? .04 : 0, k === 1 ? -.04 : .02); strike(m, [3.4, 3.6, 5][k], [.8, 1.7, .4][k], { heavy: 1, kb: 8 + 4 * c, stag: .8 + c * .8 });
      if (k === 0) { const [fx, fz] = fwd(), x = P.x + fx * 2.2, z = P.z + fz * 2.2; FX.burst(x, W.ground(x, z) + .2, z, 18, 6, [[.4, .33, .25], [.55, .45, .35]], { add: 0, s: .18, up: 1.8 }); FX.ring(x, z, 2.6 + c, .35, 0xffd9a0, 1); GM.shake = Math.max(GM.shake, .45); S('slam', 0, 0, .45); }
    }, { hv: 1 }); /* giữ nút đã gồng sẵn rồi: thả tay là dồn vai rồi bổ xuống */ w.t = VM.t = [.2, .2, .14][k]; const T = (w.hits[0] - w.t) * w.T; after(w, T - [.21, .15, .25][k], () => S('heavy', k)); G.anh.swing(w, 1.75, 1, after, k); lunge(aim(5.6), w, k === 2 ? 2.6 : 1.9);
  };
  /* phản kích: chỉ có sau khi đỡ hoặc né chính xác. Đỡ: đâm lút lưỡi rồi xé ngang. Né: hất ngược từ dưới lên rồi bổ đôi */
  const RP = { p: ['rp', 1.46, 4.2, 7], d: ['rd', 1.72, 2.4, 6.2] };
  /* phản kích sau khi né: mỗi nhát có bóng lao qua chém cùng, nhát cuối hai bóng ập vào một lúc */
  /* nhát phản kích: chỉ tính khi lưỡi kiếm thật sự chạm thân. Trả về chỗ chạm, hoặc null nếu hụt */
  const nhat = (w, t, m, kb, stag, col, rg, arc, lui) => { const c = t && !t.death ? G.don.bl(w, t) : null, S_ = new Set(); strike(m, rg, arc, { heavy: 1, kb, stag, rp: 1, lui, bl: e => G.don.bl(w, e), S: S_ }); w.q = { S: S_, m, T: .17, c: col, lui }; return c; }, VC = [[1, .95, .78], [1, .78, .34], [1, .5, .14]], XC = [[.9, .97, 1], [.5, .78, 1], [.3, .52, 1]];
  const shadow = (i, t, m0, m1, w) => {
    const e = t && !t.death ? t : null, c = nhat(w, t, i < 2 ? m0 : m1, i < 2 ? .4 : 1.5, i < 2 ? 2 : 1.6, XC, 5, 1.3, i < 2 ? 0 : 1), [x, y, z] = c ? [c.x, c.y, c.z] : edge(.9); if (c) G.don.trang(c, i, e); if (i < 2) { if (e) { if (e.stun !== undefined && e.k !== 'dragon') e.stun = Math.max(e.stun, 1); } S('swhit', 0, 0, .8); GM.shake = Math.max(GM.shake, .45); return; }
    say('Liên hoàn ảnh', 'crit'); S('crit'); S('thunder', 0, 0, .45); S('slam', 0, 0, .8); GM.slow(.12, .42); GM.shake = 1.15; GM.fp = 20; GM.punch(-.05, 0, 0); FX.ring(x, z, 5.5, .6, 0x8fc4ff, 1); FX.burst(x, y, z, 14, 8, XC, { s: .07, L: .6, g: 4 }); FX.glow(x, y, z, 1.7, .4, .68, 1, .6);
  };
  const riposte = () => {
    if (G.kysi.pow()) { P.counter = 0; P.block = false; P.rel = 0; G.kysi.light(act, strike, after, 1); say('Phản kích', 'crit'); return; }
    const [an, T, m0, m1] = RP[P.ck] || RP.p, c = P.ct, t = c && !c.death && !c.off && H(c.x - P.x, c.z - P.z) < 8 + c.r ? c : aim(7); P.counter = 0; P.block = false; P.combo = 0; P.rel = 0;
    const w = act(an, T, i => {
      if (an === 'rd') { shadow(i, t, m0, m1, w); return; } const c = nhat(w, t, i ? m1 : m0, i ? 1.5 : .5, i ? 1.6 : 2, VC, 4.7, i ? 1.7 : .6, i ? 1 : 0), [x, y, z] = c ? [c.x, c.y, c.z] : edge(.9); if (c) G.don.xuyen(c, i);
      if (!i) { if (t && !t.death && t.stun !== undefined && t.k !== 'dragon') t.stun = Math.max(t.stun, .9); GM.punch(-.035, 0, 0); VM.bite(.15); GM.slow(.18, .13); GM.fp = 11; S('hithv'); S('slam', 0, 0, .4); GM.shake = Math.max(GM.shake, .75); return; }
      say('Phản kích', 'crit'); S('crit'); S('slam', 0, 0, .95); S('boom', 0, 0, .55); GM.slow(.12, .42); GM.shake = 1.25; GM.fp = 22; GM.punch(0, .065, .03); FX.ring(x, z, 5.5, .6, 0xffd98a, 1); FX.burst(x, y, z, 14, 8, VC, { s: .07, L: .6, g: 5 }); FX.glow(x, y, z, 1.7, 1, .72, .3, .6);
    }, { hv: 1, hits: VM.AN[an].hits }); w.rp = 1; w.tg = t; P.inv = Math.max(P.inv, w.T * .92); S('armor', 0, 0, .8); S('charge', 0, 0, .5); w.hits.forEach((h, i) => after(w, h * w.T - .2, () => S('heavy', i ? 1 : 2))); if (an === 'rd') w.hits.forEach((h, i) => after(w, h * w.T - .17, () => { if (i < 2) G.shade.cut(t, i ? -1 : 1, i ? 2 : 1); else { G.shade.cut(t, 1, 3); G.shade.cut(t, -1, 3); } })); lunge(t, w, 4); if (t) { P.lw = P.lt = 0; after(w, w.hits[0] * w.T * .95, () => S('stomp', 0, .05, .8)); } };
  const strike = (m, rg, arc, o) => { if (G.vuc.on) { G.vuc.chem(m, o); return; } if (G.kysi.pow()) rg *= G.kysi.x5; else if (G.anh.god > 0) rg *= 1.5; let n = 0; const gs = G.anh.god > 0 && !G.kysi.pow() ? new Set() : null; for (const e of GM.D) if (!e.death) { const q = o.bl ? o.bl(e) : inArc(e, rg, arc); if (q && o.S) o.S.add(e); if (q && gs) gs.add(e); if (q && GM.hit(e, P.atk * m, { ...o, at: o.bl || e.hc ? q : G.don.at(e) })) { n++; /* khựng một nhịp: cả lưỡi kiếm lẫn kẻ trúng đòn đứng sững rồi mới văng */ if (e.k !== 'dragon') e.khg = (o.heavy ? .13 : .075) * (e.d.po || e.d.big ? .5 : 1); } } if (gs) G.anh.khi(m, o, gs); if (G.phys.swing(Math.min(rg, 6), arc, o, n, m) && !n) { VM.bite(o.heavy ? .1 : .13); GM.shake = Math.max(GM.shake, o.heavy ? .35 : .16); } if (n) { VM.bite(o.heavy ? .12 : .075); if (o.heavy) GM.slow(.3, .09); GM.shake = Math.max(GM.shake, o.heavy ? .55 : .22); GM.fp = Math.max(GM.fp || 0, o.heavy ? 9 : 3); } };
  const near = GM.nearD = (q, air) => GM.D.filter(e => !e.death && !e.off && (air || !e.air) && H(e.x - P.x, e.z - P.z) < q + e.r);

  /* ---------- kĩ năng ---------- */
  const CAST = {
    /* chạm: một đường kiếm khí dài. n > 0: đòn thứ n trong chuỗi ba đòn khi giữ nút, kẻ trúng chảy máu, đòn cuối hất tung */
    song: (r, A, n = 0) => { const [fx, fz] = fwd(), last = n === 3, k = (last ? 2.7 : n ? 2.1 : 1.9) * (1 + .12 * (r - 1)), tl = n === 1 ? .5 : n === 2 ? -.5 : last ? 1.35 : -.1; S('wave'); if (last) { S('slam', 0, 0, .6); S('thunder', 0, 0, .3); } GM.shake = last ? .8 : .4; GM.fp = Math.max(GM.fp || 0, last ? 12 : 4); GM.punch(last ? -.04 : .01, n === 1 ? .03 : n === 2 ? -.03 : .02, 0); const y = P.y + 1.1, w = FX.wave(P.x + fx, y, P.z + fz, P.yaw, last ? 0xffe2a0 : 0xffc65a, k, tl); GM.shots.push({ w, x: P.x + fx, y, z: P.z + fz, vx: fx * 24, vz: fz * 24, vy: 0, own: 'p', t: last ? 1.3 : 1.05, dmg: A * (last ? 3.2 : 2.2) * (1 + .22 * (r - 1)), rd: .8 * k, ex: n, set: new Set() }); FX.burst(P.x + fx * 1.4, y, P.z + fz * 1.4, 16, 7, [[1, .85, .45], [1, .6, .2]], { s: .07, L: .45, g: 3 }); },
  };
  /* hiệu ứng kéo dài trên kẻ địch: chảy máu, điện giật */
  const marks = dt => { for (const e of GM.D) { if (e.death || e.off || e.fin) continue; const h = e.d.h; if (e.bleed > 0) { e.bleed -= dt; if ((e.blT = (e.blT || 0) - dt) <= 0) { e.blT = .5; FX.blood(e.x, e.y + h * .55, e.z, 5, [R(-1, 1), -.3, R(-1, 1)]); FX.stain(e.x + R(-.4, .4), e.z + R(-.4, .4), R(.12, .22), .2); hurtFoe(e, e.blD || 4, P, { sk: 1, kb: 0 }); if (e.death) continue; } } if (e.zap > 0) { e.zap -= dt; FX.glow(e.x, e.y + h * .55, e.z, h * .8, .45, .62, 1, .16 + .2 * Math.random()); if (Math.random() < dt * 26) { const a = R(6.283), b = a + R(1, 3), u = e.r * 1.1 + .15; FX.streak([e.x + Math.cos(a) * u, e.y + R(.2, 1) * h, e.z + Math.sin(a) * u], [e.x + Math.cos(b) * u, e.y + R(.1, .95) * h, e.z + Math.sin(b) * u], .02, .16, 0xbfd4ff); } } } };

  /* ---------- giữ nút kĩ năng: tay trái niệm phép, càng giữ càng mạnh ---------- */
  const CG = GM.CG = { song: { T: 2, an: 'tuSong', c: [1, .76, .36], tip: 'Giữ 2 giây: ba đường kiếm khí' }, /* giữ càng lâu kiếm càng sáng, càng to; tối đa 3 giây */ tram: { T: 3, an: 'tuTram', c: [1, .86, .5], min: .35 } };
  GM.press = i => { const id = P.slots[i]; if (!CG[id]) { GM.cast(i); return; } if (P.cd[id] > 0 || P.cg || GM.state !== 'play' || G.arts.on || P.sw && P.sw.sk) return; if (P.mp < GM.mc(id)) { G.ui.nomana(); return; } if (id === 'tram' && G.kysi.pow()) { S('clang', 0, 0, .25); return; } P.cg = { i, id, t: 0, n: 0 }; P.block = false; P.hold = P.charge = 0; };
  GM.release = i => { const c = P.cg; if (!c || c.i !== i) return; P.cg = null; VM.hk = 0; c.s?.stop?.(.06); if (CG[c.id].min) { phat(c); return; } if (c.t < .3) { GM.cast(i); return; } const s = GM.SK[c.id], full = c.t >= CG[c.id].T, r = rank(), A = P.atk * P.pow; if (P.mp < GM.mc(c.id)) { VM.stop(); return; } P.mp -= GM.mc(c.id); P.cd[c.id] = full ? s.cd * 1.6 : s.cd; P.aimT = null; S('sharp', 0, 0, .6);
    const n = full ? 3 : c.t > 1.5 ? 2 : 1; if (n === 1) { act('song', .95, () => CAST.song(r, A * 1.15), { sk: 1 }); return; } const w = act('song3', 1.9, k => { if (k < n) CAST.song(r, A, full ? k + 1 : k + 1); if (n === 2 && k === 1) after(w, .3, () => { VM.stop(); P.sw = null; }); }, { sk: 1, hits: VM.AN.song3.hits }); w.hits.slice(0, n).forEach((h, k) => after(w, h * w.T - .18, () => S('heavy', k))); };
  /* Thánh Quang Trảm: chạm lướt qua thì không mất mana, chỉ nhắc cách dùng. Sát thương luôn bằng 4 lần nhát chém thường (trung bình 2,125 sức đánh) */
  const phat = c => { const q = CG.tram; if (c.t < q.min || P.mp < GM.mc('tram')) { VM.stop(); GM.som = (GM.som || 0) + 1; if (!G.day.on) G.ui.tip('Giữ nút để tụ lực, thả ra để chém'); return; } const k = clamp((c.t - q.min) / (q.T - q.min)), full = k > .99; P.mp -= GM.mc('tram'); P.cd.tram = GM.SK.tram.cd; P.aimT = null; P.block = false; S('sharp', 0, 0, .6);
    const w = act('tram', GM.SK.tram.T, () => { S('tram', 0, 0, .75 + .25 * k); S('nutdat', 0, 0, .7 + .3 * k); S('slam', 0, 0, .6); GM.punch(-.075, 0, 0); GM.shake = Math.max(GM.shake, .7 + .5 * k); GM.fp = 12 + 9 * k; if (full) { VM.bite(.06); G.ui.flash('gold'); } G.tram.go(k, P.atk * P.pow * GM.TQ); }, { sk: 1, hv: 1 }); w.k = k; after(w, w.hits[0] * w.T - .2, () => S('heavy', 0)); lunge(null, w); }; GM.TQ = 4 * 2.125;
  const quit = GM.unchant = () => { if (!P.cg) return; P.cg.s?.stop?.(.1); P.cg = null; VM.hk = 0; if (VM.an && VM.an.ch) VM.stop(); };
  const chant = dt => { const c = P.cg, q = CG[c.id], k = clamp(c.t / q.T); c.t += dt; VM.hk = k; if (c.t > .22 && !c.on) { c.on = 1; if (P.sw) P.sw = null; VM.play(q.an, .8); if (c.id === 'tram') { c.s = S('tuAnh'); S('armor', 0, 0, .7); if (!c.s) S('charge'); } else { S('charge'); GM.tip('niem' + c.id, q.tip); } } if (!c.on) return; const s = Math.floor(c.t / q.T * 3); if (s > c.n && c.t < q.T + .1) { c.n = s; S('full', 0, 0, .5 + .2 * s); GM.fp = 3 + 2 * s; const [fx, fz] = fwd(); }
    if (c.id === 'tram') { /* hạt sáng tứ phía hút vào lưỡi kiếm, đốm lửa vàng bốc dọc sống kiếm */ if (Math.random() < dt * (24 + 60 * k)) { const [tx, ty, tz] = edge(R(.25, 1.1 + .45 * k)), a = R(6.283), d = R(.8, 2.2), e = R(-.7, 1), x = tx + Math.cos(a) * d, y = ty + e, z = tz + Math.sin(a) * d; FX.p(x, y, z, (tx - x) * 2.1, (ty - y) * 2.1, (tz - z) * 2.1, .46, R(.025, .06), q.c, 1, 1); } if (Math.random() < dt * 40 * k) { const [x, y, z] = edge(R(.2, 1.5)); FX.p(x, y, z, R(-.25, .25), R(.6, 1.6), R(-.25, .25), R(.3, .6), R(.02, .045), [1, .94, .72], 1, 1, -.4); } if (Math.random() < dt * 14 * k) { const a = R(6.283), r = R(.7, 1.9); FX.p(P.x + Math.cos(a) * r, P.y + .08, P.z + Math.sin(a) * r, 0, R(.8, 2), 0, R(.4, .8), R(.03, .06), q.c, 1, 1, -.3); } }
    else if (Math.random() < dt * (18 + 50 * k)) { const a = R(6.283), d = R(1, 2.4), [fx, fz] = fwd(), tx = P.x + fx * .9 + fz * .2, tz = P.z + fz * .9 - fx * .2, x = tx + Math.cos(a) * d, z = tz + Math.sin(a) * d, y = P.y + R(.3, 2.6); FX.p(x, y, z, (tx - x) * 1.9, (P.y + 1.35 - y) * 1.9, (tz - z) * 1.9, .5, R(.03, .07), q.c, 1, 1); }
    GM.shake = Math.max(GM.shake, .12 * k); if (c.t >= q.T) GM.release(c.i); };
  const endRide = GM.endRide = quiet => { if (!GM.horse) return; const h = GM.horse; GM.horse = null; P.mount = 0; if (!quiet) for (let i = 0; i < 40; i++) FX.p(h.x + R(-.6, .6), h.y + R(.3, 1.8), h.z + R(-.6, .6), 0, R(.5, 2), 0, R(.5, 1.1), .13, [1, .8, .4], 1, 1, -.5); };
  GM.cast = i => {
    const id = P.slots[i]; if (!id || P.cd[id] > 0 || GM.state !== 'play' || P.sw && P.sw.sk) return; const s = GM.SK[id]; if (P.mp < GM.mc(id)) { G.ui.nomana(); return; } const m = s.het ? P.mp : GM.mc(id); if (!GM.vip) P.mp -= m; P.cd[id] = s.cd; if (id === 'kiem') { P.aimT = null; G.arts.van(rank(), P.atk * P.pow * (.35 + .65 * m / 100)); return; }
    act(id, s.T, () => CAST[id](rank(), P.atk * P.pow), { sk: 1 }); P.aimT = null; P.block = false;
  };
  GM.dodge = () => {
    if (P.dodgeCd > 0 || GM.state !== 'play' || P.sw && (P.sw.sk || P.sw.rp)) return; if (P.mp < GM.NE) { G.ui.nomana(); return; } P.mp -= GM.NE; const m = G.input.move, l = H(m.x, m.y), a = l > .15 ? Math.atan2(m.x, -m.y) : Math.PI, s = Math.sin(a), c = Math.cos(a), f = fwd(); P.dx = f[0] * c - f[1] * s; P.dz = f[1] * c + f[0] * s; P.dT = P.dodge = P.mount > 0 ? .5 : .44; P.dodgeT = 0; P.pd = 0; P.dox = P.x; P.doz = P.z; { let b = null, q = 7; for (const e of GM.D) { if (e.death || e.off || e.calm || e.k === 'dragon') continue; const n = H(e.x - P.x, e.z - P.z) - e.r + Math.abs(angd(P.yaw + Math.PI, Math.atan2(e.x - P.x, e.z - P.z))) * 1.4; if (n < q) { q = n; b = e; } } P.lk2 = b; P.lkT = b ? 1.15 : 0; } quit(); P.dodgeCd = .8; P.hold = P.charge = 0; P.block = false; P.lt = P.lw = 0; if (P.sw) { P.sw = null; VM.stop(1); } S('dash'); if (P.arm === 'hac') P.bong = 2.4; S('armor', 0, 0, .6); GM.punch(-.02, 0, -s * .06); if (P.cho.length) xet(() => 1);
  };

  /* ---------- nộ: kết ấn rồi thi triển ---------- */
  GM.RT = 30; GM.pal = 0; GM.rcd = () => P.rcd[P.sp] || 0; GM.cost = (id = P.sp) => GM.vip ? 0 : GM.SP[id].nu; /* chiêu mạnh tốn cả thanh nộ, chiêu vừa tốn một nửa */ GM.own = () => GM.vip ? Object.keys(GM.SP) : P.sps; // vip: đã mở bằng mật khẩu ở trang đầu
  GM.rage = () => { const q = GM.SP[P.sp], id = P.sp; if (P.rage < GM.cost() || GM.rcd() > 0 || GM.state !== 'play' || G.arts.on || P.sw && P.sw.sk || GM.pal > 0 && id === 'ks' || G.anh.god > 0 && id === 'troi' || G.vuc.on && id === 'vuc' || GM.vip && id === 'bach' && G.kysi.busy()) return; if (!GM.vip) { P.rage = Math.max(0, P.rage - q.nu); P.rcd[id] = q.cd; } S(id === 'ks' ? 'horn' : 'charge'); P.aimT = null; if (G.arts.R[id]) { G.arts.R[id](); if (id !== 'vuc') G.ui.toast(q.n, '', 1.5); return; } G.camp.seal(id, () => { FX.glow(P.x, P.y + 1, P.z, 2, 1, .85, .5, .6); SPF[id](); }); G.ui.toast(q.n, '', 1.5); };
  const SPF = {
    ks: () => call(),
    tuong: () => { S('gate', 0, 0, .8); S('holy', 0, 0, .7); GM.shake = .6; FX.ring(P.x, P.z, 4, .8, 0xffe2a0, 1); GM.wall = { hp: 10, t: 0, x: P.x, z: P.z, a: P.yaw, br: [] }; },
    sach: () => { S('holy'); S('heal'); G.ui.flash('gold'); FX.ring(P.x, P.z, 5, 1, 0xffe2a0, 1); for (let i = 0; i < 40; i++) { const a = R(6.283), d = R(.4, 1.6); FX.p(P.x + Math.cos(a) * d, P.y + R(.1, .8), P.z + Math.sin(a) * d, 0, R(1, 2.4), 0, R(.7, 1.4), .1, [1, .9, .55], 1, 1, -.6); } for (let i = 1; i <= 10; i++) GM.after(i * .1, () => { P.hp = Math.min(P.max, P.hp + P.max * .05); P.ar = Math.min(P.arx, P.ar + P.arx * .05); }); }
  };
  const wallHit = src => { const w = GM.wall; if (P.wi > 0) return; P.wi = .22; w.hp--; const a = Math.atan2(src.x - P.x, src.z - P.z), x = P.x + Math.sin(a) * 2.1, z = P.z + Math.cos(a) * 2.1; S('clang'); S('ring', 0, 0, .35); GM.shake = Math.max(GM.shake, .3); spark(x, P.y + 1.3, z, 26); FX.flare(x, P.y + 1.4, z, 1.6, .2, 0xffe2a0); GM.rageAdd(1); /* mảnh tường gần đòn nhất vỡ */ let b = -1, q = 9; for (let i = 0; i < 10; i++) if (!w.br[i]) { const d = Math.abs(angd(w.a + i * .6283, a)); if (d < q) { q = d; b = i; } } if (b >= 0) { w.br[b] = 1; const n = w.a + b * .6283; FX.burst(P.x + Math.sin(n) * 2.1, P.y + 1.2, P.z + Math.cos(n) * 2.1, 22, 5, [[1, .86, .5], [1, .97, .85]], { s: .1, L: .7 }); } if (w.hp <= 0) { GM.wall = null; S('break'); FX.ring(P.x, P.z, 5, .6, 0xffe2a0, 1); } };
  const special = dt => {
    if (GM.wall) { const w = GM.wall; w.t += dt; w.a += dt * .35; if (w.t > 60) GM.wall = null; } FX.shield?.(GM.wall, dt);
    if (P.haste > 0 && H(P.vx, P.vz) > 3 && Math.random() < dt * 40) { const [fx, fz] = fwd(), a = R(6.283), q = R(.9, 2); FX.p(P.x + fx * 5 - fz * Math.cos(a) * q, P.y + 1.3 + Math.sin(a) * q * .8, P.z + fz * 5 + fx * Math.cos(a) * q, -P.vx * 1.4, 0, -P.vz * 1.4, .35, .05, [.7, .9, 1], .7, 1); }
  };
  const call = () => {
    GM.pal = GM.RT; S('summon'); S('holy'); GM.shake = .9; G.ui.flash('gold'); for (const r of [6, 12]) FX.ring(P.x, P.z, r, 1, 0xffe2a0, 1); near(9).forEach(e => { if (!e.d.big) e.stun = Math.max(e.stun, 1.1); });
    for (let i = 0; i < 10; i++) { const s = i & 1 ? 1 : -1, row = i >> 1, [fx, fz] = fwd(), a = s * (1.5 + (row % 3) * 1.7), b = 3.2 - (row / 3 | 0) * 2.6 - (row % 3) * .7, p = { x: P.x, z: P.z }; for (let k = 1; k <= 6; k++) W.move(p, P.x + (fx * b - fz * a) * k / 6, P.z + (fz * b + fx * a) * k / 6, .5); GM.after(i * .07, () => { FX.pillar(p.x, W.ground(p.x, p.z), p.z, .62, 0xffdf9a, 1.5, 26, .55); ally('paladin', p.x, p.z, { life: GM.RT, seed: (i * .37) % 1, vr: 1 + i % 2, dmg: P.atk * 2.7, rg: 3.9, bs: .095, bb: .26 }); /* chém rất đau và rất rộng; với trùm thì chỉ hỗ trợ */ }); }
  };
  const ally = GM.ally = (kind, x, z, o = {}) => { const k = { kind, x, z, y: W.ground(x, z), yaw: P.yaw + Math.PI, vr: 1, seed: Math.random(), phase: R(6), mv: 0, an: 0, at: 0, aw: 0, flash: 0, death: 0, guard: 0, r: .42, cd: R(.4), stk: 0, sideT: 0, st: 'rise', t: 0, think: R(.3), max: P.max * 3, dmg: P.atk * 1.6, rg: 3, ...o }; k.hp = k.max; GM.K.push(k); return k; };
  const vanish = k => { for (let i = 0; i < 26; i++) FX.p(k.x + R(-.4, .4), k.y + R(.1, 1.9), k.z + R(-.4, .4), 0, R(.8, 3), 0, R(.5, 1.2), .12, [1, .85, .5], 1, 1, -.6); FX.pillar(k.x, k.y, k.z, .7, 0xffdf9a); };
  GM.hurtKnight = (k, a) => { if (k.death || k.st === 'rise') return; k.hp -= a; k.flash = 1; k.fl = 1; if (k.hp <= 0) k.death = .001; };
  GM.dismiss = () => { for (const k of GM.K) if (!k.death && k.id !== 'gareth') vanish(k); GM.K = GM.K.filter(k => k.id === 'gareth'); GM.pal = 0; }; // xong trận: quân cứu viện tan thành ánh sáng
  const AT = [[1, 1.35, .45], [2, 1.3, .45], [8, 1.55, .48]]; // chém ngang, chém ngược, xoay
  const allies = dt => { if (G.duel.on) { for (const k of GM.K) { k.mv = damp(k.mv || 0, 0, 6, dt); k.aw = damp(k.aw || 0, 0, 6, dt); } return; }
    P.fy = (P.fy ?? 0) + angd(P.fy ?? 0, P.yaw + Math.PI) * Math.min(1, dt * 2); let slot = 0; const [vx, vz] = fwd();
    for (let i = GM.K.length - 1; i >= 0; i--) {
      const k = GM.K[i]; k.flash = Math.max(0, k.flash - dt * 6); k.fl = Math.max(0, (k.fl || 0) - dt * 3.5); if (k.death) { k.death += dt * .6; if (k.death >= 1) GM.K.splice(i, 1); continue; } k.t += dt; k.cd -= dt; k.y = damp(k.y, W.ground(k.x, k.z), 14, dt); if (k.life) { k.life -= dt; if (k.life <= 0) { vanish(k); GM.K.splice(i, 1); continue; } }
      if (k.st === 'rise') { k.an = 13; k.at = clamp(k.t / 1.05); k.aw = 1; if (k.t > 1.05) { k.st = 'go'; k.t = 0; k.aw = 0; } continue; }
      const my = slot++, s = Math.sin(P.fy), c = Math.cos(P.fy), sd = my & 1 ? 1 : -1, rw = my >> 1, la = sd * (2.3 + (rw % 3) * 1.5), b = 1.6 - (rw / 3 | 0) * 2.6 - (rw % 3) * .9, /* hai cánh chữ V hai bên, chừa trống phía trước */ hx = P.x + s * b + c * la, hz = P.z + c * b - s * la, hd = H(k.x - hx, k.z - hz);
      if ((k.think -= dt) <= 0) { k.think = R(.2, .45); k.tg = null; let q = 1e9; for (const e of GM.D) { if (e.death || e.air || e.off || e.fin || e.st === 'rise') continue; const d = H(e.x - k.x, e.z - k.z) + (e.tk || 0) * 2.2, h = H(e.x - P.x, e.z - P.z); if (h < 24 && d < q) { q = d; k.tg = e; } } if (k.tg) k.tg.tk = Math.min(6, (k.tg.tk || 0) + .5); }
      const t = k.tg && !k.tg.death && !k.tg.off && !k.tg.fin ? k.tg : null; if (hd > 40) { const p = { x: P.x, z: P.z }; W.move(p, hx, hz, .5); k.x = p.x; k.z = p.z; }
      if (k.st === 'atk') {
        const m = AT[k.m]; k.an = m[0]; { const u = clamp(k.t / m[1]); k.at = u < m[2] ? m[2] * GM.foe.wind(u / m[2], .6) : m[2] + (1 - m[2]) * GM.foe.rest((u - m[2]) / (1 - m[2])); } k.aw = Math.min(1, k.t * 7, (m[1] - k.t) * 5 + .2); k.mv = damp(k.mv, 0, 9, dt); if (t && k.at < m[2]) { G.face(k, t, dt, 9); const q = H(t.x - k.x, t.z - k.z) - t.r; if (q > 1.4) W.move(k, k.x + Math.sin(k.yaw) * dt * 3.4, k.z + Math.cos(k.yaw) * dt * 3.4, k.r); }
        if (!k.done && k.at >= m[2]) { k.done = 1; SA('swing', k, 0, 20); if (k.kind !== 'knight') FX.slash(k.x, k.y + 1.15, k.z, k.yaw, k.rg, k.kind === 'paladin' ? 0xffd98a : 0x9cc4ff, k.m === 1 ? -1 : 1); for (const e of GM.D) if (!e.death && !e.air && !e.off) { const q = H(e.x - k.x, e.z - k.z) - e.r; if (q < k.rg && (k.m === 2 || Math.abs(angd(k.yaw, Math.atan2(e.x - k.x, e.z - k.z))) < 1.35)) { FX.blood(e.x, e.y + 1.1, e.z, 6); SND.at('hit', e.x, e.z, 0, 18); hurtFoe(e, k.dmg * R(.85, 1.15) * (e.d.po || e.k === 'dragon' ? k.bk ?? k.bs ?? .15 : e.d.big ? k.bk ?? k.bb ?? .34 : 1), k, { kb: 3.4 }); GM.rageAdd(.2); } } }
        if (k.t > m[1]) { k.st = 'go'; k.aw = 0; k.cd = R(.25, .7); } continue;
      }
      k.aw = damp(k.aw, 0, 10, dt); k.guard = damp(k.guard, t && k.cd > 0 ? .8 : 0, 8, dt);
      if (t) { /* vây hai bên và sau lưng mục tiêu, chừa đường cho hiệp sĩ */ const q = H(t.x - k.x, t.z - k.z) - t.r, an = Math.atan2(t.x - P.x, t.z - P.z) + sd * (.35 + (rw % 4) * .5), tx = t.x + Math.sin(an) * (t.r + 1.7), tz = t.z + Math.cos(an) * (t.r + 1.7), td = H(tx - k.x, tz - k.z);
        if (q < k.rg - .9 && k.cd <= 0) { k.st = 'atk'; k.t = 0; k.done = 0; k.m = Math.random() * 3 | 0; } else if (td > .7) { const near = q < k.rg + 1; G.go(k, tx, tz, near ? 3.4 : 6.4, dt, near); if (near) G.face(k, t, dt, 9); } else { k.mv = damp(k.mv, 0, 10, dt); G.face(k, t, dt); } }
      else if (hd > .8) G.go(k, hx, hz, Math.min(7.5, 1.4 + hd * 1.5), dt); else { k.mv = damp(k.mv, 0, 10, dt); k.yaw += angd(k.yaw, P.fy) * Math.min(1, dt * 4); }
      for (const q of GM.K) if (q !== k && !q.death) { const dx = k.x - q.x, dz = k.z - q.z, d = H(dx, dz); if (d < 1 && d > .01) { k.x += dx / d * (1 - d) * .3; k.z += dz / d * (1 - d) * .3; } }
      const dx = k.x - P.x, dz = k.z - P.z, d = H(dx, dz); if (d < 5.2 && d > .01) { const f = (dx * vx + dz * vz) / d; if (f > .86) { /* dạt ra khỏi tầm nhìn của hiệp sĩ */ const s = (dx * -vz + dz * vx) >= 0 ? 1 : -1, q = dt * 4.4 * (1 - d / 5.6) * Math.min(1, (f - .86) * 14) * (k.st === 'atk' ? .6 : 1); W.move(k, k.x - vz * s * q, k.z + vx * s * q, k.r); } } if (d < 1.2 && d > .01) { k.x += dx / d * (1.2 - d) * .5; k.z += dz / d * (1.2 - d) * .5; }
    }
  };

  /* ---------- đạn bay, linh hồn ---------- */
  const shots = dt => {
    const L = GM.shots; for (let i = L.length - 1; i >= 0; i--) { /* trúng đòn có thể mở phân cảnh mới và dọn sạch đạn ngay giữa vòng lặp */
      const s = L[i]; if (!s || GM.shots !== L) return; s.t -= dt; if (s.home) { const a = Math.atan2(P.x - s.x, P.z - s.z), v = H(s.vx, s.vz), c = Math.atan2(s.vx, s.vz), q = c + clamp(angd(c, a), -s.home * dt, s.home * dt); s.vx = Math.sin(q) * v; s.vz = Math.cos(q) * v; } s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; let end = s.t <= 0;
      if (s.w) { Object.assign(s.w, { x: s.x, z: s.z }); s.y = s.w.y = damp(s.w.y, W.ground(s.x, s.z) + 1, 12, dt); FX.p(s.x + R(-.8, .8), s.y, s.z + R(-.8, .8), 0, .4, 0, .3, .09, [1, .8, .4]); FX.glow(s.x, s.y, s.z, 3.4, 1, .7, .3, .5); if (s.own === 'p') { for (const e of GM.D) if (!e.death && !e.air && !s.set.has(e) && H(e.x - s.x, e.z - s.z) < (s.rd || 1.5) + e.r) { s.set.add(e); GM.hit(e, s.dmg, { sk: 1, kb: s.ex === 3 ? 2 : 5, stag: .4 }); if (s.ex && !e.death && !e.fin && !e.off) { e.bleed = 4; e.blD = s.dmg * .09; if (s.ex === 3 && !e.d.po && !e.d.big) G.arts.toss(e, 6.5, s.vx * .2, s.vz * .2); } } } else if (!s.set.size && H(P.x - s.x, P.z - s.z) < 1.3) { s.set.add(P); GM.hurt(s.dmg, { x: s.x - s.vx, z: s.z - s.vz, d: s.src?.d, k: 'w' }, { kb: 4 }); } if (s.own === 'p') G.phys.sweep(s.x, s.z, s.rd ? Math.min(2.2, s.rd) : 1.5, 9, s.set, [s.vx / 23, s.vz / 23]); if (W.probe(s.x, s.z, .2) && !W.probe(s.x, s.z, .2).t) { end = true; G.phys.blast(s.x + s.vx * .03, s.z + s.vz * .03, 1.7, 3, { y: s.y + .5, d: [s.vx / 23, s.vz / 23] }); } if (end) s.w.t = 0; }
      else if (s.rain) { const c = s.c; FX.glow(s.x, s.y, s.z, 2.6, ...(c || [1, .5, .15]), 1); FX.p(s.x, s.y, s.z, R(-.5, .5), 2, R(-.5, .5), .5, .4, c || [1, .4, .08]); if (end) { GM.slam(s.src, s.x, s.z, 2.1, .75); if (c) G.mini.land(s); } }
      else {
        const c = s.c || [1, .5, .14]; FX.glow(s.x, s.y, s.z, 1.5, ...c, 1); FX.glow(s.x, s.y, s.z, .6, 1, .9, .7, 1); if (Math.random() < dt * 60) FX.p(s.x, s.y, s.z, R(-.4, .4), R(0, .8), R(-.4, .4), .45, .3, c);
        if (s.own === 'd') { if (H(s.x - P.x, s.z - P.z) < .8 && s.y > P.y && s.y < P.y + 2.2) { const r = GM.hurt(s.dmg, s); if (r === 'parry') { const [fx, fz] = fwd(); s.own = 'p2'; s.vx = fx * 22; s.vz = fz * 22; s.vy = 0; s.home = 0; s.t = 2; s.dmg = P.atk * 2.6; continue; } if (r !== 'miss') end = true; } for (const k of GM.K) if (!k.death && H(k.x - s.x, k.z - s.z) < .6 && s.y < k.y + 2) { GM.hurtKnight(k, s.dmg * .7); end = true; break; } }
        else for (const e of GM.D) if (!e.death && H(e.x - s.x, e.z - s.z) < e.r + .6 && (!e.air || Math.abs(e.y + 1 - s.y) < 3)) { GM.hit(e, s.dmg, { sk: 1, kb: 6, stag: 1 }); end = true; break; }
        const p = { x: s.x, z: s.z }; if (s.y < W.ground(s.x, s.z) + .1 || W.collide(p, .05)) end = true; if (end) { G.phys.blast(s.x + s.vx * .02, s.z + s.vz * .02, 1.1, 1.5, { y: s.y, by: 'd' }); FX.burst(s.x, s.y, s.z, 16, 5, [c, [1, .3, .05]], { s: .14, L: .5 }); if (s.fire) { GM.slam(s.src, s.x, s.z, 2.4, .8); GM.fires.push({ x: s.x, z: s.z, r: 1.7, t: 4, dmg: s.dmg * .3 }); } else SA('boom', s, 0, 24); }
      }
      if (end) { const j = GM.shots.indexOf(s); if (j >= 0) GM.shots.splice(j, 1); }
    }
  };
  const orbs = dt => { for (let i = GM.orbs.length - 1; i >= 0; i--) { const o = GM.orbs[i]; o.t += dt; const dx = P.x - o.x, dy = P.y + .9 - o.y, dz = P.z - o.z, d = H(dx, dy, dz); if (o.t > .55 && (d < 5 || o.t > 3) || o.pull) { o.pull = (o.pull || 0) + dt; const s = 8 + o.pull * 16; o.x += dx / d * s * dt; o.y += dy / d * s * dt; o.z += dz / d * s * dt; if (d < .9 || o.pull > 4) { GM.orbs.splice(i, 1); if (o.heal) { P.hp = Math.min(P.max, P.hp + P.max * o.heal); S('heal'); } else { gain(o.v); S('xp', 0, .05); } continue; } } else { o.vy -= 14 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; const g = W.ground(o.x, o.z) + .28; if (o.y < g) { o.y = g; o.vy = Math.abs(o.vy) * .42; o.vx *= .6; o.vz *= .6; } } if (d < 60) { const y = o.y; if (o.heal) { FX.glow(o.x, y, o.z, .8, .95, .2, .25, .9); FX.glow(o.x, y, o.z, .28, 1, .8, .75, 1); } else { FX.glow(o.x, y, o.z, .6, 1, .68, .18, .7); FX.glow(o.x, y, o.z, .2, 1, .95, .7, 1); } } } };

  /* ---------- điều khiển người chơi ---------- */
  const player = GM.stepPlayer = dt => {
    if (P.dead) { P.vx = damp(P.vx, 0, 4, dt); P.vz = damp(P.vz, 0, 4, dt); W.move(P, P.x + P.vx * dt, P.z + P.vz * dt, P.r); P.y = damp(P.y, W.ground(P.x, P.z), 16, dt); return; }
    const I = G.input, m = I.move, free = GM.state === 'play' || GM.walk, l = free ? Math.min(1, H(m.x, m.y)) : 0, [fx, fz] = fwd(), rx = -fz, rz = fx, fight = GM.state === 'play';
    { const v = GM.vip && !G.day.on; for (const k in P.cd) P.cd[k] = v ? 0 : Math.max(0, P.cd[k] - dt); } for (const k in P.rcd) P.rcd[k] = GM.vip ? 0 : Math.max(0, P.rcd[k] - dt); if (GM.vip && !P.bare) { P.rage = 100; P.mp = P.mmax; if (fight) GM.tip('fan', G.touch ? 'Giữ nút nộ để đổi chiêu' : 'Phím Q: đổi chiêu nộ'); } for (const k of ['dodgeCd', 'inv', 'comboT', 'counter', 'haste', 'wi', 'lkT']) P[k] = Math.max(0, (P[k] || 0) - dt); GM.pal = Math.max(0, GM.pal - dt); P.hurtT += dt; if (P.arm === 'da' && P.hurtT > 3.5) P.ar = Math.min(P.arx, P.ar + P.arx * .05 * dt); mana(P.mreg * dt * (P.safe ? 6 : 1)); /* lúc tập thì hồi nhanh để thử né thoải mái */ if (P.mbT > 0 && (P.mbT -= dt) <= 0) { P.mbT = 0; GM.restat(); } if (P.hp < P.max * .28 && fight && (P.hb = (P.hb || 0) - dt) <= 0) { P.hb = .95; S('beat'); } if (P.hurtT > 6 && SND.heat < .2) P.hp = Math.min(P.max, P.hp + P.max * .03 * dt);
    if (P.ev && G.shade.step(dt)) return;
    if (P.cg) { if (!fight || I.bq > 0 || I.atk && !P.prs) quit(); else { P.hold = P.charge = 0; I.tap = I.up = false; chant(dt); } }
    // nút đánh: chạm nhẹ, giữ nặng; có nhớ lệnh để nối đòn
    const ready = P.counter > 0, hb = I.block && !ready; if (I.atk && !P.prs && !hb && fight) { P.prs = 1; P.pn = (P.pn || 0) + 1; I.tap = true; P.tapT = 0; } /* chạm là chém ngay; giữ tiếp thì lưỡi kiếm đang vung chuyển sang gồng đòn mạnh */
    if (I.up) { I.up = false; if (P.prs === 2 || P.charge) P.rel = P.charge || .01; else if (!P.prs) { I.tap = true; P.tapT = 0; } P.hold = 0; P.charge = 0; P.prs = 0; } else if (!I.atk) P.prs = 0; P.tapT = (P.tapT || 0) + dt; if (I.tap && P.tapT > .55) I.tap = false;
    if (I.atk && !hb && fight && !ready) { if (!P.sw || P.hold < .2) P.hold += dt; const c = P.sw ? 0 : clamp((P.hold - .2) / .75); if (c > 0 && !P.charge) { S('charge'); S('armor', 0, 0, .6); } if (c >= 1 && P.charge < 1) S('full'); P.charge = c; if (P.prs === 1 && P.hold >= .2) { const w = P.sw; if (!w || w.pn !== P.pn) { P.prs = 2; I.tap = false; } else if (!w.i && !w.rp) { P.prs = 2; I.tap = false; P.sw = null; P.lt = P.lw = 0; P.combo = (P.combo + 3) % 4; P.comboT = .9; VM.stop(1); } } } else if (!I.atk) P.hold = P.charge = 0;
    /* đỡ: chỉ lần bấm mới mở khung đỡ chính xác; bấm dồn dập thì khung hẹp lại. Chạm nhanh vẫn giữ thế đỡ một nhịp */
    I.bq = Math.max(0, (I.bq || 0) - dt); const w0 = P.sw, can = (!w0 || !w0.sk && !w0.rp && (w0.t < w0.hits[0] * .62 || w0.t > w0.hits[0] + .07)) && P.dodge <= .1; if ((I.block || I.bq > 0) && !P.block && can && fight) { if (P.sw) { P.sw = null; P.lt = P.lw = 0; VM.stop(1); } P.block = true; if (I.bq > 0) { P.bw = GM.time - P.bP < .45 ? .45 : 1; P.bP = GM.time; P.blockT = 0; S('armor', 0, 0, .45); } else P.blockT = 9; I.bq = 0; } else if (P.block && !I.block && P.blockT > .28) P.block = false; if (P.block && P.blockT === 0 && P.cho.length) xet(c => !c.o.un && !c.o.np && toi(c.src)); P.blockT += dt;
    // tốc độ thật: đi bộ 1,5 – chạy bền 3,9 – nước rút 5,9 m/giây; đi ngang và lùi chậm hơn
    const rd = P.mount > 0, fw = l > .05 ? -m.y / H(m.x, m.y) : 0, dir = fw >= 0 ? lerp(.84, 1, fw) : lerp(.84, .62, -fw), run = l > .9 && fw > .7 && !P.sw && !P.block && !(P.charge > 0) && P.hurtT > .3; P.ride = damp(P.ride, rd ? 1 : 0, 7, dt); P.sprint = damp(P.sprint, run ? 1 : 0, run ? 1.9 : 6, dt); let sp = rd ? lerp(4.5, 12.4, P.sprint) : lerp(1.1, 3.9, ss(.12, .9, l)) + 2 * P.sprint; sp *= dir * P.mvk * (P.haste > 0 ? 2 : 1) * (P.chill > 0 ? .62 : 1) * (P.block ? .5 : 1) * (P.charge > 0 || P.cg && P.cg.on ? .55 : 1) * (P.sw ? P.sw.rp ? .08 : P.sw.hv ? .25 : .42 : 1);
    let tx = 0, tz = 0; if (l > .05) { const q = 1 / H(m.x, m.y); tx = (rx * m.x - fx * m.y) * q * sp; tz = (rz * m.x - fz * m.y) * q * sp; }
    if (P.dodge > 0) { P.dodge -= dt; P.dodgeT += dt; const k = clamp(P.dodge / P.dT), v = 10.6 * k * (2 - k) * (rd ? 1.3 : 1); P.vx = P.dx * v; P.vz = P.dz * v; } else { P.dodgeT += dt; const ax = tx - P.vx, az = tz - P.vz, a = H(ax, az), mx = (rd ? l > .05 ? 6 : 9 : l > .05 ? 19 : 24) * (P.haste > 0 ? 2 : 1) * dt; if (a <= mx) { P.vx = tx; P.vz = tz; } else { P.vx += ax / a * mx; P.vz += az / a * mx; } }
    let ex = 0, ez = 0; if (P.lw > 0) P.lw -= dt; else if (P.lt > 0) { P.lt -= dt; const k = Math.sin(clamp(P.lt / P.lT) * Math.PI) ** 2; ex = P.lx * k; ez = P.lz * k; } if (P.sw && P.sw.tg && !(P.mount > 0)) { const b = G.don.bam(P.sw, dt); if (b) { ex = b[0] - P.vx; ez = b[1] - P.vz; } } const ox = P.x, oz = P.z; W.move(P, P.x + (P.vx + ex) * dt, P.z + (P.vz + ez) * dt, P.r); if (GM.leash) { const L = GM.leash, dx = P.x - L.x, dz = P.z - L.z, d = H(dx, dz); if (d > L.r) { P.x = L.x + dx / d * L.r; P.z = L.z + dz / d * L.r; L.hit = 1; } } else if (GM.lane) GM.lane(P);
    const mv = H(P.x - ox, P.z - oz) / Math.max(dt, 1e-4); P.speed = damp(P.speed, mv, 18, dt); P.y = damp(P.y, W.ground(P.x, P.z), 16, dt);
    if (P.dodge <= 0 && mv > .4) { const st = rd ? lerp(1.3, 3.1, clamp(mv / 12)) : lerp(.62, 1.42, clamp((mv - 1) / 5)), pb = P.bob; P.bob += mv * dt * Math.PI / st; if (Math.floor(pb / Math.PI) !== Math.floor(P.bob / Math.PI)) { const hn = G.ho.on && G.ho.at(P.x, P.z), hd = W.maskAt(P.x, P.z)[1] > 90 || P.y > W.terrain(P.x, P.z) + .3; if (rd) { S('hoof', 0, 0); GM.after(.09, () => S('hoof', 0, 0, .7)); } else SND.play(hn ? 'buocn' : hd ? 'stone' : 'step', 0, .1, .55 + clamp(mv / 6) * .6); } }
    if (rd && GM.horse) { const h = GM.horse, hv = H(P.vx, P.vz), a = hv > 1 && fw > -.2 ? Math.atan2(P.vx, P.vz) : P.yaw + Math.PI; h.x = P.x - fx * .3; h.z = P.z - fz * .3; h.y = P.y - (1 - P.ride) * 1.9; h.yaw += angd(h.yaw, a) * Math.min(1, dt * 6); if (Math.abs(angd(h.yaw, P.yaw + Math.PI)) > .8) h.yaw = P.yaw + Math.PI - Math.sign(angd(h.yaw, P.yaw + Math.PI)) * .8; h.phase += mv * dt * lerp(1.5, .95, clamp(mv / 11)); h.mv = damp(h.mv, clamp(mv / 9), 6, dt); if (mv > 5) for (const e of GM.D) if (!e.death && !e.air && !e.off && H(e.x - P.x - fx, e.z - P.z - fz) < 1.3 + e.r && (e.tr || 0) < GM.time) { e.tr = GM.time + .8; GM.hit(e, P.atk * .9, { sk: 1, kb: 10, stag: 1 }); GM.shake = Math.max(GM.shake, .35); } }
    if (fight) follow(dt);
    // đòn đang ra
    if (P.sw) { const w = P.sw; w.t += dt * VM.rate / w.T; if (P.aimT && P.aimT === P.tl && !w.tg && !P.aimT.death && w.t < .5) { const a = angd(P.yaw + Math.PI, Math.atan2(P.aimT.x - P.x, P.aimT.z - P.z)); P.yaw += a * (1 - Math.exp(-(w.rp ? 9 : 5) * dt)); } while (w.i < w.hits.length && w.t >= w.hits[w.i]) w.fn(w.i++); if (w.q) G.don.quet(w, dt); if (P.sw === w && (w.t >= 1 || !w.sk && (w.t > w.out && (I.tap || P.rel || P.prs === 2) || w.t > w.out + .08 && l > .6))) { if (w.t < 1 && !I.tap && !P.rel) VM.stop(); P.sw = null; P.comboT = .9; } }
    if (!P.sw && !P.cg && fight && P.dodge <= .1) { if (P.counter > 0 && (I.tap || P.rel)) { I.tap = false; P.rel = 0; riposte(); } else if (P.rel) { const c = P.rel; P.rel = 0; I.tap = false; P.mount > 0 ? light(c) : heavy(c); } else if (I.tap && !P.block) { I.tap = false; light(); } } else if (P.sw && P.sw.sk) P.rel = 0;
  };

  /* ---------- lửa trên đất ---------- */
  const FL = [[1, .42, .08], [1, .25, .04], [1, .7, .25]], FC = [1, .4, .1];
  const fires = dt => { let burn = 0; for (let i = GM.fires.length - 1; i >= 0; i--) { const f = GM.fires[i]; if (!f) continue; f.t -= dt; if (f.wait > 0) { f.wait -= dt; f.t += dt; continue; } if (f.t <= 0) { GM.fires.splice(i, 1); continue; } const k = Math.min(1, f.t), g = f.y ??= W.ground(f.x, f.z), d = H(f.x - P.x, f.z - P.z), c = f.c; if (d < 70) { if (Math.random() < dt * (d < 30 ? 26 : 13) * G.Q.grass + dt * 6) FX.p(f.x + R(-f.r, f.r) * .8, g + .1, f.z + R(-f.r, f.r) * .8, R(-.3, .3), R(1.4, 3.2), R(-.3, .3), R(.4, .8), R(.4, .8) * k * (f.big || 1), c || pick(FL), .9, 1, 0, 0, .1); const cc = c || FC; FX.glow(f.x, g + .7, f.z, f.r * 2.3, cc[0], cc[1], cc[2], .4 * k); } if (f.dmg && d < f.r) burn = Math.max(burn, f.dmg); } if (burn && (GM.burnT = (GM.burnT || 0) - dt) <= 0) { GM.burnT = .5; GM.hurt(burn, { x: P.x, z: P.z }, { un: 1, dot: 1 }); } };
  GM.burn = dt => fires(dt);
  GM.route = t => { const b = W.bridge, sd = (x, z) => x > W.riverX(z), a = sd(P.x, P.z), on = Math.abs(P.z - b.z) < 5 && P.x > b.x0 - 4 && P.x < b.x1 + 4; if (a === sd(t.x, t.z) && !on) return t; const e = sd(t.x, t.z) ? b.x1 + 5 : b.x0 - 5, n = a ? b.x1 + 3 : b.x0 - 3; return on ? { x: e, z: b.z } : a === sd(t.x, t.z) ? t : { x: n, z: b.z }; };
  GM.target = () => G.camp.mark;

  /* ---------- nút tương tác: chạm hoặc giữ ---------- */
  const useStep = dt => { const u = GM.use; if (!u) return; const h = G.input.use && u.on !== 0; if (!u.T) { if (h) { G.input.use = false; GM.use = null; u.f(); } return; } u.k = clamp((u.k || 0) + (h ? dt / u.T : -dt / u.T * .8)); u.step?.(u.k, h, dt); if (u.k >= 1) { u.k = 0; GM.use = null; G.input.use = false; u.f(); } };

  GM.update = dt => {
    GM.time += dt; for (let i = GM.jobs.length - 1; i >= 0; i--) if (GM.time >= GM.jobs[i][0]) GM.jobs.splice(i, 1)[0][1]();
    if (GM.state === 'play' || GM.state === 'scene' || GM.state === 'talk' || GM.state === 'dead') { player(dt); tre(dt); useStep(dt); } special(dt); marks(dt); GM.foe.update(dt); G.ho.late(dt); G.fin.update(dt); G.duel.step(dt); allies(dt); G.kysi.step(dt); G.anh.step(dt); G.vuc.step(dt); G.mini.step(dt); G.giap.step(dt); shots(dt); fires(dt); orbs(dt); for (const n of GM.N) n.up?.(n, dt);
    let c = 0; for (const e of GM.D) if (!e.death && !e.off && H(e.x - P.x, e.z - P.z) < 24) c++; SND.heat = damp(SND.heat, clamp(c / 3 + (GM.boss ? 1 : 0)), 1.6, dt); G.camp.update(dt);
  };
  GM.best = () => { try { const b = JSON.parse(localStorage.getItem('vvl-best') || '{}'); localStorage.setItem('vvl-best', JSON.stringify({ ...b, l: Math.max(b.l || 0, P.level), k: Math.max(b.k || 0, P.kills) })); return b; } catch { return {}; } };
  /* ---------- lưu: chương, mốc, chỉ số, lựa chọn ---------- */
  GM.snap = () => ({ v: 2, l: P.level, xp: Math.round(P.xp), pt: P.pts, k: P.kills, st: P.st, sl: P.slots.filter(k => !P.muon.includes(k)), vp: P.vp, ra: Math.round(P.rage), ch: G.camp.ch, cp: G.camp.cp, pk: G.camp.pk, ti: GM.tips, fire: P.fire ? 1 : 0, chm: P.bus.includes('ngua') ? 1 : 0, bu: P.bus, bw: P.bua, gs: P.gns, gw: P.gn, nw: P.nw, het: P.het, ar: P.arm, al: P.arms, sp: P.sp, spl: P.sps, rp: G.camp.here ? G.camp.here() : null, at: Date.now() });
  GM.save = () => { if (!(G.camp.ch >= 1) || G.camp.over) return false; let ok = false; try { const s = GM.snap(); localStorage.setItem('vvl-save', JSON.stringify(s)); ok = !!GM.saved(); G.luu.ghi(s); } catch { } GM.best(); return ok; };
  GM.saved = () => { try { const s = JSON.parse(localStorage.getItem('vvl-save')); return s && s.v === 2 && [1, 2, 3, 4, 5, 6].includes(s.ch) ? GM.doi(s) : null; } catch { return null; } };
  /* bản lưu cũ dừng ở đầu chương con rồng: chưa ghé Hồ Thiêng thì ghé trước */ GM.doi = s => { if (s.ch === 4 && !(s.cp > 0) && (s.pk || {}).lan === undefined) { s.ch = 6; s.cp = 0; s.rp = null; } return s; };
  const OLD = i => ({ ung: 'tho', phan: 'bach' })[i] || i;
  GM.load = s => { GM.reset(); for (const k in P.st) P.st[k] = clamp((s.st || {})[k] | 0, 0, GM.CAP); Object.assign(P, { level: Math.max(1, s.l | 0), xp: +s.xp || 0, pts: Math.max(0, s.pt | 0), kills: s.k | 0, slots: (s.sl || []).filter(i => GM.SK[i]), vp: s.vp ? 1 : 0, rage: 100, /* mặc định luôn vào trận với đủ nộ */ fire: !!s.fire, het: s.het ? 1 : 0 }); { /* kho đồ. Bản lưu cũ chưa có thì trao luôn các món của những chương đã qua */ const old = !Array.isArray(s.bu), b = old ? [] : s.bu, h = old || !Array.isArray(s.gs) ? [] : s.gs; if (old) { if (s.chm) b.push('ngua'); if (s.pk && s.pk.gareth === 1) b.push('huy'); for (const [k, i] of LOOT) if (of(k)[i].ch < GM.bac(s.ch) && GM.ok(i) && i !== 'nhan') (k === 'bus' ? b : h).push(i); } P.bus = Object.keys(GM.BU).filter(i => b.includes(i)); P.gns = Object.keys(GM.GN).filter(i => i === 'bac' || h.includes(i)); { const w = P.bus.includes(s.bw), ok = w && GM.ok(s.bw); P.bua = ok ? s.bw : old || w ? P.bus.find(GM.ok) || '' : ''; P.bq = w && !ok ? s.bw : ''; } /* lưu ở No hope rồi mở ở mức khác: đeo tạm bùa thường, về No hope thì đeo lại */ P.gn = P.gns.includes(s.gw) ? s.gw : 'bac'; P.nw = old ? [...P.bus, ...P.gns.filter(i => i !== 'bac')] : (Array.isArray(s.nw) ? s.nw : []).filter(i => P.bus.includes(i) || P.gns.includes(i)); VM.bua?.(P.bua); } { const a = (s.al || []).filter(i => GM.AR[i]), q = (s.spl || []).map(OLD); /* bản lưu cũ: chiêu đã bỏ thì lọc đi */ P.arms = [...new Set(['thep', ...a])]; { /* đã qua chỗ nhận chiêu mới thì có luôn, kể cả bản lưu từ trước khi có chiêu ấy */ if (s.ch === 5) q.push('asang'); if (s.ch === 5 && s.cp >= 1) q.push('troi', 'vuc'); } P.sps = Object.keys(GM.SP).filter(i => i === 'tuong' || q.includes(i)); P.arm = P.arms.includes(s.ar) ? s.ar : 'thep'; { const i = OLD(s.sp); P.sp = GM.own().includes(i) ? i : 'tuong'; } VM.armor?.(P.arm); } VM.fire = P.fire; GM.tips = s.ti || {}; P.arx = 0; GM.restat(); P.hp = P.max; P.ar = P.arx; P.mp = P.mmax; };
}
