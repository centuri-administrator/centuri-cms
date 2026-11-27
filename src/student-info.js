import "./student-info.css";
import { supabase } from "./supabase.js";
import {
  getAvailableExams,
  startExam,
  submitExam
} from "./services/equestionService.js";
const app = document.querySelector("#student-info-app");

let documents = [];
// Data ujian siswa yang sedang berlangsung
let currentStudentAttempt = null;
let studentExamTimer = null;
let studentExamAnswers = {};
async function loadStudentInformation() {
  try {
    const { data, error } = await supabase
      .from("student_information")
      .select("*")
      .eq("status", "Terbit")
      .order("created_at", { ascending: false });

    if (error) throw error;

    documents = (data || []).map(item => ({
  ...item,
  date: item.created_at
    ? new Date(item.created_at).toLocaleDateString("id-ID")
    : ""
}));
    renderPublicInfo();

  } catch (error) {
    console.error("Gagal memuat informasi siswa:", error);

    document.querySelector("#public-info-list").innerHTML = `
      <div class="student-empty">
        <span>⚠️</span>
        <h3>Informasi belum dapat dimuat</h3>
        <p>Silakan coba beberapa saat lagi.</p>
      </div>
    `;
  }
}
function escapeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

const categories = [
  "Bank Soal & Tugas",
  "Materi Pembelajaran",
  "Pengumuman Guru",
  "Agenda & Jadwal",
  "Informasi Penilaian",
  "Dokumentasi Siswa"
];

app.innerHTML = `
  <header class="student-header">
    <a href="/" class="student-brand">
      <span class="brand-icon">C</span>
      <span>
        <strong>CENTURI</strong>
        <small>SD Negeri Turi 1 Panekan</small>
      </span>
    </a>
    <a href="/" class="back-home">← Beranda</a>
  </header>

  <section class="student-hero">
    <span class="hero-label">RUANG BELAJAR CENTURI</span>
    <h1>Pusat Informasi Siswa</h1>
    <p>
      Temukan materi pembelajaran, latihan soal, tugas,
      pengumuman, dan berbagai informasi sekolah.
    </p>
    <div class="hero-decoration">
  <span>📚</span>
  <span>✏️</span>
  <span>🎒</span>
  <span>🌟</span>
</div>
  </section>

  <main class="student-content">

    <div class="student-public-tabs">
      <button class="student-public-tab active" data-tab="informasi">
        📚 Informasi Pembelajaran
      </button>

      <button class="student-public-tab" data-tab="equestion">
        📝 E-Question
      </button>
    </div>

    <div id="student-information-panel">

    <section class="student-welcome">
      <div>
        <h2>Halo, Generasi CENTURI! 👋</h2>
        <p>Apa yang ingin kamu cari hari ini?</p>
      </div>
    </section>

    <section class="student-filters">
      <input
        type="search"
        id="search-info"
        placeholder="Cari informasi..."
      >

      <select id="filter-category">
        <option value="">Semua Kategori</option>
        ${categories.map(category =>
          `<option value="${escapeText(category)}">${escapeText(category)}</option>`
        ).join("")}
      </select>

      <select id="filter-class">
        <option value="">Semua Kelas</option>
        ${[1, 2, 3, 4, 5, 6].map(number =>
          `<option value="Kelas ${number}">Kelas ${number}</option>`
        ).join("")}
      </select>
    </section>
    <div class="student-category-chips">
      <button class="category-chip active" data-category="">
        Semua
      </button>
      ${categories.map(category => `
        <button class="category-chip" data-category="${escapeText(category)}">
          ${escapeText(category)}
        </button>
      `).join("")}
    </div>
    <section class="student-statistics">
  <div class="stat-card">
    <span>📚</span>
    <div>
      <strong id="stat-total">0</strong>
      <small>Total Informasi</small>
    </div>
  </div>

  <div class="stat-card">
    <span>📝</span>
    <div>
      <strong id="stat-tasks">0</strong>
      <small>Bank Soal & Tugas</small>
    </div>
  </div>

  <div class="stat-card">
    <span>📖</span>
    <div>
      <strong id="stat-materials">0</strong>
      <small>Materi Pembelajaran</small>
    </div>
  </div>
</section>
    <section class="student-list-section">
      <div class="student-section-heading">
        <div>
          <span>INFORMASI TERBARU</span>
          <h2>Jelajahi Informasi</h2>
        </div>
        <strong id="student-result-count">0 Informasi</strong>
      </div>

      <div id="public-info-list" class="public-info-grid"></div>
    </section>
        </div>

    <section id="student-equestion-panel" style="display: none;">
      <div id="student-equestion-content"></div>
    </section>
  </main>

  <footer class="student-footer">
    <strong>CENTURI · SD Negeri Turi 1 Panekan</strong>
    <p>Belajar, Berkarya, dan Tumbuh Bersama.</p>
  </footer>
`;
// Navigasi tab Informasi Pembelajaran dan E-Question
document.querySelectorAll(".student-public-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".student-public-tab").forEach(item => {
      item.classList.remove("active");
    });

    tab.classList.add("active");

    const selectedTab = tab.dataset.tab;

    document.querySelector("#student-information-panel").style.display =
      selectedTab === "informasi" ? "block" : "none";

    document.querySelector("#student-equestion-panel").style.display =
      selectedTab === "equestion" ? "block" : "none";

    if (selectedTab === "equestion") {
      showStudentEQuestion();
    }
  });
});
function renderPublicInfo() {
  const search = document.querySelector("#search-info").value.toLowerCase();
  const category = document.querySelector("#filter-category").value;
  const selectedClass = document.querySelector("#filter-class").value;
// MENGHITUNG STATISTIK INFORMASI
const publishedDocuments = documents.filter(
  item => item.status === "Terbit"
);

document.querySelector("#stat-total").textContent =
  publishedDocuments.length;

document.querySelector("#stat-tasks").textContent =
  publishedDocuments.filter(
    item => item.category === "Bank Soal & Tugas"
  ).length;

document.querySelector("#stat-materials").textContent =
  publishedDocuments.filter(
    item => item.category === "Materi Pembelajaran"
  ).length;
  const filtered = documents.filter(item => {
    const isPublished = item.status === "Terbit";

    const matchesSearch =
      (item.title || "").toLowerCase().includes(search) ||
      (item.description || "").toLowerCase().includes(search);

    const matchesCategory =
      !category || item.category === category;

    const matchesClass =
      !selectedClass ||
      item.class === selectedClass ||
      item.class === "Semua Kelas";

    return isPublished && matchesSearch && matchesCategory && matchesClass;
  });
// URUTKAN INFORMASI PENTING DAN TERBARU
filtered.sort((a, b) => {
  // Informasi PINNED selalu berada di atas
const aPinned = a.pinned === true || a.pinned === "on";
const bPinned = b.pinned === true || b.pinned === "on";

if (aPinned !== bPinned) {
  return Number(bPinned) - Number(aPinned);
}
  // Selanjutnya urutkan berdasarkan tanggal terbaru
  const parseDate = value => {
    const parts = (value || "").split("/");
    return parts.length === 3
      ? new Date(parts[2], parts[1] - 1, parts[0]).getTime()
      : 0;
  };

  return parseDate(b.date) - parseDate(a.date);
});
  document.querySelector("#student-result-count").textContent =
    `${filtered.length} Informasi`;

  const list = document.querySelector("#public-info-list");

  if (filtered.length === 0) {
    list.innerHTML = `
      <div class="student-empty">
        <span>📭</span>
        <h3>Belum ada informasi</h3>
        <p>Informasi yang kamu cari belum tersedia.</p>
      </div>
    `;
    return;
  }

  list.innerHTML = filtered.map(item => `
      <article class="public-info-card ${item.pinned === true || item.pinned === "on" ? "pinned-card" : ""}">
        <div class="public-card-labels">
        ${(() => {
  const parts = (item.date || "").split("/");
  const publishedDate = parts.length === 3
    ? new Date(parts[2], parts[1] - 1, parts[0])
    : null;

  const age = publishedDate
    ? (new Date() - publishedDate) / (1000 * 60 * 60 * 24)
    : Infinity;

  return age >= 0 && age <= 3
    ? '<span class="info-label new-label">✦ NEW</span>'
    : "";
})()}
${item.pinned
  ? '<span class="info-label pinned-label">📌 PENTING</span>'
  : ""
}
          <span class="public-info-category">${escapeText(item.category)}</span>
          ${item.category === "Bank Soal & Tugas"
            ? '<span class="info-label task-label">TUGAS</span>'
            : item.category === "Materi Pembelajaran"
              ? '<span class="info-label material-label">MATERI</span>'
              : '<span class="info-label general-label">INFO</span>'
          }
        </div>

      <h3>${escapeText(item.title)}</h3>

      <div class="public-info-meta">
        <span>🎓 ${escapeText(item.class)}</span>
        <span>📚 ${escapeText(item.subject || "Umum")}</span>
      </div>

      <p>${escapeText(item.description || "Tidak ada deskripsi.")}</p>

   <div class="public-card-actions">

  <button
    class="public-detail-button"
    data-index="${documents.indexOf(item)}"
  >
    Baca Selengkapnya
  </button>

  <button
    class="public-share-button"
    data-index="${documents.indexOf(item)}"
    title="Bagikan informasi"
    aria-label="Bagikan informasi"
  >
    ↗
  </button>

  ${item.file_url ? `
  <a
    class="public-download"
    href="${item.file_url}"
    target="_blank"
    rel="noopener noreferrer"
  >
    ↓ Unduh
  </a>
` : ""}

</div>
    </article>
  `).join("");
}

document.querySelector("#search-info")
  .addEventListener("input", renderPublicInfo);

document.querySelector("#filter-category")
  .addEventListener("change", () => {
    const selectedCategory =
      document.querySelector("#filter-category").value;

    document.querySelectorAll(".category-chip").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.category === selectedCategory
      );
    });

    renderPublicInfo();
  });
// SINKRONISASI DATA DARI HALAMAN ADMIN
window.addEventListener("storage", event => {
  if (event.key === "centuri_student_info") {
    documents = JSON.parse(event.newValue || "[]");
    renderPublicInfo();
  }
});
document.querySelectorAll(".category-chip").forEach(button => {
  button.addEventListener("click", () => {
    const category = button.dataset.category;

    document.querySelector("#filter-category").value = category;

    document.querySelectorAll(".category-chip").forEach(chip => {
      chip.classList.toggle("active", chip === button);
    });

    renderPublicInfo();
  });
});

document.querySelector("#filter-class")
  .addEventListener("change", renderPublicInfo);

loadStudentInformation();
document.querySelector("#public-info-list")
  .addEventListener("click", event => {
    // FITUR BAGIKAN INFORMASI
const shareButton = event.target.closest(".public-share-button");

if (shareButton) {
  const index = Number(shareButton.dataset.index);
  const item = documents[index];

  if (!item) return;

  const message = `
📢 INFORMASI SD NEGERI TURI 1 PANEKAN

${item.title}

Kategori: ${item.category}
Kelas: ${item.class}
Mata Pelajaran: ${item.subject || "Umum"}

${item.description || ""}

Tanggal: ${item.date || ""}
  `.trim();

  window.open(
    "https://wa.me/?text=" + encodeURIComponent(message),
    "_blank"
  );

  return;
}
    const button = event.target.closest(".public-detail-button");

    if (!button) return;

    const index = Number(button.dataset.index);
    const item = documents[index];

    if (!item) return;

    const detail = document.createElement("div");
    detail.className = "student-detail-overlay";

    detail.innerHTML = `
      <div class="student-detail-box">
        <button class="student-detail-close">✕</button>

        <span class="public-info-category">
          ${escapeText(item.category)}
        </span>

        <h2>${escapeText(item.title)}</h2>

        <div class="student-detail-meta">
          <span>🎓 ${escapeText(item.class)}</span>
          <span>📚 ${escapeText(item.subject || "Umum")}</span>
          <span>👨‍🏫 ${escapeText(item.teacher || "Guru")}</span>
          <span>📅 ${escapeText(item.date || "")}</span>
        </div>

        <div class="student-detail-description">
          ${escapeText(item.description || "Belum ada deskripsi.")}
        </div>

        ${item.file_url ? `
  <a
    class="public-download"
    href="${item.file_url}"
    target="_blank"
    rel="noopener noreferrer"
  >
    ↓ Unduh Dokumen
  </a>
` : ""}
      </div>
    `;

    document.body.appendChild(detail);

    detail.querySelector(".student-detail-close")
      .addEventListener("click", () => detail.remove());

    detail.addEventListener("click", event => {
      if (event.target === detail) {
        detail.remove();
      }
    });
  });
  // TOMBOL KEMBALI KE ATAS
const backToTop = document.createElement("button");

backToTop.className = "back-to-top";
backToTop.innerHTML = "↑";
backToTop.setAttribute("aria-label", "Kembali ke atas");

document.body.appendChild(backToTop);

window.addEventListener("scroll", () => {
  backToTop.classList.toggle("show", window.scrollY > 300);
});

backToTop.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});
// ===============================
// E-QUESTION UNTUK SISWA
// ===============================

async function showStudentEQuestion() {
  const container = document.querySelector("#student-equestion-content");

  container.innerHTML = `
    <div class="equestion-student-welcome">
      <span>📝 E-QUESTION CENTURI</span>
      <h2>Belajar dan Uji Kemampuanmu!</h2>
      <p>Masukkan nama dan kelas untuk melihat ujian yang tersedia.</p>

      <form id="student-equestion-login">
        <div>
          <label>Nama Lengkap</label>
          <input
            type="text"
            id="equestion-student-name"
            placeholder="Masukkan nama lengkap"
            required
          >
        </div>

        <div>
          <label>Kelas</label>
          <select id="equestion-student-class" required>
            <option value="">Pilih kelas</option>
            ${[1, 2, 3, 4, 5, 6].map(number =>
              `<option value="Kelas ${number}">Kelas ${number}</option>`
            ).join("")}
          </select>
        </div>

        <button type="submit">Lihat Ujian Tersedia →</button>
      </form>

      <div id="student-equestion-exam-list"></div>
    </div>
  `;

  document.querySelector("#student-equestion-login")
    .addEventListener("submit", async event => {
      event.preventDefault();

      const studentName = document
        .querySelector("#equestion-student-name").value.trim();

      const studentClass = document
        .querySelector("#equestion-student-class").value;

      const examList = document.querySelector("#student-equestion-exam-list");

      examList.innerHTML = "<p>Memuat ujian...</p>";

      try {
        const exams = await getAvailableExams(studentClass);

        if (!exams.length) {
          examList.innerHTML = "<p>Belum ada ujian yang tersedia untuk kelas ini.</p>";
          return;
        }

        examList.innerHTML = exams.map(exam => `
          <div class="equestion-student-exam">
            <h3>${escapeText(exam.title)}</h3>
            <p>${escapeText(exam.subject || "Mata Pelajaran")}</p>
            <p>⏱️ ${exam.duration_minutes} menit · 📝 ${exam.question_count} soal</p>
            <button
              type="button"
              class="start-student-exam"
              data-exam-id="${exam.id}"
              data-student-name="${escapeText(studentName)}"
              data-student-class="${escapeText(studentClass)}"
            >
              Mulai Ujian
            </button>
          </div>
        `).join("");
      } catch (error) {
        console.error(error);
        examList.innerHTML = "<p>Gagal memuat ujian. Silakan coba kembali.</p>";
      }
    });
}
// Memulai ujian siswa
document.addEventListener("click", async event => {
  const button = event.target.closest(".start-student-exam");

  if (!button) return;

  const examId = button.dataset.examId;
  const studentName = button.dataset.studentName;
  const studentClass = button.dataset.studentClass;

  const container = document.querySelector("#student-equestion-content");

  container.innerHTML = "<p>Menyiapkan ujian...</p>";

  try {
    const result = await startExam(
      examId,
      studentName,
      studentClass
    );

    console.log("Data ujian:", result);

currentStudentAttempt = {
  ...result,
  started_at: new Date().toISOString()
};
studentExamAnswers = {};

renderStudentExam();
  } catch (error) {
    console.error(error);

    container.innerHTML = `
      <p>Ujian tidak dapat dimulai. ${escapeText(error.message || "Silakan coba kembali.")}</p>
      <button type="button" onclick="showStudentEQuestion()">Kembali</button>
    `;
  }
});
// Menampilkan soal ujian
function renderStudentExam() {
  const container = document.querySelector("#student-equestion-content");
  const attempt = currentStudentAttempt;

  if (!attempt) return;

  const questions = attempt.questions || [];

  container.innerHTML = `
    <div class="equestion-student-welcome">
      <h2>${escapeText(attempt.exam_title)}</h2>
      <p>Jumlah soal: ${questions.length}</p>
      <div id="student-exam-timer">Waktu tersisa: --:--</div>

      <form id="student-exam-form">
        ${questions.map((question, index) => `
          <div class="equestion-question">
            <h3>${index + 1}. ${escapeText(question.question_text)}</h3>

            ${["a", "b", "c", "d"].map(option => `
              <label>
                <input
                  type="radio"
                  name="question-${question.id}"
                  value="${option.toUpperCase()}"
                >
                ${option.toUpperCase()}. ${escapeText(question[`option_${option}`] || "")}
              </label>
            `).join("")}
          </div>
        `).join("")}

        <button type="submit">Kumpulkan Jawaban</button>
      </form>
    </div>
  `;

  document.querySelector("#student-exam-form")
    .addEventListener("submit", event => {
      event.preventDefault();
      collectStudentExamAnswers();
    });
    startStudentExamTimer();
}
// Timer ujian siswa
function startStudentExamTimer() {
  clearInterval(studentExamTimer);

  const startedAt = new Date(currentStudentAttempt.started_at).getTime();
  const duration = currentStudentAttempt.duration_minutes * 60 * 1000;
  const deadline = startedAt + duration;

  async function updateTimer() {
    const timer = document.querySelector("#student-exam-timer");

    if (!timer) {
      clearInterval(studentExamTimer);
      return;
    }

    const remainingMilliseconds = Math.max(0, deadline - Date.now());
    const remainingSeconds = Math.ceil(remainingMilliseconds / 1000);

    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    timer.textContent =
      `Waktu tersisa: ${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

    if (remainingSeconds <= 0) {
      clearInterval(studentExamTimer);
      timer.textContent = "Waktu ujian habis.";
      collectStudentExamAnswers(true);
    }
  }

  updateTimer();
  studentExamTimer = setInterval(updateTimer, 1000);
}

// Mengumpulkan dan mengirim jawaban siswa
async function collectStudentExamAnswers(autoSubmit = false) {
  if (!currentStudentAttempt || currentStudentAttempt.submitting) return;

  currentStudentAttempt.submitting = true;

  clearInterval(studentExamTimer);

  const questions = currentStudentAttempt.questions || [];

  const answers = questions.map(question => {
    const selected = document.querySelector(
      `input[name="question-${question.id}"]:checked`
    );

    return {
      question_id: question.id,
      selected_option: selected ? selected.value : null
    };
  });

  const container = document.querySelector("#student-equestion-content");

  container.innerHTML = "<p>Mengirim jawaban dan menghitung nilai...</p>";

  try {
    const result = await submitExam(
      currentStudentAttempt.attempt_id,
      currentStudentAttempt.attempt_token,
      answers
    );

    currentStudentAttempt = null;
    studentExamAnswers = {};

    container.innerHTML = `
      <div class="equestion-student-welcome">
        <h2>🎉 Ujian Selesai!</h2>
        <h3>Nilai Kamu: ${result.score}</h3>
        <p>Jawaban benar: ${result.correct_count} dari ${result.total_questions} soal.</p>
        <p>${autoSubmit ? "Waktu ujian telah habis. Jawaban dikumpulkan otomatis." : "Jawaban berhasil dikumpulkan."}</p>
        <button type="button" id="back-to-equestion">
          Kembali ke E-Question
        </button>
      </div>
    `;

    document.querySelector("#back-to-equestion")
      .addEventListener("click", showStudentEQuestion);

  } catch (error) {
    console.error(error);

    if (currentStudentAttempt) {
      currentStudentAttempt.submitting = false;
    }

    container.innerHTML = `
      <div class="equestion-student-welcome">
        <h2>Pengumpulan Jawaban Gagal</h2>
        <p>${escapeText(error.message || "Silakan coba kembali.")}</p>
        <button type="button" id="retry-submit-exam">
          Coba Kirim Lagi
        </button>
      </div>
    `;

    document.querySelector("#retry-submit-exam")
      .addEventListener("click", () => {
        collectStudentExamAnswers(autoSubmit);
      });
  }
}
