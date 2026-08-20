/**
 * NebulaStudy — Black Hole Engine (Optimized)
 * Adaptive quality based on NSPerf tier, touch support for mobile,
 * visibility API pause, FPS limiter for low-end devices.
 */

(function () {
  'use strict';

  const canvas = document.getElementById('blackhole-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H, cx, cy;
  let mouseX = 0, mouseY = 0;
  let targetX = 0, targetY = 0;
  let animId;
  let time = 0;
  let paused = false;

  // ─── PERFORMANCE SETTINGS ─────────────────────────────────
  // Wait for NSPerf to be available (loaded before this script)
  const perf = window.NSPerf || {
    settings: {
      diskParticles: 400, starCount: 120, streamCount: 30,
      shadowBlur: false, hawkingMax: 20, jetEnabled: true,
      causticRings: false, gravLens: false, particleField: 15,
      targetFPS: 60,
    },
    tier: 'medium',
    isMobile: false,
    createFPSLimiter: (fps) => { const i=1000/fps; let l=0; return (n)=>{if(n-l>=i){l=n;return true;}return false;}; },
    onPause: () => {}, onResume: () => {},
  };

  const S = perf.settings;
  const shouldRender = perf.createFPSLimiter(S.targetFPS);

  // ─── RESIZE ──────────────────────────────────────────────
  function resize() {
    // HiDPI / Retina support
    const dpr = Math.min(window.devicePixelRatio || 1, perf.isLow ? 1 : 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.scale(dpr, dpr);
    cx = W / 2;
    cy = H / 2;
    if (targetX === 0 && targetY === 0) {
      targetX = cx; targetY = cy;
      mouseX = cx; mouseY = cy;
    }
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  });
  resize();

  // ─── POINTER TRACKING (Mouse + Touch) ────────────────────
  const LERP = perf.isMobile ? 0.08 : 0.04; // Faster on mobile (finger is direct)

  function setTarget(x, y) {
    targetX = x;
    targetY = y;
  }

  window.addEventListener('mousemove', (e) => {
    setTarget(e.clientX, e.clientY);
  }, { passive: true });

  // Touch support
  window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
      setTarget(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  window.addEventListener('touchstart', (e) => {
    if (e.touches.length > 0) {
      setTarget(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  function lerp(a, b, t) { return a + (b - a) * t; }

  // ─── ACCRETION DISK PARTICLES ─────────────────────────────
  const diskParticles = [];

  function createDiskParticle() {
    const angle = Math.random() * Math.PI * 2;
    const tilt = 0.22;
    const innerR = 55;
    const outerR = 160 + Math.random() * 80;
    const r = innerR + Math.pow(Math.random(), 0.7) * (outerR - innerR);
    const tempRatio = 1 - (r - innerR) / (outerR - innerR);
    const hue = 200 + tempRatio * 160;
    const sat = 60 + tempRatio * 40;
    const lit = 40 + tempRatio * 45;
    return {
      angle, r, tilt,
      speed: (0.004 + (innerR / r) * 0.018) * (Math.random() > 0.5 ? 1 : -1),
      size: 0.4 + Math.random() * 1.8,
      opacity: 0.1 + Math.random() * 0.85,
      hue, sat, lit,
      flicker: Math.random() * Math.PI * 2,
      flickerSpeed: 0.02 + Math.random() * 0.05,
      layer: Math.random() < 0.5 ? 'front' : 'back',
    };
  }

  for (let i = 0; i < S.diskParticles; i++) diskParticles.push(createDiskParticle());

  // ─── STAR PARTICLES ──────────────────────────────────────
  const stars = [];
  for (let i = 0; i < S.starCount; i++) {
    stars.push({
      x: Math.random() * 3000 - 1500,
      y: Math.random() * 2000 - 1000,
      size: 0.3 + Math.random() * 1.5,
      opacity: 0.1 + Math.random() * 0.9,
      twinkle: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.003 + Math.random() * 0.015,
      color: Math.random() < 0.1 ? '#ffd4a0' : Math.random() < 0.1 ? '#a0c8ff' : '#ffffff',
    });
  }

  // ─── GRAVITATIONAL STREAMS ──────────────────────────────
  const streams = [];
  for (let i = 0; i < S.streamCount; i++) streams.push(createStream());

  function createStream() {
    const angle = Math.random() * Math.PI * 2;
    const dist = 200 + Math.random() * 400;
    return {
      x: Math.cos(angle) * dist, y: Math.sin(angle) * dist,
      vx: 0, vy: 0, life: 0,
      maxLife: 60 + Math.random() * 120,
      size: 0.6 + Math.random() * 1.2,
      hue: 260 + Math.random() * 80,
    };
  }

  // ─── HAWKING RADIATION ────────────────────────────────────
  const hawkingParticles = [];

  function emitHawking() {
    if (hawkingParticles.length > S.hawkingMax) return;
    const angle = Math.random() * Math.PI * 2;
    hawkingParticles.push({
      x: mouseX + Math.cos(angle) * 48,
      y: mouseY + Math.sin(angle) * 48,
      vx: Math.cos(angle) * (0.3 + Math.random() * 0.8),
      vy: Math.sin(angle) * (0.3 + Math.random() * 0.8),
      life: 1, size: 0.5 + Math.random() * 1.5,
      hue: 180 + Math.random() * 120,
    });
  }

  // ─── JET SYSTEM ──────────────────────────────────────────
  const jetParticles = [];
  let jetActive = S.jetEnabled;
  let jetTime = 0;

  function emitJet() {
    if (!jetActive) return;
    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < 3; i++) {
        jetParticles.push({
          x: mouseX, y: mouseY + side * 50,
          vx: (Math.random() - 0.5) * 0.5,
          vy: side * (2 + Math.random() * 1.5),
          life: 1, size: 0.5 + Math.random() * 1.5,
          hue: 170 + Math.random() * 40,
          glow: Math.random() > 0.5,
        });
      }
    }
  }

  // ─── DRAW FUNCTIONS ──────────────────────────────────────

  function drawStars() {
    for (const s of stars) {
      s.twinkle += s.twinkleSpeed;
      const flicker = 0.7 + 0.3 * Math.sin(s.twinkle);
      const sx = s.x + W / 2;
      const sy = s.y + H / 2;
      if (sx < -10 || sx > W + 10 || sy < -10 || sy > H + 10) continue;
      ctx.save();
      ctx.globalAlpha = s.opacity * flicker;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(sx, sy, s.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawBlackHoleCore() {
    const bx = mouseX;
    const by = mouseY;
    const eventHorizon = 45;

    // Outer glow (skip shadow on low)
    if (!perf.isLow) {
      const outerGlow = ctx.createRadialGradient(bx, by, eventHorizon, bx, by, 280);
      outerGlow.addColorStop(0, 'rgba(80,0,120,0.18)');
      outerGlow.addColorStop(0.3, 'rgba(30,0,80,0.10)');
      outerGlow.addColorStop(0.7, 'rgba(0,0,30,0.04)');
      outerGlow.addColorStop(1, 'transparent');
      ctx.save();
      ctx.beginPath();
      ctx.arc(bx, by, 280, 0, Math.PI * 2);
      ctx.fillStyle = outerGlow;
      ctx.fill();
      ctx.restore();
    }

    // Photon sphere ring
    if (!perf.isLow) {
      ctx.save();
      const photonR = eventHorizon * 1.5;
      const photonGrad = ctx.createRadialGradient(bx, by, photonR - 6, bx, by, photonR + 6);
      photonGrad.addColorStop(0, 'rgba(180,100,255,0)');
      photonGrad.addColorStop(0.5, 'rgba(200,150,255,0.25)');
      photonGrad.addColorStop(1, 'rgba(100,60,200,0)');
      ctx.beginPath();
      ctx.arc(bx, by, photonR, 0, Math.PI * 2);
      ctx.strokeStyle = photonGrad;
      ctx.lineWidth = 12;
      ctx.stroke();
      ctx.restore();
    }

    // ISCO rings (skip on low)
    if (!perf.isLow) {
      ctx.save();
      const iscoR = eventHorizon * 3;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(bx, by, iscoR + i * 4, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(100,200,255,${0.05 - i * 0.015})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Gravitational lensing arcs (only HIGH)
    if (perf.isHigh) {
      ctx.save();
      ctx.translate(bx, by);
      for (let a = 0; a < 8; a++) {
        const arcAngle = (a / 8) * Math.PI * 2 + time * 0.003;
        const arcR = eventHorizon * 2.2 + Math.sin(time * 0.02 + a) * 5;
        ctx.beginPath();
        ctx.arc(0, 0, arcR, arcAngle - 0.25, arcAngle + 0.25);
        ctx.strokeStyle = `rgba(255,220,150,${0.08 + 0.04 * Math.sin(time * 0.015 + a)})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Event horizon (singularity) — always drawn
    ctx.save();
    const singularity = ctx.createRadialGradient(bx, by, 0, bx, by, eventHorizon);
    singularity.addColorStop(0, 'rgba(0,0,0,1)');
    singularity.addColorStop(0.75, 'rgba(0,0,0,1)');
    singularity.addColorStop(0.88, 'rgba(5,0,15,0.98)');
    singularity.addColorStop(1, 'rgba(10,0,30,0.9)');
    ctx.beginPath();
    ctx.arc(bx, by, eventHorizon, 0, Math.PI * 2);
    ctx.fillStyle = singularity;
    ctx.fill();
    ctx.restore();

    // Bright rim
    ctx.save();
    const rimGrad = ctx.createRadialGradient(bx, by, eventHorizon - 2, bx, by, eventHorizon + 8);
    rimGrad.addColorStop(0, `rgba(255,${160 + 80 * Math.sin(time * 0.02)},80,0.6)`);
    rimGrad.addColorStop(0.5, 'rgba(200,100,255,0.3)');
    rimGrad.addColorStop(1, 'transparent');
    ctx.beginPath();
    ctx.arc(bx, by, eventHorizon + 4, 0, Math.PI * 2);
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  function drawAccretionDisk() {
    const bx = mouseX;
    const by = mouseY;
    for (const p of diskParticles) { if (p.layer !== 'back') continue; drawDiskParticle(p, bx, by); }
    drawBlackHoleCore();
    for (const p of diskParticles) { if (p.layer !== 'front') continue; drawDiskParticle(p, bx, by); }
  }

  function drawDiskParticle(p, bx, by) {
    p.angle += p.speed;
    p.flicker += p.flickerSpeed;
    const flickerAlpha = p.opacity * (0.7 + 0.3 * Math.sin(p.flicker));
    const px = Math.cos(p.angle) * p.r;
    const py = Math.sin(p.angle) * p.r * p.tilt;
    const doppler = 1 + 0.5 * Math.sin(p.angle);
    const brightness = Math.min(100, p.lit * doppler);
    const saturation = Math.min(100, p.sat * doppler);
    const dist = Math.sqrt(px * px + py * py);
    if (dist < 46) return;
    const depth = Math.sin(p.angle);
    const depthFade = p.layer === 'back' ? 0.3 + 0.4 * (1 - Math.max(0, depth)) : 1;
    ctx.save();
    ctx.globalAlpha = flickerAlpha * depthFade;
    // Shadow blur only on HIGH tier and only for bright inner particles
    if (S.shadowBlur && p.r < 100 && brightness > 60) {
      ctx.shadowBlur = p.size * 8;
      ctx.shadowColor = `hsl(${p.hue},${saturation}%,${brightness}%)`;
    }
    ctx.beginPath();
    ctx.arc(bx + px, by + py, p.size, 0, Math.PI * 2);
    ctx.fillStyle = `hsl(${p.hue},${saturation}%,${brightness}%)`;
    ctx.fill();
    ctx.restore();
  }

  function drawGravitationalStreams() {
    const bx = mouseX;
    const by = mouseY;
    for (let i = streams.length - 1; i >= 0; i--) {
      const s = streams[i];
      s.life++;
      const dx = bx - (bx + s.x);
      const dy = by - (by + s.y);
      const dist = Math.sqrt(dx * dx + dy * dy);
      const force = 800 / (dist * dist + 1);
      s.vx += (dx / dist) * force * 0.06;
      s.vy += (dy / dist) * force * 0.06;
      s.x += s.vx;
      s.y += s.vy;
      const lifeRatio = s.life / s.maxLife;
      const opacity = lifeRatio < 0.1 ? lifeRatio * 10 : lifeRatio > 0.8 ? (1 - lifeRatio) * 5 : 1;
      if (dist < 50 || s.life > s.maxLife) { streams[i] = createStream(); continue; }
      ctx.save();
      ctx.globalAlpha = opacity * 0.4;
      if (S.shadowBlur) { ctx.shadowBlur = 8; ctx.shadowColor = `hsl(${s.hue},80%,60%)`; }
      ctx.fillStyle = `hsl(${s.hue},70%,70%)`;
      ctx.beginPath();
      ctx.arc(bx + s.x, by + s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawHawkingRadiation() {
    for (let i = hawkingParticles.length - 1; i >= 0; i--) {
      const p = hawkingParticles[i];
      p.x += p.vx; p.y += p.vy;
      p.life -= 0.015;
      p.vx *= 0.99; p.vy *= 0.99;
      if (p.life <= 0) { hawkingParticles.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = p.life * 0.5;
      if (S.shadowBlur) { ctx.shadowBlur = 6; ctx.shadowColor = `hsl(${p.hue},90%,70%)`; }
      ctx.fillStyle = `hsl(${p.hue},80%,75%)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawJets() {
    for (let i = jetParticles.length - 1; i >= 0; i--) {
      const p = jetParticles[i];
      p.x += p.vx; p.y += p.vy;
      p.life -= 0.012;
      p.vy *= 1.02;
      if (p.life <= 0) { jetParticles.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = p.life * 0.6;
      if (S.shadowBlur && p.glow) { ctx.shadowBlur = 12; ctx.shadowColor = `hsl(${p.hue},90%,70%)`; }
      ctx.fillStyle = `hsl(${p.hue},80%,70%)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.5 + p.life * 0.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawCausticRings() {
    if (!S.causticRings) return;
    const bx = mouseX;
    const by = mouseY;
    const rings = [1.8, 2.5, 3.5, 5.0];
    const eventHorizon = 45;
    for (let r = 0; r < rings.length; r++) {
      const radius = eventHorizon * rings[r];
      const alpha = 0.06 - r * 0.012;
      const t = time * (0.001 + r * 0.0005);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = `rgba(${150 + r * 20},${100 - r * 10},255,1)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2; a += 0.05) {
        const rr = radius + Math.sin(a * 3 + t) * 5 + Math.cos(a * 5 - t * 1.5) * 3;
        const x = bx + Math.cos(a) * rr;
        const y = by + Math.sin(a) * rr * 0.3;
        if (a === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
  }

  // ─── MAIN RENDER LOOP ─────────────────────────────────────
  function render(now) {
    animId = requestAnimationFrame(render);
    if (paused) return;
    if (!shouldRender(now)) return; // FPS limiter

    time++;
    mouseX = lerp(mouseX, targetX, LERP);
    mouseY = lerp(mouseY, targetY, LERP);

    ctx.clearRect(0, 0, W, H);

    // Background nebula
    if (!perf.isLow) {
      const nebula = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, 400);
      nebula.addColorStop(0, 'rgba(40,0,70,0.12)');
      nebula.addColorStop(0.5, 'rgba(0,0,30,0.06)');
      nebula.addColorStop(1, 'transparent');
      ctx.fillStyle = nebula;
      ctx.fillRect(0, 0, W, H);
    }

    drawStars();
    drawCausticRings();
    drawGravitationalStreams();
    drawAccretionDisk();
    drawHawkingRadiation();
    if (S.jetEnabled) drawJets();

    // Periodic emissions (less frequent on lower tiers)
    const hawkFreq = perf.isLow ? 12 : perf.isMedium ? 6 : 4;
    const jetFreq  = perf.isLow ? 0  : perf.isMedium ? 12 : 8;
    if (time % hawkFreq === 0) emitHawking();
    if (S.jetEnabled && jetFreq > 0 && time % jetFreq === 0) emitJet();
    jetTime++;
    if (jetTime > 300) { if (S.jetEnabled) jetActive = !jetActive; jetTime = 0; }
  }

  // ─── VISIBILITY API PAUSE ────────────────────────────────
  if (window.NSPerf) {
    window.NSPerf.onPause(() => { paused = true; });
    window.NSPerf.onResume(() => { paused = false; });
  } else {
    document.addEventListener('visibilitychange', () => {
      paused = document.hidden;
    });
  }

  render(0);

  // ─── PARTICLE FIELD (floating dust) ──────────────────────
  const particleField = document.getElementById('particle-field');
  if (particleField && S.particleField > 0) {
    for (let i = 0; i < S.particleField; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      const size = 1 + Math.random() * 3;
      const hue = 240 + Math.random() * 80;
      p.style.cssText = `
        left: ${Math.random() * 100}%;
        width: ${size}px;
        height: ${size}px;
        background: hsl(${hue},80%,70%);
        box-shadow: 0 0 ${size * 3}px hsl(${hue},80%,70%);
        animation-duration: ${8 + Math.random() * 20}s;
        animation-delay: ${Math.random() * 10}s;
        opacity: 0;
      `;
      particleField.appendChild(p);
    }
  }

  // ─── GRAVITY LENS EFFECT ─────────────────────────────────
  const gravLens = document.getElementById('gravity-lens');
  if (gravLens && S.gravLens) {
    window.addEventListener('mousemove', (e) => {
      gravLens.style.left = e.clientX + 'px';
      gravLens.style.top = e.clientY + 'px';
      gravLens.style.opacity = '1';
    }, { passive: true });
  } else if (gravLens) {
    gravLens.style.display = 'none';
  }

  // Cleanup
  window.addEventListener('unload', () => { cancelAnimationFrame(animId); });

})();
