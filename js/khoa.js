'use strict';
/* Ô mật khẩu ở trang đầu: đúng mã thì mở mọi chương, có đủ mọi chiêu, nộ và mana không cạn, không phải chờ hồi chiêu (GM.vip).
   Trong mã nguồn chỉ có dấu vân tay của mật khẩu, không ghi mật khẩu. */
{
  const $ = id => document.getElementById(id), S = (n, g = 1, v = 1) => SND.play(n, 0, 0, g, v), KEY = 'ktk4bs64x3', N = 6; let s = '', busy = 0;
  const mix = (t, h) => { let a = 0xdeadbeef ^ h, b = 0x41c6ce57 ^ h; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
  const print = t => { let q = t; for (let i = 0; i < 4000; i++) q = mix(q + 'van-lam' + t, i); return q; };
  const save = v => { try { v ? localStorage.setItem('vvl-mk', KEY) : localStorage.removeItem('vvl-mk'); } catch { } };
  const paint = () => { const on = !!GM.vip; $('mk').classList.toggle('on', on); $('mkb').classList.toggle('on', on); $('mkb').innerHTML = G.icon(on ? 'mo' : 'khoa') + `<span>${on ? 'Đã mở hết' : 'Mật khẩu'}</span>`; $('mkh').textContent = on ? 'Đã mở hết' : 'Mật khẩu'; $('mkx').textContent = on ? 'Xong' : 'Đóng'; [...$('mkd').children].forEach((e, i) => e.classList.toggle('ok', i < s.length)); $('mkd').setAttribute('aria-label', `Đã nhập ${s.length} trên ${N} số`); };
  const open = v => { s = ''; busy = 0; $('mkd').className = ''; paint(); G.ui.show('mk', v); G.ui.mkOn = v; };
  const set = v => { GM.vip = v ? 1 : 0; save(v); if (!v && !P.sps.includes(P.sp)) P.sp = 'tuong'; if (!v) GM.chieu(); s = ''; paint(); };
  const put = k => {
    if (busy || GM.vip) return; if (k === 'x') { s = s.slice(0, -1); S('click', .8); paint(); return; } if (s.length >= N) return; s += k; S('click'); paint(); if (s.length < N) return;
    busy = 1; const ok = print(s) === KEY; $('mkd').className = ok ? 'dung' : 'sai'; if (!ok) S('clang', .6); else { S('level'); S('holy', .7); }
    setTimeout(() => { if (!busy) return; busy = 0; $('mkd').className = ''; if (ok) set(1); else { s = ''; paint(); } }, ok ? 480 : 520);
  };
  $('mkp').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 110); put(b.dataset.k); });
  $('mkp').addEventListener('click', e => { if (e.detail === 0) { const b = e.target.closest('button'); if (b) put(b.dataset.k); } }); // bấm bằng bàn phím hoặc trình đọc màn hình
  addEventListener('keydown', e => { if (!G.ui.mkOn) return; e.stopImmediatePropagation(); if (e.key === 'Escape') { open(false); return; } if (/^\d$/.test(e.key)) { if (!e.repeat) put(e.key); } else if (e.key === 'Backspace') put('x'); }, true);
  G.ui.click('mkb', () => open(true)); G.ui.click('mkx', () => open(false)); G.ui.click('mko', () => { set(0); });
  try { if (localStorage.getItem('vvl-mk') === KEY) GM.vip = 1; } catch { } paint(); G.khoa = { print };
}
