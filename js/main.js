'use strict';
/* Khởi động, vòng lặp khung hình (tối đa 60 FPS), máy quay, tự chỉnh độ nét theo máy */
{
  const $ = id => document.getElementById(id), { damp, clamp } = G, calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let R, scene, cam, w = 0, h = 0, pr = 1, titleA = 0, lost = false, dirty = 3, fk = 0, fov = 60, fovSet = 0, fc = 0;
  const wide = () => { const B = GM.boss; if (!B || B.off || B.death || !B.d) return 0; const q = G.hyp(B.x - P.x, B.z - P.z); return B.k === 'dragon' ? B.air ? 0 : 8 * clamp((14 - q) / 5) : B.d.h > 3.5 ? 6 * clamp((10 - q) / 4) : 0; }; /* trùm to đứng sát thì mở rộng góc nhìn */
  const maxPr = () => Math.min(devicePixelRatio || 1, G.Q.pr, G.dot(G.Q)), base = () => { const a = w / h; return clamp((a < 1 ? 74 : a > 1.9 ? 56 : 62) + G.set.fov, 45, 100); };
  const tall = f => w < h ? Math.min(82, f * 1.32) : f, want = () => GM.state === 'story' ? tall(G.story.fov) : G.lerp(base() + fk, tall(G.cine.fov), G.cine.k), lens = () => { cam.aspect = w / h; cam.fov = fov = want(); fovSet = fov; cam.updateProjectionMatrix(); FX.scale.value = h * pr / (2 * Math.tan(cam.fov * Math.PI / 360)); };
  const size = G.resize = () => { // điện thoại dựng dọc thì xoay khung game 90 độ: luôn chơi ngang
    const f = fitGame(); w = f.w; h = f.h; G.rot = f.rot; G.fitBox(); if (!w || !h) return; if (!R || !FX.nums) return; R.setPixelRatio(pr); R.setSize(w, h, false); const a = w / h; VM.cam.aspect = a; VM.cam.fov = a < 1 ? 62 : 48; VM.cam.updateProjectionMatrix(); lens(); dirty = 2; };
  const fail = e => { $('loadt').textContent = 'Máy không mở được đồ hoạ 3D. Hãy cập nhật iOS hoặc thử trình duyệt khác.'; $('bar').hidden = true; console.error(e); };
  G.setTier = t => { if (t === undefined) return; G.tier = t; G.Q = { ...G.TIER[t] }; W.quality(); pr = maxPr(); AD.n = AD.t = AD.sl = AD.bad = 0; AD.lock = AD.lk = AD.tr = AD.eco = AD.half = G.eco = 0; size(); jump = true; };

  let jump = true, px = 0, pz = 0; // máy quay vừa nhảy chỗ: dựng lại cỏ, cây và bóng ngay
  addEventListener('resize', size); size();
  const boot = async () => {
    if (!window.THREE) return fail('three'); const cv = $('view');
    try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: G.tier > 0 || (devicePixelRatio || 1) < 2, powerPreference: 'high-performance', stencil: false }); } catch (e) { return fail(e); }
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.autoClear = false; pr = maxPr(); past();
    scene = GM.scene = new THREE.Scene(); scene.matrixAutoUpdate = false; scene.updateMatrixWorld = function () { const c = this.children; for (let i = 0; i < c.length; i++) if (c[i].visible) c[i].updateMatrixWorld(!c[i].matrixAutoUpdate); }; /* vật thể đang ẩn thì khỏi tính vị trí */ cam = new THREE.PerspectiveCamera(60, 1, .1, 1500); cam.rotation.order = 'YXZ'; GM.cam = cam;
    try { await Promise.race([Promise.all(['600 30px "Grenze Gotisch"', '500 16px Grenze'].map(f => document.fonts.load(f, 'Văn Lâm ệ'))), new Promise(r => setTimeout(r, 2500))]); } catch { }
    const nv = G.loadNV(); const steps = [...G.texSteps, () => { W.initHeights(); W.initMask(); }, () => { W.initLights(scene); W.buildSky(scene); }, () => W.buildTown(scene), () => { W.buildTerrain(scene); W.buildWater(scene); }, () => W.buildGrass(scene), () => W.buildTrees(scene), () => W.bakeTrees(R), () => nv, () => { FX.init(scene); G.life.init(scene); }, () => G.dragon.init(scene), () => VM.init(R), () => { G.excal.init(scene); G.story.init(scene); G.arts.init(scene); G.tram.init(scene); G.kysi.init(scene); G.anh.init(scene); G.vuc.init(scene); G.mini.init(scene); G.giap.init(scene); G.phys.init(scene); G.fin.init(scene); G.shade.init(scene); G.don.init(scene); G.kho.init(scene); G.ho.init(scene); G.camp.init(scene); }, () => { GM.reset(); size(); }];
    try { for (let i = 0; i < steps.length; i++) { await steps[i](); $('bar').firstElementChild.style.transform = `scaleX(${(i + 1) / steps.length})`; await new Promise(r => setTimeout(r)); } } catch (e) { return fail(e); }
    addEventListener('orientationchange', () => { size(); setTimeout(size, 350); }); visualViewport?.addEventListener('resize', size); GM.D = []; $('load').hidden = true; $('menu').hidden = false; cont(); SND.preload(); warm();
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; G.ui.pause(true); }); cv.addEventListener('webglcontextrestored', () => { lost = false; W.bakeTrees(R); VM.rebake(); G.kho.env(); jump = true; dirty = 3; });
    const hot = window.claude?.hot; hot?.snapshot?.(() => ['title', 'dead', 'story', 'fin'].includes(GM.state) || !(G.camp.ch >= 1) || G.camp.over ? {} : GM.snap()); const back = d => { if (d && d.v === 2 && d.ch >= 1) { gate(() => { off(); G.camp.resume(d); }); } }; hot?.ready ? hot.ready(back) : back(hot?.data); requestAnimationFrame(loop);
  };
  /* vẽ thử mọi thứ một lần vào góc màn hình 8x8 điểm ảnh lúc còn màn chờ: chương trình tô bóng, hình khối, ảnh và cả lượt vẽ bóng đều nằm sẵn
     trong máy, lần đầu gặp quỷ, rồng, kĩ năng, cảnh phim không bị khựng */
  const wide1 = (S, B) => S.traverse(o => { /* cho hiện hẳn để vẽ thử, kể cả đám đông đang có 0 người; nhớ lại để trả về y như cũ */
    B.push([o, 'visible', o.visible], [o, 'frustumCulled', o.frustumCulled]); o.visible = true; o.frustumCulled = false; const g = o.geometry; if (o.isInstancedMesh && !o.count) { B.push([o, 'count', 0]); o.count = 1; }
    if (g) { if (g.isInstancedBufferGeometry && g.instanceCount === 0) { B.push([g, 'instanceCount', 0]); g.instanceCount = 1; } if (g.drawRange.count === 0) { B.push([g.drawRange, 'count', 0]); g.drawRange.count = 3; } } });
  /* menu hiện ngay khi dựng xong bản đồ; phần còn lại nạp từng lát nhỏ trong lúc người chơi xem trang đầu. Bấm chơi sớm thì dồn hết sức nạp nốt rồi vào */
  const WM = { ok: 0, p: 0, f: null }, nap = () => new Promise(r => setTimeout(r, WM.f ? 0 : 20)), bar = k => { $('bar').firstElementChild.style.transform = `scaleX(${k})`; };
  const gate = f => { if (WM.ok) return f(); const n = !WM.f; WM.f = f; if (n) { $('menu').hidden = true; $('load').hidden = false; bar(WM.p); G.ui.show('title'); } };
  const slice = async (S, C, L, sh, from, to) => {
    for (let i = 0, n = 6; i < L.length;) {
      const t = performance.now(), B = [], q = L.slice(i, i += n); for (const o of L) { B.push([o, 'visible', o.visible]); o.visible = false; } if (sh) G.dragon.show(); for (const o of q) wide1(o, B);
      R.setViewport(0, 0, 8, 8); try { if (sh) for (const o of q) R.compile(o, C, S); R.shadowMap.needsUpdate = sh; R.render(S, C); } finally { for (let k = B.length; k--;) B[k][0][B[k][1]] = B[k][2]; if (sh) G.dragon.hide(); R.setViewport(0, 0, w, h); }
      const ms = performance.now() - t, m = WM.f ? 120 : 24; n = ms > m * 1.6 ? Math.max(1, n >> 1) : ms < m * .6 ? Math.min(60, n * 2) : n; WM.p = G.lerp(from, to, i / L.length); if (WM.f) bar(WM.p); await nap();
    }
  };
  const warm = async () => {
    try { cam.updateMatrixWorld(); const solid = S => S.children.filter(o => !o.isLight && o !== W.sun.target); await slice(scene, cam, solid(scene), true, 0, .86); await slice(VM.scene, VM.cam, solid(VM.scene), false, .86, .98); draw(.016); await nap(); draw(.016); } catch (e) { console.error(e); }
    WM.ok = 1; WM.p = 1; const f = WM.f; WM.f = null; jump = true; if (f) { $('load').hidden = true; $('menu').hidden = false; f(); } };
  const cont = () => { $('cont').hidden = !GM.saved(); };
  const off = () => { G.kho.close(1); for (const i of ['title', 'dead', 'pause', 'settings', 'fin', 'camp', 'loot', 'story', 'muc', 'danh', 'dsc', 'olu', 'ttin']) G.ui.show(i, false); G.input.clear(); GM.jump(); };
  const home = () => { GM.save(); G.camp.stop(); off(); G.ui.show('hud', false); GM.fresh(); GM.state = 'title'; SND.release(); cont(); G.ui.show('title'); };
  const tale = (cb, kind) => { off(); G.ui.show('hud', false); G.camp.stop(); G.story.play(cb, kind); }; GM.jump = () => { jump = true; };
  GM.vao = { gate: f => gate(f), off, tale };
  const on = (id, f) => G.ui.click(id, () => { SND.start(); f(); });
  on('play', () => G.ui.muc(() => gate(() => tale(() => G.camp.fresh())))); on('cont', () => gate(() => { const s = GM.saved(); off(); s ? G.camp.resume(s) : G.camp.fresh(); })); on('again', () => { off(); G.camp.retry(); }); on('skip', () => G.story.end()); on('reStory', () => { G.ui.settings(false); gate(() => tale(home)); }); on('fNew', () => G.ui.muc(() => { off(); G.camp.fresh(); })); for (const i of ['dHome', 'pHome', 'fHome']) on(i, home); document.addEventListener('pointerdown', () => { SND.start(); }, { capture: true });

  let pyaw = 0, ppitch = 0, shade = 1, shT = 0, roll = 0, shd = 1, land = 0;
  /* đèn điểm: mỗi đèn giữ nguyên một nguồn sáng, đổi nguồn thì tắt dần rồi sáng dần, không nhảy */
  const cand = Array.from({ length: 48 }, () => ({})), slot = [{ src: null, k: 0 }, { src: null, k: 0 }]; let nC = 0, cx = 0, cz = 0;
  const lamp = (src, x, y, z, I, r, g, b, w = 1, far = 30) => { const d = G.hyp(x - cx, z - cz); if (d > far || nC >= 48 || I <= .05) return 0; const q = cand[nC++]; q.f = 0; q.src = src; q.x = x; q.y = y; q.z = z; q.I = I * (1 - G.ss(far * .7, far, d)); q.r = r; q.g = g; q.b = b; q.s = d / w; return 1; };
  const lights = dt => {
    const n = G.U.night.value, st = GM.state, M = G.cine; nC = 0; const T = M.k > .5 ? M.l : cam.position; cx = T.x; cz = T.z; for (const t of W.torches) if (!t.lamp) lamp(t, t.x, t.y, t.z, (6 + 40 * n) * t.s, 1, .56, .24, t.s, 26);
    for (const s of GM.shots) if (!s.w) lamp(s, s.x, s.y, s.z, 32, ...(s.c || LC), 2.4, 24); for (const f of GM.fires) if (!(f.wait > 0)) lamp(f, f.x, (f.y ?? 0) + 1.3, f.z, (f.i || 30) * Math.min(1, f.t), ...(f.c || LC), 1.1); const B = GM.boss; if (B && !B.off && (B.id === 'lord' || B.id === 'grumak')) lamp(B, B.x, B.y + 3.2, B.z, 60, 1, B.t2 ? .16 : .4, B.t2 ? .1 : .16, 6); if (B && B.id === 'morgath') lamp(B, B.x, B.y + 3, B.z, 60, .6, .35, 1, 6); G.mini.lamps(lamp); G.ho.lamps(lamp);
    { const q = G.anh.lit(); if (q) lamp(G.anh, P.x, P.y + 2.5, P.z, q[0] * (.5 + n), q[1], q[2], q[3], 1.6); } { const q = G.tram.lit(); if (q) lamp(...q, 40); if (P.cg && P.cg.id === 'tram' && P.cg.on) { const k = VM.hk || 0, a = P.yaw; lamp(P, P.x - Math.sin(a) * .9, P.y + 2, P.z - Math.cos(a) * .9, (5 + 34 * k) * (.45 + .55 * n), 1, .84, .52, 2); } } /* Thánh Quang Trảm */ const X = G.excal.lit(); if (X) lamp(G.excal, X[1], X[2], X[3], X[4], X[5], X[6], X[7], 30, 60); { const q = FX.sk; if (q.I > 4 && lamp(FX, q.x, q.y + 2.2, q.z, q.I, .74, .84, 1, 28, 70)) cand[nC - 1].f = 1; } /* ánh chớp chỗ sét đánh */ if (G.dragon.on && G.dragon.mouthPos) { const e = G.dragon.cur, b = e ? e.br || 0 : 0; if (b > .1) { const m = G.dragon.mouthPos; lamp(G.dragon, m.x, m.y - .6, m.z, 120 * b, 1, .45, .16, 20, 60); } }
    { /* lửa hắt lên Mordath khi hắn còn ngồi trên ngai */ const k = G.camp.king; if (k && st !== 'story') lamp(k, k.x + Math.sin(k.yaw + .45) * 3, k.y + 3.3, k.z + Math.cos(k.yaw + .45) * 3, 34, 1, .56, .32, 7, 40); } { const q = st === 'story' && G.story.lamp; if (q) lamp(G.story, q[0], q[1], q[2], q[3], q[4], q[5], q[6], 4, 60); } /* đèn riêng của từng cảnh phim */ if (GM.pal > 0) lamp(GM.K, P.x, P.y + 3.4, P.z, 16 + 14 * n, 1, .8, .45, 1.6); if (M.k > .5 && st !== 'story') { /* đèn phụ của đạo diễn: soi nhẹ mặt nhân vật lúc trời tối */ const q = M.p; lamp(M, G.lerp(q.x, M.l.x, .25), q.y + .9, G.lerp(q.z, M.l.z, .25), (4 + 15 * n) * (1 - .8 * W.dark * W.dark), .9, .92, 1, 3); }
    W.pl.forEach((p, i) => {
      const s = slot[i], o = slot[1 - i]; let c = null, b = null; for (let k = 0; k < nC; k++) { const q = cand[k]; if (q.src === s.src) c = q; else if ((W.pl.length < 2 || q.src !== o.src) && (!b || q.s < b.s)) b = q; }
      if (s.src && (!c || b && b.s < c.s * .62 - .5)) { s.k -= b && b.f ? 1 : dt * 5; if (s.k <= 0) { s.k = 0; s.src = null; c = null; } } else if (c) s.k = Math.min(1, s.k + dt * 4); if (!s.src && b) { s.src = b.src; c = b; s.k = b.f ? 1 : 0; }
      if (c) { p.position.set(c.x, c.y, c.z); p.color.setRGB(c.r, c.g, c.b); s.I = c.I; } p.intensity = s.src ? (s.I || 0) * s.k * (.98 + Math.sin(GM.time * 5 + i * 2) * .02) : 0;
    });
  }, LC = [1, .45, .14];
  const eye = dt => {
    const st = GM.state; if (st === 'title') { titleA += dt * .035; cam.position.set(Math.sin(titleA) * 26, W.ground(0, 0) + 9, 16 + Math.cos(titleA) * 14); cam.lookAt(0, 12, -40); return; }
    if (st === 'story') { const S = G.story, k = calm ? 0 : (S.shake || 0), t = GM.time * 30; cam.position.copy(S.cam); cam.position.y = Math.max(cam.position.y, W.ground(S.cam.x, S.cam.z) + .5); cam.lookAt(S.at); cam.position.x += Math.sin(t * 1.3) * k; cam.position.y += Math.sin(t * 1.7) * k; return; }
    const I = G.input, M = G.cine; if (st === 'play') { /* ngón tay gửi về không đều nhịp: dàn ra vài khung hình cho máy quay lia êm */ const q = 1 - Math.exp(-rdt * 48), x = I.dx * q, y = I.dy * q; I.dx -= x; I.dy -= y; P.yaw -= x; if (P.tl) GM.sweep(-x, rdt); P.pitch = clamp(P.pitch - y, -1.25, 1.2); } else I.dx = I.dy = 0; const s = calm || !G.set.shake ? 0 : GM.shake * GM.shake, t = GM.time * 30, bob = calm ? 0 : 1, de = P.dead ? clamp(P.dead) : 0, mv = clamp((P.speed || 0) / 5), rd = P.ride || 0, dg = P.dodge > 0 ? Math.sin(clamp(P.dodge / (P.dT || .44)) * Math.PI) : 0; roll = damp(roll, -I.move.x * .014 - (P.dodge > 0 ? Math.sign(I.move.x) * .035 : 0), 9, dt); land = damp(land, 0, 9, dt);
    const c = GM.cv || (GM.cv = [0, 0, 0]), w_ = GM.cw || (GM.cw = [0, 0, 0]); for (let i = 0; i < 3; i++) { /* giật máy quay theo đòn: lò xo tắt nhanh, không rung lắc */ w_[i] = damp(w_[i], c[i], 34, dt); c[i] = damp(c[i], 0, 9.5, dt); } const sb = Math.sin(P.bob), cb = .5 + .5 * Math.cos(P.bob * 2 - .45), /* nhún tròn đều, không gãy góc ở đỉnh */ k = calm || !G.set.shake ? 0 : 1, rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw), sw = sb * .018 * bob * mv * (1 - rd);
    const q0 = VM.cp[0] * k, q1 = VM.cp[1] * k, q2 = VM.cp[2] * k; cam.position.set(P.x + rx * (sw + q0) + rz * q2 + Math.sin(t * 1.3) * s * .1, P.y + (P.lift || 0) + q1 + 1.68 + rd * .82 - cb * (.03 + rd * .06) * bob * mv + Math.sin(t * 1.7) * s * .1 - de * 1.25 - dg * .24 - G.shade.k * .34, P.z + rz * (sw + q0) - rx * q2); cam.rotation.set(P.pitch + (st === 'play' ? VM.bre * .0022 * k * (1 - rd) : 0) + Math.sin(t) * s * .03 + Math.sin(P.bob * 2) * rd * .008 * bob * mv + (w_[0] + VM.cx[0]) * k, P.yaw + Math.cos(t * .9) * s * .03 + (w_[1] + VM.cx[1]) * k, roll - G.shade.r * .2 + de * .9 + (w_[2] + VM.cx[2]) * k + sb * .003 * bob * mv);
    M.apply(cam, s); if (G.QK.on) cam.position.y += G.QK.h(cam.position.x, cam.position.z); /* máy quay cưỡi theo sóng đất */
  };
  const draw = dt => {
    const st = GM.state, U = G.U, tl = st === 'story', M = G.cine; eye(dt); { const sp = clamp(((P.speed || 0) - 3.9) / 2.2); fk = damp(fk, st === 'play' && !calm ? (P.dodge > 0 ? 6 : 0) + G.shade.k * 15 + (P.ride > .5 ? clamp((P.speed || 0) / 11) * 11 : sp * 5) + (P.haste > 0 ? 6 : 0) - (P.charge || 0) * 4 + (GM.fp || 0) + wide() : 0, 9, dt); GM.fp = damp(GM.fp || 0, 0, 7, dt); } fov = want(); if (Math.abs(fov - fovSet) > .03) lens();
    cam.updateMatrixWorld(); const x = cam.position.x, z = cam.position.z; if (G.hyp(x - px, z - pz) > 7) jump = true; px = x; pz = z; W.updateGrass(x, z, jump); W.updateTrees(x, z, jump);
    U.cam.value.copy(cam.position); { /* lúa rạp quanh sân đấu và quanh nhân vật đang được quay, cho dễ nhìn */ const c = U.cut.value, L = GM.leash, q = U.sub.value, on = M.k > .4 && !tl ? 1 : 0; if (L) { c.x = L.x; c.y = L.z; c.z = L.r + 4; } c.w = damp(c.w, L ? .8 : 0, 1.6, dt); if (on) { q.x = M.l.x; q.y = M.l.z; } q.z = M.q >= 1 ? on : damp(q.z, on, 5, dt); } /* tâm vùng bóng: trước mặt người chơi, hoặc quanh nhân vật đang được quay */ const f = tl ? 0 : G.Q.sR * .55 * (1 - M.k), yaw = tl || M.k > .98 ? 0 : P.yaw; SP_.x = G.lerp(x - Math.sin(yaw) * f, M.l.x, tl ? 0 : M.k); SP_.z = G.lerp(z - Math.cos(yaw) * f, M.l.z, tl ? 0 : M.k); SP_.y = W.ground(SP_.x, SP_.z); if (jump || fc % (G.Q.se + (tl || M.k > .02 || G.guess > 1 || GM.N.length || GM.D.some(e => !e.off && G.hyp(e.x - x, e.z - z) < 30) ? 0 : 1)) === 0) /* đi đường vắng thì bóng cây, bóng nhà vẽ lại thưa hơn */ { W.followSun(SP_); R.shadowMap.needsUpdate = true; } fc++; jump = false; lights(dt); FX.update(dt, cam, w, h); G.life.bubbles(dt, cam, w, h); G.ui.mark(cam, w, h);
    /* three.js chỉ nạp lại vị trí nhân vật một lần cho mỗi số khung; khung có vẽ bóng dùng mất số của khung kế tiếp nên phải tự tăng, nếu không nhân vật trễ một khung */ R.info.render.frame++; R.clear(); R.render(scene, cam); if (st !== 'title' && !tl) { arm(dt); if (VM.draw > .01 && M.k < (P.mount > .5 ? .06 : .3) && !VM.hide) { R.clearDepth(); R.shadowMap.needsUpdate = false; R.render(VM.scene, VM.cam); } } pyaw = P.yaw; ppitch = P.pitch; const b = tl ? Math.round((1 - (FX.fade ?? 1)) * 50) / 50 : 0; if (draw.b !== b) { draw.b = b; $('story').style.backgroundColor = `rgba(0,0,0,${b})`; }
  }, SP_ = { x: 0, y: 0, z: 0 };
  const arm = dt => { // hai tay cầm kiếm
      const U = G.U; if ((shT -= dt) <= 0) { shT = .2; let k = 1; const d = U.sunDir.value; for (let i = 1; i < 9; i++) { if (d.y * i * 1.6 < 6 && W.collide({ x: P.x + d.x * i * 1.6, z: P.z + d.z * i * 1.6 }, .05)) { k = .25; break; } } shd = k; } shade = damp(shade, shd, 5, dt); const dy = G.angd(pyaw, P.yaw), dp = P.pitch - ppitch;
      { /* tay hạ xuống khi máy quay rời mắt, giơ lại khi trở về */ const M = G.cine, up = !M.to && M.q < .34 && !VM.hide; VM.draw = up ? Math.min(1, VM.draw + dt * 2.3) : Math.max(0, VM.draw - dt * 5); } G.shade.update(dt / Math.max(.03, GM.ts)); G.don.update(dt / Math.max(.03, GM.ts)); G.day.update(dt / Math.max(.01, GM.ts)); G.loi.update(dt / Math.max(.03, GM.ts)); VM.update(P.ev ? dt / Math.max(.03, GM.ts) : dt, cam, { raw: dt / Math.max(.03, GM.ts), sprint: P.sprint * (P.mount ? 0 : 1), strafe: G.input.move.x * (GM.state === 'play' ? 1 : 0), land, bob: P.bob, moving: calm ? 0 : clamp((P.speed || 0) / 5), dyaw: dt ? dy / dt * .02 : 0, dpitch: dt ? -dp / dt * .02 : 0, block: P.block, charge: P.charge || 0, dead: P.dead, holy: P.holy > 0, shade, ride: P.mount > 0 });
  };

  /* tự chỉnh theo máy: nóng hoặc yếu thì hạ nét dần, rồi tới mức siêu nhẹ, cuối cùng mới khoá nhịp đều 30; rảnh thì nâng lại. Nâng mà hụt thì lần sau chờ lâu gấp đôi, khỏi nhấp nhô mãi */
  const AD = { t: 0, n: 0, sl: 0, bad: 0, good: 0, lock: 0, was: 0, wait: 14, up: 99, eco: 0, half: 0, hw: 20, hn: 0 }, NET = 'vvl-net';
  const keep = () => { try { localStorage.setItem(NET, JSON.stringify({ p: +pr.toFixed(2), g: G.guess })); } catch { } }; /* lần sau mở game vào thẳng độ nét hợp máy, khỏi giật mấy giây đầu */
  const past = () => { if (G.set.q !== 'auto') return; try { const q = JSON.parse(localStorage.getItem(NET) || 'null'); if (q && q.g === G.guess && q.p > .3) pr = clamp(q.p * 1.08, G.Q.min, maxPr()); } catch { } };
  const light = () => { AD.eco = 1; const q = G.Q; G.Q = { ...q, grass: q.grass * .6, gR: Math.min(q.gR, 16), sR: Math.min(q.sR, 28), sh: Math.min(q.sh, 768), se: q.se + 1, tree: Math.min(q.tree, 36), crowd: Math.min(q.crowd, 8) }; G.eco = 1; W.quality(); jump = true; }; /* siêu nhẹ: cỏ thưa và gần hơn, bóng nhỏ hơn, cây xa chuyển sang ảnh sớm hơn */
  const adapt = ms => {
    if (ms > 200) return; const F = AD.half ? 33.33 : 16.67; AD.t += ms; if (ms > F * 1.38) AD.sl++; if (++AD.n < (AD.half ? 24 : 45)) return; const a = AD.t / AD.n, sl = AD.sl, n = AD.n; AD.t = AD.n = AD.sl = 0; G.ms = a; if (G.set.q !== 'auto') return; AD.up++;
    if (AD.half) { /* đang khoá 30: hết hạn chờ thì thử lại 60 */ if (a > 37 && pr > G.Q.min + .01) { pr = Math.max(G.Q.min, pr * .9); size(); } if (++AD.hn >= AD.hw) { AD.half = 0; AD.hn = 0; AD.up = 0; AD.bad = 0; AD.was = 0; AD.lock = 0; } return; }
    if (a > 19 || sl > 5) { /* trễ nhịp hơn 5 khung trong 45 khung: hạ tải ngay, đừng để giật kéo dài */ AD.good = 0; if (AD.up < 8) { AD.wait = Math.min(170, AD.wait * 2); AD.up = 99; } if (AD.lock > 0) { AD.lock--; return; }
      const even = a > 31 && a < 36 && sl > n * .9; /* đều tăm tắp 30: máy đang tiết kiệm pin, không phải game nặng */
      if (AD.was && a > AD.was * .93 && AD.bad >= 3 && even) { /* hạ nét không giúp gì: thử mức siêu nhẹ một lần, vẫn thế thì trả lại nét và mọi thứ như cũ, thưa dần các lần thử */
        if (!G.tier && !AD.eco && !AD.tr) { AD.tr = 1; light(); return; } if (AD.eco && AD.tr === 1) { AD.tr = 2; AD.eco = G.eco = 0; G.Q = { ...G.TIER[G.tier] }; W.quality(); jump = true; } pr = maxPr(); AD.bad = 0; AD.was = 0; AD.lock = AD.lk = Math.min(400, (AD.lk || 20) * 2); size(); return; }
      AD.was = a; AD.bad++; if (pr > G.Q.min + .01) { pr = Math.max(G.Q.min, pr * .87); size(); keep(); }
      else if (G.tier > 0) { G.tier--; const q = pr; G.Q = { ...G.TIER[G.tier] }; W.quality(); pr = Math.min(q, maxPr()); size(); jump = true; } else if (!AD.eco) light();
      else if (a > 23.5 && !even) { /* hết cách mà vẫn dưới 43 hình một giây: 30 đều êm mắt hơn là nhảy qua nhảy lại */ AD.half = 1; AD.hn = 0; AD.bad = 0; if (AD.hs) AD.hw = Math.min(160, AD.hw * 2); AD.hs = 1; pr = Math.min(maxPr(), Math.max(pr, 1)); size(); } else { AD.bad = 0; AD.was = 0; AD.lock = 12; } }
    else { AD.bad = 0; AD.was = 0; if (a < 17.3 && pr < maxPr() - .01 && ++AD.good > AD.wait) { AD.good = 0; AD.up = 0; pr = Math.min(maxPr(), pr * 1.07); size(); keep(); } }
  };
  const still = () => { const s = GM.state; return s === 'pause' || s === 'level' || s === 'fin'; };
  let rdt = 1 / 60;
  const step = raw => { rdt = raw;
    const st = GM.state; if (still()) { SND.update(raw, G.U.night.value); return 0; } const dt = GM.scale(Math.min(raw, .05)); GM.shake = Math.max(0, GM.shake - raw * 2.2); G.U.time.value += dt; FX.frame(); for (const f of G.updaters) f(dt);
    if (st === 'story') { GM.time += dt; G.story.update(raw, dt); if (GM.state !== 'story') return dt; } else { if (P.dead) P.dead += dt * .8; GM.update(dt); }
    G.cine.update(raw); G.life.update(dt); G.life.draw(); if (st !== 'story') G.ui.hud(raw); G.ui.clock(raw); SND.update(raw, G.U.night.value); return dt;
  };
  let last = 0, next = 0, fn = 0, ft = 0, was = '';
  const loop = t => { // chặn ở 60 khung mỗi giây, kể cả màn hình 120 Hz
    requestAnimationFrame(loop); if (t < next - 2.5) return; next = Math.max(next + (AD.half ? 33.333 : 16.667), t); const ms = t - last || 16, nv = Math.round(ms / 16.667), raw = nv > 0 && nv < 4 && Math.abs(ms - nv * 16.667) < 4 ? nv / 60 : Math.min(.1, ms / 1000); /* đồng hồ trình duyệt làm tròn từng mili giây: nắn về đúng nhịp màn hình cho chuyển động đều */ last = t; const st = GM.state; if (lost) return; if (st !== was) { was = st; dirty = 2; AD.t = AD.n = AD.sl = 0; }
    if (G.set.fps && ++fn && t - ft > 500) { $('fps').textContent = Math.round(fn * 1000 / (t - ft)); fn = 0; ft = t; }
    if (st === 'title') { SND.update(raw, 0); return; } // trang đầu che kín: không vẽ 3D cho đỡ nóng máy
    if (still()) { SND.update(raw, G.U.night.value); if (G.kho.on) { G.kho.draw(raw, R, w, h); dirty = 2; } else if (dirty > 0) { dirty--; draw(0); } return; } adapt(ms); draw(step(raw)); dirty = 0;
  };
  G.debug = { step, arm, eye, sim(d) { const q = step(d); if (GM.state !== 'story') arm(q); eye(q); cam.updateMatrixWorld(); FX.update(q, cam, w, h); G.life.bubbles(q, cam, w, h); }, draw: (d = .016) => G.kho.on ? G.kho.draw(d, R, w, h) : draw(d), info: () => R.info, R: () => R, tale, home, lights, gate, AD, adapt, get pr() { return pr; }, set jump(v) { jump = v; } }; boot();
}
