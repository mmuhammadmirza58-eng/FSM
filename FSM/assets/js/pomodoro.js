/**
 * NebulaStudy — Pomodoro Timer & Fullscreen Break Lock Screen
 * Locks web activities during break intervals (5-10m customizable)
 * with audio alarm chime and resumes on completion or pause.
 */

window.NebulaPomodoro = (function () {
  'use strict';

  const STORAGE_KEY = 'nebulastudy_pomodoro_settings';

  // Default config
  let settings = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') || {
    focusMinutes: 25,
    breakMinutes: 5,
    soundEnabled: true
  };

  let timerState = {
    mode: 'focus', // 'focus' | 'break'
    isRunning: false,
    remainingSeconds: settings.focusMinutes * 60,
    intervalId: null
  };

  let headerBtn = null;
  let panelOverlay = null;
  let breakOverlay = null;

  // === SYNTHETIC AUDIO CHIME (WEB AUDIO API) ===
  function playAlarmChime(isBreakStart = true) {
    if (!settings.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      const notes = isBreakStart ? [523.25, 659.25, 783.99, 1046.50] : [1046.50, 783.99, 659.25, 523.25]; // C-E-G-C chime
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.15);

        gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.15);
        gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + i * 0.15 + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.8);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + i * 0.15);
        osc.stop(ctx.currentTime + i * 0.15 + 0.8);
      });
    } catch (e) {
      console.warn('Audio Context Chime unavailable:', e);
    }
  }

  // === FORMAT SECONDS TO MM:SS ===
  function formatTime(totalSec) {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  // === SAVE SETTINGS ===
  function saveSettings() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }

  // === TIMER TICK ===
  function tick() {
    if (timerState.remainingSeconds > 0) {
      timerState.remainingSeconds--;
      updateUI();
    } else {
      // Time is up!
      clearInterval(timerState.intervalId);
      timerState.isRunning = false;

      if (timerState.mode === 'focus') {
        // Switch to Break Mode & Lock Screen!
        timerState.mode = 'break';
        timerState.remainingSeconds = settings.breakMinutes * 60;
        playAlarmChime(true);
        startTimer(); // auto start break countdown
        showBreakLockOverlay(true);
      } else {
        // Break is over -> back to normal focus mode!
        timerState.mode = 'focus';
        timerState.remainingSeconds = settings.focusMinutes * 60;
        playAlarmChime(false);
        showBreakLockOverlay(false);
      }
      updateUI();
    }
  }

  function startTimer() {
    if (timerState.isRunning) return;
    timerState.isRunning = true;
    timerState.intervalId = setInterval(tick, 1000);
    updateUI();
  }

  function pauseTimer() {
    if (!timerState.isRunning) return;
    timerState.isRunning = false;
    clearInterval(timerState.intervalId);
    updateUI();
  }

  function resetTimer() {
    pauseTimer();
    timerState.mode = 'focus';
    timerState.remainingSeconds = settings.focusMinutes * 60;
    showBreakLockOverlay(false);
    updateUI();
  }

  // === SHOW / HIDE BREAK LOCK OVERLAY ===
  function showBreakLockOverlay(show) {
    if (!breakOverlay) createBreakOverlayHTML();
    if (show) {
      breakOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    } else {
      breakOverlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  // === UPDATE ALL UI ELEMENTS ===
  function updateUI() {
    const formatted = formatTime(timerState.remainingSeconds);

    // Header widget
    if (headerBtn) {
      const timeDisplay = headerBtn.querySelector('.pomo-header-time');
      if (timeDisplay) timeDisplay.textContent = formatted;
      if (timerState.isRunning) {
        headerBtn.classList.add('running');
      } else {
        headerBtn.classList.remove('running');
      }
      if (timerState.mode === 'break') {
        headerBtn.classList.add('break-mode');
      } else {
        headerBtn.classList.remove('break-mode');
      }
    }

    // Control Panel
    if (panelOverlay) {
      const timeText = panelOverlay.querySelector('#pomo-panel-time');
      const modeLabel = panelOverlay.querySelector('#pomo-panel-mode');
      const btnMain = panelOverlay.querySelector('#btn-pomo-start-pause');

      if (timeText) timeText.textContent = formatted;
      if (modeLabel) {
        modeLabel.textContent = timerState.mode === 'focus' ? '🎯 Waktu Belajar Fokus' : '☕ Waktu Istirahat';
      }
      if (btnMain) {
        btnMain.textContent = timerState.isRunning ? '⏸️ Jeda Waktu' : '▶️ Mulai Fokus';
      }
    }

    // Break Lock Screen
    if (breakOverlay) {
      const breakTimerText = breakOverlay.querySelector('#break-timer-text');
      const btnPause = breakOverlay.querySelector('#btn-break-pause');
      if (breakTimerText) breakTimerText.textContent = formatted;
      if (btnPause) {
        btnPause.textContent = timerState.isRunning ? '⏸️ Jeda Istirahat' : '▶️ Lanjutkan Istirahat';
      }
    }
  }

  // === CREATE DOM ELEMENTS ===
  function createPanelHTML() {
    if (document.getElementById('pomo-panel-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'pomo-panel-overlay';
    overlay.className = 'pomo-panel-overlay';
    overlay.innerHTML = `
      <div class="pomo-panel-box">
        
        <div class="pomo-panel-header">
          <div class="pomo-panel-title">
            <span>⏱️ Timer Pomodoro Belajar</span>
          </div>
          <button class="pomo-close-btn" id="btn-close-pomo-panel">✕</button>
        </div>

        <div class="pomo-clock-circle">
          <span class="pomo-time-text" id="pomo-panel-time">25:00</span>
          <span class="pomo-mode-label" id="pomo-panel-mode">🎯 Waktu Belajar Fokus</span>
        </div>

        <div class="pomo-controls-row">
          <button type="button" class="btn-pomo-main" id="btn-pomo-start-pause">▶️ Mulai Fokus</button>
          <button type="button" class="btn-pomo-reset" id="btn-pomo-reset">🔄 Reset</button>
        </div>

        <div class="pomo-settings-wrap">
          
          <div class="pomo-setting-row">
            <span class="pomo-setting-label">Durasi Belajar / Fokus:</span>
            <select id="pomo-set-focus" class="pomo-setting-select">
              <option value="15">15 Menit</option>
              <option value="20">20 Menit</option>
              <option value="25" selected>25 Menit (Standar)</option>
              <option value="30">30 Menit</option>
              <option value="45">45 Menit</option>
              <option value="50">50 Menit</option>
            </select>
          </div>

          <div class="pomo-setting-row">
            <span class="pomo-setting-label">Durasi Istirahat (Break Lock):</span>
            <select id="pomo-set-break" class="pomo-setting-select">
              <option value="3">3 Menit (Singkat)</option>
              <option value="5" selected>5 Menit (Rekomendasi)</option>
              <option value="7">7 Menit</option>
              <option value="10">10 Menit</option>
              <option value="15">15 Menit</option>
            </select>
          </div>

        </div>

      </div>
    `;

    document.body.appendChild(overlay);
    panelOverlay = overlay;

    // Attach Events
    overlay.querySelector('#btn-close-pomo-panel').addEventListener('click', () => togglePanel(false));
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) togglePanel(false);
    });

    overlay.querySelector('#btn-pomo-start-pause').addEventListener('click', () => {
      if (timerState.isRunning) pauseTimer();
      else startTimer();
    });

    overlay.querySelector('#btn-pomo-reset').addEventListener('click', resetTimer);

    // Settings Dropdowns
    const selFocus = overlay.querySelector('#pomo-set-focus');
    const selBreak = overlay.querySelector('#pomo-set-break');

    selFocus.value = settings.focusMinutes;
    selBreak.value = settings.breakMinutes;

    selFocus.addEventListener('change', (e) => {
      settings.focusMinutes = parseInt(e.target.value, 10);
      saveSettings();
      if (!timerState.isRunning && timerState.mode === 'focus') {
        timerState.remainingSeconds = settings.focusMinutes * 60;
        updateUI();
      }
    });

    selBreak.addEventListener('change', (e) => {
      settings.breakMinutes = parseInt(e.target.value, 10);
      saveSettings();
      if (!timerState.isRunning && timerState.mode === 'break') {
        timerState.remainingSeconds = settings.breakMinutes * 60;
        updateUI();
      }
    });
  }

  function createBreakOverlayHTML() {
    if (document.getElementById('break-lock-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'break-lock-overlay';
    overlay.className = 'break-lock-overlay';
    overlay.innerHTML = `
      <div class="break-icon-box">☕</div>
      <h1 class="break-title">Saatnya Istirahat Sejenak</h1>
      <p class="break-subtitle">
        Luar biasa! Kamu sudah menyelesaikan sesi belajar fokus. Rebahkan mata, minum air putih, dan tarik napas dalam-dalam sebelum melanjutkan.
      </p>

      <div class="break-timer-display" id="break-timer-text">05:00</div>

      <div class="break-breath-box">
        <div class="break-breath-circle"></div>
        <span>Tarik napas perlahan... hembuskan... santai sejenak</span>
      </div>

      <div class="break-actions-row">
        <button type="button" class="btn-break-pause" id="btn-break-pause">⏸️ Jeda Istirahat</button>
        <button type="button" class="btn-break-skip" id="btn-break-skip">🚀 Lanjut Belajar (Lewati)</button>
      </div>
    `;

    document.body.appendChild(overlay);
    breakOverlay = overlay;

    // Pause button inside break screen
    overlay.querySelector('#btn-break-pause').addEventListener('click', () => {
      if (timerState.isRunning) {
        pauseTimer();
        // Allow temporary web peek if paused
        showBreakLockOverlay(false);
      } else {
        startTimer();
      }
    });

    // Skip break button -> resumes normal study
    overlay.querySelector('#btn-break-skip').addEventListener('click', () => {
      resetTimer();
    });
  }

  function togglePanel(show) {
    if (!panelOverlay) createPanelHTML();
    if (typeof show === 'boolean') {
      if (show) panelOverlay.classList.add('open');
      else panelOverlay.classList.remove('open');
    } else {
      panelOverlay.classList.toggle('open');
    }
  }

  // === INIT ===
  document.addEventListener('DOMContentLoaded', () => {
    createPanelHTML();
    createBreakOverlayHTML();

    // Check if header widget exists or inject
    headerBtn = document.querySelector('.pomo-widget-btn, #btn-pomo-widget');
    if (headerBtn) {
      headerBtn.addEventListener('click', (e) => {
        e.preventDefault();
        togglePanel(true);
      });
    }

    updateUI();
  });

  return {
    togglePanel,
    start: startTimer,
    pause: pauseTimer,
    reset: resetTimer,
    setBreakMinutes: (mins) => {
      settings.breakMinutes = mins;
      saveSettings();
    }
  };
})();
