'use strict';
/* Thảm họa của Thổ thuật: sóng đất chạy qua mặt đất, nhà cửa cây cối bật khỏi nền bay lên khối cầu, bụi xoáy và tường bụi.
   Kịch bản quay phim, lúc nén và lúc nổ nằm ở arts.js */
{
  const { rnd: R, clamp, lerp, damp, ss, pick } = G, PI = Math.PI, H = G.hyp, P = G.player, V3 = THREE.Vector3, gy = (x, z) => W.ground(x, z), S = (n, a, g, v) => SND.play(n, a, g, v), SA = (n, x, z, r) => SND.at(n, x, z, 0, r);
  const D = G.dia = { L: [], T: [], ang: 0 }, K = G.QK, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DIRT = [[.42, .35, .26], [.3, .24, .18], [.52, .45, .35]], WOOD = [[.55, .38, .22], [.4, .27, .16], [.7, .5, .32]];

  /* ---------- sóng đất ---------- */
  const q = { amp: 0, to: 0, k: 5, fr: 0, fa: 0, fs: 0, d: 0, dTo: 0, dw: 12, dk: 8, t: 0 };
  const gain = () => calm || !G.set.shake ? .3 : 1;
  D.at = (x, z) => { K.a.value.x = x; K.a.value.y = z; };                                  // tâm chấn
  D.shake = (to, k = 5) => { if (!K.on) K.a.value.w = 0; q.to = to; q.k = k; K.on = 1; };    // đất rung liên tục
  D.front = (a, v = 30, r = 0) => { q.fr = r; q.fa = a; q.fs = v; K.on = 1; };               // một đợt sóng lan ra
  D.dent = (d, w, k = 8) => { q.dTo = d; q.dw = w; q.dk = k; K.on = 1; };                    // đất lún xuống
  /* trời sầm lại, bụi đất che mờ chân trời. Không có sét */
  const sky = { on: 0, was: 0, hz: 0, to: 0, k: 2 }; D.gloom = v => { const C = G.camp; if (v) { if (!sky.on) sky.was = C.stormT; sky.on = 1; C.stormT = .96; } else if (sky.on) { sky.on = 0; if (C.stormT === .96) C.stormT = sky.was; } }; D.haze = (v, k = 2) => { sky.to = v; sky.k = k; };
  D.tint = () => { const h = sky.hz; G.U.fogD.value = .0021 * (1 + h * 2 + G.ho.mist); if (h > .002) { const f = G.U.fogCol.value, m = (f.r + f.g + f.b) / 3, k = Math.min(1, h * 1.5); f.setRGB(lerp(f.r, m * .66, k), lerp(f.g, m * .6, k), lerp(f.b, m * .53, k)); G.U.fogSun.value.lerp(f, k); } G.vuc.tint(); };
  const quake = dt => {
    if (!K.on) return; const a = K.a.value, b = K.b.value, g = gain(); q.amp = damp(q.amp, q.to, q.k, dt); q.d = damp(q.d, q.dTo, q.dk, dt); if (q.fa) { q.fr += q.fs * dt; if (q.fr > 96) q.fa = 0; }
    a.z = q.amp * g; a.w += dt; b.x = q.fr; b.y = q.fa * g * clamp(q.fr / 5) * (1 - ss(30, 96, q.fr)); b.z = q.d * g; b.w = q.dw; if (!q.to && !q.fa && !q.dTo && q.amp < .004 && q.d < .004) { K.on = 0; a.z = b.y = b.z = q.amp = q.d = 0; }
  };

  /* ---------- bụi: vẽ hoàn toàn trên GPU. uM 0: xoáy lên khối cầu, 1: tường bụi sau cú nện ---------- */
  let dust, N = 0, sc; const U = { uC: { value: new V3() }, uG: { value: 0 }, uT: { value: 0 }, uM: { value: 0 }, uK: { value: 0 }, uR: { value: 6 }, uPx: null, uCol: { value: new THREE.Color(.5, .43, .34) } };
  D.init = scene => {
    sc = scene; const big = [44, 84, 130][G.tier], sm = [420, 900, 1700][G.tier]; N = big + sm; const a = new Float32Array(N * 4), b = new Float32Array(N * 3), r = G.rng(91); for (let i = 0; i < N; i++) { a.set([r() * 6.2832, r(), r(), r()], i * 4); b.set([0, 0, i < big ? 1 : 0], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('aS', new THREE.BufferAttribute(a, 4)); g.setAttribute('aG', new THREE.BufferAttribute(b, 3)); U.uPx = FX.scale; U.uFog = G.U.fogCol;
    dust = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: `
      attribute vec4 aS; attribute vec3 aG; uniform vec3 uC; uniform float uG,uT,uM,uK,uR,uPx; varying float vA,vS;
      void main(){ float B=aG.z,s,a; vec3 p; vS=aS.w;
        if(uM<.5){ float q=fract(uT*mix(.3,.46,aS.z)+aS.y), r=mix(8.+aS.w*34.,uR*.98,q*q*(3.-2.*q)), an=aS.x-q*q*4.4-uT*.5; float y=mix(uG+aG.x+.2,uC.y+(aS.z-.5)*uR*1.3,pow(q,1.7)); p=vec3(uC.x+cos(an)*r,y,uC.z+sin(an)*r); s=mix(.14+aS.w*.3,4.+aS.w*4.5,B); a=smoothstep(0.,.1,q)*(1.-smoothstep(.82,1.,q))*mix(.95,.42,B); }
        else { float t=uT*mix(.7,1.15,aS.z), up=step(.7,aS.y)*B, k=1.-exp(-t*1.75), rf=20.+aS.w*28., r=mix(3.+rf*k,2.+aS.w*8.*k,up); p=vec3(uC.x+cos(aS.x)*r,uG+aG.y*r/rf*(1.-up),uC.z+sin(aS.x)*r); float j=fract(aS.y*7.3); p.y+=mix(.4+j*(1.4+3.4*k),(1.-exp(-t*.9))*(9.+j*17.),up); if(B<.5) p.y+=max(0.,(3.+j*17.)*uT-5.2*uT*uT); s=mix(.12+aS.w*.34,4.5+k*8.5+j*4.,B); a=mix(.95,.78,B)*smoothstep(0.,.08,uT)*(1.-smoothstep(mix(1.5,1.6,B),mix(2.3,4.5,B),uT)); }
        vec4 m=viewMatrix*vec4(p,1.); float z=-m.z; a*=mix(1.,smoothstep(1.5,7.,z),B); vA=a*uK; gl_Position=projectionMatrix*m; gl_PointSize=min(s*uPx/max(z,.5),420.); if(vA<.004) gl_Position=vec4(2.,2.,2.,1.); }`, fragmentShader: `
      uniform vec3 uCol,uFog; varying float vA,vS; void main(){ vec2 c=gl_PointCoord-.5; float d=length(c)*2., a=smoothstep(1.,.15,d)*vA; vec3 k=mix(uCol*mix(.55,1.1,vS),uFog,.22)*(1.06-c.y*.5); gl_FragColor=vec4(k,a); }` }));
    dust.frustumCulled = false; dust.visible = false; dust.renderOrder = 3; scene.add(dust); G.updaters.push(D.update);
  };
  D.dust = (m, x, y, z, r, g) => { const a = dust.geometry.attributes, s = a.aS.array, h = a.aG; for (let i = 0; i < N; i++) { const w = s[i * 4 + 3], an = s[i * 4], d = m ? 20 + w * 28 : 8 + w * 34; h.array[i * 3 + (m ? 1 : 0)] = gy(x + Math.cos(an) * d, z + Math.sin(an) * d) - g; } h.needsUpdate = true; U.uC.value.set(x, y, z); U.uG.value = g; U.uR.value = r; U.uM.value = m; U.uT.value = 0; dust.visible = true; D.dk = 1; U.uK.value = m ? 1 : 0; };

  /* ---------- nhổ nhà, bật gốc cây ---------- */
  const v0 = new V3(), q0 = new THREE.Quaternion(), Y = new V3(0, 1, 0);
  /* c: tâm khối cầu, r: bán kính khối cầu lúc đã gom đủ */
  D.grab = (c, r) => {
    D.ang = 0; const far = 52, hN = [6, 9, 14][G.tier], tN = [9, 15, 24][G.tier], ds = o => H(o.x - c.x, o.z - c.z);
    const hs = G.phys.units.filter(u => u.big && !u.dead && !u.keep && ds(u) < far).sort((a, b) => ds(a) - ds(b)).slice(0, hN); hs.forEach((u, i) => D.L.push(mk(null, u.x, u.z, i * .13, c, r, { U: u, my: u.fl > 1 ? 3.9 : 2.9, y0: u.g, big: 1 })));
    const ts = W.trees.filter(t => !t.dead && !t.gone && Math.abs(t.x - c.x) < far && Math.abs(t.z - c.z) < far && H(t.x - P.x, t.z - P.z) > 2.5).sort((a, b) => ds(a) - ds(b)); let n = 0; for (const t of ts) { if (t.k === 'bush') { t.gone = 1; G.phys.leaf(t, 10); W.treeDirty = 1; continue; } if (n >= tN) continue; const o = G.phys.ripTree(t); if (!o) continue; n++; D.L.push(mk(o, t.x, t.z, .1 + ds(t) * .02 + R(.25), c, r, { t, my: o.my, y0: t.y, sc: .78 })); }
    G.phys.suck(c, r, [8, 14, 22][G.tier]); return D.L.filter(h => h.big);
  };
  const mk = (o, x, z, dl, c, r, e) => { const a = Math.atan2(z - c.z, x - c.x), el = R(-.75, .95); return { o, x, z, dl, a0: a, r0: H(x - c.x, z - c.z), el, T: R(1.75, 2.35), w: R(1.5, 2.5), ax: new V3(R(-1, 1), R(-.25, .25), R(-1, 1)).normalize(), av: R(1.4, 3.2) * (Math.random() < .5 ? -1 : 1), q: new THREE.Quaternion(), p: new V3(x, e.y0 + e.my, z), s: 1, sq: 1, k: 1, st: 0, ...e }; };
  D.step = (dt, t, c, r, spin) => {
    for (const h of D.L) {
      if (h.st > 2) continue; const u0 = t - h.dl;
      if (h.st < 1) { /* nhà rung bần bật, móng nứt toác */ if (u0 <= 0) continue; if (!h.o) { h.o = G.phys.rip(h.U, sc); if (!h.o) { h.st = 3; continue; } } const k = clamp(u0 / .5); h.p.set(h.x + R(-.07, .07) * k, h.y0 + h.my + .24 * k * k, h.z + R(-.07, .07) * k); h.q.setFromAxisAngle(h.ax, Math.sin(u0 * 31) * .016 * k); if (h.big && Math.random() < dt * 20) puff(h, 1); if (k >= 1) { h.st = 1; tear(h); } }
      else if (h.st < 2) { const u = clamp((u0 - .5) / h.T), e = u * u * (3 - 2 * u), a = h.a0 - h.w * u * u, rr = lerp(h.r0, r * Math.cos(h.el) * .97, Math.pow(e, 1.15)), y = lerp(h.y0 + h.my + .24, c.y + Math.sin(h.el) * r * .97, Math.pow(u, 1.4)) + Math.sin(u * PI) * 2.4 * clamp(u * 5); h.p.set(c.x + Math.cos(a) * rr, y, c.z + Math.sin(a) * rr); h.q.setFromAxisAngle(h.ax, h.av * Math.pow(u, 1.5)); h.s = lerp(1, h.big ? .74 : h.sc, ss(.45, 1, u)); if (u < .75 && Math.random() < dt * (h.big ? 26 : 7)) clod(h); if (u >= 1) { h.st = 2; h.a1 = a + spin; h.q1 = h.q.clone(); h.c0 = spin; hit(h); } }
      else { const a = h.a1 - spin, rr = r * h.k; h.p.set(c.x + Math.cos(a) * Math.cos(h.el) * rr, c.y + Math.sin(h.el) * rr, c.z + Math.sin(a) * Math.cos(h.el) * rr); h.q.copy(h.q1).premultiply(q0.setFromAxisAngle(Y, spin - h.c0)); }
      h.o.put(h.p, h.q, h.s, h.sq);
    }
  };
  const puff = (h, n) => { for (let i = 0; i < n; i++) { const a = R(6.283), d = h.big ? 4.6 : 1; FX.smoke(h.x + Math.cos(a) * d, h.y0 + .3, h.z + Math.sin(a) * d, R(.8, 1.5), pick(DIRT), .42); } };
  const tear = h => { /* bật khỏi mặt đất */ if (h.big) { puff(h, G.tier ? 9 : 5); FX.burst(h.x, h.y0 + .4, h.z, 26, 8, DIRT, { add: 0, s: .26, up: 5, g: 9, L: 1.5 }); FX.ring(h.x, h.z, 7, .6, 0xffb870, 1); SA('uproot', h.x, h.z, 90); GM.shake = Math.max(GM.shake, 1.35); } else { FX.burst(h.x, h.y0 + .2, h.z, 9, 5, DIRT, { add: 0, s: .16, up: 3.4, g: 9, L: 1.1 }); SA('treecrack', h.x, h.z, 50); } };
  const clod = h => { const d = h.big ? 3 : .7; FX.p(h.p.x + R(-d, d), h.p.y - h.my * h.s, h.p.z + R(-d, d), R(-1, 1), R(-2, 0), R(-1, 1), R(.8, 1.4), R(.12, .34), pick(DIRT), 1, 0, 8); };
  const hit = h => { if (h.big) { FX.burst(h.p.x, h.p.y, h.p.z, 14, 6, WOOD, { add: 0, s: .2, up: 1, g: 9, L: 1.3 }); S('collapse', 0, .22, .55); GM.shake = Math.max(GM.shake, 1.1); } else S('woodbr', 0, .12, .5); };
  /* mỗi nhịp nén bóp nát dần những gì dính trên khối cầu */
  D.crush = n => { for (const h of D.L) { if (h.st > 2 || !h.o) continue; if (h.st < 2) { h.st = 2; h.a1 = h.a0; h.q1 = h.q.clone(); h.c0 = 0; h.s = .6; } h.k *= .97; h.s *= .88; h.sq *= .66; if (h.big) FX.burst(h.p.x, h.p.y, h.p.z, G.tier ? 13 : 7, 9, n > 1 ? DIRT : WOOD, { add: 0, s: .24, up: 0, g: 8, L: 1.4 }); if (n > 1) lose(h); } };
  const lose = h => { if (h.st > 2) return; h.st = 3; h.o?.end(); };
  D.drop = () => { for (const h of D.L) lose(h); D.L.length = 0; };
  D.update = dt => { quake(dt); const C = G.camp; if (sky.on || sky.hz > .002 || sky.to) { sky.hz = damp(sky.hz, sky.to, sky.k, dt); if (!sky.to && sky.hz < .003) sky.hz = 0; C.storm = damp(C.storm, C.stormT, 1.5, dt); C.lt = Math.max(C.lt ?? 5, 6); C.dirty = 1; } if (!dust.visible) return; U.uT.value += dt; if (U.uM.value < .5) { U.uK.value = damp(U.uK.value, D.dk, 3, dt); if (!D.dk && U.uK.value < .01) dust.visible = false; } else if (U.uT.value > 4.6) dust.visible = false; };
  D.clear = () => { D.drop(); if (dust) dust.visible = false; Object.assign(q, { amp: 0, to: 0, fa: 0, d: 0, dTo: 0 }); D.gloom(0); if (sky.hz) { sky.hz = sky.to = 0; G.camp.dirty = 1; } K.on = 0; K.a.value.z = K.b.value.y = K.b.value.z = 0; };
}
