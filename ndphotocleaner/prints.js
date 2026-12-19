/* ==========================================================================
   ND PhotoCleaner — generative photo prints & interactive effects
   Every "photo" on this page is painted procedurally in the browser:
   no screenshots, no stock images, nothing is loaded from the network.
   ========================================================================== */
(() => {
  'use strict';

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)');
  const EASE_DECK = 'cubic-bezier(.18,.86,.24,1.04)';
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const pixelRatio = () => Math.min(window.devicePixelRatio || 1, 2);

  function rng(seed) {
    let a = (seed >>> 0) || 1;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- Painting helpers ---------- */
  function lin(c, x0, y0, x1, y1, stops) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    for (const [o, col] of stops) g.addColorStop(o, col);
    return g;
  }
  function rad(c, x, y, r0, r1, stops) {
    const g = c.createRadialGradient(x, y, r0, x, y, r1);
    for (const [o, col] of stops) g.addColorStop(o, col);
    return g;
  }
  function ridge(r, rough) {
    let pts = [r() * 2 - 1, r() * 2 - 1];
    let disp = 1;
    while (pts.length < 257) {
      const next = [];
      for (let i = 0; i < pts.length - 1; i++) {
        next.push(pts[i], (pts[i] + pts[i + 1]) / 2 + (r() * 2 - 1) * disp);
      }
      next.push(pts[pts.length - 1]);
      pts = next;
      disp *= rough;
    }
    return pts;
  }
  function mountains(c, r, W, H, { top, base, rough = 0.55, fill, snow = 0, snowColor = 'rgba(255,255,255,.82)' }) {
    const raw = ridge(r, rough);
    let lo = Infinity, hi = -Infinity;
    for (const v of raw) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    const ys = raw.map(v => base - (v - lo) / (hi - lo || 1) * (base - top));
    const path = () => {
      c.beginPath();
      c.moveTo(0, base + 2);
      ys.forEach((y, i) => c.lineTo(i / (ys.length - 1) * W, y));
      c.lineTo(W, base + 2);
      c.lineTo(W, base + H * 0.05);
      c.lineTo(0, base + H * 0.05);
      c.closePath();
    };
    path();
    c.fillStyle = lin(c, 0, top, 0, base, fill);
    c.fill();
    if (snow > 0) {
      c.save();
      path();
      c.clip();
      const line = top + (base - top) * snow;
      c.fillStyle = snowColor;
      c.beginPath();
      c.moveTo(0, 0);
      for (let i = 0; i <= 64; i++) c.lineTo(i / 64 * W, line + (r() - 0.5) * (base - top) * 0.16);
      c.lineTo(W, 0);
      c.closePath();
      c.fill();
      c.strokeStyle = snowColor;
      for (let i = 0; i < 90; i++) {
        const x = r() * W, y = line + r() * (base - top) * 0.35;
        c.lineWidth = 0.5 + r() * 1.2;
        c.globalAlpha = 0.25 + r() * 0.4;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + (r() - 0.5) * W * 0.03, y + (base - top) * (0.05 + r() * 0.12));
        c.stroke();
      }
      c.globalAlpha = 1;
      c.restore();
    }
    return ys;
  }
  function pines(c, r, W, baseY, hMin, hMax, colors, count, x0 = 0, x1 = W) {
    for (let i = 0; i < count; i++) {
      const x = x0 + r() * (x1 - x0), h = hMin + r() * (hMax - hMin), w = h * (0.26 + r() * 0.14);
      c.fillStyle = colors[(r() * colors.length) | 0];
      c.beginPath();
      c.moveTo(x, baseY - h);
      c.lineTo(x + w / 2, baseY + h * 0.04);
      c.lineTo(x - w / 2, baseY + h * 0.04);
      c.closePath();
      c.fill();
    }
  }
  function softCloud(c, x, y, rw, squash, color) {
    c.save();
    c.translate(x, y);
    c.scale(1, squash);
    c.fillStyle = rad(c, 0, 0, 0, rw, [[0, color], [1, 'rgba(255,255,255,0)']]);
    c.fillRect(-rw, -rw, rw * 2, rw * 2);
    c.restore();
  }
  function stars(c, r, W, H, count, maxY, color = '255,255,255') {
    for (let i = 0; i < count; i++) {
      const s = 0.3 + r() * r() * 1.2;
      c.fillStyle = `rgba(${color},${0.25 + r() * 0.75})`;
      c.beginPath();
      c.arc(r() * W, r() * r() * maxY, s, 0, TAU);
      c.fill();
    }
  }
  function palm(c, r, x, y, h, lean, color) {
    const tx = x + h * lean, ty = y - h;
    c.strokeStyle = color;
    c.fillStyle = color;
    c.lineCap = 'round';
    c.lineWidth = h * 0.035;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + h * lean * 0.15, y - h * 0.6, tx, ty);
    c.stroke();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI * (0.04 + i * 0.1) + (r() - 0.5) * 0.18;
      const len = h * (0.3 + r() * 0.12);
      const mx = tx + Math.cos(a) * len * 0.55, my = ty + Math.sin(a) * len * 0.55 - len * 0.08;
      const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * 0.35 + len * 0.32;
      c.lineWidth = h * 0.016;
      c.beginPath();
      c.moveTo(tx, ty);
      c.quadraticCurveTo(mx, my, ex, ey);
      c.stroke();
      for (let k = 1; k < 7; k++) {
        const t = k / 7;
        const px = (1 - t) * (1 - t) * tx + 2 * (1 - t) * t * mx + t * t * ex;
        const py = (1 - t) * (1 - t) * ty + 2 * (1 - t) * t * my + t * t * ey;
        c.lineWidth = h * 0.008;
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(px + Math.cos(a + 1.2) * len * 0.12, py + len * 0.12);
        c.moveTo(px, py);
        c.lineTo(px + Math.cos(a - 1.2) * len * 0.12, py + len * 0.1);
        c.stroke();
      }
    }
  }
  function grain(c, amount, seed) {
    const { width: w, height: h } = c.canvas;
    const img = c.getImageData(0, 0, w, h), d = img.data;
    let s = (seed * 2654435761) >>> 0 || 7;
    for (let i = 0; i < d.length; i += 4) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      const n = ((s >>> 24) - 128) / 128 * amount;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    c.putImageData(img, 0, 0);
  }

  /* ---------- Scenes ---------- */
  function paintLake(c, W, H, r) {
    const hz = H * 0.5;
    c.fillStyle = lin(c, 0, 0, 0, hz, [[0, '#a7bccb'], [0.6, '#d7dfe5'], [1, '#eef0ee']]);
    c.fillRect(0, 0, W, hz);
    for (let i = 0; i < 7; i++) softCloud(c, r() * W, H * (0.04 + r() * 0.16), W * (0.22 + r() * 0.3), 0.3, 'rgba(255,255,255,.55)');
    mountains(c, r, W, H, { top: H * 0.12, base: H * 0.42, rough: 0.57, fill: [[0, '#97a7b5'], [1, '#c2cbd3']], snow: 0.3 });
    mountains(c, r, W, H, { top: H * 0.26, base: H * 0.49, rough: 0.52, fill: [[0, '#6a7a83'], [1, '#8e9b9f']], snow: 0.1, snowColor: 'rgba(240,244,246,.7)' });
    c.fillStyle = '#2d4739';
    c.fillRect(0, hz - H * 0.012, W, H * 0.014);
    pines(c, r, W, hz, H * 0.016, H * 0.052, ['#243b2e', '#2f4a3b', '#37563f', '#1e3127'], 190);
    c.fillStyle = lin(c, 0, hz, 0, H, [[0, '#6ba59e'], [0.5, '#3e7b78'], [1, '#21474b']]);
    c.fillRect(0, hz, W, H - hz);
    const cw = c.canvas.width, ch = c.canvas.height, k = 0.62;
    c.save();
    c.globalAlpha = 0.36;
    c.translate(0, hz * (1 + k));
    c.scale(1, -k);
    c.drawImage(c.canvas, 0, 0, cw, ch * 0.5, 0, 0, W, hz);
    c.restore();
    c.fillStyle = 'rgba(40,96,96,.28)';
    c.fillRect(0, hz, W, H - hz);
    for (let i = 0; i < 300; i++) {
      const t = Math.pow(r(), 1.5), y = hz + t * (H - hz), x = r() * W;
      c.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,.2)' : 'rgba(8,40,44,.24)';
      c.lineWidth = 0.5 + t * 1.6;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + W * (0.02 + r() * 0.1) * (1 + t), y);
      c.stroke();
    }
    const ax = W * 0.5, ay = H * 0.7;
    const hull = () => {
      c.beginPath();
      c.moveTo(-W * 0.08, H);
      c.quadraticCurveTo(W * 0.17, H * 0.8, ax, ay);
      c.quadraticCurveTo(W * 0.83, H * 0.8, W * 1.08, H);
      c.closePath();
    };
    hull();
    c.fillStyle = lin(c, 0, ay, 0, H, [[0, '#b27c46'], [1, '#6a4223']]);
    c.fill();
    c.strokeStyle = 'rgba(255,226,184,.6)';
    c.lineWidth = 2;
    c.stroke();
    c.save();
    c.beginPath();
    c.moveTo(W * 0.05, H);
    c.quadraticCurveTo(W * 0.26, H * 0.84, ax, ay + H * 0.05);
    c.quadraticCurveTo(W * 0.74, H * 0.84, W * 0.95, H);
    c.closePath();
    c.fillStyle = lin(c, 0, ay, 0, H, [[0, '#8a5a30'], [1, '#c98f52']]);
    c.fill();
    c.clip();
    for (let i = -9; i <= 9; i++) {
      c.strokeStyle = 'rgba(58,30,12,.55)';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(ax, ay + H * 0.05);
      c.lineTo(ax + i * W * 0.075, H);
      c.stroke();
    }
    for (let i = 0; i < 220; i++) {
      const x0 = W * (0.1 + r() * 0.8), y0 = H * (0.78 + r() * 0.22);
      c.strokeStyle = r() < 0.5 ? `rgba(255,220,170,${0.08 + r() * 0.14})` : `rgba(70,40,20,${0.08 + r() * 0.14})`;
      c.lineWidth = 0.5;
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x0 + (x0 - ax) * 0.1, y0 + H * 0.035);
      c.stroke();
    }
    c.fillStyle = lin(c, 0, H * 0.86, 0, H * 0.9, [[0, '#a26b39'], [1, '#583518']]);
    c.fillRect(0, H * 0.865, W, H * 0.034);
    c.restore();
  }

  function paintSunset(c, W, H, r) {
    const hz = H * 0.58;
    c.fillStyle = lin(c, 0, 0, 0, hz, [[0, '#1e2b5a'], [0.36, '#74488a'], [0.66, '#de706c'], [0.88, '#f6a66a'], [1, '#fcd48f']]);
    c.fillRect(0, 0, W, hz);
    stars(c, r, W, H, 40, H * 0.22);
    const sx = W * 0.62, sy = hz - H * 0.035, sr = W * 0.085;
    c.fillStyle = rad(c, sx, sy, 0, W * 0.75, [[0, 'rgba(255,214,150,.7)'], [0.25, 'rgba(255,160,110,.28)'], [1, 'rgba(255,140,100,0)']]);
    c.fillRect(0, 0, W, hz);
    c.fillStyle = '#fff2cb';
    c.beginPath();
    c.arc(sx, sy, sr, 0, TAU);
    c.fill();
    const tints = ['rgba(255,190,150,.55)', 'rgba(140,70,120,.45)', 'rgba(255,226,190,.5)', 'rgba(96,52,110,.4)'];
    for (let i = 0; i < 22; i++) {
      c.fillStyle = tints[(r() * tints.length) | 0];
      c.beginPath();
      c.ellipse(r() * W, H * (0.1 + r() * 0.38), W * (0.08 + r() * 0.28), H * (0.003 + r() * 0.009), 0, 0, TAU);
      c.fill();
    }
    c.fillStyle = lin(c, 0, hz, 0, H, [[0, '#5b4f7e'], [0.3, '#33386a'], [1, '#121735']]);
    c.fillRect(0, hz, W, H - hz);
    for (let i = 0; i < 520; i++) {
      const t = Math.pow(r(), 1.25), y = hz + t * (H - hz);
      const spread = W * (0.03 + t * 0.24);
      const x = sx + (r() - 0.5) * 2 * spread * (0.35 + r() * 0.65);
      const w = W * (0.006 + r() * 0.03) * (1 + t * 2);
      c.fillStyle = `rgba(255,214,150,${(0.2 + r() * 0.65) * (1 - t * 0.45)})`;
      c.fillRect(x - w / 2, y, w, 0.6 + t * 1.8);
    }
    for (let i = 0; i < 220; i++) {
      const t = r(), y = hz + t * t * (H - hz), x = r() * W;
      c.strokeStyle = `rgba(10,12,40,${0.2 + r() * 0.25})`;
      c.lineWidth = 0.5 + t * 1.5;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + W * (0.04 + r() * 0.12), y);
      c.stroke();
    }
    const ink = '#1a1530';
    c.fillStyle = ink;
    c.beginPath();
    c.moveTo(0, hz + H * 0.02);
    c.lineTo(0, hz - H * 0.075);
    c.quadraticCurveTo(W * 0.12, hz - H * 0.115, W * 0.22, hz - H * 0.05);
    c.quadraticCurveTo(W * 0.32, hz - H * 0.008, W * 0.44, hz + H * 0.004);
    c.lineTo(W * 0.44, hz + H * 0.02);
    c.closePath();
    c.fill();
    palm(c, r, W * 0.1, hz - H * 0.08, H * 0.21, -0.12, ink);
    palm(c, r, W * 0.2, hz - H * 0.05, H * 0.15, 0.14, ink);
    c.fillStyle = lin(c, 0, H * 0.88, 0, H, [[0, 'rgba(18,14,36,0)'], [1, 'rgba(18,14,36,.92)']]);
    c.fillRect(0, H * 0.88, W, H * 0.12);
  }

  function paintCity(c, W, H, r) {
    const base = H * 0.8;
    c.fillStyle = lin(c, 0, 0, 0, base, [[0, '#060a1d'], [0.55, '#19214b'], [1, '#4c3669']]);
    c.fillRect(0, 0, W, base);
    stars(c, r, W, H, 150, H * 0.6);
    const mx = W * 0.79, my = H * 0.14, mr = W * 0.04;
    c.fillStyle = rad(c, mx, my, 0, W * 0.3, [[0, 'rgba(240,236,214,.35)'], [1, 'rgba(240,236,214,0)']]);
    c.fillRect(0, 0, W, base);
    c.fillStyle = '#f3efd9';
    c.beginPath();
    c.arc(mx, my, mr, 0, TAU);
    c.fill();
    let x = -W * 0.02;
    while (x < W) {
      const bw = W * (0.035 + r() * 0.06), bh = H * (0.12 + r() * 0.26);
      c.fillStyle = '#1c2349';
      c.fillRect(x, base - bh, bw, bh + 1);
      for (let yy = base - bh + H * 0.012; yy < base - H * 0.01; yy += H * 0.016) {
        for (let xx = x + bw * 0.15; xx < x + bw * 0.85; xx += bw * 0.2) {
          if (r() < 0.22) {
            c.fillStyle = `rgba(255,210,140,${0.25 + r() * 0.4})`;
            c.fillRect(xx, yy, W * 0.005, H * 0.006);
          }
        }
      }
      x += bw * (0.85 + r() * 0.3);
    }
    const tx = W * 0.32, th = H * 0.56, tw = th * 0.16, top = base - th;
    c.strokeStyle = '#e2553f';
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(tx - tw / 2, base);
    c.lineTo(tx, top);
    c.lineTo(tx + tw / 2, base);
    c.stroke();
    for (let i = 1; i < 16; i++) {
      const t = i / 16, t2 = (i + 1) / 16;
      const y = base - th * t * 0.94, y2 = base - th * t2 * 0.94;
      const hw = tw / 2 * (1 - t), hw2 = tw / 2 * (1 - t2);
      c.beginPath();
      c.moveTo(tx - hw, y); c.lineTo(tx + hw, y);
      c.moveTo(tx - hw, y); c.lineTo(tx + hw2, y2);
      c.moveTo(tx + hw, y); c.lineTo(tx - hw2, y2);
      c.stroke();
    }
    c.fillStyle = '#f4efe6';
    c.fillRect(tx - tw * 0.2, base - th * 0.38, tw * 0.4, th * 0.024);
    c.fillRect(tx - tw * 0.1, base - th * 0.66, tw * 0.2, th * 0.016);
    c.fillStyle = rad(c, tx, top, 0, W * 0.05, [[0, 'rgba(255,90,70,.9)'], [1, 'rgba(255,90,70,0)']]);
    c.fillRect(tx - W * 0.05, top - W * 0.05, W * 0.1, W * 0.1);
    x = -W * 0.03;
    const lit = ['#ffd27a', '#ffe9b0', '#9fd3ff', '#ffc070'];
    while (x < W) {
      const bw = W * (0.06 + r() * 0.09), bh = H * (0.18 + r() * 0.36);
      if (Math.abs(x + bw / 2 - tx) < tw * 0.9 && bh > H * 0.3) { x += bw * 0.5; continue; }
      c.fillStyle = r() < 0.5 ? '#0f1430' : '#131939';
      c.fillRect(x, base - bh, bw, bh + 1);
      const cols = Math.max(3, Math.round(bw / (W * 0.016)));
      const ww = bw / (cols * 1.8);
      for (let yy = base - bh + H * 0.014; yy < base - H * 0.012; yy += H * 0.019) {
        for (let k = 0; k < cols; k++) {
          if (r() < 0.36) {
            c.fillStyle = lit[(r() * lit.length) | 0];
            c.globalAlpha = 0.55 + r() * 0.45;
            c.fillRect(x + bw * 0.1 + k * (bw * 0.8 / cols), yy, ww, H * 0.008);
          }
        }
      }
      c.globalAlpha = 1;
      x += bw + W * 0.004;
    }
    c.fillStyle = lin(c, 0, base, 0, H, [[0, '#161b37'], [1, '#07091a']]);
    c.fillRect(0, base, W, H - base);
    c.fillStyle = rad(c, W * 0.5, base, 0, W * 0.7, [[0, 'rgba(255,170,110,.18)'], [1, 'rgba(255,170,110,0)']]);
    c.fillRect(0, base - H * 0.2, W, H * 0.4);
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 46; i++) {
      const y = base + H * 0.03 + r() * H * 0.15;
      const warm = r() < 0.55;
      c.strokeStyle = warm ? `rgba(255,${70 + (r() * 60) | 0},70,${0.22 + r() * 0.4})` : `rgba(255,242,204,${0.2 + r() * 0.38})`;
      c.lineWidth = 0.4 + r() * 1.1;
      const x0 = r() * W * 0.4 - W * 0.2;
      c.beginPath();
      c.moveTo(x0, y);
      c.lineTo(x0 + W * (0.5 + r() * 0.9), y + (r() - 0.5) * H * 0.01);
      c.stroke();
    }
    c.globalCompositeOperation = 'source-over';
  }

  function paintMeadow(c, W, H, r) {
    const hz = H * 0.47;
    c.fillStyle = lin(c, 0, 0, 0, hz, [[0, '#4d9be0'], [0.6, '#a5d1f2'], [1, '#e0f0fa']]);
    c.fillRect(0, 0, W, hz);
    for (let k = 0; k < 4; k++) {
      const cx = r() * W, cy = H * (0.07 + r() * 0.18), s = W * (0.05 + r() * 0.05);
      for (let i = 0; i < 9; i++) {
        const x = cx + (r() - 0.5) * s * 4, y = cy + (r() - 0.5) * s * 0.9;
        c.fillStyle = 'rgba(160,190,215,.35)';
        c.beginPath(); c.arc(x, y + s * 0.25, s * (0.6 + r() * 0.5), 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,255,255,.95)';
        c.beginPath(); c.arc(x, y, s * (0.6 + r() * 0.5), 0, TAU); c.fill();
      }
    }
    mountains(c, r, W, H, { top: H * 0.33, base: H * 0.46, rough: 0.5, fill: [[0, '#9ab5c8'], [1, '#bccfdb']] });
    const hill = (y, amp, f, ph, col) => {
      c.beginPath();
      c.moveTo(0, H);
      for (let i = 0; i <= 80; i++) {
        const xx = i / 80 * W;
        c.lineTo(xx, y + Math.sin(xx / W * Math.PI * f + ph) * amp);
      }
      c.lineTo(W, H);
      c.closePath();
      c.fillStyle = col;
      c.fill();
    };
    hill(H * 0.455, H * 0.012, 2.2, r() * 6, '#90bf6c');
    hill(H * 0.48, H * 0.01, 1.4, r() * 6, '#6aa84f');
    const treeX = W * 0.74, treeY = H * 0.465;
    c.fillStyle = '#3b2a1c';
    c.fillRect(treeX - W * 0.004, treeY - H * 0.035, W * 0.008, H * 0.035);
    for (let i = 0; i < 14; i++) {
      c.fillStyle = i % 2 ? '#2f5a2a' : '#3c6d33';
      c.beginPath();
      c.arc(treeX + (r() - 0.5) * W * 0.05, treeY - H * 0.045 + (r() - 0.5) * H * 0.025, W * (0.014 + r() * 0.012), 0, TAU);
      c.fill();
    }
    const vpX = W * 0.5, vpY = hz - H * 0.03, top = hz + H * 0.02;
    const N = 24, span = W * 3.6, start = vpX - span / 2;
    const colors = ['#8a5cc7', '#5f9e47', '#f0cf45', '#5f9e47', '#e0564a', '#5f9e47', '#f4efe4', '#6aa84f', '#ef9a3c', '#5f9e47', '#b07bd8', '#5f9e47'];
    const atTop = xb => vpX + (xb - vpX) * (top - vpY) / (H - vpY);
    for (let i = 0; i < N; i++) {
      const x0 = start + i * span / N, x1 = x0 + span / N;
      c.fillStyle = colors[i % colors.length];
      c.beginPath();
      c.moveTo(atTop(x0), top); c.lineTo(atTop(x1), top); c.lineTo(x1, H); c.lineTo(x0, H);
      c.closePath();
      c.fill();
    }
    for (let i = 0; i < 4200; i++) {
      const t = r(), y = top + t * t * (H - top), x = r() * W;
      const xb = vpX + (x - vpX) * (H - vpY) / (y - vpY);
      const idx = Math.floor((xb - start) / (span / N));
      const base = colors[((idx % colors.length) + colors.length) % colors.length];
      c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.5)' : base;
      c.globalAlpha = 0.5 + r() * 0.5;
      c.beginPath();
      c.arc(x, y, 0.35 + t * t * 2.8, 0, TAU);
      c.fill();
    }
    c.globalAlpha = 1;
    c.fillStyle = lin(c, 0, top, 0, top + H * 0.08, [[0, 'rgba(235,244,250,.55)'], [1, 'rgba(235,244,250,0)']]);
    c.fillRect(0, top, W, H * 0.08);
  }

  function paintDunes(c, W, H, r) {
    const hz = H * 0.42;
    c.fillStyle = lin(c, 0, 0, 0, hz + H * 0.1, [[0, '#e69c58'], [0.55, '#f7cf93'], [1, '#fdebc8']]);
    c.fillRect(0, 0, W, hz + H * 0.1);
    const sx = W * 0.28, sy = H * 0.2;
    c.fillStyle = rad(c, sx, sy, 0, W * 0.5, [[0, 'rgba(255,250,236,.9)'], [0.12, 'rgba(255,240,210,.5)'], [1, 'rgba(255,230,190,0)']]);
    c.fillRect(0, 0, W, hz + H * 0.1);
    c.fillStyle = '#fffaf0';
    c.beginPath(); c.arc(sx, sy, W * 0.045, 0, TAU); c.fill();
    const fills = [['#efbd84', '#dc9a5c'], ['#e8a96b', '#cf8346'], ['#e29b58', '#c27032'], ['#d88a45', '#b25f26']];
    for (let i = 0; i < 4; i++) {
      const base = H * (0.44 + i * 0.15);
      const a1 = H * (0.035 + 0.02 * i), f1 = 1 + r() * 0.8, p1 = r() * TAU, p2 = r() * TAU, p3 = r() * TAU;
      const crest = xx => base - a1 * Math.sin(xx / W * Math.PI * f1 + p1) - H * 0.018 * Math.sin(xx / W * Math.PI * 3.1 + p2);
      c.beginPath();
      c.moveTo(0, H);
      for (let k = 0; k <= 100; k++) { const xx = k / 100 * W; c.lineTo(xx, crest(xx)); }
      c.lineTo(W, H);
      c.closePath();
      c.fillStyle = lin(c, 0, base - a1, 0, base + H * 0.2, [[0, fills[i][0]], [1, fills[i][1]]]);
      c.fill();
      c.beginPath();
      for (let k = 0; k <= 100; k++) { const xx = k / 100 * W; c.lineTo(xx, crest(xx)); }
      for (let k = 100; k >= 0; k--) {
        const xx = k / 100 * W;
        c.lineTo(xx, crest(xx) + H * 0.06 * (1 + i * 0.4) * Math.max(0, Math.sin(xx / W * Math.PI * 2 + p3)));
      }
      c.closePath();
      c.fillStyle = 'rgba(150,72,30,.4)';
      c.fill();
      for (let k = 0; k < 55 * (i + 1); k++) {
        const x0 = r() * W, d = H * (0.01 + r() * 0.16), len = W * (0.05 + r() * 0.14);
        c.strokeStyle = r() < 0.5 ? 'rgba(120,60,20,.16)' : 'rgba(255,236,200,.2)';
        c.lineWidth = 0.5 + i * 0.25;
        c.beginPath();
        for (let s = 0; s <= 10; s++) {
          const xx = x0 + s / 10 * len;
          const yy = crest(xx) + d + Math.sin(s / 10 * Math.PI * 2 + x0) * H * 0.003;
          s ? c.lineTo(xx, yy) : c.moveTo(xx, yy);
        }
        c.stroke();
      }
    }
  }

  function paintAurora(c, W, H, r) {
    const hz = H * 0.7;
    c.fillStyle = lin(c, 0, 0, 0, hz, [[0, '#020611'], [0.6, '#081a2e'], [1, '#103146']]);
    c.fillRect(0, 0, W, hz + 2);
    stars(c, r, W, H, 240, H * 0.7);
    c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) {
      const y0 = H * (0.2 + k * 0.075), amp = H * (0.045 + r() * 0.04), f = 1.4 + r() * 2, ph = r() * TAU;
      const hgt = H * (0.16 + r() * 0.12);
      const rgb = k === 1 ? '140,96,255' : '70,255,170';
      for (let x = 0; x < W; x += 1.5) {
        const y = y0 + Math.sin(x / W * Math.PI * f + ph) * amp + Math.sin(x / W * 19 + ph) * H * 0.006;
        const hh = hgt * (0.45 + 0.55 * Math.sin(x / W * 9 + ph * 2) ** 2);
        const g = c.createLinearGradient(0, y - hh, 0, y);
        g.addColorStop(0, 'rgba(150,80,255,0)');
        g.addColorStop(0.6, `rgba(${rgb},.08)`);
        g.addColorStop(1, `rgba(${rgb},.34)`);
        c.fillStyle = g;
        c.fillRect(x, y - hh, 1.6, hh + H * 0.01);
      }
    }
    c.globalCompositeOperation = 'source-over';
    mountains(c, r, W, H, { top: H * 0.5, base: hz, rough: 0.55, fill: [[0, '#0d1b2a'], [1, '#14283b']], snow: 0.35, snowColor: 'rgba(196,214,232,.62)' });
    c.fillStyle = lin(c, 0, hz, 0, H, [[0, '#c3d3e2'], [1, '#8ea5bc']]);
    c.beginPath();
    c.moveTo(0, hz + H * 0.02);
    c.quadraticCurveTo(W * 0.5, hz - H * 0.02, W, hz + H * 0.03);
    c.lineTo(W, H); c.lineTo(0, H);
    c.closePath();
    c.fill();
    pines(c, r, W, hz + H * 0.03, H * 0.02, H * 0.07, ['#08131c', '#0c1a26', '#0f2030'], 34, 0, W * 0.45);
    pines(c, r, W, hz + H * 0.04, H * 0.02, H * 0.06, ['#08131c', '#0c1a26'], 18, W * 0.8, W);
    const bx = W * 0.62, by = H * 0.83, bw = W * 0.12, bh = H * 0.05;
    c.fillStyle = rad(c, bx, by, 0, W * 0.22, [[0, 'rgba(255,200,110,.45)'], [1, 'rgba(255,200,110,0)']]);
    c.fillRect(bx - W * 0.22, by - W * 0.22, W * 0.44, W * 0.44);
    c.fillStyle = '#2b1e1a';
    c.fillRect(bx - bw / 2, by - bh, bw, bh);
    c.fillStyle = '#140d0b';
    c.beginPath();
    c.moveTo(bx - bw * 0.62, by - bh); c.lineTo(bx, by - bh * 1.9); c.lineTo(bx + bw * 0.62, by - bh);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(232,240,247,.9)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(bx - bw * 0.62, by - bh); c.lineTo(bx, by - bh * 1.9); c.lineTo(bx + bw * 0.62, by - bh);
    c.stroke();
    c.fillStyle = '#ffcf6b';
    c.fillRect(bx - bw * 0.3, by - bh * 0.7, bw * 0.18, bh * 0.36);
    c.fillRect(bx + bw * 0.1, by - bh * 0.7, bw * 0.18, bh * 0.36);
    for (let i = 0; i < 260; i++) {
      c.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`;
      c.fillRect(r() * W, hz + r() * (H - hz), 0.8, 0.8);
    }
  }

  function paintCoast(c, W, H, r) {
    const hz = H * 0.38;
    c.fillStyle = lin(c, 0, 0, 0, hz, [[0, '#62afff'], [0.6, '#b8dcff'], [1, '#eaf5ff']]);
    c.fillRect(0, 0, W, hz);
    c.fillStyle = rad(c, W * 0.88, H * 0.06, 0, W * 0.6, [[0, 'rgba(255,255,255,.9)'], [0.2, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]);
    c.fillRect(0, 0, W, hz);
    for (let i = 0; i < 4; i++) softCloud(c, r() * W * 0.7, H * (0.06 + r() * 0.2), W * (0.15 + r() * 0.2), 0.28, 'rgba(255,255,255,.7)');
    c.fillStyle = lin(c, 0, hz, 0, H, [[0, '#1b5e98'], [0.5, '#2785b8'], [1, '#3cb2c6']]);
    c.fillRect(0, hz, W, H - hz);
    for (let i = 0; i < 620; i++) {
      const t = r(), y = hz + t * t * (H - hz), x = r() * W;
      c.strokeStyle = r() < 0.55 ? `rgba(255,255,255,${0.12 + r() * 0.3})` : `rgba(8,40,80,${0.15 + r() * 0.2})`;
      c.lineWidth = 0.4 + t * 1.6;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + W * (0.01 + r() * 0.05) * (1 + t * 2), y);
      c.stroke();
    }
    const edge = [];
    const topY = hz - H * 0.07;
    for (let i = 0; i <= 60; i++) {
      const t = i / 60, y = topY + t * (H - topY);
      edge.push([W * (0.66 - 0.3 * t + (r() - 0.5) * 0.035 + Math.sin(t * 9) * 0.02), y]);
    }
    c.beginPath();
    c.moveTo(W, topY);
    edge.forEach(([x, y]) => c.lineTo(x, y));
    c.lineTo(W, H);
    c.closePath();
    c.fillStyle = lin(c, W * 0.4, 0, W, 0, [[0, '#6e5a40'], [0.5, '#8a7454'], [1, '#5c4931']]);
    c.fill();
    c.save();
    c.clip();
    for (let i = 0; i < 360; i++) {
      const x = W * (0.35 + r() * 0.65), y = topY + r() * (H - topY);
      c.strokeStyle = r() < 0.5 ? 'rgba(40,28,16,.35)' : 'rgba(210,186,150,.25)';
      c.lineWidth = 0.5 + r();
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + W * 0.03 * (r() - 0.3), y + H * 0.012 * r());
      c.stroke();
    }
    c.fillStyle = '#5b7a3a';
    c.beginPath();
    c.moveTo(W, topY - 2);
    edge.slice(0, 22).forEach(([x, y]) => c.lineTo(x + W * 0.02, y));
    for (let i = 21; i >= 0; i--) c.lineTo(W, edge[i][1] - (21 - i) * 0.2);
    c.closePath();
    c.fill();
    c.restore();
    c.strokeStyle = '#3b3b3b';
    c.lineWidth = 3;
    c.beginPath();
    edge.slice(0, 26).forEach(([x, y], i) => (i ? c.lineTo(x + W * 0.09, y + H * 0.01) : c.moveTo(x + W * 0.09, y + H * 0.01)));
    c.stroke();
    c.setLineDash([3, 4]);
    c.strokeStyle = '#f5d76e';
    c.lineWidth = 0.8;
    c.stroke();
    c.setLineDash([]);
    for (let k = 0; k < 5; k++) {
      c.strokeStyle = `rgba(255,255,255,${0.75 - k * 0.13})`;
      c.lineWidth = 2.2 - k * 0.3;
      c.beginPath();
      edge.forEach(([x, y], i) => {
        const xx = x - W * (0.012 + k * 0.022) + Math.sin(i * 1.3 + k) * W * 0.006;
        i ? c.lineTo(xx, y) : c.moveTo(xx, y);
      });
      c.stroke();
    }
    c.fillStyle = '#e8d4a8';
    c.beginPath();
    c.moveTo(0, H * 0.84);
    c.quadraticCurveTo(W * 0.2, H * 0.86, W * 0.42, H);
    c.lineTo(0, H);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.85)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, H * 0.835);
    c.quadraticCurveTo(W * 0.21, H * 0.855, W * 0.43, H);
    c.stroke();
  }

  const SCENES = {
    lake:   { palette: ['#6fa8a2', '#b9c8d4', '#b07a45'], paint: paintLake,   date: '2024-07-14' },
    sunset: { palette: ['#e8766d', '#fcd38e', '#5a4f7e'], paint: paintSunset, date: '2023-12-28' },
    city:   { palette: ['#3a3f8a', '#ffb86b', '#6a3f7e'], paint: paintCity,   date: '2025-03-22' },
    meadow: { palette: ['#5aa6e6', '#a77bd6', '#7fbf5a'], paint: paintMeadow, date: '2024-07-30' },
    dunes:  { palette: ['#e7a96a', '#f6c27a', '#c46f35'], paint: paintDunes,  date: '2025-01-09' },
    aurora: { palette: ['#2fd99a', '#6a4bd8', '#123b55'], paint: paintAurora, date: '2024-02-17' },
    coast:  { palette: ['#2b8fc1', '#8ec5ff', '#c9a46a'], paint: paintCoast,  date: '2023-08-05' }
  };
  const SCENE_IDS = Object.keys(SCENES);

  function paint(canvas, scene, { w, h, seed = 1, scale = pixelRatio(), noise = 6 } = {}) {
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const c = canvas.getContext('2d', { willReadFrequently: true });
    // Small canvases are painted at a 320pt reference width and scaled down,
    // so strokes, stars and grain keep the same proportions at every size.
    const ref = Math.max(w, 320), k = w / ref;
    c.setTransform(scale * k, 0, 0, scale * k, 0, 0);
    c.lineCap = 'butt';
    SCENES[scene].paint(c, ref, h / k, rng(seed * 7919 + scene.charCodeAt(0) * 131 + scene.length));
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (noise) grain(c, noise, seed + scene.length);
    return canvas;
  }

  /* ---------- Pixel math (all real, runs on this device) ---------- */
  function blurPass(src, dst, w, h, r, horizontal) {
    const len = horizontal ? w : h, lines = horizontal ? h : w;
    const step = horizontal ? 4 : w * 4, lineStep = horizontal ? w * 4 : 4;
    const norm = 1 / (2 * r + 1), last = len - 1;
    for (let l = 0; l < lines; l++) {
      const base = l * lineStep;
      for (let ch = 0; ch < 3; ch++) {
        let sum = 0;
        for (let i = -r; i <= r; i++) sum += src[base + clamp(i, 0, last) * step + ch];
        for (let i = 0; i < len; i++) {
          dst[base + i * step + ch] = sum * norm;
          sum += src[base + Math.min(i + r + 1, last) * step + ch] - src[base + Math.max(i - r, 0) * step + ch];
        }
      }
      for (let i = 0; i < len; i++) dst[base + i * step + 3] = src[base + i * step + 3];
    }
  }
  function blurData(d, w, h, rx, ry, passes = 3) {
    if (rx < 1 && ry < 1) return;
    const tmp = new Uint8ClampedArray(d.length);
    for (let p = 0; p < passes; p++) {
      if (rx >= 1) { blurPass(d, tmp, w, h, rx, true); d.set(tmp); }
      if (ry >= 1) { blurPass(d, tmp, w, h, ry, false); d.set(tmp); }
    }
  }
  function boxBlur(canvas, rx, ry, passes = 3) {
    const c = canvas.getContext('2d', { willReadFrequently: true });
    const img = c.getImageData(0, 0, canvas.width, canvas.height);
    blurData(img.data, canvas.width, canvas.height, Math.round(rx), Math.round(ry), passes);
    c.putImageData(img, 0, 0);
  }

  const pool = new Map();
  function scratch(key, w, h) {
    let cv = pool.get(key);
    if (!cv) { cv = document.createElement('canvas'); pool.set(key, cv); }
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    return cv;
  }
  function grayAt(src, w, h) {
    let cur = src, cw = src.width, ch = src.height, step = 0;
    while (cw / 2 >= w * 1.15 && ch / 2 >= h * 1.15) {
      const nw = Math.round(cw / 2), nh = Math.round(ch / 2);
      const tmp = scratch(`half${step++ % 2}`, nw, nh);
      const tc = tmp.getContext('2d');
      tc.imageSmoothingQuality = 'high';
      tc.clearRect(0, 0, nw, nh);
      tc.drawImage(cur, 0, 0, nw, nh);
      cur = tmp; cw = nw; ch = nh;
    }
    const out = scratch(`gray${w}x${h}`, w, h);
    const oc = out.getContext('2d', { willReadFrequently: true });
    oc.imageSmoothingQuality = 'high';
    oc.drawImage(cur, 0, 0, w, h);
    const d = oc.getImageData(0, 0, w, h).data;
    const g = new Float32Array(w * h);
    for (let i = 0, j = 0; j < g.length; i += 4, j++) g[j] = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    return g;
  }
  function dhash(src) {
    const g = grayAt(src, 9, 8), bits = [];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits.push(g[y * 9 + x] < g[y * 9 + x + 1] ? 1 : 0);
    return bits;
  }
  const COS32 = (() => {
    const m = new Float32Array(32 * 32);
    for (let k = 0; k < 32; k++) for (let n = 0; n < 32; n++) m[k * 32 + n] = Math.cos(Math.PI / 32 * (n + 0.5) * k);
    return m;
  })();
  function phash(src) {
    const g = grayAt(src, 32, 32), tmp = new Float32Array(32 * 8), coef = new Float32Array(64);
    for (let y = 0; y < 32; y++) for (let k = 0; k < 8; k++) {
      let s = 0;
      for (let n = 0; n < 32; n++) s += g[y * 32 + n] * COS32[k * 32 + n];
      tmp[y * 8 + k] = s;
    }
    for (let k2 = 0; k2 < 8; k2++) for (let k = 0; k < 8; k++) {
      let s = 0;
      for (let y = 0; y < 32; y++) s += tmp[y * 8 + k] * COS32[k2 * 32 + y];
      coef[k2 * 8 + k] = s;
    }
    const ac = Array.from(coef).slice(1).sort((a, b) => a - b);
    const med = (ac[31] + ac[32]) / 2;
    return Array.from(coef, v => (v > med ? 1 : 0));
  }
  const hamming = (a, b) => a.reduce((n, v, i) => n + (v !== b[i] ? 1 : 0), 0);
  function corr(a, b) {
    const n = a.length;
    let ma = 0, mb = 0;
    for (let i = 0; i < n; i++) { ma += a[i]; mb += b[i]; }
    ma /= n; mb /= n;
    let sab = 0, saa = 0, sbb = 0;
    for (let i = 0; i < n; i++) {
      const x = a[i] - ma, y = b[i] - mb;
      sab += x * y; saa += x * x; sbb += y * y;
    }
    return sab / (Math.sqrt(saa * sbb) || 1);
  }
  function sharpness(g, w, h, grid = 4) {
    const tiles = new Float64Array(grid * grid * 3);
    let s = 0, s2 = 0, n = 0, gx2 = 0, gy2 = 0;
    for (let y = 1; y < h - 1; y++) {
      const ty = Math.min(grid - 1, Math.floor((y - 1) / ((h - 2) / grid)));
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        const lap = 4 * g[i] - g[i - 1] - g[i + 1] - g[i - w] - g[i + w];
        const gx = g[i + 1] - g[i - 1], gy = g[i + w] - g[i - w];
        s += lap; s2 += lap * lap; n++;
        gx2 += gx * gx; gy2 += gy * gy;
        const tx = Math.min(grid - 1, Math.floor((x - 1) / ((w - 2) / grid)));
        const t = (ty * grid + tx) * 3;
        tiles[t] += lap; tiles[t + 1] += lap * lap; tiles[t + 2]++;
      }
    }
    const tileVar = [];
    for (let t = 0; t < grid * grid; t++) {
      const c = tiles[t * 3 + 2] || 1, m = tiles[t * 3] / c;
      tileVar.push(tiles[t * 3 + 1] / c - m * m);
    }
    const m = s / n;
    return {
      whole: s2 / n - m * m,
      tiles: tileVar,
      sharpest: Math.max(...tileVar),
      direction: Math.max(gx2, gy2) / Math.max(1e-6, Math.min(gx2, gy2))
    };
  }
  function analyze(src) {
    return {
      d: dhash(src),
      p: phash(src),
      g32: grayAt(src, 32, 32),
      g64: grayAt(src, 64, 64),
      sh: sharpness(grayAt(src, 128, 96), 128, 96)
    };
  }

  /* ---------- Sparkles (delete burst + broom sweep) ---------- */
  function startSparkles(canvas, host) {
    const c = canvas.getContext('2d');
    let parts = [], sweeps = [], raf = 0, w = 0, h = 0, s = 1;
    const resize = () => {
      s = pixelRatio();
      w = host.clientWidth; h = host.clientHeight;
      canvas.width = Math.round(w * s); canvas.height = Math.round(h * s);
    };
    resize();
    new ResizeObserver(resize).observe(host);
    const star = (x, y, r, rot) => {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        c.quadraticCurveTo(0, 0, Math.cos(i * Math.PI / 2) * r, Math.sin(i * Math.PI / 2) * r);
        c.quadraticCurveTo(0, 0, Math.cos(i * Math.PI / 2 + Math.PI / 4) * r * 0.18, Math.sin(i * Math.PI / 2 + Math.PI / 4) * r * 0.18);
      }
      c.closePath();
      c.fill();
      c.restore();
    };
    function frame(now) {
      c.setTransform(s, 0, 0, s, 0, 0);
      c.clearRect(0, 0, w, h);
      sweeps = sweeps.filter(sw => now - sw.t0 < sw.life);
      for (const sw of sweeps) {
        const t = (now - sw.t0) / sw.life;
        const head = Math.min(1, t * 1.8), tail = Math.max(0, t * 1.8 - 0.55);
        c.lineCap = 'round';
        for (let k = 0; k < 3; k++) {
          c.strokeStyle = k === 0 ? `rgba(255,255,255,${0.9 * (1 - t)})` : `rgba(${sw.rgb},${0.45 * (1 - t)})`;
          c.lineWidth = (k === 0 ? 3 : 10 - k * 3) * (1 - t * 0.5);
          c.beginPath();
          for (let i = 0; i <= 24; i++) {
            const u = lerp(tail, head, i / 24);
            const a = lerp(Math.PI * 0.95, Math.PI * 1.95, u);
            const x = sw.x + Math.cos(a) * sw.r, y = sw.y + Math.sin(a) * sw.r * 0.45 + sw.r * 0.2;
            i ? c.lineTo(x, y) : c.moveTo(x, y);
          }
          c.stroke();
        }
      }
      parts = parts.filter(p => now - p.t0 < p.life);
      for (const p of parts) {
        const t = (now - p.t0) / p.life, dt = (now - p.last) / 1000;
        p.last = now;
        p.vx *= 0.985; p.vy = p.vy * 0.985 + 380 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const a = t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85;
        c.fillStyle = `rgba(${p.rgb},${a})`;
        if (p.star) star(p.x, p.y, p.r * (1 - t * 0.4), p.rot + t * 2);
        else { c.beginPath(); c.arc(p.x, p.y, p.r * 0.35, 0, TAU); c.fill(); }
      }
      raf = parts.length || sweeps.length ? requestAnimationFrame(frame) : 0;
      if (!raf) c.clearRect(0, 0, w, h);
    }
    const hexRgb = hex => {
      const n = parseInt(hex.slice(1), 16);
      return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
    };
    return {
      burst(x, y, palette = []) {
        if (calm.matches) return;
        const now = performance.now();
        const tints = ['255,255,255', '255,255,255', '103,182,255', '34,214,214', ...palette.map(hexRgb)];
        for (let i = 0; i < 34; i++) {
          const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.5;
          const v = 160 + Math.random() * 420;
          parts.push({
            x: x + (Math.random() - 0.5) * 80, y: y + Math.random() * 30,
            vx: Math.cos(a) * v, vy: Math.sin(a) * v,
            r: 4 + Math.random() * 9, rot: Math.random() * TAU,
            star: Math.random() < 0.55, rgb: tints[(Math.random() * tints.length) | 0],
            t0: now, last: now, life: 700 + Math.random() * 700
          });
        }
        sweeps.push({ x, y: y + 40, r: Math.min(w, 520) * 0.42, t0: now, life: 640, rgb: '103,182,255' });
        if (!raf) raf = requestAnimationFrame(frame);
      }
    };
  }

  /* ---------- Hero deck: swipe up to delete, sideways to browse ---------- */
  const POSES = [
    { x: 0, y: 0, r: 0, s: 1, o: 1 },
    { x: 14, y: -12, r: 3.5, s: 0.955, o: 1 },
    { x: -16, y: -6, r: -4.2, s: 0.925, o: 1 },
    { x: 0, y: -4, r: 0, s: 0.9, o: 0 }
  ];
  const pose = k => POSES[Math.min(k, POSES.length - 1)];
  const tf = (p, extra = '') => `translate3d(${p.x}px, ${p.y}px, 0) ${extra} rotate(${p.r}deg) scale(${p.s})`;

  function startDeck({ root, sparkles, onFront }) {
    const stage = root.querySelector('.deck-stage');
    const undoBtn = root.querySelector('.deck-undo');
    const pill = root.querySelector('.pending-pill');
    const pillCount = pill.querySelector('b');
    const cue = root.querySelector('.deck-cue');
    const empty = root.querySelector('.deck-empty');
    const prevBtn = root.querySelector('.tool.prev');
    const nextBtn = root.querySelector('.tool.next');
    const binBtn = root.querySelector('.tool.bin');
    const dialog = root.querySelector('dialog');
    const hint = root.querySelector('.deck-hint');

    let t = null, lang = 'en', nextId = 0, lastFront = null, size = { w: 0, h: 0 };
    const items = new Map();
    let order = [], pending = [], drag = null;
    const dateFmt = () => new Intl.DateTimeFormat(lang, { year: 'numeric', month: 'long', day: 'numeric' });

    function makeItem(scene, seed, date) {
      const id = nextId++;
      const el = document.createElement('figure');
      el.className = 'print';
      el.innerHTML = '<canvas aria-hidden="true"></canvas><figcaption><b class="place"></b><span class="date"></span></figcaption>';
      stage.insertBefore(el, cue);
      const it = { id, scene, seed, date, el, painted: '' };
      items.set(id, it);
      caption(it);
      return it;
    }
    function caption(it) {
      if (!t) return;
      it.el.querySelector('.place').textContent = t.places[it.scene];
      it.el.querySelector('.date').textContent = dateFmt().format(new Date(`${it.date}T12:00:00`));
      it.el.setAttribute('aria-label', `${t.places[it.scene]}, ${it.el.querySelector('.date').textContent}`);
    }
    function ensurePainted(it) {
      const key = `${size.w}x${size.h}`;
      if (it.painted === key || !size.w) return;
      paint(it.el.querySelector('canvas'), it.scene, { w: size.w, h: size.h, seed: it.seed });
      it.painted = key;
    }
    function measure() {
      const w = Math.round(stage.clientWidth), h = Math.round(stage.clientHeight);
      if (Math.abs(w - size.w) > 12 || Math.abs(h - size.h) > 12) {
        size = { w, h };
        order.slice(0, 3).forEach(id => ensurePainted(items.get(id)));
      }
    }

    function layout() {
      order.forEach((id, k) => {
        const it = items.get(id);
        if (it.flying) return;
        if (k < 3) ensurePainted(it);
        const p = pose(k);
        it.el.hidden = false;
        it.el.style.zIndex = String(50 - k);
        it.el.style.opacity = String(p.o);
        it.el.style.transform = tf(p);
        it.el.classList.toggle('is-front', k === 0);
        it.el.inert = k !== 0;
      });
      const hasPending = pending.length > 0;
      undoBtn.disabled = !hasPending;
      pill.hidden = !hasPending;
      pillCount.textContent = new Intl.NumberFormat(lang).format(pending.length);
      if (t) pill.setAttribute('aria-label', plural(t.deckPendingA11y, pending.length));
      empty.hidden = order.length > 0;
      for (const b of [prevBtn, nextBtn, binBtn]) b.disabled = order.length === 0;
      prevBtn.disabled = nextBtn.disabled = order.length < 2;
      const front = order.length ? items.get(order[0]).scene : null;
      if (front !== lastFront) { lastFront = front; onFront?.(front); }
    }
    function plural(forms, n) {
      if (typeof forms === 'string') return forms.replace('{n}', n);
      const key = new Intl.PluralRules(lang).select(n);
      return (forms[key] ?? forms.other).replace('{n}', new Intl.NumberFormat(lang).format(n));
    }

    function fly(it, to, opacity, duration, after) {
      it.flying = true;
      const from = it.el.style.transform;
      it.el.classList.add('no-trans');
      it.el.style.transform = to;
      it.el.style.opacity = String(opacity);
      const anim = it.el.animate(
        [{ transform: from, opacity: 1 }, { transform: to, opacity }],
        { duration: calm.matches ? 1 : duration, easing: 'cubic-bezier(.3,.6,.35,1)' }
      );
      anim.finished.then(() => {
        it.flying = false;
        it.el.classList.remove('no-trans');
        after?.();
      }, () => { it.flying = false; it.el.classList.remove('no-trans'); });
    }
    function drop(it, startTransform, opacity = 0) {
      it.el.hidden = false;
      it.el.classList.add('no-trans');
      it.el.style.transform = startTransform;
      it.el.style.opacity = String(opacity);
      it.el.getBoundingClientRect();
      it.el.classList.remove('no-trans');
    }

    function next(fromX = 0, fromRot = 0) {
      if (order.length < 2) return snapBack();
      const it = items.get(order[0]);
      order.push(order.shift());
      fly(it, `translate3d(${-size.w * 1.32}px, ${-size.h * 0.04}px, 0) rotate(${-14 + fromRot * 0.2}deg)`, 0, 380, () => {
        it.el.classList.add('no-trans');
        layout();
        it.el.getBoundingClientRect();
        it.el.classList.remove('no-trans');
      });
      layout();
    }
    function prev() {
      if (order.length < 2) return snapBack();
      const id = order.pop();
      order.unshift(id);
      const it = items.get(id);
      ensurePainted(it);
      it.el.style.zIndex = '60';
      drop(it, `translate3d(${size.w * 1.25}px, ${-size.h * 0.03}px, 0) rotate(14deg)`, calm.matches ? 0 : 1);
      layout();
    }
    function remove(fromY = 0) {
      if (!order.length) return;
      const it = items.get(order.shift());
      pending.push(it.id);
      const r = stage.getBoundingClientRect(), hostR = sparkles?.host.getBoundingClientRect();
      if (sparkles && hostR) sparkles.fx.burst(r.left - hostR.left + r.width / 2, r.top - hostR.top + Math.max(0, r.height * 0.18 + fromY * 0.5), SCENES[it.scene].palette);
      fly(it, `translate3d(0, ${-size.h * 1.35}px, 0) rotateX(32deg) rotate(-4deg) scale(.92)`, 0, 420, () => { it.el.hidden = true; });
      layout();
    }
    function undo() {
      if (!pending.length) return;
      const id = pending.pop();
      order.unshift(id);
      const it = items.get(id);
      ensurePainted(it);
      it.el.style.zIndex = '60';
      drop(it, `translate3d(0, ${-size.h * 1.1}px, 0) rotate(-7deg) scale(1.03)`, calm.matches ? 0 : 1);
      layout();
    }
    function restoreAll() {
      while (pending.length) {
        const id = pending.pop();
        order.unshift(id);
        const it = items.get(id);
        drop(it, `translate3d(0, ${-size.h * 1.1}px, 0) rotate(-7deg) scale(1.03)`, calm.matches ? 0 : 1);
      }
      layout();
    }
    function commit() {
      const gone = pending.splice(0);
      for (const id of gone) { items.get(id).el.remove(); items.delete(id); }
      const r = rng(Date.now() & 0xffff);
      while (order.length < 5) {
        const scene = SCENE_IDS[(r() * SCENE_IDS.length) | 0];
        const d = new Date(Date.UTC(2021 + ((r() * 5) | 0), (r() * 12) | 0, 1 + ((r() * 27) | 0)));
        const it = makeItem(scene, 100 + ((r() * 900) | 0), d.toISOString().slice(0, 10));
        order.push(it.id);
        if (order.length <= 3) { ensurePainted(it); drop(it, `translate3d(0, ${-size.h * 1.1}px, 0) rotate(-7deg)`, 0); }
      }
      layout();
    }
    function snapBack() {
      stage.classList.remove('is-dragging');
      cue.classList.remove('is-armed');
      layout();
    }

    /* Pointer gestures */
    stage.addEventListener('pointerdown', e => {
      if (!order.length || e.button > 0 || e.target.closest('button')) return;
      const it = items.get(order[0]);
      if (!e.target.closest('.print.is-front')) return;
      drag = { id: e.pointerId, it, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, axis: null, samples: [[performance.now(), e.clientX, e.clientY]] };
      stage.setPointerCapture(e.pointerId);
      stage.classList.add('is-dragging');
      it.el.getAnimations().forEach(a => a.cancel());
    });
    stage.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      drag.dx = e.clientX - drag.x0;
      drag.dy = e.clientY - drag.y0;
      drag.samples.push([performance.now(), e.clientX, e.clientY]);
      if (drag.samples.length > 6) drag.samples.shift();
      if (!drag.axis && Math.hypot(drag.dx, drag.dy) > 5) drag.axis = Math.abs(drag.dx) > Math.abs(drag.dy) ? 'x' : 'y';
      if (!drag.axis) return;
      const el = drag.it.el;
      if (drag.axis === 'x') {
        el.style.transform = `translate3d(${drag.dx}px, ${Math.abs(drag.dx) * 0.04}px, 0) rotate(${drag.dx / 26}deg)`;
      } else {
        const ty = drag.dy < 0 ? drag.dy : drag.dy * 0.22;
        const lift = clamp(-ty / 260, 0, 1);
        el.style.transform = `translate3d(${drag.dx * 0.12}px, ${ty}px, 0) rotateX(${clamp(-ty / 28, -6, 22)}deg) scale(${1 - lift * 0.04})`;
        cue.classList.toggle('is-armed', -ty > 110);
        stage.style.setProperty('--lift', lift.toFixed(3));
        const back = order[1] != null ? items.get(order[1]) : null;
        if (back) {
          const a = pose(1), b = pose(0), k = lift * 0.7;
          back.el.style.transform = tf({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), r: lerp(a.r, b.r, k), s: lerp(a.s, b.s, k) });
        }
      }
    });
    const endDrag = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      stage.classList.remove('is-dragging');
      stage.style.setProperty('--lift', '0');
      cue.classList.remove('is-armed');
      const [t0, x0, y0] = d.samples[0], [t1, x1, y1] = d.samples[d.samples.length - 1];
      const dt = Math.max(16, t1 - t0), vx = (x1 - x0) / dt, vy = (y1 - y0) / dt;
      if (e.type === 'pointercancel') return layout();
      if (d.axis === 'x') {
        if (d.dx < -60 || vx < -0.6) return next(d.dx, d.dx / 26);
        if (d.dx > 60 || vx > 0.6) return prev();
      } else if (d.axis === 'y') {
        const projected = d.dy + vy * 200;
        if (-d.dy > 110 || projected < -260) return remove(d.dy);
      }
      layout();
    };
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
    stage.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
      else if (e.key === 'ArrowUp' || e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(); }
      else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
    });
    prevBtn.onclick = prev;
    nextBtn.onclick = () => next();
    binBtn.onclick = () => remove();
    undoBtn.onclick = undo;
    pill.onclick = () => {
      if (!pending.length) return;
      dialog.querySelector('h3').textContent = plural(t.alertTitle, pending.length);
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else if (confirm(dialog.querySelector('h3').textContent)) commit(); else restoreAll();
    };
    dialog.addEventListener('close', () => {
      if (dialog.returnValue === 'delete') commit();
      else restoreAll();
      dialog.returnValue = '';
    });

    new ResizeObserver(() => { measure(); }).observe(stage);

    SCENE_IDS.forEach((scene, i) => order.push(makeItem(scene, i + 3, SCENES[scene].date).id));
    measure();
    layout();

    return {
      localize(strings, code) {
        t = strings; lang = code;
        items.forEach(caption);
        prevBtn.setAttribute('aria-label', t.deckPrev);
        nextBtn.setAttribute('aria-label', t.deckNext);
        binBtn.setAttribute('aria-label', t.deckMark);
        undoBtn.setAttribute('aria-label', t.deckUndo);
        undoBtn.title = t.deckUndo;
        cue.textContent = t.deckRelease;
        empty.textContent = t.deckAllDone;
        hint.textContent = coarse.matches ? t.deckHintTouch : t.deckHint;
        stage.setAttribute('aria-label', t.deckLabel);
        dialog.querySelector('p').textContent = t.alertBody;
        dialog.querySelector('[value=cancel]').textContent = t.alertCancel;
        dialog.querySelector('[value=delete]').textContent = t.alertDelete;
        layout();
      }
    };
  }

  /* ---------- Clean Up sweep: a little library gets scanned ---------- */
  const SWEEP_PLAN = [
    ['lake', 3], ['lake', 3, 'dup'], ['city', 5], ['meadow', 2], ['meadow', 2, 'dup'], ['meadow', 2, 'dup'],
    ['dunes', 4], ['coast', 1, 'blur'], ['aurora', 6], ['sunset', 8], ['sunset', 8, 'dup'], ['city', 9, 'blur'],
    ['coast', 4], ['lake', 11, 'blur'], ['aurora', 2], ['aurora', 2, 'dup'], ['dunes', 7], ['meadow', 5],
    ['sunset', 12, 'blur'], ['coast', 9], ['city', 3], ['city', 3, 'dup'], ['dunes', 10, 'blur'], ['lake', 6]
  ];

  const TAG_ICONS = {
    dup: '<rect x="4" y="7" width="12" height="13" rx="2.5"/><path d="M8 4h9.5A2.5 2.5 0 0 1 20 6.5V16"/>',
    blur: '<circle cx="12" cy="12" r="8.5"/><path d="m9.6 3.9 5.6 9.6M17.3 5.4l-5.6 9.6M20.4 12.6H9.3M14.4 20.1 8.8 10.5M6.7 18.6l5.6-9.6M3.6 11.4h11.1"/>'
  };

  function startSweep({ root, onStats }) {
    const grid = root.querySelector('.sweep-grid');
    const beam = root.querySelector('.sweep-beam');
    const replay = root.querySelector('.sweep-replay');
    const r = rng(42);
    const tiles = SWEEP_PLAN.map(([scene, seed, kind], i) => {
      const el = document.createElement('div');
      el.className = `tile${kind ? ` is-${kind}` : ''}`;
      el.innerHTML = '<canvas aria-hidden="true"></canvas>' + (kind ? `<span class="tile-tag"><svg viewBox="0 0 24 24" aria-hidden="true">${TAG_ICONS[kind]}</svg><span></span></span>` : '');
      grid.append(el);
      const mb = 1.8 + r() * 3.2;
      return { el, scene, seed, kind, mb, i, origin: null };
    });
    tiles.forEach((tile, i) => {
      if (tile.kind === 'dup') {
        let j = i - 1;
        while (tiles[j].kind === 'dup') j--;
        tile.origin = tiles[j];
      }
    });
    let painted = false, running = false, t = null, played = false;

    function paintAll() {
      if (painted) return;
      painted = true;
      const box = tiles[0].el.getBoundingClientRect();
      const w = Math.max(90, Math.round(box.width)), h = Math.round(w * 4 / 3);
      const cache = new Map();
      for (const tile of tiles) {
        const key = `${tile.scene}:${tile.seed}`;
        if (!cache.has(key)) cache.set(key, paint(document.createElement('canvas'), tile.scene, { w, h, seed: tile.seed, noise: 5 }));
        const src = cache.get(key), cv = tile.el.querySelector('canvas');
        cv.width = src.width; cv.height = src.height;
        const c = cv.getContext('2d', { willReadFrequently: true });
        if (tile.kind === 'dup') {
          const z = 0.012 + (tile.i % 3) * 0.008;
          c.drawImage(src, -src.width * z, -src.height * z, src.width * (1 + 2 * z), src.height * (1 + 2 * z));
        } else c.drawImage(src, 0, 0);
        if (tile.kind === 'blur') tile.i % 2 ? boxBlur(cv, src.width * 0.03, 0, 3) : boxBlur(cv, src.width * 0.018, src.width * 0.018, 3);
      }
    }
    function stats() {
      const dups = tiles.filter(x => x.kind === 'dup');
      const blurs = tiles.filter(x => x.kind === 'blur');
      const groups = new Set(dups.map(x => x.origin)).size;
      const mb = [...dups, ...blurs].reduce((s, x) => s + x.mb, 0);
      return { groups, dupCount: dups.length, blurCount: blurs.length, mb };
    }
    function reset() {
      root.classList.remove('is-scanning', 'is-tagged', 'is-collapsed');
      tiles.forEach(x => {
        x.el.getAnimations().forEach(a => a.cancel());
        x.el.hidden = false;
        x.el.style.transform = '';
        x.el.style.opacity = '';
      });
      onStats?.(null);
    }
    async function play() {
      if (running) return;
      running = true;
      played = true;
      paintAll();
      reset();
      const gw = grid.getBoundingClientRect();
      tiles.forEach(x => {
        const b = x.el.getBoundingClientRect();
        x.el.style.setProperty('--scan-delay', `${Math.round(((b.left + b.width / 2 - gw.left) / gw.width) * 1500)}ms`);
      });
      root.classList.add('is-scanning');
      if (!calm.matches) {
        root.classList.add('is-tagged');
        await beam.animate(
          [{ transform: 'translateX(-100%)', opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.92 }, { transform: `translateX(${gw.width}px)`, opacity: 0 }],
          { duration: 1700, easing: 'cubic-bezier(.45,.05,.4,1)' }
        ).finished.catch(() => {});
        await root.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 650 }).finished.catch(() => {});
      } else root.classList.add('is-tagged');
      const leaving = tiles.filter(x => x.kind);
      const rects = new Map(tiles.map(x => [x, x.el.getBoundingClientRect()]));
      const anims = leaving.map(x => {
        const from = rects.get(x);
        if (x.kind === 'dup') {
          const to = rects.get(x.origin);
          return x.el.animate(
            [{ transform: 'none', opacity: 1 }, { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(.7) rotate(-6deg)`, opacity: 0 }],
            { duration: calm.matches ? 1 : 620, easing: EASE_DECK, fill: 'forwards' }
          );
        }
        return x.el.animate(
          [{ transform: 'none', opacity: 1, filter: 'none' }, { transform: 'scale(.6) translateY(-16px)', opacity: 0, filter: 'blur(6px)' }],
          { duration: calm.matches ? 1 : 520, easing: 'cubic-bezier(.3,.6,.35,1)', fill: 'forwards' }
        );
      });
      await Promise.all(anims.map(a => a.finished.catch(() => {})));
      const keep = tiles.filter(x => !x.kind);
      const before = new Map(keep.map(x => [x, x.el.getBoundingClientRect()]));
      leaving.forEach(x => { x.el.hidden = true; x.el.getAnimations().forEach(a => a.cancel()); });
      root.classList.add('is-collapsed');
      if (!calm.matches) {
        keep.forEach(x => {
          const a = before.get(x), b = x.el.getBoundingClientRect();
          const dx = a.left - b.left, dy = a.top - b.top;
          if (dx || dy) x.el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 560, easing: EASE_DECK });
        });
      }
      onStats?.(stats());
      running = false;
    }
    replay.onclick = play;
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting && !played) { play(); io.disconnect(); }
      }
    }, { threshold: 0.45 });
    io.observe(grid);
    const pre = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { paintAll(); pre.disconnect(); }
    }, { rootMargin: '600px 0px' });
    pre.observe(grid);

    return {
      localize(strings) {
        t = strings;
        tiles.forEach(x => { if (x.kind) x.el.querySelector('.tile-tag span').textContent = x.kind === 'dup' ? t.sweepTagDup : t.sweepTagBlur; });
        replay.setAttribute('aria-label', t.sweepReplay);
        replay.querySelector('span').textContent = t.sweepReplay;
        if (root.classList.contains('is-collapsed')) onStats?.(stats());
      }
    };
  }

  /* ---------- Duplicate lab: perceptual hashes, live ---------- */
  function startDupLab({ root }) {
    const cvA = root.querySelector('.lab-print.a canvas');
    const cvB = root.querySelector('.lab-print.b canvas');
    const seg = [...root.querySelectorAll('[data-variant]')];
    const bitsA = root.querySelector('.bits.a'), bitsB = root.querySelector('.bits.b'), bitsX = root.querySelector('.bits.x');
    const stageEls = [...root.querySelectorAll('.stage')];
    const verdict = root.querySelector('.dup-verdict');
    const metaA = root.querySelector('.lab-print.a small'), metaB = root.querySelector('.lab-print.b small');
    const keepA = root.querySelector('.lab-print.a'), keepB = root.querySelector('.lab-print.b');
    const shuffleBtn = root.querySelector('.lab-shuffle');
    const SCENE_LIST = ['lake', 'coast', 'city', 'meadow', 'aurora'];
    const META = {
      recompressed: [4032, 3024, 1.1],
      downscaled: [1008, 756, 0.4],
      burst: [4032, 3024, 3.1],
      blurred: [4032, 3024, 2.6]
    };
    let sceneIdx = 0, variant = 'recompressed', token = 0, original = null, result = null, t = null, lang = 'en';

    for (const el of [bitsA, bitsB, bitsX]) el.innerHTML = Array.from({ length: 64 }, (_, i) => `<i style="--i:${i}"></i>`).join('');

    function makeOriginal() {
      original = paint(document.createElement('canvas'), SCENE_LIST[sceneIdx], { w: 320, h: 240, seed: 21 + sceneIdx * 5, scale: 2 });
      cvA.width = original.width; cvA.height = original.height;
      cvA.getContext('2d').drawImage(original, 0, 0);
    }
    async function makeVariant(v) {
      const out = document.createElement('canvas');
      out.width = original.width; out.height = original.height;
      const c = out.getContext('2d', { willReadFrequently: true });
      c.imageSmoothingQuality = 'high';
      if (v === 'recompressed') {
        const img = new Image();
        img.src = original.toDataURL('image/jpeg', 0.3);
        await img.decode();
        c.drawImage(img, 0, 0);
      } else if (v === 'downscaled') {
        // A genuinely smaller file: analyzed at its own size, shown scaled up.
        const half = document.createElement('canvas');
        half.width = original.width / 2; half.height = original.height / 2;
        const hc = half.getContext('2d');
        hc.imageSmoothingQuality = 'high';
        hc.drawImage(original, 0, 0, half.width, half.height);
        out.width = original.width / 4; out.height = original.height / 4;
        const sc = out.getContext('2d', { willReadFrequently: true });
        sc.imageSmoothingQuality = 'high';
        sc.drawImage(half, 0, 0, out.width, out.height);
      } else if (v === 'burst') {
        c.drawImage(original, -out.width * 0.03, -out.height * 0.012, out.width * 1.035, out.height * 1.035);
      } else {
        c.drawImage(original, 0, 0);
        boxBlur(out, 3, 3, 3);
      }
      return out;
    }
    function compare(A, B) {
      const pd = hamming(A.p, B.p), dd = hamming(A.d, B.d);
      const c32 = corr(A.g32, B.g32), c64 = corr(A.g64, B.g64);
      const ratio = Math.max(A.sh.sharpest, B.sh.sharpest) / Math.max(1e-6, Math.min(A.sh.sharpest, B.sh.sharpest));
      const stages = [
        { pass: pd <= 4 && dd <= 6, value: { pd, dd } },
        { pass: c32 >= 0.995 && c64 >= 0.99, value: { c32, c64 } },
        { pass: ratio <= 1.8, value: { ratio } }
      ];
      let failed = false;
      for (const s of stages) { s.state = failed ? 'skip' : s.pass ? 'pass' : 'fail'; if (!s.pass) failed = true; }
      return { A, B, stages, duplicate: !failed };
    }
    function render() {
      if (!result || !t) return;
      const nf = d => new Intl.NumberFormat(lang, { minimumFractionDigits: d, maximumFractionDigits: d });
      const [s1, s2, s3] = result.stages;
      const vals = [
        `pHash ${s1.value.pd} · dHash ${s1.value.dd}`,
        `${nf(3).format(s2.value.c32)} · ${nf(3).format(s2.value.c64)}`,
        `${nf(2).format(s3.value.ratio)}×`
      ];
      const rules = ['≤ 4 · ≤ 6', `≥ ${nf(3).format(0.995)} · ≥ ${nf(2).format(0.99)}`, `≤ ${nf(1).format(1.8)}×`];
      stageEls.forEach((el, i) => {
        const s = result.stages[i];
        el.dataset.state = s.state;
        el.querySelector('.stage-value').textContent = s.state === 'skip' ? t.dupSkipped : vals[i];
        el.querySelector('.stage-rule').textContent = rules[i];
        el.querySelector('.stage-state').setAttribute('aria-label', s.state === 'pass' ? t.dupPass : s.state === 'fail' ? t.dupFail : t.dupSkipped);
      });
      const paintBits = (el, bits, other) => [...el.children].forEach((cell, i) => {
        cell.className = other ? (bits[i] !== other[i] ? 'diff' : '') : bits[i] ? 'on' : '';
      });
      paintBits(bitsA, result.A.d);
      paintBits(bitsB, result.B.d);
      paintBits(bitsX, result.A.d, result.B.d);
      root.querySelector('.bits-caption').textContent = t.dupBitsCaption.replace('{n}', hamming(result.A.d, result.B.d));
      verdict.textContent = result.duplicate ? t.dupVerdictSame : t.dupVerdictDiff;
      verdict.dataset.state = result.duplicate ? 'dup' : 'unique';
      const fmtMeta = ([w, h, mb]) => t.dupMeta
        .replace('{w}', new Intl.NumberFormat(lang).format(w))
        .replace('{h}', new Intl.NumberFormat(lang).format(h))
        .replace('{size}', new Intl.NumberFormat(lang, { style: 'unit', unit: 'megabyte', maximumFractionDigits: 1 }).format(mb));
      metaA.textContent = fmtMeta([4032, 3024, 3.2]);
      metaB.textContent = fmtMeta(META[variant]);
      keepA.classList.toggle('is-kept', result.duplicate);
      keepB.classList.toggle('is-dropped', result.duplicate);
    }
    async function run() {
      const my = ++token;
      root.classList.remove('is-computed');
      const cand = await makeVariant(variant);
      if (my !== token) return;
      cvB.width = original.width; cvB.height = original.height;
      const bc = cvB.getContext('2d');
      bc.imageSmoothingQuality = 'high';
      bc.drawImage(cand, 0, 0, cvB.width, cvB.height);
      result = compare(analyze(original), analyze(cand));
      render();
      root.getBoundingClientRect();
      root.classList.add('is-computed');
    }
    seg.forEach(btn => {
      btn.onclick = () => {
        variant = btn.dataset.variant;
        seg.forEach(b => b.setAttribute('aria-checked', String(b === btn)));
        run();
      };
    });
    shuffleBtn.onclick = () => { sceneIdx = (sceneIdx + 1) % SCENE_LIST.length; makeOriginal(); run(); };

    let started = false;
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting) && !started) { started = true; makeOriginal(); run(); io.disconnect(); }
    }, { rootMargin: '300px 0px' });
    io.observe(root);

    return {
      localize(strings, code) {
        t = strings; lang = code;
        seg.forEach((btn, i) => { btn.textContent = t.dupVariants[i]; });
        root.querySelector('.lab-print.a b').textContent = t.dupOriginal;
        root.querySelector('.lab-print.b b').textContent = t.dupCandidate;
        stageEls.forEach((el, i) => { el.querySelector('.stage-name').textContent = t.dupStages[i]; });
        root.querySelectorAll('.bits-label').forEach((el, i) => { el.textContent = t.dupBitsLabels[i]; });
        shuffleBtn.querySelector('span').textContent = t.labShuffle;
        render();
      }
    };
  }

  /* ---------- Blur lab: Laplacian variance & direction, live ---------- */
  // Demo thresholds, tuned for the sample scenes at a 160 × 120 analysis size.
  // Camera shake: detail survives in one direction only. Out of focus: little detail anywhere.
  const BLUR_RULES = { whole: 300, tile: 600, direction: 3, motionDetail: 50 };

  function startBlurLab({ root }) {
    const view = root.querySelector('canvas.view');
    const tilesEl = root.querySelector('.focus-tiles');
    const range = root.querySelector('input[type=range]');
    const modes = [...root.querySelectorAll('[data-mode]')];
    const chip = root.querySelector('.verdict-chip');
    const meterWhole = root.querySelector('.meter.whole');
    const meterTile = root.querySelector('.meter.tile');
    const meterDir = root.querySelector('.meter.dir');
    const shuffleBtn = root.querySelector('.lab-shuffle');
    const SCENE_LIST = ['city', 'meadow'];
    let base = null, mode = 'focus', raf = 0, sceneIdx = 0, last = null, t = null, lang = 'en';
    tilesEl.innerHTML = Array.from({ length: 16 }, () => '<i></i>').join('');
    const tileEls = [...tilesEl.children];

    function rebuild() {
      const cv = paint(document.createElement('canvas'), SCENE_LIST[sceneIdx], { w: 320, h: 240, seed: 31 + sceneIdx * 3, scale: 2 });
      view.width = cv.width; view.height = cv.height;
      base = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, cv.width, cv.height);
      schedule();
    }
    function schedule() { if (!raf) raf = requestAnimationFrame(apply); }
    const score = v => clamp(Math.round((Math.log10(Math.max(1, v)) - 0.6) / (3.4 - 0.6) * 100), 0, 100);
    function apply() {
      raf = 0;
      if (!base) return;
      const amount = Number(range.value) / 100;
      const vc = view.getContext('2d', { willReadFrequently: true });
      if (mode === 'focus') {
        const img = new ImageData(new Uint8ClampedArray(base.data), base.width, base.height);
        const rr = Math.round(amount * 11);
        blurData(img.data, img.width, img.height, rr, rr, 3);
        vc.putImageData(img, 0, 0);
      } else {
        // Camera shake: a horizontal streak.
        const img = new ImageData(new Uint8ClampedArray(base.data), base.width, base.height);
        blurData(img.data, img.width, img.height, Math.round(amount * 20), 0, 3);
        vc.putImageData(img, 0, 0);
      }
      const s = sharpness(grayAt(view, 160, 120), 160, 120);
      const motion = s.direction > BLUR_RULES.direction && s.whole > BLUR_RULES.motionDetail;
      const oof = s.whole < BLUR_RULES.whole && s.sharpest < BLUR_RULES.tile;
      last = { s, verdict: motion ? 'motion' : oof ? 'focus' : 'sharp', amount };
      render();
    }
    function render() {
      if (!last || !t) return;
      const { s, verdict } = last;
      chip.dataset.state = verdict;
      chip.textContent = verdict === 'motion' ? t.blurPossibly : verdict === 'focus' ? t.blurOutOfFocus : t.blurSharp;
      const maxTile = Math.max(...s.tiles);
      tileEls.forEach((el, i) => {
        el.style.setProperty('--v', (score(s.tiles[i]) / 100).toFixed(3));
        el.classList.toggle('is-peak', s.tiles[i] === maxTile);
      });
      const set = (m, value, pct) => {
        m.style.setProperty('--p', `${pct}%`);
        m.querySelector('output').textContent = value;
      };
      const nf = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 });
      set(meterWhole, new Intl.NumberFormat(lang).format(score(s.whole)), score(s.whole));
      set(meterTile, new Intl.NumberFormat(lang).format(score(s.sharpest)), score(s.sharpest));
      set(meterDir, `${nf.format(s.direction)}×`, clamp((s.direction - 1) / 5 * 100, 0, 100));
      range.setAttribute('aria-valuetext', `${range.value}% · ${chip.textContent}`);
    }
    range.addEventListener('input', schedule);
    modes.forEach(btn => {
      btn.onclick = () => {
        mode = btn.dataset.mode;
        modes.forEach(b => b.setAttribute('aria-checked', String(b === btn)));
        schedule();
      };
    });
    shuffleBtn.onclick = () => { sceneIdx = (sceneIdx + 1) % SCENE_LIST.length; rebuild(); };

    let started = false;
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting) && !started) { started = true; rebuild(); io.disconnect(); }
    }, { rootMargin: '300px 0px' });
    io.observe(root);

    const api = {
      localize(strings, code) {
        t = strings; lang = code;
        modes.forEach((btn, i) => { btn.textContent = t.blurModes[i]; });
        root.querySelector('.range-label span').textContent = t.blurAmount;
        range.setAttribute('aria-label', t.blurAmount);
        meterWhole.querySelector('span').textContent = t.blurMeters[0];
        meterTile.querySelector('span').textContent = t.blurMeters[1];
        meterDir.querySelector('span').textContent = t.blurMeters[2];
        shuffleBtn.querySelector('span').textContent = t.labShuffle;
        render();
      }
    };
    return api;
  }

  /* ---------- Places: offline lookup rings ---------- */
  function startPlaces({ root, languages }) {
    const zones = [...root.querySelectorAll('[data-zone]')];
    const pin = root.querySelector('.ring-pin');
    const placeEl = root.querySelector('.place-card b');
    const dateEl = root.querySelector('.place-card span');
    const chips = root.querySelector('.place-langs');
    const PIN = [[150, 118], [214, 70], [282, 232]];
    let zone = 0, timer = 0, auto = true, t = null, lang = 'en', langIdx = 0;
    const codes = Object.keys(languages);

    function show(z, userPicked = false) {
      zone = z;
      if (userPicked) { auto = false; stop(); }
      root.dataset.zone = String(z);
      zones.forEach(el => el.setAttribute('aria-pressed', String(Number(el.dataset.zone) === z)));
      pin.style.transform = `translate(${PIN[z][0]}px, ${PIN[z][1]}px)`;
      if (!t) return;
      const text = z === 0 ? t.places.nearCity : z === 1 ? t.places.region : '';
      swap(placeEl, text);
      placeEl.hidden = !text;
    }
    function swap(el, text) {
      if (el.textContent === text) return;
      el.textContent = text;
      if (!calm.matches) el.animate([{ opacity: 0, filter: 'blur(6px)', transform: 'translateY(6px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
    function tickLangs() {
      langIdx = (langIdx + 1) % codes.length;
      renderLangs();
    }
    function renderLangs() {
      [...chips.children].forEach((li, i) => li.classList.toggle('is-on', i === langIdx));
    }
    function step() {
      show((zone + 1) % 3);
      tickLangs();
    }
    function start() { if (auto && !timer && !calm.matches) timer = setInterval(step, 2600); }
    function stop() { clearInterval(timer); timer = 0; }
    zones.forEach(el => { el.onclick = () => show(Number(el.dataset.zone), true); });
    let inView = false;
    const io = new IntersectionObserver(entries => {
      inView = entries[entries.length - 1].isIntersecting;
      inView ? start() : stop();
    }, { threshold: 0.2 });
    io.observe(root);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : inView && start()));

    return {
      localize(strings, code) {
        t = strings; lang = code;
        langIdx = Math.max(0, codes.indexOf(code));
        chips.innerHTML = codes.map(c => `<li lang="${c}"><small>${languages[c].native}</small><b>${languages[c].places.region}</b></li>`).join('');
        renderLangs();
        dateEl.textContent = new Intl.DateTimeFormat(lang, { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date('2023-08-05T12:00:00'));
        zones.forEach((el, i) => el.setAttribute('aria-label', t.ringLabels[i][0]));
        placeEl.textContent = '';
        show(zone);
      }
    };
  }

  window.Prints = { SCENES, SCENE_IDS, paint, startSparkles, startDeck, startSweep, startDupLab, startBlurLab, startPlaces };
})();
