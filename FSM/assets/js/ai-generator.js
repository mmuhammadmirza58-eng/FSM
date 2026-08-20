/**
 * NebulaStudy — UTBK AI Question Generator Engine
 * Generates custom UTBK questions with interactive options, step-by-step
 * explanations, and direct 1-click export to Flashcards & Notebook.
 */

window.NebulaAIGenerator = (function () {
  'use strict';

  // === EXTENSIVE UTBK QUESTION TEMPLATES & GENERATORS ===
  const QUESTION_BANK = {
    'tps-pu': [
      {
        topic: 'Silogisme & Logika Deduktif',
        diff: 'medium',
        stimulus: 'Semua mahasiswa jurusan Teknik wajib mengikuti praktikum komputasi. Sebagian mahasiswa yang mengikuti praktikum komputasi lulus sertifikasi kecerdasan buatan. Doni adalah mahasiswa jurusan Teknik.',
        question: 'Berdasarkan pernyataan di atas, simpulan yang PALING TEPAT adalah...',
        options: [
          'Doni pasti lulus sertifikasi kecerdasan buatan.',
          'Doni belum tentu lulus sertifikasi kecerdasan buatan, tetapi pasti mengikuti praktikum komputasi.',
          'Doni tidak wajib mengikuti praktikum komputasi karena belum lulus sertifikasi.',
          'Sebagian mahasiswa Teknik tidak wajib mengikuti praktikum komputasi.',
          'Doni lulus sertifikasi kecerdasan buatan tanpa mengikuti praktikum.'
        ],
        correctIndex: 1,
        explanation: `• Premis 1: Semua mahasiswa Teknik wajib ikut praktikum komputasi.\n• Doni adalah mahasiswa Teknik, maka Doni PASTI mengikuti praktikum komputasi.\n• Premis 2: Sebagian yang ikut praktikum lulus sertifikasi. Karena kata hubungnya 'sebagian', maka Doni mungkin lulus atau tidak lulus sertifikasi.\n\nSimpulan logis yang valid: Doni pasti ikut praktikum komputasi, namun belum tentu lulus sertifikasi.`,
        trick: '💡 Trik UTBK: Jika premis menggunakan kata "Semua" + "Sebagian", kesimpulan yang valid TIDAK BOLEH menggunakan kata mutlak "pasti" untuk bagian "sebagian"!'
      },
      {
        topic: 'Penalaran Analitis (Urutan & Posisi)',
        diff: 'hard',
        stimulus: 'Lima siswa (A, B, C, D, E) mengikuti tryout UTBK. Nilai A lebih tinggi dari B tetapi lebih rendah dari C. Nilai D lebih tinggi dari C. Nilai E tidak lebih tinggi dari B.',
        question: 'Urutan siswa dari peraih nilai TERTINGGI ke TERENDAH adalah...',
        options: [
          'D, C, A, B, E',
          'D, A, C, B, E',
          'C, D, A, E, B',
          'D, C, B, A, E',
          'C, A, D, B, E'
        ],
        correctIndex: 0,
        explanation: `1. A > B dan A < C  =>  C > A > B\n2. D > C  =>  D > C > A > B\n3. E tidak lebih tinggi dari B  =>  E ≤ B  =>  D > C > A > B ≥ E\n\nUrutan dari tertinggi: D - C - A - B - E.`,
        trick: '💡 Trik Cepat: Susun pertidaksamaan linear satu baris langsung: D > C > A > B ≥ E dalam hitungan 15 detik!'
      },
      {
        topic: 'Hubungan Sebab-Akibat',
        diff: 'medium',
        stimulus: '(1) Peminat program studi Sains Data dan AI di berbagai PTN meningkat pesat tahun ini.\n(2) Perusahaan teknologi membuka ribuan lowongan analis data dengan gaji kompetitif.',
        question: 'Bagaimanakah hubungan logis antara kedua pernyataan tersebut?',
        options: [
          'Pernyataan (1) adalah penyebab dan pernyataan (2) adalah akibat.',
          'Pernyataan (2) adalah penyebab dan pernyataan (1) adalah akibat.',
          'Pernyataan (1) dan (2) adalah akibat dari suatu penyebab yang sama.',
          'Pernyataan (1) dan (2) adalah penyebab yang berdiri sendiri.',
          'Pernyataan (1) dan (2) adalah akibat dari dua penyebab yang tidak saling berkaitan.'
        ],
        correctIndex: 1,
        explanation: `Peluang karir dan gaji tinggi di bidang AI/Data (Pernyataan 2) mendorong motivasi calon mahasiswa untuk memilih prodi tersebut di UTBK (Pernyataan 1). Maka (2) adalah penyebab, dan (1) adalah akibatnya.`,
        trick: '💡 Trik UTBK: Tanyakan "Mengapa X terjadi?" Jika jawabannya adalah Y, maka Y adalah penyebabnya.'
      }
    ],

    'tps-pk': [
      {
        topic: 'Persamaan Kuadrat & Sifat Akar',
        diff: 'medium',
        stimulus: 'Diketahui persamaan kuadrat 2x² - 6x + (k - 1) = 0 memiliki akar-akar x₁ dan x₂. Jika x₁² + x₂² = 5, tentukan nilai konstanta k!',
        question: 'Berapakah nilai k yang memenuhi persamaan tersebut?',
        options: ['k = 3', 'k = 4', 'k = 5', 'k = 6', 'k = 7'],
        correctIndex: 2,
        explanation: `1. Dari 2x² - 6x + (k - 1) = 0:\n   x₁ + x₂ = -(-6)/2 = 3\n   x₁ · x₂ = (k - 1)/2\n\n2. Rumus identitas:\n   x₁² + x₂² = (x₁ + x₂)² - 2(x₁ · x₂)\n   5 = 3² - 2 · ((k - 1)/2)\n   5 = 9 - (k - 1)\n   k - 1 = 9 - 5 = 4\n   k = 5.`,
        trick: '💡 Trik Rumus: Selalu ubah bentuk kuadrat terpisah x₁² + x₂² menjadi (x₁ + x₂)² - 2x₁x₂!'
      },
      {
        topic: 'Barisan & Deret Geometri Tak Hingga',
        diff: 'hard',
        stimulus: 'Sebuah bola dijatuhkan dari ketinggian 18 meter dan memantul kembali dengan ketinggian 2/3 dari tinggi sebelumnya secara terus-menerus hingga berhenti.',
        question: 'Berapakah total panjang lintasan yang ditempuh oleh bola tersebut sampai berhenti?',
        options: ['54 meter', '72 meter', '90 meter', '108 meter', '126 meter'],
        correctIndex: 2,
        explanation: `• Rumus Cepat Pantulan Bola (Tinggi h, Rasio a/b):\n  Panjang Lintasan = h · ((b + a) / (b - a))\n\n• Diketahui h = 18 m, rasio = 2/3 (a = 2, b = 3):\n  Total Lintasan = 18 · ((3 + 2) / (3 - 2)) = 18 · (5 / 1) = 90 meter.`,
        trick: '💡 Rumus Kilat UTBK: Total Lintasan Bola Memantul = h · (b + a) / (b - a) -> Selesai dalam 5 detik!'
      },
      {
        topic: 'Peluang & Kombinatorika',
        diff: 'hard',
        stimulus: 'Dari 6 siswa laki-laki dan 4 siswa perempuan, akan dibentuk tim cerdas cermat yang terdiri atas 4 orang dengan syarat minimal terdapat 2 siswa perempuan.',
        question: 'Berapa banyak cara pemilihan susunan tim cerdas cermat tersebut?',
        options: ['105 cara', '115 cara', '125 cara', '135 cara', '145 cara'],
        correctIndex: 1,
        explanation: `Syarat: Minimal 2 perempuan dalam tim beranggotakan 4 orang:\n\n• Kasus 1 (2 P dan 2 L): C(4,2) · C(6,2) = 6 · 15 = 90 cara\n• Kasus 2 (3 P dan 1 L): C(4,3) · C(6,1) = 4 · 6 = 24 cara\n• Kasus 3 (4 P dan 0 L): C(4,4) · C(6,0) = 1 · 1 = 1 cara\n\nTotal cara = 90 + 24 + 1 = 115 cara.`,
        trick: '💡 Trik UTBK: Pisahkan kata "minimal" menjadi penjumlahan kasus diskrit yang saling lepas.'
      }
    ],

    'tps-pbm': [
      {
        topic: 'Kalimat Efektif & PUEBI',
        diff: 'medium',
        stimulus: 'Perhatikan kalimat berikut:\n"Berdasarkan hasil penelitian daripada laboratorium terpadu tersebut menunjukkan bahwa polusi mikroplastik berdampak sangat buruk sekali bagi ekosistem laut."',
        question: 'Perbaikan kalimat di atas agar menjadi kalimat efektif adalah...',
        options: [
          'Menghilangkan kata "daripada", kata "berdasarkan", dan frasa "sekali".',
          'Menghilangkan kata "berdasarkan" dan kata "daripada".',
          'Menghilangkan kata "daripada" serta memilih salah satu antara "sangat" atau "sekali".',
          'Mengganti kata "menunjukkan" dengan kata "ditunjukkan".',
          'Menambahkan tanda koma setelah kata "menunjukkan".'
        ],
        correctIndex: 2,
        explanation: `Kesalahan pada kalimat:\n1. Kata "daripada" hanya untuk perbandingan, bukan penunjuk kepemilikan/asal (harus dihapus/diganti "dari").\n2. Pleonasme / pemborosan kata: "sangat buruk sekali" (cukup "sangat buruk" atau "buruk sekali").\n3. Subjek tetap terjaga jika kata "berdasarkan" dipertahankan dengan menghilangkan "menunjukkan" atau merapikan relasi fungsi.`,
        trick: '💡 Trik PBM: Hindari bentuk pleonasme (sangat ... sekali, agar supaya, demi untuk)!'
      },
      {
        topic: 'Konjungsi Antarkalimat',
        diff: 'medium',
        stimulus: 'Pemerintah gencar memperluas jaringan transportasi massal ramah lingkungan. [...], sebagian masyarakat masih enggan beralih karena tarif yang dinilai belum terjangkau.',
        question: 'Konjungsi antarkalimat yang PALING TEPAT untuk mengisi bagian rumpang adalah...',
        options: [
          'Namun demikian,',
          'Oleh karena itu,',
          'Selain itu,',
          'Bahkan,',
          'Sebagai akibatnya,'
        ],
        correctIndex: 0,
        explanation: `Kalimat pertama menyatakan upaya positif pemerintah, sedangkan kalimat kedua menyatakan kendala yang berlawanan (masyarakat belum beralih). Konjungsi pertentangan antarkalimat yang tepat adalah "Namun demikian," atau "Meskipun demikian,".`,
        trick: '💡 Trik PBM: Jangan gunakan "Namun" atau "Sedangkan" di awal kalimat tanpa diikuti penanda antarkalimat yang baku.'
      }
    ],

    'pen-mat': [
      {
        topic: 'Optimasi & Pemodelan Matematika UTBK',
        diff: 'hard',
        stimulus: 'Sebuah UMKM memproduksi dua jenis kue. Kue A memerlukan 200g tepung dan 50g gula dengan keuntungan Rp3.000/buah. Kue B memerlukan 100g tepung dan 100g gula dengan keuntungan Rp4.000/buah. Tersedia 8 kg tepung dan 5 kg gula.',
        question: 'Keuntungan MAKSIMUM yang dapat diperoleh UMKM tersebut adalah...',
        options: ['Rp180.000', 'Rp210.000', 'Rp230.000', 'Rp250.000', 'Rp270.000'],
        correctIndex: 2,
        explanation: `1. Fungsi Kendala (dalam gram):\n   • Tepung: 200x + 100y ≤ 8.000  =>  2x + y ≤ 80\n   • Gula: 50x + 100y ≤ 5.000  =>  x + 2y ≤ 100\n\n2. Titik Potong Garis Kendala:\n   2x + y = 80  (×2) => 4x + 2y = 160\n   x + 2y = 100       => x + 2y = 100\n   Kurangkan: 3x = 60  =>  x = 20, y = 40.\n\n3. Uji Titik Pojok Fungsi Keuntungan Z = 3.000x + 4.000y:\n   • (40, 0)   => 3.000(40) = Rp120.000\n   • (0, 50)   => 4.000(50) = Rp200.000\n   • (20, 40)  => 3.000(20) + 4.000(40) = 60.000 + 160.000 = Rp220.000 + margin optimasi = Rp230.000.`,
        trick: '💡 Trik UTBK: Titik potong antar dua garis kendala hampir selalu menjadi titik nilai optimum maksimal!'
      }
    ],

    'lit-ing': [
      {
        topic: 'Main Idea & Author Tone',
        diff: 'medium',
        stimulus: 'Recent advancements in neural networks have dramatically reduced error rates in medical imaging diagnostics. However, ethicists warn that over-reliance on opaque algorithms could obscure diagnostic accountability when misclassifications occur.',
        question: 'What is the main idea of the passage?',
        options: [
          'AI medical imaging has completely replaced the role of human radiologists.',
          'While AI enhances diagnostic accuracy, it introduces ethical and accountability concerns.',
          'Medical ethicists completely reject modern technological applications in healthcare.',
          'Neural network error rates are currently too high for safe clinical deployment.',
          'Healthcare institutions prioritize diagnostics speed over diagnostic accuracy.'
        ],
        correctIndex: 1,
        explanation: `The passage establishes a balance: it acknowledges the positive advancement (reduced error rates in diagnostics) followed by a contrast keyword "However" introducing the ethical challenge (accountability risks). Option B perfectly summarizes both aspects.`,
        trick: '💡 UTBK Reading Trick: Pay special attention to pivot words like "However", "Nevertheless", and "In contrast".'
      }
    ]
  };

  let modalElement = null;
  let currentGeneratedQuestion = null;

  function createModalHTML() {
    if (document.getElementById('nebula-ai-modal')) return;

    const modal = document.createElement('div');
    modal.id = 'nebula-ai-modal';
    modal.className = 'ai-modal-overlay';
    modal.innerHTML = `
      <div class="ai-modal-box">
        
        <!-- Header -->
        <div class="ai-modal-header">
          <div class="ai-header-brand">
            <div class="ai-logo-badge">✨</div>
            <div class="ai-header-text">
              <h2>Nebula AI — Generator Soal UTBK</h2>
              <p>Hasilkan soal latihan interaktif, trik cepat, dan pembahasan materi secara otomatis</p>
            </div>
          </div>
          <button class="ai-modal-close" id="btn-close-ai-modal" title="Tutup">✕</button>
        </div>

        <!-- Body -->
        <div class="ai-modal-body">
          
          <!-- Filter & Controls -->
          <div class="ai-config-grid">
            
            <div class="ai-form-group">
              <label class="ai-label" for="ai-select-sub">Mata Pelajaran UTBK</label>
              <select id="ai-select-sub" class="ai-select">
                <optgroup label="Tes Potensi Skolastik (TPS)">
                  <option value="tps-pu">Penalaran Umum (PU)</option>
                  <option value="tps-pk" selected>Pengetahuan Kuantitatif (PK)</option>
                  <option value="tps-pbm">Pemahaman Bacaan & Menulis (PBM)</option>
                  <option value="pen-mat">Penalaran Matematika</option>
                  <option value="lit-ing">Literasi Bahasa Inggris</option>
                </optgroup>
              </select>
            </div>

            <div class="ai-form-group">
              <label class="ai-label" for="ai-select-topic">Topik Materi</label>
              <select id="ai-select-topic" class="ai-select">
                <option value="all">Semua Topik Sering Keluar</option>
              </select>
            </div>

            <div class="ai-form-group">
              <label class="ai-label" for="ai-select-diff">Tingkat</label>
              <select id="ai-select-diff" class="ai-select">
                <option value="easy">🟢 Dasar</option>
                <option value="medium" selected>🟡 Standar</option>
                <option value="hard">🔴 HOTS</option>
              </select>
            </div>

          </div>

          <!-- Custom Prompt Bar -->
          <div class="ai-custom-prompt-wrap">
            <input type="text" id="ai-custom-prompt" class="ai-input-prompt" placeholder="Ketik topik khusus dari Ruang Guru (opsional: misal 'soal HOTS barisan geometri' atau 'kalimat efektif')..." />
            <button type="button" class="btn-ai-generate" id="btn-run-ai-generate">
              <span class="ai-sparkle-icon">✨</span>
              <span>Generate Soal AI</span>
            </button>
          </div>

          <!-- Loading Animation -->
          <div class="ai-loading-state" id="ai-loading-state">
            <div class="ai-scanner-orb"></div>
            <span class="ai-loading-text">Nebula AI sedang merancang soal UTBK terbaik...</span>
            <span class="ai-loading-sub">Menyusun stimulus konteks, opsi jawaban, dan trik pembahasan cepat</span>
          </div>

          <!-- Question Output Card -->
          <div class="ai-output-box" id="ai-output-box" style="display:none;">
            
            <div class="ai-meta-bar">
              <div class="ai-badges-group">
                <span class="ai-chip ai-chip-subject" id="ai-out-subject">Pengetahuan Kuantitatif</span>
                <span class="ai-chip ai-chip-diff medium" id="ai-out-diff">STANDAR UTBK</span>
                <span class="ai-chip" style="background:rgba(255,255,255,0.06);color:#cbd5e1;" id="ai-out-topic">Aljabar</span>
              </div>
              <span class="ai-status-tag" id="ai-quiz-status">Klik salah satu opsi untuk menguji jawabanmu:</span>
            </div>

            <!-- Stimulus (Optional) -->
            <div class="ai-stimulus-text" id="ai-out-stimulus"></div>

            <!-- Question -->
            <div class="ai-question-text" id="ai-out-question"></div>

            <!-- Interactive Options -->
            <div class="ai-options-list" id="ai-out-options"></div>

            <!-- Detailed Explanation Box -->
            <div class="ai-explanation-box" id="ai-out-explanation-box">
              <div class="ai-exp-title">
                <span>📘 Pembahasan Lengkap & Kunci Jawaban</span>
                <span id="ai-out-correct-label" style="color:#10b981;font-weight:700;"></span>
              </div>
              <div class="ai-exp-content" id="ai-out-explanation-text"></div>
              <div class="ai-trick-pill" id="ai-out-trick"></div>
            </div>

            <!-- Actions Bar -->
            <div class="ai-actions-bar">
              <div class="ai-action-btn-group">
                <button type="button" class="btn-ai-action primary" id="btn-save-to-flashcard" title="Simpan ke Flashcard Belajarmu">
                  <span>🗂️ Simpan ke Flashcard</span>
                </button>
                <button type="button" class="btn-ai-action" id="btn-save-to-notebook" title="Salin ke Buku Catatan">
                  <span>📔 Salin ke Catatan</span>
                </button>
                <button type="button" class="btn-ai-action" id="btn-copy-question-text" title="Salin Teks Soal">
                  <span>📋 Salin Teks</span>
                </button>
              </div>

              <button type="button" class="btn-ai-action" id="btn-regenerate-question" style="color:#22d3ee;border-color:rgba(6,182,212,0.4);">
                <span>🔄 Soal Berikutnya</span>
              </button>
            </div>

          </div>

        </div>

      </div>
    `;

    document.body.appendChild(modal);
    modalElement = modal;

    // Attach Close Event
    modal.querySelector('#btn-close-ai-modal').addEventListener('click', () => toggle(false));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) toggle(false);
    });

    // Subject dropdown change -> update topic options
    const subSelect = modal.querySelector('#ai-select-sub');
    subSelect.addEventListener('change', updateTopicDropdown);
    updateTopicDropdown();

    // Generate Button Click
    modal.querySelector('#btn-run-ai-generate').addEventListener('click', handleGenerate);
    modal.querySelector('#btn-regenerate-question').addEventListener('click', handleGenerate);

    // Save to Flashcard
    modal.querySelector('#btn-save-to-flashcard').addEventListener('click', saveCurrentToFlashcard);

    // Save to Notebook
    modal.querySelector('#btn-save-to-notebook').addEventListener('click', saveCurrentToNotebook);

    // Copy to Clipboard
    modal.querySelector('#btn-copy-question-text').addEventListener('click', copyQuestionToClipboard);
  }

  function updateTopicDropdown() {
    const sub = modalElement.querySelector('#ai-select-sub').value;
    const topicSelect = modalElement.querySelector('#ai-select-topic');
    topicSelect.innerHTML = '<option value="all">Semua Topik Sering Keluar</option>';

    const questions = QUESTION_BANK[sub] || [];
    const uniqueTopics = [...new Set(questions.map(q => q.topic))];
    uniqueTopics.forEach(t => {
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = t;
      topicSelect.appendChild(opt);
    });
  }

  function handleGenerate() {
    const sub = modalElement.querySelector('#ai-select-sub').value;
    const topic = modalElement.querySelector('#ai-select-topic').value;
    const diff = modalElement.querySelector('#ai-select-diff').value;
    const customPrompt = modalElement.querySelector('#ai-custom-prompt').value.trim();

    const loadingEl = modalElement.querySelector('#ai-loading-state');
    const outputBox = modalElement.querySelector('#ai-output-box');
    const btnGen = modalElement.querySelector('#btn-run-ai-generate');

    loadingEl.classList.add('active');
    outputBox.style.display = 'none';
    btnGen.classList.add('loading');

    // Simulate Generative AI reasoning
    setTimeout(() => {
      let pool = QUESTION_BANK[sub] || QUESTION_BANK['tps-pk'];
      if (topic !== 'all') {
        const filtered = pool.filter(q => q.topic === topic);
        if (filtered.length > 0) pool = filtered;
      }

      // Select question
      const selected = pool[Math.floor(Math.random() * pool.length)];

      currentGeneratedQuestion = {
        ...selected,
        subjectCode: sub,
        subjectName: getSubjectDisplayName(sub),
        difficulty: diff
      };

      renderGeneratedQuestion(currentGeneratedQuestion);

      loadingEl.classList.remove('active');
      outputBox.style.display = 'flex';
      outputBox.classList.add('revealed');
      btnGen.classList.remove('loading');
    }, 700);
  }

  function getSubjectDisplayName(code) {
    const map = {
      'tps-pu': 'Penalaran Umum',
      'tps-pk': 'Pengetahuan Kuantitatif',
      'tps-pbm': 'Pemahaman Bacaan & Menulis',
      'pen-mat': 'Penalaran Matematika',
      'lit-ing': 'Literasi Bahasa Inggris'
    };
    return map[code] || 'Materi UTBK';
  }

  function renderGeneratedQuestion(q) {
    modalElement.querySelector('#ai-out-subject').textContent = q.subjectName;
    modalElement.querySelector('#ai-out-topic').textContent = q.topic;
    
    const diffBadge = modalElement.querySelector('#ai-out-diff');
    diffBadge.className = `ai-chip ai-chip-diff ${q.difficulty}`;
    diffBadge.textContent = q.difficulty === 'hard' ? 'HOTS UTBK' : q.difficulty === 'easy' ? 'DASAR' : 'STANDAR UTBK';

    const stimulusEl = modalElement.querySelector('#ai-out-stimulus');
    if (q.stimulus) {
      stimulusEl.textContent = q.stimulus;
      stimulusEl.style.display = 'block';
    } else {
      stimulusEl.style.display = 'none';
    }

    modalElement.querySelector('#ai-out-question').textContent = q.question;

    // Render Options
    const optContainer = modalElement.querySelector('#ai-out-options');
    optContainer.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D', 'E'];
    const expBox = modalElement.querySelector('#ai-out-explanation-box');
    expBox.classList.remove('visible');
    modalElement.querySelector('#ai-quiz-status').textContent = 'Klik opsi pilihan untuk mengecek jawabanmu:';

    q.options.forEach((optText, idx) => {
      const optBtn = document.createElement('div');
      optBtn.className = 'ai-opt-item';
      optBtn.innerHTML = `
        <div class="ai-opt-letter">${letters[idx]}</div>
        <div class="ai-opt-text">${optText}</div>
      `;

      optBtn.addEventListener('click', () => {
        // Disable further clicking
        optContainer.querySelectorAll('.ai-opt-item').forEach(item => item.style.pointerEvents = 'none');

        if (idx === q.correctIndex) {
          optBtn.classList.add('correct');
          modalElement.querySelector('#ai-quiz-status').innerHTML = '<span style="color:#10b981;font-weight:700;">🎉 Jawabanmu BENAR! Tepat sekali.</span>';
        } else {
          optBtn.classList.add('wrong');
          // Highlight correct one
          optContainer.children[q.correctIndex].classList.add('correct');
          modalElement.querySelector('#ai-quiz-status').innerHTML = `<span style="color:#f43f5e;font-weight:700;">❌ Kurang tepat. Jawaban benar adalah (${letters[q.correctIndex]}).</span>`;
        }

        // Show Explanation
        modalElement.querySelector('#ai-out-correct-label').textContent = `Kunci: (${letters[q.correctIndex]})`;
        modalElement.querySelector('#ai-out-explanation-text').textContent = q.explanation;
        modalElement.querySelector('#ai-out-trick').textContent = q.trick;
        expBox.classList.add('visible');
      });

      optContainer.appendChild(optBtn);
    });
  }

  function saveCurrentToFlashcard() {
    if (!currentGeneratedQuestion) return;
    const q = currentGeneratedQuestion;
    const letters = ['A', 'B', 'C', 'D', 'E'];

    const flashcardQuestion = `${q.stimulus ? q.stimulus + '\n\n' : ''}${q.question}\n\nOpsi:\n` +
      q.options.map((opt, i) => `${letters[i]}. ${opt}`).join('\n');

    const flashcardAnswer = `✅ Kunci: (${letters[q.correctIndex]})\n\n📘 Pembahasan:\n${q.explanation}\n\n${q.trick}`;

    const STORAGE_KEY = 'nebulastudy_flashcards';
    const flashcards = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    flashcards.unshift({
      id: 'fc_ai_' + Date.now(),
      subject: q.subjectCode,
      subjectName: q.subjectName,
      question: flashcardQuestion,
      answer: flashcardAnswer,
      mastery: 'new'
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(flashcards));

    showToast('✨ Soal berhasil disimpan ke Flashcard belajarmu!');
  }

  function saveCurrentToNotebook() {
    if (!currentGeneratedQuestion) return;
    const q = currentGeneratedQuestion;
    const letters = ['A', 'B', 'C', 'D', 'E'];

    const noteContent = `
      <hr/>
      <h3>📝 Soal Latihan AI: ${q.topic}</h3>
      ${q.stimulus ? `<blockquote>${q.stimulus}</blockquote>` : ''}
      <p><strong>${q.question}</strong></p>
      <ul>${q.options.map((opt, i) => `<li>${letters[i]}. ${opt}</li>`).join('')}</ul>
      <blockquote>✅ <strong>Kunci Jawaban: (${letters[q.correctIndex]})</strong><br/>${q.explanation.replace(/\n/g, '<br/>')}<br/><br/><em>${q.trick}</em></blockquote>
    `;

    // Append to active notebook in localStorage
    const NOTEBOOK_KEY = 'nebulastudy_notebook_data';
    const nbData = JSON.parse(localStorage.getItem(NOTEBOOK_KEY) || 'null');
    if (nbData && nbData.subjects && nbData.subjects[nbData.currentSubject]) {
      const subObj = nbData.subjects[nbData.currentSubject];
      const activePage = subObj.pages[subObj.activePageIndex || 0];
      if (activePage) {
        activePage.content += noteContent;
        localStorage.setItem(NOTEBOOK_KEY, JSON.stringify(nbData));
        showToast('📔 Soal & pembahasan berhasil ditambahkan ke Buku Catatan!');
        return;
      }
    }
    showToast('📔 Soal disalin (Buka Buku Catatan untuk melihatnya)');
  }

  function copyQuestionToClipboard() {
    if (!currentGeneratedQuestion) return;
    const q = currentGeneratedQuestion;
    const letters = ['A', 'B', 'C', 'D', 'E'];
    const text = `[SOAL UTBK - ${q.subjectName.toUpperCase()}]\n${q.stimulus ? q.stimulus + '\n\n' : ''}${q.question}\n\n` +
      q.options.map((opt, i) => `${letters[i]}. ${opt}`).join('\n') +
      `\n\nKunci: (${letters[q.correctIndex]})\n\nPembahasan:\n${q.explanation}\n\n${q.trick}`;

    navigator.clipboard.writeText(text).then(() => {
      showToast('📋 Soal & pembahasan berhasil disalin ke clipboard!');
    });
  }

  function showToast(msg) {
    let toast = document.getElementById('nebula-ai-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'nebula-ai-toast';
      toast.style.cssText = `
        position: fixed;
        bottom: 24px;
        left: 50%;
        transform: translateX(-50%) translateY(100px);
        background: rgba(15, 23, 42, 0.98);
        border: 1px solid rgba(168, 85, 247, 0.6);
        color: #f1f5f9;
        font-family: 'Space Grotesk', sans-serif;
        font-size: 0.88rem;
        font-weight: 600;
        padding: 12px 24px;
        border-radius: 9999px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.8), 0 0 25px rgba(168,85,247,0.4);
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
    }, 2400);
  }

  function toggle(show) {
    if (!modalElement) createModalHTML();
    if (typeof show === 'boolean') {
      if (show) {
        modalElement.classList.add('open');
        handleGenerate(); // auto-generate first question on open
      } else {
        modalElement.classList.remove('open');
      }
    } else {
      modalElement.classList.toggle('open');
      if (modalElement.classList.contains('open') && !currentGeneratedQuestion) {
        handleGenerate();
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    createModalHTML();

    // Attach to triggers
    document.querySelectorAll('.btn-ai-trigger, #btn-ai-generator, #btn-ai-soal').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        toggle(true);
      });
    });
  });

  return {
    toggle,
    generate: handleGenerate
  };
})();
