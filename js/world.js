'use strict';
/* Thế giới: vật liệu, địa hình, trời, nước, cỏ, rừng */
const W = G.W = { size: 900, N: 200, half: 450, limit: 300, places: {} };

/* ---------- uniform dùng chung ---------- */
Object.assign(G.U, {
  time: { value: 0 }, /* màu viền khi thân xác tan đi */ tan: { value: new THREE.Color(3.2, .8, .12) }, sunDir: { value: new THREE.Vector3(.5, .5, .5) }, sunCol: { value: new THREE.Color(1, 1, 1) }, fogCol: { value: new THREE.Color() }, fogSun: { value: new THREE.Color() },
  skyTop: { value: new THREE.Color() }, night: { value: 0 }, fogD: { value: .0021 }, ink: { value: 0 } /* 0..1: cảnh vật phai thành sắc bạc, dùng trong lãnh địa */, gnd: { value: new THREE.Color() }, skyE: { value: new THREE.Color() }, cam: { value: new THREE.Vector3() }, storm: { value: 0 }, flash: { value: 0 }, snow: { value: 0 }, gale: { value: 0 } /* gió giật 0..1 */, hole: { value: new THREE.Vector4(0, 1, 0, 0) } /* lỗ hổng trên mây: hướng, độ mở */, cut: { value: new THREE.Vector4(0, 0, 1, 0) }, sub: { value: new THREE.Vector3() }
});
{ // sương mù có ánh mặt trời, dùng cho mọi vật liệu
  const S = THREE.ShaderChunk;
  /* VFOG: vật có lưới dày thì tính sương ngay ở từng đỉnh, đỡ hẳn việc cho từng điểm ảnh (điện thoại) */
  const F = (v, c, a) => `float fd=length(${v}); vec3 fv=${v}/max(fd,.001); float ff=1.-exp(-fd*fd*uFogD*uFogD); float wy=cameraPosition.y+${v}.y; ff=clamp(ff+(1.-exp(-fd*.0022))*.35*exp(-max(wy,0.)*.06),0.,1.);
 float fs=max(dot(fv,uSunDir),0.); fs*=fs*fs*fs*fs; ${c}`;
  S.fog_pars_vertex = '#ifdef USE_FOG\n#ifdef VFOG\n uniform vec3 uFogCol,uFogSun,uSunDir; uniform float uFogD; varying vec4 vFogC;\n#else\n varying vec3 vFogV;\n#endif\n uniform float uInk;\n#endif';
  /* trong lãnh địa: núi đồi ở xa hạ phẳng xuống chân trời, chỉ còn trời và kiếm */ S.fog_vertex = `#ifdef USE_FOG\n if(uInk>0.){ vec3 iw=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz; float id=length(iw.xz), iy=(min(iw.y,id*.02)-iw.y)*min(1.,uInk*1.4)*smoothstep(110.,230.,id); mvPosition.xyz+=viewMatrix[1].xyz*iy; gl_Position=projectionMatrix*mvPosition; }\n#ifdef VFOG\n { vec3 fw=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz; ${F('fw', 'vFogC=vec4(mix(uFogCol,uFogSun,fs*.75),ff);')} }\n#else\n vFogV = (vec4(mvPosition.xyz,0.)*viewMatrix).xyz;\n#endif\n#endif`;
  S.fog_pars_fragment = `#ifdef USE_FOG
#ifdef VFOG
 varying vec4 vFogC;
#else
 uniform vec3 uFogCol,uFogSun,uSunDir; uniform float uFogD; varying vec3 vFogV;
#endif
 uniform float uInk;
#endif`;
  S.fog_fragment = `#ifdef USE_FOG
 if(uInk>0.) gl_FragColor.rgb=mix(gl_FragColor.rgb,dot(gl_FragColor.rgb,vec3(.3,.59,.11))*vec3(.90,.97,1.12),uInk);
#ifdef VFOG
 gl_FragColor.rgb=mix(gl_FragColor.rgb,vFogC.rgb,vFogC.a);
#else
 { ${F('vFogV', 'gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(uFogCol,uFogSun,fs*.75),ff);')} }
#endif
#endif`;
  /* đèn điểm đang tắt thì bỏ qua hẳn phép tính của nó */
  S.lights_pars_begin = S.lights_pars_begin.replace(/(void getPointLightInfo\([^{]*\{)([\s\S]*?)(\n\t\})/, (_, a, b, c) => a + '\n light.color=vec3(0.); light.direction=vec3(0.,1.,0.); light.visible=false; if(pointLight.color.r+pointLight.color.g+pointLight.color.b>.001){' + b + '\n }' + c);
}
{ // bóng đổ: 4 mẫu nội suy thay cho 17 mẫu, mờ dần ở rìa
  const S = THREE.ShaderChunk; S.shadowmap_pars_fragment = S.shadowmap_pars_fragment.replace(/#if defined\( SHADOWMAP_TYPE_PCF \)[\s\S]*?#elif/, `#if defined( SHADOWMAP_TYPE_PCF )
   vec2 ts=1./shadowMapSize, sq=shadowCoord.xy*shadowMapSize-.5, sf=fract(sq), sb=(floor(sq)+.5)*ts; float sz=shadowCoord.z;
   shadow=mix(mix(texture2DCompare(shadowMap,sb,sz),texture2DCompare(shadowMap,sb+vec2(ts.x,0.),sz),sf.x),mix(texture2DCompare(shadowMap,sb+vec2(0.,ts.y),sz),texture2DCompare(shadowMap,sb+ts,sz),sf.x),sf.y);
   vec2 se=abs(shadowCoord.xy-.5)*2.; shadow=mix(shadow,1.,smoothstep(.84,1.,max(se.x,se.y)));
  #elif`);
}
// gắn uniform chung + đoạn mã riêng cho vật liệu
/* động đất: mặt đất, nhà, cây, người đều trồi sụt theo cùng một hàm sóng. a: tâm x z, độ rung, giờ. b: bán kính và độ cao của đợt sóng, độ lún và bề rộng chỗ lún */
const QK = G.QK = { on: 0, a: { value: new THREE.Vector4() }, b: { value: new THREE.Vector4(0, 0, 0, 12) }, glsl: `uniform vec4 uQa,uQb; float qkH(vec2 p){ vec2 v=p-uQa.xy; float d=length(v), e=(d-uQb.x)/6., i=e+1.7, w=(d-uQb.w)/4.;
 return uQa.z*(1.-smoothstep(38.,88.,d))*(sin(d*.36-uQa.w*9.)*.6+sin(v.x*.31+uQa.w*13.)*sin(v.y*.27-uQa.w*11.)*.7)+uQb.y*(exp(-e*e)-.5*exp(-i*i))+uQb.z*(.3*exp(-w*w)-1.+smoothstep(0.,uQb.w,d)); }`,
  h(x, z) { const a = QK.a.value, b = QK.b.value, X = x - a.x, Z = z - a.y, d = G.hyp(X, Z), e = (d - b.x) / 6, i = e + 1.7, w = (d - b.w) / 4; return a.z * (1 - G.ss(38, 88, d)) * (Math.sin(d * .36 - a.w * 9) * .6 + Math.sin(X * .31 + a.w * 13) * Math.sin(Z * .27 - a.w * 11) * .7) + b.y * (Math.exp(-e * e) - .5 * Math.exp(-i * i)) + b.z * (.3 * Math.exp(-w * w) - 1 + G.ss(0, b.w, d)); } };
G.hook = (m, key, f) => {
  if (G.lite && /^(terrain|grass|wheat|leaf|pine|faraway|actor|nv|manh|mini)/.test(key || '')) m.defines = { ...m.defines, VFOG: 1 };
  m.fog = true; m.onBeforeCompile = s => { const U = G.U; Object.assign(s.uniforms, { uFogCol: U.fogCol, uFogSun: U.fogSun, uSunDir: U.sunDir, uFogD: U.fogD, uInk: U.ink, uTime: U.time, uNight: U.night, uGnd: U.gnd, uSkyE: U.skyE, uSunCol: U.sunCol, uCam: U.cam, uSnow: U.snow }); f && f(s); if (!/^(xcal|room|toy|eagle|crow|far$)/.test(key || '')) { s.uniforms.uQa = QK.a; s.uniforms.uQb = QK.b; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + QK.glsl).replace('#include <project_vertex>', `#include <project_vertex>
      if(uQa.z+uQb.y+uQb.z>.002){ vec4 qw=vec4(transformed,1.);
      #ifdef USE_INSTANCING
       qw=instanceMatrix*qw;
      #endif
       qw=modelMatrix*qw; float qh=qkH(qw.xz); ${key === 'terrain' ? 'vNormal=normalize(vNormal-mat3(viewMatrix)*vec3(qkH(qw.xz+vec2(1.5,0.))-qh,0.,qkH(qw.xz+vec2(0.,1.5))-qh)*.9);' : ''} mvPosition.xyz+=viewMatrix[1].xyz*qh; gl_Position=projectionMatrix*mvPosition; }`); } if (!/^(actor|nv|dragon|xcal|eagle)/.test(key || '')) s.fragmentShader = s.fragmentShader.replace('#include <lights_lambert_fragment>', 'if(uSnow>.01){ float su=(vec4(normal,0.)*viewMatrix).y; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.86,.96),uSnow*smoothstep(.25,.75,su)); }\n#include <lights_lambert_fragment>').replace('#include <common>', '#include <common>\nuniform float uSnow;'); };
  m.customProgramCacheKey = () => key || 'base'; return m;
};
const lam = (o, key, f) => G.hook(new THREE.MeshLambertMaterial({ vertexColors: true, ...o }), key, f);
G.lam = lam;

/* ---------- hình thể mặt đất ---------- */
W.riverX = z => 100 + 20 * Math.sin(z * .012 + .6) + 8 * Math.sin(z * .029 + 2);
W.bridge = { z: 4, x0: W.riverX(4) - 24, x1: W.riverX(4) + 24, w: 3.1 };
W.bridge.cx = (W.bridge.x0 + W.bridge.x1) / 2;
W.flats = [[0, 0, 72, 118, 4], [-160, -140, 50, 118, 27], [8, 140, 62, 112, 5.2], [-54, 128, 8, 40, 9.5], [172, 60, 24, 52, 6.5], [-70, 226, 26, 60, 8], [40, -168, 18, 48, 9], [-175, 85, 18, 45, 10], [204, -168, 40, 84, 15], [W.bridge.x0 - 6, 4, 8, 26, 4], [W.bridge.x1 + 8, 4, 12, 34, 4.4]];
const rawH = (x, z) => {
  let h = 6 + G.fbm(x * .0075 + 3, z * .0075 + 8, 4) * 15 + G.fbm(x * .03, z * .03, 3) * 1.8;
  for (const f of W.flats) { const d = G.hyp(x - f[0], z - f[1]); if (d < f[3]) h = G.lerp(f[4] + G.fbm(x * .05, z * .05, 2) * .25, h, G.ss(f[2], f[3], d)); }
  const r = G.hyp(x, z), d = Math.abs(x - W.riverX(z)), m = G.ss(285, 450, r) * G.ss(14, 120, d);
  h += m * (22 + 150 * G.ridge(x * .0072 + 5, z * .0072 + 2, 5));
  const w = 1 - G.ss(9, 32, d); return G.lerp(h, Math.min(h, -3), w * w * (3 - 2 * w));
};
W.initHeights = () => {
  const n = W.N + 1, H = W.H = new Float32Array(n * n), s = W.size / W.N;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) H[j * n + i] = rawH(i * s - W.half, j * s - W.half);
  const h = new Uint16Array(n * n); for (let i = 0; i < h.length; i++) h[i] = THREE.DataUtils.toHalfFloat(H[i]);
  const t = G.tex.height = new THREE.DataTexture(h, n, n, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
};
W.terrain = (x, z) => {
  const s = W.size / W.N, n = W.N + 1, u = G.clamp((x + W.half) / s, 0, W.N - .001), v = G.clamp((z + W.half) / s, 0, W.N - .001), i = u | 0, j = v | 0, a = u - i, b = v - j, H = W.H, k = j * n + i;
  return a + b < 1 ? H[k] + (H[k + 1] - H[k]) * a + (H[k + n] - H[k]) * b : H[k + n + 1] + (H[k + n] - H[k + n + 1]) * (1 - a) + (H[k + 1] - H[k + n + 1]) * (1 - b);
};
const B_ = W.bridge; W.deck = x => { const t = (x - B_.x0) / (B_.x1 - B_.x0); return 4.15 + 1.9 * Math.sin(G.clamp(t) * Math.PI); };
W.ground = (x, z) => { const t = W.terrain(x, z); if (t < .32 && W.lake && W.lake(x, z)) return .32; /* Nàng Hồ cho đi trên mặt nước */ return Math.abs(z - B_.z) < B_.w + .3 && x > B_.x0 - 1 && x < B_.x1 + 1 ? Math.max(t, W.deck(x)) : t; };
W.normal = (x, z) => { const e = 2.5, a = W.terrain(x - e, z) - W.terrain(x + e, z), b = W.terrain(x, z - e) - W.terrain(x, z + e), l = G.hyp(a, 2 * e, b); return [a / l, 2 * e / l, b / l]; };

/* ---------- va chạm ---------- */
W.hash = new Map(); W.cols = []; const HC = 8;
W.addCol = c => { W.cols.push(c); const r = c.r ?? G.hyp(c.hx, c.hz); for (let i = Math.floor((c.x - r) / HC); i <= Math.floor((c.x + r) / HC); i++) for (let j = Math.floor((c.z - r) / HC); j <= Math.floor((c.z + r) / HC); j++) { const k = i * 4096 + j; let a = W.hash.get(k); if (!a) W.hash.set(k, a = []); a.push(c); } return c; };
W.colBox = (x, z, hx, hz, ry = 0) => W.addCol({ x, z, hx, hz, c: Math.cos(ry), s: Math.sin(ry) });
W.colCir = (x, z, r) => W.addCol({ x, z, r });
W.collide = (p, R) => {
  let hit = false; const i0 = Math.floor((p.x - R) / HC), i1 = Math.floor((p.x + R) / HC), j0 = Math.floor((p.z - R) / HC), j1 = Math.floor((p.z + R) / HC);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const a = W.hash.get(i * 4096 + j); if (!a) continue;
    for (const c of a) {
      if (c.off) continue; const dx = p.x - c.x, dz = p.z - c.z;
      if (c.r !== undefined) { const m = c.r + R, d = dx * dx + dz * dz; if (d < m * m) { const l = Math.sqrt(d) || .001; p.x = c.x + dx / l * m; p.z = c.z + dz / l * m; hit = true; } }
      else { const lx = dx * c.c - dz * c.s, lz = dx * c.s + dz * c.c, ox = c.hx + R - Math.abs(lx), oz = c.hz + R - Math.abs(lz); if (ox > 0 && oz > 0) { let nx = lx, nz = lz; if (ox < oz) nx = Math.sign(lx || 1) * (c.hx + R); else nz = Math.sign(lz || 1) * (c.hz + R); p.x = c.x + nx * c.c + nz * c.s; p.z = c.z - nx * c.s + nz * c.c; hit = true; } }
    }
  }
  return hit;
};
W.probe = (x, z, R) => { const a = W.hash.get(Math.floor(x / HC) * 4096 + Math.floor(z / HC)); if (a) for (const c of a) { if (c.off) continue; const dx = x - c.x, dz = z - c.z; if (c.r !== undefined ? dx * dx + dz * dz < (c.r + R) ** 2 : Math.abs(dx * c.c - dz * c.s) < c.hx + R && Math.abs(dx * c.s + dz * c.c) < c.hz + R) return c; } return null; };
W.free = (x, z, R = .6) => { const p = { x, z }; return !W.collide(p, R) && W.ground(x, z) > .3 && G.hyp(x, z) < W.limit; };
/* đi bộ thẳng từ a tới b có tới nơi không; trả về điểm xa nhất đi tới được */
W.reach = (ax, az, bx, bz, R) => { const p = { x: ax, z: az }, d = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(d / .6)); for (let i = 1; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; W.move(p, x, z, R); if (Math.hypot(p.x - x, p.z - z) > 1.6) break; } p.ok = Math.hypot(p.x - bx, p.z - bz) < .8; return p; };
W.move = (p, nx, nz, R) => { // trượt theo tường, bờ nước, ranh giới
  const ox = p.x, oz = p.z; p.x = nx; p.z = nz; W.collide(p, R); W.collide(p, R);
  const g = W.ground(p.x, p.z); if (g < .15 && !(g > W.ground(ox, oz)) /* lỡ rơi xuống nước thì vẫn leo lên bờ được */) { if (W.ground(p.x, oz) >= .15) p.z = oz; else if (W.ground(ox, p.z) >= .15) p.x = ox; else { p.x = ox; p.z = oz; } }
  if (Math.abs(p.z - B_.z) < B_.w + 1.2 && p.x > B_.x0 + 7 && p.x < B_.x1 - 7) p.z = G.clamp(p.z, B_.z - B_.w + .45, B_.z + B_.w - .45);
  const r = G.hyp(p.x, p.z); if (r > W.limit) { p.x *= W.limit / r; p.z *= W.limit / r; }
};

/* ---------- đường sá và mặt nạ mặt đất ---------- */
W.roads = {
  south: [[0, 18], [1, 45], [2, 72], [-6, 100], [-26, 140], [-40, 175], [-58, 205], [-70, 222]],
  east: [[18, 4], [60, 4], [B_.x0, 4], [B_.x1, 4], [156, 14], [168, 38], [172, 60]],
  castle: [[-18, -6], [-48, -26], [-76, -58], [-104, -88], [-124, -106], [-140, -121]],
  west: [[-18, 4], [-54, 6], [-84, 16], [-120, 42], [-150, 66], [-175, 84]],
  north: [[20, -12], [38, -46], [46, -90], [44, -130], [40, -166]],
  dark: [[156, 14], [172, -30], [182, -80], [194, -130], [204, -160]],
  farm: [[2, 72], [26, 84], [44, 92]]
};
const M = 1024;
W.initMask = () => {
  const [c, x] = G.cv(M), k = M / W.size, X = v => (v + W.half) * k; x.fillStyle = '#000'; x.fillRect(0, 0, M, M); x.globalCompositeOperation = 'lighter'; x.lineCap = x.lineJoin = 'round';
  const line = (p, w, col) => { for (const [f, a] of [[1.7, .3], [1.25, .4], [.8, .5]]) { x.strokeStyle = `rgba(${col},${a})`; x.lineWidth = w * f * k; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(X(q[0]), X(q[1])) : x.moveTo(X(q[0]), X(q[1]))); x.stroke(); } };
  const disc = (px, pz, r, col, a = 1) => { const g = x.createRadialGradient(X(px), X(pz), r * k * .55, X(px), X(pz), r * k); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.beginPath(); x.arc(X(px), X(pz), r * k, 0, 7); x.fill(); };
  for (const n in W.roads) line(W.roads[n], n === 'farm' ? 2.6 : 4.4, '255,0,0');
  x.fillStyle = 'rgba(0,255,0,.95)'; x.fillRect(X(-23), X(-27), 46 * k, 50 * k); // quảng trường lát đá
  line([[20, 4], [70, 4]], 5.2, '0,255,0'); line([[0, 20], [1, 68]], 5.2, '0,255,0'); line([[-20, 4], [-66, 10]], 5.2, '0,255,0'); line([[-18, -8], [-44, -24]], 5, '0,255,0');
  disc(-160, -140, 44, '0,255,0', .85); disc(172, 60, 22, '255,0,0', .6); disc(-70, 226, 26, '255,0,0', .6); disc(40, -168, 17, '255,0,0', .8); disc(-175, 85, 16, '255,0,0', .8); disc(204, -168, 52, '255,0,0', 1); disc(-54, 128, 9, '255,0,0', .7);
  W.fields = [[6, 100, 36, 42], [46, 100, 40, 42], [6, 148, 36, 40], [46, 148, 38, 40], [-24, 78, 20, 20]];
  for (const f of W.fields) { x.fillStyle = f[0] === -24 ? 'rgba(0,0,255,.56)' : 'rgba(0,0,255,1)'; x.fillRect(X(f[0]), X(f[1]), f[2] * k, f[3] * k); }
  for (const [hx, hz] of W.houseSpots || []) disc(hx, hz, 9.5, '255,0,0', .55);
  W.mask = x.getImageData(0, 0, M, M).data; const t = G.tex.mask = G.mkTex(c, { linear: 1, clamp: 1, aniso: 1 }); t.flipY = false; W.maskCanvas = c;
};
W.maskAt = (x, z) => { const i = G.clamp((x + W.half) / W.size * M | 0, 0, M - 1), j = G.clamp((z + W.half) / W.size * M | 0, 0, M - 1), k = (j * M + i) * 4; return [W.mask[k], W.mask[k + 1], W.mask[k + 2]]; };

/* sắc cỏ và lúa tính một lần trên CPU cho từng đỉnh, từng bụi */
let nd; const noiseAt = (x, y, c) => { if (!nd) { const i = G.tex.noise.image; nd = i.getContext('2d').getImageData(0, 0, 256, 256).data; } const u = ((x % 1) + 1) % 1 * 256 | 0, v = 255 - (((y % 1) + 1) % 1 * 256 | 0); return nd[(v * 256 + u) * 4 + c] / 255; };
const macro = (x, z) => G.ss(.25, .75, noiseAt(x * .0045, z * .0045, 0)), GA = [.19, .27, .075], GB = [.40, .40, .135], HA = [.50, .32, .10], HB = [.70, .48, .17];

W.buildTerrain = scene => {
  const T = G.tex, m = lam({ vertexColors: false }, 'terrain', s => {
    Object.assign(s.uniforms, { tGrass: { value: T.grass }, tDirt: { value: T.dirt }, tCobble: { value: T.cobble }, tRock: { value: T.rock }, tMask: { value: T.mask }, tNoise: { value: T.noise } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aT; varying vec3 vW,vN2; varying float vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;vN2=normal;vT=aT;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW,vN2; varying float vT; uniform sampler2D tGrass,tDirt,tCobble,tRock,tMask,tNoise;
${!G.lite ? `#define TS(t,uv,k,n) textureGrad(t,uv,dX.xz*k,dY.xz*k)` : `/* máy vừa và yếu: tự tính mức nét, một lần lấy mẫu là đủ, vẫn nét khi nhìn xéo */
 float lgG; \n#define TS(t,uv,k,n) textureLod(t,uv,lgG+n)`}`).replace('#include <map_fragment>', `
      vec2 P=vW.xz; vec3 dX=dFdx(vW), dY=dFdy(vW); ${!G.lite ? '' : 'float dA=dot(dX.xz,dX.xz), dB=dot(dY.xz,dY.xz), lM=.5*log2(max(max(dA,dB),1e-12)), lm=.5*log2(max(min(dA,dB),1e-12)); lgG=lM-min(1.,(lM-lm)*.5);'} vec3 mk=texture2D(tMask,P/${W.size}.+.5).rgb; float nz=texture2D(tNoise,P*.045).g, nf=texture2D(tNoise,P*.16).r; float dist=length(vW-cameraPosition);
      ${!G.lite ? 'vec3 gd=mix(texture2D(tGrass,P*.16).rgb,texture2D(tGrass,P*.037).rgb,.4)*2.35;' : 'vec3 gd=TS(tGrass,P*.16,.16,6.36).rgb*2.35*mix(.88,1.12,nf);'} vec3 col=mix(vec3(.19,.27,.075),vec3(.40,.40,.135),vT)*mix(.78,1.22,nz)*gd;
      float slope=1.-vN2.y, rk=smoothstep(.16,.34,slope+(nz-.5)*.18)*smoothstep(3.,8.,vW.y+slope*20.);
      if(rk>.01){ bool ax=abs(vN2.z)>abs(vN2.x); vec2 ru=ax?vW.xy:vW.zy, rx=ax?dX.xy:dX.zy, ry=ax?dY.xy:dY.zy; ${!G.lite ? 'vec3 rock=textureGrad(tRock,ru*.03,rx*.03,ry*.03).rgb*mix(.7,1.35,textureGrad(tNoise,ru*.011,rx*.011,ry*.011).r)' : 'float rl=.5*log2(max(max(dot(rx,rx),dot(ry,ry)),1e-12)); vec3 rock=textureLod(tRock,ru*.03,rl+3.6).rgb*mix(.7,1.35,textureLod(tNoise,ru*.011,rl+1.3).r)'}*mix(vec3(.6,.58,.56),vec3(1.,.96,.9),nz)*.95; col=mix(col,mix(rock,col*1.1,.22),rk); }
      float hi=smoothstep(95.,138.,vW.y+(nz-.5)*46.-slope*46.); col=mix(col,vec3(.86,.89,.95),hi);
      float bank=1.-smoothstep(.5,2.2,vW.y+(nf-.5)*1.4), wf=smoothstep(.42,.6,mk.b+(nf-.5)*.24), rd=smoothstep(.34,.62,mk.r+(nf-.5)*.5)*(1.-wf*.7), cb=smoothstep(.36,.56,mk.g+(nf-.5)*.42);
      if(bank+rd>.01){ vec3 dirt=TS(tDirt,P*.2,.2,6.68).rgb; col=mix(col,dirt*vec3(.62,.55,.43),bank); if(wf<.01) col=mix(col,dirt*vec3(.74,.66,.54)*(.85+.3*nz),rd); }
      if(wf>.01){ vec3 wt=mix(vec3(.50,.32,.10),vec3(.70,.48,.17),nz), wh=wt*(.62+.38*sin(P.x*4.2+nz*2.))*mix(1.,.9,nf); col=mix(col,mix(wh,wt*.86,smoothstep(20.,50.,dist)),wf); }
      if(cb>.01) col=mix(col,TS(tCobble,P*.52,.52,8.06).rgb*vec3(.86,.79,.69)*(.78+.5*nz),cb);
      diffuseColor.rgb=col;`);
  });
  const C = 5, q = W.N / C, s = W.size / W.N, n = W.N + 1;
  for (let cj = 0; cj < C; cj++) for (let ci = 0; ci < C; ci++) {
    const p = [], nr = [], ix = [], tn = []; for (let j = 0; j <= q; j++) for (let i = 0; i <= q; i++) { const gi = ci * q + i, gj = cj * q + j, a = Math.max(0, gi - 1), b = Math.min(W.N, gi + 1), c = Math.max(0, gj - 1), d = Math.min(W.N, gj + 1); p.push(gi * s - W.half, W.H[gj * n + gi], gj * s - W.half); tn.push(macro(gi * s - W.half, gj * s - W.half)); const nx = W.H[gj * n + a] - W.H[gj * n + b], nz = W.H[c * n + gi] - W.H[d * n + gi], l = G.hyp(nx, 2 * s, nz); nr.push(nx / l, 2 * s / l, nz / l); }
    for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) { const a = j * (q + 1) + i, b = a + 1, c = a + q + 1, d = c + 1; ix.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nr, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(tn, 1)); g.setIndex(ix); g.computeBoundingSphere();
    const e = new THREE.Mesh(g, m); e.receiveShadow = true; e.matrixAutoUpdate = false; scene.add(e);
  }
  // dãy núi xa bao quanh
  const seg = 260, rg = [[446, 0], [490, .34], [540, .62], [590, .86], [645, 1], [710, .92], [790, .8], [880, .5], [1000, 0]], p = [], c = [], ix = [];
  for (let k = 0; k < rg.length; k++) for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, r = rg[k][0], x = Math.cos(a) * r, z = Math.sin(a) * r, h = rg[k][1] * (70 + 175 * G.ridge(x * .0048 + 30, z * .0048 + 30, 4)) - 8; p.push(x, h, z); const sn = G.ss(118, 168, h + G.fbm(x * .02, z * .02, 3) * 50), v = .8 + G.fbm(x * .03, z * .03, 3) * .5; c.push(...[.2, .21, .2].map((q, e) => G.lerp(q * v, [.82, .86, .93][e], sn))); }
  for (let k = 0; k < rg.length - 1; k++) for (let i = 0; i < seg; i++) { const a = k * (seg + 1) + i, b = a + 1, d = a + seg + 1, e = d + 1; ix.push(a, b, d, b, e, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals();
  const far = new THREE.Mesh(g, lam({ side: THREE.DoubleSide }, 'far', s => { Object.assign(s.uniforms, { tRock: { value: T.rock }, tNoise: { value: T.noise } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vN2;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;vN2=normal;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vN2; uniform sampler2D tRock,tNoise;').replace('#include <color_fragment>', `
      { vec3 n=abs(normalize(vN2)); vec2 u=n.x>n.z?vW.zy:vW.xy; float a=texture2D(tNoise,u*.0042).g, b=texture2D(tNoise,u*.016+.3).r; vec3 rk=texture2D(tRock,u*.0125).rgb*mix(.55,1.35,b); float sn=smoothstep(84.,150.,vW.y+(a-.5)*90.+(b-.5)*60.-(1.-n.y)*58.); diffuseColor.rgb=mix(rk*vec3(.74,.75,.78),vec3(.80,.85,.93)*mix(.8,1.08,b),sn); }`); })); far.matrixAutoUpdate = false; scene.add(far); W.far = far;
};

/* ---------- bầu trời ---------- */
W.buildSky = scene => {
  const U = G.U, m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { uFogCol: U.fogCol, uFogSun: U.fogSun, uTop: U.skyTop, uSunDir: U.sunDir, uTime: U.time, uNight: U.night, uStorm: U.storm, uFlash: U.flash, uHole: U.hole, tN: { value: G.tex.noise } },
    vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform vec3 uFogCol,uFogSun,uTop,uSunDir; uniform float uTime,uNight,uStorm,uFlash; uniform vec4 uHole; uniform sampler2D tN;
      float h(vec3 p){ return fract(sin(dot(floor(p),vec3(12.98,78.23,37.71)))*43758.54); }
      void main(){ vec3 d=normalize(vD); float s=max(dot(d,uSunDir),0.), y=max(d.y,0.); vec3 hz=mix(uFogCol,uFogSun,pow(s,5.)*.75); vec3 c=mix(hz,uTop,1.-pow(1.-y,3.2));
        c+=uFogSun*(pow(s,28.)*.28*(1.-uNight));
        if(d.y>.015){ vec2 q=d.xz/(d.y+.12); float a=texture2D(tN,q*.055+uTime*.0011).r, b=texture2D(tN,q*.16+uTime*.0019).g, e=texture2D(tN,(q+uSunDir.xz*.5)*.055+uTime*.0011).r;
          float cl=smoothstep(.47-uStorm*.3,.78-uStorm*.22,a*.72+b*.36); float li=clamp((a-e)*2.6+.62,0.,1.); vec3 cc=mix(mix(uTop,uFogCol,.55)*.82,mix(vec3(1.),uFogSun,.45),li); cc=mix(cc,uFogSun,pow(s,8.)*.6); cc=mix(cc,uTop*1.7+.03,uNight*.9); cc=mix(cc,mix(uTop*.5,uFogCol*1.15,clamp(b*1.7-.45+(a-.5)*1.4,0.,1.)),uStorm*.85); cc+=vec3(.55,.62,.8)*uFlash*smoothstep(.35,.75,b);
          c=mix(c,cc,cl*smoothstep(.015,.16,d.y)*(.86+.12*uStorm));
          c+=(1.-cl)*(1.-.92*uStorm)*uNight*step(.9984,h(d*280.))*(.3+.7*h(d*280.+7.))*smoothstep(.05,.3,d.y); }
        float disc=smoothstep(.99935,.9997,s)*(1.-.985*smoothstep(.1,.85,uStorm)); /* trời giông thì mây che kín mặt trời, mặt trăng */ c=mix(c,mix(vec3(1.,.96,.84),vec3(.93,.95,1.),uNight),disc*smoothstep(-.01,.02,d.y));
        if(uHole.w>.002){ /* mây xé ra một lỗ, ánh vàng tràn qua mép */ float a=acos(clamp(dot(d,uHole.xyz),-1.,1.)), nz=(texture2D(tN,d.xz*.9+uTime*.012).r-.5)*.2+(texture2D(tN,d.xz*2.7-uTime*.02).g-.5)*.07, r=.26*uHole.w, e=a+nz, i=smoothstep(r+.02,r-.07,e), m=smoothstep(r+.42,r-.02,e); c+=vec3(1.,.7,.32)*m*m*.6*uHole.w; c=mix(c,vec3(1.,.93,.74)*(1.05+.25*(1.-a/.3)),i); }
        gl_FragColor=vec4(c,1.); }`
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), m); s.frustumCulled = false; s.renderOrder = 1; scene.add(s); W.sky = s; // vẽ sau cùng để chỉ tô chỗ còn trống
};

/* ---------- nước ---------- */
W.buildWater = scene => {
  const p = [], ix = [], ed = [], n = 110; for (let j = 0; j <= n; j++) for (let i = 0; i <= 8; i++) { const z = -450 + j / n * 900, x = W.riverX(z) + (i / 8 - .5) * 62; p.push(x, 0, z); ed.push(-W.terrain(x, z)); }
  for (let j = 0; j < n; j++) for (let i = 0; i < 8; i++) { const a = j * 9 + i; ix.push(a, a + 9, a + 1, a + 1, a + 9, a + 10); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(ed, 1)); g.setIndex(ix);
  const U = G.U, m = new THREE.ShaderMaterial({
    transparent: true, defines: { USE_FOG: 1 }, uniforms: { uFogCol: U.fogCol, uFogSun: U.fogSun, uSunDir: U.sunDir, uFogD: U.fogD, uInk: U.ink, uTop: U.skyTop, uTime: U.time, uNight: U.night, tN: { value: G.tex.noise } },
    vertexShader: 'attribute float aD; varying float vD; varying vec3 vP; varying vec3 vFogV; void main(){ vD=aD; vP=position; vec4 mvPosition=viewMatrix*vec4(position,1.); vFogV=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz; gl_Position=projectionMatrix*mvPosition; }',
    fragmentShader: `#include <fog_pars_fragment>
      varying float vD; varying vec3 vP; uniform vec3 uTop; uniform float uTime,uNight; uniform sampler2D tN;
      void main(){ vec2 q=vP.xz; vec2 a=texture2D(tN,q*vec2(.05,.028)-vec2(0.,uTime*.028)).rg, b=texture2D(tN,q*vec2(.13,.08)-vec2(uTime*.008,uTime*.055)).gr; float wd=1./(1.+length(vFogV)*.014); vec3 N=normalize(vec3(((a.x-.5)*.55+(b.x-.5)*.5)*wd,1.,((a.y-.5)*.55+(b.y-.5)*.5)*wd));
        vec3 V=normalize(vFogV), R=reflect(V,N); R.y=abs(R.y); float s=max(dot(R,uSunDir),0.); vec3 sky=mix(mix(uFogCol,uFogSun,pow(s,5.)*.7),uTop,1.-pow(1.-R.y,2.4));
        float f=.06+.94*pow(1.-max(dot(-V,N),0.),4.); vec3 deep=mix(vec3(.10,.20,.19),vec3(.02,.04,.07),uNight); vec3 c=mix(deep,sky,clamp(f+.12,0.,1.)); c+=uFogSun*pow(s,220.)*1.6*(1.-uNight*.6);
        float fo=(1.-smoothstep(.0,.55,vD+(b.y-.5)*.7)); c=mix(c,mix(vec3(.86,.9,.88),uTop,uNight*.7),fo*.55);
        gl_FragColor=vec4(c,smoothstep(-.05,.5,vD)*.93);
        #include <fog_fragment>
      }`
  });
  const w = new THREE.Mesh(g, m); w.renderOrder = 2; w.frustumCulled = false; scene.add(w);
};

/* ---------- cỏ và lúa mì: rải theo ô quanh người chơi ---------- */
W.buildGrass = scene => {
  const CS = 8, mk = (kind, den, cap) => {
    const wheat = kind === 'wheat', r = G.rng(wheat ? 4 : 2), p = [], c = [], ix = [], bl = wheat ? 5 : 6;
    for (let b = 0; b < bl; b++) {
      const a = r() * 6.3, d = Math.sqrt(r()) * (wheat ? .3 : .34), X = Math.cos(a) * d, Z = Math.sin(a) * d, f = r() * 3.14, h = wheat ? .86 + r() * .28 : .15 + r() * .24, w = wheat ? .015 : .012 + r() * .009, le = (r() - .5) * (wheat ? .12 : .22), dx = Math.cos(f) * w, dz = Math.sin(f) * w, o = p.length / 3;
      if (wheat) { const y1 = h * .74; for (const [q, y, t, s] of [[1, 0, .25, 0], [1.6, y1, .8, .6], [3, h, 1.2, 1]]) { p.push(X + dx * q + le * s, y, Z + dz * q, X - dx * q + le * s, y, Z - dz * q); c.push(t, s, t, s); } for (let k = 0; k < 2; k++) ix.push(o + k * 2, o + k * 2 + 1, o + k * 2 + 2, o + k * 2 + 1, o + k * 2 + 3, o + k * 2 + 2); }
      else { p.push(X + dx, 0, Z + dz, X - dx, 0, Z - dz, X + dx * .75 + le * .4, h * .55, Z + dz * .75, X - dx * .75 + le * .4, h * .55, Z - dz * .75, X + le, h, Z + le * .5); c.push(.55, 0, .55, 0, .95, .45, .95, .45, 1.35, 1); ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); }
    }
    const A = { position: new THREE.Float32BufferAttribute(p, 3), aS: new THREE.Float32BufferAttribute(c, 2), normal: new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3) }, I = new THREE.Uint16BufferAttribute(ix, 1), N = Math.round(den * CS * CS), U = { uGR: { value: 30 }, uCut: G.U.cut, uSub: G.U.sub, uGale: G.U.gale };
    const m = lam({ vertexColors: false, side: THREE.DoubleSide }, kind, s => {
      Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
        attribute vec2 aS; attribute vec4 iP,iQ; uniform vec3 uCam,uSub; uniform vec4 uCut; uniform float uTime,uGR,uGale; varying vec3 vC;`).replace('#include <begin_vertex>', `
        vec2 aw=iP.xz-uCam.xz; float d=length(aw), kp=mix(1.,.3,smoothstep(uGR*.25,uGR,d)); float sc=iP.w*(1.-smoothstep(uGR*.72,uGR,d))*smoothstep(0.,.1,kp-float(gl_InstanceID)/${N}.);
        float ca=cos(iQ.w*6.283), sa=sin(iQ.w*6.283); vec3 q=position*sc; q.xz=mat2(ca,-sa,sa,ca)*q.xz*(1.+(1.-kp)*.9);
        float wv=sin(iP.x*.21+iP.z*.13+uTime*1.15)*.5+sin(iP.x*.53-iP.z*.37+uTime*1.9)*.28; float bend=((wv+.25)*(1.+uGale)+uGale*(.9+.9*sin(iP.x*.35-uTime*6.+sin(iP.z*.4))+.4*sin(iP.z*.9+iP.x*1.3-uTime*11.)))*aS.y*aS.y*${wheat ? '.2' : '.12'}; q.x+=bend*sc; q.z+=bend*.5*sc; q.y-=abs(bend)*.25*sc;
        float pu=(1.-smoothstep(.3,1.1,d))*aS.y; q.xz+=normalize(aw+.001)*pu*.4; q.y*=1.-pu*.5;
${wheat ? `/* lúa rạp xuống: quanh sân đấu, quanh nhân vật đang được quay và trước ống kính */ float fl=max(uCut.w*(1.-smoothstep(uCut.z*.75,uCut.z,distance(iP.xz,uCut.xy))),uSub.z*max(1.-smoothstep(3.,7.,d),1.-smoothstep(4.,8.,distance(iP.xz,uSub.xy)))); q.y*=1.-.8*fl; q.xz*=1.+.8*fl;` : ''}
        vec3 transformed=iP.xyz+q; vC=iQ.rgb*iQ.rgb*mix(${wheat ? '.42,1.2,aS.x' : '.7,1.22,aS.x-.35'});
        ${wheat ? '' : 'if(iQ.w>.965&&aS.y>.99) vC=mix(vec3(.75,.09,.06),vec3(.95,.88,.6),step(1.1,iP.w));'}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vC;').replace('#include <color_fragment>', 'diffuseColor.rgb=vC;').replace('#include <normal_fragment_begin>', 'vec3 normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); vec3 nonPerturbedNormal=normal; float faceDirection=1.;');
    });
    const slots = [], map = new Map(); for (let i = 0; i < cap; i++) { const g = new THREE.InstancedBufferGeometry(); for (const k in A) g.setAttribute(k, A[k]); g.setIndex(I); g.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4)); g.setAttribute('iQ', new THREE.InstancedBufferAttribute(new Uint8Array(N * 4), 4, true)); g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), CS * .85); const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.matrixAutoUpdate = false; o.visible = false; scene.add(o); slots.push({ o, g, key: null, n: 0 }); }
    const fill = (S, i, j) => { // gieo một ô, vị trí cố định theo toạ độ ô
      const q = G.rng((i * 73856093 ^ j * 19349663) >>> 0 || 1), P = S.g.attributes.iP.array, Q = S.g.attributes.iQ.array; let n = 0, yy = 0; for (let k = 0; k < N; k++) { const x = (i + q()) * CS, z = (j + q()) * CS, a = q(), b = q(), t = W.maskAt(x, z), h = W.terrain(x, z); let s = .7 + a * .75; if (wheat) { if (t[2] < 200) continue; s *= .74; } else { if (t[0] > 60 || t[1] > 60 || t[2] > 110 || h < 1.2) continue; s *= .55 + .9 * noiseAt(x * .012, z * .012, 0); if (Math.abs(W.terrain(x + 3, z) - h) + Math.abs(W.terrain(x, z + 3) - h) > 2) continue; }
        const nz = noiseAt(x * .045, z * .045, 1), f = wheat ? nz : macro(x, z), A_ = wheat ? HA : GA, B2 = wheat ? HB : GB, v = (.85 + .3 * b) * (wheat ? 1 : G.lerp(.78, 1.22, nz)); P[n * 4] = x; P[n * 4 + 1] = h - .03; P[n * 4 + 2] = z; P[n * 4 + 3] = s; for (let e = 0; e < 3; e++) Q[n * 4 + e] = Math.min(255, Math.sqrt(G.lerp(A_[e], B2[e], f) * v) * 255); Q[n * 4 + 3] = b * 255; yy += h; n++; }
      S.n = n; S.x = (i + .5) * CS; S.z = (j + .5) * CS; S.g.boundingSphere.center.set(S.x, n ? yy / n : 0, S.z); S.g.attributes.iP.needsUpdate = S.g.attributes.iQ.needsUpdate = true; };
    return { slots, map, fill, U, N, cap, kind };
  };
  const K = [mk('grass', 3.7, 78), mk('wheat', 4.4, 64)], NONE = {}; const has = (i, j, wheat) => { let w = 0, g = 0; for (const a of [.1, .5, .9]) for (const b of [.1, .5, .9]) { const m = W.maskAt((i + a) * CS, (j + b) * CS); if (m[2] > 200) w++; else if (m[0] < 60 && m[1] < 60) g++; } return wheat ? w > 0 : g > 0; };
  let ci = 1e9, cj = 1e9, todo = [], px = 0, pz = 0; const cache = new Map(), ok = (i, j, w) => { const k = i * 9001 + j + (w ? .5 : 0); let v = cache.get(k); if (v === undefined) cache.set(k, v = has(i, j, w)); return v; };
  W.updateGrass = (x, z, all) => {
    const R = G.Q.gR, i0 = Math.floor(x / CS), j0 = Math.floor(z / CS); if (i0 !== ci || j0 !== cj || all) {
      ci = i0; cj = j0; todo = []; const n = Math.ceil(R / CS); for (const k of K) { k.U.uGR.value = R; const want = new Set(), L = []; for (let i = i0 - n; i <= i0 + n; i++) for (let j = j0 - n; j <= j0 + n; j++) { const dx = Math.max(0, Math.abs(x - (i + .5) * CS) - CS / 2), dz = Math.max(0, Math.abs(z - (j + .5) * CS) - CS / 2), d = G.hyp(dx, dz); if (d < R && ok(i, j, k.kind === 'wheat')) L.push([d, i, j]); } L.sort((a, b) => a[0] - b[0]); if (L.length > k.cap) L.length = k.cap; for (const l of L) want.add(l[1] * 9001 + l[2]); for (const S of k.slots) if (S.key !== null && !want.has(S.key)) { k.map.delete(S.key); S.key = null; S.o.visible = false; S.n = 0; } for (const l of L) if (!k.map.has(l[1] * 9001 + l[2])) todo.push([l[0], k, l[1], l[2]]); } todo.sort((a, b) => a[0] - b[0]);
    }
    for (let c = 0; todo.length && (all || c < 2); c++) { const [, k, i, j] = todo.shift(), S = k.slots.find(s => s.key === null); if (!S) continue; S.key = i * 9001 + j; k.map.set(S.key, S); k.fill(S, i, j); }
    for (const k of K) for (const S of k.slots) if (S.key !== null) { const d = Math.max(0, G.hyp(S.x - x, S.z - z) - CS * .71), f = d > R ? 0 : (1 - .7 * G.ss(R * .25, R, d)) * G.Q.grass; S.g.instanceCount = Math.min(S.n, Math.ceil(k.N * f)); S.o.visible = S.g.instanceCount > 0; }
  };
};

/* ---------- rừng ---------- */
const TW = 3.4, TH = 11.2; // khung ảnh cây xa: nửa bề ngang, chiều cao
W.buildTrees = scene => {
  const r = G.rng(88), geoTree = (kind) => {
    const p = [], n = [], u = [], c = [], ix = [], card = (cx, cy, cz, s, ry, rx, rz, ctr, col, sy = 1) => { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), o = p.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const v = new THREE.Vector3(a * s, b * s * sy, 0).applyQuaternion(q); v.x += cx; v.y += cy; v.z += cz; const e = new THREE.Vector3(v.x - ctr[0], (v.y - ctr[1]) * 1.15 + .4, v.z - ctr[2]).normalize(); p.push(v.x, v.y, v.z); n.push(e.x, e.y, e.z); u.push((a + 1) / 2, (b + 1) / 2); const sh = G.clamp(.52 + .5 * (e.y * .5 + .5)); c.push(col[0] * sh, col[1] * sh, col[2] * sh); } ix.push(o, o + 1, o + 2, o, o + 2, o + 3); };
    const tr = [], add = g => tr.push(g);
    if (kind === 'oak') {
      add(G.sweep([[0, -.6, 0], [0, .4, 0], [.05, 1.6, .05], [0, 3.2, 0], [.1, 4.6, 0]], [.52, .36, .27, .22, .1], 8)); for (const [a, h] of [[.4, 2.4], [2.6, 2.8], [4.5, 2.6]]) add(G.sweep([[0, h - .3, 0], [Math.cos(a) * .9, h + .9, Math.sin(a) * .9], [Math.cos(a) * 1.7, h + 2.1, Math.sin(a) * 1.7]], [.15, .1, .05], 5));
      const L = [[0, 5.6, 0, 2.1], [1.6, 4.7, .3, 1.5], [-1.5, 4.9, .7, 1.6], [.2, 4.6, -1.7, 1.5], [.1, 4.5, 1.7, 1.4], [-.5, 6.7, -.4, 1.4]]; for (const [x, y, z, R] of L) for (let i = 0; i < 11; i++) { const a = r() * 6.28, e = Math.acos(1 - 1.7 * r()), d = R * (.55 + .4 * r()), X = x + Math.sin(e) * Math.cos(a) * d, Y = y + Math.cos(e) * d * .8, Z = z + Math.sin(e) * Math.sin(a) * d; const t = .85 + r() * .35; card(X, Y, Z, .82 + r() * .4, r() * 6.28, (r() - .5) * 1.5, r() * 6, [0, 4.7, 0], [t, t, t * .95]); }
    } else if (kind === 'pine') {
      add(G.sweep([[0, -.6, 0], [0, 1, 0], [0, 9, 0]], [.34, .24, .05], 7)); for (let k = 0; k < 9; k++) { const y = 1.5 + k * .98, R = 2.5 * (1 - k / 10.5), m = k > 6 ? 5 : 7; for (let i = 0; i < m; i++) { const a = (i + (k & 1) * .5) / m * 6.28 + r() * .3, t = .8 + r() * .4, s = R * .62; const x = Math.sin(a) * R * .52, z = Math.cos(a) * R * .52; card(x, y - R * .08, z, s, a, 2.22, 0, [0, y - 1.2, 0], [t, t, t], 1); } } card(0, 9.3, 0, .75, .3, 0, 0, [0, 8, 0], [1, 1, 1], 1.4); card(0, 9.3, 0, .75, 1.87, 0, 0, [0, 8, 0], [1, 1, 1], 1.4);
    } else { for (let i = 0; i < 15; i++) { const a = r() * 6.28, d = r() * .6, t = .8 + r() * .4; card(Math.cos(a) * d, .35 + r() * .5, Math.sin(a) * d, .5 + r() * .25, r() * 6.28, (r() - .5) * 1.2, r() * 6, [0, .1, 0], [t, t, t]); } }
    const mkG = (p, n, u, c, ix) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g; };
    const L = mkG(p, n, u, c, ix); if (!tr.length) return [L]; const P = [], N = [], Uu = [], Cc = [], Ix = []; for (const g of tr) { const o = P.length / 3; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); Uu.push(...g.attributes.uv.array); for (let i = 0; i < g.attributes.position.count; i++) { const y = g.attributes.position.getY(i), a = .6 + .4 * G.ss(-.2, 1.5, y); Cc.push(.74 * a, .66 * a, .58 * a); } Ix.push(...[...g.index.array].map(i => i + o)); } return [L, mkG(P, N, Uu, Cc, Ix)];
  };
  const sway = (key, amp) => s => { s.uniforms.uGale = G.U.gale; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime,uGale;').replace('#include <begin_vertex>', `#include <begin_vertex>\n#ifdef USE_INSTANCING\n vec3 ip=instanceMatrix[3].xyz; float wv=uGale*(1.4+1.3*sin(uTime*4.6+ip.x*.4+position.y*.35))+sin(uTime*1.3+ip.x*.3+position.y*.5+position.x)*.5+sin(uTime*2.7+ip.z+position.z*2.)*.25; transformed.xz+=wv*${amp}*(position.y*.12+length(position.xz)*.12);\n#endif`); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{ vec2 du=dFdx(vMapUv*256.), dv=dFdy(vMapUv*256.); float ml=.5*log2(max(max(dot(du,du),dot(dv,dv)),1.)); diffuseColor.a*=1.+ml*.42; }'); };
  const leafM = lam({ map: G.tex.leaf, alphaTest: .42, side: THREE.DoubleSide, alphaToCoverage: false }, 'leaf', sway('leaf', .1)), pineM = lam({ map: G.tex.pine, alphaTest: .4, side: THREE.DoubleSide }, 'pine', sway('pine', .06)), bark = lam({ map: G.tex.wood }, 'bark');
  const kinds = { oak: [geoTree('oak'), leafM], pine: [geoTree('pine'), pineM], bush: [geoTree('bush'), leafM] }, L = { oak: [], pine: [], bush: [] };
  const okAt = (x, z, m) => { const k = W.maskAt(x, z); if (k[0] > m || k[1] > m || k[2] > 40) return false; const h = W.terrain(x, z); return h > 1.6 && W.normal(x, z)[1] > .78; };
  const near = (x, z, a, b, r) => G.hyp(x - a, z - b) < r;
  const place = (n, f) => { let c = 0; for (let t = 0; t < n * 14 && c < n; t++) { const a = f(); if (!a) continue; const [x, z, kind, s] = a; if (!okAt(x, z, 25)) continue; if (Math.abs(x) < 78 && z > -80 && z < 84 && kind !== 'bush' && r() < .93) continue; if (near(x, z, -160, -140, 62) || near(x, z, 204, -168, 50) || near(x, z, 172, 60, 17) || near(x, z, -70, 226, 20) || near(x, z, -175, 85, 13) || near(x, z, 40, -168, 14)) continue; if (!W.free(x, z, 1.4)) continue; L[kind].push([x, z, s, kind !== 'bush' ? W.colCir(x, z, .42 * s) : null]); c++; } };
  place(300, () => { const a = r() * 6.28, d = Math.sqrt(r()) * 88; const x = -178 + Math.cos(a) * d, z = 92 + Math.sin(a) * d * 1.1; return G.hyp(x, z) < 300 && [x, z, r() < .62 ? 'oak' : 'pine', .95 + r() * .75]; });
  place(330, () => { const x = (r() - .5) * 580, z = (r() - .5) * 580; if (G.hyp(x, z) > 296 || G.fbm(x * .012 + 40, z * .012, 3) < .02) return; return [x, z, G.vn(x * .01, z * .01) > .5 ? 'pine' : 'oak', .8 + r() * .75]; });
  place(300, () => { const a = r() * 6.28, d = 288 + r() * 62; return [Math.cos(a) * d, Math.sin(a) * d, r() < .8 ? 'pine' : 'oak', 1 + r() * .9]; });
  // hàng cây ngoài ranh giới không kiểm tra W.free nên thêm riêng
  for (let i = 0; i < 260; i++) { const a = r() * 6.28, d = 300 + r() * 58, x = Math.cos(a) * d, z = Math.sin(a) * d; if (W.terrain(x, z) > 1.6 && W.normal(x, z)[1] > .72) L[r() < .85 ? 'pine' : 'oak'].push([x, z, 1.1 + r() * 1]); }
  place(260, () => { const x = (r() - .5) * 520, z = (r() - .5) * 520; return G.hyp(x, z) < 285 && [x, z, 'bush', .8 + r() * 1.1]; });
  /* bãi của mini boss quang cây, rừng quanh đó giữ nguyên */ for (const k in L) L[k] = L[k].filter(t => { for (const [x, z] of [[14.5, 95.5], [78, 21.5], [172, 5], [-7.5, 144], [-63.5, 181], [20.5, 76], [196.4, -73.9], [176.6, -130.6], [-118, 26]]) if (near(t[0], t[1], x, z, k === 'bush' ? 6.5 : 11.5)) { if (t[3]) t[3].off = 1; return false; } return true; });
  W.treeSpots = L; const all = []; for (const k in L) for (const [x, z, s, col] of L[k]) { const v = G.hash(x | 0, z | 0), u = G.hash(x | 0, (z | 0) + 5), w = G.hash((x | 0) + 9, z | 0), D = new THREE.Object3D(); D.position.set(x, W.terrain(x, z) - .1, z); D.rotation.set(0, x * 7.3 + z, 0); D.scale.set(s, s * (.92 + v * .25), s); D.updateMatrix(); all.push({ k, x, z, col, i: -1, y: D.position.y, s, sy: D.scale.y, m: D.matrix.elements.slice(), c: k === 'pine' ? [.8 + u * .4, .85 + u * .35, .8 + u * .2] : [.85 + u * .75, .85 + w * .35, .65 + w * .3] }); }
  const near_ = {}; for (const k in kinds) near_[k] = kinds[k][0].map((g, gi) => { const m = new THREE.InstancedMesh(g, gi ? bark : kinds[k][1], k === 'bush' ? 110 : 150); m.count = 0; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count * 3).fill(1), 3); m.frustumCulled = false; m.castShadow = k !== 'bush'; m.receiveShadow = gi === 1; m.matrixAutoUpdate = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; });
  // cây xa: một tấm ảnh luôn quay về máy quay
  const fg = new THREE.InstancedBufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); fg.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); fg.setIndex([0, 1, 2, 0, 2, 3]); const NF = all.length, aP = new THREE.InstancedBufferAttribute(new Float32Array(NF * 4), 4), aC = new THREE.InstancedBufferAttribute(new Float32Array(NF * 4), 4); fg.setAttribute('iP', aP); fg.setAttribute('iC', aC); fg.instanceCount = 0;
  const rt = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const fm = lam({ vertexColors: false, map: rt.texture, alphaTest: .4 }, 'faraway', s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 iP,iC; uniform vec3 uCam; varying vec3 vT;').replace('#include <beginnormal_vertex>', 'vec3 tc=vec3(uCam.xz-iP.xz,0.).xzy; tc=normalize(tc+vec3(.001,0.,0.)); vec3 rt=vec3(tc.z,0.,-tc.x); vec3 objectNormal=normalize(rt*position.x*.8+vec3(0.,.35+position.y*.5,0.)+tc*.55);').replace('#include <begin_vertex>', `vec3 transformed=iP.xyz+rt*position.x*${TW.toFixed(2)}*iP.w+vec3(0.,(position.y*${TH.toFixed(2)}-.6)*iC.w*iP.w,0.); vMapUv=vec2((uv.x+step(.9,iC.r+iC.g+iC.b-10.))*.5,uv.y); vT=mod(iC.rgb,5.);`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vT;').replace('#include <map_fragment>', '{ vec4 t=texture2D(map,vMapUv); vec2 du=dFdx(vMapUv*512.), dv=dFdy(vMapUv*512.); float ml=.5*log2(max(max(dot(du,du),dot(dv,dv)),1.)); diffuseColor=vec4(t.rgb/max(t.a,.02)*vT,t.a*(1.+ml*.3)); }'); });
  const fo = new THREE.Mesh(fg, fm); fo.frustumCulled = false; fo.matrixAutoUpdate = false; scene.add(fo);
  W.bakeTrees = R => { const S = new THREE.Scene(), c = new THREE.OrthographicCamera(-TW, TW, TH, 0, .1, 60), M_ = (t, a) => new THREE.MeshBasicMaterial({ map: t, vertexColors: true, alphaTest: a, side: THREE.DoubleSide, fog: false, toneMapped: false }), old = R.getRenderTarget(), ac = R.autoClear, col = new THREE.Color(), oa = R.getClearAlpha(); R.getClearColor(col); c.position.set(0, -.6, 30); R.autoClear = false; R.setRenderTarget(rt); R.setClearColor(0, 0); R.clear(); ['oak', 'pine'].forEach((k, i) => { const g = new THREE.Group(); g.add(new THREE.Mesh(kinds[k][0][0], M_(kinds[k][1].map, .4)), new THREE.Mesh(kinds[k][0][1], M_(G.tex.wood, 0))); S.add(g); rt.viewport.set(i * 256, 0, 256, 512); R.setRenderTarget(rt); R.render(S, c); S.remove(g); }); rt.viewport.set(0, 0, 512, 512); R.setRenderTarget(old); R.setClearColor(col, oa); R.autoClear = ac; };
  W.trees = all; for (const t of all) if (t.col) t.col.t = t;
  /* cập nhật riêng một cây đang rung hoặc đổ */ W.putTree = t => { if (t.i < 0) return; for (const m of near_[t.k]) { m.instanceMatrix.array.set(t.m, t.i * 16); m.instanceMatrix.needsUpdate = true; if (t.burnt) { m.instanceColor.array.set(t.c, t.i * 3); m.instanceColor.needsUpdate = true; } } };
  let lx = 1e9, lz = 1e9; W.updateTrees = (x, z, force) => {
    if (W.treeDirty) { W.treeDirty = 0; force = 1; } if (!force && G.hyp(x - lx, z - lz) < 4) return; lx = x; lz = z; const R = G.Q.tree, n = { oak: 0, pine: 0, bush: 0 }; let f = 0;
    for (const t of all) { t.i = -1; if (t.gone || t.hid) continue; const d = G.hyp(t.x - x, t.z - z), a = near_[t.k], b = t.k === 'bush'; if (d < (b ? R * .8 : R) && n[t.k] < a[0].instanceMatrix.count) { const i = t.i = n[t.k]++; for (const m of a) m.instanceMatrix.array.set(t.m, i * 16); if (b) { const q = 1 - G.ss(R * .6, R * .8, d), A = a[0].instanceMatrix.array; for (let e = 0; e < 11; e++) A[i * 16 + e] *= q; } a[0].instanceColor.array.set(t.c, i * 3); } else if (!b && !t.dead) { aP.array.set([t.x, t.y, t.z, t.s], f * 4); const o = t.k === 'pine' ? 5 : 0; aC.array.set([t.c[0] + o, t.c[1] + o, t.c[2] + o, t.sy / t.s], f * 4); f++; } }
    for (const k in near_) for (const m of near_[k]) { m.count = n[k]; m.visible = n[k] > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } fg.instanceCount = f; aP.needsUpdate = aC.needsUpdate = true;
  };
};

/* ---------- ánh sáng theo giờ ---------- */
// [giờ, độ cao mặt trời, đỉnh trời, chân trời, quầng nắng, màu nắng, cường độ, trời->bóng, đất->bóng, cường độ bóng, đêm]
const KEYS = [
  [0.00, .34, '#4d79a8', '#cfd3cf', '#ffdca0', '#ffd6a0', 3.1, '#a9c1dc', '#7c6a4c', 2.09, 0],
  [0.22, .82, '#3f79b8', '#c6d6df', '#fff0cc', '#fff1d8', 3.5, '#aecbe8', '#857656', 2.33, 0],
  [0.46, .34, '#54789f', '#d8cdb8', '#ffc67c', '#ffc98c', 3.2, '#a5b8d0', '#80684a', 2.02, 0],
  [0.57, .16, '#56689a', '#e0ab86', '#ffa35a', '#ffa868', 2.9, '#a3a6cb', '#7d6250', 2.5, .12],
  [0.65, .42, '#1f2c58', '#5b6b98', '#8c86a6', '#a9c0f2', 2.6, '#7d92cb', '#565a6c', 3.9, .8],
  [0.78, .72, '#152350', '#425a8e', '#7f9bd0', '#b4c9f7', 3.1, '#7890cb', '#545b72', 4.2, 1],
  [0.90, .36, '#263664', '#6b77a2', '#a08fab', '#a9bdef', 2.5, '#8395cc', '#5c5e6e', 3.9, .75],
  [0.95, .16, '#5a78a8', '#e2bda6', '#ffb67a', '#ffbb88', 2.7, '#a7b5d6', '#7c6654', 2.5, .1],
  [1.00, .34, '#4d79a8', '#cfd3cf', '#ffdca0', '#ffd6a0', 3.1, '#a9c1dc', '#7c6a4c', 2.09, 0]
].map(k => [k[0], k[1], ...[2, 3, 4].map(i => { const n = parseInt(k[i].slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map(v => v / 255); }), new THREE.Color(k[5]), k[6], new THREE.Color(k[7]), new THREE.Color(k[8]), k[9], k[10]]);
W.initLights = scene => {
  const s = W.sun = new THREE.DirectionalLight(0xffffff, 3); s.castShadow = true; const c = s.shadow.camera; c.near = 1; c.far = 230; s.shadow.bias = -.0007; s.shadow.normalBias = .07; scene.add(s, s.target);
  W.quality = () => { const q = G.Q, c = s.shadow.camera; c.left = c.bottom = -q.sR; c.right = c.top = q.sR; c.updateProjectionMatrix(); if (s.shadow.mapSize.x !== q.sh) { s.shadow.mapSize.set(q.sh, q.sh); s.shadow.map?.dispose(); s.shadow.map = null; } }; W.quality();
  W.hemi = new THREE.HemisphereLight(0xffffff, 0x887755, 1.3); scene.add(W.hemi); W.pl = (G.low ? [0] : [0, 1]).map(() => { const p = new THREE.PointLight(0xff8a3c, 0, 26, 1.6); scene.add(p); return p; });
  scene.fog = new THREE.FogExp2(0xcccccc, .002);
};
W.setTime = t => { // t: 0..1
  W.t = t = ((t % 1) + 1) % 1; let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= t) i++; const a = KEYS[i], b = KEYS[i + 1], f = G.ss(0, 1, (t - a[0]) / (b[0] - a[0])), U = G.U, L = (x, y) => x.map((v, j) => G.lerp(v, y[j], f));
  const el = G.lerp(a[1], b[1], f), az = t < .62 ? G.lerp(1.05, -2.5, t / .62) * -1 + 1.9 : G.lerp(.4, -1.4, (t - .62) / .38) + 2.6;
  U.sunDir.value.set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)).normalize();
  U.skyTop.value.fromArray(L(a[2], b[2])); U.fogCol.value.fromArray(L(a[3], b[3])); U.fogSun.value.fromArray(L(a[4], b[4])); W.sun.color.copy(a[5]).lerp(b[5], f); W.sun.intensity = G.lerp(a[6], b[6], f); W.hemi.color.copy(a[7]).lerp(b[7], f); W.hemi.groundColor.copy(a[8]).lerp(b[8], f); W.hemi.intensity = G.lerp(a[9], b[9], f); U.night.value = G.lerp(a[10], b[10], f);
  { /* giông: trời xám lại nhưng cảnh vẫn đủ sáng để nhìn; chớp chỉ sáng dịu một nhịp, không nháy */ const s = W.storm || 0, l = W.flash > 0 ? W.flash * W.flash : 0; U.storm.value = s; U.flash.value = l * .8; if (s > 0) { const g = U.fogCol.value, m = (g.r + g.g + g.b) / 3, k = s * .5, z = 1 - s * .12; g.setRGB(G.lerp(g.r, m * .9, k) * z, G.lerp(g.g, m * .97, k) * z, G.lerp(g.b, m * 1.08, k) * z); U.fogSun.value.lerp(g, s * .75); U.skyTop.value.multiplyScalar(1 - s * .22); W.sun.intensity *= 1 - s * .34; W.hemi.intensity *= 1 + s * .06; } { /* trời tối sầm (W.dark): mọi ánh sáng của trời hạ xuống, chỉ còn chớp, lửa và tia sáng riêng của cảnh */ const d = W.dark || 0; if (d > 0) { const k = 1 - d; U.fogCol.value.multiplyScalar(k); U.fogSun.value.multiplyScalar(k); U.skyTop.value.multiplyScalar(k); W.sun.intensity *= 1 - d * .94; W.hemi.intensity *= 1 - d * .94; } } if (l) { W.hemi.intensity += l * 2.2; U.fogCol.value.r += l * .13; U.fogCol.value.g += l * .15; U.fogCol.value.b += l * .2; } }
  const fg = U.fogCol.value; U.skyE.value.setRGB(fg.r, fg.g, fg.b, THREE.SRGBColorSpace).multiplyScalar(1.15); U.gnd.value.copy(W.hemi.groundColor).multiplyScalar(.22); U.sunCol.value.copy(W.sun.color).multiplyScalar(W.sun.intensity);
  if (G.mats.win) { const n = G.ss(.25, .8, U.night.value); G.mats.win.emissiveIntensity = n * 1.5; G.mats.glass.emissiveIntensity = n * 1.1 + .12; }
};
W.followSun = p => { const d = G.U.sunDir.value, s = W.sun, g = G.Q.sR * 2 / G.Q.sh * 4; s.target.position.set(Math.round(p.x / g) * g, Math.round(p.y), Math.round(p.z / g) * g); s.position.copy(s.target.position).addScaledVector(d, 115); s.target.updateMatrixWorld(); };
