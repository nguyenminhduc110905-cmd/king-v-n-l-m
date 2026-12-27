'use strict';
/* Tiếng quái đau khi trúng đòn (mỗi loài một giọng) và lời nói riêng của từng mini boss */
{
  const { rnd: R, pick } = G, H = G.hyp, P = G.player, $ = id => document.getElementById(id), L = G.loi = { t: 0 };
  /* ---------- giọng: [bộ mẫu, to, cao độ, nghỉ ít nhất mấy giây giữa hai tiếng] ---------- */
  const KD = { imp: ['imp', .75, 1, .3], grunt: ['gru', .85, 1, .34], caster: ['cas', .9, 1, .5], brute: ['bru', .85, 1, .55], knight: ['men', .95, 1, .5], paladin: ['men', .95, 1.05, .5], gareth: ['men', .95, .88, .7], lord: ['lor', .9, 1, 1], dragon: ['dra', 1, 1, 1.3] };
  const ID = { grumak: ['bru', .95, .86, .8], morgath: ['cas', 1, .84, .8] };
  /* mini boss: giọng đau, rồi giọng nói [bộ mẫu, to, cao độ] */
  const MI = {
    dote: [['bru', .9, 1.1, .8], ['noiq', .9, 1.05]], me: [['imp', .95, .6, .7], ['noip', 1, .9]], khong: [['men', .95, .82, .7], ['noih', 1, .9]], thuy: [['cas', 1, 1.08, .7], ['noip', 1, 1.16]],
    da: [['sto', 1, 1, .8], ['noid', 1, 1]], lua: [['gru', 1, .74, .7], ['noiq', .95, 1.26]], hong: [['men', 1, .95, .7], ['noih', 1, 1]], lam: [['men', 1, 1.14, .7], ['noih', 1, 1.18]], bang: [['men', 1, .72, .8], ['noih', 1.05, .76]]
  };
  let t3 = -9, n3 = 0;
  /* e: kẻ trúng đòn; hv: đòn nặng, đòn phản kích, đòn hạ gục; k: to nhỏ */
  L.cry = (e, hv, k = 1) => {
    const v = MI[e.mini]?.[0] || ID[e.id] || KD[e.k], t = GM.time; if (!v || !SND.ready()) return; if (t < (e.vl ?? -9)) { e.vl = e.vh = -9; } if (t - ((hv ? e.vh : e.vl) ?? -9) < v[3]) return;
    if (!hv && (e.d.po || e.k === 'dragon') && Math.random() < .35) return; /* trùm nghiến răng chịu bớt */ if (t - t3 > .16 || t < t3) { t3 = t; n3 = 0; } if (++n3 > 3) return; /* cả bầy trúng một lượt thì chỉ nghe ba giọng */
    e.vl = t; if (hv) e.vh = t; const n = v[0] === 'sto' || v[0] === 'dra' ? 2 : 3; e.vn = ((e.vn ?? (Math.random() * n | 0)) + 1) % n; /* không lặp lại tiếng vừa kêu */
    SND.cry(v[0] + (hv ? 'pP' : 'p' + e.vn), e.x, e.z, v[1] * k, v[2], e.d.big || e.d.po || e.k === 'dragon' ? 60 : 34);
  };
  L.voice = e => { const v = MI[e.mini]?.[1] || L.TR?.[e.id]; if (v) SND.cry(v[0] + (e.vs = 1 - (e.vs || 0)), e.x, e.z, v[1], v[2], 90, .03); };

  /* ---------- lời: gap: lúc chạm mặt; lai: khi hiệp sĩ quay lại sau lần ngã; nua: sang giai đoạn sau; danh: giữa trận; guc: lúc khuỵu xuống ---------- */
  const LOI = {
    dote: { gap: ['Thịt tươi tự bước tới bàn của ta.', 'Đứng yên nào. Ta chặt nhanh lắm.'], lai: 'Vẫn đứng được à? Thịt dai ta mới thích!', nua: ['Đau! Ta sẽ băm ngươi thật nhỏ!'], danh: ['Nghe tiếng xương kìa!', 'Đừng chạy, thịt sẽ chua mất!', 'Một nhát nữa thôi!'], guc: 'Con dao của ta… cùn rồi…' },
    me: { gap: ['Khẽ thôi. Các con ta đang ngủ.', 'Ngươi đánh thức chúng rồi. Chúng đói lắm.'], lai: 'Các con ta vẫn nhớ mùi của ngươi.', nua: ['Dậy đi, các con! Ăn nó đi!'], danh: ['Ngoan nào, đừng khóc.', 'Để mẹ ru ngươi ngủ.', 'Các con nhìn mẹ săn mồi này!'], guc: 'Các con… chạy đi…' },
    khong: { gap: ['Ta cũng từng cầm một thanh kiếm sáng như thế.', ['lam', 'Ông là ai?'], 'Ta đứng đây chờ người nói cho ta biết.'], lai: 'Ngươi lại đến. Ngươi còn nhớ tên mình chứ?', nua: ['Thanh kiếm ấy… đưa nó đây!'], danh: ['Buông kiếm đi, khi còn kịp.', 'Ta từng đánh giống hệt ngươi.', 'Tên ta… là gì?'], guc: 'Chưa… ta vẫn chưa nhớ ra…', day: 'Ta chưa được phép gục!', guc2: 'Khoan… ta nhớ ra rồi. Tên ta là…' },
    thuy: { gap: ['Đầm này nhớ mặt mọi kẻ đã chìm.', 'Nó thì thầm rằng ngươi từng có một mái nhà.'], lai: 'Bùn vẫn còn giữ dấu chân ngươi.', nua: ['Nước ơi, dâng lên! Nuốt lấy hắn!'], danh: ['Chìm đi. Dưới này yên lắm.', 'Ngươi nghe họ gọi chưa?', 'Bùn sẽ khép mắt cho ngươi.'], guc: 'Đầm lầy… sẽ nhớ ngươi…' },
    da: { gap: ['Ta. Ngủ. Nghìn năm.', 'Ngươi. Ồn. Quá.'], lai: 'Vẫn. Ồn.', nua: ['Đá… nứt… Ta… giận!'], danh: ['Nhỏ. Yếu. Vỡ.', 'Nằm. Xuống.', 'Im. Lặng.'], guc: 'Lại… được ngủ… rồi…' },
    lua: { gap: ['Ngươi lạnh à? Lại gần đây cho ấm.', 'Ta sẽ sưởi ngươi tới khi chỉ còn tro.'], lai: 'Tro của ngươi còn ấm lắm.', nua: ['Cháy lên! Cháy nữa lên!'], danh: ['Thơm mùi thép nung!', 'Giáp ngươi chảy ra rồi kìa!', 'Nhảy đi! Nhảy trong lửa đi!'], guc: 'Lạnh… sao mà lạnh thế…' },
    hong: { danh: ['Tới lượt ngươi, Lam!', 'Kẻ này cũng khá đấy!'], mot: ['Trả Lam lại đây!', 'Một mình ta cũng đủ!'], mat: 'Lam! Ngươi sẽ trả giá!', guc: 'Lam… đừng dừng lại…', guc2: 'Chờ ta với… Lam…' },
    lam: { danh: ['Kết thúc hắn đi, Hồng!', 'Chậm quá! Chậm quá!'], mot: ['Trả Hồng lại đây!', 'Ta đánh thay phần của Hồng!'], mat: 'Hồng ơi! Ta sẽ xé xác hắn!', guc: 'Hồng… chạy đi…', guc2: 'Hồng… ta tới đây…' },
    song: { gap: [[0, 'Nghe tiếng chân hắn chưa, Lam?'], [1, 'Nghe rồi. Chỉ có một mình thôi, Hồng.'], [0, 'Vậy mỗi ta một nửa.']], lai: 'Hắn lại đến kìa. Lần này chia cho đều nhé.' },
    bang: { gap: ['Ta không nhớ vì sao mình theo ngài Mordath.', 'Chỉ nhớ đêm đó tuyết rơi mãi, và ta đứng gác.', ['lam', 'Ông có thể thôi canh gác rồi.'], 'Chưa ai ra lệnh cho ta nghỉ.'], lai: 'Cổng vẫn đóng. Về đi.', nua: ['Tuyết ơi, rơi xuống đi!', 'Đóng băng cùng ta!'], danh: ['Máu ngươi đông lại rồi.', 'Đứng yên. Tuyết sẽ phủ kín ngươi.', 'Lạnh dần… rồi sẽ hết đau.'], guc: 'Tuyết… ngừng rơi rồi sao…' }
  };
  const pair = e => e.slot && e.slot.E.length > 1, of = e => LOI[e.mini], len = t => 1.25 + t.length * .052;
  /* trong trận: một dòng dưới thanh máu của nó, không chặn tay người chơi */
  let nx = 0, wait = null; L.say = (e, t, dl = 0) => { if (!t || !e) return; if (dl) { wait = { e, t, dl }; return; } const b = $('loi'); b.textContent = pair(e) ? `${e.d.n.split(' ')[0]}: ${t}` : t; b.classList.add('show'); L.t = len(t) + .5; nx = R(10, 15); L.voice(e); };
  L.hush = () => { wait = null; if (L.t > 0) { L.t = 0; $('loi').classList.remove('show'); } };
  /* trò chuyện ngay giữa trận: từng câu nối nhau dưới thanh máu của trùm, tay vẫn đánh */
  let hang = null; L.noi = (e, l) => { hang = { e, l: [...l], t: .6 }; };
  const noiTiep = dt => { const e = hang.e; if (e.death || e.off || e.fin || GM.boss !== e) { hang = null; return; } if (L.t > 0 || wait || (hang.t -= dt) > 0) return; const [n, t] = hang.l.shift(), me = n === 'Văn Lâm', b = $('loi'); b.textContent = me ? n + ': ' + t : t; b.classList.add('show'); L.t = len(t) + .4; if (me) SND.play('talk', 0, 0, .7); else L.voice(e); hang.t = .15; if (!hang.l.length) hang = null; };
  L.half = e => L.say(e, of(e)?.nua?.[e.ph - 1], .7);
  L.guc = e => { const q = of(e); if (q) L.say(e, e.risen || pair(e) && !(e.tw && !e.tw.death) ? q.guc2 || q.guc : q.guc, .45); }; L.day = e => L.say(e, of(e)?.day, .5);
  L.mat = e => G.fin.after(() => { if (!e.death) L.say(e, of(e)?.mat, .6); });
  const bark = e => { if (e.tw && !e.tw.death && e.tw.fin) return; const q = of(e), l = q && (pair(e) && !(e.tw && !e.tw.death) ? q.mot : q.danh); if (l) { e.li = ((e.li ?? (Math.random() * l.length | 0)) + 1) % l.length; L.say(e, l[e.li]); } };
  L.taunt = e => { if (e && e.mini && !e.death && !e.fin && L.t <= 0 && !wait && nx < 7 && Math.random() < .7) bark(e); };
  L.again = e => { const E = e.slot ? e.slot.E.filter(q => !q.death) : [e]; L.say(E[0], (pair(e) ? LOI.song : of(e))?.lai, .3); };
  L.first = e => { const g = (pair(e) ? LOI.song : of(e))?.gap; if (g) { const l = g.filter(q => typeof q === 'string' || q[0] !== 'lam').pop(); L.say(e, typeof l === 'string' ? l : l[1], .3); } };
  /* lúc chạm mặt: vài câu ngắn, mỗi câu một khung hình, chạm màn hình để qua câu */
  L.scene = function* (s, E) {
    const C = G.camp, Q = G.cine, g = (E.length > 1 ? LOI.song : of(E[0]))?.gap; if (!g) return; let i = 0; C.can = 1; G.ui.name(null);
    for (const q of g) {
      const [w, t] = Array.isArray(q) ? q : [0, q], me = w === 'lam', o = me ? P : E[w] || E[0], T = len(t) + .1; C.sk = 0; if (me) Q.vs = E[0]; else Q.vs = o; const f = Q.talk(o, i++); Q.shot(f, T + 2.5, 0); Q.pose(me ? 20 : 0, 2.8);
      G.ui.talk(me ? 'Văn Lâm' : o.d.n, t); if (me) SND.play('talk'); else { L.voice(o); o.nl = 1; } yield C.real(T); o.nl = 0; if (GM.state !== 'scene') break;
    }
    G.ui.talk(null); Q.pose(0); C.sk = C.can = 0;
  };
  L.update = dt => {
    const play = GM.state === 'play'; if (L.t > 0) { if (play) L.t -= dt; if (L.t <= 0 || !GM.mini && !GM.boss && play || !play && GM.state !== 'pause') L.hush(); }
    if (wait && play && !G.fin.on && (wait.dl -= dt) <= 0) { const w = wait; wait = null; if (!w.e.death && !w.e.gone) L.say(w.e, w.t); }
    if (hang && play && !G.fin.on) noiTiep(dt);
    if (play && nx > 0) nx -= dt; const e = GM.mini; if (play && e && e.slot && e.slot.on && !e.fin && !e.death && !(e.stun > 0) && L.t <= 0 && !wait && nx <= 0 && H(e.x - P.x, e.z - P.z) < 16) { if (nx === 0) nx = R(6, 9); else bark(pair(e) && e.tw && !e.tw.death && !e.tw.fin && Math.random() < .5 ? e.tw : e); } else if (!e) nx = 0;
  };
  L.LOI = LOI; L.MI = MI; L.ID = ID;
}
