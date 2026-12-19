/* ==========================================================================
   ND Shapeshot — Hardware-Accelerated WebGL 3D LiDAR & Photogrammetry Engine
   Zero-dependency real-time 3D renderer:
   - True hardware Z-buffer (zero sorting artifacts)
   - Brushed-titanium studio PBR-style shading with Fresnel rim & softbox reflections
   - Per-fragment anti-aliased barycentric wireframe & sweeping LiDAR laser morph
   - Glowing circular LiDAR point cloud with scan-wave pulse
   - Seamless sculptural ceramic cup (matching AppIcon) & architectural armchair
   - Crisp 2D HUD overlay for turntable rings, LiDAR W×D×H bounds, and XYZ gizmo
   ========================================================================== */

window.ShapeShot3D = (() => {
  const TAU = Math.PI * 2;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }
  function norm(v) {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  }

  /* ---------- Minimal 4x4 Matrix Math ---------- */

  function mat4Identity() {
    return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
  }

  function mat4Mul(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] =
          a[0 * 4 + r] * b[c * 4 + 0] +
          a[1 * 4 + r] * b[c * 4 + 1] +
          a[2 * 4 + r] * b[c * 4 + 2] +
          a[3 * 4 + r] * b[c * 4 + 3];
      }
    }
    return out;
  }

  function mat4Perspective(fovRad, aspect, near, far) {
    const f = 1 / Math.tan(fovRad / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  function mat4Translate(x, y, z) {
    const m = mat4Identity();
    m[12] = x; m[13] = y; m[14] = z;
    return m;
  }

  function mat4RotateX(a) {
    const c = Math.cos(a), s = Math.sin(a);
    return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]);
  }

  function mat4RotateY(a) {
    const c = Math.cos(a), s = Math.sin(a);
    return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]);
  }

  /* ---------- Procedural High-Quality Mesh Builders ---------- */

  function packTriangles(verts, normals, faces, partIds, flatShade) {
    const triCount = faces.length;
    const pos = new Float32Array(triCount * 9);
    const nrm = new Float32Array(triCount * 9);
    const bary = new Float32Array(triCount * 9);
    const part = new Float32Array(triCount * 3);

    for (let i = 0; i < triCount; i++) {
      const [ia, ib, ic] = faces[i];
      const va = verts[ia], vb = verts[ib], vc = verts[ic];
      const fn = flatShade ? norm(cross(sub(vb, va), sub(vc, va))) : null;
      const na = flatShade ? fn : normals[ia];
      const nb = flatShade ? fn : normals[ib];
      const nc = flatShade ? fn : normals[ic];
      const pId = partIds[i];

      const o = i * 9;
      pos[o] = va[0]; pos[o + 1] = va[1]; pos[o + 2] = va[2];
      pos[o + 3] = vb[0]; pos[o + 4] = vb[1]; pos[o + 5] = vb[2];
      pos[o + 6] = vc[0]; pos[o + 7] = vc[1]; pos[o + 8] = vc[2];

      nrm[o] = na[0]; nrm[o + 1] = na[1]; nrm[o + 2] = na[2];
      nrm[o + 3] = nb[0]; nrm[o + 4] = nb[1]; nrm[o + 5] = nb[2];
      nrm[o + 6] = nc[0]; nrm[o + 7] = nc[1]; nrm[o + 8] = nc[2];

      bary[o] = 1; bary[o + 1] = 0; bary[o + 2] = 0;
      bary[o + 3] = 0; bary[o + 4] = 1; bary[o + 5] = 0;
      bary[o + 6] = 0; bary[o + 7] = 0; bary[o + 8] = 1;

      const po = i * 3;
      part[po] = pId; part[po + 1] = pId; part[po + 2] = pId;
    }

    // Unique vertices for point cloud
    const pts = new Float32Array(verts.length * 3);
    for (let i = 0; i < verts.length; i++) {
      pts[i * 3] = verts[i][0];
      pts[i * 3 + 1] = verts[i][1];
      pts[i * 3 + 2] = verts[i][2];
    }

    return { pos, nrm, bary, part, pts, vertCount: triCount * 3, ptCount: verts.length };
  }

  function computeSmoothNormals(verts, faces) {
    const acc = verts.map(() => [0, 0, 0]);
    for (const [ia, ib, ic] of faces) {
      const n = cross(sub(verts[ib], verts[ia]), sub(verts[ic], verts[ia]));
      for (const idx of [ia, ib, ic]) {
        acc[idx][0] += n[0];
        acc[idx][1] += n[1];
        acc[idx][2] += n[2];
      }
    }
    return acc.map(norm);
  }

  function buildCupMesh(detail = 'high') {
    const cfg = detail === 'low'
      ? { segs: 12, outerSteps: 5, innerSteps: 3, hSegs: 8, hTube: 6 }
      : detail === 'medium'
        ? { segs: 28, outerSteps: 12, innerSteps: 6, hSegs: 18, hTube: 10 }
        : { segs: 72, outerSteps: 32, innerSteps: 12, hSegs: 40, hTube: 18 };

    const verts = [];
    const faces = [];
    const partIds = [];

    // Continuous lathe profile: bottom center -> foot -> outer curved wall -> rounded lip -> inner wall -> inner floor
    const profile = [];
    // Foot base (part = 2 -> warm cream stoneware foot)
    profile.push([0.001, -0.58, 2]);
    profile.push([0.40, -0.58, 2]);
    profile.push([0.44, -0.54, 2]);

    // Smooth outer sculptural curve (lower 22% stoneware foot, upper 78% glossy terracotta ceramic glaze)
    for (let i = 1; i <= cfg.outerSteps; i++) {
      const t = i / cfg.outerSteps;
      const y = -0.54 + t * 1.08;
      const r = 0.44 + Math.pow(t, 0.52) * 0.42 + Math.sin(t * Math.PI) * 0.055;
      profile.push([r, y, t < 0.22 ? 2 : 0]);
    }

    // Thick rounded ceramic lip (5 smooth arc points)
    const rimR = profile[profile.length - 1][0];
    const rimY = 0.54;
    const lipThick = 0.058;
    for (let k = 1; k <= 4; k++) {
      const a = (k / 4) * Math.PI;
      const r = (rimR - lipThick * 0.5) + Math.cos(a) * (lipThick * 0.5);
      const y = rimY + Math.sin(a) * (lipThick * 0.52);
      profile.push([r, y, k >= 3 ? 1 : 0]);
    }

    // Smooth inner cavity wall (part = 1 -> warm cream glazed interior)
    const innerTopR = rimR - lipThick;
    for (let i = 1; i <= cfg.innerSteps; i++) {
      const t = i / cfg.innerSteps;
      const y = rimY - t * 0.96;
      const r = innerTopR - Math.pow(t, 1.35) * (innerTopR - 0.36);
      profile.push([r, y, 1]);
    }
    profile.push([0.001, -0.44, 1]);

    const rings = profile.length;
    for (let j = 0; j < rings; j++) {
      const [r, y] = profile[j];
      for (let i = 0; i < cfg.segs; i++) {
        const a = (i / cfg.segs) * TAU;
        verts.push([Math.cos(a) * r, y, Math.sin(a) * r]);
      }
    }

    for (let j = 0; j < rings - 1; j++) {
      const pId = profile[j][2] === profile[j + 1][2] ? profile[j][2] : profile[j + 1][2];
      for (let i = 0; i < cfg.segs; i++) {
        const next = (i + 1) % cfg.segs;
        const a = j * cfg.segs + i;
        const b = j * cfg.segs + next;
        const c = (j + 1) * cfg.segs + next;
        const d = (j + 1) * cfg.segs + i;
        faces.push([a, c, b]); partIds.push(pId);
        faces.push([a, d, c]); partIds.push(pId);
      }
    }

    // Seamless ergonomic D-handle anchored deep inside the outer cup wall at both ends
    const handleStart = verts.length;
    const hPts = [];
    // Cubic Bezier for classic cup handle: P0 (top inside wall thickness) -> P1 -> P2 -> P3 (bottom inside wall thickness)
    const P0 = [0.835, 0.35, 0];
    const P1 = [1.34, 0.42, 0];
    const P2 = [1.32, -0.32, 0];
    const P3 = [0.64, -0.34, 0];

    for (let i = 0; i <= cfg.hSegs; i++) {
      const t = i / cfg.hSegs;
      const u = 1 - t;
      const x = u*u*u*P0[0] + 3*u*u*t*P1[0] + 3*u*t*t*P2[0] + t*t*t*P3[0];
      const y = u*u*u*P0[1] + 3*u*u*t*P1[1] + 3*u*t*t*P2[1] + t*t*t*P3[1];
      hPts.push([x, y, 0]);
    }

    for (let i = 0; i < hPts.length; i++) {
      const p = hPts[i];
      const prev = hPts[Math.max(0, i - 1)];
      const next = hPts[Math.min(hPts.length - 1, i + 1)];
      const tang = norm(sub(next, prev));
      const side = [0, 0, 1];
      const up = norm(cross(side, tang));
      // Slight strap-like oval cross section
      const t = i / (hPts.length - 1);
      const flare = 1 + 0.18 * Math.pow(Math.abs(t * 2 - 1), 3);
      const rx = 0.052 * flare;
      const rz = 0.095 * flare;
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
        faces.push([a, b, c]); partIds.push(0);
        faces.push([a, c, d]); partIds.push(0);
      }
    }

    // Center slightly left so cup + handle sits optically balanced
    for (const v of verts) v[0] -= 0.14;

    const normals = computeSmoothNormals(verts, faces);
    const packed = packTriangles(verts, normals, faces, partIds, detail === 'low');

    return {
      ...packed,
      bounds: { min: [-1.02, -0.58, -0.88], max: [1.06, 0.58, 0.88] },
      floorY: -0.60,
      baseTris: detail === 'low' ? 14800 : detail === 'medium' ? 49200 : 123000,
      estMB: detail === 'low' ? 1.8 : detail === 'medium' ? 5.6 : 13.4
    };
  }

  function addRoundedBox(verts, faces, partIds, cx, cy, cz, sx, sy, sz, subdiv, partId) {
    const hx = sx / 2, hy = sy / 2, hz = sz / 2;
    const bevel = Math.min(sx, sy, sz) * 0.14;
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
          // Subtle cushion pillowing on subdivided faces
          const edge = Math.max(Math.abs(tx), Math.abs(ty));
          const round = subdiv > 1 ? Math.max(0, 1 - edge * edge) * bevel * 0.35 : 0;
          verts.push([
            cx + f.n[0] * (f.d + round) + f.u[0] * tx * f.su + f.v[0] * ty * f.sv,
            cy + f.n[1] * (f.d + round) + f.u[1] * tx * f.su + f.v[1] * ty * f.sv,
            cz + f.n[2] * (f.d + round) + f.u[2] * tx * f.su + f.v[2] * ty * f.sv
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
          faces.push([a, b, c]); partIds.push(partId);
          faces.push([a, c, d]); partIds.push(partId);
        }
      }
    }
  }

  function buildChairMesh(detail = 'high') {
    const subMain = detail === 'low' ? 1 : detail === 'medium' ? 3 : 6;
    const subLeg = detail === 'low' ? 1 : detail === 'medium' ? 1 : 2;
    const verts = [];
    const faces = [];
    const partIds = [];

    addRoundedBox(verts, faces, partIds, 0, -0.10, 0.06, 1.24, 0.26, 1.10, subMain, 3);   // seat cushion (emerald velvet)
    addRoundedBox(verts, faces, partIds, 0, 0.44, -0.40, 1.24, 0.90, 0.24, subMain, 3);   // backrest
    addRoundedBox(verts, faces, partIds, -0.54, 0.16, 0.04, 0.20, 0.44, 1.08, subMain, 3); // left arm
    addRoundedBox(verts, faces, partIds, 0.54, 0.16, 0.04, 0.20, 0.44, 1.08, subMain, 3);  // right arm
    // Natural warm oak wood legs (partId = 4)
    addRoundedBox(verts, faces, partIds, -0.48, -0.52, 0.44, 0.085, 0.62, 0.085, subLeg, 4);
    addRoundedBox(verts, faces, partIds, 0.48, -0.52, 0.44, 0.085, 0.62, 0.085, subLeg, 4);
    addRoundedBox(verts, faces, partIds, -0.48, -0.52, -0.38, 0.085, 0.62, 0.085, subLeg, 4);
    addRoundedBox(verts, faces, partIds, 0.48, -0.52, -0.38, 0.085, 0.62, 0.085, subLeg, 4);

    const normals = computeSmoothNormals(verts, faces);
    const packed = packTriangles(verts, normals, faces, partIds, detail === 'low');

    return {
      ...packed,
      bounds: { min: [-0.66, -0.84, -0.54], max: [0.66, 0.90, 0.62] },
      floorY: -0.85,
      baseTris: detail === 'low' ? 22400 : detail === 'medium' ? 74800 : 187000,
      estMB: detail === 'low' ? 2.6 : detail === 'medium' ? 8.1 : 19.8
    };
  }

  /* ---------- WebGL Shaders ---------- */

  const MESH_VS = `
    attribute vec3 aPos;
    attribute vec3 aNrm;
    attribute vec3 aBary;
    attribute float aPart;
    uniform mat4 uMVP;
    uniform mat4 uMV;
    varying vec3 vNrm;
    varying vec3 vViewPos;
    varying vec3 vObjPos;
    varying vec3 vBary;
    varying float vPart;
    void main() {
      vec4 mv = uMV * vec4(aPos, 1.0);
      vViewPos = mv.xyz;
      vObjPos = aPos;
      vNrm = normalize(mat3(uMV) * aNrm);
      vBary = aBary;
      vPart = aPart;
      gl_Position = uMVP * vec4(aPos, 1.0);
    }
  `;

  const MESH_FS = `
    #extension GL_OES_standard_derivatives : enable
    precision highp float;
    varying vec3 vNrm;
    varying vec3 vViewPos;
    varying vec3 vObjPos;
    varying vec3 vBary;
    varying float vPart;
    uniform int uMode;       // 0=split, 1=wire, 2=solid, 3=clay
    uniform float uScanX;    // sweeping LiDAR split plane in view-space X
    uniform float uWireWidth;

    float edgeFactor() {
      #ifdef GL_OES_standard_derivatives
        vec3 d = fwidth(vBary);
        vec3 a3 = smoothstep(vec3(0.0), d * uWireWidth, vBary);
        return 1.0 - min(min(a3.x, a3.y), a3.z);
      #else
        float m = min(min(vBary.x, vBary.y), vBary.z);
        return 1.0 - smoothstep(0.0, 0.05, m);
      #endif
    }

    void main() {
      vec3 N = normalize(gl_FrontFacing ? vNrm : -vNrm);
      vec3 V = normalize(-vViewPos);
      vec3 R = reflect(-V, N);

      // Studio 3-point lighting + crisp analytical softbox reflections (zero stripes/noise)
      vec3 L1 = normalize(vec3(-0.58, 0.72, 0.75));  // main studio softbox
      vec3 L2 = normalize(vec3(0.84, 0.28, 0.44));   // cool accent rim
      vec3 L3 = normalize(vec3(0.0, -0.85, 0.40));   // subtle floor bounce

      float d1 = max(dot(N, L1), 0.0);
      float d2 = max(dot(N, L2), 0.0);
      float d3 = max(dot(N, L3), 0.0);

      vec3 H1 = normalize(L1 + V);
      vec3 H2 = normalize(L2 + V);
      float ndv = max(dot(N, V), 0.0);
      float fresnel = pow(1.0 - ndv, 3.4);

      // Crisp studio environment reflection (two studio softboxes + horizon sheen)
      float box1 = smoothstep(0.58, 0.88, dot(R, normalize(vec3(-0.55, 0.62, 0.56))));
      float box2 = smoothstep(0.68, 0.92, dot(R, normalize(vec3(0.75, 0.35, 0.55))));
      float envHorizon = smoothstep(-0.15, 0.35, R.y) * 0.22;
      vec3 envRefl =
        vec3(0.98, 0.99, 1.0) * (box1 * 0.42 + envHorizon) +
        vec3(0.56, 0.80, 1.0) * (box2 * 0.26);

      // Rich, realistic full-color studio materials per part:
      // 0: Glazed coral-terracotta ceramic cup exterior & handle
      // 1: Warm cream glazed cup interior (with soft cavity occlusion)
      // 2: Natural warm stoneware cream base
      // 3: Deep Scandinavian teal-emerald velvet upholstery (armchair)
      // 4: Warm natural oak wood (armchair legs)
      vec3 baseCol = vec3(0.84, 0.40, 0.27);
      float gloss = 1.0;
      float ao = 1.0;

      if (vPart > 3.5) {
        baseCol = vec3(0.70, 0.48, 0.28); // warm oak wood
        gloss = 0.35;
      } else if (vPart > 2.5) {
        baseCol = vec3(0.16, 0.50, 0.47); // Scandinavian teal velvet
        gloss = 0.22;
      } else if (vPart > 1.5) {
        baseCol = vec3(0.89, 0.84, 0.76); // matte cream stoneware base
        gloss = 0.28;
      } else if (vPart > 0.5) {
        baseCol = vec3(0.92, 0.89, 0.83); // warm cream glazed interior
        ao = clamp(0.42 + (vObjPos.y + 0.45) * 0.62, 0.32, 1.0);
        gloss = 0.75;
      } else {
        // Subtle vertical ceramic glaze depth from rim to lower body (smooth, zero stripes)
        float grad = clamp((vObjPos.y + 0.55) / 1.15, 0.0, 1.0);
        baseCol = mix(vec3(0.76, 0.33, 0.22), vec3(0.90, 0.45, 0.31), grad);
        gloss = 1.0;
      }

      float specTight = pow(max(dot(N, H1), 0.0), 150.0) * gloss;
      float specBroad = pow(max(dot(N, H1), 0.0), 26.0) * (0.35 + 0.65 * gloss);
      float specRim   = pow(max(dot(N, H2), 0.0), 48.0) * gloss;

      vec3 litSolid =
        baseCol * ao * (0.22 + d1 * 0.78 + d2 * 0.22 + d3 * 0.10) +
        envRefl * ao * (0.08 + 0.30 * gloss) +
        vec3(1.0, 0.99, 0.97) * (specTight * 0.78 + specBroad * 0.20) +
        vec3(0.58, 0.82, 1.0) * specRim * 0.28 +
        vec3(0.75, 0.86, 1.0) * fresnel * (0.10 + 0.18 * gloss);

      litSolid = pow(clamp(litSolid, 0.0, 1.0), vec3(0.95));

      // Matte 3D-print filament clay look (STL)
      vec3 clayBase = vec3(0.66, 0.70, 0.77);
      vec3 litClay =
        clayBase * (0.24 + d1 * 0.68 + d2 * 0.20 + d3 * 0.12) +
        vec3(0.85, 0.92, 1.0) * fresnel * 0.18;

      float edge = edgeFactor();

      // Wireframe look: deep obsidian translucent core + crisp titanium/cyan mesh lines
      vec3 wireCore = vec3(0.04, 0.055, 0.085) + vec3(0.08, 0.14, 0.24) * fresnel;
      vec3 wireLine = mix(vec3(0.72, 0.79, 0.88), vec3(0.35, 0.72, 1.0), fresnel * 0.85);
      vec3 litWire = mix(wireCore, wireLine, edge * (0.45 + d1 * 0.55));

      if (uMode == 2) {
        gl_FragColor = vec4(litSolid, 1.0);
      } else if (uMode == 3) {
        gl_FragColor = vec4(litClay, 1.0);
      } else if (uMode == 1) {
        float alpha = clamp(0.24 + edge * 0.76, 0.0, 1.0);
        gl_FragColor = vec4(litWire, alpha);
      } else {
        // uMode == 0: Sweeping LiDAR Morph (Solid titanium <-> Geometric wireframe + laser frontier)
        float dist = vViewPos.x - uScanX;
        float splitMask = smoothstep(-0.045, 0.045, dist);
        float laser = exp(-pow(dist / 0.055, 2.0));
        vec3 col = mix(litSolid, litWire, splitMask);
        col += vec3(0.14, 0.62, 1.0) * laser * (0.65 + edge * 0.95);
        gl_FragColor = vec4(col, 1.0);
      }
    }
  `;

  const PTS_VS = `
    attribute vec3 aPos;
    uniform mat4 uMVP;
    uniform mat4 uMV;
    uniform float uPointSize;
    uniform float uScanX;
    varying float vDepth;
    varying float vPulse;
    void main() {
      vec4 mv = uMV * vec4(aPos, 1.0);
      vDepth = clamp((mv.z + 4.4) / 2.2, 0.15, 1.0);
      vPulse = exp(-pow((mv.x - uScanX) / 0.24, 2.0));
      gl_Position = uMVP * vec4(aPos, 1.0);
      gl_PointSize = uPointSize * (0.75 + vDepth * 0.55 + vPulse * 0.55);
    }
  `;

  const PTS_FS = `
    precision highp float;
    varying float vDepth;
    varying float vPulse;
    void main() {
      vec2 p = gl_PointCoord - vec2(0.5);
      float r = length(p);
      if (r > 0.5) discard;
      float soft = smoothstep(0.5, 0.12, r);
      vec3 col = mix(vec3(0.78, 0.85, 0.95), vec3(0.25, 0.72, 1.0), vPulse);
      gl_FragColor = vec4(col, soft * (0.35 + vDepth * 0.62));
    }
  `;

  function createProgram(gl, vsSrc, fsSrc) {
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.warn('Shader error:', gl.getShaderInfoLog(sh));
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn('Program link error:', gl.getProgramInfoLog(prog));
      return null;
    }
    return prog;
  }

  /* ---------- Ambient Background LiDAR Field Canvas ---------- */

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
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const gx = w > 880 ? w * 0.72 : w * 0.5;
      const gy = w > 880 ? h * 0.50 : h * 0.72;
      const rad = Math.max(w, h) * 0.56;
      const g = ctx.createRadialGradient(gx, gy, 10, gx, gy, rad);
      g.addColorStop(0, 'rgba(10, 132, 255, 0.16)');
      g.addColorStop(0.45, 'rgba(160, 195, 255, 0.05)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      const horizon = h * 0.58;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 1;
      for (let i = -14; i <= 14; i++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + i * 24, horizon);
        ctx.lineTo(w * 0.5 + i * (w / 9), h + 40);
        ctx.stroke();
      }
      for (let r = 0; r < 9; r++) {
        const phase = ((r + (t * 0.14) % 1) / 9);
        const py = horizon + Math.pow(phase, 2.15) * (h - horizon + 30);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.015 + phase * 0.055).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, py);
        ctx.lineTo(w, py);
        ctx.stroke();
      }
      ctx.restore();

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

  /* ---------- Interactive WebGL 3D Scanner Stage ---------- */

  function createScannerStage(canvas, initial = {}) {
    if (!canvas) return null;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');

    // Create a crisp transparent 2D HUD overlay canvas right above the WebGL canvas
    const hudCanvas = document.createElement('canvas');
    hudCanvas.setAttribute('aria-hidden', 'true');
    hudCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    canvas.parentElement?.appendChild(hudCanvas);
    const hud = hudCanvas.getContext('2d');

    const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) return null;
    gl.getExtension('OES_standard_derivatives');

    const meshProg = createProgram(gl, MESH_VS, MESH_FS);
    const ptsProg = createProgram(gl, PTS_VS, PTS_FS);
    if (!meshProg || !ptsProg) return null;

    const locMesh = {
      aPos: gl.getAttribLocation(meshProg, 'aPos'),
      aNrm: gl.getAttribLocation(meshProg, 'aNrm'),
      aBary: gl.getAttribLocation(meshProg, 'aBary'),
      aPart: gl.getAttribLocation(meshProg, 'aPart'),
      uMVP: gl.getUniformLocation(meshProg, 'uMVP'),
      uMV: gl.getUniformLocation(meshProg, 'uMV'),
      uMode: gl.getUniformLocation(meshProg, 'uMode'),
      uScanX: gl.getUniformLocation(meshProg, 'uScanX'),
      uWireWidth: gl.getUniformLocation(meshProg, 'uWireWidth')
    };

    const locPts = {
      aPos: gl.getAttribLocation(ptsProg, 'aPos'),
      uMVP: gl.getUniformLocation(ptsProg, 'uMVP'),
      uMV: gl.getUniformLocation(ptsProg, 'uMV'),
      uPointSize: gl.getUniformLocation(ptsProg, 'uPointSize'),
      uScanX: gl.getUniformLocation(ptsProg, 'uScanX')
    };

    const bufs = {
      pos: gl.createBuffer(),
      nrm: gl.createBuffer(),
      bary: gl.createBuffer(),
      part: gl.createBuffer(),
      pts: gl.createBuffer()
    };

    const state = {
      subject: initial.subject || 'small',
      mode: initial.mode || 'split',
      detail: initial.detail || 'high',
      showDims: Boolean(initial.showDims),
      upAxis: initial.upAxis || 'y',
      unit: initial.unit || 'm',
      texture: initial.texture !== false,
      yaw: initial.yaw ?? -0.45,
      pitch: initial.pitch ?? 0.34,
      velX: 0,
      velY: 0,
      dragging: false,
      lastX: 0,
      lastY: 0,
      autoRotate: initial.autoRotate !== false,
      scanPhase: 0
    };

    let mesh = null;
    let w = 320, h = 320, dpr = 1, raf = 0;

    function uploadMesh() {
      mesh = state.subject === 'large'
        ? buildChairMesh(state.detail)
        : buildCupMesh(state.detail);

      gl.bindBuffer(gl.ARRAY_BUFFER, bufs.pos);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.pos, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs.nrm);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.nrm, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs.bary);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.bary, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs.part);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.part, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs.pts);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.pts, gl.STATIC_DRAW);
    }

    uploadMesh();

    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      hudCanvas.width = Math.round(w * dpr);
      hudCanvas.height = Math.round(h * dpr);
      hud.setTransform(dpr, 0, 0, dpr, 0, 0);
      gl.viewport(0, 0, canvas.width, canvas.height);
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
      state.pitch = clamp(state.pitch + dy * 0.007, -0.78, 1.05);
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

    function project3D(p, mvp) {
      const x = mvp[0]*p[0] + mvp[4]*p[1] + mvp[8]*p[2] + mvp[12];
      const y = mvp[1]*p[0] + mvp[5]*p[1] + mvp[9]*p[2] + mvp[13];
      const wClip = mvp[3]*p[0] + mvp[7]*p[1] + mvp[11]*p[2] + mvp[15] || 1;
      return [(x / wClip * 0.5 + 0.5) * w, (0.5 - y / wClip * 0.5) * h];
    }

    function drawHud(mvp) {
      hud.clearRect(0, 0, w, h);

      // Subtle turntable floor rings
      hud.save();
      hud.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      hud.lineWidth = 1;
      for (const rad of [0.95, 1.32]) {
        hud.beginPath();
        for (let i = 0; i <= 56; i++) {
          const a = (i / 56) * TAU;
          const pt = project3D([Math.cos(a) * rad, mesh.floorY, Math.sin(a) * rad], mvp);
          if (i === 0) hud.moveTo(pt[0], pt[1]);
          else hud.lineTo(pt[0], pt[1]);
        }
        hud.stroke();
      }
      hud.restore();

      // Optional 3D LiDAR Bounding Box & Dimension Callouts
      if (state.showDims || state.subject === 'large') {
        const { min, max } = mesh.bounds;
        const corners = [
          [min[0], min[1], min[2]], [max[0], min[1], min[2]],
          [max[0], max[1], min[2]], [min[0], max[1], min[2]],
          [min[0], min[1], max[2]], [max[0], min[1], max[2]],
          [max[0], max[1], max[2]], [min[0], max[1], max[2]]
        ].map(c => project3D(c, mvp));

        const edges = [
          [0,1],[1,2],[2,3],[3,0],
          [4,5],[5,6],[6,7],[7,4],
          [0,4],[1,5],[2,6],[3,7]
        ];

        hud.save();
        hud.strokeStyle = 'rgba(10, 132, 255, 0.58)';
        hud.lineWidth = 1.15;
        hud.setLineDash([4, 4]);
        for (const [i, j] of edges) {
          hud.beginPath();
          hud.moveTo(corners[i][0], corners[i][1]);
          hud.lineTo(corners[j][0], corners[j][1]);
          hud.stroke();
        }
        hud.setLineDash([]);

        hud.fillStyle = '#0a84ff';
        for (const c of corners) {
          hud.beginPath();
          hud.arc(c[0], c[1], 2.3, 0, TAU);
          hud.fill();
        }

        const pill = (text, a, b, stroke) => {
          const mx = (a[0] + b[0]) * 0.5;
          const my = (a[1] + b[1]) * 0.5;
          hud.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
          const tw = hud.measureText(text).width + 10;
          hud.fillStyle = 'rgba(10, 14, 22, 0.85)';
          hud.strokeStyle = stroke;
          hud.lineWidth = 1;
          hud.beginPath();
          hud.roundRect(mx - tw / 2, my - 9, tw, 18, 6);
          hud.fill();
          hud.stroke();
          hud.fillStyle = '#f2f6ff';
          hud.textAlign = 'center';
          hud.textBaseline = 'middle';
          hud.fillText(text, mx, my + 0.5);
        };

        const mul = state.unit === 'mm' ? 1000 : state.unit === 'cm' ? 100 : 1;
        const unitStr = state.unit === 'mm' ? 'mm' : state.unit === 'cm' ? 'cm' : 'm';
        const fmt = v => mul === 1 ? `${v.toFixed(2)}${unitStr}` : `${Math.round(v * mul)}${unitStr}`;
        const dims = state.subject === 'large'
          ? { w: 0.78, d: 0.82, h: 0.86 }
          : { w: 0.094, d: 0.121, h: 0.088 };

        pill(`W ${fmt(dims.w)}`, corners[4], corners[5], 'rgba(10, 132, 255, 0.85)');
        pill(`H ${fmt(dims.h)}`, corners[5], corners[6], 'rgba(94, 200, 255, 0.85)');
        pill(`D ${fmt(dims.d)}`, corners[1], corners[5], 'rgba(155, 190, 255, 0.8)');
        hud.restore();
      }

      // Crisp XYZ Coordinate Gizmo in bottom-right
      const origin = [w - 42, h - 38];
      const len = 20;
      const cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
      const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
      const rot = v => {
        const x1 = v[0] * cy + v[2] * sy;
        const z1 = -v[0] * sy + v[2] * cy;
        const y2 = v[1] * cp - z1 * sp;
        return [x1, y2];
      };
      const axes = state.upAxis === 'z'
        ? [
            { v: [1,0,0], l: 'X', c: '#ff5c5c' },
            { v: [0,0,-1], l: 'Y', c: '#34d399' },
            { v: [0,1,0], l: 'Z', c: '#38bdf8' }
          ]
        : [
            { v: [1,0,0], l: 'X', c: '#ff5c5c' },
            { v: [0,1,0], l: 'Y', c: '#34d399' },
            { v: [0,0,1], l: 'Z', c: '#38bdf8' }
          ];
      hud.save();
      hud.font = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      hud.textAlign = 'center';
      hud.textBaseline = 'middle';
      for (const ax of axes) {
        const r = rot(ax.v);
        hud.strokeStyle = ax.c;
        hud.lineWidth = 1.5;
        hud.beginPath();
        hud.moveTo(origin[0], origin[1]);
        hud.lineTo(origin[0] + r[0] * len, origin[1] - r[1] * len);
        hud.stroke();
        hud.fillStyle = ax.c;
        hud.fillText(ax.l, origin[0] + r[0] * (len + 9), origin[1] - r[1] * (len + 9));
      }
      hud.restore();
    }

    function renderFrame() {
      const dist = state.subject === 'large' ? 3.55 : 3.25;
      const proj = mat4Perspective(0.68, w / Math.max(1, h), 0.1, 30);
      const mv = mat4Mul(
        mat4Translate(0, -0.04, -dist),
        mat4Mul(mat4RotateX(state.pitch), mat4RotateY(state.yaw))
      );
      const mvp = mat4Mul(proj, mv);
      const scanX = Math.sin(state.scanPhase) * 0.52;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      if (state.mode === 'points') {
        gl.useProgram(ptsProg);
        gl.uniformMatrix4fv(locPts.uMVP, false, mvp);
        gl.uniformMatrix4fv(locPts.uMV, false, mv);
        gl.uniform1f(locPts.uPointSize, (state.detail === 'low' ? 4.8 : state.detail === 'medium' ? 3.6 : 2.9) * dpr);
        gl.uniform1f(locPts.uScanX, scanX);

        gl.bindBuffer(gl.ARRAY_BUFFER, bufs.pts);
        gl.enableVertexAttribArray(locPts.aPos);
        gl.vertexAttribPointer(locPts.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.POINTS, 0, mesh.ptCount);
      } else {
        gl.useProgram(meshProg);
        gl.uniformMatrix4fv(locMesh.uMVP, false, mvp);
        gl.uniformMatrix4fv(locMesh.uMV, false, mv);

        const modeInt =
          state.mode === 'split' ? 0
          : state.mode === 'wire' ? 1
          : (state.mode === 'clay' || !state.texture) ? 3
          : 2;
        gl.uniform1i(locMesh.uMode, modeInt);
        gl.uniform1f(locMesh.uScanX, scanX);
        gl.uniform1f(locMesh.uWireWidth, state.detail === 'low' ? 1.55 : 1.15);

        gl.bindBuffer(gl.ARRAY_BUFFER, bufs.pos);
        gl.enableVertexAttribArray(locMesh.aPos);
        gl.vertexAttribPointer(locMesh.aPos, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, bufs.nrm);
        gl.enableVertexAttribArray(locMesh.aNrm);
        gl.vertexAttribPointer(locMesh.aNrm, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, bufs.bary);
        gl.enableVertexAttribArray(locMesh.aBary);
        gl.vertexAttribPointer(locMesh.aBary, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, bufs.part);
        gl.enableVertexAttribArray(locMesh.aPart);
        gl.vertexAttribPointer(locMesh.aPart, 1, gl.FLOAT, false, 0, 0);

        gl.drawArrays(gl.TRIANGLES, 0, mesh.vertCount);
      }

      drawHud(mvp);
    }

    function tick() {
      if (!state.dragging) {
        if (Math.abs(state.velX) > 0.0002 || Math.abs(state.velY) > 0.0002) {
          state.yaw += state.velX;
          state.pitch = clamp(state.pitch + state.velY, -0.78, 1.05);
          state.velX *= 0.92;
          state.velY *= 0.92;
        } else if (state.autoRotate && !reduced.matches) {
          state.yaw += 0.0042;
        }
      }
      if (!reduced.matches) {
        state.scanPhase += 0.017;
      }
      renderFrame();
      if (!reduced.matches) {
        raf = requestAnimationFrame(tick);
      }
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    if (reduced.matches) renderFrame();
    else raf = requestAnimationFrame(tick);

    return {
      update(patch) {
        const needsRebuild =
          (patch.subject && patch.subject !== state.subject) ||
          (patch.detail && patch.detail !== state.detail);
        Object.assign(state, patch);
        if (needsRebuild) uploadMesh();
        if (reduced.matches) renderFrame();
        return { baseTris: mesh.baseTris, estMB: mesh.estMB };
      },
      getStats() {
        return { baseTris: mesh.baseTris, estMB: mesh.estMB };
      },
      destroy() {
        cancelAnimationFrame(raf);
        ro.disconnect();
        hudCanvas.remove();
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerup', onUp);
        canvas.removeEventListener('pointercancel', onUp);
      }
    };
  }

  return { initHeroGrid, createScannerStage };
})();
