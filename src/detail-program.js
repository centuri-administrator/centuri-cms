
import { getPublishedPrograms } from "./services/programService.js";

const app = document.querySelector("#program-detail-page");

// Mengambil ID program dari URL
const params = new URLSearchParams(window.location.search);
const programId = params.get("id");

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

// Memuat detail program dari Supabase
async function renderProgramDetail() {
  let program = null;

  try {
    const publishedPrograms = await getPublishedPrograms();
    program = publishedPrograms.find(item => item.id === programId);
  } catch (error) {
    console.error("Gagal memuat detail program:", error);
  }

  if (!program) {
    app.innerHTML = `
      <main class="program-detail-error">
        <h1>Program Tidak Ditemukan</h1>
        <p>Maaf, program yang Anda cari belum tersedia.</p>
        <a href="/program.html">← Kembali ke Program Sekolah</a>
      </main>
    `;
    return;
  }

  app.innerHTML = `

<header class="detail-site-header">
  <div class="detail-header-inner">

    <a href="/" class="detail-brand">
      <div class="detail-brand-logo">C</div>
      <div class="detail-brand-name">
        <strong>CENTURI</strong>
        <span>SD NEGERI TURI 1 PANEKAN</span>
      </div>
    </a>

    <button
      class="detail-header-menu"
      id="detail-header-menu"
      aria-label="Buka menu navigasi"
      aria-expanded="false"
    >
      ☰
    </button>

    <nav class="detail-header-nav" id="detail-header-nav">
      <a href="/">Beranda</a>
      <a href="/profil.html">Profil</a>
      <a href="/program.html" class="active">Program</a>
      <a href="/berita.html">Berita</a>
      <a href="/kontak.html">Kontak</a>
    </nav>

  </div>
</header>

<main class="program-detail-container">

  <section class="program-detail-banner">
    <div class="program-banner-content">
      <span class="program-banner-eyebrow">
        CENTURI · SD NEGERI TURI 1 PANEKAN
      </span>

      <h2>
        Setiap Program,<br>
        Punya Cerita.
      </h2>

      <p>
        Menjelajahi perjalanan, pengalaman, dan karya
        keluarga besar CENTURI.
      </p>

      <span class="program-banner-label">
        CERITA · AKTIVITAS · INSPIRASI
      </span>
    </div>

    <div class="program-banner-decoration">
      <span class="banner-star">✳</span>
      <span class="banner-circle"></span>
      <span class="banner-dot"></span>
    </div>
  </section>

  <a href="/program.html" class="program-detail-back">
    ← Kembali ke Program Sekolah
  </a>

  <article class="program-detail-card">

    ${
      program.cover
        ? `
          <div class="program-detail-image">
            <img
              src="${escapeHTML(program.cover)}"
              alt="${escapeHTML(program.title)}"
            >
          </div>
        `
        : ""
    }

    <div class="program-detail-content">

      <span class="program-detail-category">
        ${escapeHTML(program.category || "Program Sekolah")}
      </span>

      <h1>${escapeHTML(program.title || "Program Sekolah")}</h1>

      <div class="program-detail-description">
        ${escapeHTML(
          program.full_description ||
          program.description ||
          "Belum ada deskripsi lengkap program."
        ).replace(/\n/g, "<br>")}
      </div>

      <div class="program-detail-footer">
        SD NEGERI TURI 1 PANEKAN
        <span>CENTURI — Cendekia, Terampil, Unggul, Religius, Inovatif</span>
      </div>

    </div>

    ${
      Array.isArray(program.gallery) && program.gallery.length > 0
        ? `
          <section class="program-detail-gallery">
            <div class="program-gallery-heading">
              <span>JEJAK KEGIATAN</span>
              <h2>Galeri Program</h2>
              <p>Dokumentasi perjalanan dan aktivitas program sekolah.</p>
            </div>

            <div class="program-gallery-grid">
              ${program.gallery.map((photo, index) => `
                <div class="program-gallery-item">
                  <img
                    src="${escapeHTML(photo)}"
                    alt="Dokumentasi ${escapeHTML(program.title)} ${index + 1}"
                  >
                </div>
              `).join("")}
            </div>
          </section>
        `
        : `
          <section class="program-detail-gallery program-gallery-empty">
            <div class="program-gallery-heading">
              <span>JEJAK KEGIATAN</span>
              <h2>Galeri Program</h2>
              <p>Setiap program memiliki cerita dan perjalanan yang berharga.</p>
            </div>

            <div class="program-gallery-placeholder">
              <div class="program-gallery-placeholder-icon">✳</div>
              <h3>Dokumentasi Kegiatan Segera Hadir</h3>
              <p>
                Momen dan dokumentasi kegiatan program ini akan
                dibagikan di sini. Nantikan cerita menarik dari
                perjalanan CENTURI.
              </p>
              <span class="program-gallery-placeholder-label">
                CENTURI · SD NEGERI TURI 1 PANEKAN
              </span>
            </div>
          </section>
        `
    }

  </article>

</main>

  `;

  // FITUR LIGHTBOX GALERI
  document.querySelectorAll(".program-gallery-item img").forEach(img => {
    img.addEventListener("click", () => {
      const lightbox = document.createElement("div");

      lightbox.className = "program-lightbox";

      lightbox.innerHTML = `
        <button class="program-lightbox-close" aria-label="Tutup">×</button>
        <img src="${img.src}" alt="${img.alt}">
      `;

      document.body.appendChild(lightbox);

      lightbox.addEventListener("click", event => {
        if (
          event.target === lightbox ||
          event.target.classList.contains("program-lightbox-close")
        ) {
          lightbox.remove();
        }
      });

      document.addEventListener("keydown", function closeLightbox(event) {
        if (event.key === "Escape") {
          lightbox.remove();
          document.removeEventListener("keydown", closeLightbox);
        }
      });
    });
  });

  // MENU NAVIGASI HEADER DETAIL PROGRAM
  const detailMenuButton = document.querySelector("#detail-header-menu");
  const detailNavigation = document.querySelector("#detail-header-nav");

  if (detailMenuButton && detailNavigation) {
    detailMenuButton.addEventListener("click", () => {
      const isOpen = detailNavigation.classList.toggle("show");

      detailMenuButton.setAttribute("aria-expanded", isOpen);
      detailMenuButton.textContent = isOpen ? "×" : "☰";
    });

    detailNavigation.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        detailNavigation.classList.remove("show");
        detailMenuButton.setAttribute("aria-expanded", "false");
        detailMenuButton.textContent = "☰";
      });
    });
  }
}

renderProgramDetail();
