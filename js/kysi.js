'use strict';
/* Kỵ sĩ trắng: ngựa trắng mặc giáp lao ra từ quầng sáng, hiệp sĩ nhảy lên lưng ngựa, mọc cánh và đổi kiếm lấy giáo trong 75 giây.
   Trên lưng ngựa: sát thương gấp 5, tầm đánh gấp 5, mỗi nhát giáo phóng thêm một mũi kiếm khí. Giữ nút chém: hiệp sĩ xuống ngựa ngay, sóng ánh sáng lan ra làm choáng mọi kẻ địch trong 200 m. */
{
  const { rnd: R, clamp, lerp, damp, ss, pick, angd } = G, P = G.player, Q = G.cine, H = G.hyp, PI = Math.PI, V3 = THREE.Vector3;
  const S = (n, a, g, v) => SND.play(n, a, g, v), gy = (x, z) => W.ground(x, z), sin = Math.sin, cos = Math.cos;
  const K = G.kysi = { T: 75, rc: 0, t: 0, h: null, st: 0, up: 0, ln: 0, w: 0, seen: 0, x5: 5 }; /* st: 0 không quay phim, 1 ngựa đang tới, 2 đã ngồi trên ngựa */
  const WHITE = [1.3, 1.29, 1.27], PALE = [1, .95, .82], FE = [[1, 1, 1], [1, .97, .88], [1, .9, .66]];
  let wing, lance, uO, uF;

  /* ---------- dựng hình ---------- */
  /* lá cờ trên ngọn giáo: đứng yên thì rủ xuống, chạy hay đâm thì bay ngược lại phía sau. w: gió cho sẵn (góc nhìn thứ nhất), không có thì tự đo theo đường đi của ngọn giáo */
  const F1 = new V3(), F2 = new V3(), Fq = new THREE.Quaternion();
  K.co = (g, dt, w) => {
    const c = g.userData.co; if (!c) return; c.t += dt; F1.set(0, c.y0, 0).applyQuaternion(g.quaternion).add(g.position);
    if (w) F2.set(w[0], w[1], w[2]); else if (c.o && dt > .001) { F2.copy(F1).sub(c.o).divideScalar(-dt); if (F2.lengthSq() > 2500) F2.set(0, 0, 0); } else F2.copy(c.v); c.o = (c.o || new V3()).copy(F1); if (dt > .001) c.v.lerp(F2, 1 - Math.exp(-7 * dt));
    const sp = Math.min(1, c.v.length() / 9), d = F2.copy(c.v).multiplyScalar(.13); d.y = clamp(d.y, -1, 1) - 1; d.x += sin(c.t * .9) * .1 + .07; d.z += sin(c.t * .7 + 1) * .08; d.normalize().applyQuaternion(Fq.copy(g.quaternion).invert());
    let h = Math.hypot(d.x, d.z); if (h < .02) { d.x = c.h[0] * .02; d.z = c.h[2] * .02; h = .02; } const nx = d.x / h, nz = d.z / h; c.h[0] = nx; c.h[2] = nz; h = Math.max(.5, h); const dy = clamp(d.y, -.86, .86), k = 1 / Math.hypot(h, dy), A = c.m.geometry.attributes.position; /* giáo dựng đứng thì cờ vẫn xoè ra một nửa chứ không dán vào cán */
    for (let i = 0, j = 0; i <= c.n; i++) { const u = i / c.n, amp = (.022 + .055 * sp) * u, wv = sin(c.t * (4 + 11 * sp) - u * 5.5) * amp + sin(c.t * (2.6 + 6 * sp) - u * 9 + 1) * amp * .4; for (let q = 0; q < 3; q++, j++) { const uu = q === 1 ? Math.min(u, .7) : u, y = c.y0 - .36 * (.5 + (q / 2 - .5) * (1 - .3 * uu)), s = .72 * uu * k, o = .03 + s * h, b = wv * (1 + (q - 1) * .25); A.setXYZ(j, nx * o - nz * b, y + s * dy, nz * o + nx * b); } } A.needsUpdate = true; c.m.geometry.computeVertexNormals();
  };
  /* giáo: gốc ở chỗ tay nắm, mũi theo trục +y */
  K.mkLance = (steel, gold, shaft, red) => {
    const g = new THREE.Group(), add = (geo, m, x = 0, y = 0, z = 0, rx = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); g.add(o); return o; }, L = 3.1;
    add(G.sweep([[0, -.85, 0], [0, -.3, 0], [0, -.1, 0], [0, .1, 0], [0, .24, 0], [0, 1.2, 0], [0, 2.2, 0], [0, L, 0]], [.026, .03, .019, .019, .04, .034, .026, .016], 12), shaft);
    add(new THREE.ConeGeometry(.125, .2, 20, 1, true), steel, 0, .24, 0).rotation.x = 0; add(new THREE.TorusGeometry(.125, .008, 6, 24), gold, 0, .14, 0, PI / 2); add(new THREE.TorusGeometry(.044, .009, 6, 16), gold, 0, .35, 0, PI / 2);
    for (const y of [1.2, 2.2]) add(new THREE.TorusGeometry(y > 2 ? .028 : .036, .007, 6, 14), gold, 0, y, 0, PI / 2); add(new THREE.SphereGeometry(.036, 10, 8), gold, 0, -.87, 0);
    { const c = new THREE.ConeGeometry(.036, .34, 4); add(c, steel, 0, L + .16, 0); add(new THREE.CylinderGeometry(.022, .018, .1, 10), gold, 0, L - .03, 0); }
    /* cờ đuôi nheo đỏ: vải mềm chín hàng ba cột, K.co uốn lại mỗi khung hình */
    { const n = 8, f = new THREE.BufferGeometry(), ix = [], uv = []; for (let i = 0; i <= n; i++) { for (let c = 0; c < 3; c++) uv.push(i / n, c / 2); if (i < n) for (let c = 0; c < 2; c++) { const a = i * 3 + c; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } } const A = new THREE.BufferAttribute(new Float32Array(uv.length / 2 * 3), 3); A.setUsage(THREE.DynamicDrawUsage); f.setAttribute('position', A); f.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); f.setIndex(ix); const m = add(f, red); m.frustumCulled = false; g.userData.co = { m, n, y0: L - .26, v: new V3(), o: null, h: [0, 0, 1], t: 0 }; K.co(g, .016); }
    return g;
  };
  K.stripe = () => { const [c, x] = G.cv(64, 256); x.fillStyle = '#f2ede2'; x.fillRect(0, 0, 64, 256); x.fillStyle = '#a81c26'; for (let i = -1; i < 5; i++) { x.beginPath(); x.moveTo(0, i * 64); x.lineTo(64, i * 64 + 64); x.lineTo(64, i * 64 + 92); x.lineTo(0, i * 64 + 28); x.fill(); } const t = G.mkTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 2.2); return t; };
  K.init = scene => {
    const mat = (o, k, f) => G.lam({ vertexColors: false, ...o }, k, f), steel = mat({ color: 0xdfe5ec, emissive: 0x2a3038 }, 'ks1'), gold = mat({ color: 0xe0b454, emissive: 0x3a2808 }, 'ks1'), shaft = mat({ map: K.stripe(), emissive: 0x181410 }, 'ks2'), red = mat({ color: 0xb01c28, emissive: 0x2a0406, side: THREE.DoubleSide }, 'ks1');
    lance = K.lance = K.mkLance(steel, gold, shaft, red); lance.visible = false; lance.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } }); scene.add(lance);
    { /* đôi cánh: ba lớp lông vũ. x: dọc cánh, y: lên, z: ra sau */
      const p = [], n = [], a = [], ix = [], feather = (x, y, ang, L, w, d, k) => { const b = p.length / 3, ca = cos(ang), sa = sin(ang), N = 7; for (let i = 0; i <= N; i++) { const u = i / N, W_ = w * Math.sqrt(Math.max(0, sin(PI * Math.min(.985, .08 + u * .92)))) * (1 - u * .25); for (const s of [-1, 1]) { p.push(x + ca * L * u - sa * W_ * s, y + sa * L * u + ca * W_ * s, d + .05 * u * u * L + Math.abs(s) * .004); n.push(0, .25 * s, -1); a.push(clamp((x + ca * L * u) / 2.5), k * (.8 + .2 * u) - (s > 0 ? .06 : 0)); } if (i < N) { const q = b + i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } };
      const arm = u => [.08 + 1.35 * u - .2 * u * u, .62 * sin(u * 2.1)]; for (let i = 0; i < 15; i++) { const u = i / 14, [x, y] = arm(u); feather(x, y, lerp(-1.75, .1, u ** 1.25), lerp(.75, 1.55, ss(0, .75, u)), .095, .03, .97); } for (let i = 0; i < 13; i++) { const u = i / 12, [x, y] = arm(u * .97); feather(x, y + .02, lerp(-1.65, .02, u ** 1.2), lerp(.46, .86, u), .085, .015, .9); } for (let i = 0; i < 12; i++) { const u = i / 11, [x, y] = arm(u * .95); feather(x - .02, y + .06, lerp(-1.5, -.05, u), lerp(.26, .42, u), .075, 0, 1); }
      { const b = p.length / 3, m = 14; for (let i = 0; i <= m; i++) { const [x, y] = arm(i / m); for (const s of [0, 1]) { p.push(x, y + .1 - s * .13, -.02); n.push(0, .3, -1); a.push(clamp(x / 2.5), 1.02); } if (i < m) { const q = b + i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(a, 2)); g.setIndex(ix); uO = { value: 0 }; uF = { value: 0 };
      const m = mat({ color: 0xffffff, side: THREE.DoubleSide }, 'ksW', s => { s.uniforms.uO = uO; s.uniforms.uF = uF; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aS; varying vec2 vS; uniform float uO,uF;').replace('#include <begin_vertex>', `vec3 transformed=position; vS=aS; { float o=uO,sp=aS.x; transformed.x*=mix(.28,1.,o); transformed.y*=mix(.55,1.,o); float f=uF*(.3+.75*sp),c=cos(f),d=sin(f); transformed.xy=vec2(transformed.x*c-transformed.y*d,transformed.x*d+transformed.y*c); float b=(1.-o)*1.25+.32-uF*.16*sp,e=cos(b),h=sin(b); transformed.xz=vec2(transformed.x*e-transformed.z*h,transformed.x*h+transformed.z*e); }`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vS; uniform float uO;').replace('#include <opaque_fragment>', ' vec3 fe=mix(vec3(1.,.985,.95),vec3(1.,.86,.55),smoothstep(.55,1.,vS.x)*.55)*vS.y; outgoingLight=outgoingLight*.62*vS.y+fe*(.34+.5*(1.-uO));\n#include <opaque_fragment>'); });
      wing = [1, -1].map(s => { const o = new THREE.Mesh(g, m); o.scale.x = s; o.frustumCulled = false; o.castShadow = true; o.visible = false; o.matrixAutoUpdate = false; scene.add(o); return o; });
    }
  };

  /* ---------- khung toạ độ của ngựa: khớp với phần nhún và dựng vó trong bộ tô bóng ---------- */
  const M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), M3 = new THREE.Matrix4(), v0 = new V3(), v1 = new V3(), q0 = new THREE.Quaternion();
  const frame = h => { const mv = h.mv || 0, g = ss(.55, .85, mv), ph = h.phase || 0, b = (Math.abs(cos(ph)) * .035 * (1 - g) + sin(ph) * .1 * g) * mv, r = cos(ph) * .055 * g * mv; M.makeRotationY(h.yaw).setPosition(h.x, h.y, h.z); M.multiply(M2.makeTranslation(0, 1.08, -.72)).multiply(M2.makeRotationX(-(h.rear || 0))).multiply(M2.makeTranslation(0, -1.08, .72)); return M.multiply(M2.makeTranslation(0, 1.2 + 0, 0)).multiply(M2.makeRotationX(r)).multiply(M2.makeTranslation(0, -1.2 + b, 0)); };
  const HIP = .95, seat = K.seat = (h, o) => { v0.set(0, 1.64, -.1).applyMatrix4(frame(h)); o.x = v0.x; o.y = v0.y - HIP; o.z = v0.z; return o; };
  const rd = { x: 0, y: 0, z: 0, yaw: 0, w: 1, m: 0, ph: 0, rear: 0, an: 62 };
  /* chỗ ngồi của hiệp sĩ: life.js hỏi mỗi khung hình */
  K.rider = () => {
    const h = K.st ? K.h : P.mount > 0 ? GM.horse : null; if (!h) return null; if (K.st === 1) { if (K.up <= 0) return null; const u = K.up, e = ss(0, 1, u); seat(h, rd); rd.x = lerp(K.p0.x, rd.x, e); rd.z = lerp(K.p0.z, rd.z, e); rd.y = lerp(K.p0.y, rd.y, Math.min(1, u * 1.15)) + sin(PI * u) * .5; rd.yaw = K.p0.yaw + angd(K.p0.yaw, h.yaw) * ss(0, .7, u); rd.w = ss(.25, .95, u); } else { seat(h, rd); rd.yaw = h.yaw; rd.w = 1; }
    rd.m = ss(.3, .9, h.mv || 0); rd.ph = h.phase || 0; rd.rear = h.rear || 0; rd.an = K.an || 62; rd.at = K.an && K.at !== undefined ? K.at : .5; return rd;
  };
  K.pow = () => P.mount > 0 && K.t > 0; K.busy = () => K.st > 0 || K.t > 0;

  /* ---------- lông vũ bay ---------- */
  const plume = (x, y, z, n, v = 2.4) => { for (let i = 0; i < n; i++) FX.p(x + R(-.5, .5), y + R(-.4, .7), z + R(-.5, .5), R(-v, v), R(-.2, v), R(-v, v), R(.8, 1.7), R(.06, .15), pick(FE), 1, 1, .5); };
  K.plume = plume; const white = (h, n = 60) => { FX.pillar(h.x, h.y, h.z, 1.5, 0xfff4dc); FX.ring(h.x, h.z, 5, .9, 0xfff0d0, 1); for (let i = 0; i < n; i++) FX.p(h.x + R(-.8, .8), h.y + R(.1, 2.2), h.z + R(-1.2, 1.2), 0, R(.5, 2.6), 0, R(.5, 1.2), R(.06, .15), pick(FE), 1, 1, -.5); };
  const dust = (h, n = 2) => { const s = sin(h.yaw), c = cos(h.yaw); for (let i = 0; i < n; i++) { const k = R() < .5 ? .6 : -.8, x = h.x + s * k + R(-.3, .3), z = h.z + c * k + R(-.3, .3); FX.smoke(x, h.y + .12, z, R(.3, .6), [.56, .5, .42], .3); } };
  const mk = (x, z, yaw) => ({ x, z, y: gy(x, z), yaw, phase: 0, mv: 0, seed: .1, col: [1, 1, 1], hide: WHITE, bard: 1, rear: 0 });

  /* ---------- lên và xuống ngựa ngoài phim ---------- */
  const mount = q => { GM.horse = mk(P.x, P.z, P.yaw + PI); P.mount = 1; P.rode = 1; P.sw = null; VM.stop(1); K.w = 0; if (q) { S('neigh', 0, 0, .6); S('wing', 0, 0, .7); white(GM.horse, 36); } };
  const leave = () => { const h = GM.horse; K.t = 0; K.ln = 0; GM.horse = null; P.mount = 0; P.hold = P.charge = 0; if (h) { white(h, 50); plume(h.x, h.y + 2.4, h.z, 50, 3.2); S('holy', 0, 0, .5); S('wing', 0, 0, .5); } };
  K.clear = () => { K.t = K.st = K.up = K.ln = K.w = K.rc = 0; K.h = null; K.an = 0; K.sp = 0; G.cuoi?.clear(); if (lance) { lance.visible = false; for (const w of wing) w.visible = false; } };

  /* thân ngựa đẩy kẻ địch dạt ra, không ai đứng lọt vào bụng ngựa */
  const shove = dt => { const s = -sin(P.yaw), c = -cos(P.yaw); for (const e of GM.D) { if (e.death || e.off || e.air || e.fin || e.k === 'dragon') continue; for (const k of [.7, -.7]) { const x = e.x - P.x - s * k, z = e.z - P.z - c * k, d = H(x, z) || .1, m = 1.05 + e.r - d; if (m > 0 && P.gn === 'vay' && (P.speed || 0) > 3 && !(e.hc_ > GM.time)) { /* giáp vảy rồng: húc trúng thì cháy */ e.hc_ = GM.time + .9; FX.burst(e.x, e.y + e.d.h * .5, e.z, 16, 5, [[1, .5, .1], [1, .25, .04]], { s: .16, L: .6, up: 2 }); S('fire', 0, .2, .5); GM.hit(e, P.atk * (e.d.po ? .25 : .7), { sk: 1, kb: 3, stag: .4, burn: 1, mute: 1 }); if (e.death) break; } if (m > 0) W.move(e, e.x + x / d * m * Math.min(1, dt * 10), e.z + z / d * m * Math.min(1, dt * 10), e.r); } } };

  /* mỗi bước của trận đánh */
  let hoof = 0;
  const gallop = K.gallop = (h, v, dt) => { const p0 = h.phase; h.phase += v * dt * lerp(1.5, .95, clamp(v / 11)); h.mv = damp(h.mv, clamp(v / 9), 9, dt); if (Math.floor(p0 / PI) !== Math.floor(h.phase / PI) && v > 1) { S('hoof', 0, 0); GM.after(.08, () => S('hoof', 0, 0, .7)); if (v > 5) dust(h, 2); } };
  K.step = dt => {
    if (K.busy() && !GM.vip) P.rcd.bach = GM.SP.bach.cd; // còn cưỡi thì chưa đếm; hết hiệu lực kiểu nào cũng hồi đủ từ lúc đó
    K.ln = damp(K.ln, K.t > 0 && P.mount > 0 || K.st > 1 ? 1 : 0, 9, dt); K.w = damp(K.w, K.st === 2 && K.d.w || K.t > 0 && P.mount > 0 ? 1 : 0, 6, dt);
    if (K.st) stepCall(dt); else if (K.t > 0) { const ok = GM.state === 'play' && !G.duel.on && !G.fin.on && !G.arts.on && !P.dead; if (P.dead) { K.t = 0; return; } if (ok) { if (!P.mount) mount(1); if (GM.horse && !GM.horse.bard) GM.horse = mk(P.x, P.z, P.yaw + PI); K.t -= dt; K.rc = Math.max(0, K.rc - dt); if (K.t <= 0) leave(); else if (P.charge >= .13 && P.dodge <= 0 && !K.rc) K.go(); /* giữ nút chừng nửa giây là xuống ngựa */ else shove(dt); } }
  };
  const foes = () => GM.D.filter(e => !e.death && !e.off && e.st !== 'rise');

  /* ==================== phim gọi ngựa ==================== */
  const wait = T => { const t = Q.clock; return () => Q.clock - t > T || G.camp.sk; };
  /* ngựa lao tới từ phía thoáng, ưu tiên sau lưng hiệp sĩ để hướng phi nhắm thẳng về phía kẻ địch */
  const plan = () => {
    const L = foes().filter(e => H(e.x - P.x, e.z - P.z) < 34); let b = P.yaw; if (L.length) { let x = 0, z = 0, m = 0; for (const e of L) { const w = e.d.po ? 4 : 1; x += e.x * w; z += e.z * w; m += w; } b = Math.atan2(P.x - x / m, P.z - z / m); }
    let bs = -1e9, a = b, len = 10; for (let i = 0; i < 21; i++) { const k = (i & 1 ? 1 : -1) * ((i + 1) >> 1) * .3, q = b + k, d = Q.clear(P.x, P.z, P.x + sin(q) * 24, P.z + cos(q) * 24, 1, .8) * 24; let ok = d; for (let j = 1; j <= 8; j++) { const x = P.x + sin(q) * d * j / 8, z = P.z + cos(q) * d * j / 8, y = gy(x, z); if (y < .15 || Math.abs(y - P.y) > 2.6) { ok = d * (j - 1) / 8; break; } } const s = Math.min(ok, 12) - Math.abs(k) * 1.6; if (s > bs) { bs = s; a = q; len = ok; } } return [a, clamp(len - 1.2, 5.5, 8.5)];
  };
  K.call = () => { const f = film(); G.camp.side(f); };
  function* film() {
    const C = G.camp, A = G.arts, seen = K.seen; A.begin(28, 1.7, .5); K.clear(); const [a, L] = plan(), s = sin(a), c = cos(a), sd = Q.clear(P.x, P.z, P.x + c * 5, P.z - s * 5, .4) >= Q.clear(P.x, P.z, P.x - c * 5, P.z + s * 5, .4) ? 1 : -1; if (seen) C.can = 1; K.seen = 1;
    P.yaw = a + PI; P.pitch = 0; K.d = { a, L, s, c, sd, d: L, v: 7, t: 0, rt: 0 }; K.p0 = { x: P.x, y: P.y, z: P.z, yaw: a }; const p = K.p0;
    /* 1: hiệp sĩ giơ kiếm lên trời, ánh sáng trắng tụ quanh lưỡi kiếm */
    S('charge', 0, 0, .7); S('holy', 0, 0, .5); FX.ring(P.x, P.z, 3, .9, 0xfff0cc, 1); Q.shot(Q.orbit(P, [3.3, 2.9], [.6, .9], a + sd * .8, a + sd * .5, { ly: 1.5, fov: [48, 44], ease: 1 }), 1.1); Q.out(.24); { const t0 = Q.clock; yield () => { const q = R(6.283), d = R(.5, 1.5); FX.p(P.x + cos(q) * d, P.y + R(.4, 2.6), P.z + sin(q) * d, -cos(q) * d, R(.3, 1), -sin(q) * d, .6, R(.05, .1), pick(FE), 1, 1); return Q.clock - t0 > .62 || C.sk; }; }
    /* 2: bạch mã lao ra từ quầng sáng, máy sát đất ngay cạnh hiệp sĩ; chàng tung người lên yên */
    K.h = mk(P.x + s * L, P.z + c * L, a + PI); K.h.mv = .7; K.st = 1; K.up = 0; white(K.h, 90); FX.flare(K.h.x, K.h.y + 1.4, K.h.z, 3.4, .45, 0xfff6e0); FX.flare(P.x, P.y + 2.6, P.z, 1.6, .3, 0xfff6e0); W.flash = Math.max(W.flash || 0, .3); S('neigh', 0, 0, .75); S('choir', 0, 0, .7); S('rush');
    if (!C.sk) { Q.shot(Q.free(u => { const q = K.h, m = clamp(1 - K.d.d / 5), k = ss(0, .6, u); Q.p.set(p.x - s * lerp(2.5, 2.8, k) + c * sd * lerp(2.3, 2.8, k), p.y + lerp(1, .7, k), p.z - c * lerp(2.5, 2.8, k) - s * sd * lerp(2.3, 2.8, k)); Q.l.set(lerp(p.x, q.x, lerp(.45, .75, m)), p.y + lerp(1.3, 1.85, m), lerp(p.z, q.z, lerp(.45, .75, m))); Q.fov = 58; }), 2.2); yield () => K.up > .3 || C.sk; if (!C.sk) GM.slow(.38, .34); yield () => K.st === 2 || C.sk; }
    if (C.sk) { K.st = 2; K.up = 1; K.d.d = -2; K.d.v = 3; K.d.run = 0; } Q.pose(0);
    /* 3: vừa chạm yên thì đôi cánh bung ra, ngựa dựng vó hí vang, kiếm hoá thành giáo */
    { const h = K.h; S('swdraw'); S('ring', 0, 0, .7); K.d.w = 1; S('neigh'); S('wing'); S('holy', 0, 0, .8); S('horn', 0, 0, .8); G.ui.flash('white'); { const r = K.rider(); FX.flare(r.x, r.y + 1.4, r.z, 2.8, .4, 0xfff4dc); plume(r.x, r.y + 1.4, r.z, 56, 3); } for (const q of [4, 9]) FX.ring(h.x, h.z, q, .7, 0xfff0d0, 1); GM.shake = .8;
      if (!C.sk) { const q = h.yaw, far = (g, m) => m * Math.max(.6, Q.clear(h.x, h.z, h.x + sin(g) * m, h.z + cos(g) * m, .4)); Q.shot(Q.free(u => { const k = ss(0, 1, u), g = q + sd * lerp(.5, .32, k), d = far(g, lerp(4.4, 4.9, k)); Q.p.set(h.x + sin(g) * d, h.y + lerp(2.5, 2.2, k), h.z + cos(g) * d); Q.l.set(h.x, h.y + 2.35, h.z); Q.fov = 58; }), 1.1); yield wait(.72);
        /* máy vòng ra sau: ngựa dựng vó, đôi cánh dang rộng in lên trời */
        K.d.rear = .74; K.d.rt = 0; K.an = 63; S('neigh', 0, 0, .8); if (!C.sk) { Q.shot(Q.free(u => { const k = ss(0, 1, u), g = q + PI - sd * lerp(.75, .5, k), d = far(g, lerp(5.4, 6, k)); Q.p.set(h.x + sin(g) * d, h.y + lerp(.7, .95, k), h.z + cos(g) * d); Q.l.set(h.x, h.y + 2.35, h.z); Q.fov = 58; }), 2); yield wait(1.7); } } }
    const h = K.h; h.rear = 0; h.mv = 0; K.an = 0; K.st = 0; K.h = null; K.up = 0; K.w = 1; K.rc = 1.5; K.t = K.T = P.gn === 'hoa' ? 100 : 75; seatBack(h); yield* A.done(.7); GM.tip('bach', 'Giữ nút chém: xuống ngựa và làm choáng quanh mình');
  }
  /* trả quyền điều khiển: hiệp sĩ ngồi trên lưng ngựa, nhìn theo hướng ngựa */
  const seatBack = h => { GM.horse = h; P.mount = 1; P.ride = 1; P.rode = 1; P.sw = null; P.x = h.x; P.z = h.z; P.y = gy(h.x, h.z); P.yaw = h.yaw + PI; VM.stop(1); GM.jump?.(); };
  const stepCall = dt => {
    const h = K.h, D = K.d; if (!h) return; D.t += dt; h.rear = damp(h.rear, D.rear ? D.rear * sin(clamp(D.rt += dt / 1.75) * PI) ** .7 : 0, 11, dt);
    if (K.st === 1) { D.v = damp(D.v, 11, 3, dt); D.d -= D.v * dt; const off = .85 * ss(6.5, 1, D.d); h.x = K.p0.x + D.s * D.d + D.c * off * D.sd; h.z = K.p0.z + D.c * D.d - D.s * off * D.sd; gallop(h, D.v, dt); K.up = clamp(1 - (D.d + .3) / 4.6); GM.shake = Math.max(GM.shake, .16); if (K.up > .02 && !D.j) { D.j = 1; S('dash', 0, 0, .7); S('armor'); } if (K.up >= 1) { K.st = 2; K.up = 1; S('stomp'); S('armor'); D.run = Math.min(2.6, Q.clear(h.x, h.z, h.x - D.s * 8, h.z - D.c * 8, .9, .3) * 8 - 1); } }
    else if (K.st === 2) { D.v = damp(D.v, 0, 4.4, dt); const m = Math.min(D.v * dt, Math.max(0, D.run)); D.run -= m; h.x += sin(h.yaw) * m; h.z += cos(h.yaw) * m; if (GM.leash) { const L = GM.leash, x = h.x - L.x, z = h.z - L.z, d = H(x, z); if (d > L.r - .5) { h.x = L.x + x / d * (L.r - .5); h.z = L.z + z / d * (L.r - .5); } } gallop(h, D.v, dt); P.x = h.x; P.z = h.z; }
    h.y = damp(h.y, gy(h.x, h.z), 16, dt);
  };

  /* ==================== giữ nút chém: xuống ngựa ngay, choáng quanh mình 200 m ==================== */
  /* ngựa hoá ánh sáng dưới chân, hiệp sĩ đáp đất; sóng chạy tới đâu kẻ địch ở đó choáng, xa thì muộn hơn một nhịp */
  K.RG = 200; K.go = () => {
    if (K.st || G.arts.on || GM.state !== 'play' || !(P.mount > 0)) return; const h = GM.horse, x = P.x, z = P.z, y = gy(x, z); G.input.clear(1); G.input.resume(); /* nhả nút ra không kèm thêm đòn mạnh */ if (h) plume(h.x, h.y + 1.8, h.z, 34, 3.4);
    leave(); K.w = 0; P.sw = null; P.inv = Math.max(P.inv, .8); P.vx = P.vz = 0; VM.play('dap', .8); S('neigh', 0, 0, .6); S('stomp'); S('slam', 0, 0, .9); S('boom', 0, 0, .7); S('ring', 0, 0, .8); GM.shake = 1.1; GM.fp = 14; GM.punch(-.07, 0, 0); G.ui.flash('white'); W.flash = Math.max(W.flash || 0, .45);
    G.arts.crack(x, z, 7, 3, 0xfff0c8, 1); FX.pillar(x, y, z, 2.4, 0xfff4dc, 1, 60); FX.burst(x, y + .3, z, 44, 13, FE, { s: .1, L: .8, up: 3, g: 6 }); for (let i = 0; i < 8; i++) { const q = i * .785; FX.smoke(x + sin(q) * 1.5, y + .2, z + cos(q) * 1.5, .7, [.6, .56, .48], .35); } [5, 14, 34, 80, 200].forEach((r, i) => FX.ring(x, z, r, [.45, .6, .8, 1.2, 1.9][i], 0xfff0c8, 1));
    for (const e of foes()) { const d = H(e.x - x, e.z - z); if (d > K.RG || e.calm) continue; GM.after(d / 105, () => choang(e, x, z, d)); }
  };
  const choang = (e, x, z, d) => {
    if (e.death || e.off || e.fin || e.hv) return; const po = e.d.po || e === GM.boss, T = po ? 3 : 4.2; if (e.k === 'dragon') { if (!(e.stun > 0)) G.dragon.down(e, T); return; }
    GM.foe.stop(e); if (e.vy === undefined) e.y = gy(e.x, e.z); e.stun = Math.max(e.stun, T); e.guard = 0; e.flash = 1; e.fl = 1; if (d < 14 && !po && !e.d.big) { const k = (15 - d) * .5; e.kx += (e.x - x) / (d || 1) * k; e.kz += (e.z - z) / (d || 1) * k; } const h = e.y + e.d.h * .6; FX.flare(e.x, h, e.z, .9 + e.r, .24, 0xfff4dc); FX.ring(e.x, e.z, 1.5 + e.r, .5, 0xffe9b8, 1); if (d < 60) { FX.burst(e.x, h, e.z, 10, 5, FE, { s: .07, L: .5, g: 3 }); SND.at('swhit', e.x, e.z, 0, 40); }
  };

  /* ---------- đòn giáo trên lưng ngựa: tầm 15 m, mỗi nhát phóng một mũi kiếm khí; nhát quét phóng ba mũi. rp: 1 phản kích, 2 đâm gồng lực ---------- */
  const TL = [['g0', 1.02, 2, .4], ['g1', 1.04, 2.1, .4], ['g2', 1.12, 2.2, 1.25]];
  K.light = (act, strike, after, rp) => { const c = K.cb = ((K.cb ?? -1) + 1) % 3, [k, T, m, arc] = TL[c], w = act(k, T / P.qk, () => { const f = P.yaw + PI, s = sin(f), z = cos(f), y = P.y + 1.75; GM.punch(.012, c === 2 ? .03 : 0, 0); GM.fp = Math.max(GM.fp || 0, 5); if (c < 2) { for (const o of [0, .35, -.35]) FX.streak([P.x + s * 3 + z * (.3 + o), y - .1, P.z + z * 3 - s * (.3 + o)], [P.x + s * 15, y - .75, P.z + z * 15], o ? .03 : .11, .26, 0xfff2d4); FX.flare(P.x + s * 4 + z * .2, y - .2, P.z + z * 4 - s * .2, .9, .16, 0xfff2d4); } else FX.slash(P.x + s * 1.5, P.y + 1.3, P.z + z * 1.5, P.yaw + PI, 11, 0xfff0cc, 1); S('wave', 0, 0, .45); strike(rp ? m * (rp > 1 ? 1.5 : 2) : m, 3, arc, { kb: rp ? 9 : 5, stag: rp ? 1.4 : .3, heavy: rp }); S('sfly', 0, .05, .7); const D = P.atk * (rp ? 2.2 : 1.2); if (c < 2) G.anh.thrust(D, rp ? 1.5 : 1); else { G.anh.thrust(D, rp ? 1.4 : 1); for (const o of [.24, -.24]) G.anh.thrust(D * .6, .75, o); } }); w.pn = P.prs === 1 ? P.pn : -1; after(w, w.hits[0] * w.T - .16, () => { S('light', 3); S('rush', 0, 0, .35); }); return w; };

  /* ---------- vẽ: giáp ngựa, giáo, cánh ---------- */
  const T1 = new V3(), T2 = new V3(), T3 = new V3();
  K.draw = C => {
    const h = K.st ? K.h : GM.horse; if (h) { C.mount.put(h); const B = C[(GM.GN[P.gn] || GM.GN.bac).r] || C.bard; if (h.bard && B) { h.vr = K.st || Q.k > .3 ? 2 : 1; /* nhìn từ trên yên thì cất chùm lông cho khỏi che đường */ B.put(h); } } const r = K.rider(), me = G.life.me, vis = !!r && !K.kiem && (me.sc > 0 || !!K.bay) && (K.st > 1 || !K.st && P.mount > 0 && K.t > 0); lance.visible = vis; if (K.xep && Q.k < .02) K.xep = 0; const cp = GM.cam.position, w = K.w > .01 && !!r && !(K.xep && H(r.x - cp.x, r.z - cp.z, r.y + 1.6 - cp.y) < 5.4); /* máy đang trở về mắt hiệp sĩ thì cất cánh cho khỏi che hình */ for (const o of wing) o.visible = w;
    if (vis && K.bay && K.bay.f) K.bay.f(); if (vis && K.bay) { /* giáo đã rời tay: đang bay hoặc đang cắm */ lance.position.copy(K.bay.p); lance.quaternion.copy(K.bay.q); } else if (vis) { const j = G.fin.joint(me, 1024); T1.set(0, 0, 1).applyQuaternion(j.q); T2.set(0, -.36, .1); lance.position.copy(j.p).addScaledVector(T1, -.52); q0.setFromUnitVectors(T3.set(0, 1, 0), T1); lance.quaternion.copy(q0); lance.scale.setScalar(1); } if (vis) { K.co(lance, clamp(GM.time - (K.ct ?? GM.time), 0, .06)); K.ct = GM.time; }
    if (w) { uO.value = clamp(K.w); const t = GM.time, f = 4.2; uF.value = K.vo !== undefined ? K.vo : .3 + sin(t * f) * .42 * K.w; const c = cos(r.yaw), s = sin(r.yaw), le = .28; for (let i = 0; i < 2; i++) { M2.makeRotationY(r.yaw + PI).setPosition(r.x - s * .17 + s * le * .5, r.y + 1.4, r.z - c * .17 + c * le * .5); M3.makeScale(i ? -1 : 1, 1, 1); wing[i].matrix.copy(M2).multiply(M3); wing[i].matrixWorldNeedsUpdate = true; } } G.cuoi?.sau();
  };
}
