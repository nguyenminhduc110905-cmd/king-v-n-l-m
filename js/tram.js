'use strict';
/* Thánh Quang Trảm: bổ thẳng một đường ánh sáng về phía trước. Luồng sáng chạy tới đâu mặt đất toác ra tới đó, đá hai bên bật lên,
   kẻ địch trên đường chém trúng đòn một lần, rồi vết nứt nằm lại: ai đứng trên đó đều bị ánh sáng níu chân, đi và đánh chậm lại. */
{
  const { rnd: R, clamp, lerp, ss } = G, H = G.hyp, P = G.player, PI = Math.PI, V3 = THREE.Vector3, gy = (x, z) => W.ground(x, z), S = (n, a, g, v) => SND.play(n, a, g, v);
  /* LM x WM mét là khổ của tấm vẽ vết nứt; NR vết tối đa cùng lúc */
  const LM = 15, WM = 3.6, NR = 2, NS = 34, NT = 26, SEG = 60, ACR = 8, LIFE = 7.5, L0 = 6, L1 = 8.5;
  const X = G.tram = { runs: [], LIFE }, GOLD = [[1, .84, .45], [1, .95, .78]], DUST = [[.42, .35, .26], [.56, .47, .36], [.3, .25, .19]];
  let tex, path, shafts, rocks, on = 0; const M4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), eu = new THREE.Euler(), v0 = new V3(), v1 = new V3();

  /* đường gấp khúc giữa vết nứt: lệch ngang (mét) theo quãng đường */
  const mid = a => { let i = 0; while (i < path.length - 2 && path[i + 1][0] < a) i++; const p = path[i], q = path[i + 1]; return lerp(p[1], q[1], clamp((a - p[0]) / (q[0] - p[0]))); };
  /* ảnh vết nứt: đỏ là khoảng cách tới đường chính, lục là khoảng cách tới các nhánh (nhánh thuôn dần), lam là độ rộng hẹp ngẫu nhiên */
  const draw = () => {
    const w = 1024, h = 256, r = G.rng(77), sx = w / LM, sz = h / WM, A = new Float32Array(w * h).fill(.8), B = new Float32Array(w * h).fill(.5), D = new Uint8Array(w * h * 4);
    path = [[-.5, 0]]; for (let a = 0, z = 0; a < LM + .5;) { a += .26 + r() * .42; z = clamp(z * .72 + (r() - .5) * .62, -.42, .42); path.push([a, z]); }
    const seg = (F, x0, z0, x1, z1, w0, w1, mx) => { const dx = x1 - x0, dz = z1 - z0, l = dx * dx + dz * dz || 1e-6, a0 = Math.max(0, Math.floor((Math.min(x0, x1) - mx) * sx)), a1 = Math.min(w - 1, Math.ceil((Math.max(x0, x1) + mx) * sx)), b0 = Math.max(0, Math.floor((Math.min(z0, z1) - mx + WM / 2) * sz)), b1 = Math.min(h - 1, Math.ceil((Math.max(z0, z1) + mx + WM / 2) * sz)); for (let j = b0; j <= b1; j++) for (let i = a0; i <= a1; i++) { const x = i / sx, z = j / sz - WM / 2, k = clamp(((x - x0) * dx + (z - z0) * dz) / l), d = H(x - x0 - dx * k, z - z0 - dz * k) - lerp(w0, w1, k), o = j * w + i; if (d < F[o]) F[o] = d; } };
    for (let i = 1; i < path.length; i++) seg(A, path[i - 1][0], path[i - 1][1], path[i][0], path[i][1], 0, 0, .8);
    const nhanh = (x, z, a, l, wd, n) => { while (l > 0) { const s = Math.min(l, .16 + r() * .26), x1 = x + Math.cos(a) * s, z1 = z + Math.sin(a) * s, w1 = Math.max(0, wd * (1 - s / Math.max(l, .01) * .8)); if (Math.abs(z1) > WM / 2 - .2) break; seg(B, x, z, x1, z1, wd, w1, .5); if (n && r() < .34) nhanh(x1, z1, a + (r() < .5 ? -1 : 1) * (.5 + r() * .5), l * .5, w1 * .8, n - 1); x = x1; z = z1; wd = w1; a += (r() - .5) * .8; l -= s; } };
    for (let i = 2, s = 1; i < path.length; i++, s = -s) if (r() < .82) nhanh(path[i][0], path[i][1], s * (.55 + r() * .75), .55 + r() * 1.15, .035 + r() * .035, 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = j * w + i, x = i / sx; D[o * 4] = clamp(A[o] / .8) * 255; D[o * 4 + 1] = clamp(B[o] + .1, 0, .5) / .5 * 255; D[o * 4 + 2] = (.5 + .22 * Math.sin(x * 2.3 + 1) + .16 * Math.sin(x * 6.1) + .12 * Math.sin(x * 13.7 + 2)) * 255; D[o * 4 + 3] = 255; }
    tex = new THREE.DataTexture(D, w, h); tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 4; tex.needsUpdate = true;
  };
  const buf = (g, k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
  /* tấm bám mặt đất vẽ vết nứt: lòng khe tối, đáy khe vàng rực nguội dần, ánh sáng hắt ra hai mép */
  const strip = scene => {
    const p = [], q = [], ix = []; for (let i = 0; i <= SEG; i++) for (let j = 0; j <= ACR; j++) { p.push(0, 0, 0); q.push(i / SEG * LM, (j / ACR - .5) * WM); } for (let i = 0; i < SEG; i++) for (let j = 0; j < ACR; j++) { const a = i * (ACR + 1) + j, b = a + ACR + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); buf(g, 'position', p, 3); buf(g, 'aQ', q, 2); g.setIndex(ix); const u = { uM: { value: tex }, uL: { value: 10 }, uF: { value: 0 }, uW: { value: .16 }, uH: { value: 1 }, uA: { value: 1 }, uS: { value: 1 }, uT: G.U.time, uN: { value: 1 }, uQa: G.QK.a, uQb: G.QK.b };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: G.QK.glsl + 'attribute vec2 aQ; varying vec2 v; void main(){ v=aQ; float h=qkH(position.xz); gl_Position=projectionMatrix*viewMatrix*vec4(position+vec3(0.,h+abs(h)*.2,0.),1.); }',
      fragmentShader: `uniform sampler2D uM; uniform float uL,uF,uW,uH,uA,uS,uT,uN; varying vec2 v;
        void main(){ vec3 m=texture2D(uM,vec2(v.x/${LM}.,.5+uS*v.y/${WM.toFixed(1)})).rgb; float op=smoothstep(uF+.1,uF-1.8,v.x)*smoothstep(-.1,1.1,v.x)*smoothstep(uL,uL-3.2,v.x); if(op<.004) discard;
          float w=uW*op*(.45+1.1*m.b), d=m.r*.8-w, b=(m.g*.5-.1)+.1*(1.-op), e=min(d,b); float in_=smoothstep(.012,-.012,e), dep=clamp(-d/(w+.001),0.,1.), db=clamp(-b/.05,0.,1.);
          float fl=.82+.18*sin(uT*4.+v.x*2.7)*sin(uT*2.3-v.x*5.1), core=max(pow(dep,mix(3.4,1.3,clamp(uH,0.,1.))),db*db*.6*uH);
          vec3 c=mix(vec3(.075,.056,.042),vec3(.008,.006,.005),smoothstep(0.,.45,max(dep,db)))*uN*in_; c+=in_*uH*fl*(vec3(1.,.56,.14)*core*1.15+vec3(1.,.9,.66)*pow(core,3.)*1.25);
          float o=max(e,0.), rim=(exp(-o*16.)*.85+exp(-o*4.5)*.26)*op; c+=vec3(1.,.67,.25)*rim*uH*fl*(1.-in_*.75); float sh=exp(-o*8.)*.5*op, ed=smoothstep(${(WM / 2).toFixed(2)},${(WM / 2 - .35).toFixed(2)},abs(v.y));
          gl_FragColor=vec4(c*uA*ed,max(in_*.97,sh)*uA*ed); }` })); m.frustumCulled = false; m.visible = false; m.renderOrder = 2; scene.add(m); return { m, u, g, q };
  };
  X.init = scene => {
    draw(); for (let i = 0; i < NR; i++) X.runs.push({ on: 0, i, d: strip(scene), T: 0, f: 0, L: 0, set: new Set(), rk: [], sf: [] });
    { /* những cột sáng phụt lên từ khe nứt và mũi sáng chạy đầu: tấm phẳng luôn quay về phía mắt, đứng thẳng */
      const g = new THREE.InstancedBufferGeometry(); buf(g, 'position', [-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3); g.setIndex([0, 1, 2, 0, 2, 3]); const n = NR * (NT + 1), a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), b = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', a); g.setAttribute('iB', b); g.instanceCount = 0;
      const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: G.U.time }, vertexShader: `attribute vec4 iA,iB; varying vec2 v; varying vec3 q; void main(){ v=position.xy; q=vec3(iA.w,iB.z,iB.w); vec3 c=cameraPosition-iA.xyz; vec2 s=normalize(vec2(c.z,-c.x)+1e-5); vec3 p=iA.xyz+vec3(s.x,0.,s.y)*position.x*iB.x+vec3(0.,position.y*iB.y,0.); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
        /* q.x độ sáng, q.y số ngẫu nhiên, q.z = 1 là mũi sáng đi đầu: hình lưỡi kiếm dựng đứng */
        fragmentShader: `varying vec2 v; varying vec3 q; uniform float uT; void main(){ float x=abs(v.x), y=v.y, k; if(q.z>.5){ float w=mix(.62,.02,pow(y,1.3))*smoothstep(-.04,.12,y); k=smoothstep(w+.34,w*.35,x)*(1.-smoothstep(.86,1.,y)); k=k*k*.85+smoothstep(w*.5,0.,x)*.75*(1.-y*.6); } else { float s=.62+.38*sin(v.x*9.+q.y*40.+uT*3.)*sin(v.x*23.-q.y*17.); k=pow(1.-x,1.9)*pow(1.-y,1.7)*s*smoothstep(0.,.03,y+.02); } k*=q.x; gl_FragColor=vec4(mix(vec3(1.,.62,.2),vec3(1.,.95,.8),clamp(k*k*1.3,0.,1.))*k,1.); }` })); o.frustumCulled = false; o.visible = false; o.renderOrder = 4; scene.add(o); shafts = { o, g, a, b };
    }
    { /* đá vỡ bật nghiêng ở hai mép: khối méo, mặt phẳng, màu theo đất */
      const g = new THREE.BoxGeometry(1, 1, 1, 1, 1, 1).toNonIndexed(), p = g.attributes.position, r = G.rng(5), J = {}; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(q => q > 0 ? 1 : 0).join(''), j = J[k] ||= [r() * .46 - .23, r() * .5 - .25, r() * .46 - .23]; p.setXYZ(i, p.getX(i) * (p.getY(i) > 0 ? .62 : 1) + j[0], p.getY(i) + j[1], p.getZ(i) * (p.getY(i) > 0 ? .55 : 1) + j[2]); } g.computeVertexNormals(); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3).fill(1), 3));
      const o = new THREE.InstancedMesh(g, G.lam({}, 'tramda'), NR * NS); o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NR * NS * 3).fill(1), 3); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.frustumCulled = false; o.receiveShadow = true; o.castShadow = G.tier > 0; o.visible = false; o.matrixAutoUpdate = false; M4.makeScale(0, 0, 0); for (let i = 0; i < NR * NS; i++) o.setMatrixAt(i, M4); scene.add(o); rocks = o;
    }
  };
  /* có đang đứng trên vết nứt không */
  const tren = (r, x, z, e = 0) => { const dx = x - r.x, dz = z - r.z, a = dx * r.fx + dz * r.fz, b = dx * -r.fz + dz * r.fx; return a > -.4 && a < Math.min(r.f, r.L) + .5 && Math.abs(b) < r.hw + e; };
  /* tung chiêu. k: 0 tới 1, càng tụ lâu đường chém càng dài và rộng; sát thương thì luôn như nhau */
  X.go = (k, dmg) => {
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), r = X.runs.find(q => !q.on) || X.runs.reduce((a, b) => a.T > b.T ? a : b); let L = L0 + L1 * k, wall = 0; for (let d = 1; d < L; d += .35) { const q = W.probe(P.x + fx * d, P.z + fz * d, .12); if (q && !q.t) { L = d + .25; wall = 1; break; } }
    Object.assign(r, { on: 1, T: 0, f: .2, L, k, dmg, wall, fx, fz, x: P.x + fx * .7, z: P.z + fz * .7, y: P.y, hw: .85 + .55 * k, w: .15 + .11 * k, v: 27 + 9 * k, set: new Set(), cut: new Set(), st: 0, end: 0 });
    const d = r.d, a = d.g.attributes.position, s = Math.random() < .5 ? -1 : 1; r.s = s; for (let i = 0; i < a.count; i++) { const u = d.q[i * 2], v = d.q[i * 2 + 1], x = r.x + fx * u - fz * v, z = r.z + fz * u + fx * v, c = gy(r.x + fx * u, r.z + fz * u); a.setXYZ(i, x, Math.max(gy(x, z), c - .5) + .05, z); } a.needsUpdate = true; d.u.uL.value = L + .8; d.u.uW.value = r.w; d.u.uS.value = s; d.u.uF.value = 0; d.u.uH.value = 1.25; d.u.uA.value = 1; d.m.visible = true;
    /* đá hai mép và chỗ các cột sáng */
    r.rk.length = 0; for (let i = 0; i < NS; i++) { const u = .5 + (L - .6) * Math.pow((i + R(.1, .9)) / NS, .92), sd = i & 1 ? 1 : -1, z0 = .16 + .34 * k + .5 * Math.sin(clamp(u / L) * PI), b = mid(u) * s + sd * (r.w * (1 + .3 * Math.random()) + R(.04, .34)), x = r.x + fx * u - fz * b, z = r.z + fz * u + fx * b, sc = R(.1, .24) * (.7 + z0 * .7) * (i % 5 ? 1 : 1.5), yaw = Math.atan2(fx, fz) + R(-.5, .5), g = R(.55, 1.05); r.rk.push({ u, x, y: gy(x, z), z, s: [sc * R(.8, 1.4), sc * R(1, 1.9), sc * R(.9, 1.3)], q: new THREE.Quaternion().setFromEuler(eu.set(R(-.25, .25), yaw, -sd * R(.35, .95), 'YXZ')), j: Math.random() }); rocks.instanceColor.setXYZ(r.i * NS + i, .36 * g, .315 * g, .255 * g); } rocks.instanceColor.needsUpdate = true; rocks.visible = true;
    r.sf.length = 0; const n = Math.round(NT * [.55, .8, 1][G.tier]); for (let i = 0; i < n; i++) { const u = .5 + (L - .7) * (i + Math.random()) / n, b = mid(u) * s; const x = r.x + fx * u - fz * b, z = r.z + fz * u + fx * b; r.sf.push({ u, x, y: gy(x, z) - .05, z, w: R(.22, .5) * (1 + .5 * k), h: R(1.1, 2.6) * (.75 + .6 * k), j: Math.random() }); }
    on = 1; const x = r.x + fx * .9, z = r.z + fz * .9, y = gy(x, z); FX.burst(x, y + .25, z, 26, 8, DUST, { add: 0, s: .2, up: 2, L: .9 }); FX.burst(x, y + .4, z, 26, 9, GOLD, { s: .07, L: .55, g: 5, up: 1.6 }); FX.flare(x, y + .5, z, 1.5 + k, .22, 0xffe6b0); FX.ring(x, z, 2.6 + 1.6 * k, .4, 0xffd98a, 1);
    for (const e of GM.D) if (!e.death && !e.off && e.k !== 'dragon' && H(e.x - P.x, e.z - P.z) < 9) e.aggro = Math.max(e.aggro || 0, 3);
  };
  const cham = r => { /* mũi sáng lướt qua ai thì người đó trúng một lần */
    for (const e of GM.D) { if (e.death || e.off || e.air || r.set.has(e)) continue; let q = null; for (const c of e.hc || [e]) { const dx = c.x - r.x, dz = c.z - r.z, a = dx * r.fx + dz * r.fz, b = Math.abs(dx * -r.fz + dz * r.fx); if (a > -1 - c.r && a < r.f + c.r * .5 && a < r.L + c.r + .4 && b < r.hw + c.r * .85 && Math.abs((c.y ?? e.y) - gy(c.x, c.z)) < 4.5) { q = c; break; } } if (!q) continue; r.set.add(e);
      const h = e.k === 'dragon' ? Math.min(q.y, P.y + 2) : e.y + e.d.h * .52, x = q.x - r.fx * q.r * .5, z = q.z - r.fz * q.r * .5; GM.hit(e, r.dmg, { sk: 1, kb: 3.4, stag: 1.1, dir: [r.fx * .5, 1, r.fz * .5], at: { x, y: h, z } }); FX.burst(x, h, z, 16, 8, GOLD, { s: .06, L: .5, g: 3, up: 1.4 }); FX.glow(x, h, z, 1.5, 1, .8, .42, .7); FX.flare(x, h, z, .7, .12, 0xfff0c8); GM.shake = Math.max(GM.shake, .5); if (r.set.size === 1) { GM.slow(.22, .12); S('crit', 0, 0, .7); } }
  };
  X.update = dt => {
    if (!on) return; let n = 0, live = 0; const A = shafts.a.array, B = shafts.b.array, put = (x, y, z, I, w, h, j, f) => { A.set([x, y, z, I], n * 4); B.set([w, h, j, f], n * 4); n++; }; let mv = 0;
    for (const r of X.runs) {
      if (!r.on) continue; live = 1; const t0 = r.T; r.T += dt; const u = r.d.u, T = r.T;
      if (r.f < r.L) {
        r.f = Math.min(r.L, r.f + r.v * dt); const x = r.x + r.fx * r.f, z = r.z + r.fz * r.f, y = gy(x, z); cham(r); G.phys.sweep(x, z, .9 + .5 * r.k, 9, r.cut, [r.fx, r.fz]); put(x, y - .1, z, .3 + .85 * ss(1.2, 5.5, r.f), .75 + .35 * r.k, 2.5 + 1.5 * r.k, r.f, 1);
        FX.glow(x, y + .9, z, 2.6 + r.k, 1, .74, .34, .55); if ((r.st -= r.v * dt) <= 0) { r.st = 1.1; FX.burst(x, y + .15, z, G.tier ? 9 : 5, 5.5, DUST, { add: 0, s: .15, up: 2, L: .8 }); FX.burst(x, y + .3, z, G.tier ? 7 : 4, 6, GOLD, { s: .055, L: .6, g: 5, up: 1.8 }); }
        if (r.f >= r.L && !r.end) { r.end = 1; FX.ring(x, z, 2.4 + 1.6 * r.k, .5, 0xffd98a, 1); FX.burst(x, y + .3, z, 22, 7, DUST, { add: 0, s: .2, up: 1.9, L: 1 }); FX.flare(x, y + .7, z, 1.4, .18, 0xffe6b0); if (r.wall) { G.phys.blast(x + r.fx * .4, z + r.fz * .4, 1.9, 3.2, { y: y + 1.2, d: [r.fx, r.fz] }); S('slam', 0, 0, .7); } }
      } else if (T < 1) cham(r);
      const heat = T < .5 ? 1.25 : .34 + .9 * Math.exp(-(T - .5) * 1.5), end = clamp((LIFE - T) / 1.1); r.heat = heat * end; u.uF.value = r.f; u.uH.value = heat * end; u.uA.value = ss(0, 1, end); u.uW.value = r.w * (.35 + .65 * ss(0, .6, end)); u.uN.value = lerp(1, .4, G.U.night.value);
      for (const q of r.sf) { const a = T - q.u / r.v; if (a < 0) continue; const I = a < .06 ? a / .06 : Math.exp(-(a - .06) * (3.6 + q.j * 2)), lo = .13 * end * (.6 + .4 * Math.sin(T * 2.6 + q.j * 20)); if (I + lo < .012) continue; put(q.x, q.y, q.z, I * .8 + lo, q.w * (1 + a * .25), q.h * (.45 + .55 * I) * (I > .12 ? 1 : .55), q.j, 0); }
      /* đá bật lên rồi nằm yên, cuối cùng chìm xuống */ if (T < 1.4 || T > LIFE - 1.2) { mv = 1; r.rk.forEach((q, i) => { const a = T - q.u / r.v, k = a <= 0 ? 0 : a < .16 ? 1.25 * ss(0, 1, a / .16) : 1 + .25 * Math.exp(-(a - .16) * 11), y = a <= 0 ? 0 : Math.max(0, .5 * a - 2.4 * a * a) * (1 + q.j), g = clamp((LIFE - T) / 1.1); q1.copy(q.q); if (a < .5 && a > 0) q1.multiply(q0.setFromEuler(eu.set(0, 0, (.5 - a) * (q.j - .5) * 1.6))); M4.compose(v0.set(q.x, q.y + y - (1 - g) * .4 - .02, q.z), q1, v1.set(q.s[0] * k * g, q.s[1] * k * g, q.s[2] * k * g)); rocks.setMatrixAt(r.i * NS + i, M4); }); }
      /* níu chân kẻ địch */ for (const e of GM.D) { if (e.death || e.off || e.air || T > LIFE - .5) continue; const c = e.hc ? e.hc[0] : e; if (!tren(r, c.x, c.z, (e.r || .4) * .7)) continue; e.lay = .3; if (Math.random() < dt * (G.tier ? 16 : 9)) { const a = R(6.283), q = (e.r || .4) + R(.1, .4); FX.p(e.x + Math.cos(a) * q, e.y + R(.05, .2), e.z + Math.sin(a) * q, -Math.cos(a) * .5, R(.5, 1.5), -Math.sin(a) * .5, R(.35, .7), R(.04, .08), GOLD[Math.random() < .5 ? 0 : 1], 1, 1, -.3); } FX.glow(e.x, e.y + .2, e.z, .9 + e.r, 1, .7, .3, .22); }
      if (r.heat > .3 && Math.random() < dt * 26) { const a = R(.4, r.L), b = mid(a) * r.s; FX.p(r.x + r.fx * a - r.fz * b, gy(r.x + r.fx * a, r.z + r.fz * a) + .1, r.z + r.fz * a + r.fx * b, R(-.2, .2), R(.5, 1.7), R(-.2, .2), R(.6, 1.2), R(.025, .06), GOLD[0], 1, 1, -.25); }
      if (T >= LIFE) { r.on = 0; r.d.m.visible = false; }
    }
    shafts.g.instanceCount = n; shafts.o.visible = n > 0; if (n) { shafts.a.needsUpdate = shafts.b.needsUpdate = true; } if (mv) rocks.instanceMatrix.needsUpdate = true; if (!live) { on = 0; rocks.visible = false; }
  };
  /* đèn hắt từ khe nứt lên người và cảnh vật xung quanh */
  X.lit = () => { let b = null; for (const r of X.runs) if (r.on && (!b || r.T < b.T)) b = r; if (!b || !(b.heat > .05)) return null; const f = b.f < b.L ? b.f : lerp(b.f, b.L * .45, clamp((b.T - .5) * 2)); return [b, b.x + b.fx * f, b.y + 1.1, b.z + b.fz * f, (b.f < b.L ? 60 : 26 * b.heat) * (.45 + .55 * G.U.night.value), 1, .74, .36, 1.8]; };
  X.clear = () => { for (const r of X.runs) { r.on = 0; r.d.m.visible = false; } on = 0; if (rocks) rocks.visible = false; if (shafts) shafts.o.visible = false; };
  G.updaters.push(dt => X.update(dt));
}
