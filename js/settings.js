'use strict';
/* Cài đặt người chơi và mức đồ hoạ theo máy */
{
  if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(Array.isArray(r) ? r[0] : r || 0, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
  const D = { mus: .7, sfx: .9, sens: 1, fov: 0, inv: 0, shake: 1, q: 'auto', fps: 0, muc: 1, lang: 'vi', tat: 0 }; let s = {}; try { s = JSON.parse(localStorage.getItem('vvl-set') || '{}') || {}; } catch { }
  /* số phiên bản hiện ở trang đầu: đổi mỗi lần cập nhật */ G.BAN = { so: 29, ngay: '27/12/2026', tac: 'Nguyễn Minh Đức', moi: ['Chọn giết trùm: mỗi trùm một đòn kết liễu riêng', 'Bỏ cảnh giữ nút bắn chưởng, trận đánh trùm liền mạch', 'Mật khẩu mở mọi chương, mọi chiêu, mana không cạn', 'Cửa tu viện cổ ở Chương III đi qua được hết'] };
  G.set = { ...D }; for (const k in D) if (typeof s[k] === typeof D[k]) G.set[k] = s[k];
  if (G.set.lang !== 'en') G.set.lang = 'vi'; G.saveSet = () => { try { localStorage.setItem('vvl-set', JSON.stringify(G.set)); } catch { } };
  // pr: độ nét, grass: mật độ cỏ, gR: tầm cỏ, sh: cỡ bóng, sR: tầm bóng, se: mấy khung vẽ bóng một lần, tree/crowd: tầm vẽ chi tiết
  G.TIER = [
    { pr: 1.1, min: .8, grass: .34, gR: 21, sh: 1024, sR: 34, se: 3, tree: 46, crowd: 11 },
    { pr: 1.55, px: .79e6, min: .95, grass: .58, gR: 27, sh: 1024, sR: 38, se: 2, tree: 60, crowd: 15 },
    { pr: 1.9, min: 1.15, grass: 1, gR: 33, sh: 2048, sR: 48, se: 2, tree: 80, crowd: 23 }
  ];
  const a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height), touch = matchMedia('(pointer: coarse)').matches; let t = 2;
  if (touch) { const os = +(/OS (\d+)_/.exec(navigator.userAgent) || [])[1] || 0; if (a <= 375) t = os >= 17 ? 1 : 0; else if (a <= 390 || a === 414 || a === 428 || /Android/.test(navigator.userAgent)) t = 1; } // X, 8: thấp; XS, 11, 12, 13, 14, SE mới: vừa; 14 Pro tới 18: cao
  /* điện thoại: chia đều số điểm ảnh phải tô cho mọi cỡ màn hình, máy màn hình to (11 Pro Max, 13 Pro Max, 14 Plus) không phải làm nhiều hơn máy nhỏ */ G.dot = q => touch && a < 500 && q.px ? Math.max(q.min, Math.sqrt(q.px / (a * b))) : 9;
  G.guess = t; G.low = t === 0; G.lite = touch || (G.set.q === 'auto' ? t : { thap: 0, vua: 1, cao: 2 }[G.set.q]) < 2; G.tier = { auto: t, thap: 0, vua: 1, cao: 2 }[G.set.q] ?? t; G.Q = { ...G.TIER[G.tier] };
}
