
import './style.css'

import { getSchoolProfile } from "./services/schoolService.js";
import { getPublishedArticles } from "./services/articleService.js";
import { getPublishedExtracurriculars } from "./services/extracurricularService.js";
import { getPublishedTeachers } from "./services/teacherService.js";
import {
  getPublishedGalleryItems
} from "./services/galleryService.js";
import {
  getPublishedShowcaseWorks
} from "./services/showcaseService.js";
import {
  getPublishedAchievements
} from "./services/achievementService.js";
import { getWebsiteSettings } from "./services/settingsService.js";
// Mengambil profil sekolah dari Supabase untuk halaman publik
getSchoolProfile().then(profile => {
  if (!profile) return;

  const title = document.querySelector("#public-profile-title");
  const description = document.querySelector("#public-profile-description");
  const image = document.querySelector("#public-profile-image");
  const address = document.querySelector("#public-contact-address");

  if (profile.profile_title && title) {
    title.textContent = profile.profile_title;
  }

  if (profile.profile_description && description) {
    description.textContent = profile.profile_description;
  }

  if (profile.profile_photo && image) {
    image.src = profile.profile_photo;
  }

  if (profile.school_address && address) {
    address.textContent = profile.school_address;
  }
});

const programs = [
  {
    number: '01',
    icon: '☀️',
    color: 'yellow',
    title: 'Pembiasaan Keagamaan',
    description: 'Menumbuhkan karakter religius melalui kebiasaan baik setiap hari.'
  },
  {
    number: '02',
    icon: '⚜️',
    color: 'blue',
    title: 'Pendidikan Kepramukaan',
    description: 'Melatih kemandirian, kedisiplinan, dan jiwa kepemimpinan.'
  },
  {
    number: '03',
    icon: '🎨',
    color: 'pink',
    title: 'Seni dan Kreativitas',
    description: 'Memberi ruang bagi imajinasi dan ekspresi peserta didik.'
  },
  {
    number: '04',
    icon: '🌱',
    color: 'green',
    title: 'Sekolah Peduli Lingkungan',
    description: 'Membiasakan kepedulian terhadap alam dan lingkungan.'
  },
  {
    number: '05',
    icon: '💻',
    color: 'blue',
    title: 'Media dan Teknologi',
    description: 'Mengembangkan pembelajaran kreatif berbasis teknologi.'
  },
  {
    number: '06',
    icon: '🧭',
    color: 'yellow',
    title: 'Outing Class',
    description: 'Belajar melalui pengalaman dan eksplorasi di luar kelas.'
  }
]

document.querySelector('#app').innerHTML = `
  <header class="site-header">
    <a href="#beranda" class="brand">
      <div class="brand-mark">C<span>✳</span></div>
      <div class="brand-name">
        <strong>SD NEGERI TURI 1</strong>
        <small>PANEKAN · MAGETAN</small>
      </div>
    </a>

    <button class="menu-toggle" aria-label="Buka menu">☰</button>

   <nav class="nav-links">
  <a href="#beranda">Beranda</a>
  <a href="#profil">Profil Sekolah</a>
  <a href="/program.html">Program Sekolah</a>
  <a href="#ekstrakurikuler">Kegiatan</a>
  <a href="#prestasi">Prestasi</a>
  <a href="#guru">Guru & Tendik</a>
  <a href="#berita">Berita</a>
  <a href="/showcase.html">Digital Showcase</a>
  <a href="#galeri">Galeri</a>
  <a href="#ppdb">PPDB</a>
  <a href="/informasi-siswa.html">Pusat Informasi Siswa</a>
</nav>

    <a href="#kontak" class="header-button">Hubungi Kami <span>↗</span></a>
  </header>

  <main>
    <section class="hero" id="beranda">
      <div class="hero-decoration hero-decoration-one"></div>
      <div class="hero-decoration hero-decoration-two"></div>

      <div class="hero-content">
        <div class="welcome-label"><span>✳</span> SELAMAT DATANG DI SEKOLAH KAMI</div>
        <h1>Tempat Tumbuhnya<br><span>Generasi Hebat!</span></h1>
        <p>
          Belajar, bermain, berkarya, dan bertumbuh bersama.
          Membangun generasi cendekia, terampil, unggul,
          religius, dan inovatif.
        </p>
        <div class="hero-actions">
          <a href="#profil" class="button-primary">Jelajahi Sekolah <span>↗</span></a>
          <a href="/program.html" class="button-text">Lihat Program Kami →</a>
        </div>
        <div class="hero-note">
          <span class="note-star">✦</span>
          <span>Setiap anak istimewa. Setiap potensi berharga.</span>
        </div>
      </div>

      <div class="hero-visual">
        <div class="hero-photo">
         <img
  id="hero-banner-image"
  src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1100&q=85"
  alt="Suasana belajar siswa"
/>
        </div>
        <div class="photo-sticker sticker-top">✳ BELAJAR DENGAN CERIA</div>
        <div class="photo-sticker sticker-bottom">
          <span>⭐</span>
          <div><strong>CENTURI</strong><small>Grow · Learn · Shine</small></div>
        </div>
        <div class="hero-sparkle">✳</div>
      </div>
    </section>
<section class="news-section section" id="berita">
      <div class="section-heading">
        <div>
          <span class="section-label">CERITA DARI SEKOLAH KAMI</span>
          <h2>Kabar <span>CENTURI.</span></h2>
        </div>
        <p>Ikuti kegiatan, cerita, dan perkembangan terbaru sekolah.</p>
      </div>
      <div id="public-news-list">
  <div class="news-empty">
    <div class="news-empty-icon">📰</div>
    <h3>Cerita baru segera hadir!</h3>
    <p>Berita dan artikel kegiatan sekolah akan ditampilkan di sini.</p>
  </div>
</div>
    </section>
    <section class="showcase-preview-section" id="digital-showcase-preview">
  <div class="showcase-preview-heading">
    <span class="section-label">RUANG KREASI CENTURI</span>
    <h2>Digital Showcase</h2>
    <p>
      Setiap Karya Punya Cerita. Ruang untuk menampilkan kreativitas,
      ekspresi, dan karya terbaik warga SD Negeri Turi 1 Panekan.
    </p>
  </div>

  <div id="public-showcase-preview">
    <p class="showcase-loading">Memuat karya siswa dan guru...</p>
  </div>

  <div class="showcase-preview-action">
    <a href="/showcase.html" class="showcase-explore-button">
      Jelajahi Semua Karya →
    </a>
  </div>
</section>
    <section class="identity-section">
      <div class="identity-heading">
        <span>✦</span> SEMANGAT KAMI, MASA DEPAN MEREKA <span>✦</span>
      </div>
      <div class="identity-list">
        <div><b>C</b><span>Cendekia</span></div>
        <div><b>T</b><span>Terampil</span></div>
        <div><b>U</b><span>Unggul</span></div>
        <div><b>R</b><span>Religius</span></div>
        <div><b>I</b><span>Inovatif</span></div>
      </div>
    </section>

    <section class="section profile-section" id="profil">
      <div class="profile-image">
        <img
  id="public-profile-image"
  src="https://images.unsplash.com/photo-1509062522246-3755977927d7?w=900&q=85"
  alt="Kegiatan pembelajaran di sekolah"
/>
        <div class="profile-sticker">🏫<br><strong>Rumah untuk<br>bertumbuh</strong></div>
      </div>
      <div class="profile-copy">
  <span class="section-label">KENALI SEKOLAH KAMI</span>
  <h2 id="public-profile-title">
    Bukan Sekadar Belajar, <span>Tetapi Bertumbuh.</span>
  </h2>
  <p id="public-profile-description">
    SD Negeri Turi 1 Panekan berkomitmen menghadirkan
    lingkungan pendidikan yang positif, inspiratif, dan
    menyenangkan. Tempat peserta didik mengembangkan
    pengetahuan, keterampilan, karakter, serta potensi dirinya.
  </p>
  <a href="/profil.html" class="text-link">
  Kenali sekolah lebih dekat ↗
</a>
</div>
    </section>

    <section class="program-section section" id="program">
      <div class="section-heading">
        <div>
          <span class="section-label">BELAJAR LEBIH DARI SEKADAR DI KELAS</span>
          <h2>Ruang untuk <span>Terus Berkembang.</span></h2>
        </div>
        <p>Berbagai program untuk membangun karakter, kreativitas, dan potensi peserta didik.</p>
      </div>
      <div class="program-grid">
        ${programs.map(program => `
          <article class="program-card ${program.color}">
            <div class="program-card-top">
              <span class="program-icon">${program.icon}</span>
              <span class="program-number">${program.number}</span>
            </div>
            <h3>${program.title}</h3>
            <p>${program.description}</p>
            <span class="card-arrow">↗</span>
          </article>
        `).join('')}
      </div>
    </section>

    <section class="activity-section section" id="ekstrakurikuler">
      <div class="section-heading">
        <div>
          <span class="section-label">TEMUKAN MINAT DAN BAKATMU</span>
          <h2>Banyak Cara untuk <span>Bersinar!</span></h2>
        </div>
        <p>Setiap anak punya keunikan. Mari temukan dan kembangkan bersama.</p>
      </div>
      <div class="activity-grid" id="public-activity-list">
  <p>Memuat kegiatan...</p>
</div>
    </section>

    <section class="quote-section">
      <span class="quote-decoration">“</span>
      <p>Setiap anak memiliki cahaya. Tugas pendidikan adalah membantu mereka menemukannya.</p>
      <span class="quote-caption">SEMANGAT PENDIDIKAN CENTURI</span>
    </section>
<section class="achievement-section section" id="prestasi">
  <div class="section-heading">
    <div>
      <span class="section-label">JEJAK KEBERHASILAN</span>
      <h2>Prestasi <span>CENTURI.</span></h2>
    </div>
    <p>Apresiasi untuk setiap usaha, keberanian, dan pencapaian peserta didik.</p>
  </div>

  <div class="achievement-grid" id="public-achievement-list">
    <div class="achievement-empty">
      Prestasi siswa akan segera ditampilkan.
    </div>
  </div>
</section>
<!-- GURU DAN TENAGA KEPENDIDIKAN -->
<section class="teacher-section section" id="guru">

  <div class="section-heading">
    <div>
      <span class="section-label">KELUARGA BESAR CENTURI</span>
      <h2>Guru & <span>Tendik.</span></h2>
    </div>

    <p>
      Bersama pendidik dan tenaga kependidikan,
      membangun generasi yang cendekia, terampil,
      unggul, religius, dan inovatif.
    </p>
  </div>

  <div class="teacher-grid" id="public-teacher-list">
    <div class="teacher-empty">
      Data guru dan tenaga kependidikan akan segera ditampilkan.
    </div>
  </div>

</section>

    <section class="gallery-section section" id="galeri">

  <div class="gallery-heading">
    <span class="section-label">MOMEN YANG BERARTI</span>
    <h2>Cerita dalam Bingkai <span>CENTURI.</span></h2>
    <p>
      Setiap kegiatan adalah cerita.
      Setiap pengalaman menjadi kenangan berharga.
    </p>
  </div>

  <div class="gallery-filter" id="public-gallery-filter"></div>

  <div class="gallery-grid" id="public-gallery-list">
    <div class="gallery-empty">
      Dokumentasi kegiatan sekolah akan segera ditampilkan.
    </div>
  </div>

</section>
<!-- PPDB -->
<section class="ppdb-section section" id="ppdb">
  <div class="ppdb-content">
    <span class="section-label">PENERIMAAN PESERTA DIDIK BARU</span>
    <h2>Mulai Langkah Hebat Bersama <span>CENTURI.</span></h2>
    <p>
      Mari bergabung bersama SD Negeri Turi 1 Panekan.
      Bersama kami, tumbuh menjadi generasi yang cendekia,
      terampil, unggul, religius, dan inovatif.
    </p>
   <a href="/ppdb.html" class="ppdb-button">
  Informasi Pendaftaran
</a>
  </div>
</section>
    <section class="contact-banner" id="kontak">
      <div>
        <span class="section-label">MARI MENJADI BAGIAN DARI CERITA KAMI</span>
        <h2>Masa Depan Cerah<br><span>Dimulai dari Sini!</span></h2>
        <p id="public-contact-address">
  SD Negeri Turi 1 Panekan · Magetan, Jawa Timur
</p>
      </div>
     <a href="#kontak" id="public-contact-email" class="contact-button">
  Hubungi Sekolah ↗
</a>
    </section>
  </main>

  
<footer class="site-footer" id="kontak">
  <div class="footer-top">
    <div class="brand footer-brand">
      <div class="brand-mark">C<span>✳</span></div>
      <div class="brand-name">
        <strong>SD NEGERI TURI 1</strong>
        <small>PANEKAN · MAGETAN</small>
      </div>
    </div>
    <p>Cendekia, Terampil, Unggul,<br>Religius, dan Inovatif.</p>
  </div>

  <div class="footer-contact">
    <div>
      <h3>Alamat Sekolah</h3>
      <p id="footer-address">Memuat alamat...</p>
    </div>

    <div>
      <h3>Hubungi Kami</h3>
      <p id="footer-phone"></p>
      <p id="footer-email"></p>
    </div>

    <div>
      <h3>Media Sosial</h3>
      <div id="footer-social"></div>
    </div>
  </div>

  <div class="footer-bottom">
    <span>© 2026 SD Negeri Turi 1 Panekan</span>
    <span>Dibangun dengan semangat CENTURI ✳</span>
  </div>
</footer>

`

const menuToggle = document.querySelector('.menu-toggle')
const navLinks = document.querySelector('.nav-links')

menuToggle.addEventListener('click', () => {
  navLinks.classList.toggle('nav-open')
  menuToggle.setAttribute(
    'aria-expanded',
    navLinks.classList.contains('nav-open')
  )
})

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('nav-open'))
})

// MENAMPILKAN PRESTASI DARI ADMIN CMS

async function renderPublicAchievements() {
  const list = document.querySelector("#public-achievement-list");

  if (!list) return;

  try {
    const published = await getPublishedAchievements();

    if (published.length === 0) {
      list.innerHTML = `
        <div class="achievement-empty">
          Belum ada prestasi yang dipublikasikan.
        </div>
      `;
      return;
    }

    list.innerHTML = published.map(item => `
      <article class="achievement-card">

        ${item.photo ? `
          <div class="achievement-photo">
            <img
              src="${item.photo}"
              alt="Dokumentasi ${item.title || "prestasi siswa"}"
              style="
                object-position: ${item.photoX ?? 50}% ${item.photoY ?? 50}%;
                transform: scale(${item.photoZoom || 1});
                transform-origin: center;
              "
            >
          </div>
        ` : `
          <div class="achievement-photo achievement-photo-empty">
            🏆
          </div>
        `}

        <div class="achievement-card-content">
          <span class="achievement-level">${item.level || "Prestasi Siswa"}</span>
          <h3>${item.title || ""}</h3>
          <p>${item.participant || ""}</p>
          <span class="achievement-year">${item.year || ""}</span>
        </div>

      </article>
    `).join("");

  } catch (error) {
    console.error("Gagal memuat prestasi dari Supabase:", error);

    list.innerHTML = `
      <div class="achievement-empty">
        Data prestasi gagal dimuat.
      </div>
    `;
  }
}


renderPublicAchievements();
// MENAMPILKAN GURU DAN TENDIK DARI ADMIN CMS
async function renderPublicTeachers() {
  const list = document.querySelector("#public-teacher-list");

  if (!list) return;

 let published = [];

try {
  published = await getPublishedTeachers();
} catch (error) {
  console.error("Gagal memuat data guru dari Supabase:", error);

  list.innerHTML = `
    <div class="teacher-empty">
      Data guru dan tenaga kependidikan gagal dimuat.
    </div>
  `;
  return;
}

  if (published.length === 0) {
    list.innerHTML = `
      <div class="teacher-empty">
        Data guru dan tenaga kependidikan akan segera ditampilkan.
      </div>
    `;
    return;
  }

  list.innerHTML = published.map(item => `
    <article class="teacher-card">

      <div class="teacher-photo">
        ${item.photo ? `
          <img
            src="${item.photo}"
            alt="Foto ${item.name || "guru"}"
          >
        ` : `
          <div class="teacher-photo-empty">👤</div>
        `}
      </div>

      <div class="teacher-card-content">
        <h3>${item.name || ""}</h3>
        <span class="teacher-position">
          ${item.position || "Tenaga Kependidikan"}
        </span>
        <p>${item.description || ""}</p>
      </div>

    </article>
  `).join("");
}

renderPublicTeachers();

// MENAMPILKAN GALERI DARI SUPABASE

async function renderPublicGallery() {
  const list = document.querySelector("#public-gallery-list");
  const filter = document.querySelector("#public-gallery-filter");

  if (!list || !filter) return;

  list.innerHTML = `
    <div class="gallery-empty">Memuat dokumentasi...</div>
  `;

  try {
    const gallery = await getPublishedGalleryItems();

    const published = gallery.filter(item => item.image);

    if (published.length === 0) {
      filter.innerHTML = "";

      list.innerHTML = `
        <div class="gallery-empty">
          Belum ada dokumentasi yang dipublikasikan.
        </div>
      `;
      return;
    }

    const categories = [
      "Semua",
      ...new Set(published.map(item => item.category))
    ];

    filter.innerHTML = categories.map(category => `
      <button
        class="gallery-filter-button ${category === "Semua" ? "active" : ""}"
        data-category="${category}"
      >
        ${category}
      </button>
    `).join("");

    function displayGallery(category = "Semua") {
      const filtered = category === "Semua"
        ? published
        : published.filter(item => item.category === category);

      list.innerHTML = filtered.map(item => `
        <article class="gallery-item">
          <img
            src="${item.image}"
            alt="${item.title}"
            loading="lazy"
          >
          <div class="gallery-item-overlay">
            <span>${item.category}</span>
            <h3>${item.title}</h3>
          </div>
        </article>
      `).join("");
    }

    displayGallery();

    filter.querySelectorAll(".gallery-filter-button").forEach(button => {
      button.addEventListener("click", () => {
        filter.querySelectorAll(".gallery-filter-button")
          .forEach(item => item.classList.remove("active"));

        button.classList.add("active");

        displayGallery(button.dataset.category);
      });
    });

  } catch (error) {
    console.error("Gagal memuat galeri publik:", error);

    filter.innerHTML = "";

    list.innerHTML = `
      <div class="gallery-empty">
        Galeri belum dapat dimuat. Silakan coba kembali.
      </div>
    `;
  }
}

renderPublicGallery();

// MENAMPILKAN GAMBAR BERANDA DARI PENGATURAN ADMIN


// MENAMPILKAN GAMBAR BERANDA DARI PENGATURAN ADMIN

const heroImage = document.querySelector("#hero-banner-image");

// Tampilkan gambar tersimpan di browser terlebih dahulu
const cachedHeroImage = localStorage.getItem("centuri_hero_image");

if (cachedHeroImage && heroImage) {
  heroImage.src = cachedHeroImage;
}

// Perbarui gambar berdasarkan data terbaru dari Supabase
getWebsiteSettings()
  .then(settings => {
    if (settings?.hero_image && heroImage) {
      heroImage.src = settings.hero_image;

      // Simpan URL agar kunjungan berikutnya lebih cepat
      localStorage.setItem("centuri_hero_image", settings.hero_image);
    }
  })
  .catch(error => {
    console.error("Gagal memuat gambar beranda:", error);
  });

// MENAMPILKAN FOTO PROFIL SEKOLAH DARI ADMIN

const savedProfileImage =
  localStorage.getItem("centuri_profile_image");

if (savedProfileImage) {
  const profileImage = document.querySelector(
    "#public-profile-image"
  );

  if (profileImage) {
    profileImage.src = savedProfileImage;
  }
}
// MENAMPILKAN JUDUL DAN DESKRIPSI PROFIL SEKOLAH

const savedProfile = JSON.parse(
  localStorage.getItem("centuri_profile") || "{}"
);

const publicProfileTitle = document.querySelector(
  "#public-profile-title"
);

const publicProfileDescription = document.querySelector(
  "#public-profile-description"
);

if (savedProfile.profileTitle && publicProfileTitle) {
  publicProfileTitle.textContent = savedProfile.profileTitle;
}

if (savedProfile.profileDescription && publicProfileDescription) {
  publicProfileDescription.textContent = savedProfile.profileDescription;
}
// MENAMPILKAN BERITA DARI ADMIN CMS


async function renderPublicNews() {
  const list = document.querySelector("#public-news-list");

  if (!list) return;

  try {
    const published = await getPublishedArticles();

    if (published.length === 0) {
      list.innerHTML = `
        <div class="news-empty">
          <div class="news-empty-icon">📰</div>
          <h3>Cerita baru segera hadir!</h3>
          <p>Berita dan artikel kegiatan sekolah akan ditampilkan di sini.</p>
        </div>
      `;
      return;
    }

    list.innerHTML = published.map(article => `
      <article class="news-card">

        ${article.image ? `
          <div class="news-card-image">
            <img
              src="${article.image}"
              alt="${article.title}"
              loading="lazy"
            >
          </div>
        ` : ""}

        <div class="news-card-content">
          <span class="news-category">
            ${article.category || "Berita Sekolah"}
          </span>
          <h3>${article.title}</h3>
          <small>${article.date || ""}</small>
          <a
            href="/berita.html?id=${encodeURIComponent(article.id)}"
            class="news-read-more"
          >
            Baca Selengkapnya →
          </a>
        </div>

      </article>
    `).join("");

  } catch (error) {
    console.error("Gagal memuat berita publik:", error);
    list.innerHTML = `
      <div class="news-empty">
        <h3>Berita belum dapat ditampilkan.</h3>
        <p>Silakan coba beberapa saat lagi.</p>
      </div>
    `;
  }
}

renderPublicNews();
async function renderPublicShowcasePreview() {
  const container = document.querySelector("#public-showcase-preview");
  if (!container) return;

  try {
    const works = await getPublishedShowcaseWorks();
    const latestWorks = works.slice(0, 3);

    if (latestWorks.length === 0) {
      container.innerHTML = `
        <p class="showcase-empty">
          Karya-karya terbaik warga CENTURI akan segera hadir di sini.
        </p>
      `;
      return;
    }

    container.innerHTML = latestWorks.map(work => `
      <article class="showcase-preview-card">
        <div class="showcase-preview-image">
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

        <div class="showcase-preview-content">
          <span class="showcase-category">${work.category}</span>
          <h3>${work.title}</h3>
          <p>${work.creator}${work.class_name ? ` · ${work.class_name}` : ""}</p>
          <a href="/showcase.html">Lihat karya →</a>
        </div>
      </article>
    `).join("");

  } catch (error) {
    console.error("Gagal memuat Digital Showcase:", error);
    container.innerHTML = `
      <p class="showcase-empty">
        Karya belum dapat dimuat. Silakan coba kembali nanti.
      </p>
    `;
  }
}

renderPublicShowcasePreview();
// MENAMPILKAN EKSTRAKURIKULER DARI SUPABASE

async function renderPublicExtracurriculars() {
  const list = document.querySelector("#public-activity-list");

  if (!list) return;

  try {
    const activities = await getPublishedExtracurriculars();

    if (activities.length === 0) {
      list.innerHTML = "<p>Belum ada kegiatan yang dipublikasikan.</p>";
      return;
    }

    list.innerHTML = activities.map((activity, index) => `
      <article class="activity-card">
        <span class="activity-icon">${activity.icon || "🌟"}</span>
        <div class="activity-info">
          <small>KEGIATAN ${String(index + 1).padStart(2, "0")}</small>
          <h3>${activity.title}</h3>
          <p>${activity.description}</p>
        </div>
        <span class="activity-arrow">↗</span>
      </article>
    `).join("");

  } catch (error) {
    console.error("Gagal memuat ekstrakurikuler:", error);
    list.innerHTML = "<p>Kegiatan belum dapat ditampilkan.</p>";
  }
}

renderPublicExtracurriculars();

// Memuat informasi kontak dan media sosial dari Supabase
async function loadFooterSettings() {
  try {
    const settings = await getWebsiteSettings();

    if (!settings) return;
// Memuat gambar beranda dari Supabase
if (settings.hero_image) {
  document.querySelector("#hero-banner-image").src =
    settings.hero_image;
}
    document.querySelector("#footer-address").textContent =
      settings.school_address || "";

    const phone = settings.school_phone || "";
    const email = settings.school_email || "";

    document.querySelector("#footer-phone").textContent =
      phone ? "WhatsApp: " + phone : "";

    document.querySelector("#footer-email").textContent =
      email ? "Email: " + email : "";

    const socialContainer = document.querySelector("#footer-social");

    const socialLinks = [
      { name: "Facebook", url: settings.facebook_url },
      { name: "Instagram", url: settings.instagram_url },
      { name: "YouTube", url: settings.youtube_url }
    ];

    socialContainer.innerHTML = socialLinks
      .filter(item => item.url)
      .map(item => `
        <a href="${item.url}" target="_blank" rel="noopener noreferrer">
          ${item.name}
        </a>
      `)
      .join(" · ");

  } catch (error) {
    console.error("Gagal memuat footer:", error);
  }
}

loadFooterSettings();
