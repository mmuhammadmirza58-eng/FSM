/**
 * NebulaStudy — Performance Optimizer
 * Detects device capability and sets adaptive quality levels.
 * Exports: window.NSPerf (quality level, settings, helpers)
 */

(function () {
  'use strict';

  // ─── TIER CONSTANTS ───────────────────────────────────────
  const TIER = { HIGH: 'high', MEDIUM: 'medium', LOW: 'low' };

  // ─── DETECT DEVICE CAPABILITY ────────────────────────────
  function detectTier() {
    const ua = navigator.userAgent || '';
    const isMobile = /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|Mobile/i.test(ua);
    const cores = navigator.hardwareConcurrency || 2;
    const ram = navigator.deviceMemory || 2; // GB (only in Chrome)
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Honor OS reduced-motion always → LOW
    if (prefersReduced) return TIER.LOW;

    // Mobile with low specs → LOW
    if (isMobile && (cores <= 2 || ram <= 2)) return TIER.LOW;

    // Mobile with decent specs → MEDIUM
    if (isMobile) return TIER.MEDIUM;

    // Desktop low-end
    if (cores <= 2 && ram <= 2) return TIER.LOW;
    if (cores <= 4 && ram <= 4) return TIER.MEDIUM;

    return TIER.HIGH;
  }

  // ─── QUALITY PRESETS ─────────────────────────────────────
  const PRESETS = {
    [TIER.HIGH]: {
      diskParticles: 800,
      starCount: 220,
      streamCount: 60,
      shadowBlur: true,
      hawkingMax: 40,
      jetEnabled: true,
      causticRings: true,
      gravLens: true,
      particleField: 30,
      targetFPS: 60,
    },
    [TIER.MEDIUM]: {
      diskParticles: 350,
      starCount: 100,
      streamCount: 25,
      shadowBlur: false,
      hawkingMax: 15,
      jetEnabled: true,
      causticRings: false,
      gravLens: false,
      particleField: 12,
      targetFPS: 60,
    },
    [TIER.LOW]: {
      diskParticles: 120,
      starCount: 40,
      streamCount: 8,
      shadowBlur: false,
      hawkingMax: 5,
      jetEnabled: false,
      causticRings: false,
      gravLens: false,
      particleField: 0,
      targetFPS: 30,
    },
  };

  // ─── FPS LIMITER ──────────────────────────────────────────
  function createFPSLimiter(targetFPS) {
    const interval = 1000 / targetFPS;
    let lastTime = 0;
    return function shouldRender(now) {
      if (now - lastTime >= interval) {
        lastTime = now;
        return true;
      }
      return false;
    };
  }

  // ─── VISIBILITY PAUSE ─────────────────────────────────────
  let _pauseCallbacks = [];
  let _resumeCallbacks = [];

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      _pauseCallbacks.forEach(fn => fn());
    } else {
      _resumeCallbacks.forEach(fn => fn());
    }
  });

  // ─── BUILD PUBLIC API ─────────────────────────────────────
  const tier = detectTier();
  const settings = PRESETS[tier];

  window.NSPerf = {
    tier,
    settings,
    TIER,
    isLow: tier === TIER.LOW,
    isMedium: tier === TIER.MEDIUM,
    isHigh: tier === TIER.HIGH,
    isMobile: /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|Mobile/i.test(navigator.userAgent || ''),
    createFPSLimiter,
    onPause(fn) { _pauseCallbacks.push(fn); },
    onResume(fn) { _resumeCallbacks.push(fn); },
  };

  // ─── APPLY CSS QUALITY CLASS ──────────────────────────────
  document.documentElement.dataset.perfTier = tier;
  if (settings.targetFPS <= 30) {
    document.documentElement.classList.add('perf-low');
  }

  // ─── DISABLE HEAVY CSS ANIMATIONS ON LOW ─────────────────
  if (tier === TIER.LOW) {
    const style = document.createElement('style');
    style.id = 'ns-perf-low-style';
    style.textContent = `
      .badge-dot { animation: none !important; }
      .orbit-center { animation: none !important; }
      .scroll-line { animation: none !important; }
      .particle { display: none !important; }
      #gravity-lens { display: none !important; }
      * { transition-duration: 0.1s !important; }
      .feature-card:hover { transform: none !important; }
      .subject-chip:hover { transform: none !important; }
    `;
    document.head.appendChild(style);
  }

  // ─── DEBUG LOG (dev only) ─────────────────────────────────
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    console.log(`%c[NSPerf] Tier: ${tier.toUpperCase()} | Cores: ${navigator.hardwareConcurrency} | RAM: ${navigator.deviceMemory}GB`, 'color:#a855f7;font-weight:bold');
  }

})();
