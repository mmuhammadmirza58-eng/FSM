/**
 * NebulaStudy — Content Security Shield
 * Multi-layer deterrent against casual content theft.
 * Layers: right-click block, keyboard shortcuts, DevTools detection,
 * drag prevention, watermark, custom context menu.
 */

(function () {
  'use strict';

  // ─── CONFIG ───────────────────────────────────────────────
  const CONFIG = {
    showCustomContextMenu: true,
    watermarkEnabled: true,
    watermarkOpacity: 0.04,
    devToolsDetect: true,
  };

  // ─── 1. DISABLE RIGHT-CLICK (Custom Context Menu) ─────────
  if (CONFIG.showCustomContextMenu) {
    // Custom elegant context menu instead of plain alert
    const menu = document.createElement('div');
    menu.id = 'ns-ctx-menu';
    menu.innerHTML = `
      <div class="ns-ctx-header">
        <span class="ns-ctx-icon">🔒</span>
        <span>Konten Dilindungi</span>
      </div>
      <p class="ns-ctx-msg">Konten NebulaStudy dilindungi hak cipta.<br>© 2025 NebulaStudy. All rights reserved.</p>
    `;
    const menuStyle = document.createElement('style');
    menuStyle.textContent = `
      #ns-ctx-menu {
        position: fixed;
        z-index: 999999;
        background: rgba(7,8,15,0.95);
        border: 1px solid rgba(168,85,247,0.4);
        border-radius: 14px;
        padding: 16px 20px;
        font-family: 'Outfit', -apple-system, sans-serif;
        font-size: 13px;
        color: #f1f5f9;
        box-shadow: 0 8px 40px rgba(0,0,0,0.8), 0 0 20px rgba(168,85,247,0.15);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        display: none;
        min-width: 220px;
        max-width: 260px;
        animation: nsCtxIn 0.15s ease;
        pointer-events: auto;
      }
      @keyframes nsCtxIn {
        from { opacity: 0; transform: scale(0.92) translateY(-4px); }
        to   { opacity: 1; transform: scale(1)   translateY(0); }
      }
      .ns-ctx-header {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 700;
        font-size: 14px;
        color: #c084fc;
        margin-bottom: 10px;
        padding-bottom: 10px;
        border-bottom: 1px solid rgba(255,255,255,0.07);
      }
      .ns-ctx-icon { font-size: 18px; }
      .ns-ctx-msg {
        color: #94a3b8;
        font-size: 12px;
        line-height: 1.6;
      }
    `;
    document.head.appendChild(menuStyle);
    document.body.appendChild(menu);

    document.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      menu.style.display = 'block';
      let x = e.clientX, y = e.clientY;
      // Keep menu within viewport
      if (x + 270 > window.innerWidth) x = window.innerWidth - 275;
      if (y + 120 > window.innerHeight) y = window.innerHeight - 125;
      menu.style.left = x + 'px';
      menu.style.top  = y + 'px';
    });

    // Hide on click elsewhere
    document.addEventListener('click', () => { menu.style.display = 'none'; }, true);
    document.addEventListener('keydown', () => { menu.style.display = 'none'; });
    document.addEventListener('scroll', () => { menu.style.display = 'none'; }, { passive: true });
  }

  // ─── 2. BLOCK KEYBOARD SHORTCUTS ─────────────────────────
  document.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    const ctrl = e.ctrlKey || e.metaKey;

    // F12 — DevTools
    if (e.key === 'F12') { e.preventDefault(); showWarning(); return; }

    // Ctrl+U — View Source
    if (ctrl && k === 'u') { e.preventDefault(); return; }

    // Ctrl+S — Save
    if (ctrl && k === 's') { e.preventDefault(); return; }

    // Ctrl+A — Select All
    if (ctrl && k === 'a') { e.preventDefault(); return; }

    // Ctrl+Shift+I — DevTools (Chrome/Firefox)
    if (ctrl && e.shiftKey && (k === 'i' || k === 'j' || k === 'c')) {
      e.preventDefault();
      showWarning();
      return;
    }

    // Ctrl+Shift+U — View Source (Firefox)
    if (ctrl && e.shiftKey && k === 'u') { e.preventDefault(); return; }
  });

  // ─── 3. DISABLE DRAG ──────────────────────────────────────
  document.addEventListener('dragstart', (e) => {
    // Allow dragging inside text inputs/textareas for usability
    const tag = e.target.tagName.toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    e.preventDefault();
  });

  // ─── 4. DISABLE TEXT SELECTION ON DECORATIVE ELEMENTS ────
  const noSelectStyle = document.createElement('style');
  noSelectStyle.textContent = `
    .hero-title, .hero-subtitle, .section-title, .section-tag,
    .hero-badge, .feature-card h3, .nav-logo, .footer-brand p,
    .stat-number, .stat-label, .cta-title {
      -webkit-user-select: none;
      -moz-user-select: none;
      user-select: none;
    }
    /* Inputs and textareas stay selectable */
    input, textarea, [contenteditable] {
      -webkit-user-select: text;
      -moz-user-select: text;
      user-select: text;
    }
  `;
  document.head.appendChild(noSelectStyle);

  // ─── 5. DEVTOOLS DETECTION ────────────────────────────────
  if (CONFIG.devToolsDetect) {
    let devOpen = false;
    const threshold = 160;

    function checkDevTools() {
      const widthDiff  = window.outerWidth  - window.innerWidth;
      const heightDiff = window.outerHeight - window.innerHeight;
      const isOpen = widthDiff > threshold || heightDiff > threshold;
      if (isOpen && !devOpen) {
        devOpen = true;
        showDevWarning();
      } else if (!isOpen) {
        devOpen = false;
      }
    }

    // Check periodically (lightweight, every 2s)
    setInterval(checkDevTools, 2000);
  }

  // ─── 6. CONTENT WATERMARK ─────────────────────────────────
  if (CONFIG.watermarkEnabled) {
    function applyWatermark() {
      const existing = document.getElementById('ns-watermark');
      if (existing) existing.remove();

      const user = JSON.parse(localStorage.getItem('nebulastudy_user') || 'null');
      const label = user ? `${user.email} • NebulaStudy` : 'NebulaStudy © 2025';

      // Build SVG watermark pattern
      const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="320" height="120">
          <text x="50%" y="60%" dominant-baseline="middle" text-anchor="middle"
            font-family="Outfit,sans-serif" font-size="13" font-weight="600"
            fill="rgba(168,85,247,0.55)"
            transform="rotate(-25, 160, 60)">
            ${label}
          </text>
        </svg>
      `;
      const dataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.trim());

      const wm = document.createElement('div');
      wm.id = 'ns-watermark';
      wm.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 9000;
        pointer-events: none;
        background-image: url("${dataUrl}");
        background-repeat: repeat;
        opacity: ${CONFIG.watermarkOpacity};
      `;
      document.body.appendChild(wm);
    }

    // Apply after DOM ready & again after login changes
    applyWatermark();
    window.addEventListener('storage', applyWatermark);
  }

  // ─── HELPERS ──────────────────────────────────────────────
  function showWarning() {
    if (document.getElementById('ns-dev-warn')) return;
    const el = document.createElement('div');
    el.id = 'ns-dev-warn';
    el.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 9999999;
      background: rgba(7,8,15,0.97);
      border: 1px solid rgba(168,85,247,0.6);
      border-radius: 14px;
      padding: 16px 28px;
      font-family: 'Outfit', sans-serif;
      font-size: 14px;
      color: #f1f5f9;
      text-align: center;
      box-shadow: 0 8px 40px rgba(0,0,0,0.8);
      backdrop-filter: blur(20px);
      animation: nsCtxIn 0.2s ease;
    `;
    el.innerHTML = `<strong style="color:#c084fc">🔒 Konten Dilindungi</strong><br><span style="color:#94a3b8;font-size:12px">Akses developer tools dibatasi di NebulaStudy.</span>`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  function showDevWarning() {
    showWarning();
  }

})();
