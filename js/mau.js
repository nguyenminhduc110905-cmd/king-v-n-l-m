'use strict';
/* Máu ở mức đồ họa vừa và cao: giọt và tia máu lỏng có khối, có ánh ướt, rơi theo trọng lực rồi loang trên đất; vết chém rách trên thân, máu chảy thành dòng;
   chỗ bị chém đứt phun theo nhịp tim, mảnh rời kéo theo vệt máu */
{
  const { rnd: R, clamp, ss, pick } = G, H = G.hyp, V3 = THREE.Vector3, U = G.U;
  const M = G.mau = { n: 0 }, N = 620, L = [], bin = [], EM = []; let mesh, A, B, nst = 0;
  const v1 = new V3(), v2 = new V3();
  M.on = () => G.tier > 0 && !!mesh;
  M.init = scene => {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const at = k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }; A = at('iA'); B = at('iB'); g.instanceCount = 0;
    mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uSunDir: U.sunDir, uSkyE: U.skyE, uSunCol: U.sunCol, uGnd: U.gnd },
      vertexShader: `attribute vec4 iA,iB; varying vec2 v; varying float vR,vK,vS; varying vec3 vN,vE; void main(){ vS=fract(iA.w*7919.)*6.28;
        vec3 e=cameraPosition-iA.xyz; float ds=length(e); e/=max(ds,.01); float sp=length(iB.xyz); vec3 t=sp>.02?iB.xyz/sp:vec3(0.,1.,0.); vec3 q=t-e*dot(t,e); float fl=length(q); q=fl>.02?q/fl:normalize(cross(e,vec3(.3,.1,.9))); vec3 n=cross(q,e);
        float s0=min(sp*iB.w,.14),w=max(iA.w/sqrt(1.+s0*9.),ds*.00075),l=w+s0*fl; v=position.xy; vR=l/w; vN=n; vE=e; vK=min(1.,iA.w/w+.35)*smoothstep(.45,1.5,ds); vec3 p=iA.xyz+q*position.y*l+n*position.x*w; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `uniform vec3 uSunDir,uSkyE,uSunCol,uGnd; varying vec2 v; varying float vR,vK,vS; varying vec3 vN,vE; void main(){
        float w=mix(1.,.45,smoothstep(.35,-1.,v.y)*smoothstep(1.5,4.,vR))*(1.-min(.34,(vR-1.)*.11)*(.5+.5*sin(v.y*5.5+vS))); /* sợi máu chỗ dày chỗ mỏng */ float x=v.x/w,y=v.y; float d=x*x+y*y; if(d>1.) discard; float z=sqrt(1.-d); vec3 n=normalize(vN*x+vE*z);
        vec3 li=uSkyE*(.55+.35*n.y)+uSunCol*.30*(max(dot(n,uSunDir),0.)+.35*pow(max(dot(-vE,uSunDir),0.),3.))+.05; vec3 c=mix(vec3(.80,.034,.024),vec3(.36,.008,.010),z)*li; vec3 r=reflect(-vE,n);
        c+=uSunCol*pow(max(dot(r,uSunDir),0.),36.)*.55+uSkyE*(.05+.5*pow(1.-z,3.))*smoothstep(-.1,.7,r.y)*.7; gl_FragColor=vec4(c,smoothstep(1.,mix(.62,.25,smoothstep(1.5,5.,vR)),d)*vK); }` })); mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 4; scene.add(mesh);
  };
  /* một giọt: vị trí, vận tốc, bán kính, độ kéo dài thành sợi */
  const giot = M.giot = (x, y, z, vx, vy, vz, r, st = .02, gy = 0) => { let q; const cap = G.tier > 1 ? N : 300; if (L.length >= cap) q = L[M.n = (M.n + 1) % L.length]; else L.push(q = bin.pop() || {}); q.x = x; q.y = y; q.z = z; q.vx = vx; q.vy = vy; q.vz = vz; q.r = r; q.st = st; q.t = 0; q.g = gy || W.ground(x, z); q.T = R(1.1, 1.7); };
  const S = () => G.tier > 1 ? 1 : .55;
  /* nhát chém trúng thịt: màng máu văng dọc theo đường kiếm, nhiều giọt nhỏ, vài giọt lớn */
  M.tia = (x, y, z, n = 10, d) => {
    const m = Math.ceil(n * 3.2 * S()), g = W.ground(x, z); let dx = 0, dy = .4, dz = 0; if (d) { const l = Math.hypot(d[0], d[1], d[2]) || 1; dx = d[0] / l; dy = d[1] / l; dz = d[2] / l; }
    for (let i = 0; i < m; i++) { const u = R(-1, 1), k = R(.2, 1) ** 1.4, v = (d ? 7.2 : 2.4) * k, s = (d ? 1.15 : 2.2) * (1.15 - k * .6), b = Math.random() < .16, r = b ? R(.012, .021) : R(.0035, .010); giot(x + dx * u * .16, y + dy * u * .16 + R(-.05, .05), z + dz * u * .16, dx * v + R(-s, s), dy * v + R(-s, s) + 1.2, dz * v + R(-s, s), r, b ? .007 : .012, g); }
    for (let i = 0; i < 1 + n / 9; i++) FX.p(x + dx * .12 * i, y, z + dz * .12 * i, dx * 1.8 + R(-.4, .4), dy * .8 + .2, dz * 1.8 + R(-.4, .4), R(.25, .5), R(.10, .18), [.34, .012, .014], .3, 0, 1.2, 2.2, .7);
    if (n > 7) { if (d) FX.spray(x, y, z, dx, dy, dz, .7 + Math.min(1.3, n * .05)); const c = n > 14 ? 3 : 2; for (let i = 0; i < c; i++) { const k = R(.4, 1.7); FX.stain(x + dx * k + R(-.3, .3), z + dz * k + R(-.3, .3), R(.16, .3) + n * .01, .3 + k * .12, 16, { d: [dx, dz], el: 1.5 + R(0, .9) }); } }
  };
  /* máu phụt khỏi chỗ vừa đứt */
  M.vot = (x, y, z, dx, dy, dz, n) => { const g = W.ground(x, z), m = Math.ceil(n * 2.6 * S()); for (let i = 0; i < m; i++) { const k = R(1.2, 5.4), r = Math.random() < .22 ? R(.012, .022) : R(.004, .011); giot(x + R(-.03, .03), y + R(-.03, .03), z + R(-.03, .03), dx * k + R(-.9, .9), dy * k + R(-.3, 1.9), dz * k + R(-.9, .9), r, .012, g); } for (let i = 0; i < 1 + n / 10; i++) FX.p(x, y, z, dx * 1.5 + R(-.5, .5), dy + .3, dz * 1.5 + R(-.5, .5), R(.3, .55), R(.12, .2), [.34, .012, .014], .32, 0, 1, 2, .8); };

  /* ---------- vết chém nằm lại trên thân ---------- */
  const nho = (e, w) => { const L = e.vm = e.vm || []; if (L.length >= 3) L.shift(); L.push({ w, t: 0 }); };
  const goi = (x, y, th, s) => clamp(Math.round((x / .8 + .5) * 31), 0, 31) + 32 * clamp(Math.round((y - .7) * 63), 0, 63) + 2048 * clamp(Math.round((th / 2.4 + .5) * 15), 0, 15) + 32768 * s;
  const cao = e => { const J = G.NV && G.NV.h[e.k] && G.NV.h[e.k].J; return J ? [J.hip[1] + .14, J.neck[1] - .1] : [1.06, 1.4]; };
  M.vet = (e, q, c) => { /* c: hướng lưỡi kiếm [sang phải, lên] theo mắt người chém */
    if (!M.on() || e.k === 'dragon' || e.mini) return; const P = G.player, cs = Math.cos(e.yaw), sn = Math.sin(e.yaw), dx = q.x - e.x, dz = q.z - e.z, lz = dx * sn + dz * cs, [a, b] = cao(e); let l = c ? c[0] * (Math.cos(P.yaw) * cs + Math.sin(P.yaw) * sn) : R(-1, 1), u = c ? c[1] : R(-1, 1); if (l < 0) { l = -l; u = -u; }
    nho(e, goi(clamp((dx * cs - dz * sn) / (e.sc || 1) * .5, -.12, .12) + R(-.07, .07), R(a, b), clamp(Math.atan2(u, Math.max(l, .05)) + R(-.12, .12), -1.2, 1.2), lz < 0 ? 1 : 0)); if (EM.length < 14) EM.push({ e, k: 0, t: 0, T: R(1, 1.8), y: q.y - e.y, x: dx, z: dz, c: 0 });
  };
  /* một phần thân vừa bị chém rời: gốc phun theo nhịp tim, máu chảy dọc xuống thân */
  M.dut = (e, p) => { if (!M.on()) return; if (e.k !== 'dragon' && !e.mini) { const s = p.b & 15 ? (p.b < 4 ? .3 : -.3) : 0; if (p.b < 32) for (const f of [0, 1]) nho(e, goi(s * .8, cao(e)[1] + .06, 0, f)); } if (p.b === 1024) return; if (EM.length >= 14) EM.shift(); EM.push({ e, k: p.b, t: 0, T: p.b === 512 ? 1.2 : p.b === 16 ? 2.8 : 2.2, c: 0 }); };
  /* chẻ đôi: máu trào dọc theo mặt cắt */
  M.che = q => { if (M.on()) EM.push({ e: q.a, k: -1, q, t: 0, T: .9, c: 0 }); };
  const AX = new V3(1, 0, 0), goc = (e, m) => { /* chỗ cụt đang ở đâu, hướng ra ngoài: tính cả lúc xác đang đổ */
    const J = G.fin.joint(e, m), I = G.fin.INF[m]; v1.copy(J.p); v2.set(...I.c).normalize().applyQuaternion(J.q); const f0 = e.death > 0 && !(e.fin || e.rl) && !(e.cut > 2047) ? ss(.06, .34, e.death) : 0; if (f0 > 0) { const s = e.flT ? e.flT === 2 ? 1.42 : -1.38 : (e.seed * 3.5) % 1 < .5 ? -1.38 : 1.42, f = f0 * f0 * s, cs = Math.cos(e.yaw), sn = Math.sin(e.yaw), rot = (o, t) => { const x = o.x * cs - o.z * sn, z = o.x * sn + o.z * cs, y = o.y, c = Math.cos(f), n = Math.sin(f), Y = y * c - z * n, Z = y * n + z * c; o.set(x * cs + Z * sn, Y + t, Z * cs - x * sn); }; v1.x -= e.x; v1.y -= e.y; v1.z -= e.z; rot(v1, Math.abs(f) * .09); v1.x += e.x; v1.y += e.y; v1.z += e.z; rot(v2, 0); }
  };
  const phun = (q, dt) => {
    const { e } = q; q.t += dt; if (q.t >= q.T || e.off || e.death > .82) return true; const lv = S(), sc = e.sc || 1, u = q.t / q.T;
    if (!q.k) { /* vết rách: rỉ máu theo người đang di chuyển */ q.c += dt * 26 * (1 - u) * lv; const a = e.yaw; for (; q.c > 1; q.c--) giot(e.x + q.x + R(-.08, .08), e.y + q.y + R(-.1, .04), e.z + q.z + R(-.08, .08), q.x * R(.2, 1.4) + R(-.3, .3), R(-.4, .5), q.z * R(.2, 1.4) + R(-.3, .3), R(.004, .010), .02, e.y); return false; }
    if (q.k < 0) { const { th, up, b } = q.q, c = Math.cos(e.yaw), s = -Math.sin(e.yaw), h = (e.d ? e.d.h : 2); q.c += dt * 90 * (1 - u) * lv; for (; q.c > 1; q.c--) { const w = R(-1, 1), y = up ? R(.3, h * .92) : h * .5 + w * .3 * sc, o = up ? 0 : -w * .3 * sc * Math.sign(th), z = R(-.1, .1); giot(e.x + c * o + z * -s, e.y + y, e.z + s * o + z * c, c * R(-1.6, 1.6), R(-.2, 1.6), s * R(-1.6, 1.6), R(.005, .015), .016, e.y); } return false; }
    goc(e, q.k); const pu = Math.max(0, Math.sin(q.t * 9.5 + .6)) ** 2, dc = Math.exp(-q.t * 1.05), big = q.k === 16 ? 1 : q.k === 512 ? .5 : .72, sp = (1 + 4.3 * pu * dc) * big * Math.sqrt(sc); q.c += dt * (30 + 260 * pu * dc) * lv * (q.k === 512 ? 1.5 : 1);
    for (; q.c > 1; q.c--) { const k = sp * R(.78, 1.08), f = R(0, 1) * dt, r = (Math.random() < .4 ? R(.010, .018) : R(.005, .011)) * Math.sqrt(sc), j = q.k === 512 ? .12 : .02, ja = Math.random() < .7 ? .10 : .45; /* phần lớn bám nhau thành tia, số ít toé ra */ giot(v1.x + v2.x * k * f + R(-j, j) * sc, v1.y + v2.y * k * f, v1.z + v2.z * k * f + R(-j, j) * sc, v2.x * k + ja * R(-1, 1), v2.y * k + ja * R(-.7, 1), v2.z * k + ja * R(-1, 1), r, .022, e.y); }
    q.s = (q.s || 0) - dt; if (q.s <= 0) { q.s = .5; const g = W.ground(v1.x, v1.z); if (v1.y - g < .5 * sc) { q.s = 9; FX.stain(v1.x + v2.x * .2, v1.z + v2.z * .2, R(.55, .8) * Math.sqrt(sc) * (q.k === 512 ? 1.3 : 1), 0, 24, { gr: 3.4 }); } } return false;
  };
  /* mảnh rời còn đang bay thì kéo theo một vệt máu */
  M.vet_ = (p, dt) => { p.dr = (p.dr || 0) + dt * 75 * S() * Math.max(.12, 1 - p.t * .7); for (; p.dr > 1; p.dr--) { const k = R(0, 1) * dt, o = v1.copy(p.cm).applyQuaternion(p.q).normalize(); giot(p.jx - p.vx * k, p.jy - p.vy * k, p.jz - p.vz * k, p.vx * .45 - o.x * 1.3 + R(-.35, .35), p.vy * .45 - o.y * 1.3 + R(-.3, .3), p.vz * .45 - o.z * 1.3 + R(-.35, .35), R(.004, .013), .018, p.y - 2); } };
  M.clear = () => { L.length = EM.length = 0; if (mesh) { mesh.visible = false; mesh.geometry.instanceCount = 0; } };
  M.update = dt => {
    if (!mesh) return; nst = Math.max(0, nst - dt * 40); for (let i = EM.length - 1; i >= 0; i--) if (phun(EM[i], dt)) EM.splice(i, 1);
    for (const e of GM.D) if (e.vm) for (const w of e.vm) if (w.t < 3.4) w.t += dt;
    if (!L.length) { if (mesh.visible) { mesh.visible = false; } return; } const a = A.array, b = B.array, dr = Math.exp(-.35 * dt), ke = .3 + .7 * clamp(GM.ts, 0, 1); /* lúc quay chậm giọt co lại gần tròn */ let n = 0;
    for (let i = 0; i < L.length; i++) {
      const q = L[i]; q.t += dt; q.vy -= 10.6 * dt; q.vx *= dr; q.vz *= dr; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; let end = q.t > q.T; if (q.y < q.g + .5) { const g = q.vy < 0 || q.y < q.g ? W.ground(q.x, q.z) : -1e9; if (q.y < g + .01) { end = true; if (q.t > .06 && nst < 7 && Math.random() < (q.r > .014 ? .62 : .14)) { nst++; const h = H(q.vx, q.vz); FX.stain(q.x, q.z, q.r * R(3.4, 6.5), 0, R(9, 14), { d: [q.vx, q.vz], el: 1 + Math.min(1.7, h * .3), s: 1 }); if (q.r > .019) for (let j = 0; j < 2; j++) giot(q.x, g + .03, q.z, q.vx * .25 + R(-.8, .8), R(.6, 1.5), q.vz * .25 + R(-.8, .8), R(.004, .008), .02, g); } } }
      if (end) { bin.push(q); L[i] = L[L.length - 1]; L.pop(); i--; continue; } const j = n++ * 4, k = q.t < .5 ? 1 : 1 - (q.t - .5) * .35; a[j] = q.x; a[j + 1] = q.y; a[j + 2] = q.z; a[j + 3] = q.r * Math.min(1, .5 + q.t * 9) * (q.t > q.T - .2 ? (q.T - q.t) * 5 : 1); b[j] = q.vx; b[j + 1] = q.vy; b[j + 2] = q.vz; b[j + 3] = q.st * k * ke;
    }
    mesh.geometry.instanceCount = n; mesh.visible = n > 0; if (n) { G.up(A, n); G.up(B, n); }
  };
}
