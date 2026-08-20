/**
 * NebulaStudy — Notebook Engine & Interaction Logic
 * Handles conventional book pages, auto-save, rich text tools,
 * draggable sticky notes, stickers, washi tapes, and subject categorization.
 */

document.addEventListener('DOMContentLoaded', () => {
  // === STATE & STORAGE ===
  const STORAGE_KEY = 'nebulastudy_notebook_data';
  const USER_KEY = 'nebulastudy_user';

  // Elements
  const subjectSelect = document.getElementById('subject-select');
  const pageListEl = document.getElementById('page-list');
  const btnAddPage = document.getElementById('btn-add-page');
  const activeBookPage = document.getElementById('active-book-page');
  const bookContainer = document.getElementById('book-container');
  const pageTitleInput = document.getElementById('page-title-input');
  const pageContent = document.getElementById('page-content');
  const decorationsLayer = document.getElementById('decorations-layer');
  const metaSubjectDisplay = document.getElementById('meta-subject-display');
  const metaDateDisplay = document.getElementById('meta-date-display');
  const metaPageNumber = document.getElementById('meta-page-number');
  const saveStatus = document.getElementById('save-status');
  const saveText = document.getElementById('save-text');
  const userDisplayName = document.getElementById('user-display-name');
  const btnLogout = document.getElementById('btn-logout');
  const btnExportPdf = document.getElementById('btn-export-pdf');
  const btnToggleDeco = document.getElementById('btn-toggle-decorations');
  const decoDrawer = document.getElementById('decorations-drawer');
  const btnCloseDrawer = document.getElementById('btn-close-drawer');
  const fontFamilySelect = document.getElementById('font-family-select');

  // Load User Data
  const user = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  if (user && userDisplayName) {
    userDisplayName.textContent = user.name || 'Pejuang UTBK';
  }

  if (btnLogout) {
    btnLogout.addEventListener('click', () => {
      if (confirm('Keluar dari akun buku belajarmu?')) {
        localStorage.removeItem(USER_KEY);
        window.location.href = '../index.html';
      }
    });
  }

  // Load or Initialize Notebook Data
  let notebookData = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  if (!notebookData) {
    notebookData = {
      currentSubject: 'tps-pu',
      paperType: 'lined',
      coverTheme: 'cosmic',
      subjects: {
        'tps-pu': {
          pages: [
            {
              id: 'p1',
              title: 'Ringkasan Materi & Strategi Penalaran Deduktif',
              date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
              content: `<p><strong>A. Konsep Inti Penalaran Logis:</strong></p>
<p>1. <u>Modus Ponens</u>: Jika P maka Q. Ternyata P terjadi, maka kesimpulannya adalah Q.</p>
<p>2. <u>Modus Tollens</u>: Jika P maka Q. Ternyata bukan Q, maka kesimpulannya bukan P.</p>
<p>3. <u>Silogisme</u>: Jika P maka Q, dan Jika Q maka R. Kesimpulan: Jika P maka R.</p>
<blockquote>💡 <em>Tips Cepat UTBK: Waspadai kalimat jebakan yang membalik arah premis jika tidak ekuivalen!</em></blockquote>
<p>Tuliskan catatan materi yang kamu pelajari dari video Ruang Guru di sini agar semakin paham dan menempel di ingatan!</p>`,
              decorations: []
            }
          ],
          activePageIndex: 0
        }
      }
    };
    saveToStorage();
  }

  let currentSubject = notebookData.currentSubject || 'tps-pu';
  ensureSubjectExists(currentSubject);

  function ensureSubjectExists(subId) {
    if (!notebookData.subjects[subId]) {
      notebookData.subjects[subId] = {
        pages: [
          {
            id: 'p_' + Date.now(),
            title: 'Catatan Baru ' + getSubjectName(subId),
            date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
            content: '<p>Tuliskan ringkasan materi pelajaranmu di sini...</p>',
            decorations: []
          }
        ],
        activePageIndex: 0
      };
    }
  }

  function getSubjectName(subId) {
    const opt = subjectSelect.querySelector(`option[value="${subId}"]`);
    return opt ? opt.textContent : subId;
  }

  // === RENDER ACTIVE PAGE ===
  function renderActivePage() {
    const subData = notebookData.subjects[currentSubject];
    const page = subData.pages[subData.activePageIndex] || subData.pages[0];
    if (!page) return;

    metaSubjectDisplay.textContent = getSubjectName(currentSubject);
    metaDateDisplay.textContent = page.date || new Date().toLocaleDateString('id-ID');
    metaPageNumber.textContent = String(subData.activePageIndex + 1).padStart(2, '0');

    pageTitleInput.textContent = page.title;
    pageContent.innerHTML = page.content;

    // Render decorations
    decorationsLayer.innerHTML = '';
    if (page.decorations && page.decorations.length > 0) {
      page.decorations.forEach(deco => {
        if (deco.type === 'sticky') createStickyElement(deco.color, deco.text, deco.x, deco.y, deco.id);
        if (deco.type === 'sticker') createStickerElement(deco.text, deco.x, deco.y, deco.id);
        if (deco.type === 'washi') createWashiElement(deco.style, deco.x, deco.y, deco.id);
        if (deco.type === 'unisticker') createUniStickerElement(deco.uniCode, deco.uniName, deco.icon, deco.x, deco.y, deco.id);
      });
    }

    renderPageList();
  }

  // === RENDER PAGE LIST IN SIDEBAR ===
  function renderPageList() {
    pageListEl.innerHTML = '';
    const subData = notebookData.subjects[currentSubject];
    subData.pages.forEach((p, idx) => {
      const li = document.createElement('li');
      li.className = 'page-item' + (idx === subData.activePageIndex ? ' active' : '');
      li.innerHTML = `
        <span class="page-name-text">Hal ${idx + 1}: ${p.title.substring(0, 16)}${p.title.length > 16 ? '...' : ''}</span>
        ${subData.pages.length > 1 ? `<button class="page-del-btn" data-index="${idx}" title="Hapus">✕</button>` : ''}
      `;

      li.addEventListener('click', (e) => {
        if (e.target.classList.contains('page-del-btn')) return;
        saveCurrentPageContent();
        subData.activePageIndex = idx;
        renderActivePage();
      });

      const delBtn = li.querySelector('.page-del-btn');
      if (delBtn) {
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (confirm('Hapus halaman ini?')) {
            subData.pages.splice(idx, 1);
            if (subData.activePageIndex >= subData.pages.length) {
              subData.activePageIndex = Math.max(0, subData.pages.length - 1);
            }
            saveToStorage();
            renderActivePage();
          }
        });
      }

      pageListEl.appendChild(li);
    });
  }

  // === ADD PAGE ===
  btnAddPage.addEventListener('click', () => {
    saveCurrentPageContent();
    const subData = notebookData.subjects[currentSubject];
    const newPage = {
      id: 'p_' + Date.now(),
      title: 'Halaman ' + (subData.pages.length + 1),
      date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      content: '<p>Tuliskan ringkasan materi pelajaranmu di sini...</p>',
      decorations: []
    };
    subData.pages.push(newPage);
    subData.activePageIndex = subData.pages.length - 1;
    saveToStorage();
    renderActivePage();
  });

  // === SUBJECT SWITCHER ===
  subjectSelect.value = currentSubject;
  subjectSelect.addEventListener('change', (e) => {
    saveCurrentPageContent();
    currentSubject = e.target.value;
    notebookData.currentSubject = currentSubject;
    ensureSubjectExists(currentSubject);
    saveToStorage();
    renderActivePage();
  });

  // === PAPER PATTERN SWITCHER ===
  document.querySelectorAll('.btn-paper').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.btn-paper').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const paper = btn.getAttribute('data-paper');
      activeBookPage.className = `book-page paper-${paper}`;
      notebookData.paperType = paper;
      saveToStorage();
    });
  });

  // === COVER THEME SWITCHER ===
  document.querySelectorAll('.cover-dot').forEach(dot => {
    dot.addEventListener('click', () => {
      document.querySelectorAll('.cover-dot').forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
      const cover = dot.getAttribute('data-cover');
      bookContainer.className = `conventional-book cover-${cover}`;
      notebookData.coverTheme = cover;
      saveToStorage();
    });
  });

  // Apply saved theme & paper
  if (notebookData.paperType) {
    const btn = document.querySelector(`.btn-paper[data-paper="${notebookData.paperType}"]`);
    if (btn) btn.click();
  }
  if (notebookData.coverTheme) {
    const dot = document.querySelector(`.cover-dot[data-cover="${notebookData.coverTheme}"]`);
    if (dot) dot.click();
  }

  // === RICH TEXT FORMATTING COMMANDS ===
  document.querySelectorAll('.tb-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const cmd = btn.getAttribute('data-cmd');
      const val = btn.getAttribute('data-val') || null;
      document.execCommand(cmd, false, val);
      triggerAutoSave();
    });
  });

  // Stabilo / Highlighter
  document.querySelectorAll('.hl-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const color = btn.getAttribute('data-color');
      document.execCommand('hiliteColor', false, color);
      triggerAutoSave();
    });
  });

  // Font family change
  if (fontFamilySelect) {
    fontFamilySelect.addEventListener('change', () => {
      pageContent.style.fontFamily = fontFamilySelect.value;
    });
  }

  // === AUTO-SAVE DEBOUNCE ===
  let saveTimer;
  function triggerAutoSave() {
    saveStatus.classList.add('saving');
    saveText.textContent = 'Menyimpan...';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveCurrentPageContent();
      saveToStorage();
      saveStatus.classList.remove('saving');
      saveText.textContent = 'Tersimpan';
    }, 600);
  }

  function saveCurrentPageContent() {
    const subData = notebookData.subjects[currentSubject];
    const page = subData.pages[subData.activePageIndex];
    if (!page) return;

    page.title = pageTitleInput.textContent.trim() || 'Tanpa Judul';
    page.content = pageContent.innerHTML;

    // Collect decorations
    const decorations = [];
    decorationsLayer.querySelectorAll('.sticky-note').forEach(el => {
      decorations.push({
        type: 'sticky',
        id: el.id,
        color: el.style.backgroundColor,
        text: el.querySelector('.sticky-body').innerHTML,
        x: parseFloat(el.style.left),
        y: parseFloat(el.style.top)
      });
    });

    decorationsLayer.querySelectorAll('.sticker-badge').forEach(el => {
      decorations.push({
        type: 'sticker',
        id: el.id,
        text: el.getAttribute('data-text'),
        x: parseFloat(el.style.left),
        y: parseFloat(el.style.top)
      });
    });

    decorationsLayer.querySelectorAll('.washi-strip').forEach(el => {
      decorations.push({
        type: 'washi',
        id: el.id,
        style: el.getAttribute('data-washi-style'),
        x: parseFloat(el.style.left),
        y: parseFloat(el.style.top)
      });
    });

    decorationsLayer.querySelectorAll('.uni-sticker').forEach(el => {
      decorations.push({
        type: 'unisticker',
        id: el.id,
        uniCode: el.getAttribute('data-uni-code'),
        uniName: el.getAttribute('data-uni-name'),
        icon: el.getAttribute('data-uni-icon'),
        x: parseFloat(el.style.left),
        y: parseFloat(el.style.top)
      });
    });

    page.decorations = decorations;
  }

  function saveToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notebookData));
  }

  pageTitleInput.addEventListener('input', () => {
    triggerAutoSave();
    const subData = notebookData.subjects[currentSubject];
    const page = subData.pages[subData.activePageIndex];
    if (page) {
      page.title = pageTitleInput.textContent.trim() || 'Tanpa Judul';
      renderPageList();
    }
  });

  // === DECORATION STUDIO DRAWER TOGGLE ===
  const openDrawer = () => decoDrawer.classList.add('open');
  const toggleDrawer = () => decoDrawer.classList.toggle('open');
  const closeDrawer = () => decoDrawer.classList.remove('open');

  if (btnToggleDeco) btnToggleDeco.addEventListener('click', toggleDrawer);
  if (btnCloseDrawer) btnCloseDrawer.addEventListener('click', closeDrawer);

  const btnQuickStickers = document.getElementById('btn-quick-stickers');
  if (btnQuickStickers) btnQuickStickers.addEventListener('click', openDrawer);

  const btnFloatingOpen = document.getElementById('btn-floating-open-drawer');
  if (btnFloatingOpen) btnFloatingOpen.addEventListener('click', openDrawer);

  // === MAKE ELEMENTS DRAGGABLE ===
  function makeDraggable(el) {
    let isDragging = false;
    let startX, startY, origX, origY;

    el.addEventListener('mousedown', (e) => {
      if (e.target.classList.contains('sticky-del-btn') || e.target.classList.contains('sticker-del-btn') || e.target.classList.contains('sticky-body')) {
        return;
      }
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      origX = parseFloat(el.style.left) || 0;
      origY = parseFloat(el.style.top) || 0;

      function onMouseMove(moveEvent) {
        if (!isDragging) return;
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;
        el.style.left = `${Math.max(10, Math.min(650, origX + dx))}px`;
        el.style.top = `${Math.max(10, Math.min(700, origY + dy))}px`;
      }

      function onMouseUp() {
        if (isDragging) {
          isDragging = false;
          window.removeEventListener('mousemove', onMouseMove);
          window.removeEventListener('mouseup', onMouseUp);
          triggerAutoSave();
        }
      }

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    });
  }

  // === CREATE STICKY NOTE ===
  function createStickyElement(color, text = 'Catatan memo...', x = 480, y = 80, id = null) {
    const stickyId = id || 'st_' + Date.now();
    const div = document.createElement('div');
    div.id = stickyId;
    div.className = 'sticky-note';
    div.style.backgroundColor = color;
    div.style.left = `${x}px`;
    div.style.top = `${y}px`;

    div.innerHTML = `
      <div class="sticky-tape-top"></div>
      <button class="sticky-del-btn" title="Hapus Memo">✕</button>
      <div class="sticky-body" contenteditable="true">${text}</div>
    `;

    div.querySelector('.sticky-del-btn').addEventListener('click', () => {
      div.remove();
      triggerAutoSave();
    });

    div.querySelector('.sticky-body').addEventListener('input', triggerAutoSave);

    makeDraggable(div);
    decorationsLayer.appendChild(div);
  }

  document.querySelectorAll('.btn-create-sticky').forEach(btn => {
    btn.addEventListener('click', () => {
      const color = btn.getAttribute('data-color');
      const randomY = 60 + Math.floor(Math.random() * 200);
      createStickyElement(color, '📌 Tulis memo penting...', 460, randomY);
      triggerAutoSave();
    });
  });

  // === CREATE STICKER ===
  function createStickerElement(text, x = 400, y = 40, id = null) {
    const stickerId = id || 'stk_' + Date.now();
    const div = document.createElement('div');
    div.id = stickerId;
    div.className = 'sticker-badge';
    div.setAttribute('data-text', text);
    div.style.left = `${x}px`;
    div.style.top = `${y}px`;

    div.innerHTML = `
      <span>${text}</span>
      <button class="sticker-del-btn" title="Hapus">✕</button>
    `;

    div.querySelector('.sticker-del-btn').addEventListener('click', () => {
      div.remove();
      triggerAutoSave();
    });

    makeDraggable(div);
    decorationsLayer.appendChild(div);
  }

  document.querySelectorAll('.sticker-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const text = btn.getAttribute('data-sticker');
      const randomY = 40 + Math.floor(Math.random() * 250);
      const randomX = 350 + Math.floor(Math.random() * 150);
      createStickerElement(text, randomX, randomY);
      triggerAutoSave();
    });
  });

  // === CREATE UNIVERSITY STICKER ===
  function createUniStickerElement(uniCode, uniName, icon = '🏛️', x = 420, y = 60, id = null) {
    const stickerId = id || 'uni_' + Date.now();
    const div = document.createElement('div');
    div.id = stickerId;
    div.className = `uni-sticker uni-${uniCode}`;
    div.setAttribute('data-uni-code', uniCode);
    div.setAttribute('data-uni-name', uniName);
    div.setAttribute('data-uni-icon', icon);
    div.style.left = `${x}px`;
    div.style.top = `${y}px`;

    div.innerHTML = `
      <div class="uni-sticker-icon">${icon}</div>
      <span>${uniName}</span>
      <button class="sticker-del-btn" style="color:inherit;opacity:0.6;" title="Hapus">✕</button>
    `;

    div.querySelector('.sticker-del-btn').addEventListener('click', () => {
      div.remove();
      triggerAutoSave();
    });

    makeDraggable(div);
    decorationsLayer.appendChild(div);
  }

  document.querySelectorAll('.btn-create-uni').forEach(btn => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-uni-code');
      const name = btn.getAttribute('data-uni-name');
      const icon = btn.getAttribute('data-uni-icon') || '🎓';
      const randomY = 50 + Math.floor(Math.random() * 240);
      const randomX = 340 + Math.floor(Math.random() * 160);
      createUniStickerElement(code, name, icon, randomX, randomY);
      triggerAutoSave();
    });
  });

  // === CREATE WASHI TAPE ===
  function createWashiElement(style, x = 420, y = 30, id = null) {
    const washiId = id || 'ws_' + Date.now();
    const div = document.createElement('div');
    div.id = washiId;
    div.className = `washi-strip washi-${style}`;
    div.setAttribute('data-washi-style', style);
    div.style.left = `${x}px`;
    div.style.top = `${y}px`;

    div.addEventListener('dblclick', () => {
      if (confirm('Hapus washi tape ini?')) {
        div.remove();
        triggerAutoSave();
      }
    });

    makeDraggable(div);
    decorationsLayer.appendChild(div);
  }

  document.querySelectorAll('.btn-create-washi').forEach(btn => {
    btn.addEventListener('click', () => {
      const style = btn.getAttribute('data-style');
      createWashiElement(style, 400, 30 + Math.floor(Math.random() * 200));
      triggerAutoSave();
    });
  });

  // === PRINT / EXPORT PDF ===
  if (btnExportPdf) {
    btnExportPdf.addEventListener('click', () => {
      window.print();
    });
  }

  // Initial render
  renderActivePage();
});
