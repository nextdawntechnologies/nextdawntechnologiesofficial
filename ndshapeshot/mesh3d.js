/* ==========================================================================
   ND Shapeshot — Interactive 3D LiDAR & Photogrammetry Canvas Engine
   Zero-dependency real-time 3D mesh renderer supporting:
   - Procedural Sculptural Cup (echoing the ND Shapeshot App Icon)
   - Procedural Lounge Chair / Large Object with LiDAR RoomPlan bounding box
   - Real-time polygon decimation levels (low / medium / high)
   - Modes: LiDAR Split Morph, Wireframe, Point Cloud, Textured Solid, 3D-Print Clay
   - Smooth pointer & touch orbit controls + prefers-reduced-motion support
   ========================================================================== */

window.ShapeShot3D = (() => {
  const TAU = Math.PI * 2;

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function norm(v) {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  }

  /* ---------- Procedural Mesh Builders ---------- */

  function buildCupMesh(detail = 'high') {
    const cfg = detail === 'low'
      ? { segs: 12, stacks: 5, hSegs: 6, hTube: 5 }
      : detail === 'medium'
        ? { segs: 20, stacks: 9, hSegs: 10, hTube: 7 }
        : { segs: 32, stacks: 14, hSegs: 16, hTube: 10 };

    const verts = [];
    const faces = [];

    // Outer & inner lathe profile of an ergonomic sculptural espresso/ceramic cup
    const profile = [];
    for (let i = 0; i <= cfg.stacks; i++) {
      const t = i / cfg.stacks; // 0 = base, 1 = rim
      const y = -0.62 + t * 1.24;
      const r = 0.44 + Math.pow(t, 0.58) * 0.42 + Math.sin(t * Math.PI) * 0.04;
      profile.push([r, y]);
    }
    // Thick rounded lip & inner wall
    const rimR = profile[profile.length - 1][0];
    profile.push([rimR - 0.045, 0.64]);
    profile.push([rimR - 0.09, 0.58]);
    profile.push([0.36, -0.46]);

    const rings = profile.length;
    for (let j = 0; j < rings; j++) {
      const [r, y] = profile[j];
      for (let i = 0; i < cfg.segs; i++) {
        const a = (i / cfg.segs) * TAU;
        verts.push([Math.cos(a) * r, y, Math.sin(a) * r]);
      }
    }

    for (let j = 0; j < rings - 1; j++) {
      const isInner = j >= cfg.stacks + 1;
      for (let i = 0; i < cfg.segs; i++) {
        const next = (i + 1) % cfg.segs;
        const a = j * cfg.segs + i;
        const b = j * cfg.segs + next;
        const c = (j + 1) * cfg.segs + next;
        const d = (j + 1) * cfg.segs + i;
        faces.push({ idx: [a, b, c], part: isInner ? 'inner' : 'body' });
        faces.push({ idx: [a, c, d], part: isInner ? 'inner' : 'body' });
      }
    }

    // Bottom cap
    const baseCenter = verts.length;
    verts.push([0, -0.62, 0]);
    for (let i = 0; i < cfg.segs; i++) {
      const next = (i + 1) % cfg.segs;
      faces.push({ idx: [baseCenter, next, i], part: 'body' });
    }

    // Swept D-handle on +X side
    const handleStart = verts.length;
    const hPts = [];
    for (let i = 0; i <= cfg.hSegs; i++) {
      const t = i / cfg.hSegs;
      const ang = -Math.PI * 0.48 + t * Math.PI * 0.96;
      const cx = 0.78 + Math.cos(ang) * 0.44;
      const cy = 0.06 + Math.sin(ang) * 0.42;
      hPts.push([cx, cy, 0]);
    }

    for (let i = 0; i < hPts.length; i++) {
      const p = hPts[i];
      const prev = hPts[Math.max(0, i - 1)];
      const next = hPts[Math.min(hPts.length - 1, i + 1)];
      const tang = norm(sub(next, prev));
      const side = [0, 0, 1];
      const up = norm(cross(side, tang));
      const rx = 0.055;
      const rz = 0.085;
      for (let k = 0; k < cfg.hTube; k++) {
        const a = (k / cfg.hTube) * TAU;
        const ca = Math.cos(a) * rx;
        const sa = Math.sin(a) * rz;
        verts.push([
          p[0] + up[0] * ca + side[0] * sa,
          p[1] + up[1] * ca + side[1] * sa,
          p[2] + up[2] * ca + side[2] * sa
        ]);
      }
    }

    for (let i = 0; i < hPts.length - 1; i++) {
      for (let k = 0; k < cfg.hTube; k++) {
        const nk = (k + 1) % cfg.hTube;
        const a = handleStart + i * cfg.hTube + k;
        const b = handleStart + i * cfg.hTube + nk;
        const c = handleStart + (i + 1) * cfg.hTube + nk;
        const d = handleStart + (i + 1) * cfg.hTube + k;
        faces.push({ idx: [a, c, b], part: 'handle' });
        faces.push({ idx: [a, d, c], part: 'handle' });
      }
    }

    return {
      verts,
      faces,
      bounds: { min: [-0.88, -0.62, -0.88], max: [1.26, 0.64, 0.88] },
      baseTris: detail === 'low' ? 14800 : detail === 'medium' ? 49200 : 123000,
      estMB: detail === 'low' ? 1.8 : detail === 'medium' ? 5.6 : 13.4
    };
  }

  function addBox(verts, faces, cx, cy, cz, sx, sy, sz, subdiv = 1, part = 'body') {
    const hx = sx / 2, hy = sy / 2, hz = sz / 2;
    const dirs = [
      { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0], d: hz, su: hx, sv: hy },
      { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0], d: hz, su: hx, sv: hy },
      { n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0], d: hx, su: hz, sv: hy },
      { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0], d: hx, su: hz, sv: hy },
      { n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1], d: hy, su: hx, sv: hz },
      { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1], d: hy, su: hx, sv: hz }
    ];
    for (const f of dirs) {
      const base = verts.length;
      for (let iy = 0; iy <= subdiv; iy++) {
        const ty = (iy / subdiv) * 2 - 1;
        for (let ix = 0; ix <= subdiv; ix++) {
          const tx = (ix / subdiv) * 2 - 1;
          verts.push([
            cx + f.n[0] * f.d + f.u[0] * tx * f.su + f.v[0] * ty * f.sv,
            cy + f.n[1] * f.d + f.u[1] * tx * f.su + f.v[1] * ty * f.sv,
            cz + f.n[2] * f.d + f.u[2] * tx * f.su + f.v[2] * ty * f.sv
          ]);
        }
      }
      const stride = subdiv + 1;
      for (let iy = 0; iy < subdiv; iy++) {
        for (let ix = 0; ix < subdiv; ix++) {
          const a = base + iy * stride + ix;
          const b = a + 1;
          const c = a + stride + 1;
          const d = a + stride;
          faces.push({ idx: [a, b, c], part });
          faces.push({ idx: [a, c, d], part });
        }
      }
    }
  }

  function buildChairMesh(detail = 'high') {
    const subMain = detail === 'low' ? 1 : detail === 'medium' ? 2 : 4;
    const subLeg = detail === 'low' ? 1 : detail === 'medium' ? 1 : 2;
    const verts = [];
    const faces = [];

    // Modern architectural armchair
    addBox(verts, faces, 0, -0.14, 0.04, 1.32, 0.24, 1.18, subMain, 'body'); // seat cushion
    addBox(verts, faces, 0, 0.44, -0.44, 1.32, 0.94, 0.24, subMain, 'body'); // backrest
    addBox(verts, faces, -0.56, 0.18, 0.04, 0.20, 0.46, 1.16, subMain, 'handle'); // left arm
    addBox(verts, faces, 0.56, 0.18, 0.04, 0.20, 0.46, 1.16, subMain, 'handle'); // right arm
    // 4 tapered-style legs
    addBox(verts, faces, -0.52, -0.56, 0.48, 0.10, 0.62, 0.10, subLeg, 'inner');
    addBox(verts, faces, 0.52, -0.56, 0.48, 0.10, 0.62, 0.10, subLeg, 'inner');
    addBox(verts, faces, -0.52, -0.56, -0.42, 0.10, 0.62, 0.10, subLeg, 'inner');
    addBox(verts, faces, 0.52, -0.56, -0.42, 0.10, 0.62, 0.10, subLeg, 'inner');

    return {
      verts,
      faces,
      bounds: { min: [-0.66, -0.87, -0.56], max: [0.66, 0.91, 0.63] },
      baseTris: detail === 'low' ? 22400 : detail === 'medium' ? 74800 : 187000,
      estMB: detail === 'low' ? 2.6 : detail === 'medium' ? 8.1 : 19.8
    };
  }

  /* ---------- Background LiDAR Field Canvas ---------- */

  function initHeroGrid(canvas) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let w = 0, h = 0, dpr = 1, raf = 0, t = 0;

    const particles = Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 97) % 100) / 100,
      y: ((i * 53) % 100) / 100,
      r: 0.9 + (i % 3) * 0.55,
      s: 0.15 + (i % 5) * 0.07,
      p: i * 0.7
    }));

    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);

      // Subtle volumetric glow behind right-side 3D stage
      const gx = w > 880 ? w * 0.72 : w * 0.5;
      const gy = w > 880 ? h * 0.50 : h * 0.72;
      const rad = Math.max(w, h) * 0.56;
      const g = ctx.createRadialGradient(gx, gy, 10, gx, gy, rad);
      g.addColorStop(0, 'rgba(10, 132, 255, 0.16)');
      g.addColorStop(0.45, 'rgba(160, 195, 255, 0.05)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Perspective floor LiDAR grid
      const horizon = h * 0.58;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 1;
      const cols = 14;
      for (let i = -cols; i <= cols; i++) {
        const bx = w * 0.5 + i * (w / 9);
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + i * 24, horizon);
        ctx.lineTo(bx, h + 40);
        ctx.stroke();
      }
      const rows = 9;
      for (let r = 0; r < rows; r++) {
        const phase = ((r + (t * 0.14) % 1) / rows);
        const py = horizon + Math.pow(phase, 2.15) * (h - horizon + 30);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.015 + phase * 0.055).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, py);
        ctx.lineTo(w, py);
        ctx.stroke();
      }
      ctx.restore();

      // Subtle LiDAR floating depth motes
      for (const p of particles) {
        const px = p.x * w;
        const py = ((p.y - t * p.s * 0.015) % 1 + 1) % 1 * h;
        const alpha = 0.14 + 0.18 * (0.5 + 0.5 * Math.sin(t * 1.4 + p.p));
        ctx.fillStyle = p.p % 2 < 1
          ? `rgba(10, 132, 255, ${alpha.toFixed(3)})`
          : `rgba(235, 240, 250, ${(alpha * 0.7).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, TAU);
        ctx.fill();
      }

      if (!reduced.matches) {
        t += 0.016;
        raf = requestAnimationFrame(draw);
      }
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    draw();

    return {
      destroy() {
        cancelAnimationFrame(raf);
        ro.disconnect();
      }
    };
  }

  /* ---------- Interactive 3D Scanner Stage ---------- */

  function createScannerStage(canvas, initial = {}) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');

    const state = {
      subject: initial.subject || 'small',
      mode: initial.mode || 'split',     // split | wire | points | solid | clay
      detail: initial.detail || 'high',  // low | medium | high
      showDims: Boolean(initial.showDims),
      upAxis: initial.upAxis || 'y',     // y | z
      unit: initial.unit || 'm',
      texture: initial.texture !== false,
      yaw: initial.yaw ?? -0.52,
      pitch: initial.pitch ?? 0.34,
      velX: 0,
      velY: 0,
      dragging: false,
      lastX: 0,
      lastY: 0,
      autoRotate: initial.autoRotate !== false,
      scanPhase: 0,
      dark: initial.dark !== false
    };

    let mesh = buildMesh();
    let w = 320, h = 320, dpr = 1, raf = 0;

    function buildMesh() {
      return state.subject === 'large'
        ? buildChairMesh(state.detail)
        : buildCupMesh(state.detail);
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduced.matches) renderFrame();
    }

    // Pointer / Touch Orbit Controls
    function onDown(e) {
      state.dragging = true;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      state.velX = 0;
      state.velY = 0;
      canvas.setPointerCapture?.(e.pointerId);
    }
    function onMove(e) {
      if (!state.dragging) return;
      const dx = e.clientX - state.lastX;
      const dy = e.clientY - state.lastY;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      state.yaw += dx * 0.0085;
      state.pitch = clamp(state.pitch + dy * 0.007, -0.85, 1.05);
      state.velX = dx * 0.004;
      state.velY = dy * 0.003;
      if (reduced.matches) renderFrame();
    }
    function onUp(e) {
      if (!state.dragging) return;
      state.dragging = false;
      canvas.releasePointerCapture?.(e.pointerId);
    }

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    function rotatePoint(p) {
      const cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
      const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
      const x1 = p[0] * cy - p[2] * sy;
      const z1 = p[0] * sy + p[2] * cy;
      const y2 = p[1] * cp - z1 * sp;
      const z2 = p[1] * sp + z1 * cp;
      return [x1, y2, z2];
    }

    function project(p) {
      const fov = Math.min(w, h) * 1.15;
      const dist = 3.35;
      const scale = fov / (dist - p[2]);
      return [w * 0.5 + p[0] * scale, h * 0.52 - p[1] * scale, p[2], scale];
    }

    function drawBoundingBox() {
      const { min, max } = mesh.bounds;
      const corners = [
        [min[0], min[1], min[2]], [max[0], min[1], min[2]],
        [max[0], max[1], min[2]], [min[0], max[1], min[2]],
        [min[0], min[1], max[2]], [max[0], min[1], max[2]],
        [max[0], max[1], max[2]], [min[0], max[1], max[2]]
      ].map(c => project(rotatePoint(c)));

      const edges = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7]
      ];

      ctx.save();
      ctx.strokeStyle = 'rgba(10, 132, 255, 0.58)';
      ctx.lineWidth = 1.15;
      ctx.setLineDash([4, 4]);
      for (const [i, j] of edges) {
        ctx.beginPath();
        ctx.moveTo(corners[i][0], corners[i][1]);
        ctx.lineTo(corners[j][0], corners[j][1]);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Corner ticks
      ctx.fillStyle = '#0a84ff';
      for (const c of corners) {
        ctx.beginPath();
        ctx.arc(c[0], c[1], 2.4, 0, TAU);
        ctx.fill();
      }

      // Dimension callout labels (W, H, D)
      const labelStyle = (text, pA, pB, color) => {
        const mx = (pA[0] + pB[0]) * 0.5;
        const my = (pA[1] + pB[1]) * 0.5;
        ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
        const tw = ctx.measureText(text).width + 10;
        ctx.fillStyle = 'rgba(10, 14, 22, 0.84)';
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(mx - tw / 2, my - 9, tw, 18, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f2f6ff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, mx, my + 0.5);
      };

      const scaleMul = state.unit === 'mm' ? 1000 : state.unit === 'cm' ? 100 : 1;
      const unitStr = state.unit === 'mm' ? 'mm' : state.unit === 'cm' ? 'cm' : 'm';
      const fmt = v => scaleMul === 1 ? `${v.toFixed(2)}${unitStr}` : `${Math.round(v * scaleMul)}${unitStr}`;
      const dims = state.subject === 'large'
        ? { w: 0.78, d: 0.82, h: 0.86 }
        : { w: 0.094, d: 0.121, h: 0.088 };

      labelStyle(`W ${fmt(dims.w)}`, corners[4], corners[5], 'rgba(10, 132, 255, 0.8)');
      labelStyle(`H ${fmt(dims.h)}`, corners[5], corners[6], 'rgba(94, 200, 255, 0.8)');
      labelStyle(`D ${fmt(dims.d)}`, corners[1], corners[5], 'rgba(155, 190, 255, 0.75)');
      ctx.restore();
    }

    function drawAxisGizmo() {
      const origin = [w - 44, h - 40];
      const len = 22;
      const axes = state.upAxis === 'z'
        ? [
            { v: [1, 0, 0], label: 'X', color: '#ff5c5c' },
            { v: [0, 0, -1], label: 'Y', color: '#34d399' },
            { v: [0, 1, 0], label: 'Z', color: '#38bdf8' }
          ]
        : [
            { v: [1, 0, 0], label: 'X', color: '#ff5c5c' },
            { v: [0, 1, 0], label: 'Y', color: '#34d399' },
            { v: [0, 0, 1], label: 'Z', color: '#38bdf8' }
          ];

      ctx.save();
      ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const ax of axes) {
        const r = rotatePoint(ax.v);
        const ex = origin[0] + r[0] * len;
        const ey = origin[1] - r[1] * len;
        ctx.strokeStyle = ax.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(origin[0], origin[1]);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.fillStyle = ax.color;
        ctx.fillText(ax.label, origin[0] + r[0] * (len + 9), origin[1] - r[1] * (len + 9));
      }
      ctx.restore();
    }

    function renderFrame() {
      ctx.clearRect(0, 0, w, h);

      // Subtle turntable floor ring under the 3D object
      const floorY = state.subject === 'large' ? -0.88 : -0.64;
      ctx.save();
      ctx.strokeStyle = state.dark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(0, 0, 0, 0.08)';
      ctx.lineWidth = 1;
      for (const rad of [0.95, 1.32]) {
        ctx.beginPath();
        for (let i = 0; i <= 48; i++) {
          const a = (i / 48) * TAU;
          const pr = project(rotatePoint([Math.cos(a) * rad, floorY, Math.sin(a) * rad]));
          if (i === 0) ctx.moveTo(pr[0], pr[1]);
          else ctx.lineTo(pr[0], pr[1]);
        }
        ctx.stroke();
      }
      ctx.restore();

      const rotVerts = mesh.verts.map(rotatePoint);
      const projVerts = rotVerts.map(project);

      const light1 = norm([0.45, 0.72, 0.65]);
      const light2 = norm([-0.75, 0.25, 0.45]);
      const scanSplitX = w * (0.48 + Math.sin(state.scanPhase) * 0.14);

      if (state.mode === 'points') {
        // Depth-sorted LiDAR Point Cloud
        const pts = rotVerts.map((rv, idx) => ({ rv, pv: projVerts[idx] }));
        pts.sort((a, b) => a.rv[2] - b.rv[2]);
        for (const { rv, pv } of pts) {
          const depth = clamp((rv[2] + 1.4) / 2.8, 0.15, 1);
          const scanDist = Math.abs(pv[0] - scanSplitX);
          const highlight = clamp(1 - scanDist / 56, 0, 1);
          const r = (1.35 + depth * 1.45) + highlight * 0.9;
          ctx.fillStyle = highlight > 0.25
            ? `rgba(74, 175, 255, ${(0.45 + highlight * 0.55).toFixed(3)})`
            : state.dark
              ? `rgba(220, 232, 248, ${(0.22 + depth * 0.72).toFixed(3)})`
              : `rgba(22, 34, 52, ${(0.22 + depth * 0.68).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(pv[0], pv[1], r, 0, TAU);
          ctx.fill();
        }
      } else {
        // Compute visible triangles & painter's sort
        const tris = [];
        for (let i = 0; i < mesh.faces.length; i++) {
          const f = mesh.faces[i];
          const [ia, ib, ic] = f.idx;
          const a = rotVerts[ia], b = rotVerts[ib], c = rotVerts[ic];
          const n = norm(cross(sub(b, a), sub(c, a)));
          const pa = projVerts[ia], pb = projVerts[ib], pc = projVerts[ic];
          const area2 = (pb[0] - pa[0]) * (pc[1] - pa[1]) - (pc[0] - pa[0]) * (pb[1] - pa[1]);
          if (state.mode !== 'wire' && area2 > 0 && f.part !== 'inner') continue;
          const avgZ = (a[2] + b[2] + c[2]) / 3;
          const avgX = (pa[0] + pb[0] + pc[0]) / 3;
          tris.push({ pa, pb, pc, n, avgZ, avgX, part: f.part });
        }
        tris.sort((a, b) => a.avgZ - b.avgZ);

        for (const tr of tris) {
          const { pa, pb, pc, n, avgX, part } = tr;
          const diff1 = Math.max(0, dot(n, light1));
          const diff2 = Math.max(0, dot(n, light2));
          const spec = Math.pow(Math.max(0, dot(n, norm([0.25, 0.52, 0.82]))), 14);
          const isWireSide = state.mode === 'wire' || (state.mode === 'split' && avgX > scanSplitX);

          ctx.beginPath();
          ctx.moveTo(pa[0], pa[1]);
          ctx.lineTo(pb[0], pb[1]);
          ctx.lineTo(pc[0], pc[1]);
          ctx.closePath();

          if (isWireSide) {
            const wireAlpha = state.mode === 'wire' ? 0.62 : 0.72;
            const fillAlpha = state.mode === 'wire' ? 0.04 : 0.09;
            ctx.fillStyle = state.dark
              ? `rgba(14, 24, 38, ${fillAlpha})`
              : `rgba(10, 132, 255, 0.04)`;
            ctx.fill();
            ctx.strokeStyle = state.dark
              ? `rgba(214, 226, 242, ${(wireAlpha * (0.35 + diff1 * 0.65)).toFixed(3)})`
              : `rgba(28, 42, 64, ${(wireAlpha * (0.35 + diff1 * 0.65)).toFixed(3)})`;
            ctx.lineWidth = state.detail === 'low' ? 1.15 : 0.78;
            ctx.stroke();
          } else if (state.mode === 'clay' || !state.texture) {
            // Matte 3D-print filament / geometry-only look
            const shade = Math.round(78 + diff1 * 124 + diff2 * 30);
            ctx.fillStyle = `rgb(${shade}, ${Math.min(255, shade + 4)}, ${Math.min(255, shade + 10)})`;
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.06)';
            ctx.lineWidth = 0.4;
            ctx.stroke();
          } else {
            // Brushed titanium ceramic studio shading (echoing AppIcon!)
            const base = part === 'inner' ? 32 : 84;
            const lum = clamp(Math.round(base + diff1 * 132 + diff2 * 26 + spec * 62), 20, 248);
            const warm = part === 'handle' ? 2 : 0;
            ctx.fillStyle = `rgb(${lum + warm}, ${lum + warm}, ${Math.min(255, lum + 5)})`;
            ctx.fill();
            ctx.strokeStyle = `rgba(${lum}, ${lum}, ${Math.min(255, lum + 6)}, 0.45)`;
            ctx.lineWidth = 0.45;
            ctx.stroke();
          }
        }
      }

      // Sweeping LiDAR scan laser line in Split Morph mode
      if (state.mode === 'split') {
        ctx.save();
        const beamGrad = ctx.createLinearGradient(scanSplitX - 28, 0, scanSplitX + 28, 0);
        beamGrad.addColorStop(0, 'rgba(10, 132, 255, 0)');
        beamGrad.addColorStop(0.5, 'rgba(10, 132, 255, 0.24)');
        beamGrad.addColorStop(1, 'rgba(10, 132, 255, 0)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(scanSplitX - 28, h * 0.12, 56, h * 0.76);

        ctx.strokeStyle = 'rgba(72, 178, 255, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(scanSplitX, h * 0.14);
        ctx.lineTo(scanSplitX, h * 0.86);
        ctx.stroke();
        ctx.restore();
      }

      if (state.showDims || state.subject === 'large') {
        drawBoundingBox();
      }
      drawAxisGizmo();
    }

    function tick() {
      if (!state.dragging) {
        if (Math.abs(state.velX) > 0.0002 || Math.abs(state.velY) > 0.0002) {
          state.yaw += state.velX;
          state.pitch = clamp(state.pitch + state.velY, -0.85, 1.05);
          state.velX *= 0.92;
          state.velY *= 0.92;
        } else if (state.autoRotate && !reduced.matches) {
          state.yaw += 0.0045;
        }
      }
      if (!reduced.matches) {
        state.scanPhase += 0.018;
      }
      renderFrame();
      if (!reduced.matches) {
        raf = requestAnimationFrame(tick);
      }
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    if (reduced.matches) {
      renderFrame();
    } else {
      raf = requestAnimationFrame(tick);
    }

    return {
      update(patch) {
        const needsRebuild =
          (patch.subject && patch.subject !== state.subject) ||
          (patch.detail && patch.detail !== state.detail);
        Object.assign(state, patch);
        if (needsRebuild) mesh = buildMesh();
        if (reduced.matches) renderFrame();
        return { baseTris: mesh.baseTris, estMB: mesh.estMB };
      },
      getStats() {
        return { baseTris: mesh.baseTris, estMB: mesh.estMB };
      },
      destroy() {
        cancelAnimationFrame(raf);
        ro.disconnect();
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerup', onUp);
        canvas.removeEventListener('pointercancel', onUp);
      }
    };
  }

  return { initHeroGrid, createScannerStage };
})();
