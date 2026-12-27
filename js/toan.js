'use strict';
/* Chơi toàn màn hình.
   Máy tính, Android, iPad: phóng to ngay, Android xoay ngang luôn. iPhone không cho trang web tự phóng to:
   nút này chỉ cách thêm game vào Màn hình chính, mở từ đó là kín màn hình, không còn thanh của Safari. */
{
  const $ = id => document.getElementById(id), D = document, E = D.documentElement, N = navigator, UI = G.ui, icon = G.icon, ua = N.userAgent, mm = q => matchMedia(q).matches;
  const iph = /iPhone|iPod/.test(ua), touch = mm('(pointer: coarse)'), nha = N.standalone === true || touch && mm('(display-mode: fullscreen)');
  const vao = E.requestFullscreen || E.webkitRequestFullscreen, ra = D.exitFullscreen || D.webkitExitFullscreen, dang = () => !!(D.fullscreenElement || D.webkitFullscreenElement), duoc = !!vao && !!(D.fullscreenEnabled ?? D.webkitFullscreenEnabled);
  const TRANG = /github\.io$/.test(location.hostname) ? location.href.split('#')[0] : 'https://nguyenminhduc110905-cmd.github.io/king-v-n-l-m/', khung = (() => { try { return self !== top; } catch { return true; } })();
  const X = G.toan = { dang, duoc };

  /* ---------- hai nút: trang đầu và Cài đặt ---------- */
  const NUT = ['tTo', 'sTo'], ve = () => { const o = dang(); for (const i of NUT) { $(i).innerHTML = icon(o ? 'thu' : 'toan'); $(i).setAttribute('aria-label', o ? 'Thoát toàn màn hình' : 'Toàn màn hình'); $(i).hidden = nha; } };
  for (const e of ['fullscreenchange', 'webkitfullscreenchange']) D.addEventListener(e, () => { ve(); G.resize?.(); setTimeout(() => G.resize?.(), 300); });

  X.bam = async () => {
    if (dang()) { try { await ra.call(D); } catch { } return; }
    if (duoc) {
      try { await vao.call(E, { navigationUI: 'hide' }); } catch { }
      for (let i = 0; i < 6 && !dang(); i++) await new Promise(r => setTimeout(r, 80));
      if (dang()) { if (touch) try { await screen.orientation.lock('landscape'); } catch { } return; }
    }
    huong();
  };
  for (const i of NUT) UI.click(i, X.bam);

  /* ---------- bảng chỉ dẫn ---------- */
  /* iPhone giữ kho lưu của bản trên Màn hình chính tách khỏi Safari: gửi màn chơi theo địa chỉ, trang đầu (index.html) nhận lại. Không gửi mật khẩu. */
  const mang = () => { if (khung) return; try { const o = {}; for (const k of ['save', 'tien', 'o', 'best', 'set', 'seen']) { const v = localStorage.getItem('vvl-' + k); if (v) o[k] = v; } if (!o.save && !o.tien) return; const s = btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); if (s.length < 40000) history.replaceState(null, '', '#luu=' + s); } catch { } };
  const thoi = () => { if (/^#luu=/.test(location.hash)) try { history.replaceState(null, '', location.pathname + location.search); } catch { } };
  const huong = () => {
    const app = iph && (!/Safari\//.test(ua) || /FBAN|FBAV|Zalo|Instagram|Line\/|TikTok|musical_ly|BytedanceWebview/i.test(ua)), moi = +(/Version\/(\d+)/.exec(ua) || [])[1] >= 26;
    const buoc = iph && !khung ? [...(app ? [['laban', 'Mở trang này bằng Safari']] : []), ['chiase', moi && !app ? 'Chạm ••• rồi Chia sẻ' : 'Chạm nút Chia sẻ'], ['them', 'Chọn Thêm vào MH chính'], ['', 'Mở game từ biểu tượng mới']] : [];
    $('toP').textContent = buoc.length ? 'iPhone chỉ cho chơi kín màn hình khi mở từ Màn hình chính.' : khung ? 'Khung này không cho phóng to. Mở trang riêng của game rồi bấm lại nút này.' : 'Trình duyệt này không cho phóng to. Hãy mở bằng Chrome hoặc Safari.';
    $('toL').innerHTML = buoc.map(([i, t]) => `<li><i>${i ? icon(i) : '<img src="img/icon-180.png" alt="" width="44" height="44">'}</i><span>${t}</span></li>`).join(''); $('toL').hidden = !buoc.length; $('toA').hidden = !khung; $('toA').href = TRANG;
    if (buoc.length) mang(); G.luu.mo('toan');
  };
  new MutationObserver(() => { if (!$('toan').classList.contains('show')) thoi(); }).observe($('toan'), { attributes: true, attributeFilter: ['class'] });
  ve();
}
