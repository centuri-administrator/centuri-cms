
import "./style.css";
import "./berita.css";
import { getPublishedArticles } from "./services/articleService.js";

// MENGAMANKAN TEKS
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// FORMAT TANGGAL
function formatDate(date) {
  if (!date) return "Tanggal tidak tersedia";

  return new Date(date + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

// HEADER CENTURI
document.querySelector("#news-header").innerHTML = `
  <div class="news-navbar">

    <a href="/" class="news-brand">
      <span class="news-brand-icon">C✳</span>
      <span class="news-brand-name">
        CENTURI<span>media</span>
      </span>
    </a>

    <a href="/#berita" class="news-home-button">
      ← Kembali ke Beranda
    </a>

  </div>
`;

// FOOTER CENTURI
document.querySelector("#news-footer").innerHTML = `
  <div class="news-footer-brand">
    CENTURI<span>media</span>
  </div>

  <div class="news-footer-description">
    SD Negeri Turi 1 Panekan
    <br>
    Pendidikan berkualitas dan ruang untuk berprestasi.
  </div>

  <div class="news-footer-copyright">
    © ${new Date().getFullYear()} SD Negeri Turi 1 Panekan.
    Seluruh hak cipta dilindungi.
  </div>
`;

// MENAMPILKAN DETAIL BERITA
async function renderNewsDetail() {
  const detail = document.querySelector("#news-detail");
  const related = document.querySelector("#related-news");

  const articleId = new URLSearchParams(window.location.search).get("id");

  if (!articleId) {
    detail.innerHTML = `
      <h2>Berita tidak ditemukan.</h2>
      <a href="/#berita" class="news-back-link">
        ← Kembali ke Beranda
      </a>
    `;
    return;
  }

  try {
    const articles = await getPublishedArticles();

    const article = articles.find(item => item.id === articleId);

    if (!article) {
      detail.innerHTML = `
        <h2>Berita tidak ditemukan.</h2>
        <p>Berita mungkin belum diterbitkan atau sudah tidak tersedia.</p>
        <a href="/#berita" class="news-back-link">
          ← Kembali ke Beranda
        </a>
      `;
      return;
    }

    detail.innerHTML = `
      <span class="news-detail-category">
        ${escapeHTML(article.category || "Berita Sekolah")}
      </span>

      <h1 class="news-detail-title">
        ${escapeHTML(article.title)}
      </h1>

      <div class="news-detail-meta">
        SD Negeri Turi 1 Panekan ·
        ${formatDate(article.date)}
      </div>

      ${
        article.image
          ? `<img
              src="${escapeHTML(article.image)}"
              class="news-detail-image"
              alt="${escapeHTML(article.title)}"
            >`
          : ""
      }

      <div class="news-detail-content">${escapeHTML(article.content)}</div>

      <a href="/#berita" class="news-back-link">
        ← Kembali ke Daftar Berita
      </a>
    `;

    const otherArticles = articles
      .filter(item => item.id !== article.id)
      .slice(0, 3);

    related.innerHTML = otherArticles.length
      ? `
        <h2>Berita Lainnya</h2>
        ${otherArticles.map(item => `
          <div class="related-news-item">
            <a href="/berita.html?id=${encodeURIComponent(item.id)}">
              ${escapeHTML(item.title)}
            </a>
            <small>${formatDate(item.date)}</small>
          </div>
        `).join("")}
      `
      : "";

  } catch (error) {
    console.error("Gagal menampilkan detail berita:", error);

    detail.innerHTML = `
      <h2>Berita belum dapat ditampilkan.</h2>
      <p>Silakan coba beberapa saat lagi.</p>
      <a href="/#berita" class="news-back-link">
        ← Kembali ke Beranda
      </a>
    `;
  }
}

renderNewsDetail();
