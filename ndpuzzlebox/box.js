// 首屏的 3D 盒子：24 款游戏正好是 5×5 减一个空位，所以盒子本身就是一道滑块题。
// 原生 WebGL2，不依赖第三方库。不支持 WebGL2 时保留静态图 art/box.webp。
function startBox({ stage, canvas, ids, onPick, onLost }) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const SIDE = 5, PITCH = 1.05, HALF = SIDE * PITCH / 2, TOP = 0.42;
  const RAIL = 0.4, BASE = -0.34, RIM = 0.3;
  const CLAYS = [[1, .6, .1], [.85, .36, .42], [.48, .68, .3], [.24, .66, .74]];

  /* ---------- 小型矩阵工具 ---------- */
  const norm = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const mul = (a, b) => {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k*4 + r] * b[c*4 + k];
      o[c*4 + r] = s;
    }
    return o;
  };
  const basis = (eye, at) => {
    const z = norm([eye[0]-at[0], eye[1]-at[1], eye[2]-at[2]]);
    const x = norm(cross([0, 1, 0], z));
    return { x, y: cross(z, x), z };
  };
  const view = (eye, b) => new Float32Array([
    b.x[0], b.y[0], b.z[0], 0, b.x[1], b.y[1], b.z[1], 0, b.x[2], b.y[2], b.z[2], 0,
    -dot(b.x, eye), -dot(b.y, eye), -dot(b.z, eye), 1]);

  /* ---------- 网格 ---------- */
  function roundedBox(hx, hy, hz, r) {
    const pos = [], nor = [], idx = [];
    const axis = h => {
      const i = h - r, t = [1, .577, .268].map(v => v * r);
      return [...t.map(v => -i - v), -i, i, ...t.reverse().map(v => i + v)];
    };
    const H = [hx, hy, hz];
    for (let d = 0; d < 3; d++) for (const s of [-1, 1]) {
      const u = (d + 1) % 3, v = (d + 2) % 3, A = axis(H[u]), B = axis(H[v]), start = pos.length / 3;
      for (const a of A) for (const b of B) {
        const p = [0, 0, 0]; p[d] = s * H[d]; p[u] = a; p[v] = b;
        const inner = p.map((q, i) => Math.max(-(H[i] - r), Math.min(H[i] - r, q)));
        const n = norm(p.map((q, i) => q - inner[i]));
        pos.push(...inner.map((q, i) => q + n[i] * r)); nor.push(...n);
      }
      const w = B.length;
      for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < w - 1; j++) {
        const q = start + i * w + j;
        if (s > 0) idx.push(q, q + w, q + 1, q + 1, q + w, q + w + 1);
        else idx.push(q, q + 1, q + w, q + 1, q + w + 1, q + w);
      }
    }
    return { pos, nor, idx };
  }
  // 外框：沿圆角矩形扫掠一圈截面，再补上底板
  function tray() {
    const pos = [], nor = [], idx = [], path = [], inner = HALF + .06, R = .34;
    for (let q = 0; q < 4; q++) for (let k = 0; k <= 8; k++) {
      const a = (q + k / 8) * Math.PI / 2, sx = [1, -1, -1, 1][q], sz = [1, 1, -1, -1][q];
      path.push([sx * (inner - R), sz * (inner - R), Math.cos(a), Math.sin(a)]);
    }
    const prof = [], bevel = .13;
    const add = (o, y, no, ny) => prof.push([o, y, no, ny]);
    add(0, 0, -1, 0); add(0, RIM - bevel, -1, 0);
    for (let k = 1; k <= 5; k++) { const a = k / 5 * Math.PI / 2; add(bevel - bevel * Math.cos(a), RIM - bevel + bevel * Math.sin(a), -Math.cos(a), Math.sin(a)); }
    for (let k = 0; k <= 5; k++) { const a = k / 5 * Math.PI / 2; add(RAIL - bevel + bevel * Math.sin(a), RIM - bevel + bevel * Math.cos(a), Math.sin(a), Math.cos(a)); }
    add(RAIL, BASE + .12, 1, 0); add(RAIL - .12, BASE, .7, -.7);
    for (const [cx, cz, dx, dz] of path) for (const [o, y, no, ny] of prof) {
      pos.push(cx + dx * (R + o), y, cz + dz * (R + o)); nor.push(dx * no, ny, dz * no);
    }
    const m = prof.length, n = path.length;
    for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) {
      const a = i * m + j, b = ((i + 1) % n) * m + j;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
    const f = pos.length / 3;
    for (const [x, z] of [[-1, -1], [-1, 1], [1, 1], [1, -1]]) { pos.push(x * inner, 0, z * inner); nor.push(0, 1, 0); }
    idx.push(f, f + 1, f + 2, f, f + 2, f + 3);
    return { pos, nor, idx };
  }
  function star() {
    const pos = [], nor = [], idx = [], c = [0, .085, 0], rim = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .068 : .165; rim.push([Math.cos(a) * r, 0, Math.sin(a) * r]); }
    for (let i = 0; i < 10; i++) {
      const a = rim[i], b = rim[(i + 1) % 10];
      const n = norm(cross([b[0]-c[0], b[1]-c[1], b[2]-c[2]], [a[0]-c[0], a[1]-c[1], a[2]-c[2]]));
      for (const p of [c, b, a]) { idx.push(pos.length / 3); pos.push(...p); nor.push(...n); }
    }
    return { pos, nor, idx };
  }
  const ground = { pos: [-14, 0, -14, -14, 0, 14, 14, 0, 14, 14, 0, -14], nor: [0,1,0, 0,1,0, 0,1,0, 0,1,0], idx: [0, 1, 2, 0, 2, 3] };

  /* ---------- 着色器 ---------- */
  const VS = `#version 300 es
  layout(location=0) in vec3 p; layout(location=1) in vec3 n;
  layout(location=2) in vec4 off; layout(location=3) in vec4 q; layout(location=4) in vec3 tint;
  uniform mat4 vp, light; uniform vec4 fit;
  out vec3 wp, wn, lp, ln, col; out vec4 sp; flat out float layer;
  vec3 turn(vec3 v){ return v + 2.*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
  void main(){
    wp = turn(p) + off.xyz; wn = turn(n); lp = p; ln = n; col = tint; layer = off.w;
    sp = light * vec4(wp + wn*.02, 1.);
    gl_Position = vp * vec4(wp, 1.);
    gl_Position.xy = gl_Position.xy*fit.xy + fit.zw*gl_Position.w;
  }`;
  const FS = `#version 300 es
  precision highp float; precision highp sampler2DShadow; precision highp sampler2DArray;
  in vec3 wp, wn, lp, ln, col; in vec4 sp; flat in float layer;
  uniform sampler2DShadow shade; uniform sampler2DArray art;
  uniform vec3 eye, sun; uniform float mode, night, reach, ready;
  out vec4 frag;
  float lit(float r){
    vec3 s = sp.xyz/sp.w*.5+.5; float sum = 0.;
    for(int i=0;i<12;i++){
      float a = float(i)*2.4 + fract(sin(dot(gl_FragCoord.xy, vec2(12.99,78.23)))*43758.5)*6.28;
      sum += texture(shade, vec3(s.xy + vec2(cos(a),sin(a))*sqrt(float(i)+.5)*r, s.z-.0016));
    }
    return sum/12.;
  }
  float hash(vec2 c){ return fract(sin(dot(c, vec2(127.1,311.7)))*43758.5453); }
  void main(){
    if(mode > 1.5){
      vec2 d = abs(wp.xz) - vec2(reach - .4);
      float sd = length(max(d,0.)) + min(max(d.x,d.y),0.) - .4;
      float a = (1.-lit(.006))*.26 + .34*exp(-max(sd,0.)*2.6);
      a *= smoothstep(7.5, 1., sd) * mix(1., 1.7, night);
      frag = vec4(vec3(.10,.06,.14)*a, a); return;
    }
    vec3 n = normalize(wn), v = normalize(eye - wp), h = normalize(v + sun);
    float s = lit(.0017), nl = max(dot(n,sun),0.)*s;
    vec3 base = col; float gloss = .35, occ = 1.;
    if(mode > .5){
      base *= .92 + .16*hash(floor(lp.xz*90.));
      if(lp.y < .01 && ln.y > .9){ base *= .42; gloss = .05; }
    } else if(layer >= 0.) {
      vec2 uv = lp.xz*.985 + .5;
      vec3 pic = texture(art, vec3(uv, layer)).rgb; pic *= pic;
      base = mix(base, pic, smoothstep(.62,.86,ln.y)*ready);
      occ = mix(.45, 1., smoothstep(-.2,.12,lp.y));
      gloss = .22;
    }
    vec3 sky = mix(vec3(.50,.44,.56), vec3(.80,.86,.95), n.y*.5+.5);
    vec3 c = base*(sky*.62*occ + vec3(1.06,1.,.92)*nl*.86);
    float f = pow(1.-max(dot(n,v),0.),4.);
    c += (pow(max(dot(n,h),0.),70.)*s*gloss*1.5 + f*.22*occ*sky);
    c = c/(1.+c*.12);
    frag = vec4(sqrt(clamp(c,0.,1.)), 1.);
  }`;
  const DVS = VS, DFS = `#version 300 es
  precision mediump float; out vec4 o; void main(){ o = vec4(1.); }`;
  function program(vs, fs) {
    const p = gl.createProgram();
    for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) {
      const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name);
    }
    return { p, u };
  }
  let main, depth;
  try { main = program(VS, FS); depth = program(DVS, DFS); } catch (error) { console.error(error); return null; }

  const inst = new Float32Array(24 * 11), instBuf = gl.createBuffer();
  function mesh({ pos, nor, idx }, instanced) {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    [pos, nor].forEach((data, loc) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
    });
    if (instanced) {
      gl.bindBuffer(gl.ARRAY_BUFFER, instBuf); gl.bufferData(gl.ARRAY_BUFFER, inst.byteLength, gl.DYNAMIC_DRAW);
      [[2, 4, 0], [3, 4, 16], [4, 3, 32]].forEach(([loc, size, at]) => {
        gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 44, at); gl.vertexAttribDivisor(loc, 1);
      });
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao, count: idx.length };
  }
  const meshes = { tile: mesh(roundedBox(.5, TOP / 2, .5, .11), true), tray: mesh(tray()), star: mesh(star()), ground: mesh(ground) };

  /* ---------- 阴影贴图与封面贴图 ---------- */
  const SHADOW = 1024, shadowTex = gl.createTexture(), shadowFbo = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, shadowTex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const artTex = gl.createTexture(); let ready = 0;
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, artTex);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 9, gl.RGBA8, 256, 256, 24);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  if (aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  const atlas = new Image();
  atlas.onload = () => {
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 256;
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, artTex);
    for (let i = 0; i < 24; i++) {
      g.drawImage(atlas, i % 6 * 256, (i / 6 | 0) * 256, 256, 256, 0, 0, 256, 256);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, 256, 256, 1, gl.RGBA, gl.UNSIGNED_BYTE, c);
    }
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    ready = 1; born = performance.now(); wake();
  };
  atlas.src = 'art/tiles.webp';

  /* ---------- 盒子状态 ---------- */
  const rnd = i => { const s = Math.sin(i * 91.7 + 4.1) * 43758.5; return s - Math.floor(s); };
  const spot = cell => [(cell % SIDE - 2) * PITCH, (Math.floor(cell / SIDE) - 2) * PITCH];
  const tiles = ids.map((id, i) => {
    const [x, z] = spot(i);
    return { id, i, cell: i, x, z, vx: 0, vz: 0, lift: 0, vl: 0, hop: 0, delay: 90 + (i % 5) * 70 + (i / 5 | 0) * 105 + rnd(i) * 60 };
  });
  let gap = 24, previous = -1, touched = -1e9, autoAt = 0;
  let born = Infinity, lost = false, last = 0, frame = 0, visible = true, hover = null, scroll = 0;
  const aim = { x: 0, y: 0, sx: 0, sy: 0 };
  let cam = null, fit = [1, 1, 0, 0], distance = 14, shift = [0, 0];

  const at = cell => tiles.find(t => t.cell === cell);
  // 把与空位同行或同列的一串方块推进空位；返回是否移动
  function push(cell) {
    const sameRow = (cell / SIDE | 0) === (gap / SIDE | 0), sameCol = cell % SIDE === gap % SIDE;
    if (cell === gap || (!sameRow && !sameCol)) return false;
    const step = sameRow ? Math.sign(cell - gap) : SIDE * Math.sign(cell - gap);
    for (let c = gap; c !== cell; c += step) at(c + step).cell = c;
    previous = gap; gap = cell;
    return true;
  }
  function auto(now) {
    if (calm.matches || now < autoAt || now - touched < 7000 || now - born < 3600 || scroll > .25) return;
    const r = gap / SIDE | 0, c = gap % SIDE, options = [];
    if (r) options.push(gap - SIDE); if (r < 4) options.push(gap + SIDE);
    if (c) options.push(gap - 1); if (c < 4) options.push(gap + 1);
    const fresh = options.filter(o => o !== previous);
    push(fresh[Math.random() * fresh.length | 0]);
    autoAt = now + 1150;
  }

  /* ---------- 相机 ---------- */
  const FOV = Math.tan(13 * Math.PI / 180);
  function camera(pitch, yaw, dist) {
    const eye = [Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist];
    const b = basis(eye, [0, 0, 0]), near = dist - 9, far = dist + 22;
    const proj = new Float32Array([1 / FOV, 0, 0, 0, 0, 1 / FOV, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
    return { eye, b, vp: mul(proj, view(eye, b)) };
  }
  let PITCH_ANGLE = .92, YAW = -.4;
  function resize() {
    const host = canvas.getBoundingClientRect(), box = stage.getBoundingClientRect();
    if (!host.width || !box.width) return;
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (host.width * host.height)));
    canvas.width = Math.round(host.width * dpr); canvas.height = Math.round(host.height * dpr);
    YAW = box.width < 560 ? -.2 : -.4; PITCH_ANGLE = box.width < 560 ? 1.02 : .92;
    // 找到让整个盒子正好落进 stage 的相机距离
    const e = HALF + .06 + RAIL, w = box.width / box.height;
    let lo = 12, hi = 60;
    for (let k = 0; k < 22; k++) {
      const d = (lo + hi) / 2, m = camera(PITCH_ANGLE, YAW, d).vp, X = [], Y = [];
      for (const x of [-e, e]) for (const z of [-e, e]) for (const y of [BASE, TOP + .1]) {
        const c = [0, 1, 3].map(r => m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r]);
        X.push(c[0] / c[2] / w); Y.push(c[1] / c[2]);
      }
      const l = Math.min(...X), r = Math.max(...X), b = Math.min(...Y), t = Math.max(...Y);
      if (r - l > 1.96 || t - b > 1.9) lo = d; else hi = d;
      distance = hi; shift = [-(l + r) / 2, -(t + b) / 2];
    }
    const sx = box.width / host.width, sy = box.height / host.height;
    const ox = (box.left + box.width / 2 - host.left) / host.width * 2 - 1, oy = 1 - (box.top + box.height / 2 - host.top) / host.height * 2;
    fit = [sx / w, sy, ox + shift[0] * sx, oy + shift[1] * sy];
    wake();
  }
  function cellAt(event) {
    if (!cam) return null;
    const host = canvas.getBoundingClientRect();
    const nx = ((event.clientX - host.left) / host.width * 2 - 1 - fit[2]) / fit[0];
    const ny = (1 - (event.clientY - host.top) / host.height * 2 - fit[3]) / fit[1];
    const d = [0, 1, 2].map(i => cam.b.x[i] * nx * FOV + cam.b.y[i] * ny * FOV - cam.b.z[i]);
    const t = (TOP - cam.eye[1]) / d[1], x = cam.eye[0] + d[0] * t, z = cam.eye[2] + d[2] * t;
    const c = Math.round(x / PITCH + 2), r = Math.round(z / PITCH + 2);
    return { x, z, cell: c >= 0 && c < 5 && r >= 0 && r < 5 ? r * 5 + c : -1 };
  }

  /* ---------- 动画循环 ---------- */
  const LIGHT = norm([-.5, 1.25, .42]);
  const lightB = basis(LIGHT.map(v => v * 20), [0, 0, 0]);
  const S = 1 / 7.2, lightVP = mul(new Float32Array([S, 0, 0, 0, 0, S, 0, 0, 0, 0, -1 / 20, 0, 0, 0, -1, 1]), view(LIGHT.map(v => v * 20), lightB));
  const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 4);

  function step(now, dt) {
    let moving = false;
    if (ready) auto(now);
    for (const t of tiles) {
      const [tx, tz] = spot(t.cell);
      const near = hover && !calm.matches ? Math.max(0, 1 - Math.hypot(t.x - hover.x, t.z - hover.z) / 1.7) : 0;
      const goal = near * near * .42;
      if (calm.matches) { t.x = tx; t.z = tz; t.lift = 0; continue; }
      for (let k = 0; k < 2; k++) {
        const h = dt / 2;
        t.vx += ((tx - t.x) * 420 - t.vx * 34) * h; t.x += t.vx * h;
        t.vz += ((tz - t.z) * 420 - t.vz * 34) * h; t.z += t.vz * h;
        t.vl += ((goal - t.lift) * 260 - t.vl * 20) * h; t.lift += t.vl * h;
      }
      if (t.hop) { t.hop = Math.min(1, t.hop + dt / .62); if (t.hop === 1) t.hop = 0; }
      moving = moving || Math.abs(t.vx) + Math.abs(t.vz) + Math.abs(t.vl) > .002;
    }
    const k = 1 - Math.exp(-dt * 6);
    aim.sx += (aim.x - aim.sx) * k; aim.sy += (aim.y - aim.sy) * k;
    return moving;
  }
  function pose(t, now) {
    if (!ready) return [0, -99, 0, -1, 0, 0, 0, 1, 0, 0, 0];   // 封面还没加载完，盒子先空着
    let y = TOP / 2 + t.lift, angle = 0, axis = [1, 0, 0], x = t.x, z = t.z;
    const age = now - born - t.delay;
    if (!calm.matches && now - born < 3200) {
      const FALL = 560, u = age / FALL;
      axis = norm([rnd(t.i) - .5, rnd(t.i + 9) - .5, rnd(t.i + 17) - .5]);
      if (u < 1) { const k = Math.max(0, u); y += 9 * (1 - k * k); angle = 4.4 * Math.pow(1 - k, 1.3); }
      else { const b = (age - FALL) / 230; if (b < 1) y += .62 * b * (1 - b); }
    }
    if (t.hop) { const h = t.hop; y += 4 * 1.5 * h * (1 - h); axis = [1, 0, 0]; angle = -Math.PI * 2 * (h * h * (3 - 2 * h)); }
    if (scroll > 0 && !calm.matches) {
      // 往下滚动时，方块依次从盒子里升起来
      const s = Math.max(0, scroll - .12 - rnd(t.i + 3) * .22), k = s * s * 9;
      y += k * (1 + rnd(t.i) * .9); x *= 1 + s * .9; z *= 1 + s * .5;
      if (!t.hop && s > 0) { axis = norm([rnd(t.i) - .5, rnd(t.i + 9) - .5, rnd(t.i + 17) - .5]); angle += s * 2.6; }
    }
    const si = Math.sin(angle / 2);
    return [x, y, z, t.i, axis[0] * si, axis[1] * si, axis[2] * si, Math.cos(angle / 2), ...CLAYS[(t.i * 7 + (t.i / 6 | 0)) % 4]];
  }
  function plain(x, y, z, color) {
    gl.vertexAttrib4f(2, x, y, z, -1); gl.vertexAttrib4f(3, 0, 0, 0, 1); gl.vertexAttrib3f(4, ...color);
  }
  function scene(u, shadowPass) {
    const draw = (m, mode, n) => {
      if (!shadowPass) gl.uniform1f(u.mode, mode);
      gl.bindVertexArray(m.vao);
      if (n) gl.drawElementsInstanced(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0, n);
      else gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
    };
    if (!shadowPass) {
      gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      plain(0, BASE, 0, [0, 0, 0]); draw(meshes.ground, 2);
      gl.depthMask(true); gl.disable(gl.BLEND);
    }
    plain(0, 0, 0, dark.matches ? [.115, .052, .098] : [.085, .036, .072]); draw(meshes.tray, 1);
    if (!shadowPass) { plain(0, RIM, HALF + .06 + RAIL / 2, [.86, .52, .12]); draw(meshes.star, 0); }
    draw(meshes.tile, 0, 24);
  }
  function render(now) {
    const intro = calm.matches ? 1 : ready ? ease((now - born) / 2300) : 0, s = calm.matches ? 0 : Math.min(1, scroll);
    const sway = calm.matches ? 0 : Math.sin(now / 2600) * .035;
    cam = camera(
      Math.min(1.45, PITCH_ANGLE + (1 - intro) * .42 + aim.sy * .13 + s * .3 + (calm.matches ? 0 : Math.cos(now / 3100) * .014)),
      YAW + (1 - intro) * .9 + aim.sx * .26 + sway - s * .35, distance * (1 + (1 - intro) * .22));
    tiles.forEach((t, i) => inst.set(pose(t, now), i * 11));
    gl.bindBuffer(gl.ARRAY_BUFFER, instBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst);
    gl.enable(gl.DEPTH_TEST);

    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo); gl.viewport(0, 0, SHADOW, SHADOW); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(depth.p); gl.uniformMatrix4fv(depth.u.vp, false, lightVP); gl.uniform4f(depth.u.fit, 1, 1, 0, 0);
    scene(depth.u, true);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const u = main.u; gl.useProgram(main.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shadowTex); gl.uniform1i(u.shade, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, artTex); gl.uniform1i(u.art, 1);
    gl.uniformMatrix4fv(u.vp, false, cam.vp); gl.uniformMatrix4fv(u.light, false, lightVP); gl.uniform4f(u.fit, ...fit);
    gl.uniform3f(u.eye, ...cam.eye); gl.uniform3f(u.sun, ...LIGHT);
    gl.uniform1f(u.night, dark.matches ? 1 : 0); gl.uniform1f(u.reach, HALF + .06 + RAIL); gl.uniform1f(u.ready, ready);
    scene(u, false);
  }
  function loop(now) {
    frame = 0;
    if (!visible || document.hidden || lost) return;
    const dt = Math.min(.034, (now - last) / 1000); last = now;
    step(now, dt); render(now);
    if (!calm.matches) frame = requestAnimationFrame(loop);
  }
  function wake() { if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop); } }

  /* ---------- 交互 ---------- */
  function pick(tile) {
    touched = performance.now();
    if (!push(tile.cell) && !calm.matches) tile.hop = tile.hop || .001;
    onPick(tile.id); wake();
  }
  stage.addEventListener('click', event => {
    const hit = ready && cellAt(event), tile = hit && hit.cell >= 0 && at(hit.cell);
    if (tile) pick(tile);
  });
  addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !visible) return;
    aim.x = event.clientX / innerWidth * 2 - 1; aim.y = event.clientY / innerHeight * 2 - 1;
    const hit = stage.contains(event.target) ? cellAt(event) : null;
    hover = hit && hit.cell >= 0 ? hit : null;
    stage.style.cursor = hover && at(hover.cell) ? 'pointer' : '';
  }, { passive: true });
  stage.addEventListener('keydown', event => {
    const move = { ArrowLeft: gap % 5 < 4 && 1, ArrowRight: gap % 5 > 0 && -1, ArrowUp: gap < 20 && 5, ArrowDown: gap > 4 && -5 }[event.key];
    if (move === undefined) return;
    event.preventDefault();
    if (move) pick(at(gap + move));
  });
  const hero = canvas.parentElement;
  const onScroll = () => { scroll = Math.max(0, Math.min(1.2, -hero.getBoundingClientRect().top / hero.offsetHeight * 1.25)); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) wake(); }).observe(hero);
  new ResizeObserver(resize).observe(stage);
  document.addEventListener('visibilitychange', wake);
  calm.addEventListener('change', wake); dark.addEventListener('change', wake);
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); lost = true; canvas.hidden = true; onLost(); });
  resize();
  return true;
}
