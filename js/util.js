'use strict';
/* King of..... — tiện ích chung: ngẫu nhiên, nhiễu, dựng khối */
const G = { U: {}, tex: {}, mats: {}, updaters: [] };

G.rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
G.R = G.rng(1254);
G.hyp = (a, b, c) => c === undefined ? Math.sqrt(a * a + b * b) : Math.sqrt(a * a + b * b + c * c); // nhanh hơn hẳn hàm sẵn có, không tạo rác
G.up = (a, n) => { if (!n) return; const r = a.ur ||= { start: 0, count: 0 }; r.count = n * a.itemSize; if (!a.updateRanges.length) a.updateRanges.push(r); a.needsUpdate = true; }; // chỉ đẩy phần đang dùng lên máy vẽ
G.rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
G.pick = a => a[Math.random() * a.length | 0];
G.clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
G.lerp = (a, b, t) => a + (b - a) * t;
G.ss = (a, b, v) => { const t = G.clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
G.damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
G.angd = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

{ // nhiễu giá trị 2D, có thể lặp theo chu kỳ
  const P = new Float32Array(65536), r = G.rng(77);
  for (let i = 0; i < 65536; i++) P[i] = r();
  const h = (x, y) => P[((Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) >>> 0) & 65535];
  G.hash = h;
  G.vn = (x, y, per = 0) => {
    let xi = Math.floor(x), yi = Math.floor(y); const fx = x - xi, fy = y - yi;
    let x1 = xi + 1, y1 = yi + 1;
    if (per) { xi = ((xi % per) + per) % per; yi = ((yi % per) + per) % per; x1 = ((x1 % per) + per) % per; y1 = ((y1 % per) + per) % per; }
    const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    const a = h(xi, yi), b = h(x1, yi), c = h(xi, y1), d = h(x1, y1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  // -1..1
  G.fbm = (x, y, o = 4, per = 0) => { /* viết liền một mạch thay vì gọi vn từng tầng: kết quả y hệt, dựng bản đồ và hoạ tiết nhanh hơn */
    let s = 0, a = .5, n = 0; for (let i = 0; i < o; i++) {
      const X = x + i * 17, Y = y + i * 31; let xi = Math.floor(X), yi = Math.floor(Y), x1 = xi + 1, y1 = yi + 1; const fx = X - xi, fy = Y - yi; if (per) { xi = ((xi % per) + per) % per; yi = ((yi % per) + per) % per; x1 = ((x1 % per) + per) % per; y1 = ((y1 % per) + per) % per; }
      const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10), p = Math.imul(xi, 73856093), q = Math.imul(x1, 73856093), r = Math.imul(yi, 19349663), t = Math.imul(y1, 19349663), A = P[(p ^ r) & 65535], B = P[(q ^ r) & 65535], C = P[(p ^ t) & 65535], D = P[(q ^ t) & 65535];
      s += a * ((A + (B - A) * u + (C - A) * v + (A - B - C + D) * u * v) * 2 - 1); n += a; a *= .5; x *= 2; y *= 2; per *= 2;
    } return s / n; };
  /* cả tấm n x n một lượt, bằng đúng G.fbm(i / n * sx + ox, j / n * sy + oy, o, per) ở từng điểm: phần theo cột chỉ tính một lần */
  G.fbmG = (n, sx, sy, o, per, ox = 0, oy = 0) => {
    const S = new Float64Array(n * n), U = new Float64Array(n), p = new Int32Array(n), q = new Int32Array(n), w = (a, m) => m ? ((a % m) + m) % m : a; let a = .5, sum = 0, k = 1; for (let e = 0; e < o; e++) {
      for (let i = 0; i < n; i++) { const X = (i / n * sx + ox) * k + e * 17, x = Math.floor(X), f = X - x; U[i] = f * f * f * (f * (f * 6 - 15) + 10); p[i] = Math.imul(w(x, per), 73856093); q[i] = Math.imul(w(x + 1, per), 73856093); }
      for (let j = 0, c = 0; j < n; j++) { const Y = (j / n * sy + oy) * k + e * 31, y = Math.floor(Y), f = Y - y, v = f * f * f * (f * (f * 6 - 15) + 10), r = Math.imul(w(y, per), 19349663), t = Math.imul(w(y + 1, per), 19349663); for (let i = 0; i < n; i++, c++) { const u = U[i], A = P[(p[i] ^ r) & 65535], B = P[(q[i] ^ r) & 65535], C = P[(p[i] ^ t) & 65535], D = P[(q[i] ^ t) & 65535]; S[c] += a * ((A + (B - A) * u + (C - A) * v + (A - B - C + D) * u * v) * 2 - 1); } }
      sum += a; a *= .5; k *= 2; per *= 2;
    } for (let c = 0; c < S.length; c++) S[c] /= sum; return S; };
  G.ridge = (x, y, o = 5) => { let s = 0, a = .5, n = 0, w = 1; for (let i = 0; i < o; i++) { let v = 1 - Math.abs(G.vn(x + i * 13, y + i * 7) * 2 - 1); v *= v; s += a * v * w; n += a; w = G.clamp(v * 1.6); a *= .5; x *= 2.05; y *= 2.05; } return s / n; };
}

/* ---------- Dựng khối tĩnh, gộp theo vật liệu và theo ô bản đồ ---------- */
G.Mesher = class {
  constructor(cell = 120) { this.cell = cell; this.b = new Map(); this.m = new THREE.Matrix4(); this.st = []; this.ao = true; this.v = new THREE.Vector3(); this.nv = new THREE.Vector3(); }
  push(x, y, z, ry = 0, rx = 0, rz = 0, s = 1) {
    this.mk = null; this.st.push(this.m.clone());
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'));
    this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s, s)));
    return this;
  }
  pop() { this.m = this.st.pop(); this.mk = null; return this; }
  /* từ đây tới end(): ghi lại từng bộ phận để sau này vỡ rời được */
  unit(o) { return this.un = { parts: [], cols: [], up: this.un, ...o }; }
  end() { const u = this.un; this.un = u.up; W.addUnit?.(u); return u; }
  bucket(mat) {
    const e = (this.st[1] || this.m).elements, k = mat + '|' + Math.floor(e[12] / this.cell) + ',' + Math.floor(e[14] / this.cell);
    let b = this.b.get(k); if (!b) this.b.set(k, b = { mat, p: [], n: [], u: [], c: [], i: [] }); return b;
  }
  vert(b, x, y, z, nx, ny, nz, u, v, c) {
    const t = this.v.set(x, y, z).applyMatrix4(this.m), n = this.nv.set(nx, ny, nz).transformDirection(this.m);
    b.p.push(t.x, t.y, t.z); b.n.push(n.x, n.y, n.z); b.u.push(u, v);
    const a = this.ao ? .58 + .42 * G.ss(-.2, 2.2, y) : 1; b.c.push(c[0] * a, c[1] * a, c[2] * a);
    return b.p.length / 3 - 1;
  }
  // a dưới-trái, b dưới-phải, c trên-phải, d trên-trái (nhìn từ ngoài)
  quad(mat, a, b, c, d, uv = [0, 0, 1, 1], col = [1, 1, 1], n) {
    const k = this.bucket(mat);
    if (!n) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
      n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; const l = G.hyp(...n) || 1; n = [n[0] / l, n[1] / l, n[2] / l];
    }
    const i0 = this.vert(k, ...a, ...n, uv[0], uv[1], col); this.vert(k, ...b, ...n, uv[2], uv[1], col);
    this.vert(k, ...c, ...n, uv[2], uv[3], col); this.vert(k, ...d, ...n, uv[0], uv[3], col);
    k.i.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
  }
  tri(mat, a, b, c, s = .4, col = [1, 1, 1]) { // tam giác hồi nhà: uv theo mét
    const k = this.bucket(mat), L = G.hyp(b[0] - a[0], b[2] - a[2]);
    let n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])];
    const l = G.hyp(...n) || 1; n = n.map(v => v / l);
    const i0 = this.vert(k, ...a, ...n, 0, 0, col); this.vert(k, ...b, ...n, L * s, 0, col); this.vert(k, ...c, ...n, L * s / 2, (c[1] - a[1]) * s, col);
    k.i.push(i0, i0 + 1, i0 + 2);
  }
  // hộp: x,z là tâm; y là đáy. s = số lần lặp hoạ tiết trên mỗi mét
  box(mat, x, y, z, w, h, d, o = {}) {
    const s = o.s ?? .4, c = o.c || [1, 1, 1], X = w / 2, Z = d / 2, tp = o.taper || 0, X2 = X - tp, Z2 = Z - tp;
    const rows = this.ao && h > 3.2 ? [0, 1.8 / h, 1] : [0, 1], r = o.ru ?? (x * .37 + z * .61);
    for (let i = 0; i < rows.length - 1; i++) {
      const f0 = rows[i], f1 = rows[i + 1], y0 = y + h * f0, y1 = y + h * f1, xa = G.lerp(X, X2, f0), xb = G.lerp(X, X2, f1), za = G.lerp(Z, Z2, f0), zb = G.lerp(Z, Z2, f1), v0 = y0 * s, v1 = y1 * s;
      this.quad(mat, [x - xa, y0, z + za], [x + xa, y0, z + za], [x + xb, y1, z + zb], [x - xb, y1, z + zb], [r, v0, r + w * s, v1], c);
      this.quad(mat, [x + xa, y0, z - za], [x - xa, y0, z - za], [x - xb, y1, z - zb], [x + xb, y1, z - zb], [r, v0, r + w * s, v1], c);
      this.quad(mat, [x + xa, y0, z + za], [x + xa, y0, z - za], [x + xb, y1, z - zb], [x + xb, y1, z + zb], [r, v0, r + d * s, v1], c);
      this.quad(mat, [x - xa, y0, z - za], [x - xa, y0, z + za], [x - xb, y1, z + zb], [x - xb, y1, z - zb], [r, v0, r + d * s, v1], c);
    }
    if (!o.noTop) this.quad(mat, [x - X2, y + h, z + Z2], [x + X2, y + h, z + Z2], [x + X2, y + h, z - Z2], [x - X2, y + h, z - Z2], [0, 0, w * s, d * s], c);
    if (o.bottom) this.quad(mat, [x - X, y, z - Z], [x + X, y, z - Z], [x + X, y, z + Z], [x - X, y, z + Z], [0, 0, w * s, d * s], c);
  }
  // thanh gỗ nối hai điểm, n = hướng ra ngoài
  beam(mat, a, b, n, w = .18, t = .1, c = [1, 1, 1]) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = G.hyp(...d) || 1, u = d.map(v => v / L);
    const s = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]].map(v => -v * w / 2), N = n.map(v => v * t);
    const p = (e, si, o) => [e[0] + s[0] * si + N[0] * o, e[1] + s[1] * si + N[1] * o, e[2] + s[2] * si + N[2] * o], U = [0, 0, w * .8, L * .5];
    this.quad(mat, p(a, -1, 1), p(a, 1, 1), p(b, 1, 1), p(b, -1, 1), U, c, n);
    this.quad(mat, p(a, 1, 1), p(a, 1, 0), p(b, 1, 0), p(b, 1, 1), U, c);
    this.quad(mat, p(a, -1, 0), p(a, -1, 1), p(b, -1, 1), p(b, -1, 0), U, c);
    this.quad(mat, p(b, -1, 1), p(b, 1, 1), p(b, 1, 0), p(b, -1, 0), [0, 0, .2, .1], c);
    this.quad(mat, p(a, -1, 0), p(a, 1, 0), p(a, 1, 1), p(a, -1, 1), [0, 0, .2, .1], c);
  }
  cyl(mat, x, y, z, r0, r1, h, seg = 12, o = {}) {
    const s = o.s ?? .4, c = o.c || [1, 1, 1], k = this.bucket(mat), sl = (r0 - r1) / h, nl = G.hyp(1, sl), P = Math.max(1, Math.round(Math.PI * 2 * Math.max(r0, r1) * s));
    const rows = this.ao && h > 3.2 ? [0, 1.8 / h, 1] : [0, 1];
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < seg; i++) {
      const f0 = rows[j], f1 = rows[j + 1], ra = G.lerp(r0, r1, f0), rb = G.lerp(r0, r1, f1), A = i / seg * Math.PI * 2, B = (i + 1) / seg * Math.PI * 2, V0 = (y + h * f0) * s, V1 = (y + h * f1) * s;
      const sa = Math.sin(A), ca = Math.cos(A), sb = Math.sin(B), cb = Math.cos(B), n = sl / nl, m = 1 / nl;
      const i0 = this.vert(k, x + sa * ra, y + h * f0, z + ca * ra, sa * m, n, ca * m, i / seg * P, V0, c);
      this.vert(k, x + sb * ra, y + h * f0, z + cb * ra, sb * m, n, cb * m, (i + 1) / seg * P, V0, c);
      this.vert(k, x + sb * rb, y + h * f1, z + cb * rb, sb * m, n, cb * m, (i + 1) / seg * P, V1, c);
      this.vert(k, x + sa * rb, y + h * f1, z + ca * rb, sa * m, n, ca * m, i / seg * P, V1, c);
      k.i.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
    }
    if (!o.noTop && r1 > .01) for (let i = 0; i < seg; i++) {
      const A = i / seg * Math.PI * 2, B = (i + 1) / seg * Math.PI * 2, i0 = this.vert(k, x, y + h, z, 0, 1, 0, 0, 0, c);
      this.vert(k, x + Math.sin(A) * r1, y + h, z + Math.cos(A) * r1, 0, 1, 0, Math.sin(A) * r1 * s, Math.cos(A) * r1 * s, c);
      this.vert(k, x + Math.sin(B) * r1, y + h, z + Math.cos(B) * r1, 0, 1, 0, Math.sin(B) * r1 * s, Math.cos(B) * r1 * s, c); k.i.push(i0, i0 + 1, i0 + 2);
    }
  }
  geo(mat, g, c = [1, 1, 1], s = 1) {
    const k = this.bucket(mat), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, o = k.p.length / 3;
    for (let i = 0; i < p.count; i++) this.vert(k, p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), u ? u.getX(i) * s : 0, u ? u.getY(i) * s : 0, c);
    if (g.index) for (let i = 0; i < g.index.count; i++) k.i.push(o + g.index.getX(i)); else for (let i = 0; i < p.count; i++) k.i.push(o + i);
  }
  build(scene) {
    for (const b of this.b.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
      g.setIndex(b.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(b.i, 1) : new THREE.Uint16BufferAttribute(b.i, 1));
      g.computeBoundingSphere(); b.geo = g; b.p = b.n = b.u = b.c = b.i = null;
      const m = new THREE.Mesh(g, G.mats[b.mat]); m.castShadow = b.mat !== 'win' && b.mat !== 'glass'; m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m);
    }
    this.b.clear();
  }
};

for (const k of ['box', 'beam', 'cyl', 'quad', 'tri', 'geo']) { const f = G.Mesher.prototype[k]; G.Mesher.prototype[k] = function (mat, ...a) { const U = this.un; if (!U || this.deep) return f.call(this, mat, ...a); const b = this.bucket(mat), i0 = b.i.length; this.deep = 1; f.call(this, mat, ...a); this.deep = 0; U.parts.push({ b, i0, i1: b.i.length, mat, k, a, m: this.mk ||= this.m.clone(), ...(this.tag || {}) }); }; }

/* ---------- Ống quét theo đường cong: dùng cho tay chân, sừng, cổ ngựa ---------- */
// pts: [[x,y,z],...]; rad: [r | [rx,rz],...]; hướng "phải" ban đầu là +X
G.lod = 1;
G.sweep = (pts, rad, seg = 8, o = {}) => {
  if (G.lod < 1) seg = Math.max(3, Math.round(seg * G.lod));
  const p = [], uv = [], ix = [], n = pts.length, V = THREE.Vector3, P = pts.map(a => new V(...a)); let X = new V(1, 0, 0);
  const th0 = o.th0 ?? 0, thl = o.thl ?? Math.PI * 2, full = thl > 6.28;
  for (let i = 0; i < n; i++) {
    const T = P[Math.min(n - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize();
    X.addScaledVector(T, -X.dot(T)); if (X.lengthSq() < 1e-6) X.set(0, 0, 1).addScaledVector(T, -T.z); X.normalize();
    const Z = new V().crossVectors(X, T), r = Array.isArray(rad[i]) ? rad[i] : [rad[i], rad[i]];
    for (let j = 0; j <= seg; j++) { const a = th0 + j / seg * thl, s = Math.sin(a) * r[0], c = Math.cos(a) * r[1]; p.push(P[i].x + X.x * s + Z.x * c, P[i].y + X.y * s + Z.y * c, P[i].z + X.z * s + Z.z * c); uv.push(j / seg, i / (n - 1)); }
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + 1, c = a + seg + 1, d = c + 1; ix.push(a, b, d, a, d, c); }
  if (full && !o.open) for (const e of [0, n - 1]) { const c = p.length / 3; p.push(P[e].x, P[e].y, P[e].z); uv.push(.5, e ? 1 : 0); for (let j = 0; j < seg; j++) { const a = e * (seg + 1) + j; e ? ix.push(a, a + 1, c) : ix.push(a + 1, a, c); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  if (full) { const N = g.attributes.normal; for (let i = 0; i < n; i++) { const a = i * (seg + 1), b = a + seg; const x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = G.hyp(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } }
  return g;
};
// ống đứng: rings = [y, rx, rz, cx?, cz?] từ DƯỚI lên TRÊN
G.loft = (rings, seg = 10, o) => G.sweep(rings.map(r => [r[3] || 0, r[0], r[4] || 0]), rings.map(r => [r[1], r[2]]), seg, o);

// gộp mọi lưới con cùng vật liệu trong một nhóm thành một lưới
G.mergeGroup = grp => {
  grp.updateMatrixWorld(true); const inv = grp.matrixWorld.clone().invert(), by = new Map(); grp.traverse(o => { if (o.isMesh) { const m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld); (by.get(o.material) || by.set(o.material, []).get(o.material)).push([o.geometry, m]); } }); grp.clear();
  for (const [mat, L] of by) { const p = [], n = [], u = [], c = [], ix = [], v = new THREE.Vector3(); let col = false; for (const [g, m] of L) { const b = p.length / 3, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, C = g.attributes.color, nm = new THREE.Matrix3().getNormalMatrix(m), fl = m.determinant() < 0; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); n.push(v.x, v.y, v.z); u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); if (C) { col = true; c.push(C.getX(i), C.getY(i), C.getZ(i)); } else c.push(1, 1, 1); } const I = g.index, k = I ? I.count : P.count; for (let i = 0; i < k; i += 3) { const a = I ? I.getX(i) : i, d = I ? I.getX(i + 1) : i + 1, e = I ? I.getX(i + 2) : i + 2; fl ? ix.push(b + a, b + e, b + d) : ix.push(b + a, b + d, b + e); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); if (col || mat.vertexColors) g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); const o = new THREE.Mesh(g, mat); o.frustumCulled = false; grp.add(o); }
  return grp;
};
