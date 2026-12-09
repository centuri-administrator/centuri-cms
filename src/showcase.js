
import "./showcase.css";
import { getPublishedShowcaseWorks } from "./services/showcaseService.js";

const app = document.querySelector("#showcase-app");

const categories = [
  "Semua Karya",
  "Galeri Karya",
  "Ruang Sastra",
  "Cerita Kegiatan",
  "Kreasi dan Inovasi",
  "Literasi Siswa",
  "Karya Guru"
];

let selectedCategory = "Semua Karya";
let allWorks = [];

function renderPage() {
  app.innerHTML = `
    <header class="showcase-header">
  <a href="/" class="showcase-brand">
    <div class="showcase-brand-icon">C</div>
    <div class="showcase-brand-text">
      <strong>CENTURI<span> DIGITAL SHOWCASE</span></strong>
      <small>School Management</small>
    </div>
  </a>

  <nav>
    <a href="/">Beranda</a>
    <a href="/#berita">Berita</a>
    <a href="/showcase.html" class="active">Digital Showcase</a>
  </nav>
</header>

    <section class="showcase-hero">
      <span>RUANG KREASI CENTURI</span>
      <h1>Digital Showcase</h1>
      <h2>Setiap Karya Punya Cerita.</h2>
      <p>
        Ruang Kreasi, Ekspresi, dan Apresiasi
        SD Negeri Turi 1 Panekan.
      </p>
    </section>

    <main class="showcase-main">
      <div class="showcase-intro">
        <h2>Jelajahi Karya</h2>
        <p>
          Temukan kreativitas, ide, dan cerita inspiratif
          dari siswa serta guru SD Negeri Turi 1 Panekan.
        </p>
      </div>

      <div id="showcase-filters" class="showcase-filters">
        ${categories.map(category => `
          <button
            class="showcase-filter ${category === selectedCategory ? "active" : ""}"
            data-category="${category}"
          >${category}</button>
        `).join("")}
      </div>

      <div id="showcase-list" class="showcase-grid">
        <p>Memuat karya...</p>
      </div>
    </main>

    <footer class="showcase-footer">
      <strong>CENTURI</strong>
      <p>SD Negeri Turi 1 Panekan</p>
      <p>Cendekia, Terampil, Unggul, Religius, Inovatif.</p>
    </footer>
  `;

  document.querySelectorAll(".showcase-filter").forEach(button => {
    button.addEventListener("click", () => {
      selectedCategory = button.dataset.category;
      renderFilters();
      renderWorks();
    });
  });
}

function renderFilters() {
  document.querySelectorAll(".showcase-filter").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.category === selectedCategory
    );
  });
}

function renderWorks() {
  const container = document.querySelector("#showcase-list");

  const filteredWorks = selectedCategory === "Semua Karya"
    ? allWorks
    : allWorks.filter(work => work.category === selectedCategory);

  if (filteredWorks.length === 0) {
    container.innerHTML = `
      <div class="showcase-empty">
        <span>🌱</span>
        <h3>Belum Ada Karya</h3>
        <p>Karya pada kategori ini akan segera hadir.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filteredWorks.map(work => `
    <article class="showcase-work-card">
      <div class="showcase-work-image">
        ${
          work.file_type?.startsWith("image/") && work.file_url
            ? `<img src="${work.file_url}" alt="${work.title}">`
            : `
  <div class="showcase-pdf-preview">
    <div class="showcase-pdf-paper">
      <div class="showcase-pdf-icon">PDF</div>
      <div class="showcase-pdf-lines">
        <span></span>
        <span></span>
        <span></span>
      </div>
      <div class="showcase-pdf-label">DOKUMEN KARYA</div>
    </div>
    <span class="showcase-pdf-caption">Dokumen PDF</span>
  </div>
`
        }
      </div>

      <div class="showcase-work-content">
        <span class="showcase-work-category">${work.category}</span>
        <h3>${work.title}</h3>
        <p class="showcase-creator">
          ${work.creator}${work.class_name ? ` · ${work.class_name}` : ""}
        </p>
        <p class="showcase-description">${work.description}</p>
        ${
          work.file_url
            ? `<a class="showcase-file-link" href="${work.file_url}" target="_blank" rel="noopener noreferrer">Lihat Karya ↗</a>`
            : ""
        }
      </div>
    </article>
  `).join("");
}

async function loadShowcaseWorks() {
  try {
    allWorks = await getPublishedShowcaseWorks();
    renderWorks();
  } catch (error) {
    console.error("Gagal memuat karya:", error);
    document.querySelector("#showcase-list").innerHTML = `
      <p class="showcase-empty">
        Karya belum dapat dimuat. Silakan coba kembali nanti.
      </p>
    `;
  }
}

renderPage();
loadShowcaseWorks();
