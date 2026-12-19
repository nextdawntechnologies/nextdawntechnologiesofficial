/* ==========================================================================
   ND SnoreRecorder — Nocturnal Acoustic Visuals & Interactive Lab Engine
   Zero external dependencies · High-DPI Canvas · Optional Web Audio synthesis
   ========================================================================== */

(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Gentle Web Audio Synthesizer (user-initiated only) ---------- */
  function createAcousticSynth() {
    let ctx = null;
    let enabled = false;
    let lastPulseAt = 0;

    function ensure() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }

    function playBreathPulse(strength = 0.5, isSnore = false) {
      if (!enabled) return;
      const ac = ensure();
      if (!ac) return;
      const now = ac.currentTime;
      if (now - lastPulseAt < 0.22) return;
      lastPulseAt = now;

      const dur = isSnore ? 0.52 : 0.34;
      const osc = ac.createOscillator();
      const osc2 = ac.createOscillator();
      const filter = ac.createBiquadFilter();
      const gain = ac.createGain();

      osc.type = isSnore ? 'sawtooth' : 'sine';
      osc2.type = 'triangle';
      const baseFreq = isSnore ? 92 + strength * 26 : 158 + strength * 24;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.84, now + dur);
      osc2.frequency.setValueAtTime(baseFreq * 1.5, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isSnore ? 340 : 480, now);
      filter.Q.value = isSnore ? 3.2 : 1.4;

      const peak = (isSnore ? 0.055 : 0.028) * Math.min(1, Math.max(0.25, strength));
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + dur * 0.24);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + dur + 0.04);
      osc2.stop(now + dur + 0.04);
    }

    return {
      isEnabled: () => enabled,
      toggle() {
        enabled = !enabled;
        if (enabled) ensure();
        return enabled;
      },
      pulse: playBreathPulse
    };
  }

  /* ---------- 1. Hero Nocturnal Acoustic Field Canvas ---------- */
  function startNightField(canvas, heroEl) {
    if (!canvas) return { setEnergy() {}, pulse() {} };
    const ctx = canvas.getContext('2d');
    if (!ctx) return { setEnergy() {}, pulse() {} };

    let w = 0, h = 0, dpr = 1;
    let visible = true;
    let raf = 0;
    let t = 0;
    let energy = 0.28;
    let targetEnergy = 0.28;
    const pointer = { x: 0.68, y: 0.48, active: false };
    const ripples = [];

    // Deterministic ambient dust motes
    const motes = Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 73.13) % 100) / 100,
      y: ((i * 41.77 + 13) % 100) / 100,
      r: 0.8 + (i % 4) * 0.55,
      s: 0.14 + (i % 5) * 0.07,
      p: i * 1.3
    }));

    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame();
    }

    function addRipple(nx, ny, boost = 1) {
      ripples.push({ x: nx, y: ny, r: 0.01, alpha: 0.42 * boost, speed: 0.28 + boost * 0.12 });
      if (ripples.length > 7) ripples.shift();
    }

    heroEl.addEventListener('pointermove', e => {
      const rect = heroEl.getBoundingClientRect();
      pointer.x = (e.clientX - rect.left) / Math.max(1, rect.width);
      pointer.y = (e.clientY - rect.top) / Math.max(1, rect.height);
      pointer.active = true;
    }, { passive: true });

    heroEl.addEventListener('pointerdown', e => {
      if (reducedMotion.matches) return;
      const rect = heroEl.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
      addRipple(nx, ny, 1.15);
    }, { passive: true });

    heroEl.addEventListener('pointerleave', () => { pointer.active = false; }, { passive: true });

    function drawFrame() {
      ctx.clearRect(0, 0, w, h);

      // Soft nocturnal studio glow: cool monochrome silver + subtle signal-red acoustic warmth
      const cx = w * (pointer.active ? 0.58 + (pointer.x - 0.5) * 0.28 : 0.68);
      const cy = h * (pointer.active ? 0.44 + (pointer.y - 0.5) * 0.22 : 0.46);
      const rad = Math.max(w, h) * (0.46 + energy * 0.16);
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      grad.addColorStop(0, `rgba(255, 80, 69, ${0.11 + energy * 0.12})`);
      grad.addColorStop(0.42, `rgba(220, 220, 224, ${0.06 + energy * 0.04})`);
      grad.addColorStop(1, 'rgba(5, 5, 5, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle secondary lower-left monochrome depth glow
      const g2 = ctx.createRadialGradient(w * 0.14, h * 0.86, 0, w * 0.14, h * 0.86, Math.max(w, h) * 0.45);
      g2.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
      g2.addColorStop(1, 'rgba(5, 5, 5, 0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);

      // Harmonic acoustic wave ribbons (monochrome silver + signal coral #FF5045)
      const layers = [
        { amp: 24, freq: 1.5, speed: 0.72, y: 0.54, alpha: 0.12, lw: 1.1, color: '229, 229, 229' },
        { amp: 34, freq: 2.1, speed: -0.58, y: 0.58, alpha: 0.18, lw: 1.4, color: '255, 80, 69' },
        { amp: 19, freq: 3.0, speed: 1.05, y: 0.62, alpha: 0.20, lw: 1.5, color: '255, 255, 255' },
        { amp: 42, freq: 1.2, speed: 0.42, y: 0.66, alpha: 0.11, lw: 1.0, color: '175, 175, 175' },
        { amp: 14, freq: 3.9, speed: -0.92, y: 0.50, alpha: 0.13, lw: 1.0, color: '255, 110, 100' }
      ];

      const steps = Math.max(48, Math.min(110, Math.round(w / 14)));
      for (const layer of layers) {
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = u * w;
          // Edge taper so waves fade gracefully into darkness
          const envelope = Math.sin(u * Math.PI);
          let y = h * layer.y;
          const wave =
            Math.sin(u * Math.PI * 2 * layer.freq + t * layer.speed) * 0.65 +
            Math.sin(u * Math.PI * 4.2 + t * layer.speed * 1.45) * 0.35;
          let ripplePull = 0;
          for (const rp of ripples) {
            const dist = Math.hypot(u - rp.x, layer.y - rp.y);
            const ring = Math.exp(-Math.pow((dist - rp.r) * 14, 2));
            ripplePull += ring * rp.alpha * 42 * Math.sin((dist - rp.r) * 32);
          }
          const pointerPull = pointer.active
            ? Math.exp(-Math.pow((u - pointer.x) * 4.5, 2)) * (pointer.y - layer.y) * 28
            : 0;
          y += wave * layer.amp * (0.65 + energy * 1.35) * envelope + ripplePull + pointerPull;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${layer.color}, ${layer.alpha + energy * 0.14})`;
        ctx.lineWidth = layer.lw;
        ctx.stroke();
      }

      // Expanding acoustic sonar ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        const rx = rp.x * w;
        const ry = rp.y * h;
        const radius = rp.r * Math.min(w, h) * 0.85;
        ctx.beginPath();
        ctx.arc(rx, ry, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 80, 69, ${rp.alpha})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        rp.r += rp.speed * 0.014;
        rp.alpha *= 0.968;
        if (rp.alpha < 0.008) ripples.splice(i, 1);
      }

      // Quiet nocturnal floating dust motes
      for (const m of motes) {
        const mx = ((m.x + Math.sin(t * 0.14 + m.p) * 0.016 + 1) % 1) * w;
        const my = ((m.y - t * m.s * 0.008 + 10) % 1) * h;
        const twinkle = 0.14 + 0.24 * (0.5 + 0.5 * Math.sin(t * 1.4 + m.p));
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(235, 235, 238, ${twinkle * (0.7 + energy * 0.55)})`;
        ctx.fill();
      }
    }

    let lastTime = 0;
    function tick(now) {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) { lastTime = now; return; }
      const dt = Math.min(0.05, (now - (lastTime || now)) / 1000);
      lastTime = now;
      t += dt;
      energy += (targetEnergy - energy) * Math.min(1, dt * 4.5);
      drawFrame();
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(entries => {
      visible = entries[0]?.isIntersecting ?? true;
    }, { threshold: 0.01 });
    io.observe(heroEl);

    resize();
    if (!reducedMotion.matches) {
      raf = requestAnimationFrame(tick);
    }

    return {
      setEnergy(val) { targetEnergy = Math.max(0.18, Math.min(1, val)); },
      pulse(nx = 0.72, ny = 0.48, boost = 1) {
        if (!reducedMotion.matches) addRipple(nx, ny, boost);
      },
      destroy() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); }
    };
  }

  /* ---------- 2. Interactive Bedside Recording Console ---------- */
  function startBedsideConsole({ canvas, onStateChange, field }) {
    const ctx = canvas.getContext('2d');
    const synth = createAcousticSynth();
    const BAR_COUNT = 56;
    const levels = new Float32Array(BAR_COUNT).fill(0.08);
    const peaks = new Float32Array(BAR_COUNT).fill(0.08);

    let running = false;
    let elapsed = 0;
    let detected = 0;
    let inSnoreBurst = false;
    let lastSnoreBucket = -1;
    let w = 0, h = 0, dpr = 1;
    let visible = true;
    let raf = 0;
    let phase = 0;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function formatClock(sec) {
      const s = Math.floor(sec);
      const hh = String(Math.floor(s / 3600)).padStart(2, '0');
      const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
      const ss = String(s % 60).padStart(2, '0');
      return `${hh}:${mm}:${ss}`;
    }

    function sampleAmbient(dt) {
      phase += dt;
      if (running) elapsed += dt;

      // Realistic rhythmic breathing + periodic snoring cadence during simulation
      const cycle = phase % 5.4;
      const snoreWindow = running && cycle > 2.3 && cycle < 3.9;
      const bucket = Math.floor(phase / 5.4);
      if (snoreWindow && !inSnoreBurst && bucket !== lastSnoreBucket) {
        inSnoreBurst = true;
        lastSnoreBucket = bucket;
        detected += 1;
        field?.pulse(0.72, 0.48, 1.05);
        synth.pulse(0.85, true);
        emit();
      } else if (!snoreWindow) {
        inSnoreBurst = false;
        if (running && Math.abs(cycle - 0.8) < dt * 1.2) {
          synth.pulse(0.35, false);
        }
      }

      const breath = 0.5 + 0.5 * Math.sin(phase * 1.45);
      const activeGain = running ? (snoreWindow ? 0.94 : 0.34) : 0.22;
      field?.setEnergy(running ? (snoreWindow ? 0.86 : 0.45) : 0.26);

      // Shift history slightly left-to-right for scrolling live audio feel
      for (let i = 0; i < BAR_COUNT; i++) {
        const u = i / (BAR_COUNT - 1);
        const centerShape = Math.sin(u * Math.PI);
        const harmonic =
          Math.sin(u * 11 - phase * (running ? 5.6 : 1.9)) * 0.48 +
          Math.sin(u * 23 + phase * (running ? 8.2 : 2.8)) * 0.32 +
          Math.cos(u * 5 - phase * 2.4) * 0.2;
        const raw = (0.14 + Math.abs(harmonic) * activeGain * (0.55 + breath * 0.45)) * (0.32 + centerShape * 0.78);
        const clamped = Math.max(0.06, Math.min(0.98, raw));
        levels[i] += (clamped - levels[i]) * Math.min(1, dt * (running ? 11 : 4.5));
        peaks[i] = Math.max(levels[i], peaks[i] - dt * 0.42);
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const mid = h / 2;
      const gap = w / BAR_COUNT;
      const barW = Math.max(2, Math.min(4.2, gap * 0.54));

      // Center baseline hair
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.fillRect(0, mid - 0.5, w, 1);

      for (let i = 0; i < BAR_COUNT; i++) {
        const u = i / (BAR_COUNT - 1);
        // Edge opacity matches DesignTokens.Waveform.edgeOpacity = 0.28
        const edgeFade = 0.28 + 0.72 * Math.sin(u * Math.PI);
        const barH = Math.max(4, levels[i] * (h - 16));
        const x = i * gap + (gap - barW) / 2;
        const y = mid - barH / 2;

        const highlight = running && inSnoreBurst && levels[i] > 0.44;
        ctx.fillStyle = highlight
          ? `rgba(255, 80, 69, ${0.96 * edgeFade})`
          : `rgba(187, 187, 187, ${(running ? 0.90 : 0.62) * edgeFade})`;

        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, barW / 2);
        ctx.fill();

        // Subtle luminous peak glint during active capture
        if (running && peaks[i] > 0.35) {
          const py = mid - (peaks[i] * (h - 16)) / 2 - 3;
          ctx.fillStyle = highlight
            ? `rgba(255, 130, 120, ${0.65 * edgeFade})`
            : `rgba(240, 240, 240, ${0.38 * edgeFade})`;
          ctx.fillRect(x, py, barW, 1.5);
        }
      }
    }

    function emit() {
      onStateChange({
        running,
        clock: formatClock(elapsed),
        detected,
        inSnoreBurst,
        audioOn: synth.isEnabled()
      });
    }

    let last = 0;
    let lastSec = -1;
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) { last = now; return; }
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      sampleAmbient(dt);
      draw();
      const s = Math.floor(elapsed);
      if (running && s !== lastSec) {
        lastSec = s;
        emit();
      }
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(entries => {
      visible = entries[0]?.isIntersecting ?? true;
    }, { threshold: 0.01 });
    io.observe(canvas);

    resize();
    sampleAmbient(0.02);
    draw();
    emit();
    if (!reducedMotion.matches) {
      raf = requestAnimationFrame(loop);
    }

    return {
      toggleRun() {
        running = !running;
        if (running) {
          elapsed = 0;
          detected = 0;
          lastSnoreBucket = -1;
          lastSec = -1;
          field?.pulse(0.72, 0.48, 1.25);
        }
        if (reducedMotion.matches) {
          sampleAmbient(0.4);
          draw();
        }
        emit();
      },
      toggleAudio() {
        synth.toggle();
        emit();
      },
      destroy() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); }
    };
  }

  /* ---------- 3. Interactive Night Report Timeline & Clip Inspector ---------- */
  function startNightLab({ timelineCanvas, clipCanvas, onUpdate }) {
    const tCtx = timelineCanvas.getContext('2d');
    const cCtx = clipCanvas.getContext('2d');
    const synth = createAcousticSynth();

    // Sample night: 23:15 to 07:05 (470 min total; 462 min effective; 8 min gap at 02:41-02:49)
    const TOTAL_SECONDS = 470 * 60;
    const EFFECTIVE_SECONDS = 462 * 60;
    const GAP_START = 206 / 470; // ~02:41
    const GAP_END = 214 / 470;   // ~02:49

    // 6 detected episodes matching languages.js labClipsMeta
    // (Scale episode durations slightly for realistic overnight totals: each clip represents an episode cluster)
    const episodes = [
      { id: 0, start: 0.070, end: 0.105, weightSec: 168, excluded: false, energy: 0.72 },
      { id: 1, start: 0.168, end: 0.218, weightSec: 254, excluded: false, energy: 0.90 },
      { id: 2, start: 0.270, end: 0.302, weightSec: 132, excluded: false, energy: 0.68 },
      { id: 3, start: 0.515, end: 0.576, weightSec: 318, excluded: false, energy: 0.96 },
      { id: 4, start: 0.714, end: 0.742, weightSec: 112, excluded: false, energy: 0.62 },
      { id: 5, start: 0.878, end: 0.922, weightSec: 216, excluded: false, energy: 0.82 }
    ];

    // Precompute deterministic 148-bar overnight waveform envelope
    const BARS = 148;
    const barSamples = Array.from({ length: BARS }, (_, i) => {
      const u = i / (BARS - 1);
      if (u >= GAP_START && u <= GAP_END) return 0;
      const ep = episodes.find(e => u >= e.start && u <= e.end);
      const noise = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
      if (ep) {
        const local = (u - ep.start) / (ep.end - ep.start);
        const bell = Math.sin(local * Math.PI);
        return Math.min(0.98, 0.36 + bell * ep.energy * 0.58 + noise * 0.16);
      }
      return 0.10 + noise * 0.18;
    });

    // Per-clip 64-bar detailed waveform
    const clipSamples = episodes.map((ep, idx) =>
      Array.from({ length: 64 }, (_, i) => {
        const u = i / 63;
        const contextFade = (u < 0.14 || u > 0.86) ? 0.36 : 1;
        const cadence = 0.5 + 0.5 * Math.sin(u * Math.PI * (5 + (idx % 3)) + idx);
        const micro = Math.abs(Math.sin((i + idx * 31) * 9.7)) * 0.28;
        return Math.min(0.96, (0.14 + cadence * ep.energy * 0.68 + micro) * contextFade);
      })
    );

    let selectedId = 0;
    let hoverU = null;
    let playing = false;
    let playProgress = 0.24;
    let raf = 0;
    let lastNow = 0;
    let lastAudioBeat = -1;

    function isDark() {
      return matchMedia('(prefers-color-scheme: dark)').matches;
    }

    function palette() {
      // Matches DesignTokens.swift: Accent (#292929 / #E5E5E5), Gap (#DADADA / #363636), Record (#FF5045)
      return isDark()
        ? {
            accent: '#E5E5E5',
            accentSoft: 'rgba(229, 229, 229, 0.14)',
            record: '#FF5045',
            muted: 'rgba(175, 175, 175, 0.34)',
            excluded: 'rgba(175, 175, 175, 0.62)',
            gap: '#363636',
            hatch: 'rgba(175, 175, 175, 0.45)',
            cursor: '#FF5045'
          }
        : {
            accent: '#292929',
            accentSoft: 'rgba(41, 41, 41, 0.10)',
            record: '#FF5045',
            muted: 'rgba(99, 99, 99, 0.28)',
            excluded: 'rgba(99, 99, 99, 0.56)',
            gap: '#DADADA',
            hatch: 'rgba(99, 99, 99, 0.42)',
            cursor: '#FF5045'
          };
    }

    function formatNightClock(u) {
      const startMinutes = 23 * 60 + 15;
      const totalMin = Math.round(startMinutes + u * 470) % (24 * 60);
      const hh = String(Math.floor(totalMin / 60)).padStart(2, '0');
      const mm = String(totalMin % 60).padStart(2, '0');
      return `${hh}:${mm}`;
    }

    function drawTimeline() {
      const rect = timelineCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      if (timelineCanvas.width !== Math.round(w * dpr) || timelineCanvas.height !== Math.round(h * dpr)) {
        timelineCanvas.width = Math.round(w * dpr);
        timelineCanvas.height = Math.round(h * dpr);
      }
      tCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      tCtx.clearRect(0, 0, w, h);

      const p = palette();
      const mid = h / 2;

      // Interruption gap region with diagonal hatch (matching iOS NightWaveform)
      const gx = GAP_START * w;
      const gw = (GAP_END - GAP_START) * w;
      tCtx.save();
      tCtx.fillStyle = p.gap;
      tCtx.beginPath();
      tCtx.roundRect(gx, 10, gw, h - 20, 6);
      tCtx.fill();
      tCtx.clip();
      tCtx.strokeStyle = p.hatch;
      tCtx.lineWidth = 1;
      for (let x = gx - h; x < gx + gw + h; x += 6) {
        tCtx.beginPath();
        tCtx.moveTo(x, h);
        tCtx.lineTo(x + h, 0);
        tCtx.stroke();
      }
      tCtx.restore();

      // Active selected episode halo pill
      const sel = episodes[selectedId];
      if (sel) {
        const sx = sel.start * w - 4;
        const sw = (sel.end - sel.start) * w + 8;
        tCtx.fillStyle = p.accentSoft;
        tCtx.beginPath();
        tCtx.roundRect(sx, 6, sw, h - 12, 10);
        tCtx.fill();
        if (sel.excluded) {
          tCtx.save();
          tCtx.setLineDash([4, 3]);
          tCtx.strokeStyle = p.excluded;
          tCtx.lineWidth = 1.4;
          tCtx.stroke();
          tCtx.restore();
        }
      }

      // Draw waveform bars
      const step = w / BARS;
      const barW = Math.max(1.6, Math.min(3.2, step * 0.6));
      for (let i = 0; i < BARS; i++) {
        const u = i / (BARS - 1);
        if (u >= GAP_START && u <= GAP_END) continue;
        const ep = episodes.find(e => u >= e.start && u <= e.end);
        const amp = barSamples[i];
        const barH = Math.max(4, amp * (h - 24));
        const x = i * step + (step - barW) / 2;
        const y = mid - barH / 2;

        if (ep && !ep.excluded) {
          tCtx.fillStyle = ep.id === selectedId ? p.record : p.accent;
        } else if (ep && ep.excluded) {
          tCtx.fillStyle = p.excluded;
        } else {
          tCtx.fillStyle = p.muted;
        }
        tCtx.beginPath();
        tCtx.roundRect(x, y, barW, barH, barW / 2);
        tCtx.fill();
      }

      // Dashed underline on excluded episodes
      for (const ep of episodes) {
        if (!ep.excluded) continue;
        tCtx.save();
        tCtx.setLineDash([3, 3]);
        tCtx.strokeStyle = p.excluded;
        tCtx.lineWidth = 1.5;
        tCtx.beginPath();
        tCtx.moveTo(ep.start * w, h - 7);
        tCtx.lineTo(ep.end * w, h - 7);
        tCtx.stroke();
        tCtx.restore();
      }

      // Magnetic hover / scrub playhead
      if (hoverU !== null) {
        const hx = hoverU * w;
        tCtx.strokeStyle = p.cursor;
        tCtx.globalAlpha = 0.65;
        tCtx.lineWidth = 1.5;
        tCtx.beginPath();
        tCtx.moveTo(hx, 4);
        tCtx.lineTo(hx, h - 4);
        tCtx.stroke();
        tCtx.globalAlpha = 1;
      }
    }

    function drawClip() {
      const rect = clipCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      if (clipCanvas.width !== Math.round(w * dpr) || clipCanvas.height !== Math.round(h * dpr)) {
        clipCanvas.width = Math.round(w * dpr);
        clipCanvas.height = Math.round(h * dpr);
      }
      cCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cCtx.clearRect(0, 0, w, h);

      const p = palette();
      const ep = episodes[selectedId];
      const samples = clipSamples[selectedId];
      const mid = h / 2;
      const step = w / samples.length;
      const barW = Math.max(2, Math.min(4, step * 0.56));

      for (let i = 0; i < samples.length; i++) {
        const u = i / (samples.length - 1);
        const passed = u <= playProgress;
        const barH = Math.max(4, samples[i] * (h - 14));
        const x = i * step + (step - barW) / 2;
        const y = mid - barH / 2;
        if (passed) {
          cCtx.fillStyle = ep.excluded ? p.excluded : p.accent;
        } else {
          cCtx.fillStyle = p.muted;
        }
        cCtx.beginPath();
        cCtx.roundRect(x, y, barW, barH, barW / 2);
        cCtx.fill();
      }

      // Playhead line
      const px = playProgress * w;
      cCtx.fillStyle = ep.excluded ? p.excluded : p.record;
      cCtx.fillRect(px - 1, 3, 2, h - 6);
    }

    function computeState() {
      const active = episodes.filter(e => !e.excluded);
      const snoreSec = active.reduce((sum, e) => sum + e.weightSec, 0);
      const ratio = snoreSec / EFFECTIVE_SECONDS;
      return {
        selectedId,
        episodes: episodes.map(e => ({ ...e })),
        snoreSec,
        ratio,
        activeCount: active.length,
        playing,
        playProgress,
        hoverTime: hoverU !== null ? formatNightClock(hoverU) : null,
        hoverU,
        audioOn: synth.isEnabled()
      };
    }

    function notify() {
      drawTimeline();
      drawClip();
      onUpdate(computeState());
    }

    function pickAt(u) {
      let best = episodes[0];
      let bestDist = Infinity;
      for (const ep of episodes) {
        const center = (ep.start + ep.end) / 2;
        const dist = u >= ep.start && u <= ep.end ? 0 : Math.abs(u - center);
        if (dist < bestDist) { bestDist = dist; best = ep; }
      }
      selectedId = best.id;
      playProgress = 0.08;
      playing = true;
      lastAudioBeat = -1;
      notify();
    }

    // Pointer interactions on full-night timeline
    timelineCanvas.addEventListener('pointermove', e => {
      const rect = timelineCanvas.getBoundingClientRect();
      hoverU = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
      drawTimeline();
      onUpdate(computeState());
    }, { passive: true });

    timelineCanvas.addEventListener('pointerleave', () => {
      hoverU = null;
      drawTimeline();
      onUpdate(computeState());
    }, { passive: true });

    timelineCanvas.addEventListener('pointerdown', e => {
      const rect = timelineCanvas.getBoundingClientRect();
      const u = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
      pickAt(u);
    });

    // Scrubbing on clip waveform canvas
    let scrubbing = false;
    function scrubClip(e) {
      const rect = clipCanvas.getBoundingClientRect();
      playProgress = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
      notify();
    }
    clipCanvas.addEventListener('pointerdown', e => {
      scrubbing = true;
      clipCanvas.setPointerCapture(e.pointerId);
      scrubClip(e);
    });
    clipCanvas.addEventListener('pointermove', e => {
      if (scrubbing) scrubClip(e);
    });
    clipCanvas.addEventListener('pointerup', () => { scrubbing = false; });

    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!playing || document.hidden) { lastNow = now; return; }
      const dt = Math.min(0.05, (now - (lastNow || now)) / 1000);
      lastNow = now;
      playProgress += dt / 6.5;
      if (playProgress >= 1) {
        playProgress = 0;
        playing = false;
        notify();
        return;
      }
      const beat = Math.floor(playProgress * 5);
      if (beat !== lastAudioBeat && beat > 0 && beat < 4) {
        lastAudioBeat = beat;
        const ep = episodes[selectedId];
        synth.pulse(ep.energy, !ep.excluded);
      }
      drawClip();
      onUpdate(computeState());
    }

    const ro = new ResizeObserver(() => { drawTimeline(); drawClip(); });
    ro.observe(timelineCanvas);
    ro.observe(clipCanvas);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      drawTimeline();
      drawClip();
    });

    raf = requestAnimationFrame(loop);
    notify();

    return {
      select(id) {
        selectedId = Math.max(0, Math.min(episodes.length - 1, id));
        playProgress = 0.12;
        lastAudioBeat = -1;
        notify();
      },
      prev() {
        if (selectedId > 0) { selectedId -= 1; playProgress = 0.12; lastAudioBeat = -1; notify(); }
      },
      next() {
        if (selectedId < episodes.length - 1) { selectedId += 1; playProgress = 0.12; lastAudioBeat = -1; notify(); }
      },
      togglePlay() {
        playing = !playing;
        if (playing && playProgress >= 0.96) playProgress = 0;
        notify();
      },
      toggleExclude() {
        episodes[selectedId].excluded = !episodes[selectedId].excluded;
        notify();
      },
      toggleAudio() {
        synth.toggle();
        notify();
      },
      redraw: notify,
      destroy() { cancelAnimationFrame(raf); ro.disconnect(); }
    };
  }

  window.Acoustics = { startNightField, startBedsideConsole, startNightLab };
})();
