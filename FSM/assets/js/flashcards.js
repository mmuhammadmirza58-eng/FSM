/**
 * NebulaStudy — Flashcards Engine
 * Self-made flashcards manager with 3D flip, keyboard controls,
 * active recall assessment, and localStorage sync.
 */

document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'nebulastudy_flashcards';
  const USER_KEY = 'nebulastudy_user';

  // Elements
  const cardFlipper = document.getElementById('card-flipper');
  const flashcardScene = document.getElementById('flashcard-scene');
  const cardTextFront = document.getElementById('card-text-front');
  const cardTextBack = document.getElementById('card-text-back');
  const cardSubjectFront = document.getElementById('card-subject-front');
  const cardSubjectBack = document.getElementById('card-subject-back');
  const cardIndexIndicator = document.getElementById('card-index-indicator');
  const btnPrevCard = document.getElementById('btn-prev-card');
  const btnNextCard = document.getElementById('btn-next-card');
  const btnShuffle = document.getElementById('btn-shuffle-deck');
  const btnResetStats = document.getElementById('btn-reset-stats');
  const deckCardsGrid = document.getElementById('deck-cards-grid');
  const statsTotalCount = document.getElementById('stats-total-count');
  const categoryFilters = document.getElementById('fc-category-filters');
  const btnOpenCreateModal = document.getElementById('btn-open-create-modal');
  const modalCreate = document.getElementById('fc-create-modal');
  const btnCloseModal = document.getElementById('btn-close-modal');
  const formCreateCard = document.getElementById('form-create-card');
  const userDisplayName = document.getElementById('user-display-name');
  const btnLogout = document.getElementById('btn-logout');

  // Load User Data
  const user = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  if (user && userDisplayName) {
    userDisplayName.textContent = user.name || 'Pejuang UTBK';
  }

  if (btnLogout) {
    btnLogout.addEventListener('click', () => {
      if (confirm('Keluar dari akun belajar?')) {
        localStorage.removeItem(USER_KEY);
        window.location.href = '../index.html';
      }
    });
  }

  // Starter Default UTBK Flashcards (jika pengguna baru)
  const DEFAULT_CARDS = [
    {
      id: 'fc_1',
      subject: 'tps-pk',
      subjectName: 'Pengetahuan Kuantitatif',
      question: 'Bagaimana rumus jumlah dan hasil kali akar-akar persamaan kuadrat ax² + bx + c = 0?',
      answer: '• x₁ + x₂ = -b / a\n• x₁ · x₂ = c / a\n• Selisih akar: |x₁ - x₂| = √D / a  (dengan D = b² - 4ac)',
      mastery: 'new'
    },
    {
      id: 'fc_2',
      subject: 'pen-mat',
      subjectName: 'Penalaran Matematika',
      question: 'Rumus cepat suku ke-n dan jumlah deret geometri tak hingga konvergen?',
      answer: '• Suku ke-n: Uₙ = a · rⁿ⁻¹\n• Deret Tak Hingga: S∞ = a / (1 - r)\n• Syarat konvergen: |r| < 1 (-1 < r < 1)',
      mastery: 'new'
    },
    {
      id: 'fc_3',
      subject: 'tps-pk',
      subjectName: 'Pengetahuan Kuantitatif',
      question: 'Rumus Rata-Rata Gabungan (Weighted Mean)?',
      answer: 'x̄_gab = (n₁·x̄₁ + n₂·x̄₂ + ... + nₖ·x̄ₖ) / (n₁ + n₂ + ... + nₖ)\n\n💡 Trik Cepat: Gunakan metode selisih timbangan untuk menghitung rasio jumlah orang!',
      mastery: 'new'
    },
    {
      id: 'fc_4',
      subject: 'tps-pu',
      subjectName: 'Penalaran Umum',
      question: 'Perbedaan Modus Ponens, Modus Tollens, dan Silogisme?',
      answer: '1. Modus Ponens: (P → Q) & P  =>  Kesimpulan: Q\n2. Modus Tollens: (P → Q) & ~Q  =>  Kesimpulan: ~P\n3. Silogisme: (P → Q) & (Q → R)  =>  Kesimpulan: P → R\n\n⚠️ Hati-hati: (P → Q) & Q TIDAK bisa disimpulkan P!',
      mastery: 'new'
    },
    {
      id: 'fc_5',
      subject: 'tps-pk',
      subjectName: 'Pengetahuan Kuantitatif',
      question: 'Rumus Kecepatan Rata-Rata untuk perjalanan pulang-pergi dengan jarak yang sama?',
      answer: 'v_avg = (2 · v₁ · v₂) / (v₁ + v₂)\n\n⚠️ Bukan (v₁ + v₂) / 2 karena waktu tempuh berbeda saat kecepatan berubah!',
      mastery: 'new'
    },
    {
      id: 'fc_6',
      subject: 'tps-pbm',
      subjectName: 'PBM & PPU',
      question: 'Kaidah Penulisan Kata Berimbuhan "meN-" yang luluh (K, T, S, P)?',
      answer: 'Huruf K, T, S, P luluh jika diikuti huruf vokal (contoh: me- + tulis = menulis).\n\n⚠️ Pengecualian: TIDAK luluh jika diikuti konsonan rangkap/gugus konsonan (contoh: me- + kritik = mengkritik, memproses, mentransfer).',
      mastery: 'new'
    }
  ];

  let flashcards = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  if (!flashcards || flashcards.length === 0) {
    flashcards = DEFAULT_CARDS;
    saveFlashcards();
  }

  let currentCategory = 'all';
  let activeCards = [...flashcards];
  let currentIndex = 0;

  function saveFlashcards() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(flashcards));
  }

  function getSubjectName(subCode) {
    const map = {
      'tps-pk': 'Pengetahuan Kuantitatif',
      'pen-mat': 'Penalaran Matematika',
      'tps-pu': 'Penalaran Umum',
      'tps-pbm': 'PBM & PPU',
      'tps-ppu': 'PPU',
      'lit-indo': 'Literasi B. Indonesia',
      'lit-ing': 'Literasi B. Inggris',
      'saintek': 'TKA Sains'
    };
    return map[subCode] || 'Materi UTBK';
  }

  function filterCards(cat) {
    currentCategory = cat;
    if (cat === 'all') {
      activeCards = [...flashcards];
    } else {
      activeCards = flashcards.filter(c => c.subject === cat);
    }
    currentIndex = 0;
    renderCurrentCard();
    renderDeckGrid();
  }

  function renderCurrentCard() {
    if (activeCards.length === 0) {
      cardTextFront.textContent = 'Belum ada kartu di mata pelajaran ini. Klik "+ Tulis Flashcard Baru" untuk membuatnya!';
      cardTextBack.textContent = 'Belum ada jawaban.';
      cardSubjectFront.textContent = 'Kosong';
      cardSubjectBack.textContent = 'Kosong';
      cardIndexIndicator.textContent = '0 / 0';
      statsTotalCount.textContent = '0';
      return;
    }

    if (currentIndex >= activeCards.length) currentIndex = activeCards.length - 1;
    if (currentIndex < 0) currentIndex = 0;

    const card = activeCards[currentIndex];
    cardTextFront.textContent = card.question;
    cardTextBack.textContent = card.answer;
    cardSubjectFront.textContent = card.subjectName || getSubjectName(card.subject);
    cardSubjectBack.textContent = card.subjectName || getSubjectName(card.subject);
    cardIndexIndicator.textContent = `${currentIndex + 1} / ${activeCards.length}`;
    statsTotalCount.textContent = activeCards.length;

    // Reset flip when switching cards
    cardFlipper.classList.remove('is-flipped');
  }

  function renderDeckGrid() {
    deckCardsGrid.innerHTML = '';
    activeCards.forEach((card, idx) => {
      const item = document.createElement('div');
      item.className = 'deck-item-card';
      item.innerHTML = `
        <div class="deck-item-q">${escapeHTML(card.question.substring(0, 75))}${card.question.length > 75 ? '...' : ''}</div>
        <div class="deck-item-a">${escapeHTML(card.answer.substring(0, 60))}${card.answer.length > 60 ? '...' : ''}</div>
        <div class="deck-item-footer">
          <span style="color:#a855f7;font-weight:600;">${card.subjectName || getSubjectName(card.subject)}</span>
          <button class="deck-del-btn" data-id="${card.id}" title="Hapus Kartu">🗑️</button>
        </div>
      `;

      item.addEventListener('click', (e) => {
        if (e.target.classList.contains('deck-del-btn')) return;
        currentIndex = idx;
        renderCurrentCard();
        flashcardScene.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });

      const delBtn = item.querySelector('.deck-del-btn');
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (confirm('Hapus flashcard ini dari koleksimu?')) {
          flashcards = flashcards.filter(c => c.id !== card.id);
          saveFlashcards();
          filterCards(currentCategory);
        }
      });

      deckCardsGrid.appendChild(item);
    });
  }

  function escapeHTML(str) {
    const p = document.createElement('p');
    p.textContent = str;
    return p.innerHTML;
  }

  // === CARD FLIP INTERACTION ===
  flashcardScene.addEventListener('click', () => {
    cardFlipper.classList.toggle('is-flipped');
  });

  // Next / Prev Card
  btnPrevCard.addEventListener('click', () => {
    if (activeCards.length === 0) return;
    currentIndex = (currentIndex - 1 + activeCards.length) % activeCards.length;
    renderCurrentCard();
  });

  btnNextCard.addEventListener('click', () => {
    if (activeCards.length === 0) return;
    currentIndex = (currentIndex + 1) % activeCards.length;
    renderCurrentCard();
  });

  // Keyboard Shortcuts (Space to flip, Left/Right arrow to navigate)
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) {
      return;
    }
    if (e.code === 'Space') {
      e.preventDefault();
      cardFlipper.classList.toggle('is-flipped');
    } else if (e.code === 'ArrowLeft') {
      e.preventDefault();
      btnPrevCard.click();
    } else if (e.code === 'ArrowRight') {
      e.preventDefault();
      btnNextCard.click();
    }
  });

  // Shuffle Deck
  btnShuffle.addEventListener('click', () => {
    if (activeCards.length <= 1) return;
    for (let i = activeCards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [activeCards[i], activeCards[j]] = [activeCards[j], activeCards[i]];
    }
    currentIndex = 0;
    renderCurrentCard();
  });

  // Confidence Rating Buttons
  document.getElementById('btn-rate-hard').addEventListener('click', () => {
    if (activeCards[currentIndex]) {
      activeCards[currentIndex].mastery = 'hard';
      saveFlashcards();
      btnNextCard.click();
    }
  });

  document.getElementById('btn-rate-med').addEventListener('click', () => {
    if (activeCards[currentIndex]) {
      activeCards[currentIndex].mastery = 'medium';
      saveFlashcards();
      btnNextCard.click();
    }
  });

  document.getElementById('btn-rate-easy').addEventListener('click', () => {
    if (activeCards[currentIndex]) {
      activeCards[currentIndex].mastery = 'easy';
      saveFlashcards();
      btnNextCard.click();
    }
  });

  // Category Filter Buttons
  categoryFilters.querySelectorAll('.btn-cat-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      categoryFilters.querySelectorAll('.btn-cat-filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterCards(btn.getAttribute('data-cat'));
    });
  });

  // === CREATE NEW FLASHCARD MODAL ===
  btnOpenCreateModal.addEventListener('click', () => {
    modalCreate.classList.add('open');
    document.getElementById('fc-input-q').focus();
  });

  btnCloseModal.addEventListener('click', () => {
    modalCreate.classList.remove('open');
  });

  modalCreate.addEventListener('click', (e) => {
    if (e.target === modalCreate) modalCreate.classList.remove('open');
  });

  // Quick Symbol Buttons inside modal
  document.querySelectorAll('.btn-quick-sym').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const sym = btn.getAttribute('data-insert');
      const parentGroup = btn.closest('.form-group');
      const textarea = parentGroup ? parentGroup.querySelector('textarea') : null;
      if (textarea) {
        textarea.focus();
        const start = textarea.selectionStart ?? textarea.value.length;
        const end = textarea.selectionEnd ?? textarea.value.length;
        const val = textarea.value;
        textarea.value = val.substring(0, start) + sym + val.substring(end);
        textarea.selectionStart = textarea.selectionEnd = start + sym.length;
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
  });

  // Modal Math Button trigger
  const modalMathBtn = document.getElementById('modal-math-btn');
  if (modalMathBtn && window.NebulaMathPad) {
    modalMathBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.NebulaMathPad.toggle(true);
    });
  }

  // Handle Form Submit
  formCreateCard.addEventListener('submit', (e) => {
    e.preventDefault();
    const subCode = document.getElementById('fc-input-subject').value;
    const q = document.getElementById('fc-input-q').value.trim();
    const a = document.getElementById('fc-input-a').value.trim();

    if (!q || !a) return;

    const newCard = {
      id: 'fc_' + Date.now(),
      subject: subCode,
      subjectName: getSubjectName(subCode),
      question: q,
      answer: a,
      mastery: 'new'
    };

    flashcards.unshift(newCard);
    saveFlashcards();

    // Reset & Close
    formCreateCard.reset();
    modalCreate.classList.remove('open');

    filterCards(currentCategory);
    currentIndex = 0;
    renderCurrentCard();
  });

  // Reset Stats
  btnResetStats.addEventListener('click', () => {
    if (confirm('Reset status hafalan semua kartu?')) {
      flashcards.forEach(c => c.mastery = 'new');
      saveFlashcards();
      alert('Status pemahaman kartu telah direset!');
    }
  });

  // Initial render
  filterCards('all');
});
