'use strict';
/* Lưu game, chọn chương chơi lại, thông tin phiên bản và các nút ở trang đầu.
   vvl-save: ván đang chơi (nút Tiếp tục). vvl-tien: chỗ xa nhất từng tới, chơi lại chương cũ không làm mất.
   vvl-o: ba ô người chơi tự lưu.
   Có mật khẩu (GM.vip) thì mọi chương đều mở. Ván nhảy vượt chỗ xa nhất mang dấu vp: không tính vào chỗ xa nhất cho tới khi phá đảo. */
{
  const $ = id => document.getElementById(id), C = G.camp, UI = G.ui, icon = G.icon, set = G.set, S = (n, v = 1) => SND.play(n, 0, 0, v), X = G.luu = {};
  const ORD = C.ORD, CUOI = ORD.length - 1, thu = ch => ORD.indexOf(ch), two = n => (n < 10 ? '0' : '') + n;
  const doc = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, ghi = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const la = s => !!s && s.v === 2 && thu(s.ch) > 0, ten = ch => ch ? C.CH[ch].n : 'Mở đầu';
  const o3 = () => { const a = doc('vvl-o'); return [0, 1, 2].map(i => Array.isArray(a) && la(a[i]) ? a[i] : null); };

  /* ---------- chỗ xa nhất từng tới ---------- */
  /* đồ đã có thì giữ, dù ván mới chưa nhặt lại */ const gop = (a, b) => { const r = { ...a }; if (b) for (const k of ['al', 'bu', 'gs', 'spl', 'sl']) if (Array.isArray(a[k]) && Array.isArray(b[k])) r[k] = [...new Set([...a[k], ...b[k]])]; return r; };
  const tien = X.tien = () => {
    const d = doc('vvl-tien'), t = d && typeof d === 'object' ? d : { m: 0 }; t.m = Math.min(CUOI, Math.max(0, t.m | 0)); if (!la(t.s)) t.s = null;
    for (const s of [GM.saved(), ...o3()]) if (la(s) && !s.vp) { const i = thu(s.ch); if (i > t.m || !t.s) { t.s = gop(s, t.s); t.m = Math.max(t.m, i); } }
    const e = (doc('vvl-best') || {}).e; if (e && Object.keys(e).length) { t.m = CUOI; t.xong = 1; } return t;
  };
  /* gọi sau mỗi lần lưu */ X.ghi = s => { if (s.vp) return; const t = tien(), a = t.s; if (!a) return; if (!t.xong && thu(s.ch) === t.m && thu(a.ch) === t.m && (s.cp | 0) >= (a.cp | 0)) t.s = gop(s, a); else if ((s.l | 0) >= (a.l | 0)) t.s = { ...gop(s, a), ch: a.ch, cp: a.cp, rp: a.rp, pk: a.pk, at: a.at }; ghi('vvl-tien', t); };
  /* phá đảo */ X.xong = s => { const t = tien(); t.m = CUOI; t.xong = 1; if (la(s)) t.s = { ...gop(s, t.s), vp: 0 }; ghi('vvl-tien', t); };

  /* ---------- vào thẳng một chương ---------- */
  /* người đã phá đảo từ trước khi có mục này: trao lại đủ đồ, điểm nâng cấp để tự chia */ const moi = () => { const b = doc('vvl-best') || {}, l = Math.max(10, b.l | 0); return { v: 2, l, xp: 0, pt: l - 1, k: b.k | 0, st: {}, sl: Object.keys(GM.SK), pk: {}, ti: {}, al: Object.keys(GM.AR), bu: Object.keys(GM.BU).filter(k => !GM.BU[k].nh), bw: 'soi', gs: Object.keys(GM.GN), gw: 'bac', nw: [], ar: 'thep', sp: 'tuong', spl: Object.keys(GM.SP), at: 0 }; };
  /* nhảy chương bằng mật khẩu: sức và đồ ngang người đã đi hết những chương trước đó */ const CAP = [1, 1, 3, 5, 7, 9, 11], bu = (s, i) => { const l = CAP[i], b = { v: 2, l, xp: 0, pt: l - 1 + 2 * (i - 1), k: 0, st: {}, sl: [...(i > 1 ? ['song'] : []), ...(i > 3 ? ['kiem'] : [])], ti: {}, al: ['thep', ...['grumak', 'hac', 'phu', 'phu', 'rong'].slice(0, i - 1)], bu: ['soi', ...(i > 4 ? ['nhan'] : [])], bw: i > 4 ? 'nhan' : 'soi', gs: ['bac'], gw: 'bac', nw: [], sp: 'tuong', spl: Object.keys(GM.SP).slice(0, [1, 1, 1, 3, 4, 5, 6][i]), at: Date.now() }; b.ar = b.al[b.al.length - 1]; if (!s) return b; const r = gop(s, b); if (s.l < l) { r.l = l; r.xp = 0; r.pt = (s.pt | 0) + l - s.l + 2 * Math.max(0, i - Math.max(1, thu(s.ch))); if (!s.ar || s.ar === 'thep') r.ar = b.ar; if (!s.bw) r.bw = b.bw; } return r; };
  const nv = (t, xa) => { const a = [GM.saved(), t.s].filter(s => la(s) && (xa || !s.vp)).sort((p, q) => q.l - p.l || q.at - p.at); return a[0] ? gop(a[0], a[1]) : t.xong ? moi() : null; };
  const PK = { be: 1, gareth: 2, mau: 3, lan: 6, rong: 4 };
  X.vao = ch => {
    const t = tien(), i = thu(ch), xa = i > t.m; if (i < 0 || xa && !GM.vip) return false; const s = xa ? bu(nv(t, 1), i) : nv(t); if (xa && la(t.s)) ghi('vvl-tien', t); if (!s) { dong(); $('play').click(); return true; }
    /* giữ các lựa chọn của những chương trước đó, từ chương này trở đi thì chọn lại */ const cu = { ...(t.s && t.s.pk), ...((GM.saved() || {}).pk) }, pk = {}; for (const k in PK) if (thu(PK[k]) < i) pk[k] = cu[k] ?? 1;
    dong(); GM.vao.gate(() => { const di = () => { GM.vao.off(); C.stop(); GM.fresh(); GM.load({ ...s, ch: ch || 1, cp: 0, rp: null, pk, vp: xa ? 1 : 0 }); if (!ch) GM.tips = {}; C.over = 0; C.res = 0; C.fails = 0; C.pk = pk; C.ch = ch; C.cp = 0; C.go(ch, 0); }; ch ? di() : GM.vao.tale(di); }); return true;
  };
  /* mở một bản lưu */ const moBan = s => { dong(); GM.vao.gate(() => { C.stop(); GM.vao.off(); UI.show('hud', false); GM.fresh(); ghi('vvl-save', s); const q = GM.saved() || s; C.ch = q.ch; C.cp = q.cp | 0; C.resume(q); }); };

  /* ---------- các bảng ---------- */
  const BANG = ['dsc', 'olu', 'ttin', 'toan'], early = () => performance.now() - X.t0 < 260, dong = () => { for (const b of BANG) UI.show(b, false); };
  const mo = X.mo = id => { X.t0 = performance.now(); UI.show(id); $(id).querySelector('.sheet').scrollTop = 0; document.exitPointerLock?.(); };
  for (const b of BANG) $(b).addEventListener('click', e => { if (early()) return; if (e.target === $(b) || e.target.closest('.dx')) { S('click'); UI.show(b, false); } });
  for (const e of document.querySelectorAll('.dx')) e.innerHTML = icon('dong');
  addEventListener('keydown', e => { if (e.key === 'Escape' && BANG.some(b => $(b).classList.contains('show'))) { e.stopImmediatePropagation(); dong(); } }, true);
  const anh = i => `<i class="canh" style="--c:${i % 4};--h:${i >> 2}"></i>`;

  /* chọn chương */
  const veChuong = () => {
    const t = tien(), s = GM.saved(), dang = s ? thu(s.ch) : -1;
    $('dcL').innerHTML = ORD.map((ch, i) => { const k = i > t.m && !GM.vip; return `<button type="button" data-c="${ch}" class="${k ? 'lock' : i === dang ? 'cu' : ''}"${k ? ' aria-disabled="true"' : ''}>${anh(i)}<span>${ten(ch)}</span><strong>${k ? 'Chưa mở' : ch ? C.CH[ch].t : 'Thanh kiếm trong đá'}</strong>${k ? icon('khoa') : ''}</button>`; }).join('');
    /* đang chơi lại chương cũ: có đường quay về chỗ xa nhất */ const ve = !t.xong && la(t.s) && dang >= 0 && (dang < t.m || !!s.vp); $('dcV').hidden = !ve; if (ve) $('dcV').textContent = 'Về ' + ten(t.s.ch);
  };
  $('dcL').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || early()) return; if (b.classList.contains('lock')) { S('click', .6); b.classList.remove('lac'); void b.offsetWidth; b.classList.add('lac'); return; } S('choose'); X.vao(+b.dataset.c); });
  X.chuong = () => { veChuong(); mo('dsc'); };

  /* ô lưu */
  const luc = s => { if (!s.at) return ''; const d = new Date(s.at), n = new Date(); return d.toDateString() === n.toDateString() ? d.getHours() + ':' + two(d.getMinutes()) : d.getDate() + '/' + (d.getMonth() + 1); };
  const nay = () => GM.state === 'pause' && !(C.ch >= 1) ? null : GM.saved(); let hoi = '', hT = 0, xanh = -1;
  const veO = () => {
    const c = nay(), a = o3(); $('olD').textContent = c ? 'Đang chơi: ' + ten(c.ch) : GM.state === 'pause' ? 'Chờ tới Chương I' : 'Chưa có gì để lưu';
    $('olL').innerHTML = a.map((s, i) => `<li class="${s ? '' : 'trong'}">${s ? anh(thu(s.ch)) : `<i class="canh">${icon('dia')}</i>`}<strong>${s ? ten(s.ch) : 'Trống'}</strong><small>${s ? `<span>Cấp ${s.l | 0}</span><span>${luc(s)}</span>` : ''}</small><div><button type="button" data-a="luu" data-i="${i}" class="luuO${xanh === i ? ' ok' : hoi === 'luu' + i ? ' hoi' : ''}"${c ? '' : ' disabled'}>${xanh === i ? 'Đã lưu' : hoi === 'luu' + i ? 'Ghi đè?' : 'Lưu'}</button><button type="button" data-a="mo" data-i="${i}" class="moO${hoi === 'mo' + i ? ' hoi' : ''}"${s ? '' : ' disabled'}>${hoi === 'mo' + i ? 'Chắc chưa?' : 'Mở'}</button></div></li>`).join('');
  };
  const cho = k => { clearTimeout(hT); hoi = k; xanh = -1; veO(); hT = setTimeout(() => { hoi = ''; veO(); }, 2800); };
  $('olL').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled || early()) return; const i = +b.dataset.i, k = b.dataset.a + i, a = o3(), c = nay();
    if (b.dataset.a === 'luu') { if (!c) return; if (a[i] && a[i].at !== c.at && hoi !== k) { S('click'); return cho(k); } a[i] = c; if (!ghi('vvl-o', a)) { $('olD').textContent = 'Máy không cho lưu'; return; } S('level', .5); clearTimeout(hT); hoi = ''; xanh = i; veO(); hT = setTimeout(() => { xanh = -1; veO(); }, 1500); return; }
    if (!a[i]) return; if (c && !a.some(q => q && q.at === c.at) && hoi !== k) { S('click'); return cho(k); } S('choose'); hoi = ''; clearTimeout(hT); moBan(a[i]);
  });
  X.o = () => { if (GM.state === 'pause') GM.save(); hoi = ''; xanh = -1; clearTimeout(hT); veO(); mo('olu'); };

  /* ---------- nút trang đầu ---------- */
  const nut = (id, ic, chu) => { $(id).innerHTML = icon(ic) + (chu ? `<span>${chu}</span>` : ''); }; nut('tCh', 'chuong', 'Chương'); nut('tLuu', 'dia', 'Lưu');
  const loa = X.loa = () => { nut('tLoa', set.tat ? 'cam' : 'loa'); $('tLoa').setAttribute('aria-label', set.tat ? 'Bật âm thanh' : 'Tắt âm thanh'); $('tLoa').classList.toggle('tat', !!set.tat); }, ng = X.ng = () => { $('tNg').textContent = set.lang === 'en' ? 'EN' : 'VI'; };
  UI.click('tLoa', () => { set.tat = set.tat ? 0 : 1; UI.am(); loa(); G.saveSet(); }); UI.click('tNg', () => { set.lang = set.lang === 'en' ? 'vi' : 'en'; G.tu.doi(set.lang); UI.sync(); G.saveSet(); });
  UI.click('tCh', X.chuong); UI.click('fCh', X.chuong); UI.click('tLuu', X.o); UI.click('pLuu', X.o); UI.click('dcV', () => { const s = tien().s; if (s) moBan(s); });
  UI.click('tTin', () => mo('ttin')); $('tTin').innerHTML = `<span>Phiên bản ${G.BAN.so}</span><span>${G.BAN.tac}</span>`; $('tiB').textContent = G.BAN.so; $('tiN').textContent = G.BAN.ngay; $('tiT').textContent = G.BAN.tac; $('tiL').innerHTML = G.BAN.moi.map(q => `<li>${q}</li>`).join('');
  loa(); ng();
  /* ván của các bản trước: ghi lại chỗ xa nhất ngay lúc mở trang, trước khi có ván nào đè lên */ { const t = tien(); if (t.s || t.xong) ghi('vvl-tien', t); }
}
