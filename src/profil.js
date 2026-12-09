
import "./style.css";
import { getSchoolProfile } from "./services/schoolService.js";

/* HEADER HALAMAN PROFIL SEKOLAH */

const profileHeader = document.querySelector("#profile-header");

if (profileHeader) {
  profileHeader.innerHTML = `
    <div class="profile-navbar">

      <a href="/" class="profile-brand">
        <span class="profile-brand-icon">C✳</span>
        <span class="profile-brand-name">
          CENTURI<span>media</span>
        </span>
      </a>

      <nav class="profile-navigation">
        <a href="/">Beranda</a>
        <a href="#school-identity">Profil</a>
        <a href="#principal-welcome">Sambutan</a>
        <a href="#school-history">Sejarah</a>
        <a href="#school-vision">Visi</a>
        <a href="#school-mission">Misi</a>
      </nav>

      <a href="/" class="profile-home-button">
        Kembali ke Beranda ↗
      </a>

    </div>
  `;
}

// MENGAMBIL DATA PROFIL SEKOLAH DARI SUPABASE

const localProfile = JSON.parse(
  localStorage.getItem("centuri_profile") || "{}"
);

const supabaseProfile = await getSchoolProfile();

const profileData = supabaseProfile
  ? {
      schoolName: supabaseProfile.school_name ?? localProfile.schoolName ?? "",
      npsn: supabaseProfile.npsn ?? localProfile.npsn ?? "",
      address: supabaseProfile.school_address ?? localProfile.address ?? "",
      profileTitle: supabaseProfile.profile_title ?? localProfile.profileTitle ?? "",
      profileDescription: supabaseProfile.profile_description ?? localProfile.profileDescription ?? "",
      history: supabaseProfile.school_history ?? localProfile.history ?? "",
      vision: supabaseProfile.school_vision ?? localProfile.vision ?? "",
      mission: supabaseProfile.school_mission ?? localProfile.mission ?? "",
      principalName: supabaseProfile.principal_name ?? localProfile.principalName ?? "",
      principalPosition: supabaseProfile.principal_position ?? localProfile.principalPosition ?? "",
      welcome: supabaseProfile.principal_welcome ?? localProfile.welcome ?? ""
    }
  : localProfile;
// MENGAMBIL URL FOTO DARI SUPABASE

const profileImage =
  supabaseProfile?.profile_photo ||
  localStorage.getItem("centuri_profile_image");

const principalImage =
  supabaseProfile?.principal_photo ||
  localStorage.getItem("centuri_principal_image");
// FUNGSI MENGAMANKAN TEKS
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

/* HERO SECTION HALAMAN PROFIL */

const heroSection = document.querySelector("#profile-hero");

if (heroSection) {
  heroSection.innerHTML = `
    <div class="profile-hero-container">

      <div class="profile-hero-content">

        <span class="hero-label">
          SELAMAT DATANG DI CENTURI
        </span>

        <h1>
          Mengenal Lebih Dekat
          <span>SD Negeri Turi 1 Panekan</span>
        </h1>

        <p>
          Tempat tumbuhnya generasi cendekia, terampil, unggul,
          religius, dan inovatif untuk masa depan yang lebih baik.
        </p>

        <a href="#school-history" class="hero-button">
          Jelajahi Perjalanan Kami ↗
        </a>

      </div>

      <div class="profile-hero-visual">
  ${
    profileImage
      ? `<img src="${escapeHTML(profileImage)}" alt="Foto SD Negeri Turi 1 Panekan">`
      : `<div class="hero-image-placeholder">CENTURI</div>`
  }
</div>

    </div>
  `;
}

// MENAMPILKAN IDENTITAS SEKOLAH
const identitySection = document.querySelector("#school-identity");

if (identitySection) {
  identitySection.innerHTML = `
    <div class="section-heading">
      <span class="section-label">IDENTITAS SEKOLAH</span>
      <h1>Profil Lengkap <span>Sekolah</span></h1>
      <p>Informasi resmi SD Negeri Turi 1 Panekan.</p>
    </div>

    <div class="school-identity-card">
      <div class="identity-item">
        <span>Nama Sekolah</span>
        <strong>${escapeHTML(profileData.schoolName || "SD Negeri Turi 1 Panekan")}</strong>
      </div>

      <div class="identity-item">
        <span>NPSN</span>
        <strong>${escapeHTML(profileData.npsn || "Belum diisi")}</strong>
      </div>

      <div class="identity-item">
        <span>Alamat Sekolah</span>
        <strong>${escapeHTML(profileData.address || "Belum diisi")}</strong>
      </div>
    </div>
  `;
}

// MENAMPILKAN SAMBUTAN KEPALA SEKOLAH

const welcomeSection = document.querySelector("#principal-welcome");


if (welcomeSection) {
  welcomeSection.innerHTML = `
    <div class="principal-welcome-container">

      <div class="principal-photo">
        ${
          principalImage
  ? `<img src="${escapeHTML(principalImage)}" alt="Foto Kepala Sekolah">`
  : `<div class="principal-photo-placeholder">C✳</div>`
        }
      </div>

      <div class="principal-message">
        <span class="section-label">SAMBUTAN KEPALA SEKOLAH</span>

        <h2>Salam Hangat dari <span>Keluarga CENTURI</span></h2>

        <h3>${escapeHTML(profileData.principalName || "Kepala Sekolah")}</h3>

        <p class="principal-position">
          ${escapeHTML(profileData.principalPosition || "Kepala SD Negeri Turi 1 Panekan")}
        </p>

        <div class="welcome-text">
          ${escapeHTML(profileData.welcome || "Sambutan kepala sekolah belum tersedia.")}
        </div>
      </div>

    </div>
  `;
}

// MENAMPILKAN SEJARAH SEKOLAH

const historySection = document.querySelector("#school-history");

if (historySection) {
  historySection.innerHTML = `
    <div class="history-container">

      <div class="history-heading">
        <span class="section-label">JEJAK PERJALANAN KAMI</span>
        <h2>Sejarah <span>Sekolah</span></h2>
        <p>Mengenal perjalanan SD Negeri Turi 1 Panekan.</p>
      </div>

      <div class="history-content">
        ${escapeHTML(profileData.history || "Sejarah sekolah belum tersedia.")}
      </div>

    </div>
  `;
}

// MENAMPILKAN VISI SEKOLAH

const visionSection = document.querySelector("#school-vision");

if (visionSection) {
  visionSection.innerHTML = `
    <div class="vision-container">
      <div class="vision-decoration">✦</div>

      <span class="section-label">ARAH DAN CITA-CITA KAMI</span>

      <h2>Visi <span>Sekolah</span></h2>

      <div class="vision-content">
        ${escapeHTML(profileData.vision || "Visi sekolah belum tersedia.")}
      </div>
    </div>
  `;
}


// MENAMPILKAN MISI SEKOLAH

const missionSection = document.querySelector("#school-mission");

if (missionSection) {
  console.log("SELURUH DATA PROFIL:", profileData);
console.log("DATA MISI:", profileData?.mission);
console.log("DAFTAR KOLOM PROFIL:", Object.keys(profileData));
console.log("NILAI MISSION:", JSON.stringify(profileData.mission));
console.log("TIPE MISSION:", typeof profileData.mission);
  const missionItems = (profileData.mission || "")
    .split(/\r?\n/)
    .map(item => item.trim())
    .filter(item => item.length > 0);

  const missionCards = missionItems.map((item, index) => {
    const cleanText = item.replace(/^\d+[\.\)]\s*/, "");

    return `
      <article class="mission-card">
        <div class="mission-number">
          ${String(index + 1).padStart(2, "0")}
        </div>
        <p>${escapeHTML(cleanText)}</p>
      </article>
    `;
  }).join("");

  missionSection.innerHTML = `
    <div class="mission-container">

      <div class="mission-heading">
        <span class="section-label">LANGKAH NYATA KAMI</span>
        <h2>Misi <span>Sekolah</span></h2>
        <p>Komitmen kami dalam mewujudkan visi CENTURI.</p>
      </div>

      <div class="mission-grid">
        ${
          missionCards ||
          '<p class="mission-empty">Misi sekolah belum tersedia.</p>'
        }
      </div>

    </div>
  `;
}

/* FOOTER HALAMAN PROFIL SEKOLAH */

const profileFooter = document.querySelector("#profile-footer");

if (profileFooter) {
  profileFooter.innerHTML = `
    <div class="profile-footer-container">

      <div class="footer-brand">
        <div class="footer-brand-icon">C✳</div>

        <div>
          <h3>CENTURI<span>media</span></h3>
          <p>SD Negeri Turi 1 Panekan</p>
        </div>
      </div>

      <div class="footer-description">
        Pendidikan berkualitas dan ruang untuk berprestasi.
      </div>

      <div class="footer-links">
        <a href="/">Beranda</a>
        <a href="#school-identity">Profil Sekolah</a>
        <a href="#school-vision">Visi</a>
        <a href="#school-mission">Misi</a>
      </div>

      <div class="footer-copyright">
        © ${new Date().getFullYear()} SD Negeri Turi 1 Panekan.
        Seluruh hak cipta dilindungi.
      </div>

    </div>
  `;
}