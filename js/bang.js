'use strict';
/* Băng của Lancelot: cắm kiếm xuống hồ, lớp băng từ mũi kiếm chạy ra khắp mặt nước, một vành pha lê băng dựng lên thành đấu trường.
   Trong lúc hồ đóng băng, mọi chiêu nước đều thành băng: cột nước thành gai băng, vòng triều thành sóng băng, chỗ hắn lặn thì vết nứt sáng lên. */
{
  const { rnd: R, clamp, lerp, damp, ss } = G, H = G.hyp, P = G.player, PI = Math.PI, V3 = THREE.Vector3, SA = (n, x, z, a, r) => SND.at(n, x, z, a, r);
  const X = G.bang = { k: 0, r: 0, run: 0, t: 0, x: 0, z: 0, u: { value: new THREE.Vector4(0, 0, 0, 0) }, dv: { value: new THREE.Vector4(0, 0, 0, 0) }, tC: { value: null } }, Y = .26, FULL = 96, RA = 19.5;
  const WH = [[.8, .93, 1], [.6, .82, .95], [.93, .98, 1]], CS = 9, NC = 10, NM = 132, U = { t: G.U.time };
  /* chỗ này đã đông cứng chưa */
  X.o = (x, z) => X.k > .55 && X.r > 0 && H(x - X.x, z - X.z) < X.r;

  /* ---------- tấm vẽ vết nứt, lặp được: R nứt lớn, G nứt nhỏ, B số hiệu từng mảng, A bọt khí ---------- */
  const ve = n => {
    const r = G.rng(4107), d = new Uint8Array(n * n * 4), lay = m => { const p = new Float32Array(m * m * 3); for (let i = 0; i < m * m; i++) { p[i * 3] = r() * .86 + .07; p[i * 3 + 1] = r() * .86 + .07; p[i * 3 + 2] = r(); } return p; }, A = 6, B = 15, pa = lay(A), pb = lay(B), o = [0, 0];
    const vor = (p, m, u, v) => { const x = u * m, y = v * m, i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, id = 0; for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) { const k = (((j + q) % m + m) % m * m + ((i + w) % m + m) % m) * 3, dx = i + w + p[k] - x, dy = j + q + p[k + 1] - y, e = dx * dx + dy * dy; if (e < a) { b = a; a = e; id = p[k + 2]; } else if (e < b) b = e; } o[0] = Math.sqrt(b) - Math.sqrt(a); o[1] = id; };
    for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k += 4) {
      const u = i / n, v = j / n, W1 = PI * 2, wx = .012 * Math.sin(W1 * (3 * v + 2 * u)) + .006 * Math.sin(W1 * (9 * v - 4 * u) + 1) + .003 * Math.sin(W1 * (23 * v + 11 * u)), wy = .012 * Math.sin(W1 * (3 * u - v) + 2) + .006 * Math.sin(W1 * (8 * u + 5 * v)) + .003 * Math.sin(W1 * (21 * u - 13 * v) + 3);
      vor(pa, A, u + wx, v + wy); const e = o[0], id = o[1]; d[k] = 255 * clamp(Math.exp(-e * 46) + .34 * Math.exp(-e * 9)); d[k + 2] = 255 * id; vor(pb, B, u + wx * 1.6, v + wy * 1.6); d[k + 1] = 255 * clamp(Math.exp(-o[0] * 21)) * (o[1] > .42 ? 1 : .25);
    }
    for (let i = 0; i < n * 1.5; i++) { const x = r() * n | 0, y = r() * n | 0, s = r() < .2 ? 2 : 1; for (let q = 0; q < s; q++) for (let w = 0; w < s; w++) d[(((y + q) % n) * n + (x + w) % n) * 4 + 3] = 140 + r() * 115; }
    const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = G.low ? 2 : 4; t.needsUpdate = true; return t;
  };

  /* ---------- một tinh thể băng: lăng trụ sáu cạnh lệch, đỉnh vát nhọn; cạnh phẳng ---------- */
  const tinh = () => { const q = G.rng(66), a = [], b = [], c = [], n = 6; for (let i = 0; i < n; i++) { const t = i / n * PI * 2 + (q() - .5) * .34, r = .82 + q() * .34; a.push([Math.cos(t) * r * 1.06, 0, Math.sin(t) * r * 1.06]); b.push([Math.cos(t) * r * .8, .6 + q() * .19, Math.sin(t) * r * .8]); } const tip = [.16, 1, -.1]; const tri = (x, y, z) => c.push(...x, ...y, ...z); for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri(a[i], b[i], a[j]); tri(a[j], b[i], b[j]); tri(b[i], tip, b[j]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; };
  const FS = `#include <fog_pars_fragment>
    varying vec3 vW,vN,vL; varying float vS; uniform vec3 uTop; uniform float uNight,uFl; uniform sampler2D tN; uniform vec4 uDv;
    void main(){ vec3 V=normalize(vFogV), N=normalize(vN); if(dot(N,V)>0.) N=-N; float nv=max(-dot(N,V),0.), fr=pow(1.-nv,2.6), h=clamp(vL.y,0.,1.); vec3 R=reflect(V,N);
      vec4 n=texture2D(tN,vec2(vL.x*.31+vL.z*.27+vS,vL.y*.21+vS*3.)), m=texture2D(tN,vW.xz*.21+vW.y*.17);
      float am=mix(1.,.36,uNight), st=smoothstep(.36,.72,n.g), kn=smoothstep(.55,.62,m.r+(n.b-.5)*.4);
      vec3 c=mix(vec3(.05,.19,.3),vec3(.3,.56,.72),h*.6+st*.45)*am; c+=vec3(.2,.5,.72)*pow(nv,1.5)*(.2+.8*h)*mix(.6,.46,uNight); c+=vec3(.55,.8,1.)*smoothstep(.62,.95,fr+(n.r-.5)*.3)*mix(.5,.4,uNight);
      float tu=smoothstep(.2,.75,N.y+(m.g-.5)*.7)*.8+smoothstep(.3,0.,h+(m.r-.5)*.4)*.75; c=mix(c,mix(vec3(.74,.84,.9),uFogCol*.8+vec3(.1,.17,.24),uNight*.8),clamp(tu,0.,.92)); c+=vec3(.4,.6,.7)*kn*.1*am;
      vec3 sk=mix(uFogCol,uTop,clamp(R.y*1.4,0.,1.)); c=mix(c,sk*1.15+vec3(.03,.06,.08),fr*.72); float s=max(dot(R,uSunDir),0.); c+=uFogSun*(pow(s,46.)*1.3+pow(s,8.)*.12)*(1.-uNight*.4); c+=vec3(.6,.8,1.)*uFl*(.2+.5*fr);
      vec3 l=vec3(uDv.x-vW.x,1.5-vW.y,uDv.y-vW.z); float d2=dot(l,l); c+=vec3(.34,.74,1.)*uDv.w*(.35+.65*max(dot(N,l)/sqrt(d2+.01),0.)+fr*.6)*1.5/(1.+d2*.045);
      gl_FragColor=vec4(c,1.);
      #include <fog_fragment>
    }`;
  const VS = (dec, body) => `attribute vec4 aT; varying vec3 vW,vN,vL,vFogV; varying float vS; uniform float uTime; uniform vec4 uIce; ${dec}
    void main(){ mat3 M=mat3(instanceMatrix); vec3 p=position, o=instanceMatrix[3].xyz; vec3 s2=vec3(dot(M[0],M[0]),dot(M[1],M[1]),dot(M[2],M[2])); vec3 nn=M*(normal/max(s2,vec3(1e-5))); vL=position; vS=aT.w; ${body}
      vW=w; vN=normalize(nn); vec4 mvPosition=viewMatrix*vec4(w,1.); vFogV=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz; gl_Position=projectionMatrix*mvPosition; }`;
  let ring, gai, manh, gs = [], gn = 0, mn = 0; const M4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), eu = new THREE.Euler(), v0 = new V3(), v1 = new V3();
  const put = (o, i, x, y, z, w, h, ax, az, ry, a, b, c, d) => { M4.compose(v0.set(x, y, z), q0.setFromEuler(eu.set(ax, ry, az, 'XZY')), v1.set(w, h, w)); o.setMatrixAt(i, M4); o.geometry.attributes.aT.setXYZW(i, a, b, c, d); };
  X.init = scene => {
    X.tC.value = ve(G.low ? 128 : 256); const g0 = tinh(), mk = (n, vs) => { const g = g0.clone(), W_ = G.U; g.setAttribute('aT', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); const m = new THREE.ShaderMaterial({ defines: { USE_FOG: 1 }, side: THREE.DoubleSide, uniforms: { uFogCol: W_.fogCol, uFogSun: W_.fogSun, uSunDir: W_.sunDir, uFogD: W_.fogD, uInk: W_.ink, uTop: W_.skyTop, uTime: W_.time, uNight: W_.night, uFl: W_.flash, tN: { value: G.tex.noise }, uDv: X.dv, uIce: X.u }, vertexShader: vs, fragmentShader: FS }), o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.visible = false; o.matrixAutoUpdate = false; scene.add(o); return o; };
    /* vành pha lê: hàng thấp sát sân, hàng giữa, rồi những cụm cao vút phía ngoài */
    const r = G.rng(912), q = (a, b) => a + r() * (b - a), L = [], add = (a, d, w, h, tilt, side) => { const x = G.ho.x + Math.cos(a) * d, z = G.ho.z + Math.sin(a) * d; L.push([x, Math.max(Y, W.terrain(x, z)) - .16, z, w, h, Math.sin(a) * tilt + Math.cos(a) * side, -Math.cos(a) * tilt + Math.sin(a) * side]); };
    for (let i = 0; i < 84; i++) add(i / 84 * PI * 2 + q(-.03, .03), q(19.9, 21), q(.13, .32), q(.45, 1.5), q(-.25, .5), q(-.35, .35));
    for (let i = 0; i < 54; i++) add(i / 54 * PI * 2 + q(-.05, .05), q(21.2, 23.2), q(.28, .6), q(1.5, 3.7), q(-.12, .5), q(-.3, .3));
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2 + q(-.12, .12), k = q(.75, 1.25), d = q(23.6, 26); for (let j = 0; j < 6; j++) add(a + (j ? q(-.085, .085) : 0), d + (j ? q(-1.6, 1.4) : 0), k * (j ? q(.4, .75) : q(.95, 1.2)), k * (j ? q(2.4, 5.2) : q(6.2, 8.4)), j ? q(-.1, .42) : q(-.06, .12), j ? q(-.42, .42) : q(-.1, .1)); }
    ring = mk(L.length, VS('', `float g=clamp((uIce.z-length(o.xz-uIce.xy)-aT.w*2.6)/3.2,0.,1.), k=1.-pow(1.-g,3.), m=smoothstep(aT.w*.62,aT.w*.62+.34,uIce.w); k*=1.+.16*sin(g*3.1416); p.y*=k; p.xz*=mix(.3,1.,k); vec3 w=(instanceMatrix*vec4(p,1.)).xyz; w.y-=(1.-m)*(sqrt(s2.y)+.4); if(g*m<=0.) w=vec3(0.,-60.,0.);`));
    L.forEach((e, i) => put(ring, i, e[0], e[1], e[2], e[3], e[4], e[5], e[6], r() * 6.3, 0, 0, 0, r())); X.L = L;
    /* gai băng phá mặt hồ trồi lên: aT = lúc mọc, thời gian đứng, 0, hạt giống */
    gai = mk(CS * NC, VS('', `float t=uTime-aT.x, g=clamp(t/.14,0.,1.), e=clamp((t-aT.y)/.22,0.,1.), k=(1.-pow(1.-g,3.))*(1.+.14*sin(clamp(t/.3,0.,1.)*3.1416)); p.y*=k*(1.-e*.96); p.xz*=mix(.4,1.,k)*(1.-e*.55); vec3 w=(instanceMatrix*vec4(p,1.)).xyz; if(t<0.||e>=1.) w=vec3(0.,-60.,0.);`));
    /* mảnh băng văng: bay theo đường ném, tự xoay, chạm mặt băng thì trượt rồi biến mất */
    manh = mk(G.low ? 72 : NM, VS('attribute vec3 aV;', `float t=uTime-aT.x, L=aT.y, y=o.y+aV.y*t-6.6*t*t, f=max(0.,(aV.y+sqrt(aV.y*aV.y+26.4*max(0.,o.y-aT.z)))/13.2), tt=min(t,f)+max(0.,t-f)*.18, a=tt*(5.+vS*9.); vec3 c=M*(p-vec3(0.,.5,0.)), ax=normalize(vec3(sin(vS*40.),.4,cos(vS*40.))); mat3 Rm=mat3(1.); { float s=sin(a), q=cos(a); vec3 u=ax; Rm=mat3(q+u.x*u.x*(1.-q),u.y*u.x*(1.-q)+u.z*s,u.z*u.x*(1.-q)-u.y*s, u.x*u.y*(1.-q)-u.z*s,q+u.y*u.y*(1.-q),u.z*u.y*(1.-q)+u.x*s, u.x*u.z*(1.-q)+u.y*s,u.y*u.z*(1.-q)-u.x*s,q+u.z*u.z*(1.-q)); } nn=Rm*nn; vec3 w=Rm*c*smoothstep(1.,.72,t/L)+vec3(o.x+aV.x*tt,max(y,aT.z),o.z+aV.z*tt); if(t<0.||t>=L) w=vec3(0.,-60.,0.);`));
    manh.geometry.setAttribute('aV', new THREE.InstancedBufferAttribute(new Float32Array(manh.count * 3), 3)); for (const o of [gai, manh]) for (let i = 0; i < o.count; i++) put(o, i, 0, -60, 0, .01, .01, 0, 0, 0, -99, 0, 0, 0);
  };
  const up = o => { o.instanceMatrix.needsUpdate = true; for (const k of ['aT', 'aV']) if (o.geometry.attributes[k]) o.geometry.attributes[k].needsUpdate = true; o.visible = true; };

  /* mảnh băng văng ra từ một điểm: n mảnh, sức văng sp, khổ s */
  X.manh = (x, y, z, n, sp = 5, s = .12, dir) => { if (!manh) return; const t = G.U.time.value, V = manh.geometry.attributes.aV; n = Math.ceil(n * (G.low ? .5 : 1)); { /* vỡ ngay trước mắt thì chỉ còn vụn nhỏ, không che màn hình */ const c = GM.cam.position; s *= clamp((H(x - c.x, z - c.z) - .7) / 4, .16, 1); } for (let i = 0; i < n; i++) { const j = mn = (mn + 1) % manh.count, a = dir === undefined ? R(6.283) : dir + R(-.8, .8), k = sp * R(.3, 1), w = s * R(.35, 1); put(manh, j, x + R(-.2, .2), y, z + R(-.2, .2), w * .5, w * R(1.2, 3.2), R(6.3), R(6.3), R(6.3), t, R(.9, 1.9), Math.max(Y, W.terrain(x, z)) + w * .2, R(0, 1)); V.setXYZ(j, Math.cos(dir === undefined ? a : PI / 2 - a) * k, sp * R(.45, 1.15), Math.sin(dir === undefined ? a : PI / 2 - a) * k); } up(manh); X.mt = 2; };
  /* bụi băng: hạt trắng nhỏ lấp lánh và một làn hơi lạnh */
  X.bui = (x, z, n = 12, r = .6, h = .1) => { FX.burst(x, Y + h, z, n, 2.2 * r + 1, WH, { add: 0, s: .05, L: .7, up: 1.7, g: 5, a: .85 }); FX.p(x, Y + .3, z, R(-.4, .4), .25, R(-.4, .4), R(1, 1.7), .5, [.46, .56, .66], .13, 0, 0, 1, Math.min(3.4, 1.7 * r + 1)); };
  /* cụm gai ở (x, z): r bề ngang, h cao, T đứng bao lâu */
  X.gai = (x, z, r = 1.3, h = 4, T = .75) => {
    const t = G.U.time.value, y = Math.max(Y, W.ground(x, z)) - .2, b = gn = (gn + 1) % NC, a0 = R(6.283), mo = (i, X_, Z_, w, h_, ...o) => { /* không mọc xuyên vào mắt người chơi: dạt ra và thấp lại */ const dx = X_ - P.x, dz = Z_ - P.z, d = H(dx, dz), q = w + 1.05; if (d < q) { const a = d > .05 ? Math.atan2(dz, dx) : R(6.283); X_ = P.x + Math.cos(a) * q; Z_ = P.z + Math.sin(a) * q; h_ = Math.min(h_, 1.5); o[0] *= .3; o[1] *= .3; } put(gai, i, X_, y, Z_, w, h_, ...o); }; mo(b * CS, x, z, r * .34, h, R(-.09, .09), R(-.09, .09), a0, t, T, 0, R(0, 1)); for (let i = 1; i < CS; i++) { const a = a0 + i / (CS - 1) * 6.283 + R(-.25, .25), d = r * R(.32, .78), k = R(.3, .66) * (i & 1 ? 1 : .72), tl = R(.24, .62); mo(b * CS + i, x + Math.cos(a) * d, z + Math.sin(a) * d, r * R(.13, .25), h * k, Math.sin(a) * tl, -Math.cos(a) * tl, a, t + R(0, .07), T + R(-.08, .1), 0, R(0, 1)); } up(gai);
    X.manh(x, Y + .3, z, 7 + r * 4, 3.4 + h * .55, .16); X.bui(x, z, 14, r); gs.push({ x, z, r, h, t: T });
  };

  /* ---------- hồ đông lại, tan ra ---------- */
  X.dong = (x, z) => { Object.assign(X, { k: 1, r: .01, run: 1, t: 0, x, z, kt: 9 }); X.u.value.set(x, z, .01, 1); ring.visible = true; };
  X.san = () => { Object.assign(X, { k: 1, r: FULL, run: 0, t: 9, x: G.ho.x, z: G.ho.z, kt: 9 }); X.u.value.set(X.x, X.z, FULL, 1); ring.visible = true; };
  X.tan = () => { if (X.k <= 0 || X.run < 0) return; X.run = -1; X.t = 0; SND.play('bangT'); GM.shake = Math.max(GM.shake, .7); let i = 0; for (const e of X.L) if (e[4] > 3 && i++ % 5 === 0) GM.after(R(.15, 1.7), () => { X.manh(e[0], e[1] + e[4] * .4, e[2], 9, 5, .4); X.bui(e[0], e[2], 14, 2.4, e[4] * .3); }); };
  X.tat = () => { if (X.k > 0) G.U.snow.value = 0; X.k = X.r = X.run = X.keep = 0; X.who = null; gs.length = 0; X.u.value.set(0, 0, 0, 0); X.dv.value.set(0, 0, 0, 0); SND.al = null; for (const o of [ring, gai, manh]) if (o) o.visible = false; };
  G.updaters.push(dt => X.update(dt));
  /* tên tiếng nước đổi sang tiếng băng */ const AL = { nuocc: 'bangN', nuocn: 'bangG', nuocr: 'bangG', splash: 'bangN', buocn: 'stone' };
  X.update = dt => {
    if (X.k > 0 && GM.state === 'title') X.tat(); if (X.k <= 0) return; X.t += dt; const u = X.u.value, c = GM.cam.position;
    if (X.run > 0) { X.r += dt * lerp(7, 34, ss(.1, 2.2, X.t)); if (X.r >= FULL) { X.r = FULL; X.run = 0; } /* mép băng chạy: bụi tuyết và mảnh băng bật lên */ if (X.r < 60) for (let i = 0; i < 3; i++) if (Math.random() < dt * 50) { const a = R(6.283), x = X.x + Math.cos(a) * X.r, z = X.z + Math.sin(a) * X.r; if (H(x - c.x, z - c.z) < 46 && G.ho.at(x, z)) X.bui(x, z, 5, lerp(.6, 2.6, clamp(X.r / 30))); } }
    if (X.run < 0) { X.k = 1 - X.t / 2.7; if (X.k <= 0) { X.tat(); return; } if (Math.random() < dt * 9) { const a = R(6.283), d = R(1, 22), x = X.x + Math.cos(a) * d, z = X.z + Math.sin(a) * d; G.ho.toe(x, z, 8, 2.4, .08); } }
    u.set(X.x, X.z, X.r, X.k); G.U.snow.value = .8 * clamp(X.r / 50) * clamp(X.k * 1.6); /* sương phủ trắng bờ hồ, cây và tháp */ SND.al = X.k > .55 ? AL : null; X.dv.value.w = damp(X.dv.value.w, X.dk || 0, 5, dt); { const b = GM.boss && GM.boss.id === 'lancelot' ? GM.boss : X.who; if (b) { X.dv.value.x = b.x; X.dv.value.y = b.z; X.dv.value.z = damp(X.dv.value.z, b.lan ? 1 : .22, 6, dt); X.dk = b.death ? 0 : b.lan ? 1.3 : .62; } else { X.dk = 0; X.dv.value.z = damp(X.dv.value.z, 0, 4, dt); } }
    for (let i = gs.length - 1; i >= 0; i--) { const g = gs[i]; if ((g.t -= dt) > 0) continue; gs.splice(i, 1); X.manh(g.x, Y + g.h * .3, g.z, 6 + g.r * 5, 4, .26); X.bui(g.x, g.z, 10, g.r); SA('bangV', g.x, g.z, 0, 40); }
    if (X.mt > 0 && (X.mt -= dt) <= 0) manh.visible = false; if (GM.state === 'pause') return;
    /* trời lạnh: bụi tuyết lơ lửng quanh người xem, thỉnh thoảng mặt hồ rền một tiếng */
    if (Math.random() < dt * (G.low ? 9 : 20)) { const a = R(6.283), d = R(1.5, 11), x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d; FX.p(x, c.y + R(-.4, 3), z, R(-.5, .5), R(-.55, -.2), R(-.5, .5), R(2.4, 4), R(.018, .04), [.85, .94, 1], .85, 0, 0, 0, .015); }
    if (Math.random() < dt * 2.4 && H(c.x - G.ho.x, c.z - G.ho.z) < 60) { const a = R(6.283), d = R(4, 19), x = G.ho.x + Math.cos(a) * d, z = G.ho.z + Math.sin(a) * d, f = G.U.fogCol.value; FX.p(x, Y + .35, z, R(-.35, .35), .02, R(-.35, .35), R(3, 5), 2, [f.r * .9 + .08, f.g * .95 + .11, f.b + .13], .13, 0, 0, 0, 4.6); }
    if (X.run === 0 && GM.state === 'play' && (X.kt -= dt) <= 0) { X.kt = R(7, 13); const a = R(6.283); SND.play('bangN', 0, 0, .28, Math.sin(a) * .7); }
  };
}
