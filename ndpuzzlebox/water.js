// 宣传页里可以直接玩的水排序。规则与 App 一致：只能倒在空管或同色上，每管 4 格。
// 液面按试管倾斜角实时计算体积，所以倾斜时液面始终保持水平。
function startWater({ root, canvas, pad, onChange, onSolve }) {
  // 每一关都用搜索验证过可解，最短步数依次为 5、9、9、13。
  const LEVELS = ['1022,2000,2111,,', '0313,1130,3222,0021,,', '3231,3300,2211,2100,,', '1232,3020,0110,1323,,'];
  const COLORS = [['#ff3b5c', '#ff7d92'], ['#ffd026', '#ffe680'], ['#28cc6e', '#7fe9ac'], ['#9b4dff', '#c597ff']];
  const ctx = canvas.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  let level = 0, tubes = [], shown = [], history = [], selected = -1, pour = null, solved = false;
  let W = 0, H = 0, tube = {}, frame = 0, last = 0, visible = false;
  let lifts = [], waves = [], sparks = [], drops = [];

  const full = t => t.length === 4 && t.every(c => c === t[0]);
  const blend = (a, b, k) => a + (b - a) * k;
  const smooth = k => k * k * (3 - 2 * k);

  function load(index) {
    level = index % LEVELS.length;
    tubes = LEVELS[level].split(',').map(s => [...s].map(Number));
    history = []; selected = -1; pour = null; solved = false; sparks = []; drops = [];
    lifts = tubes.map(() => 0); waves = tubes.map(() => 1);
    pad.replaceChildren(...tubes.map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.onclick = () => tap(i);
      return b;
    }));
    settle(); resize(); notify();
  }
  const settle = () => { shown = tubes.map(t => t.map(c => ({ c, v: 1 }))); pour = null; };
  function notify() { onChange({ canUndo: history.length > 0 && !solved, solved, selected, tubes }); wake(); }

  function tap(i) {
    if (solved) return;
    if (pour) {                               // 上一次倒水还没放完时，直接跳到结果，不锁操作
      const { to, landed } = pour;
      settle();
      if (!landed) finish(to);
      if (solved) return;
    }
    if (selected < 0) { if (tubes[i].length && !full(tubes[i])) selected = i; return notify(); }
    if (selected === i) { selected = -1; return notify(); }
    const a = tubes[selected], b = tubes[i], color = a.at(-1);
    if (b.length > 3 || (b.length && b.at(-1) !== color)) { selected = b.length && !full(b) ? i : -1; return notify(); }
    let n = 0; while (n < a.length && a[a.length - 1 - n] === color) n++;
    n = Math.min(n, 4 - b.length);
    history.push(tubes.map(t => [...t]));
    const from = selected; selected = -1;
    a.splice(-n); b.push(...Array(n).fill(color));
    if (calm.matches) { settle(); finish(i); } else {
      pour = { from, to: i, color, n, t: 0, done: 0, side: slot(from).x < slot(i).x ? 1 : -1, lift: lifts[from] };
      if (from > i && slot(from).x === slot(i).x) pour.side = -1;
      lifts[from] = 0;
    }
    notify();
  }
  function finish(i) {
    if (full(tubes[i])) burst(slot(i).x, slot(i).y + tube.h * .5, 14, COLORS[tubes[i][0]]);
    if (tubes.every(t => !t.length || full(t))) {
      solved = true;
      if (!calm.matches) for (let k = 0; k < tubes.length; k++) burst(slot(k).x, slot(k).y, 26, ['#ffd026', '#ff7d92', '#7fe9ac', '#c597ff', '#ffffff']);
      onSolve();
    }
    notify();
  }
  function undo() { if (history.length && !solved) { tubes = history.pop(); selected = -1; settle(); notify(); } }

  /* ---------- 几何 ---------- */
  const slot = i => ({ x: (i + .5) * W / tubes.length, y: tube.top });
  function resize() {
    const box = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    if (!box.width) return;
    W = box.width;
    const w = Math.min(68, W / 6 * .7), h = w * 3.55;
    tube = { w, h, head: h * .14, top: w * 1.95 };
    H = Math.round(tube.top + h + w * .35);
    canvas.style.height = H + 'px'; canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pad.style.gridTemplateColumns = `repeat(${tubes.length}, 1fr)`;
    const r = w / 2; tube.shape = [[-r, 0], [-r, h - r]];
    for (let k = 1; k < 12; k++) { const a = Math.PI - k / 12 * Math.PI; tube.shape.push([Math.cos(a) * r, h - r + Math.sin(a) * r]); }
    tube.shape.push([r, h - r], [r, 0]);
    tube.unit = below(tube.shape, tube.head) / 4;
    wake();
  }
  // 多边形在水平线 y 以下部分的面积
  function below(poly, y) {
    let area = 0, px, py, fx, fy, started = false;
    const add = (x, yy) => { if (!started) { fx = px = x; fy = py = yy; started = true; } else { area += px * yy - x * py; px = x; py = yy; } };
    for (let i = 0; i < poly.length; i++) {
      const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % poly.length], a = ay >= y, b = by >= y;
      if (a) add(ax, ay);
      if (a !== b) add(ax + (bx - ax) * (y - ay) / (by - ay), y);
    }
    return started ? Math.abs(area + px * fy - fx * py) / 2 : 0;
  }
  function level_(poly, volume) {
    let lo = Infinity, hi = -Infinity;
    for (const [, y] of poly) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
    if (volume <= 0) return hi;
    for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2; if (below(poly, m) > volume) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  // 绕倒水一侧的管口旋转
  function place(pivotX, pivotY, angle, side) {
    const c = Math.cos(angle * side), s = Math.sin(angle * side), r = tube.w / 2;
    return tube.shape.map(([x, y]) => { const u = x - side * r; return [pivotX + u * c - y * s, pivotY + u * s + y * c]; });
  }
  function tilt(volume) {
    let lo = 0, hi = 1.75;
    for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (level_(place(0, 0, m, 1), volume) > 0) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }

  /* ---------- 绘制 ---------- */
  function trace(poly) { ctx.beginPath(); poly.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); }
  function drawTube(poly, layers, opt) {
    let x0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    trace(poly); ctx.fillStyle = 'rgba(8,24,86,.34)'; ctx.fill();
    ctx.save(); trace(poly); ctx.clip();
    let sum = layers.reduce((s, l) => s + l.v, 0);
    for (let i = layers.length - 1; i >= 0; i--) {
      if (layers[i].v <= 0.001) { sum -= layers[i].v; continue; }
      const y = level_(poly, sum * tube.unit), [color, light] = COLORS[layers[i].c];
      const amp = (i === layers.length - 1 || layers[i + 1].c !== layers[i].c) ? Math.min(3.2, opt.wave * 3.2) : 0;
      ctx.beginPath(); ctx.moveTo(x0, y1 + 2);
      for (let x = x0; x <= x1 + 3; x += 3) ctx.lineTo(x, y + Math.sin(x * .12 + opt.time * 5) * amp + Math.sin(x * .05 - opt.time * 3) * amp * .6);
      ctx.lineTo(x1 + 3, y1 + 2); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
      if (i === layers.length - 1) { ctx.fillStyle = light; ctx.fillRect(x0, y + amp * .4, x1 - x0, 3); }
      sum -= layers[i].v;
    }
    ctx.restore();
    const n = poly.length, L = poly[0], LB = poly[1], R = poly[n - 1], RB = poly[n - 2];
    const along = (a, b, k) => [blend(a[0], b[0], k), blend(a[1], b[1], k)];
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // 玻璃高光
    const g0 = along(along(L, R, .2), along(LB, RB, .2), .12), g1 = along(along(L, R, .2), along(LB, RB, .2), .92);
    ctx.strokeStyle = 'rgba(255,255,255,.34)'; ctx.lineWidth = tube.w * .1; ctx.beginPath(); ctx.moveTo(...g0); ctx.lineTo(...g1); ctx.stroke();
    trace(poly); ctx.strokeStyle = opt.active ? '#ffe066' : 'rgba(235,246,255,.92)'; ctx.lineWidth = opt.active ? 3.5 : 2.5; ctx.stroke();
    const e0 = along(L, R, -.1), e1 = along(L, R, 1.1);
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(...e0); ctx.lineTo(...e1); ctx.stroke();
  }
  const upright = i => { const s = slot(i); return tube.shape.map(([x, y]) => [x + s.x, y + s.y - lifts[i]]); };

  function draw(time) {
    ctx.clearRect(0, 0, W, H);
    let front = null, stream = null;
    if (pour) {
      const p = pour, a = slot(p.from), b = slot(p.to), src = shown[p.from], r = tube.w / 2;
      const vol = src.reduce((s, l) => s + l.v, 0) * tube.unit;
      const homeX = a.x + p.side * r, homeY = a.y, lipX = b.x - p.side * tube.w * .06, lipY = b.y - tube.w * .78;
      const angle = p.phase === 1 ? tilt(vol) : tilt(p.phase === 0 ? vol : p.rest);
      const k = p.phase === 0 ? smooth(p.k) : p.phase === 1 ? 1 : 1 - smooth(p.k);
      const arc = Math.sin(k * Math.PI) * tube.w * .25;
      front = { poly: place(blend(homeX, lipX, k), blend(homeY - (p.phase === 0 ? p.lift : 0) * (1 - k), lipY, k) - arc, angle * k, p.side), layers: src, wave: .9 };
      if (p.phase === 1) stream = { x: lipX, y: lipY };
    }
    for (let i = 0; i < tubes.length; i++) {
      if (pour && pour.from === i) continue;
      const poly = upright(i);
      if (stream && pour.to === i) {
        const y = level_(poly, Math.max(.01, shown[i].reduce((s, l) => s + l.v, 0)) * tube.unit), w = Math.max(4, tube.w * .13);
        ctx.fillStyle = COLORS[pour.color][0];
        const head = Math.min(1, pour.k * 6), tail = Math.max(0, (pour.k - .9) * 10);
        const y0 = blend(stream.y, y, tail), y1 = blend(stream.y, y, head);
        ctx.beginPath(); ctx.roundRect(stream.x - w / 2, y0 - w * .4, w, Math.max(w, y1 - y0 + w), w / 2); ctx.fill();
        if (head === 1 && Math.random() < .5) drops.push({ x: stream.x, y, vx: (Math.random() - .5) * 90, vy: -60 - Math.random() * 90, life: .4, c: COLORS[pour.color][1], floor: y + 2 });
      }
      drawTube(poly, shown[i], { wave: waves[i], time, active: selected === i });
    }
    if (front) drawTube(front.poly, front.layers, { wave: front.wave, time, active: false });
    for (const d of drops) { ctx.fillStyle = d.c; ctx.beginPath(); ctx.arc(d.x, d.y, 2.2, 0, 7); ctx.fill(); }
    for (const s of sparks) {
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.r); ctx.globalAlpha = Math.min(1, s.life * 2); ctx.fillStyle = s.c;
      ctx.scale(1, Math.abs(Math.cos(s.r * 1.7)) * .8 + .2); ctx.fillRect(-s.s / 2, -s.s / 3, s.s, s.s * .66); ctx.restore();
    }
  }
  function burst(x, y, n, colors) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 90 + Math.random() * 260;
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 170, r: Math.random() * 6, vr: (Math.random() - .5) * 14, s: 6 + Math.random() * 6, life: 1 + Math.random() * .7, c: colors[i % colors.length] });
    }
  }
  function advance(dt) {
    lifts = lifts.map((v, i) => v + ((selected === i ? tube.w * .3 : 0) - v) * (1 - Math.exp(-dt * 16)));
    waves = waves.map((v, i) => Math.max(selected === i ? .5 : .12, v * Math.exp(-dt * 1.6)));
    for (const d of drops) { d.vy += 700 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.life -= dt; if (d.y > d.floor) d.life = 0; }
    for (const s of sparks) { s.vy += 560 * dt; s.vx *= 1 - dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.vr * dt; s.life -= dt; }
    drops = drops.filter(d => d.life > 0); sparks = sparks.filter(s => s.life > 0);
    if (!pour) return;
    const p = pour, OUT = .34, FLOW = .16 + .2 * p.n, BACK = .32;
    p.t += dt;
    if (p.t < OUT) { p.phase = 0; p.k = p.t / OUT; return; }
    const moved = Math.min(p.n, Math.max(0, (p.t - OUT) / FLOW) * p.n), delta = moved - p.done;
    if (delta > 0) {
      const src = shown[p.from], dst = shown[p.to]; let left = delta;
      while (left > 1e-6 && src.length) { const l = src.at(-1), q = Math.min(l.v, left); l.v -= q; left -= q; if (l.v < 1e-6) src.pop(); }
      const top = dst.at(-1); if (top && top.c === p.color) top.v += delta; else dst.push({ c: p.color, v: delta });
      p.done = moved; waves[p.to] = 1;
    }
    if (p.t < OUT + FLOW) { p.phase = 1; p.k = (p.t - OUT) / FLOW; return; }
    p.phase = 2; p.k = (p.t - OUT - FLOW) / BACK; p.rest = shown[p.from].reduce((s, l) => s + l.v, 0) * tube.unit;
    if (!p.landed) { p.landed = true; finish(p.to); }
    if (p.k >= 1 && pour) { const from = p.from; settle(); waves[from] = .9; }
  }
  function loop(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(.034, (now - last) / 1000); last = now;
    if (calm.matches) { lifts = lifts.map((_, i) => selected === i ? tube.w * .3 : 0); waves = waves.map(() => 0); sparks = []; draw(0); return; }
    advance(dt); if (pour && pour.phase === undefined) { pour.phase = 0; pour.k = 0; }
    draw(now / 1000);
    frame = requestAnimationFrame(loop);
  }
  function wake() { if (!frame && visible) { last = performance.now(); frame = requestAnimationFrame(loop); } }

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(root);
  new ResizeObserver(resize).observe(root);
  document.addEventListener('visibilitychange', wake);
  load(0);
  return { undo, restart: () => load(level), next: () => load(level + 1), refresh: notify };
}
