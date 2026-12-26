'use strict';
/* Đòn chính xác. Phần đầu: lưỡi kiếm đang chạm chỗ nào trên thân quái, để phản kích trúng đúng nơi mắt thấy.
   Phần sau: bộ hiệu ứng vẽ riêng. Đỡ: chiếc khiên nhỏ men xanh viền vàng, vỡ thành mảnh bay về phía quái. Né: vầng trăng và lông vũ xanh. Phản kích: nét bút lửa. */
{
  const { rnd: R, clamp, lerp, damp, angd, ss } = G, H = G.hyp, P = G.player, PI = Math.PI, D = G.don = { T: 0, on: [] };
  const V = [[1, .95, .78], [1, .78, .34], [1, .5, .14]], X = [[.72, .88, 1], [.34, .64, 1], [.2, .42, 1]], XD = [.2, .48, 1];

  /* ---------- điểm chạm ---------- */
  const rb = e => Math.min(e.r, .17 * e.d.h + .05), seg = [[0, 0, 0], [0, 0, 0]], old = []; // bán kính thân nhìn thấy được
  const near = (a, b, x, z, y0, y1, r) => { let m = 9, X_ = 0, Y_ = 0, Z_ = 0; for (let i = 0; i <= 10; i++) { const k = i / 10, px = lerp(a[0], b[0], k), py = lerp(a[1], b[1], k), pz = lerp(a[2], b[2], k), yc = clamp(py, y0, y1), d = Math.hypot(px - x, py - yc, pz - z) - r; if (d < m) { m = d; X_ = px; Y_ = py; Z_ = pz; } }
    /* đưa điểm ấy ra mặt da phía người chơi, giữ nguyên độ lệch ngang và độ cao của lưỡi kiếm */
    const cx = P.x - x, cz = P.z - z, l = H(cx, cz) || 1, ux = cx / l, uz = cz / l, sd = clamp((X_ - x) * uz - (Z_ - z) * ux, -r * .92, r * .92), f = Math.sqrt(r * r - sd * sd); return { d: m, x: x + ux * f + uz * sd, y: clamp(Y_, y0, y1 + r * .5), z: z + uz * f - ux * sd }; };
  const touch = (e, a, b) => { if (e.hc) { let q = null; for (const c of e.hc) { const n = near(a, b, c.x, c.z, c.y, c.y, c.r); if (!q || n.d < q.d) q = n; } return q; } const r = rb(e); return near(a, b, e.x, e.z, e.y + r * .7, e.y + e.d.h * .95 - r * .5, r); };
  D.cham = e => { if (!VM.h) return null; const a = GM.edge(.28), b = GM.edge(1.11); return touch(e, a, b); };
  /* đòn thường: tia lửa và máu bật ra ở chỗ lưỡi kiếm đi qua, nếu lưỡi thật sự ở gần thân */
  D.at = e => { const c = D.cham(e); return c && c.d < .4 ? c : null; };
  /* phản kích: con quái chính phải nằm trong tầm lưỡi; những con khác chỉ dính khi lưỡi kiếm quét qua người */
  D.bl = (w, e) => { if (e.off || e.air && !e.hc) return null; const c = D.cham(e); return c && c.d < (e === w.tg ? e.hc ? 3 : .55 : .16) ? c : null; };
  /* lưỡi kiếm còn đang bay sau nhát chém: ai bị quét tới thì trúng đúng lúc đó */
  D.quet = (w, dt) => { const q = w.q; if (!q || (q.T -= dt) <= 0) { w.q = null; return; } const a = GM.edge(.28), b = GM.edge(1.11); for (const e of GM.D) { if (e.death || e.off || e.air || q.S.has(e) || H(e.x - P.x, e.z - P.z) > 4.5 + e.r) continue; let c = touch(e, a, b); if (c.d > .12 && q.a) c = touch(e, q.a.map((v, i) => (v + a[i]) / 2), q.b.map((v, i) => (v + b[i]) / 2)); if (c.d < .12) { q.S.add(e); if (GM.hit(e, P.atk * q.m, { heavy: 1, kb: q.lui ? 1.5 : 5, stag: 1.6, rp: 1, lui: q.lui, at: c })) { e.khg = .06; D.tia(c.x, c.y, c.z, 9, 6, q.c, { g: 9, L: .5 }); } } } q.a = a; q.b = b; };
  /* áp sát: chân trượt tới đúng khoảng cách để giữa lưỡi kiếm đi qua giữa thân, mắt xoay theo ngực quái. Trả về vận tốc */
  const TAM = { rp: 1.95, rd: 1.7 }, vv = [0, 0];
  D.bam = (w, dt) => {
    const t = w.tg; if (!t || t.off || t.death && !w.i || dt <= 0) return null; const c = t.hc ? t.hc[1] : t, r = t.hc ? c.r : rb(t), n = w.hits.length, h0 = w.hits[0], d = H(c.x - P.x, c.z - P.z) || .01, D0 = Math.max(TAM[w.key] || 1.8, r + 1), gap = d - D0; if (w.t > w.hits[n - 1] + .03) return null; w.g0 ??= clamp(gap, -.8, 6);
    /* còn xa thì ghìm kiếm lao tới rồi mới đâm */ const ghim = w.t > h0 * .7 && w.t < h0 && gap > .6 && (w.gh = (w.gh || 0) + dt) < .5; if (ghim) VM.bite(.02); const k = ss(.08, 1, w.t / (h0 * .94)), v = ghim ? clamp(gap * 12, 0, 17) : w.t < h0 ? clamp((gap - w.g0 * (1 - k)) / dt, -4, 17) : clamp(gap * 9, -2.5, 7), q = P.lookT < .12 ? .3 : 1; /* đang vuốt màn hình thì nhường tay người chơi */
    P.yaw += angd(P.yaw + PI, Math.atan2(c.x - P.x, c.z - P.z)) * (1 - Math.exp(-lerp(3, 17, k) * q * dt)); const y = t.hc ? c.y : t.y + t.d.h * .62; P.pitch += (clamp(Math.atan2(y - P.y - 1.66, Math.max(1.5, d)), -.42, .55) - P.pitch) * (1 - Math.exp(-lerp(2, 11, k) * q * dt)); vv[0] = (c.x - P.x) / d * v; vv[1] = (c.z - P.z) / d * v; return vv;
  };

  /* ---------- hiệu ứng ---------- */
  const N = 200, hoa = []; let tia, aA, aB, aC, aD, iN = 0, end = 0, dau;
  D.init = scene => {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const mk = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }; aA = mk('iA', 4); aB = mk('iB', 4); aC = mk('iC', 4); aD = mk('iD', 3); aA.array.fill(-99); g.instanceCount = N;
    /* tia lửa dài và lông vũ: chuyển động tính hết trong card hình, mỗi khung không tốn CPU */
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 } },
      vertexShader: 'attribute vec4 iA,iB,iC; attribute vec3 iD; uniform float uT; varying vec2 v; varying vec4 c; varying float m; vec3 at(float s){ float k=(1.-exp(-iD.y*s))/iD.y; return iA.xyz+iB.xyz*k-vec3(0.,.5*iD.x*s*s,0.); } void main(){ float s=uT-iA.w, q=s/iB.w; if(s<0.||q>=1.){ gl_Position=vec4(2.,2.,2.,1.); return; } m=iD.z; v=vec2(position.x*2.,position.y); vec3 p=at(s); if(m<.5){ vec3 b=at(max(0.,s-.05-.05*q)), n=normalize(cross(p-b+vec3(.0001),cameraPosition-p)); p=mix(b,p,position.y)+n*position.x*iC.w*(1.-q*.7)*clamp(distance(cameraPosition,p)*.55,.35,1.); c=vec4(iC.rgb,1.-q*q); } else { float f=m*9.+s*(1.6+fract(m*7.)*2.2); vec3 x=vec3(cos(f),.25*sin(f*.7),sin(f)), y=normalize(vec3(sin(f*.6)*.9,1.,cos(f*.5)*.9)); p+=vec3(sin(f*.9),0.,cos(f*.8))*.16*min(s,1.); p+=x*position.x*iC.w+y*(position.y-.5)*iC.w*3.4; c=vec4(iC.rgb,smoothstep(0.,.08,q)*smoothstep(1.,.55,q)); } gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
      fragmentShader: 'varying vec2 v; varying vec4 c; varying float m; void main(){ float x=abs(v.x), a; vec3 k=c.rgb; if(m<.5){ a=pow(1.-x,1.4)*pow(v.y,1.6)*smoothstep(1.,.84,v.y)*1.7; k=mix(k,vec3(1.),pow(v.y,5.)*(1.-x)); } else { float w=pow(sin(3.1416*pow(v.y,.75)),.8)*(.92-.25*v.y), b=.5+.5*sin(v.y*46.-x*13.); a=smoothstep(w,w*.72,x)*(.34+.4*b)+smoothstep(.13,.0,x)*.8; a*=smoothstep(0.,.06,v.y)*.85; } gl_FragColor=vec4(k,a*c.a); }' });
    tia = new THREE.Mesh(g, m); tia.frustumCulled = false; tia.renderOrder = 6; tia.visible = false; scene.add(tia);
    /* các bông hoa ánh sáng: một tấm luôn quay mặt về ống kính, hoa văn vẽ bằng công thức. uK 0 hoa hồng vàng · 1 trăng khuyết · 2 dấu phản kích · 3 nét bút · 4 mũi xuyên · 5 vòng sóng */
    const vs = 'uniform vec3 uP; uniform float uS,uR,uY; varying vec2 v; void main(){ v=position.xy; vec4 m=viewMatrix*vec4(uP,1.); float s=sin(uR),c=cos(uR); vec2 p=vec2(position.x,position.y*uY); m.xy+=vec2(p.x*c-p.y*s,p.x*s+p.y*c)*uS; gl_Position=projectionMatrix*m; }';
    const fs = `precision highp float; varying vec2 v; uniform float uK,uT,uA,uE; uniform vec3 uC;
      float ln(float d,float w){ return w*w/(d*d+w*w); } float h1(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*4578.5); }
      float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y); }
      float petal(float a,float q,float n,float q0,float q1,float w){ float s=6.2832/n, b=abs(mod(a,s)-.5*s), u=clamp((q-q0)/(q1-q0),0.,1.); return (b-s*.5*pow(sin(3.1416*pow(u,.8)),.72)*.94)*q+step(q,q0)+step(q1,q)*9.; }
      void main(){ float r=length(v),a=atan(v.y,v.x)+3.1416,L=0.,W=0.,g=1.-pow(1.-min(1.,uT*1.2),3.); 
      if(uK<.5){ float q=r/mix(.2,.93,g), z=a+uT*.5+uE; float o=petal(z,q,12.,.42,.9,1.), i=petal(z+.26,q,6.,.1,.42,1.); L=ln(o,.011)+ln(i,.012)*.9+smoothstep(0.,-.09,o)*.13*step(.42,q)*step(q,.9)+ln(q-.93,.008)+ln(q-.42,.008)*.8+ln(q-.985,.005)*.7; float b=mod(z,.2618)-.1309; L+=ln(length(vec2(b*q,q-.958))-.006,.006)*.8; float t3=mod(z+.2618,.5236)-.2618; L+=ln(length(vec2(t3*q,q-.8))-.045,.006)*.75; L+=pow(.5+.5*cos(z*12.),30.)*smoothstep(1.35,1.,q)*step(1.,q)*.5+exp(-q*7.)*1.2*(1.-uT);
        float e=ns(v*7.+uE)*.55+ns(v*17.-uE)*.25+(1.-r)*.3, k=uT*1.5-.42; L*=smoothstep(k,k+.12,e)*1.05; L+=smoothstep(.09,.0,abs(e-k-.05))*step(.35,uT)*min(1.,L*2.)*.8; W=L*L*.45; L*=smoothstep(1.,.95,r); }
      else if(uK<1.5){ float m=mix(.45,.72,g), d=length(v-vec2(.17,.1)*m*1.2)-m*.8; float c=smoothstep(.012,-.012,r-m)*smoothstep(-.015,.03,d); L=c*(.42+.4*ns(v*8.+uE))+ln(r-m,.012)*smoothstep(-.1,.12,d)+ln(r-mix(.5,.97,g),.007)*.7*(1.-uT)+ln(r-mix(.4,.88,g),.005)*.5; float s=a+2.6*log(r+.08)-uT*2.4, f=pow(.5+.5*sin(s*3.+uE),7.)*smoothstep(.5,.72,r)*smoothstep(1.,.8,r); L+=f*(.35+.65*ns(vec2(r*34.,s*2.)))*.75; float e=ns(v*5.+uE)*.6+ns(v*13.)*.25+r*.15,k=uT*1.45-.45; L*=smoothstep(k,k+.16,e); W=c*.1+ln(r-m,.01)*.3; }
      else if(uK<2.5){ float x=mod(a+1.5708,6.2832), on=smoothstep(0.,.05,(1.-uT)*6.2832-x); L=ln(r-.8,.02)*on+ln(r-.8,.008)*.25; for(int i=0;i<4;i++){ float t=float(i)*1.5708+.7854; vec2 p=v-vec2(cos(t),sin(t))*.8; L+=smoothstep(.075,.05,abs(p.x)+abs(p.y))*.9; } L+=exp(-r*6.)*.35; W=L*.3; }
      else if(uK<3.5){ float x=v.x, y=.34-.62*x*x, w=.3*pow(max(0.,1.-x*x),.75)*(1.-.28*x)+.0001, d=(v.y-y)/w+.5, b=ns(vec2(d*15.+uE*7.,x*2.2+uE))*.62+ns(vec2(d*37.,x*5.))*.38, hd=mix(-1.15,1.2,min(1.,uT*5.5)); float in_=step(0.,d)*step(d,1.), sh=pow(clamp(d,0.,1.),1.7); L=in_*(sh*(.3+1.1*b)+smoothstep(.82,.97,d)*1.1); L+=ln(d-.97,.05)*.9*step(abs(x),.97)*smoothstep(1.,.7,abs(x)); L*=smoothstep(hd+.05,hd-.1,x)*smoothstep(-1.,-.72,x); float k=uT*1.55-.4+(.5-.5*x)*.25-(d-.5)*.16; L*=smoothstep(k,k+.22,b+.12); W=in_*smoothstep(.7,1.,d)*L; }
      else if(uK>4.5){ float q=mix(.12,.93,g), z=q+(ns(vec2(a*4.,uE))-.5)*.05; L=ln(r-z,.02+.02*(1.-uT))*1.3+ln(r-z*.8,.01)*.5; L+=smoothstep(z,z*.45,r)*0.+pow(ns(vec2(a*11.,uE+r*1.6-uT*3.)),4.)*2.4*smoothstep(z*.45,z,r)*step(r,z); L*=pow(1.-uT,1.35)*smoothstep(1.,.93,r); W=L*L*.28; }
      else { float q=max(0.,1.-r); L=ln(v.y,.012)*pow(max(0.,1.-abs(v.x)),1.2)*1.3+ln(v.x,.009)*pow(max(0.,1.-abs(v.x)*2.-abs(v.y)*1.7),1.2); float s=pow(ns(vec2(a*7.6,uE*9.)),5.)*2.4; L+=s*q*q*smoothstep(.05,.2,r)+pow(q,7.)*1.3+ln(r-mix(.08,.66,g),.012)*(1.-uT)*.9; L*=pow(1.-uT,1.3); W=pow(q,9.)+L*L*.3; }
      gl_FragColor=vec4(mix(uC,vec3(1.),clamp(W,0.,.9)),min(L,1.6)*uA); }`;
    const pg = new THREE.PlaneGeometry(2, 2), one = () => { const o = new THREE.Mesh(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { uP: { value: new THREE.Vector3() }, uS: { value: 1 }, uR: { value: 0 }, uY: { value: 1 }, uK: { value: 0 }, uT: { value: 0 }, uA: { value: 1 }, uE: { value: 0 }, uC: { value: new THREE.Color() } }, vertexShader: vs, fragmentShader: fs })); o.frustumCulled = false; o.visible = false; o.renderOrder = 8; scene.add(o); return { o, u: o.material.uniforms, t: 0, T: 1 }; };
    for (let i = 0; i < 12; i++) hoa.push(one()); dau = one(); for (const k of ['a', 'b']) { const o = one().o; scene.remove(o); o.renderOrder = 9; o.material.uniforms.uK.value = 4; o.material.uniforms.uC.value.setRGB(...V[k === 'a' ? 0 : 1]); VM.scene.add(o); LO[k] = o; }
    taoKhien();
  };

  /* ---------- chiếc khiên nhỏ của cú đỡ chính xác ----------
     Khiên men xanh viền vàng, chữ thập vàng, bật ra đúng chỗ hai lưỡi chạm nhau, ngay sau lưỡi kiếm. Rung lên vì cú nện, rồi vỡ thành mảnh bay về phía quái.
     Vẽ trong cùng khung với hai tay nên không trôi khi máy quay rung. Hình khiên tính bằng công thức, sắc nét ở mọi cỡ màn hình. */
  const KH = { t: 0, on: 0, v: 0, S: 1, x: new THREE.Vector3() }, SD = 'float sd(vec2 p){ float x=abs(p.x), d=p.y>.15?x-.72:length(vec2(x+.48,p.y-.15))-1.2; return max(d,p.y-.75-.1*x*x); }';
  const taoKhien = () => {
    const P0 = [], C0 = [], R0 = [], S = 13, RR = [0, .3, .62, .95, 1.42], pt = (i, j) => { const s = ((j % S) + S) % S, h = Math.sin(i * 91.7 + s * 37.3) * 4375.5, f = h - Math.floor(h), g = f * 7.3 - Math.floor(f * 7.3), a = (s + (i ? (f - .5) * .62 : 0) + i * .5) / S * 6.2832, r = RR[i] * (i && i < 4 ? .84 + .32 * g : 1); return [Math.cos(a) * r, Math.sin(a) * r - .05]; };
    const tri = (a, b, c) => { const m = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3], r = [R(1), R(1), R(1)]; for (const q of [a, b, c]) { P0.push(q[0], q[1], .2 * (1 - q[0] * q[0] * 1.3 - q[1] * q[1] * .5)); C0.push(m[0], m[1]); R0.push(...r); } };
    for (let i = 0; i < 4; i++) for (let j = 0; j < S; j++) { if (i) tri(pt(i, j), pt(i + 1, j), pt(i, j + 1)); tri(i ? pt(i, j + 1) : pt(0, 0), pt(i + 1, j), pt(i + 1, j + 1)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P0, 3)); g.setAttribute('c', new THREE.Float32BufferAttribute(C0, 2)); g.setAttribute('q', new THREE.Float32BufferAttribute(R0, 3));
    const U = KH.U = { uT: { value: 0 }, uB: { value: 0 }, uA: { value: 1 }, uH: { value: new THREE.Vector2() }, uK: { value: 0 } };
    KH.o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthWrite: false, side: THREE.DoubleSide, uniforms: U,
      vertexShader: 'attribute vec2 c; attribute vec3 q; uniform float uB; varying vec2 v; varying vec3 n; varying float s; vec3 xo(vec3 p,vec3 a,float g){ return p*cos(g)+cross(a,p)*sin(g)+a*dot(a,p)*(1.-cos(g)); } void main(){ v=position.xy; vec3 p=position; n=vec3(p.x*.5,p.y*.2,1.); s=0.; if(uB>0.){ float k=1.-pow(1.-uB,2.2), g=k*(2.5+6.*q.x)*(q.y>.5?1.:-1.); vec3 a=normalize(q*2.-1.+vec3(.01)), m=vec3(c,position.z); p=xo((p-m)*(1.-.45*k),a,g)+m+vec3(c*(.35+1.5*q.y)*k,-(1.5+7.*q.z)*k)+vec3(0.,.35*k-1.1*uB*uB,0.); n=xo(n,a,g); s=pow(abs(sin(g*1.3+q.z*6.)),12.); } n=normalMatrix*normalize(n); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
      fragmentShader: `precision highp float; varying vec2 v; varying vec3 n; varying float s; uniform float uT,uB,uA,uK; uniform vec2 uH; ${SD}
        float ln(float d,float w){ return w*w/(d*d+w*w); }
        float cr(vec2 p){ vec2 a=abs(p-vec2(0.,.1)); return min(max(a.x-.062-.13*a.y*a.y,a.y-.5),max(a.y-.062-.2*a.x*a.x,a.x-.44)); }
        float hg(vec2 p){ float d=-sd(p), b=sin(3.1416*clamp((d-.012)/.115,0.,1.)); float h=b*.075+smoothstep(.022,-.03,cr(p))*.05*step(.13,d); vec2 e=abs(mod(p+vec2(.1,.02),.2)-.1); return h+smoothstep(.03,.012,e.x+e.y)*.012*step(.19,d)*smoothstep(.03,.07,cr(p))+smoothstep(.115,.03,length(p-vec2(0.,.1)))*.05; }
        void main(){ float d=sd(v), w=fwidth(d)+.0015, a=smoothstep(w,-w,d); if(a<.01) discard; float h=hg(v), e=.007; vec3 N=normalize(n+vec3(-(hg(v+vec2(e,0.))-h)/e,-(hg(v+vec2(0.,e))-h)/e,0.)*.95); if(!gl_FrontFacing) N=-N;
          float g=max(max(step(-d,.128),smoothstep(.012,-.004,cr(v))),smoothstep(.115,.1,length(v-vec2(0.,.1)))); vec2 q=abs(mod(v+vec2(.1,.02),.2)-.1); g=max(g,smoothstep(.028,.018,q.x+q.y)*smoothstep(.03,.06,cr(v)));
          float D=clamp(dot(N,normalize(vec3(-.45,.75,.6))),0.,1.), S=pow(clamp(dot(N,normalize(vec3(-.25,.45,1.))),0.,1.),26.), E=.5+.5*sin(N.y*7.+N.x*4.+1.2);
          vec3 au=mix(vec3(.3,.13,.02),vec3(1.,.74,.27),D*.75+E*.3)+vec3(1.,.92,.68)*S*.95, xa=mix(vec3(.02,.05,.2),vec3(.1,.27,.78),D*.85+.1)+vec3(.55,.72,1.)*S*.4; float ru=smoothstep(.066,.05,length(v-vec2(0.,.1))); vec3 c=mix(xa,au,g); c=mix(c,vec3(.75,.05,.07)*(.4+D)+vec3(1.,.7,.6)*S,ru);
          c*=smoothstep(-.0,-.02,d)*.6+.4; float x=v.x*.9+v.y*.45, k=mix(-1.6,1.9,uT*1.9); c+=vec3(1.,.93,.72)*exp(-pow((x-k)/.17,2.))*.8*step(uB,0.); /* vệt sáng lướt qua mặt khiên */
          float r=length(v-uH), z=max(0.,1.-uT*2.6); c+=vec3(1.,.86,.5)*(exp(-r*4.5)*1.5+ln(r-uT*3.4,.035)*1.1)*z; c+=vec3(1.,.8,.4)*(s*1.3+uB*.35)*step(.0001,uB); c+=vec3(1.,.72,.3)*(1.-min(1.,uT*7.))*.9+vec3(.5,.34,.1)*uK*.3;
          float o=uA*a*(uB>0.?1.-smoothstep(.5,1.,uB):1.); gl_FragColor=vec4(c*o,o); }` })); KH.o.frustumCulled = false; KH.o.visible = false; KH.o.renderOrder = 7; VM.scene.add(KH.o);
    /* quầng vàng quanh viền và đường viền lan rộng ra như tiếng ngân của thép */
    KH.g = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT, uB: U.uB, uK: U.uK }, vertexShader: 'varying vec2 v; void main(){ v=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `precision highp float; varying vec2 v; uniform float uT,uB,uK; ${SD} float ln(float d,float w){ return w*w/(d*d+w*w); } void main(){ float d=sd(v), g=1.-pow(1.-min(1.,uT*1.5),2.6), e=1.-smoothstep(1.7,2.5,length(v)); float L=exp(-max(d,0.)*7.)*(.4+.3*uK+1.1*max(0.,1.-uT*5.))*(1.-uB)*step(0.,d); L+=ln(d-g*1.15,.022)*pow(1.-g,1.2)*1.5+ln(d-g*.7,.014)*pow(1.-g,1.2)*.9; float a=atan(v.y,v.x); L+=pow(.5+.5*cos(a*8.),60.)*exp(-max(d,0.)*3.2)*max(0.,1.-uT*4.)*step(0.,d)*1.2; gl_FragColor=vec4(mix(vec3(1.,.66,.24),vec3(1.,.95,.8),clamp(L*.5,0.,.8)),L*e); }` })); KH.g.frustumCulled = false; KH.g.visible = false; KH.g.renderOrder = 6; VM.scene.add(KH.g);
  };
  /* h, b: tay cầm và lưỡi kiếm lúc đỡ; u: chỗ chạm trên lưỡi */
  const khien = (h, b, u, e) => {
    const x = KH.x.copy(h).addScaledVector(b, u * VM.sz), k = Math.tan(VM.cam.fov * PI / 360), A = VM.cam.aspect, z = Math.max(.5, -x.z * 1.12), S = KH.S = z * k * (.3 + chuoi * .022), c = e && e.d && e.d.h ? v0.set(e.x, (e.y || 0) + e.d.h * .66, e.z).project(GM.cam) : v0.set(0, .05, .5), ro = c.z < 1 && Math.abs(c.x) < .5 ? 1 : 0, /* nằm giữa chỗ chạm và ngực quái */ sx = clamp(lerp(x.x / -x.z / k, ro ? c.x * A : 0, .5), -A * .5, A * .4), sy = clamp(lerp(x.y / -x.z / k, ro ? clamp(c.y, -.2, .2) : .05, .5), -.3, .24); KH.U.uH.value.set(clamp((x.x / -x.z / k - sx) * z * k / S, -.5, .5), clamp((x.y / -x.z / k - sy) * z * k / S, -.55, .5)); x.set(sx * z * k, sy * z * k, -z); KH.t = 0; KH.v = 0; KH.on = 1; KH.d = x.x > 0 ? 1 : -1; KH.U.uK.value = chuoi / 3; KH.U.uB.value = 0; KH.o.visible = KH.g.visible = true;
  };
  /* vỡ khiên: mảnh văng về phía quái */
  const voKhien = () => { if (KH.on === 1) { KH.on = 2; KH.v = 0; S_('break', .3); } }, S_ = (n, v) => SND.play(n, 0, 0, v);
  const veKhien = raw => {
    if (!KH.on) return; KH.t += raw; const t = KH.t; if (KH.on === 1 && (P.sw && P.sw.rp && P.sw.t > .1 || t > .62 && !(P.counter > .5 && GM.ts < .2))) voKhien(); if (KH.on === 2) { KH.v += raw / .5; if (KH.v >= 1 || GM.state !== 'play') { KH.on = 0; KH.o.visible = KH.g.visible = false; return; } }
    const p = clamp(t / .075), n = 1 - p, q = t < .075 ? .45 + .73 * (1 - n * n) : 1 + .18 * Math.exp(-(t - .075) * 15) * Math.cos((t - .075) * 30), r = Math.exp(-t * 8) * Math.sin(t * 46); for (const o of [KH.o, KH.g]) { o.position.copy(KH.x); o.position.z += KH.S * (.5 * Math.exp(-t * 13) - .25 * KH.v); o.position.y += .012 * r * KH.S * 4; o.scale.setScalar(KH.S * q); o.rotation.set(-.1 + .16 * r, (KH.d * .85 * Math.exp(-t * 11)) + .1 * r - KH.d * .12, .06 * r + KH.d * .04); }
    KH.U.uT.value = clamp(t / .62); KH.U.uB.value = KH.on === 2 ? Math.max(.001, clamp(KH.v)) : 0; KH.o.visible = KH.g.visible = !VM.hide && VM.draw > .5;
  };
  /* k loại hoa, s bán kính (mét), T sống bao lâu (giây thật), o: { a độ đậm, rot nghiêng, y độ dẹt, z: bị vật che } */
  const no = D.no = (k, x, y, z, s, T, c, o = {}) => { const q = hoa.find(q => q.t <= 0) || hoa.reduce((a, b) => a.t < b.t ? a : b), u = q.u; q.t = q.T = T; q.nt = 0; if (!o.z) { const c = GM.cam.position; s = Math.min(s, (k === 3 ? .62 : .36) * Math.hypot(x - c.x, y - c.y, z - c.z)); } /* ở sát mắt thì thu nhỏ, không che kín màn hình */ u.uP.value.set(x, y, z); u.uS.value = s; u.uR.value = o.rot || 0; u.uY.value = o.y || 1; u.uK.value = k; u.uT.value = 0; u.uA.value = o.a ?? 1; u.uE.value = R(0, 9); u.uC.value.setRGB(c[0], c[1], c[2]); q.o.material.depthTest = !!o.z; q.w = o.w || 0; q.o.visible = !q.w; return q; };
  /* n tia bắn từ một điểm: dir hướng chính, cone độ xoè (1 là mọi phía); mode 1 là lông vũ bay chậm */
  const bn = D.tia = (x, y, z, n, sp, c, o = {}) => {
    if (!tia) return; if (G.tier === 0) n = Math.ceil(n * .7); const d = o.dir, cone = o.cone ?? 1, L = o.L || .6; for (let i = 0; i < n; i++) { const j = iN++ % N, a = R(6.283), e = R(-.45, 1), q = Math.sqrt(1 - e * e * .9), k = sp * R(.35, 1.15), m = c[Math.random() < .3 ? 0 : Math.random() < .6 ? 1 : 2], l = L * R(.55, 1.25), s = o.r || 0; let vx = Math.cos(a) * q, vy = e, vz = Math.sin(a) * q; if (d) { vx = d[0] + vx * cone; vy = d[1] + vy * cone; vz = d[2] + vz * cone; }
      aA.setXYZW(j, x + R(-s, s), y + R(-s, s) * (o.ry || 1), z + R(-s, s), D.T); aB.setXYZW(j, vx * k, vy * k, vz * k, l); aC.setXYZW(j, m[0], m[1], m[2], (o.w || .022) * R(.7, 1.3)); aD.setXYZ(j, o.g ?? 7, o.dr || 1.6, o.mode ? 1 + R(0, 5) : 0); end = Math.max(end, D.T + l); }
    aA.needsUpdate = aB.needsUpdate = aC.needsUpdate = aD.needsUpdate = true; tia.visible = true;
  };
  /* nghiêng của lưỡi kiếm trên màn hình, để nét bút đi đúng chiều chém */
  const tilt = () => Math.atan2(VM.b.y, VM.b.x), gan = (x, y, z, k) => { const c = GM.cam.position; return [lerp(x, c.x, k), lerp(y, c.y, k), lerp(z, c.z, k)]; };
  /* chớp sáng ngay trên lưỡi kiếm: vẽ trong cùng khung với hai tay nên luôn khớp, không trôi khi máy quay rung. Một ngôi sao ở chỗ chạm, một vệt loé chạy dọc lưỡi */
  const LO = { t: 0, u: .5, a: null, b: null }, loe = u => { LO.t = 1; LO.u = u; }, v0 = new THREE.Vector3(), v1 = new THREE.Vector3();
  D.theo = raw => {
    for (const q of hoa) if (q.nt > 0 && q.t > 0) { q.nt -= raw; const p = GM.edge(q.nk); q.u.uP.value.set(p[0], p[1], p[2]); }
    if (!LO.a) return; LO.t = Math.max(0, LO.t - raw / .3); const on = LO.t > 0; LO.a.visible = LO.b.visible = on; if (!on) return; const k = 1 - LO.t, A = LO.a.material.uniforms, B = LO.b.material.uniforms, z = VM.sz; v0.copy(VM.h).addScaledVector(VM.b, .15 * z); v1.copy(VM.h).addScaledVector(VM.b, 1 * z); const r = Math.atan2(v1.y / -v1.z - v0.y / -v0.z, v1.x / -v1.z - v0.x / -v0.z);
    A.uP.value.copy(VM.h).addScaledVector(VM.b, LO.u * z); A.uR.value = r + 1.57; A.uT.value = k; A.uS.value = .145 + .06 * k; A.uA.value = .8; B.uA.value = .85; const w = Math.min(1.02, LO.u + k * .75); B.uP.value.copy(VM.h).addScaledVector(VM.b, w * z); B.uR.value = r; B.uT.value = k * .8; B.uS.value = .2; B.uY.value = .22;
  };
  let tre = 0;
  let sk = 0, chuoi = 0, cT = -9; VM.sk = 0; VM.sc = [1, .8, .4];
  /* đỡ chính xác: hoa hồng vàng nở đúng chỗ hai lưỡi chạm nhau, tia lửa chạy dọc lưỡi kiếm và văng về phía quái */
  D.contact = e => { const [h, q] = VM.the(); let b = GM.edge(.55, h, q), u = .55; if (e && e.x !== undefined) { const ex = e.x, ez = e.z, ey = (e.y ?? P.y) + (e.d ? e.d.h * .72 : 0), c = GM.cam.position; let m = 9; for (let i = 0; i <= 10; i++) { const w = .3 + i * .05, p = GM.edge(w, h, q), l = Math.hypot(ex - c.x, ey - c.y, ez - c.z) || 1, k = ((p[0] - c.x) * (ex - c.x) + (p[1] - c.y) * (ey - c.y) + (p[2] - c.z) * (ez - c.z)) / l, d = Math.hypot(p[0] - c.x - (ex - c.x) / l * k, p[1] - c.y - (ey - c.y) / l * k, p[2] - c.z - (ez - c.z) / l * k); if (d < m) { m = d; b = p; u = w; } } } b.push(u); return b; };
  D.vang = (e, p) => {
    const [x, y, z, u] = p, [h_, b_] = VM.the(), h = GM.edge(.2, h_, b_), t = GM.edge(1, h_, b_), bl = [t[0] - h[0], t[1] - h[1], t[2] - h[2]], l = Math.hypot(...bl) || 1; for (let i = 0; i < 3; i++) bl[i] /= l; chuoi = GM.time - cT < 2.6 ? Math.min(3, chuoi + 1) : 0; cT = GM.time; const f = e ? Math.atan2(e.x - x, e.z - z) : P.yaw + PI, to = [Math.sin(f) * .8, .35, Math.cos(f) * .8];
    khien(h_, b_, u, e); tre = .62; loe(u); bn(x, y, z, 24, 7.5, V, { dir: to, cone: .85, g: 11, L: .55, w: .015 }); bn(x, y, z, 7, 6, V, { dir: bl, cone: .16, g: 5, L: .4, w: .013 }); bn(x, y, z, 7, 6, V, { dir: bl.map(v => -v), cone: .16, g: 5, L: .4, w: .013 }); sk = 2.4; VM.sc = [1, .74, .3];
  };
  /* né chính xác: vầng trăng mọc lên sau chỗ vừa đứng, lông vũ xanh lơ lửng trong lúc thời gian ngừng */
  D.xanh = e => {
    const x = P.dox ?? P.x, z = P.doz ?? P.z, y = P.y, k = e ? Math.atan2(x - e.x, z - e.z) : P.yaw, bx = x + Math.sin(k) * .5, bz = z + Math.cos(k) * .5; no(1, bx, y + 1.25, bz, 1.55, 1.35, XD, { a: .9, z: 1, rot: R(-.4, .4) }); bn(x, y + 1.15, z, 24, 3, X, { mode: 1, g: .5, dr: 1.9, L: 1.7, w: .085, r: .55, ry: 1.4 }); bn(x, y + 1.2, z, 14, 6, X, { g: 1.5, dr: 3.5, L: .7, w: .02 }); if (e) { const c = [x, y + 1.35, z], q = Math.atan2(P.x - e.x, P.z - e.z); for (const i of [0, 1]) FX.streak([x, y + 1.5 - i * .5, z], [P.x + Math.cos(q) * .4, y + 1.1 + i * .35, P.z - Math.sin(q) * .4], .05, .55, i ? 0x6fb2ff : 0xdcefff, [(x + P.x) / 2 + R(-.4, .4), c[1] + .35, (z + P.z) / 2 + R(-.4, .4)]); } sk = 2; VM.sc = [.3, .62, 1];
  };
  /* vòng sóng xuyên dọc theo đường kiếm: n vòng nối nhau lan ra phía sau lưng quái */
  const song = (c, fx, fz, k, n, s) => { for (let i = 0; i < n; i++) { const d = .25 + i * 1.05; no(5, c.x + fx * d, c.y + i * .04, c.z + fz * d, s * (1 + i * .3), .5, k, { w: i * .055, a: 1 - i * .16 }); } };
  /* phản kích sau khi đỡ. i 0: mũi kiếm xuyên qua; 1: xé ngang */
  D.xuyen = (c, i) => {
    const [fx, fz] = GM.fwd(), q = gan(c.x, c.y, c.z, .12); if (!i) { no(4, ...q, .95, .42, V[0], { rot: .06 }); bn(c.x + fx * .7, c.y, c.z + fz * .7, 20, 9, V, { dir: [fx, .12, fz], cone: .34, g: 7, L: .55, w: .024 }); FX.streak([c.x - fx * .4, c.y, c.z - fz * .4], [c.x + fx * 5.2, c.y + .15, c.z + fz * 5.2], .09, .45, 0xffdf9a); song(c, fx, fz, V[1], 2, .8); return; }
    no(3, ...q, 1.45, .66, V[1], { rot: 2.9, y: .8 }); no(4, ...q, 1.5, .5, V[0], { rot: .75 }); song(c, fx, fz, V[1], 3, 1.25); no(3, ...q, 1.05, .5, V[2], { rot: 3.35, y: .55, a: .7, w: .07 }); bn(c.x, c.y, c.z, 30, 8.5, V, { dir: [-fz * -.9, .3, fx * -.9], cone: .7, g: 9, L: .75, w: .026 }); bn(c.x, c.y, c.z, 9, 2.6, V, { mode: 1, g: 1.2, dr: 1.8, L: 1.6, w: .05 });
  };
  /* phản kích sau khi né: ba nét bút xanh, nét cuối bổ dọc với vầng trăng sau lưng quái */
  D.trang = (c, i, e) => {
    const q = gan(c.x, c.y, c.z, .12), [fx, fz] = GM.fwd(); if (i < 2) { no(3, ...q, 1.15, .5, XD, { rot: i ? .5 : 2.65, y: .75 }); no(3, ...q, .9, .42, X[1], { rot: i ? .72 : 2.42, y: .4, a: .7, w: .05 }); bn(c.x, c.y, c.z, 14, 7, X, { dir: [(i ? -1 : 1) * -fz * .9, .25, (i ? -1 : 1) * fx * .9], cone: .55, g: 5, L: .5, w: .022 }); return; }
    song(c, fx, fz, XD, 3, 1.25); no(3, ...q, 1.5, .75, X[1], { rot: -1.57, y: .7 }); no(3, ...q, 1.25, .7, XD, { rot: -1.35, y: .45, a: .75, w: .05 }); if (e) no(1, c.x + fx * 1.1, e.y + e.d.h * .62, c.z + fz * 1.1, 1.2 + e.d.h * .3, 1.2, XD, { z: 1, a: .8 }); bn(c.x, c.y, c.z, 26, 8.5, X, { g: 6, L: .75, w: .026 }); bn(c.x, c.y, c.z, 18, 3.4, X, { mode: 1, g: .8, dr: 1.7, L: 1.8, w: .075 });
  };
  D.vo = voKhien; D.kh = KH;
  D.update = raw => {
    veKhien(raw);
    const play = GM.state === 'play', ts = Math.max(.32, GM.ts); D.T += raw * ts; if (D.T > end) { if (tia.visible) tia.visible = false; if (D.T > 600) { D.T = end = 0; aA.array.fill(-99); } } tia.material.uniforms.uT.value = D.T;
    for (const q of hoa) { if (q.w > 0) { q.w -= raw; if (q.w <= 0) q.o.visible = true; continue; } if (q.t <= 0) continue; q.t -= raw; q.u.uT.value = clamp(1 - q.t / q.T); if (q.t <= 0) q.o.visible = false; }
    /* dấu trên ngực quái: vòng mảnh vơi dần theo thời gian còn được phản kích */
    if (tre > 0) tre -= raw; /* đợi hoa văn tan rồi mới hiện dấu trên ngực quái, hai vòng sáng không chồng lên nhau */ const e = P.ct, on = play && !(tre > 0) && P.counter > 0 && e && !e.death && !e.off && !P.ev && !P.dead && H(e.x - P.x, e.z - P.z) < 9 + e.r, c = P.ck === 'd' ? X : V; dau.a = damp(dau.a || 0, on ? 1 : 0, on ? 13 : 20, raw); dau.o.visible = dau.a > .02 && !!e; if (dau.o.visible) { const m = e.hc ? e.hc[1] : null, r = m ? m.r : rb(e), x = m ? m.x : e.x, z = m ? m.z : e.z, l = H(P.x - x, P.z - z) || 1, u = dau.u; u.uP.value.set(x + (P.x - x) / l * r, m ? m.y : e.y + e.d.h * .62, z + (P.z - z) / l * r); u.uK.value = 2; u.uA.value = dau.a * .8; if (on) u.uT.value = clamp(1 - P.counter / (P.cT || 1)); u.uS.value = (m ? .7 : .17 * e.d.h + .06) * (1.5 - .5 * dau.a); u.uR.value = .785 * (1 - dau.a); u.uC.value.setRGB(...c[1]); }
    /* lưỡi kiếm ửng sáng chừng nào còn được phản kích */
    sk = damp(sk, 0, 6, raw); VM.sk = damp(VM.sk, Math.max(sk, play && P.counter > 0 ? .5 + .16 * Math.sin(G.U.time.value * 7) : P.sw && P.sw.rp ? 1.1 : 0), 22, raw);
  };
  D.clear = () => { for (const q of hoa) { q.t = q.w = q.nt = 0; q.o.visible = false; } LO.t = tre = 0; KH.on = 0; if (KH.o) KH.o.visible = KH.g.visible = false; if (LO.a) LO.a.visible = LO.b.visible = false; if (dau) { dau.a = 0; dau.o.visible = false; } if (tia) { end = D.T; tia.visible = false; } sk = VM.sk = 0; };
}
