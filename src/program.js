import { getPublishedPrograms } from "./services/programService.js";
const app = document.querySelector("#program-page");

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

async function renderPrograms() {
 let publishedPrograms = [];

try {
  publishedPrograms = await getPublishedPrograms();
} catch (error) {
  console.error("Gagal memuat program publik:", error);
  app.innerHTML = "<p>Gagal memuat program sekolah. Silakan coba lagi.</p>";
  return;
}

  app.innerHTML = `
    <header class="program-header">
      <a href="/" class="program-brand">
        <span class="program-brand-icon">C</span>
        <span>
          <strong>CENTURI</strong>
          <small>SD NEGERI TURI 1 PANEKAN</small>
        </span>
      </a>

      <nav class="program-nav">
        <a href="/">Beranda</a>
        <a href="/profil.html">Profil Sekolah</a>
        <a href="/program.html" class="active">Program Sekolah</a>
        <a href="/#ekstrakurikuler">Kegiatan</a>
        <a href="/#prestasi">Prestasi</a>
        <a href="/#berita">Berita</a>
        <a href="/#ppdb">PPDB</a>
        <a href="/informasi-siswa.html">Pusat Informasi Siswa</a>
      </nav>
    </header>

    <main>
      <section class="program-hero">
        <div class="program-hero-content">
          <span class="program-eyebrow">MENGENAL PROGRAM KAMI</span>
          <h1>Program Sekolah</h1>
          <p>
            Beragam program pendidikan dan pembiasaan untuk
            membentuk generasi yang cendekia, terampil,
            unggul, religius, dan inovatif.
          </p>
          <a href="#daftar-program" class="program-hero-button">
            Jelajahi Program <span>↓</span>
          </a>
        </div>
        <div class="program-hero-decoration">✳</div>
      </section>

      <section class="program-list-section" id="daftar-program">
        <div class="program-section-heading">
          <span>KEGIATAN DAN PENGEMBANGAN</span>
          <h2>Program Unggulan Sekolah</h2>
          <p>
            Kenali berbagai program yang menjadi bagian
            dari perjalanan belajar dan tumbuh bersama.
          </p>
        </div>

        <div class="program-grid">
          ${
            publishedPrograms.length
              ? publishedPrograms.map((program, index) => `
                

<article
  class="program-card program-card-tone-${(index % 4) + 1}"
  data-program-id="${escapeHTML(program.id)}"
  role="link"
  tabindex="0"
>
  <div class="program-card-image">
    ${
      program.cover
        ? `<img src="${escapeHTML(program.cover)}" alt="${escapeHTML(program.title)}">`
        : `<div class="program-no-image">CENTURI</div>`
    }

    <span class="program-card-number">
      ${String(index + 1).padStart(2, "0")}
    </span>
  </div>

  <div class="program-card-content">
    <div class="program-card-top">
      <span class="program-category">
        ${escapeHTML(program.category || "Program Sekolah")}
      </span>

      <span class="program-card-icon">
        ${
          ({
            "Keagamaan": "☀️",
            "Akademik": "📚",
            "Karakter": "⚜️",
            "Lingkungan": "🌱",
            "Teknologi": "💻",
            "Kreativitas": "🎨",
            "Kesiswaan": "🧭"
          })[program.category] || "✳️"
        }
      </span>
    </div>

    <h3>${escapeHTML(program.title || "Program Sekolah")}</h3>

    <p>${escapeHTML(program.description || "")}</p>

    <span class="program-card-arrow">↗</span>
  </div>
</article>


              `).join("")
              : `
                <div class="program-empty">
                  <span>✳</span>
                  <h3>Program Segera Hadir</h3>
                  <p>
                    Informasi program sekolah akan ditampilkan
                    di halaman ini.
                  </p>
                </div>
              `
          }
        </div>
      </section>
    </main>

    <footer class="program-footer">
      <strong>CENTURI</strong>
      <p>SD Negeri Turi 1 Panekan</p>
      <small>Pendidikan berkualitas dan ruang untuk berprestasi.</small>
    </footer>
  `;

  // AKSI KLIK KARTU PROGRAM
  document.querySelectorAll(".program-card").forEach(card => {
    const openProgram = () => {
      const id = card.dataset.programId;
window.location.href = `/detail-program.html?id=${encodeURIComponent(id)}`;
    };

    card.addEventListener("click", openProgram);

    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openProgram();
      }
    });
  });
}

renderPrograms();
