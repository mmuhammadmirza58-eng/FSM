/**
 * NebulaStudy — UTBK Math & Formula Virtual Keyboard Pad
 * High-yield formulas for UTBK (PK, Penalaran Matematika, TKA Saintek) & Math Symbols.
 */

window.NebulaMathPad = (function () {
  'use strict';

  // Complete UTBK Formula Database
  const UTBK_FORMULAS = {
    aljabar: [
      { name: 'Rumus ABC (Akar Kuadrat)', code: 'x = (-b ± √(b² - 4ac)) / (2a)', sub: 'Mencari akar persamaan ax² + bx + c = 0' },
      { name: 'Jumlah Akar (x₁ + x₂)', code: 'x₁ + x₂ = -b / a', sub: 'Hubungan koefisien & akar kuadrat' },
      { name: 'Hasil Kali Akar (x₁ · x₂)', code: 'x₁ · x₂ = c / a', sub: 'Hubungan koefisien & akar kuadrat' },
      { name: 'Selisih Kuadrat', code: 'a² - b² = (a - b)(a + b)', sub: 'Faktorisasi cepat sering di UTBK' },
      { name: 'Kuadrat Suku Dua', code: '(a ± b)² = a² ± 2ab + b²', sub: 'Pengembangan bentuk aljabar' },
      { name: 'Diskriminan', code: 'D = b² - 4ac', sub: 'D > 0 (2 akar real beda), D = 0 (kembar), D < 0 (imajiner)' },
      { name: 'Titik Puncak Parabola', code: '(xₚ, yₚ) = (-b / 2a, -D / 4a)', sub: 'Sumbu simetri & nilai ekstrem maksimum/minimum' }
    ],
    deret: [
      { name: 'Suku ke-n Aritmatika', code: 'Uₙ = a + (n - 1)b', sub: 'Barisan dengan beda tetap b' },
      { name: 'Jumlah n Suku Aritmatika', code: 'Sₙ = n/2 · (2a + (n - 1)b)', sub: 'Deret penjumlahan aritmatika' },
      { name: 'Suku Tengah Aritmatika', code: 'Uₜ = (a + Uₙ) / 2', sub: 'Nilai tengah jika n ganjil' },
      { name: 'Suku ke-n Geometri', code: 'Uₙ = a · rⁿ⁻¹', sub: 'Barisan dengan rasio r' },
      { name: 'Jumlah n Suku Geometri', code: 'Sₙ = a(rⁿ - 1) / (r - 1)', sub: 'Untuk r > 1' },
      { name: 'Deret Geometri Tak Hingga', code: 'S∞ = a / (1 - r)', sub: 'Konvergen dengan syarat |r| < 1' }
    ],
    eksponen: [
      { name: 'Perkalian Eksponen', code: 'aᵐ · aⁿ = aᵐ⁺ⁿ', sub: 'Pangkat dijumlahkan jika basis sama' },
      { name: 'Pembagian Eksponen', code: 'aᵐ / aⁿ = aᵐ⁻ⁿ', sub: 'Pangkat dikurangkan jika basis sama' },
      { name: 'Pangkat Dipangkatkan', code: '(aᵐ)ⁿ = aᵐⁿ', sub: 'Pangkat dikalikan' },
      { name: 'Penjumlahan Logaritma', code: 'ᵃlog(x · y) = ᵃlog(x) + ᵃlog(y)', sub: 'Sifat dasar logaritma' },
      { name: 'Pengurangan Logaritma', code: 'ᵃlog(x / y) = ᵃlog(x) - ᵃlog(y)', sub: 'Sifat pembagian logaritma' },
      { name: 'Ubah Basis Logaritma', code: 'ᵃlog(b) = (ᶜlog b) / (ᶜlog a)', sub: 'Sangat sering di soal UTBK' },
      { name: 'Pangkat Basis & Numerus', code: 'ᵃᵐlog(bⁿ) = (n / m) · ᵃlog(b)', sub: 'Penyederhanaan eksponen logaritma' }
    ],
    peluang: [
      { name: 'Peluang Kejadian A', code: 'P(A) = n(A) / n(S)', sub: 'Frekuensi harapan = P(A) · N' },
      { name: 'Permutasi (Urutan Penting)', code: 'P(n, k) = n! / (n - k)!', sub: 'Contoh: Juara 1, 2, 3 atau nomor urut' },
      { name: 'Kombinasi (Urutan Bebas)', code: 'C(n, k) = n! / (k!(n - k)!)', sub: 'Contoh: Memilih tim, jabat tangan, bola' },
      { name: 'Permutasi Siklis (Melingkar)', code: 'P_siklis = (n - 1)!', sub: 'Posisi duduk melingkar' },
      { name: 'Peluang Gabungan Dua Kejadian', code: 'P(A ∪ B) = P(A) + P(B) - P(A ∩ B)', sub: 'Aturan penjumlahan peluang' },
      { name: 'Peluang Bersyarat', code: 'P(A | B) = P(A ∩ B) / P(B)', sub: 'Peluang kejadian A setelah B terjadi' }
    ],
    statistika: [
      { name: 'Rata-Rata (Mean)', code: 'x̄ = Σxᵢ / n', sub: 'Jumlah semua data dibagi banyak data' },
      { name: 'Rata-Rata Gabungan', code: 'x̄_gab = (n₁x̄₁ + n₂x̄₂) / (n₁ + n₂)', sub: 'Tipe soal favorit di Pengetahuan Kuantitatif' },
      { name: 'Jangkauan (Range)', code: 'R = x_max - x_min', sub: 'Selisih nilai tertinggi dan terendah' },
      { name: 'Jangkauan Antarkuartil', code: 'QR = Q₃ - Q₁', sub: 'Selisih kuartil atas dan kuartil bawah' },
      { name: 'Simpangan Kuartil (Qd)', code: 'Qd = 1/2 · (Q₃ - Q₁)', sub: 'Setengah jangkauan antarkuartil' },
      { name: 'Ragam / Varians', code: 'S² = Σ(xᵢ - x̄)² / n', sub: 'Ukuran persebaran data dari mean' }
    ],
    kuantitatif: [
      { name: 'Untung & Rugi (%)', code: '%U = (HJ - HB) / HB · 100%', sub: 'Aritmatika sosial ekonomi' },
      { name: 'Kecepatan, Jarak & Waktu', code: 's = v · t  |  v = s / t  |  t = s / v', sub: 'Konsep gerak lurus dasar' },
      { name: 'Kecepatan Rata-Rata', code: 'v_avg = (s₁ + s₂) / (t₁ + t₂)', sub: 'Total jarak per total waktu tempuh' },
      { name: 'Kerja Bersama (Waktu Total)', code: '1/t_tot = 1/t₁ + 1/t₂', sub: 'Dua orang/mesin bekerja bersama' },
      { name: 'Papasan Searah / Berlawanan', code: 't_temu = Jarak / (v₁ + v₂)', sub: 'Waktu bertemu saat bergerak berhadapan' },
      { name: 'Perbandingan Berbalik Nilai', code: 'a₁ · b₁ = a₂ · b₂', sub: 'Jumlah pekerja vs lama hari pengerjaan' }
    ],
    trigonometri: [
      { name: 'Identitas Pythagoras', code: 'sin²(x) + cos²(x) = 1', sub: 'Identitas dasar trigonometri' },
      { name: 'Aturan Sinus', code: 'a / sin(A) = b / sin(B) = c / sin(C)', sub: 'Segitiga sembarang jika sudut diketahui' },
      { name: 'Aturan Cosinus', code: 'a² = b² + c² - 2bc · cos(A)', sub: 'Segitiga sembarang jika sisi diketahui' },
      { name: 'Luas Segitiga Trigonometri', code: 'L = 1/2 · a · b · sin(C)', sub: 'Luas segitiga dengan sudut apit' },
      { name: 'Sudut Ganda Sinus', code: 'sin(2x) = 2 · sin(x) · cos(x)', sub: 'Rumus sudut rangkap' },
      { name: 'Sudut Ganda Cosinus', code: 'cos(2x) = cos²(x) - sin²(x) = 2cos²(x) - 1', sub: 'Rumus sudut rangkap cosinus' }
    ],
    kalkulus: [
      { name: 'Turunan Fungsi Pangkat', code: 'd/dx [a · xⁿ] = a · n · xⁿ⁻¹', sub: 'Turunan aljabar dasar' },
      { name: 'Turunan Perkalian (u · v)', code: '(u · v)\' = u\'v + uv\'', sub: 'Aturan produk turunan' },
      { name: 'Turunan Pembagian (u / v)', code: '(u / v)\' = (u\'v - uv\') / v²', sub: 'Aturan pembagian turunan' },
      { name: 'Syarat Titik Stasioner', code: 'f\'(x) = 0', sub: 'Mencari nilai maksimum, minimum, titik belok' },
      { name: 'Integral Aljabar', code: '∫ a·xⁿ dx = (a / (n + 1)) · xⁿ⁺¹ + C', sub: 'Integral tak tentu (n ≠ -1)' }
    ]
  };

  const SYMBOLS = [
    '²', '³', 'ⁿ', '⁺', '⁻', '½', '¼', '¾',
    '√', '∛', '±', '≠', '≤', '≥', '≈', '∝',
    '·', '×', '÷', 'π', 'θ', 'α', 'β', 'Δ',
    'Σ', '∫', 'lim', '∞', 'log', 'ln', 'sin', 'cos',
    'tan', 'f(x)', 'P(A)', 'C(n,k)', 'P(n,k)', 'x̄', '∈', '∉'
  ];

  let lastActiveEditable = null;
  let dockElement = null;

  // Track currently active editable element or input
  document.addEventListener('focusin', (e) => {
    if (e.target.isContentEditable || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
      lastActiveEditable = e.target;
    }
  });

  function insertTextAtCursor(text) {
    let target = lastActiveEditable;

    // Fallback: If modal is open, target whichever textarea is present
    const modal = document.getElementById('fc-create-modal');
    if (modal && modal.classList.contains('open')) {
      const qInput = document.getElementById('fc-input-q');
      const aInput = document.getElementById('fc-input-a');
      if (!target || (target !== qInput && target !== aInput)) {
        target = document.activeElement === aInput ? aInput : qInput;
      }
    }

    // Fallback: Check document.activeElement
    if (!target && (document.activeElement.isContentEditable || document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) {
      target = document.activeElement;
    }

    if (target && target.isContentEditable) {
      target.focus();
      document.execCommand('insertText', false, text);
      lastActiveEditable = target;
    } else if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
      target.focus();
      const start = target.selectionStart ?? target.value.length;
      const end = target.selectionEnd ?? target.value.length;
      const val = target.value;
      target.value = val.substring(0, start) + text + val.substring(end);
      target.selectionStart = target.selectionEnd = start + text.length;
      target.dispatchEvent(new Event('input', { bubbles: true }));
      lastActiveEditable = target;
    } else {
      // Copy to clipboard with visual toast
      navigator.clipboard.writeText(text).then(() => {
        showToast(`📋 Rumus disalin: "${text}"`);
      });
    }
  }

  function showToast(msg) {
    let toast = document.getElementById('nebula-math-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'nebula-math-toast';
      toast.style.cssText = `
        position: fixed;
        bottom: 24px;
        left: 50%;
        transform: translateX(-50%) translateY(100px);
        background: rgba(15, 23, 42, 0.95);
        border: 1px solid rgba(168, 85, 247, 0.5);
        color: #f1f5f9;
        font-family: 'Space Grotesk', sans-serif;
        font-size: 0.85rem;
        font-weight: 600;
        padding: 10px 20px;
        border-radius: 9999px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.6), 0 0 20px rgba(168,85,247,0.3);
        z-index: 99999;
        transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s;
        pointer-events: none;
        opacity: 0;
      `;
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(100px)';
    }, 2000);
  }

  function createDockHTML() {
    const dock = document.createElement('div');
    dock.id = 'math-keyboard-dock';
    dock.className = 'math-dock';
    dock.innerHTML = `
      <div class="math-dock-header">
        <div class="math-dock-title">
          <span class="math-icon-badge">∑</span>
          <span>Keyboard Rumus & Simbol UTBK</span>
        </div>
        <button class="math-dock-close" id="btn-close-math-dock" title="Tutup Keyboard">✕</button>
      </div>

      <div class="math-tabs-bar" id="math-category-tabs">
        <button class="math-tab-btn active" data-cat="aljabar">Aljabar & Kuadrat</button>
        <button class="math-tab-btn" data-cat="deret">Barisan & Deret</button>
        <button class="math-tab-btn" data-cat="eksponen">Eksponen & Logaritma</button>
        <button class="math-tab-btn" data-cat="peluang">Peluang & Kombinasi</button>
        <button class="math-tab-btn" data-cat="statistika">Statistika</button>
        <button class="math-tab-btn" data-cat="kuantitatif">Pengetahuan Kuantitatif</button>
        <button class="math-tab-btn" data-cat="trigonometri">Trigonometri</button>
        <button class="math-tab-btn" data-cat="kalkulus">Kalkulus / Turunan</button>
      </div>

      <div class="math-dock-body">
        <!-- Left: Symbols Pad -->
        <div class="math-symbols-col">
          <span class="symbols-label">Simbol & Notasi</span>
          <div class="symbols-grid" id="math-symbols-grid"></div>
        </div>

        <!-- Right: Formulas List -->
        <div class="math-formulas-col">
          <div class="formulas-header-info">
            <span class="formulas-label" id="active-cat-label">Rumus Aljabar & Kuadrat UTBK</span>
            <span class="formula-hint">💡 Klik rumus untuk langsung menempelkannya</span>
          </div>
          <div class="formulas-list-grid" id="math-formulas-list"></div>
        </div>
      </div>
    `;

    document.body.appendChild(dock);
    dockElement = dock;

    // Prevent focus loss when clicking buttons inside dock
    dock.addEventListener('mousedown', (e) => {
      if (e.target.tagName === 'BUTTON' || e.target.closest('.formula-card') || e.target.classList.contains('sym-key')) {
        e.preventDefault();
      }
    });

    // Populate Symbols
    const symGrid = dock.querySelector('#math-symbols-grid');
    SYMBOLS.forEach(sym => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sym-key';
      btn.textContent = sym;
      btn.title = `Sisipkan ${sym}`;
      btn.addEventListener('click', () => {
        insertTextAtCursor(sym);
      });
      symGrid.appendChild(btn);
    });

    // Populate Formulas for active category
    renderFormulas('aljabar');

    // Category Tabs Switching
    dock.querySelectorAll('.math-tab-btn').forEach(tab => {
      tab.addEventListener('click', () => {
        dock.querySelectorAll('.math-tab-btn').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const cat = tab.getAttribute('data-cat');
        dock.querySelector('#active-cat-label').textContent = `Rumus ${tab.textContent} UTBK`;
        renderFormulas(cat);
      });
    });

    // Close button
    dock.querySelector('#btn-close-math-dock').addEventListener('click', () => {
      toggle(false);
    });
  }

  function renderFormulas(category) {
    const listContainer = dockElement.querySelector('#math-formulas-list');
    listContainer.innerHTML = '';
    const formulas = UTBK_FORMULAS[category] || [];

    formulas.forEach(item => {
      const card = document.createElement('div');
      card.className = 'formula-card';
      card.innerHTML = `
        <span class="formula-card-title">${item.name}</span>
        <span class="formula-card-code">${item.code}</span>
        <span class="formula-card-sub">${item.sub}</span>
      `;
      card.addEventListener('click', () => {
        insertTextAtCursor(item.code);
      });
      listContainer.appendChild(card);
    });
  }

  function toggle(show) {
    if (!dockElement) createDockHTML();
    let isOpen;
    if (typeof show === 'boolean') {
      isOpen = show;
      if (show) dockElement.classList.add('open');
      else dockElement.classList.remove('open');
    } else {
      isOpen = dockElement.classList.toggle('open');
    }

    if (isOpen) {
      document.body.classList.add('math-dock-active');
    } else {
      document.body.classList.remove('math-dock-active');
    }
  }

  // Auto initialize on DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    createDockHTML();

    // Attach to any button with data-math-toggle
    document.querySelectorAll('.btn-math-toggle, #btn-math-pad, #modal-math-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        toggle();
      });
    });
  });

  return {
    toggle,
    insert: insertTextAtCursor,
    formulas: UTBK_FORMULAS
  };
})();
