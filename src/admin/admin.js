import "./admin.css";
import * as XLSX from "xlsx";
import { supabase } from "../supabase.js";
import {
  getSchoolProfile,
  saveSchoolProfile,
  uploadSchoolImage
} from "../services/schoolService.js";
import {
  getAllArticles,
  getPublishedArticles,
  addArticle,
  updateArticle,
  deleteArticle,
  uploadArticleImage
} from "../services/articleService.js";
import {
  getAllPrograms,
  getPublishedPrograms,
  addProgram,
  updateProgram,
  deleteProgram,
  uploadProgramImage,
  deleteProgramImages
} from "../services/programService.js";
import {
  getAllExtracurriculars,
  getPublishedExtracurriculars,
  addExtracurricular,
  updateExtracurricular,
  deleteExtracurricular
} from "../services/extracurricularService.js";
import {
  getAllTeachers,
  getPublishedTeachers,
  addTeacher,
  updateTeacher,
  deleteTeacher,
  uploadTeacherPhoto,
  deleteTeacherPhoto
} from "../services/teacherService.js";
import {
  getAllGalleryItems,
  getPublishedGalleryItems,
  addGalleryItem,
  deleteGalleryItem,
  uploadGalleryImage,
  deleteGalleryImage
} from "../services/galleryService.js";
import {
  getAllShowcaseWorks,
  getPublishedShowcaseWorks,
  addShowcaseWork,
  updateShowcaseWork,
  deleteShowcaseWork,
  uploadShowcaseFile,
  deleteShowcaseFile
} from "../services/showcaseService.js";
import {
  getAllAchievements,
  getPublishedAchievements,
  addAchievement,
  updateAchievement,
  deleteAchievement,
  uploadAchievementPhoto,
  deleteAchievementPhoto
} from "../services/achievementService.js";
import {
  getPPDBSettings,
  savePPDBSettings,
  uploadPPDBIllustration
} from "../services/ppdbService.js";
import {
  getPPDBRegistrations,
  updatePPDBRegistrationStatus,
  deletePPDBRegistration,
  getPPDBDocumentUrl
} from "../services/registrationService.js";
import {
  getStudentInformation,
  uploadStudentInfoFile,
  addStudentInformation,
  updateStudentInformation,
  deleteStudentInformation
} from "../services/studentInformationService.js";
import {
  getAdminExams,
  createExam,
  updateExam,
  deleteExam,
  getExamQuestions,
  addExamQuestion,
  updateExamQuestion,
  deleteExamQuestion,
  getExamAttempts,
  getExamAttemptDetails
} from "../services/equestionService.js";
import {
  getWebsiteSettings,
  saveWebsiteSettings,
  uploadHeroImage,
  saveHeroImage
} from "../services/settingsService.js";
import {
  getAllTeacherAccounts,
  createTeacherAccount,
  updateTeacherAccountStatus
} from "../services/teacherAccountService.js";
// Mengubah Data URL foto menjadi File
function dataURLtoFile(dataUrl, fileName) {
  const [header, base64] = dataUrl.split(",");
  const mime = header.match(/:(.*?);/)[1];

  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return new File([bytes], fileName, { type: mime });
}

async function migrateOldArticlesToSupabase() {
  const oldArticles = JSON.parse(
    localStorage.getItem("centuri_articles") || "[]"
  );

  for (const article of oldArticles) {
    if (article.id) continue;

    let imageUrl = article.image || "";

    if (article.image?.startsWith("data:image/")) {
      const fileName = `berita-${Date.now()}.jpg`;

      const imageFile = dataURLtoFile(
        article.image,
        fileName
      );

      imageUrl = await uploadArticleImage(
        imageFile,
        fileName
      );
    }

    const savedArticle = await addArticle({
      title: article.title,
      category: article.category || "Berita Sekolah",
      date: article.date || new Date().toISOString().slice(0, 10),
      content: article.content || "",
      status: article.status || "Draft",
      image: imageUrl
    });

    article.id = savedArticle.id;
    article.image = imageUrl;

    localStorage.setItem(
      "centuri_articles",
      JSON.stringify(oldArticles)
    );
  }

  console.log("Migrasi artikel lama selesai.");
}

async function migrateOldProgramsToSupabase() {
  const oldPrograms = JSON.parse(
    localStorage.getItem("centuri_programs") || "[]"
  );

  for (const program of oldPrograms) {
    if (program.id) continue;

    let coverUrl = program.cover || "";

    if (program.cover?.startsWith("data:image/")) {
      const extension = program.cover
        .match(/^data:image\/(\w+);/)
        ?.[1] || "jpg";

      const fileName = `program-${crypto.randomUUID()}.${extension}`;

      const imageFile = dataURLtoFile(
        program.cover,
        fileName
      );

      coverUrl = await uploadProgramImage(
        imageFile,
        fileName
      );
    }

    const savedProgram = await addProgram({
      title: program.title,
      category: program.category || "Lainnya",
      description: program.description || "",
      full_description: program.fullDescription || "",
      cover: coverUrl,
      gallery: [],
      status: program.status || "Draft"
    });

    program.id = savedProgram.id;
    program.cover = coverUrl;

    localStorage.setItem(
      "centuri_programs",
      JSON.stringify(oldPrograms)
    );
  }

  console.log("Migrasi program lama selesai.");
}

const menuItems = [
  { icon: "🏠", label: "Dashboard", active: true },
  { icon: "🏫", label: "Profil Sekolah" },
  { icon: "📰", label: "Berita & Artikel" },
  { icon: "📚", label: "Program Sekolah" },
  { icon: "🎨", label: "Ekstrakurikuler" },
  { icon: "🏆", label: "Prestasi" },
  { icon: "🖼️", label: "Galeri" },
  { icon: "🌟", label: "Digital Showcase" },
  { icon: "👩‍🏫", label: "Guru & Tendik" },
  { icon: "🔐", label: "Manajemen Guru" },
  { icon: "📋", label: "PPDB" },
  { icon: "📝", label: "Pendaftar PPDB" },
  { icon: "📖", label: "Pusat Informasi Siswa" },
  { icon: "⚙️", label: "Pengaturan" },
];

document.querySelector("#admin-app").innerHTML = `
  <div class="admin-layout">
    <aside class="sidebar">
      <div class="admin-brand">
        <div class="brand-icon">C</div>
        <div>
          <strong>CENTURI<span>CMS</span></strong>
          <small>School Management</small>
        </div>
      </div>

      <div class="sidebar-label">MENU UTAMA</div>
      <nav class="admin-nav">
        ${menuItems.map((item, index) => `
          <button class="nav-item ${item.active ? "active" : ""}"
            data-menu="${index}">
            <span>${item.icon}</span>
            ${item.label}
          </button>
        `).join("")}
      </nav>

      <div class="sidebar-bottom">
        <div class="admin-avatar">A</div>
        <div>
          <strong>Administrator</strong>
          <small>Pengelola Website</small>
        </div>
      </div>
    </aside>

    <main class="admin-main">
      <header class="admin-topbar">
        <div>
          <span class="breadcrumb">CENTURI CMS / Admin</span>
          <h1>Dashboard</h1>
        </div>
        <div class="topbar-right">
          <span class="status-dot"></span>
          <span>Mode pengembangan</span>
        </div>
      </header>

      <section class="welcome-panel">
        <div>
          <span class="welcome-tag">SELAMAT DATANG 👋</span>
          <h2>Halo, Administrator!</h2>
          <p>Kelola informasi dan konten website SD Negeri Turi 1 Panekan melalui satu tempat.</p>
        </div>
        <div class="welcome-decoration">✦</div>
      </section>

      <section class="section-heading">
        <div>
          <h2>Ringkasan Website</h2>
          <p>Gambaran pengelolaan konten sekolah.</p>
        </div>
      </section>

      <section class="stats-grid">
        <article class="stat-card">
          <div class="stat-icon blue">📰</div>
          <span>Berita & Artikel</span>
          <strong id="dashboard-article-count">...</strong>
          <small>Konten terkelola</small>
        </article>
        <article class="stat-card">
          <div class="stat-icon yellow">🖼️</div>
          <span>Foto Galeri</span>
          <strong id="dashboard-gallery-count">...</strong>
          <small>Dokumentasi sekolah</small>
        </article>
        <article class="stat-card">
          <div class="stat-icon green">🏆</div>
          <span>Prestasi</span>
          <strong id="dashboard-achievement-count">...</strong>
          <small>Data prestasi</small>
        </article>
        <article class="stat-card">
          <div class="stat-icon coral">📚</div>
          <span>Program Sekolah</span>
          <strong id="dashboard-program-count">...</strong>
          <small>Contoh data awal</small>
        </article>
      </section>

      <section class="management-section">
        <div class="section-heading">
          <div>
            <h2>Kelola Konten</h2>
            <p>Pilih bagian website yang ingin dikelola.</p>
          </div>
        </div>

        <div class="management-grid">
          ${menuItems.slice(1).map(item => `
            <button class="management-card">
              <span>${item.icon}</span>
              <strong>${item.label}</strong>
              <small>Kelola informasi</small>
              <b>→</b>
            </button>
          `).join("")}
        </div>
      </section>

      <footer class="admin-footer">
        CENTURI CMS · SD Negeri Turi 1 Panekan
        <span>Versi pengembangan 0.1</span>
      </footer>
    </main>
  </div>
`;
// Memperbarui jumlah konten yang sudah diterbitkan di Dashboard
async function updateDashboardStats() {
  try {
    const [articles, gallery, programs, achievements] = await Promise.all([
  getPublishedArticles(),
  getPublishedGalleryItems(),
  getPublishedPrograms(),
  getPublishedAchievements()
]);

    document.querySelector("#dashboard-article-count").textContent =
      articles.length;

    document.querySelector("#dashboard-gallery-count").textContent =
      gallery.length;

    document.querySelector("#dashboard-program-count").textContent =
      programs.length;
      
    document.querySelector("#dashboard-achievement-count").textContent =
  achievements.length;

  } catch (error) {
    console.error("Gagal memperbarui statistik Dashboard:", error);
  }
}

// Jalankan penghitung setelah Dashboard dimuat
updateDashboardStats();

const pageContent = {
  "Profil Sekolah": {
    title: "Profil Sekolah",
    description: "Kelola identitas, sejarah, visi, misi, dan sambutan kepala sekolah."
  },
  "Berita & Artikel": {
    title: "Berita & Artikel",
    description: "Buat, edit, simpan, dan publikasikan berita sekolah."
  },
  "Program Sekolah": {
    title: "Program Sekolah",
    description: "Kelola program unggulan SD Negeri Turi 1 Panekan."
  },
  "Ekstrakurikuler": {
    title: "Ekstrakurikuler",
    description: "Kelola kegiatan ekstrakurikuler peserta didik."
  },
  "Prestasi": {
    title: "Prestasi Sekolah",
    description: "Dokumentasikan prestasi peserta didik dan sekolah."
  },
  "Galeri": {
    title: "Galeri Sekolah",
    description: "Kelola foto dan dokumentasi kegiatan sekolah."
  },
  "Digital Showcase": {
  title: "CENTURI Digital Showcase",
  description: "Kelola karya, kreativitas, dan ekspresi warga SD Negeri Turi 1 Panekan."
},
  "Guru & Tendik": {
    title: "Guru & Tenaga Kependidikan",
    description: "Kelola data guru dan tenaga kependidikan."
  },
    "Manajemen Guru": {
    title: "Manajemen Akun Guru",
    description: "Buat dan kelola ID, kata sandi, mata pelajaran, serta kelas yang diampu setiap guru."
  },
    "PPDB": {
    title: "Penerimaan Peserta Didik Baru",
    description: "Kelola informasi dan pendaftaran peserta didik baru."
  },
  "Pendaftar PPDB": {
  title: "Data Pendaftar PPDB",
  description: "Kelola data calon peserta didik baru."
},
  "Pusat Informasi Siswa": {
  title: "Pusat Informasi Siswa",
  description: "Kelola bank soal, tugas, materi pembelajaran, pengumuman, agenda, dan informasi siswa."
},
  "Pengaturan": {
    title: "Pengaturan Website",
    description: "Atur identitas dan informasi website CENTURI."
  }
};

function escapeGalleryText(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

async function openAdminPage(menuName) {
  const page = pageContent[menuName];

  if (!page) return;

  if (menuName === "Profil Sekolah") {
    const savedProfile = JSON.parse(
      localStorage.getItem("centuri_profile") || "{}"
    );
const savedProfileImage =
  localStorage.getItem("centuri_profile_image") || "";
    const main = document.querySelector(".admin-main");
const savedPrincipalImage =
  localStorage.getItem("centuri_principal_image") || "";
    main.innerHTML = `
      <header class="admin-topbar">
        <div>
          <span class="breadcrumb">CENTURI CMS / Profil Sekolah</span>
          <h1>Profil Sekolah</h1>
        </div>
        <div class="topbar-right">
          <span class="status-dot"></span>
          Mode pengembangan
        </div>
      </header>

      <section class="welcome-panel">
        <div>
          <span class="welcome-tag">IDENTITAS SEKOLAH 🏫</span>
          <h2>Profil SD Negeri Turi 1</h2>
          <p>Lengkapi informasi sekolah untuk ditampilkan pada website.</p>
        </div>
        <div class="welcome-decoration">✦</div>
      </section>

      <form id="profile-form" class="profile-form">
<div class="form-heading">
  <h2>Foto Profil Sekolah</h2>
  <p>Unggah foto yang akan ditampilkan pada bagian Profil Sekolah di halaman utama.</p>
</div>

<div style="margin:20px 0;">
  <img
    id="profile-image-preview"
    src="${savedProfileImage}"
    alt="Pratinjau foto profil sekolah"
    style="
      display:${savedProfileImage ? "block" : "none"};
      width:100%;
      max-width:350px;
      aspect-ratio:4/3;
      object-fit:cover;
      border-radius:14px;
      background:#edf2f8;
    "
  >

  <p id="profile-image-empty"
    style="display:${savedProfileImage ? "none" : "block"};">
    Belum ada foto profil baru.
  </p>
</div>

<label for="profile-image-upload">Pilih Foto Profil</label>
<input
  type="file"
  id="profile-image-upload"
  accept="image/*"
>

<p style="font-size:13px;color:#718096;margin-top:8px;">
  Format JPG, PNG, atau WebP. Maksimal 1 MB.
</p>
        <div class="form-heading">
          <h2>Informasi Umum</h2>
          <p>Identitas dasar sekolah.</p>
        </div>

        <label>Nama Sekolah</label>
        <input name="schoolName" value="${savedProfile.schoolName || "SD Negeri Turi 1 Panekan"}" required>

        <label>NPSN</label>
        <input name="npsn" value="${savedProfile.npsn || ""}" placeholder="Masukkan NPSN">

        <label>Alamat Sekolah</label>
        <textarea name="address" placeholder="Masukkan alamat sekolah">${savedProfile.address || ""}</textarea>

        <div class="form-heading">
          <h2>Profil dan Identitas</h2>
          <p>Informasi utama tentang sekolah.</p>
        </div>
        <label>Judul Profil Beranda</label>
<input
  name="profileTitle"
  value="${savedProfile.profileTitle || "Bukan Sekadar Belajar, Tetapi Bertumbuh."}"
  placeholder="Masukkan judul profil"
>

<label>Deskripsi Profil Beranda</label>
<textarea
  name="profileDescription"
  rows="4"
  placeholder="Tuliskan deskripsi singkat sekolah..."
>${savedProfile.profileDescription || "SD Negeri Turi 1 Panekan berkomitmen menghadirkan lingkungan pendidikan yang positif, inspiratif, dan menyenangkan. Tempat peserta didik mengembangkan pengetahuan, keterampilan, karakter, serta potensi dirinya."}</textarea>

        <label>Sejarah Singkat Sekolah</label>
        <textarea name="history" rows="5" placeholder="Tuliskan sejarah sekolah...">${savedProfile.history || ""}</textarea>

        <label>Visi Sekolah</label>
        <textarea name="vision" rows="3" placeholder="Tuliskan visi sekolah...">${savedProfile.vision || ""}</textarea>

        <label>Misi Sekolah</label>
        <textarea name="mission" rows="5" placeholder="Tuliskan misi sekolah...">${savedProfile.mission || ""}</textarea>
<div class="form-heading">
  <h2>Foto Kepala Sekolah</h2>
  <p>Unggah foto kepala sekolah untuk ditampilkan pada halaman profil.</p>
</div>

<div style="margin:20px 0;">
  <img
    id="principal-image-preview"
    src="${savedPrincipalImage}"
    alt="Foto Kepala Sekolah"
    style="
      display:${savedPrincipalImage ? "block" : "none"};
      width:180px;
      height:220px;
      object-fit:cover;
      object-position:center top;
      border-radius:14px;
      background:#edf2f8;
    "
  >

  <p id="principal-image-empty"
    style="display:${savedPrincipalImage ? "none" : "block"};">
    Belum ada foto kepala sekolah.
  </p>
</div>

<label for="principal-image-upload">Pilih Foto Kepala Sekolah</label>
<input
  type="file"
  id="principal-image-upload"
  accept="image/*"
>
<p style="font-size:13px;color:#718096;margin-top:8px;">
  Format JPG, PNG, atau WebP. Maksimal 1 MB.
</p>
        <label>Nama Kepala Sekolah</label>
<input
  name="principalName"
  value="${savedProfile.principalName || ""}"
  placeholder="Masukkan nama kepala sekolah"
>

<label>Jabatan</label>
<input
  name="principalPosition"
  value="${savedProfile.principalPosition || "Kepala SD Negeri Turi 1 Panekan"}"
  placeholder="Masukkan jabatan"
>
        <label>Sambutan Kepala Sekolah</label>
        <textarea name="welcome" rows="5" placeholder="Tuliskan sambutan kepala sekolah...">${savedProfile.welcome || ""}</textarea>

        <div class="form-actions">
          <button type="submit" class="save-profile">💾 Simpan Profil</button>
          <span id="save-message"></span>
        </div>
      </form>
    `;
// UNGGAH DAN PRATINJAU FOTO PROFIL

const profileImageInput = document.querySelector("#profile-image-upload");
const profileImagePreview = document.querySelector("#profile-image-preview");
const profileImageEmpty = document.querySelector("#profile-image-empty");

let selectedProfileImage = "";

profileImageInput.addEventListener("change", () => {
  const file = profileImageInput.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("File harus berupa gambar.");
    profileImageInput.value = "";
    return;
  }

  if (file.size > 1024 * 1024) {
    alert("Ukuran foto maksimal 1 MB.");
    profileImageInput.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    selectedProfileImage = reader.result;
    profileImagePreview.src = selectedProfileImage;
    profileImagePreview.style.display = "block";
    profileImageEmpty.style.display = "none";
  };

  reader.readAsDataURL(file);
});
// UNGGAH DAN PRATINJAU FOTO KEPALA SEKOLAH

const principalImageInput = document.querySelector(
  "#principal-image-upload"
);

const principalImagePreview = document.querySelector(
  "#principal-image-preview"
);

const principalImageEmpty = document.querySelector(
  "#principal-image-empty"
);

let selectedPrincipalImage = "";

principalImageInput.addEventListener("change", () => {
  const file = principalImageInput.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("File harus berupa gambar.");
    principalImageInput.value = "";
    return;
  }

  if (file.size > 1024 * 1024) {
    alert("Ukuran foto maksimal 1 MB.");
    principalImageInput.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    selectedPrincipalImage = reader.result;
    principalImagePreview.src = selectedPrincipalImage;
    principalImagePreview.style.display = "block";
    principalImageEmpty.style.display = "none";
  };

  reader.readAsDataURL(file);
});
// Memuat data profil sekolah dari Supabase
getSchoolProfile().then((profile) => {
  if (!profile) return;

  const form = document.querySelector("#profile-form");
  if (!form) return;

  const fields = {
    schoolName: profile.school_name,
    npsn: profile.npsn,
    address: profile.school_address,
    profileTitle: profile.profile_title,
    profileDescription: profile.profile_description,
    history: profile.school_history,
    vision: profile.school_vision,
    mission: profile.school_mission,
    principalName: profile.principal_name,
    principalPosition: profile.principal_position,
    welcome: profile.principal_welcome,
  };

  Object.entries(fields).forEach(([name, value]) => {
    const field = form.elements.namedItem(name);

    if (field && value !== null && value !== undefined) {
      field.value = value;
    }
  });
    // Memuat foto profil sekolah dari Supabase
  if (profile.profile_photo) {
    const image = document.querySelector("#profile-image-preview");
    const empty = document.querySelector("#profile-image-empty");

    image.src = profile.profile_photo;
    image.style.display = "block";
    empty.style.display = "none";
  }

  // Memuat foto kepala sekolah dari Supabase
  if (profile.principal_photo) {
    const image = document.querySelector("#principal-image-preview");
    const empty = document.querySelector("#principal-image-empty");

    image.src = profile.principal_photo;
    image.style.display = "block";
    empty.style.display = "none";
  }
});    
document.querySelector("#profile-form").addEventListener("submit", async (event) => {
      event.preventDefault();

      const formData = new FormData(event.target);
      const profile = Object.fromEntries(formData.entries());
      const profileImageFile = profileImageInput.files[0];
const principalImageFile = principalImageInput.files[0];

      localStorage.setItem("centuri_profile", JSON.stringify(profile));
// SIMPAN FOTO PROFIL SEKOLAH

if (selectedProfileImage) {
  try {
    localStorage.setItem(
      "centuri_profile_image",
      selectedProfileImage
    );

    selectedProfileImage = "";
    profileImageInput.value = "";

  } catch (error) {
    document.querySelector("#save-message").textContent =
      "Profil tersimpan, tetapi foto gagal disimpan. Coba foto yang lebih kecil.";
    return;
  }
}

// SIMPAN FOTO KEPALA SEKOLAH

if (selectedPrincipalImage) {
  try {
    localStorage.setItem(
      "centuri_principal_image",
      selectedPrincipalImage
    );

    selectedPrincipalImage = "";
    principalImageInput.value = "";

  } catch (error) {
    document.querySelector("#save-message").textContent =
      "Profil tersimpan, tetapi foto kepala sekolah gagal disimpan.";
    return;
  }
}

      const uploadedImages = {};

// Unggah foto profil sekolah
if (profileImageFile) {
  const result = await uploadSchoolImage(
    profileImageFile,
    "profile"
  );

  if (!result.success) {
    document.querySelector("#save-message").textContent =
      "Foto profil gagal diunggah: " + result.message;
    return;
  }

  uploadedImages.profilePhoto = result.url;
}

// Unggah foto kepala sekolah
if (principalImageFile) {
  const result = await uploadSchoolImage(
    principalImageFile,
    "principal"
  );

  if (!result.success) {
    document.querySelector("#save-message").textContent =
      "Foto kepala sekolah gagal diunggah: " + result.message;
    return;
  }

  uploadedImages.principalPhoto = result.url;
}

// Simpan data profil dan URL foto ke Supabase
const supabaseResult = await saveSchoolProfile(
  profile,
  uploadedImages
);

document.querySelector("#save-message").textContent =
  supabaseResult.success
    ? "Profil berhasil disimpan ke Supabase dan perangkat ini!"
    : "Profil tersimpan di perangkat ini, tetapi gagal dikirim ke Supabase: " +
      supabaseResult.message;
    });

    return;
  }

if (menuName === "Berita & Artikel") {
 let articles = [];
let editingArticleIndex = null;
  const main = document.querySelector(".admin-main");

  main.innerHTML = `
    <header class="admin-topbar">
      <div>
        <span class="breadcrumb">CENTURI CMS / Berita</span>
        <h1>Berita & Artikel</h1>
      </div>
      <div class="topbar-right">
        <span class="status-dot"></span>
        Mode pengembangan
      </div>
    </header>

    <section class="welcome-panel">
      <div>
        <span class="welcome-tag">PUSAT INFORMASI 📰</span>
        <h2>Berita Sekolah</h2>
        <p>Kelola informasi, kegiatan, dan cerita menarik dari SD Negeri Turi 1 Panekan.</p>
      </div>
      <div class="welcome-decoration">✦</div>
    </section>

    <form id="article-form" class="profile-form">
      <div class="form-heading">
        <h2>✍️ Tulis Berita Baru</h2>
        <p>Buat berita atau artikel untuk website sekolah.</p>
      </div>

      <label>Judul Berita</label>
      <input name="title" required placeholder="Masukkan judul berita">

      <label>Kategori</label>
      <select name="category">
        <option>Kegiatan Sekolah</option>
        <option>Prestasi</option>
        <option>Pendidikan</option>
        <option>Pengumuman</option>
      </select>

      <label>Tanggal Publikasi</label>
      <input type="date" name="date" required>
<label>Foto Sampul Berita (Opsional)</label>
<input
  type="file"
  name="articleImage"
  accept="image/*"
>

<p class="upload-hint">
  Unggah foto untuk sampul berita. Maksimal ukuran 1 MB.
</p>
      <label>Isi Berita</label>
      <textarea name="content" rows="7" required placeholder="Tuliskan isi berita di sini..."></textarea>

      <label>Status Berita</label>
      <select name="status">
        <option value="Draft">Simpan sebagai Draft</option>
        <option value="Terbit">Terbitkan Berita</option>
      </select>

      <div class="form-actions">
        <button type="submit" class="save-profile">💾 Simpan Berita</button>
        <span id="article-message"></span>
      </div>
    </form>

    <section class="management-section article-list">
      <div class="section-heading">
        <div>
          <h2>Daftar Berita</h2>
          <p>Berita yang telah disimpan.</p>
        </div>
      </div>

      <div id="article-items"></div>
    </section>
  `;

  function renderArticles() {
    const list = document.querySelector("#article-items");

    if (articles.length === 0) {
      list.innerHTML = "<p class='empty-articles'>Belum ada berita yang disimpan.</p>";
      return;
    }

    list.innerHTML = articles.map((article, index) => `
      <div class="article-card">
        <div>
          <strong>${article.title.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}</strong>
          <small>${article.category} · ${article.date}</small>
        </div>
        <span class="article-status">${article.status}</span>
       <button class="edit-article" data-index="${index}">
  Edit
</button>

<button class="delete-article" data-index="${index}">
  Hapus
</button>
      </div>
    `).join("");
// FUNGSI EDIT BERITA

document.querySelectorAll(".edit-article").forEach(button => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.index);
    const article = articles[index];

    if (!article) return;

    editingArticleIndex = index;

    const form = document.querySelector("#article-form");

    form.querySelector('[name="title"]').value = article.title || "";
    form.querySelector('[name="category"]').value = article.category || "";
    form.querySelector('[name="date"]').value = article.date || "";
    form.querySelector('[name="content"]').value = article.content || "";
    form.querySelector('[name="status"]').value = article.status || "Draft";

    form.querySelector('[name="articleImage"]').value = "";

    document.querySelector("#article-message").textContent =
      "Mode edit: silakan ubah berita, lalu simpan.";
      form.querySelector(".form-heading h2").textContent = "✏️ Edit Berita";
form.querySelector(".save-profile").textContent = "💾 Perbarui Berita";

    form.scrollIntoView({ behavior: "smooth" });
  });
});
    
document.querySelectorAll(".delete-article").forEach(button => {
  button.addEventListener("click", async () => {
    const index = Number(button.dataset.index);
    const article = articles[index];

    if (!article) return;

    if (!article.id) {
      alert("ID berita tidak ditemukan di Supabase.");
      return;
    }

    if (confirm("Hapus berita ini?")) {
      try {
        await deleteArticle(article.id);

        articles = await getAllArticles();
        renderArticles();

        console.log("Berita berhasil dihapus dari Supabase.");
      } catch (error) {
        console.error("Gagal menghapus berita:", error);
        alert("Berita gagal dihapus. Silakan coba kembali.");
      }
    }
  });
});

  }

 
document.querySelector("#article-form").addEventListener("submit", async event => {
  event.preventDefault();

  const form = event.target;
  const file = form.querySelector('[name="articleImage"]').files[0];

  if (file && !file.type.startsWith("image/")) {
    alert("File harus berupa gambar.");
    return;
  }

  if (file && file.size > 1024 * 1024) {
    alert("Ukuran foto maksimal 1 MB.");
    return;
  }

  const data = Object.fromEntries(
    new FormData(form).entries()
  );

  delete data.articleImage;

  const submitButton = form.querySelector(".save-profile");
  submitButton.disabled = true;
  submitButton.textContent = "Menyimpan...";

  try {
    if (file) {
      const extension = file.name.split(".").pop() || "jpg";
      const fileName = `${crypto.randomUUID()}.${extension}`;

      data.image = await uploadArticleImage(file, fileName);
    } else if (editingArticleIndex !== null) {
      data.image = articles[editingArticleIndex].image || "";
    } else {
      data.image = "";
    }

    if (editingArticleIndex !== null) {
      const articleId = articles[editingArticleIndex].id;

      if (!articleId) {
        throw new Error("ID berita Supabase tidak ditemukan.");
      }

      await updateArticle(articleId, data);
    } else {
      await addArticle(data);
    }

    articles = await getAllArticles();
    renderArticles();

    editingArticleIndex = null;
    form.reset();

    form.querySelector(".form-heading h2").textContent =
      "✍️ Tulis Berita Baru";

    submitButton.textContent = "💾 Simpan Berita";

    document.querySelector("#article-message").textContent =
      "Berita berhasil disimpan ke Supabase!";

  } catch (error) {
    console.error("Gagal menyimpan berita:", error);
    alert("Berita gagal disimpan. Periksa Console untuk mengetahui penyebabnya.");
  } finally {
    submitButton.disabled = false;

    if (editingArticleIndex !== null) {
      submitButton.textContent = "💾 Perbarui Berita";
        } else {
      submitButton.textContent = "💾 Simpan Berita";
    }
  }
});

renderArticles();

getAllArticles()
  .then(data => {
    articles = data || [];
    renderArticles();

    console.log("Berita dari Supabase:", data);
  })
  .catch(error => {
    console.error("Gagal memuat berita dari Supabase:", error);
    alert("Gagal memuat berita dari Supabase.");
  });

return;
}
if (menuName === "Program Sekolah") {
  let programs = [];

  const main = document.querySelector(".admin-main");

  main.innerHTML = `
    <header class="admin-topbar">
      <div>
        <span class="breadcrumb">CENTURI CMS / Program</span>
        <h1>Program Sekolah</h1>
      </div>
      <div class="topbar-right">
        <span class="status-dot"></span>
        Mode pengembangan
      </div>
    </header>

    <section class="welcome-panel">
      <div>
        <span class="welcome-tag">PROGRAM UNGGULAN ✨</span>
        <h2>Program SD Negeri Turi 1</h2>
        <p>Kelola program unggulan dan kegiatan pengembangan sekolah.</p>
      </div>
      <div class="welcome-decoration">✦</div>
    </section>

    <form id="program-form" class="profile-form">
      <div class="form-heading">
        <h2>✍️ Tambah Program Baru</h2>
        <p>Masukkan informasi program sekolah.</p>
      </div>

      <label>Nama Program</label>
      <input name="title" required placeholder="Contoh: Pembiasaan Keagamaan">

<label>Kategori Program</label>
<select name="category" required>
  <option value="">Pilih Kategori Program</option>
  <option value="Keagamaan">Keagamaan</option>
  <option value="Akademik">Akademik</option>
  <option value="Karakter">Pendidikan Karakter</option>
  <option value="Lingkungan">Lingkungan</option>
  <option value="Teknologi">Teknologi dan Digital</option>
  <option value="Kreativitas">Seni dan Kreativitas</option>
  <option value="Kesiswaan">Kesiswaan</option>
  <option value="Lainnya">Lainnya</option>
</select>


      <label>Deskripsi Singkat Program</label>
<textarea name="description" rows="3" required
  placeholder="Tuliskan pengantar singkat program untuk kartu halaman utama..."></textarea>

<label>Deskripsi Lengkap Program</label>
<textarea name="fullDescription" rows="10"
  placeholder="Ceritakan latar belakang, tujuan, bentuk kegiatan, proses pelaksanaan, manfaat, dan hasil yang diharapkan dari program ini..."></textarea>

<label>Foto Sampul Program</label>
<input
  type="file"
  id="program-cover"
  accept="image/*"
>

<div id="program-cover-preview" class="image-preview">
  <span>Pratinjau foto sampul program</span>
</div>

<label>Galeri Foto Kegiatan</label>
<p class="form-help">
  Unggah beberapa foto untuk dokumentasi program. Maksimal 1 MB per foto.
</p>

<input
  type="file"
  id="program-gallery"
  accept="image/*"
  multiple
>

<div id="program-gallery-preview" class="image-preview">
  <span>Pratinjau galeri foto kegiatan</span>
</div>


      <label>Status Program</label>
      <select name="status">
        <option value="Draft">Simpan sebagai Draft</option>
        <option value="Terbit">Tampilkan di Website</option>
      </select>

     <div class="form-actions">
  <button type="submit" class="save-profile">
    💾 Simpan Program
  </button>

  <button type="button" id="cancel-program-edit" style="display:none;">
    Batal Edit
  </button>

  <span id="program-message"></span>
</div>
    </form>

    <section class="management-section article-list">
      <div class="section-heading">
        <div>
          <h2>Daftar Program</h2>
          <p>Program yang telah disimpan.</p>
        </div>
      </div>
      <div id="program-items"></div>
    </section>
  `;

  // PRATINJAU FOTO SAMPUL PROGRAM

  let selectedProgramCover = "";

  const programCoverInput = document.querySelector("#program-cover");
  const programCoverPreview = document.querySelector("#program-cover-preview");


// PENGELOLAAN GALERI FOTO PROGRAM

let selectedProgramGallery = [];

const programGalleryInput = document.querySelector("#program-gallery");
const programGalleryPreview = document.querySelector("#program-gallery-preview");

// FUNGSI MENAMPILKAN GALERI

function renderProgramGalleryPreview() {
  if (selectedProgramGallery.length === 0) {
    programGalleryPreview.innerHTML =
      "<span>Pratinjau galeri foto kegiatan</span>";
    return;
  }

  programGalleryPreview.innerHTML = selectedProgramGallery.map((photo, index) => `
    <div class="program-gallery-admin-item">
      <img src="${photo}" alt="Foto galeri program">

      <button
        type="button"
        class="remove-program-gallery"
        data-index="${index}"
      >
        ×
      </button>
    </div>
  `).join("");
}

// MEMILIH FOTO GALERI

programGalleryInput.addEventListener("change", async () => {
  const files = Array.from(programGalleryInput.files);

  if (selectedProgramGallery.length + files.length > 5) {
    alert("Maksimal 5 foto galeri untuk setiap program.");
    programGalleryInput.value = "";
    return;
  }

  if (files.some(file => !file.type.startsWith("image/"))) {
    alert("Semua file harus berupa gambar.");
    programGalleryInput.value = "";
    return;
  }

  if (files.some(file => file.size > 1024 * 1024)) {
    alert("Ukuran setiap foto maksimal 1 MB.");
    programGalleryInput.value = "";
    return;
  }

  try {
    const newGallery = await Promise.all(
      files.map(file => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = event => resolve(event.target.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      })
    );

    selectedProgramGallery = [
      ...selectedProgramGallery,
      ...newGallery
    ];

    renderProgramGalleryPreview();

  } catch (error) {
    alert("Gagal membaca foto galeri.");
  }

  programGalleryInput.value = "";
});

// MENGHAPUS FOTO GALERI

programGalleryPreview.addEventListener("click", event => {
  const button = event.target.closest(".remove-program-gallery");

  if (!button) return;

  const index = Number(button.dataset.index);

  selectedProgramGallery.splice(index, 1);

  renderProgramGalleryPreview();
});

  programCoverInput.addEventListener("change", () => {
    const file = programCoverInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("File harus berupa gambar.");
      programCoverInput.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      alert("Ukuran foto maksimal 1 MB.");
      programCoverInput.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = event => {
      selectedProgramCover = event.target.result;

      programCoverPreview.innerHTML = `
        <img
          src="${selectedProgramCover}"
          alt="Pratinjau foto program"
          style="width:100%; max-height:250px; object-fit:cover; border-radius:12px;"
        >
      `;
    };

    reader.readAsDataURL(file);
  });
let editingProgramIndex = null;
const cancelProgramEdit = document.querySelector("#cancel-program-edit");

cancelProgramEdit.addEventListener("click", () => {
  editingProgramIndex = null;

  document.querySelector("#program-form").reset();

  selectedProgramCover = "";
  programCoverInput.value = "";
  selectedProgramGallery = [];
  programGalleryInput.value = "";

  programGalleryPreview.innerHTML =
    "<span>Pratinjau galeri foto kegiatan</span>";
  programCoverPreview.innerHTML =
    "<span>Pratinjau foto sampul program</span>";

  cancelProgramEdit.style.display = "none";

  document.querySelector("#program-message").textContent =
    "Mode edit dibatalkan.";
});
 async function renderPrograms() {
    const list = document.querySelector("#program-items");

    try {
      programs = await getAllPrograms();
    } catch (error) {
      console.error("Gagal memuat program:", error);
      list.innerHTML = "<p class='empty-articles'>Gagal memuat data program.</p>";
      return;
    }

    if (programs.length === 0) {
      list.innerHTML = "<p class='empty-articles'>Belum ada program yang disimpan.</p>";
      return;
    }

    list.innerHTML = programs.map((program, index) => `
      <div class="article-card">
        <div>
          <strong>${program.title.replace(/[&<>"']/g, c => ({
            '&':'&amp;', '<':'&lt;', '>':'&gt;',
            '"':'&quot;', "'":'&#39;'
          }[c]))}</strong>
          <small>${program.status}</small>
        </div>
        
<span class="article-status">${program.status}</span>

<div class="article-actions">
  <button class="edit-program" data-index="${index}">
    Edit
  </button>

  <button class="delete-article" data-index="${index}">
    Hapus
  </button>
</div>

      </div>
    `).join("");

// FUNGSI EDIT PROGRAM

document.querySelectorAll(".edit-program").forEach(button => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.index);
    const program = programs[index];

    editingProgramIndex = index;

    const form = document.querySelector("#program-form");

    document.querySelector("#cancel-program-edit").style.display =
      "inline-block";

    form.querySelector('[name="title"]').value = program.title;
    form.querySelector('[name="category"]').value = program.category || "";
    form.querySelector('[name="description"]').value = program.description;
    form.querySelector('[name="status"]').value = program.status;

    selectedProgramCover = program.cover || "";

    programCoverPreview.innerHTML = selectedProgramCover
      ? `<img src="${selectedProgramCover}" alt="Foto sampul program" style="width:100%; max-height:250px; object-fit:cover; border-radius:12px;">`
      : "<span>Pratinjau foto sampul program</span>";
// MEMUAT KEMBALI GALERI SAAT EDIT

selectedProgramGallery = program.gallery || [];

programGalleryInput.value = "";

renderProgramGalleryPreview();
    document.querySelector("#program-message").textContent =
      "Mode edit: silakan perbarui informasi program.";
  });
});

    document.querySelectorAll(".delete-article").forEach(button => {
  button.addEventListener("click", async () => {
    const index = Number(button.dataset.index);
    const program = programs[index];

    if (!confirm("Hapus program ini?")) return;

    try {
      await deleteProgram(program.id);

      await deleteProgramImages([
        program.cover,
        ...(program.gallery || [])
      ]);

      document.querySelector("#program-message").textContent =
        "Program berhasil dihapus!";

      await renderPrograms();

    } catch (error) {
      console.error("Gagal menghapus program:", error);

      document.querySelector("#program-message").textContent =
        "Gagal menghapus program. Silakan coba lagi.";
    }
  });
});
  }

 document.querySelector("#program-form").addEventListener("submit", async event => {
  event.preventDefault();

  const form = event.target;
  const data = Object.fromEntries(new FormData(form).entries());

  const oldProgram = editingProgramIndex !== null
    ? programs[editingProgramIndex]
    : null;

  try {
    // Upload foto sampul jika merupakan foto baru
    let coverUrl = selectedProgramCover;

    if (coverUrl.startsWith("data:image/")) {
      const extension = coverUrl.match(/^data:image\/(\w+);/)?.[1] || "jpg";
      const fileName = `program-${crypto.randomUUID()}.${extension}`;

      const imageFile = dataURLtoFile(coverUrl, fileName);
      coverUrl = await uploadProgramImage(imageFile, fileName);
    }

    // Upload foto galeri baru, pertahankan foto lama
    const galleryUrls = [];

    for (const image of selectedProgramGallery) {
      if (image.startsWith("data:image/")) {
        const extension = image.match(/^data:image\/(\w+);/)?.[1] || "jpg";
        const fileName = `gallery-${crypto.randomUUID()}.${extension}`;

        const imageFile = dataURLtoFile(image, fileName);
        const imageUrl = await uploadProgramImage(imageFile, fileName);

        galleryUrls.push(imageUrl);
      } else {
        galleryUrls.push(image);
      }
    }

    const programData = {
      title: data.title,
      category: data.category,
      description: data.description,
      full_description: data.fullDescription || "",
      cover: coverUrl,
      gallery: galleryUrls,
      status: data.status
    };

    if (oldProgram) {
      await updateProgram(oldProgram.id, programData);

      const oldImages = [
        oldProgram.cover,
        ...(oldProgram.gallery || [])
      ];

      const retainedImages = [
        coverUrl,
        ...galleryUrls
      ];

      const removedImages = oldImages.filter(
        image => image && !retainedImages.includes(image)
      );

      if (removedImages.length > 0) {
        await deleteProgramImages(removedImages);
      }

      document.querySelector("#program-message").textContent =
        "Program berhasil diperbarui!";

    } else {
      await addProgram(programData);

      document.querySelector("#program-message").textContent =
        "Program berhasil ditambahkan!";
    }

    editingProgramIndex = null;

    form.reset();

    selectedProgramCover = "";
    programCoverInput.value = "";
    selectedProgramGallery = [];
    programGalleryInput.value = "";

    programCoverPreview.innerHTML =
      "<span>Pratinjau foto sampul program</span>";

    programGalleryPreview.innerHTML =
      "<span>Pratinjau galeri foto kegiatan</span>";

    document.querySelector("#cancel-program-edit").style.display = "none";

    await renderPrograms();

  } catch (error) {
    console.error("Gagal menyimpan program:", error);

    document.querySelector("#program-message").textContent =
      "Gagal menyimpan program. Silakan periksa kembali.";
  }
});

 renderPrograms();
return;
}

if (menuName === "Ekstrakurikuler") {
 let activities = [];

  const main = document.querySelector(".admin-main");

  main.innerHTML = `
    <header class="admin-topbar">
      <div>
        <span class="breadcrumb">CENTURI CMS / Ekstrakurikuler</span>
        <h1>Ekstrakurikuler</h1>
      </div>
      <div class="topbar-right">
        <span class="status-dot"></span>
        Mode pengembangan
      </div>
    </header>

    <section class="welcome-panel">
      <div>
        <span class="welcome-tag">MINAT DAN BAKAT 🌟</span>
        <h2>Ekstrakurikuler Sekolah</h2>
        <p>Kelola kegiatan pengembangan minat dan bakat peserta didik.</p>
      </div>
      <div class="welcome-decoration">✦</div>
    </section>

    <form id="activity-form" class="profile-form">
      <div class="form-heading">
        <h2>✍️ Tambah Ekstrakurikuler</h2>
        <p>Masukkan informasi kegiatan ekstrakurikuler.</p>
      </div>

      <label>Ikon Kegiatan</label>
<input name="icon" required placeholder="Contoh: 🏕️" maxlength="8">
      <label>Nama Kegiatan</label>
      <input name="title" required placeholder="Contoh: Pramuka">

      <label>Deskripsi Kegiatan</label>
      <textarea name="description" rows="5" required
        placeholder="Jelaskan kegiatan ekstrakurikuler..."></textarea>

      <label>Status</label>
      <select name="status">
        <option value="Draft">Simpan sebagai Draft</option>
        <option value="Terbit">Tampilkan di Website</option>
      </select>

      <div class="form-actions">
        <button type="submit" class="save-profile">💾 Simpan Kegiatan</button>
        <span id="activity-message"></span>
      </div>
    </form>

    <section class="management-section article-list">
      <div class="section-heading">
        <div>
          <h2>Daftar Ekstrakurikuler</h2>
          <p>Kegiatan yang telah disimpan.</p>
        </div>
      </div>
      <div id="activity-items"></div>
    </section>
  `;
let editingIndex = null;
 async function renderActivities() {
    const list = document.querySelector("#activity-items");

    try {
      const existingActivities = await getAllExtracurriculars();

if (
  existingActivities.length === 0 &&
  !localStorage.getItem("centuri_activities_migrated")
) {
  const oldActivities = JSON.parse(
    localStorage.getItem("centuri_activities") || "[]"
  );

  if (oldActivities.length > 0) {
    const { error } = await supabase
      .from("extracurriculars")
      .insert(
        oldActivities.map(activity => ({
          icon: activity.icon || "🌟",
          title: activity.title,
          description: activity.description,
          status: activity.status || "Draft"
        }))
      );

    if (error) throw error;

    localStorage.setItem("centuri_activities_migrated", "true");
  }
}

activities = await getAllExtracurriculars();
    } catch (error) {
      console.error("Gagal mengambil data ekstrakurikuler:", error);
      list.innerHTML = "<p class='empty-articles'>Gagal memuat data dari Supabase.</p>";
      return;
    }

    if (activities.length === 0) {
      list.innerHTML = "<p class='empty-articles'>Belum ada kegiatan yang disimpan.</p>";
      return;
    }

    list.innerHTML = activities.map((activity, index) => `
  <div class="article-card">
    <div>
      <strong>
        ${activity.icon || "🌟"} ${activity.title.replace(/[&<>"']/g, c => ({
          '&':'&amp;', '<':'&lt;', '>':'&gt;',
          '"':'&quot;', "'":'&#39;'
        }[c]))}
      </strong>
      <small>${activity.description}</small>
    </div>
    <span class="article-status">${activity.status}</span>
    <button class="edit-article" data-index="${index}">Edit</button>
<button class="delete-article" data-index="${index}">Hapus</button>
  </div>
`).join("");
document.querySelectorAll(".edit-article").forEach(button => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.index);
editingIndex = index;
const activity = activities[index];
    const form = document.querySelector("#activity-form");

    form.elements.icon.value = activity.icon || "";
    form.elements.title.value = activity.title || "";
    form.elements.description.value = activity.description || "";
    form.elements.status.value = activity.status || "Draft";

    document.querySelector(".form-heading h2").textContent =
      "✏️ Edit Ekstrakurikuler";

    document.querySelector(".save-profile").textContent =
      "💾 Simpan Perubahan";
  });
});
    document.querySelectorAll(".delete-article").forEach(button => {
  button.addEventListener("click", async () => {
    const index = Number(button.dataset.index);

    if (confirm("Hapus kegiatan ini?")) {
      try {
        await deleteExtracurricular(activities[index].id);
        await renderActivities();

      } catch (error) {
        console.error("Gagal menghapus ekstrakurikuler:", error);
        alert("Gagal menghapus kegiatan dari Supabase.");
      }
    }
  });
});
  }

 document.querySelector("#activity-form").addEventListener("submit", async event => {
    event.preventDefault();

    const data = Object.fromEntries(
      new FormData(event.target).entries()
    );

    try {
  if (editingIndex !== null) {
    await updateExtracurricular(
      activities[editingIndex].id,
      data
    );
  } else {
    await addExtracurricular(data);
  }
} catch (error) {
  console.error("Gagal menyimpan ekstrakurikuler:", error);
  document.querySelector("#activity-message").textContent =
    "Gagal menyimpan kegiatan ke Supabase.";
  return;
}

    event.target.reset();
editingIndex = null;

document.querySelector(".form-heading h2").textContent =
  "✍️ Tambah Ekstrakurikuler";

document.querySelector(".save-profile").textContent =
  "💾 Simpan Kegiatan";

document.querySelector("#activity-message").textContent =
  "Kegiatan berhasil disimpan!";

    renderActivities();
  });

  renderActivities();
  return;
}

if (menuName === "Prestasi") {
  let achievements = [];
// Migrasi data Prestasi lama ke Supabase
const migrationDone = localStorage.getItem(
  "centuri_achievements_migrated"
);

if (!migrationDone) {
  const oldAchievements = JSON.parse(
    localStorage.getItem("centuri_achievements") || "[]"
  );

  if (oldAchievements.length > 0) {
    try {
      for (const item of oldAchievements) {
        await addAchievement({
          title: item.title,
          participant: item.participant,
          field: item.field || "",
          level: item.level || "",
          year: Number(item.year),
          photo: item.photo || "",
          photoX: Number(item.photoX ?? 50),
          photoY: Number(item.photoY ?? 50),
          photoZoom: Number(item.photoZoom ?? 1),
          description: item.description || "",
          status: item.status || "Draft"
        });
      }

      localStorage.setItem(
        "centuri_achievements_migrated",
        "true"
      );

      console.log("Migrasi Prestasi berhasil.");
    } catch (error) {
      console.error("Migrasi Prestasi gagal:", error);
      alert("Migrasi Prestasi gagal. Data lama tetap tersimpan.");
    }
  }
}
  const main = document.querySelector(".admin-main");

  main.innerHTML = `
    <header class="admin-topbar">
      <div>
        <span class="breadcrumb">CENTURI CMS / Prestasi</span>
        <h1>Prestasi Sekolah</h1>
      </div>
      <div class="topbar-right">
        <span class="status-dot"></span>
        Mode pengembangan
      </div>
    </header>

    <section class="welcome-panel">
      <div>
        <span class="welcome-tag">JEJAK KEBERHASILAN 🏆</span>
        <h2>Prestasi SD Negeri Turi 1</h2>
        <p>Dokumentasikan pencapaian siswa, guru, dan sekolah.</p>
      </div>
      <div class="welcome-decoration">✦</div>
    </section>

    <form id="achievement-form" class="profile-form">
      <div class="form-heading">
        <h2>✍️ Tambah Prestasi</h2>
        <p>Masukkan informasi pencapaian sekolah.</p>
      </div>

      <label>Nama Prestasi / Kejuaraan</label>
      <input name="title" required
        placeholder="Contoh: Juara 1 Lomba Pesta Siaga">

      <label>Nama Siswa / Tim / Perwakilan</label>
      <input name="participant" required
        placeholder="Contoh: Regu Putra SDN Turi 1">

      <label>Bidang Prestasi</label>
      <select name="field">
        <option>Akademik</option>
        <option>Olahraga</option>
        <option>Seni dan Budaya</option>
        <option>Kepramukaan</option>
        <option>Keagamaan</option>
        <option>Lainnya</option>
      </select>

      <label>Tingkat Kejuaraan</label>
      <select name="level">
        <option>Sekolah</option>
        <option>Kecamatan</option>
        <option>Kabupaten</option>
        <option>Provinsi</option>
        <option>Nasional</option>
        <option>Internasional</option>
      </select>

      <label>Tahun</label>
      <input type="number" name="year" required
        min="2000" max="2100" placeholder="Contoh: 2026">
<label>Foto Dokumentasi Prestasi</label>
<input
  type="file"
  name="photo"
  accept="image/*"
  id="achievement-photo"
>

<small class="form-hint">
  Unggah foto kegiatan atau penyerahan penghargaan. Maksimal 1 MB.
</small>

<div id="achievement-photo-preview"></div>
<div class="photo-crop-controls">

  <label>Geser Foto ke Kiri atau Kanan</label>
  <input
    type="range"
    id="achievement-photo-x"
    name="photoX"
    min="0"
    max="100"
    value="50"
  >

  <label>Geser Foto ke Atas atau Bawah</label>
  <input
    type="range"
    id="achievement-photo-y"
    name="photoY"
    min="0"
    max="100"
    value="50"
  >

  <label>Perbesar atau Perkecil Foto</label>
  <input
    type="range"
    id="achievement-photo-zoom"
    name="photoZoom"
    min="1"
    max="2"
    step="0.05"
    value="1"
  >

</div>
      <label>Keterangan</label>
      <textarea name="description" rows="4"
        placeholder="Tambahkan informasi tentang prestasi..."></textarea>

      <label>Status Publikasi</label>
      <select name="status">
        <option value="Draft">Simpan sebagai Draft</option>
        <option value="Terbit">Tampilkan di Website</option>
      </select>

      <div class="form-actions">
        <button type="submit" class="save-profile">💾 Simpan Prestasi</button>
        <span id="achievement-message"></span>
      </div>
    </form>

    <section class="management-section article-list">
      <div class="section-heading">
        <div>
          <h2>Daftar Prestasi</h2>
          <p>Riwayat pencapaian yang telah dicatat.</p>
        </div>
      </div>
      <div id="achievement-items"></div>
    </section>
  `;

  
async function renderAchievements() {
  const list = document.querySelector("#achievement-items");

  try {
    achievements = await getAllAchievements();
  } catch (error) {
    console.error("Gagal mengambil data prestasi:", error);
    list.innerHTML = "<p class='empty-articles'>Data prestasi gagal dimuat.</p>";
    return;
  }

  if (achievements.length === 0) {
    list.innerHTML = "<p class='empty-articles'>Belum ada prestasi yang dicatat.</p>";
    return;
  }

  list.innerHTML = achievements.map((item, index) => `
    <div class="article-card">

      ${item.photo ? `
        <img
          src="${item.photo}"
          alt="Foto prestasi"
          style="width:90px;height:70px;object-fit:cover;border-radius:10px;"
        >
      ` : ""}

      <div>
        <strong>${item.title || ""}</strong>
        <small>${item.participant || ""} · ${item.level || ""} · ${item.year || ""}</small>
      </div>

      <span class="article-status">${item.status || "Draft"}</span>

      <div class="achievement-actions">
        <button type="button" class="edit-achievement" data-id="${item.id}">
          ✏️ Edit
        </button>

        <button type="button" class="delete-article" data-id="${item.id}">
          🗑️ Hapus
        </button>
      </div>

    </div>
  `).join("");

  list.querySelectorAll(".edit-achievement").forEach(button => {
  button.addEventListener("click", () => {
    const item = achievements.find(
      achievement => achievement.id === button.dataset.id
    );
      const form = document.querySelector("#achievement-form");

      if (!item || !form) return;

      form.elements.title.value = item.title || "";
      form.elements.participant.value = item.participant || "";
      form.elements.field.value = item.field || "Akademik";
      form.elements.level.value = item.level || "Sekolah";
      form.elements.year.value = item.year || "";
      form.elements.description.value = item.description || "";
      form.elements.status.value = item.status || "Draft";
      // MEMULIHKAN PENGATURAN POTONGAN FOTO
photoX.value = item.photoX ?? 50;
photoY.value = item.photoY ?? 50;
photoZoom.value = item.photoZoom ?? 1;

      form.dataset.editId = item.id;

     achievementPreview.innerHTML = item.photo
  ? `
    <div style="
      width: 180px;
      height: 120px;
      overflow: hidden;
      border-radius: 12px;
      margin-top: 10px;
    ">
      <img
        src="${item.photo}"
        alt="Foto prestasi"
        style="
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: ${photoX.value}% ${photoY.value}%;
          transform: scale(${photoZoom.value});
          transform-origin: center;
        "
      >
    </div>
  `
  : "";

      document.querySelector("#achievement-message").textContent =
        "Mode edit prestasi. Silakan ubah data.";

      form.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  list.querySelectorAll(".delete-article").forEach(button => {
  button.addEventListener("click", async () => {
    const item = achievements.find(
      achievement => achievement.id === button.dataset.id
    );

    if (!item) return;

    if (confirm("Hapus catatan prestasi ini?")) {
      try {
        await deleteAchievement(item.id);

        if (item.photo) {
          await deleteAchievementPhoto(item.photo);
        }

        await renderAchievements();
      } catch (error) {
        console.error("Gagal menghapus prestasi:", error);
        alert("Prestasi gagal dihapus. Silakan coba lagi.");
      }
    }
  });
});
}

// PRATINJAU FOTO PRESTASI
const achievementPhoto = document.querySelector("#achievement-photo");
const achievementPreview = document.querySelector("#achievement-photo-preview");
// PENGATURAN POSISI DAN ZOOM FOTO
const photoX = document.querySelector("#achievement-photo-x");
const photoY = document.querySelector("#achievement-photo-y");
const photoZoom = document.querySelector("#achievement-photo-zoom");

function updateAchievementCrop() {
  const previewImage = achievementPreview.querySelector("img");

  if (!previewImage) return;

  previewImage.style.objectPosition =
    `${photoX.value}% ${photoY.value}%`;

  previewImage.style.transform =
    `scale(${photoZoom.value})`;
}

photoX.addEventListener("input", updateAchievementCrop);
photoY.addEventListener("input", updateAchievementCrop);
photoZoom.addEventListener("input", updateAchievementCrop);
achievementPhoto.addEventListener("change", () => {
  const file = achievementPhoto.files[0];

 if (!file) {
  return;
}

  if (file.size > 1024 * 1024) {
    alert("Ukuran foto maksimal 1 MB.");
    achievementPhoto.value = "";
    achievementPreview.innerHTML = "";
    return;
  }

  if (!file.type.startsWith("image/")) {
    alert("Silakan pilih file gambar.");
    achievementPhoto.value = "";
    achievementPreview.innerHTML = "";
    return;
  }

  const reader = new FileReader();

 reader.onload = () => {
  // Kembalikan pengaturan ke posisi awal
  photoX.value = 50;
  photoY.value = 50;
  photoZoom.value = 1;

  achievementPreview.innerHTML = `
    <div style="
      width: 180px;
      height: 120px;
      overflow: hidden;
      border-radius: 12px;
      margin-top: 10px;
    ">
      <img
        src="${reader.result}"
        alt="Pratinjau foto prestasi"
        style="
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: 50% 50%;
          transform: scale(1);
          transform-origin: center;
        "
      >
    </div>
  `;
};

  reader.readAsDataURL(file);
});
 document.querySelector("#achievement-form").addEventListener("submit", async event => {
  event.preventDefault();

  const form = event.target;

  const data = Object.fromEntries(
    new FormData(form).entries()
  );

  const file = achievementPhoto.files[0];
  const editId = form.dataset.editId;

  const oldItem = editId
    ? achievements.find(item => item.id === editId)
    : null;

  let uploadedPhotoUrl = "";

  try {
    if (editId && !oldItem) {
      throw new Error("Data prestasi yang akan diedit tidak ditemukan.");
    }

    delete data.photo;

    data.year = Number(data.year);
    data.photoX = Number(photoX.value);
    data.photoY = Number(photoY.value);
    data.photoZoom = Number(photoZoom.value);

    if (file) {
      uploadedPhotoUrl = await uploadAchievementPhoto(file);
    }

    data.photo = uploadedPhotoUrl || oldItem?.photo || "";

    if (editId) {
      await updateAchievement(editId, data);
    } else {
      await addAchievement(data);
    }

    if (
      editId &&
      uploadedPhotoUrl &&
      oldItem.photo &&
      oldItem.photo !== uploadedPhotoUrl
    ) {
      try {
        await deleteAchievementPhoto(oldItem.photo);
      } catch (photoError) {
        console.error("Foto lama gagal dihapus:", photoError);
      }
    }

    form.reset();
    achievementPreview.innerHTML = "";
    delete form.dataset.editId;

    document.querySelector("#achievement-message").textContent =
      "Prestasi berhasil disimpan!";

    await renderAchievements();

  } catch (error) {
    console.error("Gagal menyimpan prestasi:", error);

    if (uploadedPhotoUrl) {
      try {
        await deleteAchievementPhoto(uploadedPhotoUrl);
      } catch (photoError) {
        console.error("Pembersihan foto gagal:", photoError);
      }
    }

    alert("Prestasi gagal disimpan. Silakan periksa kembali dan coba lagi.");
  }
});

  renderAchievements();
  return;
}


if (menuName === "Galeri") {
  const main = document.querySelector(".admin-main");

  main.innerHTML = `
    <header class="admin-topbar">
      <div>
        <span class="breadcrumb">CENTURI CMS / Galeri</span>
        <h1>Galeri Sekolah</h1>
      </div>
      <div class="topbar-right">
        <span class="status-dot"></span>
        Mode pengembangan
      </div>
    </header>

    <section class="welcome-panel">
      <div>
        <span class="welcome-tag">CERITA DALAM GAMBAR 📸</span>
        <h2>Galeri SD Negeri Turi 1</h2>
        <p>Kelola dokumentasi kegiatan dan momen berharga sekolah.</p>
      </div>
      <div class="welcome-decoration">✦</div>
    </section>

    <form id="gallery-form" class="profile-form">
      <div class="form-heading">
        <h2>✍️ Tambah Dokumentasi</h2>
        <p>Masukkan informasi foto kegiatan sekolah.</p>
      </div>

      <label>Judul Dokumentasi</label>
      <input name="title" required
        placeholder="Contoh: Kegiatan Perkemahan Pramuka">

      <label>Kategori</label>
      <select name="category">
        <option>Kegiatan Sekolah</option>
        <option>Pembelajaran</option>
        <option>Kepramukaan</option>
        <option>Drumband</option>
        <option>Keagamaan</option>
        <option>Prestasi dan Lomba</option>
        <option>Lainnya</option>
      </select>

      <label>Upload Banyak Foto dari Komputer</label>
      <input
        type="file"
        name="imageFiles"
        accept="image/*"
        multiple
      >

      <p class="upload-hint">
        Kamu dapat memilih beberapa foto sekaligus.
        Maksimal ukuran setiap foto 1 MB.
      </p>

      <label>Atau Masukkan Tautan Foto</label>
      <input type="url" name="image"
        placeholder="https://contoh.com/foto.jpg">

      <p class="upload-hint">
        Pilih foto dari komputer atau gunakan tautan gambar.
        Untuk tahap pengembangan ini, ukuran maksimal foto 1 MB.
      </p>

      <label>Deskripsi</label>
      <textarea name="description" rows="4"
        placeholder="Ceritakan kegiatan dalam foto..."></textarea>

      <label>Status Publikasi</label>
      <select name="status">
        <option value="Draft">Simpan sebagai Draft</option>
        <option value="Terbit">Tampilkan di Website</option>
      </select>

      <div class="form-actions">
        <button type="submit" class="save-profile">
          💾 Simpan Dokumentasi
        </button>
        <span id="gallery-message"></span>
      </div>
    </form>

    <section class="management-section article-list">
      <div class="section-heading">
        <div>
          <h2>Daftar Galeri</h2>
          <p>Dokumentasi yang telah disimpan.</p>
        </div>
      </div>
      <div id="gallery-items"></div>
    </section>
  `;

  function escapeGalleryText(value) {
    return String(value || "").replace(/[&<>"']/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));
  }

  let gallery = [];

  async function renderGallery() {
    const list = document.querySelector("#gallery-items");

    list.innerHTML = "<p>Memuat dokumentasi...</p>";

    try {
      gallery = await getAllGalleryItems();

      if (gallery.length === 0) {
        list.innerHTML =
          "<p class='empty-articles'>Belum ada dokumentasi yang disimpan.</p>";
        return;
      }

      list.innerHTML = gallery.map(item => `
        <div class="gallery-card">
          ${item.image
            ? `<img class="gallery-thumbnail"
                src="${escapeGalleryText(item.image)}"
                alt="${escapeGalleryText(item.title)}">`
            : `<div class="gallery-thumbnail gallery-no-image">🖼️</div>`
          }

          <div class="gallery-card-info">
            <strong>${escapeGalleryText(item.title)}</strong>
            <small>${escapeGalleryText(item.category)}</small>
            <span class="article-status">
              ${escapeGalleryText(item.status)}
            </span>
          </div>

          <button class="delete-article" data-id="${item.id}">
            Hapus
          </button>
        </div>
      `).join("");

      document.querySelectorAll("#gallery-items .delete-article")
        .forEach(button => {
          button.addEventListener("click", async () => {
            const item = gallery.find(
              data => data.id === button.dataset.id
            );

            if (!item) return;

            if (!confirm("Hapus dokumentasi ini?")) return;

            try {
              await deleteGalleryItem(item.id);

              if (item.image) {
                await deleteGalleryImage(item.image);
              }

              await renderGallery();
            } catch (error) {
              console.error("Gagal menghapus galeri:", error);
              alert("Dokumentasi gagal dihapus. Periksa koneksi Supabase.");
            }
          });
        });

    } catch (error) {
      console.error("Gagal memuat galeri:", error);
      list.innerHTML =
        "<p>Galeri gagal dimuat. Periksa koneksi Supabase.</p>";
    }
  }

  document.querySelector("#gallery-form")
    .addEventListener("submit", async event => {
      event.preventDefault();

      const form = event.target;
      const message = document.querySelector("#gallery-message");
      const submitButton = form.querySelector('[type="submit"]');

      const files = Array.from(
        form.querySelector('[name="imageFiles"]').files
      );

      if (files.some(file => !file.type.startsWith("image/"))) {
        alert("Semua file harus berupa gambar.");
        return;
      }

      if (files.some(file => file.size > 1024 * 1024)) {
        alert("Ukuran setiap foto maksimal 1 MB.");
        return;
      }

      const data = Object.fromEntries(
        new FormData(form).entries()
      );

      delete data.imageFiles;

      const imageUrl = data.image;
      delete data.image;

      submitButton.disabled = true;
      submitButton.textContent = "Menyimpan...";
      message.textContent = "";

      try {
        const images = [];

        if (files.length > 0) {
          for (const file of files) {
            const uploadedUrl = await uploadGalleryImage(file);
            images.push(uploadedUrl);
          }
        } else if (imageUrl) {
          images.push(imageUrl);
        } else {
          images.push("");
        }

        for (const image of images) {
          await addGalleryItem({
            ...data,
            image
          });
        }

        form.reset();
        message.textContent =
          "Dokumentasi berhasil disimpan!";

        await renderGallery();

      } catch (error) {
        console.error("Gagal menyimpan galeri:", error);
        alert(
          "Dokumentasi gagal disimpan. Periksa koneksi Supabase dan Storage."
        );
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = "💾 Simpan Dokumentasi";
      }
    });

 renderGallery();
return;
}


if (menuName === "Digital Showcase") {
  const main = document.querySelector(".admin-main");

  const categories = [
    {
      name: "Galeri Karya",
      icon: "🎨",
      description: "Gambar, lukisan, kerajinan, dan kolase."
    },
    {
      name: "Ruang Sastra",
      icon: "✍️",
      description: "Puisi, pantun, cerpen, dan cerita."
    },
    {
      name: "Cerita Kegiatan",
      icon: "📸",
      description: "Kisah kegiatan dan pengalaman sekolah."
    },
    {
      name: "Kreasi dan Inovasi",
      icon: "💡",
      description: "Proyek, eksperimen, dan penemuan."
    },
    {
      name: "Literasi Siswa",
      icon: "📚",
      description: "Resensi, jurnal, dan rangkuman bacaan."
    },
    {
      name: "Karya Guru",
      icon: "🌱",
      description: "Artikel, praktik baik, dan refleksi."
    }
  ];

  let showcaseWorks = [];
  let activeCategory = "Semua";
  let activeStatus = "Semua";

  const escapeHTML = value => {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  };

  main.innerHTML = `
    <header class="admin-topbar">
      <div>
        <span class="breadcrumb">CENTURI CMS / Digital Showcase</span>
        <h1>Digital Showcase</h1>
      </div>
      <div class="topbar-right">
        <span class="status-dot"></span>
        Mode pengembangan
      </div>
    </header>

    <section class="welcome-panel">
      <div>
        <span class="welcome-tag">SETIAP KARYA PUNYA CERITA ✨</span>
        <h2>Ruang Kreasi CENTURI</h2>
        <p>Kelola karya, kreativitas, dan ekspresi siswa serta guru SD Negeri Turi 1 Panekan.</p>
      </div>
      <div class="welcome-decoration">✦</div>
    </section>

    <section class="management-section">
      <div class="section-heading">
        <div>
          <h2>Ruang Apresiasi Karya</h2>
          <p>Pilih kategori untuk melihat karya yang telah dimasukkan.</p>
        </div>
      </div>

      <div class="showcase-category-grid">
        <button type="button" class="showcase-category-card"
          data-category="Semua">
          🌟
          <strong>Semua Karya</strong>
          <span>Lihat seluruh karya siswa dan guru.</span>
        </button>

        ${categories.map(category => `
          <button type="button"
            class="showcase-category-card"
            data-category="${escapeHTML(category.name)}">
            ${category.icon}
            <strong>${escapeHTML(category.name)}</strong>
            <span>${escapeHTML(category.description)}</span>
          </button>
        `).join("")}
      </div>
    </section>

    <section class="management-section">
      <div class="section-heading">
        <div>
          <h2>Pengelolaan Karya</h2>
          <p>Pantau karya berdasarkan status publikasinya.</p>
        </div>
        <button type="button" class="save-profile"
          id="showcase-add-button">
          ➕ Tambah Karya
        </button>
      </div>

      <div class="showcase-category-grid">
        <button type="button" class="showcase-category-card"
          data-status="Semua">
          📚
          <strong>Semua Karya</strong>
          <span>Draft dan karya terbit.</span>
        </button>

        <button type="button" class="showcase-category-card"
          data-status="Draft">
          📝
          <strong>Karya Draft</strong>
          <span>Karya yang belum diterbitkan.</span>
        </button>

        <button type="button" class="showcase-category-card"
          data-status="Terbit">
          🌟
          <strong>Karya Terbit</strong>
          <span>Karya yang sudah dipublikasikan.</span>
        </button>
      </div>
    </section>

    <section class="management-section" id="showcase-list-section">
      <div class="section-heading">
        <div>
          <h2 id="showcase-list-title">Daftar Semua Karya</h2>
          <p id="showcase-list-count">Memuat karya...</p>
        </div>
      </div>

      <div id="showcase-list-container">
        <p>Memuat data karya dari Supabase...</p>
      </div>
    </section>

    <section id="showcase-form-container"></section>
  `;

  const listContainer =
    document.querySelector("#showcase-list-container");

  const formContainer =
    document.querySelector("#showcase-form-container");

  function renderShowcaseWorks() {
    let filtered = [...showcaseWorks];

    if (activeCategory !== "Semua") {
      filtered = filtered.filter(
        item => item.category === activeCategory
      );
    }

    if (activeStatus !== "Semua") {
      filtered = filtered.filter(
        item => item.status === activeStatus
      );
    }

    document.querySelector("#showcase-list-title").textContent =
      activeCategory === "Semua"
        ? "Daftar Semua Karya"
        : "Kategori: " + activeCategory;

    document.querySelector("#showcase-list-count").textContent =
      filtered.length + " karya ditemukan";

    if (filtered.length === 0) {
      listContainer.innerHTML = `
        <div class="showcase-category-card">
          <strong>Belum Ada Karya</strong>
          <span>Belum ada karya pada pilihan kategori dan status ini.</span>
        </div>
      `;
      return;
    }

    listContainer.innerHTML = `
      <div class="showcase-category-grid">
        ${filtered.map(item => `
          <article class="showcase-category-card">
            ${item.file_url && item.file_type?.startsWith("image/")
              ? `<img src="${escapeHTML(item.file_url)}"
                  alt="${escapeHTML(item.title)}"
                  style="width:100%;height:160px;object-fit:cover;border-radius:10px;">`
              : item.file_type === "application/pdf"
                ? `<div style="font-size:36px;">📄</div>`
                : `<div style="font-size:36px;">🌟</div>`
            }

            <strong>${escapeHTML(item.title)}</strong>

            <span>${escapeHTML(item.category)}</span>
            <span>Pencipta: ${escapeHTML(item.creator)}</span>
            <span>${item.class_name
              ? "Kelas: " + escapeHTML(item.class_name)
              : "Karya guru / umum"
            }</span>

            <span>${escapeHTML(item.description)}</span>

            <span>
              Status:
              <strong>${escapeHTML(item.status)}</strong>
            </span>

            ${item.file_url ? `
             <a class="showcase-file-link"
  href="${escapeHTML(item.file_url)}"
  target="_blank" rel="noopener noreferrer">
  📎 Lihat File Karya
</a>
            ` : ""}

            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
              <button type="button"
                class="save-profile"
                data-edit="${escapeHTML(item.id)}">
                ✏️ Edit
              </button>

              <button type="button"
                class="save-profile"
                data-delete="${escapeHTML(item.id)}">
                🗑️ Hapus
              </button>
            </div>
          </article>
        `).join("")}
      </div>
    `;
  }

  async function loadShowcaseWorks() {
    listContainer.innerHTML = "<p>Memuat karya...</p>";

    try {
      showcaseWorks = await getAllShowcaseWorks();
      renderShowcaseWorks();
    } catch (error) {
      console.error("Gagal mengambil karya:", error);

      listContainer.innerHTML = `
        <p>Gagal memuat karya. Periksa koneksi dan izin Supabase.</p>
      `;
    }
  }

  function openShowcaseForm(item = null) {
    const editing = Boolean(item);

    formContainer.innerHTML = `
      <form id="showcase-form" class="profile-form">
        <div class="form-heading">
          <h2>${editing ? "✏️ Edit Karya" : "✨ Tambah Karya Baru"}</h2>
          <p>Masukkan informasi karya siswa atau guru.</p>
        </div>

        <input type="hidden" name="id"
          value="${escapeHTML(item?.id || "")}">

        <label>Judul Karya</label>
        <input name="title" required
          value="${escapeHTML(item?.title || "")}"
          placeholder="Contoh: Indahnya Alam Desaku">

        <label>Kategori Karya</label>
        <select name="category" required>
          ${categories.map(category => `
            <option value="${escapeHTML(category.name)}"
              ${item?.category === category.name ? "selected" : ""}>
              ${escapeHTML(category.name)}
            </option>
          `).join("")}
        </select>

        <label>Nama Pencipta Karya</label>
        <input name="creator" required
          value="${escapeHTML(item?.creator || "")}"
          placeholder="Nama siswa atau guru">

        <label>Kelas (khusus karya siswa)</label>
        <input name="class"
          value="${escapeHTML(item?.class_name || "")}"
          placeholder="Contoh: Kelas IV">

        <label>Ceritakan Karya Ini</label>
        <textarea name="description" rows="5" required
          placeholder="Tuliskan cerita, inspirasi, atau penjelasan karya...">${escapeHTML(item?.description || "")}</textarea>

        ${item?.file_url ? `
          <p>File saat ini:
            <a href="${escapeHTML(item.file_url)}"
              target="_blank" rel="noopener noreferrer">
              ${escapeHTML(item.file_name || "Lihat file")}
            </a>
          </p>
        ` : ""}

        <label>Foto atau Dokumen Karya ${editing ? "(opsional, pilih jika ingin mengganti)" : ""}</label>
        <input type="file" name="workFile"
          accept="image/jpeg,image/png,image/webp,application/pdf">

        <p class="upload-hint">
          Format JPG, PNG, WebP atau PDF. Ukuran maksimal 2 MB.
        </p>

        <label>Status Publikasi</label>
        <select name="status">
          <option value="Draft"
            ${!item || item.status === "Draft" ? "selected" : ""}>
            Simpan sebagai Draft
          </option>
          <option value="Terbit"
            ${item?.status === "Terbit" ? "selected" : ""}>
            Terbitkan Karya
          </option>
        </select>

        <div class="form-actions">
          <button type="submit" class="save-profile">
            💾 ${editing ? "Simpan Perubahan" : "Simpan Karya"}
          </button>

          <button type="button" class="save-profile"
            id="showcase-cancel-button">
            Batal
          </button>

          <span id="showcase-message"></span>
        </div>
      </form>
    `;

    formContainer.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

    document.querySelector("#showcase-cancel-button")
      .addEventListener("click", () => {
        formContainer.innerHTML = "";
      });

    document.querySelector("#showcase-form")
      .addEventListener("submit", async event => {
        event.preventDefault();

        const form = event.target;
        const message = document.querySelector("#showcase-message");
        const submitButton = form.querySelector('[type="submit"]');
        const file = form.querySelector('[name="workFile"]').files[0];

        if (file) {
          const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "application/pdf"
          ];

          if (!allowedTypes.includes(file.type)) {
            message.textContent =
              "Format file harus JPG, PNG, WebP, atau PDF.";
            return;
          }

          if (file.size > 2 * 1024 * 1024) {
            message.textContent = "Ukuran file maksimal 2 MB.";
            return;
          }
        }

        const formData = new FormData(form);
        const id = formData.get("id");

        const data = {
          title: formData.get("title").trim(),
          category: formData.get("category"),
          creator: formData.get("creator").trim(),
          class_name: formData.get("class").trim() || null,
          description: formData.get("description").trim(),
          status: formData.get("status")
        };

        let newFilePath = null;

        submitButton.disabled = true;
        submitButton.textContent = "Menyimpan...";
        message.textContent = "";

        try {
          let uploaded = null;

          if (file) {
            uploaded = await uploadShowcaseFile(file);
            newFilePath = uploaded.filePath;

            data.file_path = uploaded.filePath;
            data.file_url = uploaded.publicUrl;
            data.file_name = file.name;
            data.file_type = file.type;
            data.file_size = file.size;
          }

          if (id) {
            await updateShowcaseWork(id, data);

            if (uploaded && item?.file_path) {
              await deleteShowcaseFile(item.file_path);
            }
          } else {
            await addShowcaseWork(data);
          }

          message.textContent = "Karya berhasil disimpan!";

          formContainer.innerHTML = "";
          await loadShowcaseWorks();

        } catch (error) {
          console.error("Gagal menyimpan karya:", error);

          if (newFilePath) {
            try {
              await deleteShowcaseFile(newFilePath);
            } catch (cleanupError) {
              console.error("Gagal membersihkan file:", cleanupError);
            }
          }

          message.textContent =
            "Karya gagal disimpan. Periksa koneksi dan izin Supabase.";

        } finally {
          submitButton.disabled = false;
        }
      });
  }

  main.addEventListener("click", async event => {
    const categoryButton = event.target.closest("[data-category]");
    const statusButton = event.target.closest("[data-status]");
    const editButton = event.target.closest("[data-edit]");
    const deleteButton = event.target.closest("[data-delete]");

    if (categoryButton) {
      activeCategory = categoryButton.dataset.category;
      renderShowcaseWorks();

      document.querySelector("#showcase-list-section")
        .scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (statusButton) {
      activeStatus = statusButton.dataset.status;
      renderShowcaseWorks();

      document.querySelector("#showcase-list-section")
        .scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (editButton) {
      const item = showcaseWorks.find(
        work => work.id === editButton.dataset.edit
      );

      if (item) openShowcaseForm(item);
      return;
    }

    if (deleteButton) {
      const item = showcaseWorks.find(
        work => work.id === deleteButton.dataset.delete
      );

      if (!item) return;

      if (!confirm(`Hapus karya "${item.title}"?`)) return;

      try {
        await deleteShowcaseWork(item.id);

        if (item.file_path) {
          await deleteShowcaseFile(item.file_path);
        }

        await loadShowcaseWorks();
        alert("Karya berhasil dihapus.");

      } catch (error) {
        console.error("Gagal menghapus karya:", error);
        alert("Karya gagal dihapus. Periksa izin Supabase.");
      }
    }
  });

  document.querySelector("#showcase-add-button")
    .addEventListener("click", () => {
      openShowcaseForm();
    });

  loadShowcaseWorks();

  return;
}



if (menuName === "Guru & Tendik") {
  let teachers = [];
  let teachersMigrated = false;

  async function migrateOldTeachers() {
    if (
      teachersMigrated ||
      localStorage.getItem("centuri_teachers_migrated")
    ) return;

    const oldTeachers = JSON.parse(
      localStorage.getItem("centuri_teachers") || "[]"
    );

    if (oldTeachers.length === 0) return;

    const migratedTeachers = [];

    for (const teacher of oldTeachers) {
      let photoUrl = "";

      if (teacher.photo && teacher.photo.startsWith("data:")) {
        const response = await fetch(teacher.photo);
        const blob = await response.blob();

        const file = new File(
          [blob],
          `${crypto.randomUUID()}.jpg`,
          { type: blob.type || "image/jpeg" }
        );

        photoUrl = await uploadTeacherPhoto(file);
      } else {
        photoUrl = teacher.photo || "";
      }

      migratedTeachers.push({
        name: teacher.name,
        nip: teacher.nip || "",
        position: teacher.position,
        photo: photoUrl,
        description: teacher.description || "",
        status: teacher.status || "Draft"
      });
    }

    const { error } = await supabase
      .from("teachers")
      .insert(migratedTeachers);

    if (error) throw error;

    localStorage.setItem("centuri_teachers_migrated", "true");
    teachersMigrated = true;
  }
  const main = document.querySelector(".admin-main");

  main.innerHTML = `
    <header class="admin-topbar">
      <div>
        <span class="breadcrumb">CENTURI CMS / Guru & Tendik</span>
        <h1>Guru & Tenaga Kependidikan</h1>
      </div>
      <div class="topbar-right">
        <span class="status-dot"></span>
        Mode pengembangan
      </div>
    </header>

    <section class="section-heading">
      <div>
        <h2>Data Guru & Tendik</h2>
        <p>Kelola profil tenaga pendidik dan kependidikan sekolah.</p>
      </div>
    </section>

    <form id="teacher-form" class="profile-form">
      <h3>Tambah Profil Guru & Tendik</h3>

      <label>Nama Lengkap</label>
      <input type="text" name="name" required placeholder="Nama lengkap">

      <label>NIP (Opsional)</label>
      <input type="text" name="nip" placeholder="Nomor Induk Pegawai">

      <label>Jabatan</label>
      <input type="text" name="position" required placeholder="Contoh: Guru Kelas">

      <label>Foto Profil</label>
      <input type="file" name="photo" accept="image/*">

      <label>Deskripsi Singkat</label>
      <textarea name="description" rows="3" placeholder="Profil singkat..."></textarea>

      <label>Status Publikasi</label>
      <select name="status">
        <option value="Draft">Draft</option>
        <option value="Terbit">Terbit</option>
      </select>

      <div class="form-actions">
        <button type="submit" class="save-profile">Simpan Profil</button>
      </div>

      <p id="teacher-message"></p>
    </form>

    <section class="article-list">
      <h3>Daftar Guru & Tendik</h3>
      <div id="teacher-items"></div>
    </section>
  `;

  async function renderTeachers() {
    const list = document.querySelector("#teacher-items");

    try {
      const existingTeachers = await getAllTeachers();

      if (existingTeachers.length === 0) {
        await migrateOldTeachers();
      }

      teachers = await getAllTeachers();
    } catch (error) {
      console.error("Gagal mengambil data guru dan tendik:", error);
      list.innerHTML = "<p class='empty-articles'>Gagal memuat data dari Supabase.</p>";
      return;
    }

    if (teachers.length === 0) {
      list.innerHTML = "<p class='empty-articles'>Belum ada data guru dan tendik.</p>";
      return;
    }

    list.innerHTML = teachers.map((teacher, index) => `
      <div class="gallery-card">
        ${teacher.photo
          ? `<img class="gallery-thumbnail" src="${escapeGalleryText(teacher.photo)}" alt="${escapeGalleryText(teacher.name)}">`
          : `<div class="gallery-thumbnail gallery-no-image">👩‍🏫</div>`
        }
        <div class="gallery-card-info">
          <strong>${escapeGalleryText(teacher.name)}</strong>
          <small>${escapeGalleryText(teacher.position)}</small>
          <small>${escapeGalleryText(teacher.status)}</small>
        </div>
       <button
  type="button"
  class="edit-teacher"
  data-index="${index}"
>
  ✏️ Edit
</button>
        <button class="delete-article" data-index="${index}">
  🗑️ Hapus
</button>
      </div>
       `).join("");

    // FUNGSI EDIT DATA GURU DAN TENDIK
    list.querySelectorAll(".edit-teacher").forEach(button => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.index);
        const teacher = teachers[index];

        const form = document.querySelector("#teacher-form");

        if (!teacher || !form) return;

        form.elements.name.value = teacher.name || "";
        form.elements.nip.value = teacher.nip || "";
        form.elements.position.value = teacher.position || "";
        form.elements.description.value = teacher.description || "";
        form.elements.status.value = teacher.status || "Draft";

        form.dataset.editIndex = index;

        form.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

        alert("Mode edit aktif. Silakan ubah data guru.");
      });
    });
    // FUNGSI HAPUS DATA GURU DAN TENDIK
    // FUNGSI HAPUS DATA GURU DAN TENDIK
list.querySelectorAll(".delete-article").forEach(button => {
  button.addEventListener("click", async () => {
    const index = Number(button.dataset.index);
    const teacher = teachers[index];

    if (!teacher) return;

    if (confirm(`Hapus data ${teacher.name}?`)) {
      try {
        await deleteTeacher(teacher.id);

        if (teacher.photo) {
          await deleteTeacherPhoto(teacher.photo);
        }

        await renderTeachers();

        alert("Data guru dan tendik berhasil dihapus!");

      } catch (error) {
        console.error("Gagal menghapus data guru:", error);
        alert("Data gagal dihapus. Silakan coba kembali.");
      }
    }
  });
});
  }

  
document.querySelector("#teacher-form").addEventListener("submit", async event => {
  event.preventDefault();

  const form = event.target;
  const file = form.querySelector('[name="photo"]').files[0];

  if (file && !file.type.startsWith("image/")) {
    alert("File harus berupa gambar.");
    return;
  }

  if (file && file.size > 1024 * 1024) {
    alert("Ukuran foto maksimal 1 MB untuk sementara.");
    return;
  }

  const data = Object.fromEntries(new FormData(form).entries());
  delete data.photo;

  async function saveTeacher() {
  const editIndex = form.dataset.editIndex;
  const oldTeacher =
    editIndex !== undefined
      ? teachers[Number(editIndex)]
      : null;

  try {
    let photoUrl = oldTeacher?.photo || "";

    if (file) {
      photoUrl = await uploadTeacherPhoto(file);
    }

    const teacherData = {
      name: data.name,
      nip: data.nip || "",
      position: data.position,
      description: data.description || "",
      status: data.status || "Draft",
      photo: photoUrl
    };

    if (editIndex !== undefined) {
      await updateTeacher(oldTeacher.id, teacherData);

      if (file && oldTeacher.photo) {
        await deleteTeacherPhoto(oldTeacher.photo);
      }
    } else {
      await addTeacher(teacherData);
    }

    form.reset();
    delete form.dataset.editIndex;

    document.querySelector("#teacher-message").textContent =
      editIndex !== undefined
        ? "Data guru berhasil diperbarui!"
        : "Profil guru berhasil disimpan!";

    await renderTeachers();

  } catch (error) {
    console.error("Gagal menyimpan data guru:", error);
    document.querySelector("#teacher-message").textContent =
      "Gagal menyimpan data. Silakan coba kembali.";
  }
}

 await saveTeacher();
});

  renderTeachers();
  return;
}

if (menuName === "Manajemen Guru") {
  const main = document.querySelector(".admin-main");

  main.innerHTML = `
    <header class="admin-topbar">
      <div>
        <span class="breadcrumb">CENTURI CMS / Manajemen Guru</span>
        <h1>Manajemen Akun Guru</h1>
      </div>
      <div class="topbar-right">
        <span class="status-dot"></span>
        Mode pengembangan
      </div>
    </header>

    <section class="section-heading">
      <div>
        <h2>Buat Akun Guru</h2>
        <p>Admin dapat membuat ID dan kata sandi untuk setiap guru.</p>
      </div>
    </section>

    <form id="teacher-account-form" class="profile-form">
      <label>ID Guru</label>
      <input
        name="teacher_code"
        required
        placeholder="Contoh: GURU01"
      >

      <label>Nama Lengkap</label>
      <input
        name="teacher_name"
        required
        placeholder="Nama lengkap guru"
      >

      <label>Kata Sandi</label>
      <input
        type="password"
        name="password"
        minlength="8"
        required
        placeholder="Minimal 8 karakter"
      >

      <label>Mata Pelajaran</label>
      <input
        name="subjects"
        placeholder="Contoh: Matematika, Bahasa Indonesia"
      >

      <label>Kelas yang Diampu</label>
      <input
        name="classes"
        placeholder="Contoh: Kelas 4, Kelas 5"
      >

      <div class="form-actions">
        <button type="submit" class="save-profile">
          Buat Akun Guru
        </button>
      </div>

      <p id="teacher-account-message"></p>
    </form>

    <section class="article-list">
      <h3>Daftar Akun Guru</h3>
      <div id="teacher-account-items"></div>
    </section>
  `;

  const form = document.querySelector("#teacher-account-form");
  const message = document.querySelector("#teacher-account-message");
  const list = document.querySelector("#teacher-account-items");

  async function renderTeacherAccounts() {
    list.textContent = "Memuat daftar akun guru...";

    try {
      const accounts = await getAllTeacherAccounts();
      list.innerHTML = "";

      if (accounts.length === 0) {
        list.textContent = "Belum ada akun guru.";
        return;
      }

      accounts.forEach(account => {
        const item = document.createElement("div");
        item.className = "gallery-card";

        const info = document.createElement("div");
        info.className = "gallery-card-info";

        const name = document.createElement("strong");
        name.textContent = account.teacher_name;

        const code = document.createElement("small");
        code.textContent = "ID: " + account.teacher_code;

        const subjects = document.createElement("small");
        subjects.textContent =
          "Mapel: " + (account.subjects || []).join(", ");

        const classes = document.createElement("small");
        classes.textContent =
          "Kelas: " + (account.classes || []).join(", ");

        const status = document.createElement("small");
        status.textContent = account.is_active
          ? "Status: Aktif"
          : "Status: Nonaktif";

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = account.is_active
          ? "Nonaktifkan"
          : "Aktifkan";

        button.addEventListener("click", async () => {
          try {
            button.disabled = true;

            await updateTeacherAccountStatus(
              account.id,
              !account.is_active
            );

            await renderTeacherAccounts();
          } catch (error) {
            console.error(error);
            alert("Status akun gagal diperbarui.");
            button.disabled = false;
          }
        });

        info.append(name, code, subjects, classes, status);
        item.append(info, button);
        list.appendChild(item);
      });
    } catch (error) {
      console.error("Gagal memuat akun guru:", error);
      list.textContent = "Gagal memuat daftar akun guru.";
    }
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const data = Object.fromEntries(new FormData(form).entries());

    const teacherData = {
      teacher_code: data.teacher_code.trim().toUpperCase(),
      teacher_name: data.teacher_name.trim(),
      password: data.password,
      subjects: data.subjects
        .split(",")
        .map(item => item.trim())
        .filter(Boolean),
      classes: data.classes
        .split(",")
        .map(item => item.trim())
        .filter(Boolean)
    };

    try {
      message.textContent = "Sedang membuat akun...";
      form.querySelector('[type="submit"]').disabled = true;

      const result = await createTeacherAccount(teacherData);

      message.textContent = result.message || "Akun guru berhasil dibuat.";

      form.reset();
      await renderTeacherAccounts();
    } catch (error) {
      console.error("Gagal membuat akun guru:", error);
      message.textContent =
        error.message || "Akun gagal dibuat. Silakan coba kembali.";
    } finally {
      form.querySelector('[type="submit"]').disabled = false;
    }
  });

  await renderTeacherAccounts();
  return;
}

if (menuName === "PPDB") {
  const main = document.querySelector(".admin-main");

  main.innerHTML = `
    <header class="admin-topbar">
      <div>
        <span class="breadcrumb">CENTURI CMS / PPDB</span>
        <h1>Pengelolaan PPDB</h1>
      </div>
      <div class="topbar-right">
        <span class="status-dot"></span>
        Mode pengembangan
      </div>
    </header>

    <section class="section-heading">
      <div>
        <h2>Informasi Penerimaan Peserta Didik Baru</h2>
        <p>Kelola informasi pendaftaran calon peserta didik SD Negeri Turi 1 Panekan.</p>
      </div>
    </section>

    <section class="stats-grid">
      <article class="stat-card">
        <div class="stat-icon blue">📋</div>
        <span>Calon Pendaftar</span>
        <strong id="ppdb-total">0</strong>
        <small>Total pendaftar</small>
      </article>

      <article class="stat-card">
        <div class="stat-icon green">🟢</div>
        <span>Status PPDB</span>
        <strong id="ppdb-status-info">Draft</strong>
        <small>Status pendaftaran</small>
      </article>

      <article class="stat-card">
        <div class="stat-icon yellow">📅</div>
        <span>Tahun Ajaran</span>
        <strong id="ppdb-year-info">-</strong>
        <small>Periode penerimaan</small>
      </article>
    </section>

    <form id="ppdb-form" class="profile-form">
      <h3>Pengaturan Informasi PPDB</h3>

      <label>Tahun Ajaran</label>
      <input type="text" name="year" placeholder="Contoh: 2027/2028" required>

      <label>Status Pendaftaran</label>
      <select name="status">
        <option value="Segera Dibuka">Segera Dibuka</option>
        <option value="Dibuka">Dibuka</option>
        <option value="Ditutup">Ditutup</option>
      </select>

      <label>Tanggal Mulai Pendaftaran</label>
      <input type="date" name="startDate">

      <label>Tanggal Akhir Pendaftaran</label>
      <input type="date" name="endDate">

      <label>Kuota Penerimaan</label>
      <input type="number" name="quota" min="0" placeholder="Jumlah peserta didik">

      <label>Persyaratan Pendaftaran</label>
      <textarea name="requirements" rows="5" placeholder="Tuliskan persyaratan pendaftaran..."></textarea>

      <label>Alur Pendaftaran</label>
      <textarea name="procedure" rows="5" placeholder="Tuliskan tahapan pendaftaran..."></textarea>

      <label>Informasi Tambahan</label>
      <textarea name="description" rows="4" placeholder="Informasi lain untuk calon wali murid..."></textarea>
<label>Ilustrasi Banner PPDB</label>
<p class="form-hint">
  Unggah ilustrasi siswa untuk ditampilkan pada banner halaman PPDB.
</p>

<input
  type="file"
  name="illustration"
  accept="image/png,image/jpeg,image/jpg"
>

<div id="ppdb-illustration-preview" class="image-preview"></div>
      <div class="form-actions">
        <button type="submit" class="save-profile">
          Simpan Informasi PPDB
        </button>
      </div>

      <p id="ppdb-message"></p>
    </form>
  `;

    let ppdbData = {};

try {
  const savedPPDB = await getPPDBSettings();

  if (savedPPDB) {
    ppdbData = {
      year: savedPPDB.academic_year || "",
      status: savedPPDB.status || "Segera Dibuka",
      startDate: savedPPDB.start_date || "",
      endDate: savedPPDB.end_date || "",
      quota: savedPPDB.quota || "",
      requirements: savedPPDB.requirements || "",
      procedure: savedPPDB.procedure_text || "",
      description: savedPPDB.description || "",
      illustration: savedPPDB.illustration_url || ""
    };
  } else {
    // Mengambil data lama sebagai cadangan
    ppdbData = JSON.parse(
      localStorage.getItem("centuri_ppdb") || "null"
    ) || {};
  }
} catch (error) {
  console.error("Gagal mengambil pengaturan PPDB:", error);

  ppdbData = JSON.parse(
    localStorage.getItem("centuri_ppdb") || "null"
  ) || {};
}

// PREVIEW ILUSTRASI PPDB
const illustrationInput = document.querySelector(
  '#ppdb-form input[name="illustration"]'
);

const illustrationPreview = document.querySelector(
  "#ppdb-illustration-preview"
);

if (illustrationInput && illustrationPreview) {
  illustrationInput.addEventListener("change", () => {
    const file = illustrationInput.files[0];

    illustrationPreview.innerHTML = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("File harus berupa gambar.");
      illustrationInput.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      alert("Ukuran gambar maksimal 1 MB.");
      illustrationInput.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = event => {
      const img = document.createElement("img");
      img.src = event.target.result;
      img.alt = "Pratinjau ilustrasi PPDB";

      illustrationPreview.appendChild(img);
    };

    reader.readAsDataURL(file);
  });
}

 
const form = document.querySelector("#ppdb-form");

if (ppdbData.year) {
  form.elements.year.value = ppdbData.year;
  form.elements.status.value = ppdbData.status || "Segera Dibuka";
  form.elements.startDate.value = ppdbData.startDate || "";
  form.elements.endDate.value = ppdbData.endDate || "";
  form.elements.quota.value = ppdbData.quota || "";
  form.elements.requirements.value = ppdbData.requirements || "";
  form.elements.procedure.value = ppdbData.procedure || "";
  form.elements.description.value = ppdbData.description || "";
}


if (ppdbData.illustration && illustrationPreview) {
  const img = document.createElement("img");
  img.src = ppdbData.illustration;
  img.alt = "Ilustrasi PPDB";
  illustrationPreview.innerHTML = "";
  illustrationPreview.appendChild(img);
}

try {
  const registrations = await getPPDBRegistrations();

  document.querySelector("#ppdb-total").textContent =
    registrations.length;
} catch (error) {
  console.error("Gagal menghitung calon pendaftar PPDB:", error);

  document.querySelector("#ppdb-total").textContent = "-";
}

document.querySelector("#ppdb-status-info").textContent =
  ppdbData.status || "Draft";

document.querySelector("#ppdb-year-info").textContent =
  ppdbData.year || "-";

form.addEventListener("submit", async event => {
  event.preventDefault();

  const data = Object.fromEntries(new FormData(form).entries());

  // Hapus objek File dari data formulir
  delete data.illustration;

  // Pertahankan ilustrasi sebelumnya
  data.illustration = ppdbData.illustration || "";

  const illustrationInput = form.elements.illustration;
  const file = illustrationInput.files[0];

    // Jika Admin memilih gambar baru
  if (file) {
    if (!file.type.startsWith("image/")) {
      alert("File harus berupa gambar.");
      return;
    }

    if (file.size > 1024 * 1024) {
      alert("Ukuran gambar maksimal 1 MB.");
      return;
    }

    try {
      data.illustration = await uploadPPDBIllustration(file);
    } catch (error) {
      console.error("Gagal mengunggah ilustrasi PPDB:", error);
      alert("Ilustrasi gagal diunggah ke Supabase.");
      return;
    }
  }

  // Simpan pengaturan ke Supabase
  try {
    await savePPDBSettings(data);

    // Cadangan data ringan di LocalStorage
    localStorage.setItem("centuri_ppdb", JSON.stringify(data));

  } catch (error) {
    console.error("Gagal menyimpan PPDB:", error);
    alert("Informasi PPDB gagal disimpan ke Supabase.");
    return;
  }

  ppdbData = data;

  document.querySelector("#ppdb-status-info").textContent = data.status;
  document.querySelector("#ppdb-year-info").textContent = data.year;

  document.querySelector("#ppdb-message").textContent =
    "Informasi PPDB berhasil disimpan!";
});

return;
}

if (menuName === "Pendaftar PPDB") {
  const main = document.querySelector(".admin-main");

  main.innerHTML = `
    <header class="admin-topbar">
      <div>
        <span class="breadcrumb">CENTURI CMS / PPDB</span>
        <h1>Data Pendaftar PPDB</h1>
      </div>
      <div class="topbar-right">
        <span class="status-dot"></span>
        Data Supabase
      </div>
    </header>

    <section class="section-heading">
      <div>
        <h2>Daftar Calon Peserta Didik</h2>
        <p>Kelola dan pantau pendaftaran calon peserta didik baru.</p>
      </div>
    </section>

    <section class="stats-grid">
      <article class="stat-card">
        <div class="stat-icon blue">📝</div>
        <span>Total Pendaftar</span>
        <strong id="registration-total">0</strong>
        <small>Seluruh pendaftaran</small>
      </article>

      <article class="stat-card">
        <div class="stat-icon green">✓</div>
        <span>Diverifikasi</span>
        <strong id="registration-verified">0</strong>
        <small>Data telah diperiksa</small>
      </article>

      <article class="stat-card">
        <div class="stat-icon yellow">⏳</div>
        <span>Menunggu</span>
        <strong id="registration-pending">0</strong>
        <small>Belum diverifikasi</small>
      </article>
    </section>

    <section class="profile-form">
      <h3>Daftar Pendaftar</h3>
<button type="button" id="export-registrations">
  📥 Ekspor Data Excel
</button>
      <input
        type="search"
        id="registration-search"
        placeholder="Cari nama atau nomor pendaftaran..."
      >
<select id="registration-filter">
  <option value="Semua">Semua Status</option>
  <option value="Baru">Baru</option>
  <option value="Diverifikasi">Diverifikasi</option>
  <option value="Diterima">Diterima</option>
  <option value="Ditolak">Ditolak</option>
</select>
      <div id="registration-list">
        <p>Memuat data pendaftar...</p>
      </div>
    </section>
  `;

 
  const registrationList = document.querySelector("#registration-list");
  const registrationSearch = document.querySelector("#registration-search");

  let registrations = [];

  try {
    registrations = await getPPDBRegistrations();

    document.querySelector("#registration-total").textContent =
      registrations.length;

    document.querySelector("#registration-verified").textContent =
      registrations.filter(item => item.status === "Diverifikasi").length;

    document.querySelector("#registration-pending").textContent =
      registrations.filter(item => item.status === "Baru").length;

    function renderRegistrations(keyword = "") {
  const selectedStatus = document.querySelector("#registration-filter").value;

  const filtered = registrations.filter(item => {
    const matchesKeyword =
      item.student_name.toLowerCase().includes(keyword.toLowerCase()) ||
      item.registration_number.toLowerCase().includes(keyword.toLowerCase());

    const matchesStatus =
      selectedStatus === "Semua" || item.status === selectedStatus;

    return matchesKeyword && matchesStatus;
  });

  if (filtered.length === 0) {
    registrationList.innerHTML = "<p>Belum ada data pendaftar.</p>";
    return;
  }

  registrationList.innerHTML = filtered.map(item => `
    <article class="registration-item">
      <h3>
        <button
          type="button"
          class="registration-detail-button"
          data-id="${escapeGalleryText(item.id)}"
        >
          ${escapeGalleryText(item.student_name)}
        </button>
      </h3>
      <p>Nomor: ${escapeGalleryText(item.registration_number)}</p>
      <p>Orang Tua/Wali: ${escapeGalleryText(item.parent_guardian_name)}</p>
      <p>WhatsApp: ${escapeGalleryText(item.parent_whatsapp)}</p>

      <label>
        Status Pendaftaran
        <select class="registration-status" data-id="${escapeGalleryText(item.id)}">
          <option value="Baru" ${item.status === "Baru" ? "selected" : ""}>Baru</option>
          <option value="Diverifikasi" ${item.status === "Diverifikasi" ? "selected" : ""}>Diverifikasi</option>
          <option value="Diterima" ${item.status === "Diterima" ? "selected" : ""}>Diterima</option>
          <option value="Ditolak" ${item.status === "Ditolak" ? "selected" : ""}>Ditolak</option>
        </select>
            </label>

      <button
        type="button"
        class="registration-delete-button"
        data-id="${escapeGalleryText(item.id)}"
      >
        Hapus Pendaftar
      </button>
    </article>
  `).join("");
}

    renderRegistrations();

    registrationSearch.addEventListener("input", () => {
      renderRegistrations(registrationSearch.value);
    });
    document.querySelector("#registration-filter").addEventListener("change", () => {
  renderRegistrations(registrationSearch.value);
});
document.querySelector("#export-registrations").addEventListener("click", () => {
  if (registrations.length === 0) {
    alert("Belum ada data pendaftar untuk diekspor.");
    return;
  }

  const excelData = registrations.map((item, index) => ({
    "No": index + 1,
    "Nomor Pendaftaran": item.registration_number,
    "Nama Siswa": item.student_name,
    "Tempat Lahir": item.birth_place,
    "Tanggal Lahir": item.birth_date,
    "Jenis Kelamin": item.gender,
    "Alamat": item.address,
    "Nama Ayah": item.father_name || "-",
"Nama Ibu": item.mother_name || "-",
"Nama Wali": item.guardian_name || "-",
"Hubungan dengan Siswa": item.guardian_relationship || "-",
    "WhatsApp": item.parent_whatsapp,
    "Asal TK/RA": item.origin_school || "-",
    "Status": item.status,
    "Tanggal Pendaftaran": new Date(item.submitted_at).toLocaleString("id-ID")
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelData);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "Data Pendaftar"
  );

  XLSX.writeFile(workbook, "Data-Pendaftar-PPDB-CENTURI.xlsx");
});
    registrationList.addEventListener("change", async (event) => {
  if (!event.target.classList.contains("registration-status")) return;

  const registrationId = event.target.dataset.id;
  const newStatus = event.target.value;

  event.target.disabled = true;

  try {
    await updatePPDBRegistrationStatus(registrationId, newStatus);

    const registration = registrations.find(
      item => item.id === registrationId
    );

    if (registration) {
      registration.status = newStatus;
    }

    document.querySelector("#registration-verified").textContent =
      registrations.filter(item => item.status === "Diverifikasi").length;

    document.querySelector("#registration-pending").textContent =
      registrations.filter(item => item.status === "Baru").length;

    alert("Status pendaftaran berhasil diperbarui.");
  } catch (error) {
    console.error("Gagal memperbarui status:", error);
    alert("Status gagal diperbarui. Silakan coba kembali.");
  } finally {
    event.target.disabled = false;
  }
});

  } catch (error) {
    console.error("Gagal mengambil data pendaftar:", error);
    registrationList.innerHTML =
      "<p>Data pendaftar gagal dimuat. Periksa koneksi dan izin Supabase.</p>";
  }

registrationList.addEventListener("click", async (event) => {
  const deleteButton = event.target.closest(".registration-delete-button");

  if (deleteButton) {
    const registrationId = deleteButton.dataset.id;

    const registration = registrations.find(
      item => item.id === registrationId
    );

    if (!registration) return;

    const confirmed = confirm(
      `Apakah Anda yakin ingin menghapus data pendaftar ${registration.student_name}? Data yang dihapus tidak dapat dikembalikan.`
    );

    if (!confirmed) return;

    deleteButton.disabled = true;

    try {
      await deletePPDBRegistration(registrationId);

      registrations = registrations.filter(
        item => item.id !== registrationId
      );

      document.querySelector("#registration-total").textContent =
        registrations.length;

      document.querySelector("#registration-verified").textContent =
        registrations.filter(item => item.status === "Diverifikasi").length;

      document.querySelector("#registration-pending").textContent =
        registrations.filter(item => item.status === "Baru").length;

      const card = deleteButton.closest(".registration-item");

if (card) {
  card.remove();
}

if (!registrationList.querySelector(".registration-item")) {
  registrationList.innerHTML = "<p>Belum ada data pendaftar.</p>";
}

alert("Data pendaftar berhasil dihapus.");
    } catch (error) {
      console.error("Gagal menghapus pendaftar:", error);
      alert("Data gagal dihapus. Periksa koneksi dan izin Supabase.");
      deleteButton.disabled = false;
    }

    return;
  }

  const button = event.target.closest(".registration-detail-button");

  if (!button) return;

  const item = registrations.find(
    registration => registration.id === button.dataset.id
  );

  if (!item) return;

  const detailHTML = `
    <div class="registration-detail-overlay">
      <div class="registration-detail-modal">
        <h2>Detail Pendaftar</h2>

        <p><strong>Nomor Pendaftaran:</strong> ${escapeGalleryText(item.registration_number)}</p>
        <p><strong>Nama Siswa:</strong> ${escapeGalleryText(item.student_name)}</p>
        <p><strong>Tempat Lahir:</strong> ${escapeGalleryText(item.birth_place)}</p>
        <p><strong>Tanggal Lahir:</strong> ${escapeGalleryText(item.birth_date)}</p>
        <p><strong>Jenis Kelamin:</strong> ${escapeGalleryText(item.gender)}</p>
        <p><strong>Alamat:</strong> ${escapeGalleryText(item.address)}</p>
        <p><strong>Nama Ayah:</strong> ${escapeGalleryText(item.father_name || "-")}</p>
<p><strong>Nama Ibu:</strong> ${escapeGalleryText(item.mother_name || "-")}</p>
<p><strong>Nama Wali:</strong> ${escapeGalleryText(item.guardian_name || "-")}</p>
<p><strong>Hubungan dengan Siswa:</strong> ${escapeGalleryText(item.guardian_relationship || "-")}</p>
        <p><strong>WhatsApp:</strong> ${escapeGalleryText(item.parent_whatsapp)}</p>
        <p><strong>Asal TK/RA:</strong> ${escapeGalleryText(item.origin_school || "-")}</p>
        <p><strong>Tanggal Pendaftaran:</strong> ${escapeGalleryText(new Date(item.submitted_at).toLocaleString("id-ID"))}</p>
        <p><strong>Status:</strong> ${escapeGalleryText(item.status)}</p>

<div class="registration-documents">
  <h3>Dokumen Persyaratan</h3>

  <div class="document-item">
    <strong>Kartu Keluarga (KK)</strong>
    ${
      item.kk_file_path
        ? `<button type="button" class="document-view-button"
             data-path="${escapeGalleryText(item.kk_file_path)}"
             data-name="Kartu Keluarga">
             Lihat / Unduh KK
           </button>`
        : `<span>Belum tersedia (pendaftar lama)</span>`
    }
  </div>

  <div class="document-item">
    <strong>Akta Kelahiran</strong>
    ${
      item.birth_certificate_file_path
        ? `<button type="button" class="document-view-button"
             data-path="${escapeGalleryText(item.birth_certificate_file_path)}"
             data-name="Akta Kelahiran">
             Lihat / Unduh Akta
           </button>`
        : `<span>Belum tersedia (pendaftar lama)</span>`
    }
  </div>
</div>

        <button type="button" class="registration-detail-close">
          Tutup
        </button>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", detailHTML);

const detailOverlay = document.querySelector(".registration-detail-overlay");

detailOverlay.addEventListener("click", async (event) => {
  const documentButton = event.target.closest(".document-view-button");

  if (!documentButton) return;

  const filePath = documentButton.dataset.path;
  const documentName = documentButton.dataset.name;

  documentButton.disabled = true;
  documentButton.textContent = "Membuka dokumen...";

  // Membuka tab baru secara langsung agar tidak diblokir browser
  const documentWindow = window.open("about:blank", "_blank");

  try {
    const signedUrl = await getPPDBDocumentUrl(filePath);

    if (!documentWindow) {
      throw new Error("Browser memblokir pembukaan tab baru.");
    }

    documentWindow.opener = null;
    documentWindow.location.href = signedUrl;
    documentButton.textContent = `Lihat / Unduh ${documentName}`;
  } catch (error) {
    console.error("Gagal membuka dokumen:", error);

    if (documentWindow) documentWindow.close();

    alert("Dokumen gagal dibuka. Silakan coba kembali.");
    documentButton.textContent = `Lihat / Unduh ${documentName}`;
  } finally {
    documentButton.disabled = false;
  }
});

  document.querySelector(".registration-detail-close").addEventListener("click", () => {
    document.querySelector(".registration-detail-overlay").remove();
  });
});
  return;

}


if (menuName === "Pusat Informasi Siswa") {
  window.scrollTo({
  top: 0,
  behavior: "smooth"
});
  const main = document.querySelector(".admin-main");

  main.innerHTML = `
    <header class="admin-topbar">
      <div>
        <span class="breadcrumb">CENTURI CMS / Pusat Informasi Siswa</span>
        <h1>Pusat Informasi Siswa</h1>
      </div>
      <div class="topbar-right">
        <span class="status-dot"></span>
        Mode pengembangan
      </div>
    </header>

        <section class="section-heading">
      <div>
        <h2>Kelola Informasi Pembelajaran</h2>
        <p>Unggah dan publikasikan informasi untuk siswa dan wali siswa.</p>
      </div>
    </section>

    <div class="info-tabs">
      <button class="info-tab active" data-tab="informasi">
        📚 Informasi Pembelajaran
      </button>
      <button class="info-tab" data-tab="equestion">
        📝 E-Question
      </button>
    </div>
    <div id="informasi-panel">
    <section class="stats-grid">
      <article class="stat-card">
        <div class="stat-icon blue">📄</div>
        <span>Dokumen</span>
        <strong id="info-total">0</strong>
        <small>Total dokumen</small>
      </article>
      <article class="stat-card">
        <div class="stat-icon green">📢</div>
        <span>Terbit</span>
        <strong id="info-published">0</strong>
        <small>Informasi publik</small>
      </article>
      <article class="stat-card">
        <div class="stat-icon yellow">📝</div>
        <span>Draft</span>
        <strong id="info-draft">0</strong>
        <small>Belum diterbitkan</small>
      </article>
    </section>

    <form id="student-info-form" class="profile-form">
      <h3>Tambah Informasi Baru</h3>

      <label>Judul Informasi</label>
      <input type="text" name="title" required placeholder="Contoh: Latihan Soal Matematika">

      <label>Kategori Informasi</label>
      <select name="category" required>
        <option value="">Pilih kategori</option>
        <option>Bank Soal & Tugas</option>
        <option>Materi Pembelajaran</option>
        <option>Pengumuman Guru</option>
        <option>Agenda & Jadwal</option>
        <option>Informasi Penilaian</option>
        <option>Dokumentasi Siswa</option>
      </select>

      <label>Untuk Kelas</label>
      <select name="class" required>
        <option value="">Pilih kelas</option>
        <option>Kelas 1</option>
        <option>Kelas 2</option>
        <option>Kelas 3</option>
        <option>Kelas 4</option>
        <option>Kelas 5</option>
        <option>Kelas 6</option>
        <option>Semua Kelas</option>
      </select>

      <label>Mata Pelajaran (Opsional)</label>
      <input type="text" name="subject" placeholder="Contoh: Matematika">

      <label>Nama Guru Pengirim</label>
      <input type="text" name="teacher" placeholder="Nama guru">

      <label>Deskripsi Informasi</label>
      <textarea name="description" rows="3" placeholder="Keterangan atau petunjuk untuk siswa..."></textarea>

      <label>Upload File (PDF, Word, Excel, atau gambar)</label>
      <input type="file" name="document">

      <label>Status Publikasi</label>
      <select name="status">
        <option value="Draft">Draft</option>
        <option value="Terbit">Terbit</option>
      </select>
      <label class="pinned-option">
  <input type="checkbox" name="pinned">
  <span>📌 Tandai sebagai Informasi Penting</span>
</label>
      <div class="form-actions">
        <button type="submit" class="save-profile">Simpan Informasi</button>
      </div>

      <p id="student-info-message"></p>
    </form>

        <section class="article-list">
      <h3>Daftar Informasi</h3>
      <div id="student-info-items"></div>
    </section>
       </div>

    <div id="equestion-panel" style="display: none;">
      <section class="section-heading">
        <div>
          <h2>Kelola E-Question</h2>
          <p>Buat ujian, susun soal pilihan ganda, dan pantau hasil siswa.</p>
        </div>
      </section>

      <div id="equestion-content"></div>
    </div>
  `;
  const infoTabs = document.querySelectorAll(".info-tab");
  const infoPanel = document.querySelector("#informasi-panel");
  const equestionPanel = document.querySelector("#equestion-panel");

  infoTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      const selectedTab = tab.dataset.tab;

      infoTabs.forEach(item => item.classList.remove("active"));
      tab.classList.add("active");

      if (selectedTab === "informasi") {
        infoPanel.style.display = "block";
        equestionPanel.style.display = "none";
           } else {
        infoPanel.style.display = "none";
        equestionPanel.style.display = "block";

        loadEQuestionExams();
      }
    });
  });
  let documents = [];

async function loadStudentInformation() {
  try {
    documents = await getStudentInformation();
    renderStudentInfo();
  } catch (error) {
    console.error("Gagal mengambil informasi siswa:", error);
    document.querySelector("#student-info-items").innerHTML =
      "<p class='empty-articles'>Gagal memuat informasi dari server.</p>";
  }
}
  async function loadEQuestionExams() {
    const container = document.querySelector("#equestion-content");

    container.innerHTML = "<p>Memuat daftar ujian...</p>";
    const createExamButton = `
      <section class="profile-form">
        <h3>➕ Buat Ujian Baru</h3>

        <button type="button" id="show-exam-form" class="save-profile">
          Buat Ujian
        </button>
      </section>
    `;
    try {
      const exams = await getAdminExams();

            if (exams.length === 0) {
        container.innerHTML = `
          ${createExamButton}

          <div class="article-list">
            <h3>Belum Ada Ujian</h3>
            <p>Silakan buat ujian pertama untuk siswa.</p>
          </div>
        `;

        document.querySelector("#show-exam-form")
          .addEventListener("click", showCreateExamForm);

        return;
      }

            container.innerHTML = `
        ${createExamButton}

        <div class="article-list">
          <h3>Daftar Ujian</h3>
          ${exams.map(exam => `
            <div class="article-card">
              <div>
                <strong>${escapeGalleryText(exam.title)}</strong>
                <small>${escapeGalleryText(exam.subject || "Umum")} · ${escapeGalleryText(exam.class)}</small>
                <small>Durasi: ${exam.duration_minutes} menit</small>
              </div>
              <span class="article-status">
                ${escapeGalleryText(exam.status)}
              </span>
                            <div class="article-actions">
                <button
                  type="button"
                  class="edit-exam"
                  data-id="${exam.id}"
                >
                  Edit
                </button>
                <button
  type="button"
  class="manage-questions"
  data-id="${exam.id}"
>
  Kelola Soal
</button>
<button
  type="button"
  class="exam-results"
  data-id="${exam.id}"
>
  Hasil Ujian
</button>
              </div>
            </div>
        `).join("")}
        </div>
      `;

      document.querySelector("#show-exam-form")
        .addEventListener("click", showCreateExamForm);

      container.querySelectorAll(".edit-exam").forEach(button => {
        button.addEventListener("click", () => {
          const examId = button.dataset.id;
          const selectedExam = exams.find(exam => exam.id === examId);

          if (selectedExam) {
            showEditExamForm(selectedExam);
          }
        });
      });
container.querySelectorAll(".manage-questions").forEach(button => {
  button.addEventListener("click", () => {
    const examId = button.dataset.id;
    const selectedExam = exams.find(exam => exam.id === examId);

    if (selectedExam) {
      showExamQuestions(selectedExam);
    }
  });
});
container.querySelectorAll(".exam-results").forEach(button => {
  button.addEventListener("click", () => {
    const examId = button.dataset.id;
    const selectedExam = exams.find(exam => exam.id === examId);

    if (selectedExam) {
      showExamResults(selectedExam);
    }
  });
});
    } catch (error) {
      console.error("Gagal memuat ujian:", error);
      container.innerHTML =
        "<p>Gagal memuat daftar ujian. Periksa koneksi Supabase.</p>";
    }
  }
    function showCreateExamForm() {
    const container = document.querySelector("#equestion-content");

    container.innerHTML = `
      <section class="profile-form">
        <h3>📝 Formulir Ujian Baru</h3>

        <form id="create-exam-form">
          <label>Nama Ujian</label>
          <input
            type="text"
            name="title"
            required
            placeholder="Contoh: Ujian Matematika Semester 1"
          >

          <label>Mata Pelajaran</label>
          <input
            type="text"
            name="subject"
            placeholder="Contoh: Matematika"
          >

          <label>Untuk Kelas</label>
          <select name="class" required>
            <option value="">Pilih kelas</option>
            <option>Kelas 1</option>
            <option>Kelas 2</option>
            <option>Kelas 3</option>
            <option>Kelas 4</option>
            <option>Kelas 5</option>
            <option>Kelas 6</option>
            <option>Semua Kelas</option>
          </select>

          <label>Deskripsi</label>
          <textarea name="description" rows="3"></textarea>

          <label>Durasi (menit)</label>
          <input
            type="number"
            name="duration_minutes"
            value="30"
            min="1"
            required
          >

          <label>Status Ujian</label>
          <select name="status">
            <option value="Draft">Draft</option>
            <option value="Terbit">Terbit</option>
            <option value="Ditutup">Ditutup</option>
          </select>

          <div class="form-actions">
            <button type="submit" class="save-profile">
              Simpan Ujian
            </button>
            <button type="button" id="cancel-exam-form">
              Batal
            </button>
          </div>

          <p id="exam-form-message"></p>
        </form>
      </section>
    `;

    document.querySelector("#cancel-exam-form")
      .addEventListener("click", loadEQuestionExams);
          document.querySelector("#create-exam-form")
      .addEventListener("submit", async event => {
        event.preventDefault();

        const form = event.target;
        const message = document.querySelector("#exam-form-message");

        const examData = {
          title: form.elements.title.value.trim(),
          subject: form.elements.subject.value.trim(),
          class: form.elements.class.value,
          description: form.elements.description.value.trim(),
          duration_minutes: Number(form.elements.duration_minutes.value),
          status: form.elements.status.value
        };

        try {
          message.textContent = "Menyimpan ujian...";

          await createExam(examData);

          message.textContent = "Ujian berhasil disimpan.";

          await loadEQuestionExams();
        } catch (error) {
          console.error("Gagal menyimpan ujian:", error);
          message.textContent =
            "Gagal menyimpan ujian: " + error.message;
        }
      });
  }
    function showEditExamForm(exam) {
    const container = document.querySelector("#equestion-content");

    container.innerHTML = `
      <section class="profile-form">
        <h3>✏️ Edit Ujian</h3>

        <form id="edit-exam-form">
          <label>Nama Ujian</label>
          <input type="text" name="title" required
            value="${escapeGalleryText(exam.title)}">

          <label>Mata Pelajaran</label>
          <input type="text" name="subject"
            value="${escapeGalleryText(exam.subject || "")}">

          <label>Untuk Kelas</label>
          <select name="class" required>
            ${["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4",
              "Kelas 5", "Kelas 6", "Semua Kelas"].map(kelas => `
              <option value="${kelas}" ${exam.class === kelas ? "selected" : ""}>
                ${kelas}
              </option>
            `).join("")}
          </select>

          <label>Deskripsi</label>
          <textarea name="description" rows="3">${escapeGalleryText(exam.description || "")}</textarea>

          <label>Durasi (menit)</label>
          <input type="number" name="duration_minutes"
            value="${exam.duration_minutes}" min="1" required>

          <label>Status Ujian</label>
          <select name="status">
            ${["Draft", "Terbit", "Ditutup"].map(status => `
              <option value="${status}" ${exam.status === status ? "selected" : ""}>
                ${status}
              </option>
            `).join("")}
          </select>

          <div class="form-actions">
            <button type="submit" class="save-profile">Simpan Perubahan</button>
            <button type="button" id="cancel-edit-exam">Batal</button>
          </div>

          <p id="exam-form-message"></p>
        </form>
      </section>
    `;

    document.querySelector("#cancel-edit-exam")
      .addEventListener("click", loadEQuestionExams);

    document.querySelector("#edit-exam-form")
      .addEventListener("submit", async event => {
        event.preventDefault();

        const form = event.target;
        const message = document.querySelector("#exam-form-message");

        const examData = {
          title: form.elements.title.value.trim(),
          subject: form.elements.subject.value.trim(),
          class: form.elements.class.value,
          description: form.elements.description.value.trim(),
          duration_minutes: Number(form.elements.duration_minutes.value),
          status: form.elements.status.value
        };

        try {
          message.textContent = "Menyimpan perubahan...";

          await updateExam(exam.id, examData);

          await loadEQuestionExams();
        } catch (error) {
          console.error("Gagal mengedit ujian:", error);
          message.textContent = "Gagal mengedit ujian: " + error.message;
        }
      });
  }

  async function showExamQuestions(exam) {
    const container = document.querySelector("#equestion-content");

    container.innerHTML = `
      <section class="profile-form">
        <h3>📝 Kelola Soal</h3>
        <h4>${escapeGalleryText(exam.title)}</h4>

        <button type="button" id="add-question-button" class="save-profile">
          ➕ Tambah Soal
        </button>

        <button type="button" id="back-to-exams">
          Kembali ke Daftar Ujian
        </button>
      </section>

      <section class="article-list">
        <h3>Daftar Soal</h3>
        <div id="exam-question-list">Memuat soal...</div>
      </section>
    `;

    document.querySelector("#back-to-exams")
      .addEventListener("click", loadEQuestionExams);

    document.querySelector("#add-question-button")
      .addEventListener("click", () => {
        showQuestionForm(exam);
      });

    try {
      const questions = await getExamQuestions(exam.id);
      const list = document.querySelector("#exam-question-list");

      if (questions.length === 0) {
        list.innerHTML = "<p>Belum ada soal. Silakan tambahkan soal pertama.</p>";
        return;
      }

      list.innerHTML = questions.map((question, index) => `
        <div class="article-card">
          <div>
            <strong>Soal ${index + 1}</strong>
            <p>${escapeGalleryText(question.question_text)}</p>
            <small>
              A. ${escapeGalleryText(question.option_a)}<br>
              B. ${escapeGalleryText(question.option_b)}<br>
              C. ${escapeGalleryText(question.option_c)}<br>
              D. ${escapeGalleryText(question.option_d)}
            </small>
            <div class="article-actions">
  <button
    type="button"
    class="edit-question"
    data-id="${question.id}"
  >
    Edit
  </button>

  <button
    type="button"
    class="delete-question"
    data-id="${question.id}"
  >
    Hapus
  </button>
</div>
          </div>
        </div>
      `).join("");
      list.querySelectorAll(".delete-question").forEach(button => {
  button.addEventListener("click", async () => {
    const questionId = button.dataset.id;

    if (!confirm("Apakah Anda yakin ingin menghapus soal ini?")) {
      return;
    }

    try {
      await deleteExamQuestion(questionId);
      await showExamQuestions(exam);
    } catch (error) {
      console.error("Gagal menghapus soal:", error);
      alert("Gagal menghapus soal: " + error.message);
    }
  });
});
list.querySelectorAll(".edit-question").forEach(button => {
  button.addEventListener("click", () => {
    const questionId = button.dataset.id;
    const selectedQuestion = questions.find(
      question => question.id === questionId
    );

    if (selectedQuestion) {
      showEditQuestionForm(exam, selectedQuestion);
    }
  });
});
    } catch (error) {
      console.error("Gagal memuat soal:", error);
      document.querySelector("#exam-question-list").innerHTML =
        "<p>Gagal memuat daftar soal.</p>";
    }
  }

  function showQuestionForm(exam) {
    const container = document.querySelector("#equestion-content");

    container.innerHTML = `
      <section class="profile-form">
        <h3>➕ Tambah Soal</h3>
        <p>${escapeGalleryText(exam.title)}</p>

        <form id="question-form">
          <label>Pertanyaan</label>
          <textarea name="question_text" rows="4" required></textarea>

          <label>Pilihan A</label>
          <input type="text" name="option_a" required>

          <label>Pilihan B</label>
          <input type="text" name="option_b" required>

          <label>Pilihan C</label>
          <input type="text" name="option_c" required>

          <label>Pilihan D</label>
          <input type="text" name="option_d" required>

          <label>Jawaban Benar</label>
          <select name="correct_option" required>
            <option value="">Pilih jawaban benar</option>
            <option value="A">A</option>
            <option value="B">B</option>
            <option value="C">C</option>
            <option value="D">D</option>
          </select>

          <label>Bobot Nilai</label>
          <input type="number" name="points" value="1" min="1" required>

          <div class="form-actions">
            <button type="submit" class="save-profile">
              Simpan Soal
            </button>
            <button type="button" id="cancel-question">
              Batal
            </button>
          </div>

          <p id="question-form-message"></p>
        </form>
      </section>
    `;

    document.querySelector("#cancel-question")
      .addEventListener("click", () => showExamQuestions(exam));

    document.querySelector("#question-form")
      .addEventListener("submit", async event => {
        event.preventDefault();

        const form = event.target;
        const message = document.querySelector("#question-form-message");

        const questionData = {
          exam_id: exam.id,
          question_text: form.elements.question_text.value.trim(),
          option_a: form.elements.option_a.value.trim(),
          option_b: form.elements.option_b.value.trim(),
          option_c: form.elements.option_c.value.trim(),
          option_d: form.elements.option_d.value.trim(),
          correct_option: form.elements.correct_option.value,
          points: Number(form.elements.points.value),
          sort_order: 0
        };

        try {
          message.textContent = "Menyimpan soal...";

          await addExamQuestion(questionData);

          await showExamQuestions(exam);
        } catch (error) {
          console.error("Gagal menyimpan soal:", error);
          message.textContent = "Gagal menyimpan soal: " + error.message;
        }
      });
  }

  function showEditQuestionForm(exam, question) {
    const container = document.querySelector("#equestion-content");

    container.innerHTML = `
      <section class="profile-form">
        <h3>✏️ Edit Soal</h3>

        <form id="edit-question-form">
          <label>Pertanyaan</label>
          <textarea name="question_text" rows="4" required>${escapeGalleryText(question.question_text)}</textarea>

          <label>Pilihan A</label>
          <input type="text" name="option_a" required value="${escapeGalleryText(question.option_a)}">

          <label>Pilihan B</label>
          <input type="text" name="option_b" required value="${escapeGalleryText(question.option_b)}">

          <label>Pilihan C</label>
          <input type="text" name="option_c" required value="${escapeGalleryText(question.option_c)}">

          <label>Pilihan D</label>
          <input type="text" name="option_d" required value="${escapeGalleryText(question.option_d)}">

          <label>Jawaban Benar</label>
          <select name="correct_option" required>
            ${["A", "B", "C", "D"].map(option => `
              <option value="${option}" ${question.correct_option === option ? "selected" : ""}>
                ${option}
              </option>
            `).join("")}
          </select>

          <label>Bobot Nilai</label>
          <input type="number" name="points" min="1" required value="${question.points}">

          <div class="form-actions">
            <button type="submit" class="save-profile">Simpan Perubahan</button>
            <button type="button" id="cancel-edit-question">Batal</button>
          </div>

          <p id="edit-question-message"></p>
        </form>
      </section>
    `;

    document.querySelector("#cancel-edit-question")
      .addEventListener("click", () => showExamQuestions(exam));

    document.querySelector("#edit-question-form")
      .addEventListener("submit", async event => {
        event.preventDefault();

        const form = event.target;
        const message = document.querySelector("#edit-question-message");

        const questionData = {
          question_text: form.elements.question_text.value.trim(),
          option_a: form.elements.option_a.value.trim(),
          option_b: form.elements.option_b.value.trim(),
          option_c: form.elements.option_c.value.trim(),
          option_d: form.elements.option_d.value.trim(),
          correct_option: form.elements.correct_option.value,
          points: Number(form.elements.points.value)
        };

        try {
          message.textContent = "Menyimpan perubahan...";

          await updateExamQuestion(question.id, questionData);
          await showExamQuestions(exam);
        } catch (error) {
          console.error("Gagal mengedit soal:", error);
          message.textContent = "Gagal mengedit soal: " + error.message;
        }
      });
  }

  async function showExamResults(exam) {
    const container = document.querySelector("#equestion-content");

    container.innerHTML = `
      <section class="profile-form">
        <h3>📊 Hasil Ujian Siswa</h3>
        <h4>${escapeGalleryText(exam.title)}</h4>

        <button type="button" id="back-to-exams">
          Kembali ke Daftar Ujian
        </button>
        <button type="button" id="export-exam-results">
  📥 Unduh Rekap Excel
</button>
<button type="button" id="print-exam-results">
  🖨️ Cetak Laporan PDF
</button>
      </section>

      <section class="article-list">
        <h3>Daftar Hasil Pengerjaan</h3>
        <div id="exam-results-list">
          Memuat hasil ujian...
        </div>
      </section>
    `;

    document.querySelector("#back-to-exams")
      .addEventListener("click", loadEQuestionExams);

document.querySelector("#export-exam-results")
  .addEventListener("click", async () => {
    try {
      const attempts = await getExamAttempts(exam.id);

      if (!attempts || attempts.length === 0) {
        alert("Belum ada hasil ujian untuk diekspor.");
        return;
      }

      const exportData = attempts.map((attempt, index) => ({
        "No": index + 1,
        "Nama Siswa": attempt.student_name,
        "Kelas": attempt.student_class,
        "Status": attempt.status,
        "Nilai": attempt.score ?? 0,
        "Jawaban Benar": attempt.correct_count ?? 0,
        "Total Soal": attempt.total_questions ?? 0,
        "Waktu Mulai": attempt.started_at
          ? new Date(attempt.started_at).toLocaleString("id-ID")
          : "-",
        "Waktu Selesai": attempt.submitted_at
          ? new Date(attempt.submitted_at).toLocaleString("id-ID")
          : "-"
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Hasil Ujian"
      );

      worksheet["!cols"] = [
        { wch: 6 },
        { wch: 25 },
        { wch: 12 },
        { wch: 15 },
        { wch: 10 },
        { wch: 16 },
        { wch: 12 },
        { wch: 22 },
        { wch: 22 }
      ];

      XLSX.writeFile(
        workbook,
        `Hasil-Ujian-${exam.title.replace(/[^a-z0-9]/gi, "-")}.xlsx`
      );

    } catch (error) {
      console.error("Gagal mengekspor hasil ujian:", error);
      alert("Gagal mengekspor: " + error.message);
    }
  });

document.querySelector("#print-exam-results")
  .addEventListener("click", async () => {
    try {
      const attempts = await getExamAttempts(exam.id);

      if (!attempts || attempts.length === 0) {
        alert("Belum ada hasil ujian untuk dicetak.");
        return;
      }

      const printWindow = window.open("", "_blank");

      if (!printWindow) {
        alert("Izinkan pop-up pada browser untuk mencetak laporan.");
        return;
      }

      const rows = attempts.map((attempt, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${escapeGalleryText(attempt.student_name)}</td>
          <td>${escapeGalleryText(attempt.student_class)}</td>
          <td>${escapeGalleryText(attempt.status)}</td>
          <td>${attempt.score ?? "-"}</td>
          <td>${attempt.correct_count ?? 0} / ${attempt.total_questions ?? 0}</td>
          <td>${attempt.submitted_at
            ? new Date(attempt.submitted_at).toLocaleDateString("id-ID")
            : "-"}</td>
        </tr>
      `).join("");

      printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="id">
        <head>
          <meta charset="UTF-8">
          <title>Laporan Hasil Ujian</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              color: #222;
              padding: 30px;
            }
            .header {
              text-align: center;
              border-bottom: 3px double #222;
              padding-bottom: 15px;
              margin-bottom: 25px;
            }
            .header h2 {
              margin: 0 0 5px;
              font-size: 20px;
            }
            .header p {
              margin: 4px 0;
              font-size: 12px;
            }
            h3 {
              text-align: center;
              margin-bottom: 20px;
            }
            .identity {
              margin-bottom: 20px;
              line-height: 1.8;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              font-size: 11px;
            }
            th, td {
              border: 1px solid #555;
              padding: 9px 7px;
              text-align: center;
            }
            th {
              background: #eaf0f8;
            }
            td:nth-child(2) {
              text-align: left;
            }
            .signature {
              width: 260px;
              margin: 55px 0 0 auto;
              text-align: center;
              line-height: 1.6;
            }
            @media print {
              body { padding: 0; }
              th { background: #eaf0f8 !important; print-color-adjust: exact; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>SD NEGERI TURI 1 PANEKAN</h2>
            <p>KECAMATAN PANEKAN, KABUPATEN MAGETAN</p>
            <p>PROVINSI JAWA TIMUR</p>
          </div>

          <h3>LAPORAN HASIL UJIAN E-QUESTION</h3>

          <div class="identity">
            <strong>Nama Ujian:</strong> ${escapeGalleryText(exam.title)}<br>
            <strong>Mata Pelajaran:</strong> ${escapeGalleryText(exam.subject || "-")}<br>
            <strong>Kelas:</strong> ${escapeGalleryText(exam.class || "-")}<br>
            <strong>Tanggal Cetak:</strong> ${new Date().toLocaleDateString("id-ID")}
          </div>

          <table>
            <thead>
              <tr>
                <th>No.</th>
                <th>Nama Siswa</th>
                <th>Kelas</th>
                <th>Status</th>
                <th>Nilai</th>
                <th>Jawaban Benar</th>
                <th>Tanggal Selesai</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>

          <div class="signature">
            Panekan, ${new Date().toLocaleDateString("id-ID")}<br>
            Guru Mata Pelajaran,
            <br><br><br><br>
            ( ................................ )
          </div>
        </body>
        </html>
      `);

      printWindow.onload = () => {
        printWindow.print();
      };

      printWindow.document.close();

    } catch (error) {
      console.error("Gagal mencetak laporan:", error);
      alert("Gagal mencetak laporan: " + error.message);
    }
  });

    try {
      const attempts = await getExamAttempts(exam.id);
      const list = document.querySelector("#exam-results-list");

      if (!attempts || attempts.length === 0) {
        list.innerHTML = "<p>Belum ada siswa yang mengikuti ujian ini.</p>";
        return;
      }

      list.innerHTML = `
        <div style="overflow-x: auto;">
          <table>
            <thead>
              <tr>
                <th>No.</th>
                <th>Nama Siswa</th>
                <th>Kelas</th>
                <th>Status</th>
                <th>Nilai</th>
                <th>Jawaban Benar</th>
                <th>Waktu Selesai</th>
                <th>Detail</th>
              </tr>
            </thead>
            <tbody>
              ${attempts.map((attempt, index) => `
                <tr>
                  <td>${index + 1}</td>
                  <td>${escapeGalleryText(attempt.student_name)}</td>
                  <td>${escapeGalleryText(attempt.student_class)}</td>
                  <td>${escapeGalleryText(attempt.status)}</td>
                  <td>${attempt.score ?? "-"}</td>
                  <td>${attempt.correct_count ?? 0} / ${attempt.total_questions ?? 0}</td>
                  <td>
                    ${attempt.submitted_at
                      ? new Date(attempt.submitted_at).toLocaleString("id-ID")
                      : "-"}
                  </td>
                  <td>
  <button
    type="button"
    class="view-attempt-detail"
    data-attempt-id="${attempt.id}"
    data-student-name="${escapeGalleryText(attempt.student_name)}"
  >
    Lihat Detail
  </button>
</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;
    
      // Tombol untuk melihat detail jawaban siswa
      document.querySelectorAll(".view-attempt-detail").forEach(button => {
        button.addEventListener("click", () => {
          showExamAttemptDetails(
            button.dataset.attemptId,
            button.dataset.studentName,
            exam
          );
        });
      });

    } catch (error) {
      console.error("Gagal memuat hasil ujian:", error);

      document.querySelector("#exam-results-list").innerHTML =
        "<p>Gagal memuat hasil ujian: " +
        escapeGalleryText(error.message) + "</p>";
    }
  }

async function showExamAttemptDetails(attemptId, studentName, exam) {
  const container = document.querySelector("#equestion-content");

  container.innerHTML = `
    <section class="profile-form">
      <h3>📋 Detail Jawaban Siswa</h3>
      <h4>${escapeGalleryText(studentName)}</h4>
      <p>${escapeGalleryText(exam.title)}</p>
      <button type="button" id="back-to-exam-results">
        Kembali ke Hasil Ujian
      </button>
    </section>
    <section class="article-list">
      <div id="attempt-detail-list">Memuat detail jawaban...</div>
    </section>
  `;

  document.querySelector("#back-to-exam-results")
    .addEventListener("click", () => showExamResults(exam));

  try {
    const details = await getExamAttemptDetails(attemptId);
    const list = document.querySelector("#attempt-detail-list");

    if (!details.length) {
      list.innerHTML = "<p>Belum ada detail jawaban.</p>";
      return;
    }

    const optionLabels = {
      A: "A",
      B: "B",
      C: "C",
      D: "D"
    };

    list.innerHTML = details.map((item, index) => {
      const question = item.equestion_questions || {};
      const options = [
        ["A", question.option_a],
        ["B", question.option_b],
        ["C", question.option_c],
        ["D", question.option_d]
      ];

      return `
        <div class="equestion-detail-card">
          <h4>Soal ${index + 1}</h4>
          <p>${escapeGalleryText(question.question_text || "")}</p>

          ${options.map(([key, value]) => `
            <p>
              <strong>${key}.</strong>
              ${escapeGalleryText(value || "")}
              ${key === question.correct_option ? " ✓ Kunci Jawaban" : ""}
              ${key === item.selected_option && !item.is_correct ? " ← Jawaban Siswa" : ""}
            </p>
          `).join("")}

          <p>
            Jawaban siswa:
            <strong>${optionLabels[item.selected_option] || "Tidak dijawab"}</strong>
          </p>
          <p>
            Status:
            <strong>${item.is_correct ? "Benar" : "Salah"}</strong>
          </p>
        </div>
      `;
    }).join("");
  } catch (error) {
    console.error("Gagal memuat detail jawaban:", error);
    document.querySelector("#attempt-detail-list").innerHTML =
      "<p>Gagal memuat detail: " +
      escapeGalleryText(error.message) + "</p>";
  }
}


  function renderStudentInfo() {
    const list = document.querySelector("#student-info-items");

    document.querySelector("#info-total").textContent = documents.length;
    document.querySelector("#info-published").textContent =
      documents.filter(item => item.status === "Terbit").length;
    document.querySelector("#info-draft").textContent =
      documents.filter(item => item.status === "Draft").length;

    if (documents.length === 0) {
      list.innerHTML = "<p class='empty-articles'>Belum ada informasi yang diunggah.</p>";
      return;
    }

   list.innerHTML = documents.map((item, index) => `
  <div class="article-card">
    <div>
      <strong>${escapeGalleryText(item.title)}</strong>
      <small>${escapeGalleryText(item.category)} · ${escapeGalleryText(item.class)}</small>
      <small>${escapeGalleryText(item.subject || "Umum")}</small>
      <small>${escapeGalleryText(item.file_name || "Tidak ada file")}</small>
    </div>

    <span class="article-status">
      ${escapeGalleryText(item.status)}
    </span>

    ${item.file_url ? `
  <a
    href="${item.file_url}"
    download="${escapeGalleryText(item.file_name || "dokumen")}"
    target="_blank"
    rel="noopener noreferrer"
    class="download-document"
  >
    Unduh
  </a>
` : ""}

   <button class="edit-student-info" data-index="${index}">
  Edit
</button>

<button class="delete-article" data-index="${index}">
  Hapus
</button>
  </div>
`).join("");
list.querySelectorAll(".edit-student-info").forEach(button => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.index);
    const item = documents[index];
    const form = document.querySelector("#student-info-form");

    if (!item) return;

    form.querySelector('[name="title"]').value = item.title || "";
    form.querySelector('[name="category"]').value = item.category || "";
    form.querySelector('[name="class"]').value = item.class || "";
    form.querySelector('[name="subject"]').value = item.subject || "";
    form.querySelector('[name="teacher"]').value = item.teacher || "";
    form.querySelector('[name="description"]').value = item.description || "";
    form.querySelector('[name="status"]').value = item.status || "Draft";
    form.querySelector('[name="pinned"]').checked =
  item.pinned === true;

    form.dataset.editId = item.id;

    form.scrollIntoView({ behavior: "smooth" });

    document.querySelector("#student-info-message").textContent =
      "Mode edit: silakan ubah informasi, lalu simpan.";
  });
});
   list.querySelectorAll(".delete-article").forEach(button => {
  button.addEventListener("click", async () => {
    const index = Number(button.dataset.index);
    const item = documents[index];

    if (!item) return;

    if (confirm("Hapus informasi ini?")) {
      try {
        await deleteStudentInformation(item.id);
        await loadStudentInformation();

        document.querySelector("#student-info-message").textContent =
          "Informasi berhasil dihapus.";
      } catch (error) {
        console.error("Gagal menghapus informasi:", error);
        alert("Informasi gagal dihapus. Periksa koneksi Supabase.");
      }
    }
  });
});
  }

  document.querySelector("#student-info-form").addEventListener("submit", async event => {
  event.preventDefault();

  const form = event.target;
  const file = form.querySelector('[name="document"]').files[0];
  const editId = form.dataset.editId;

  if (file && file.size > 1024 * 1024) {
    alert("Ukuran file maksimal 1 MB.");
    return;
  }

  const oldDocument = editId
    ? documents.find(item => item.id === editId)
    : null;

  const data = {
    title: form.querySelector('[name="title"]').value,
    category: form.querySelector('[name="category"]').value,
    class: form.querySelector('[name="class"]').value,
    subject: form.querySelector('[name="subject"]').value,
    teacher: form.querySelector('[name="teacher"]').value,
    description: form.querySelector('[name="description"]').value,
    status: form.querySelector('[name="status"]').value,
    pinned: form.querySelector('[name="pinned"]').checked,
    file_url: oldDocument?.file_url || null,
    file_name: oldDocument?.file_name || null
  };

  const message = document.querySelector("#student-info-message");

  try {
    message.textContent = "Menyimpan informasi...";

    if (file) {
      const uploadedFile = await uploadStudentInfoFile(file);
      data.file_url = uploadedFile.file_url;
      data.file_name = uploadedFile.file_name;
    }

    if (editId) {
      await updateStudentInformation(editId, data);
    } else {
      await addStudentInformation(data);
    }

    delete form.dataset.editId;
    form.reset();

    message.textContent = "Informasi berhasil disimpan.";

    await loadStudentInformation();

  } catch (error) {
    console.error("Gagal menyimpan informasi:", error);
    message.textContent =
      "Gagal menyimpan informasi: " + error.message;
  }
});

  loadStudentInformation();
return;
}


if (menuName === "Pengaturan") {
  const main = document.querySelector(".admin-main");

  const savedHeroImage = "";

  main.innerHTML = `
    <header class="admin-topbar">
      <div>
        <span class="breadcrumb">CENTURI CMS / Pengaturan</span>
        <h1>Pengaturan Website</h1>
      </div>
      <div class="topbar-right">
        <span class="status-dot"></span>
        Mode pengembangan
      </div>
    </header>

    <section class="welcome-panel">
      <div>
        <span class="welcome-tag">KUSTOMISASI WEBSITE ⚙️</span>
        <h2>Pengaturan Website CENTURI</h2>
        <p>Kelola gambar, identitas, dan informasi website sekolah.</p>
      </div>
      <div class="welcome-decoration">✦</div>
    </section>

    <section class="content-placeholder">
      <div style="text-align:left; max-width:700px; margin:auto;">

        <div class="form-heading">
          <h2>🖼️ Gambar Beranda</h2>
          <p>Kelola gambar utama yang tampil di sebelah kanan banner beranda.</p>
        </div>

        <div style="margin:25px 0;">
          <img
            id="hero-image-preview"
            src="${savedHeroImage}"
            alt="Pratinjau gambar beranda"
            style="
              display:${savedHeroImage ? "block" : "none"};
              width:100%;
              max-width:400px;
              aspect-ratio:4/3;
              object-fit:cover;
              border-radius:16px;
              background:#edf2f8;
            "
          >

          <p id="hero-image-empty"
            style="display:${savedHeroImage ? "none" : "block"};">
            Belum ada gambar baru yang diunggah.
          </p>
        </div>

        <label for="hero-image-upload">Pilih gambar baru</label>
        <input
          type="file"
          id="hero-image-upload"
          accept="image/*"
        >

        <p style="font-size:13px;color:#718096;margin-top:8px;">
          Format JPG, PNG, atau WebP. Maksimal 1 MB.
        </p>

        <div class="form-actions" style="margin-top:20px;">
          <button type="button" id="save-hero-image" class="save-profile">
            💾 Simpan Gambar
          </button>
          <span id="hero-image-message"></span>
        </div>

        <hr style="margin:35px 0;border:0;border-top:1px solid #e2e8f0;">

        <div class="form-heading">
          <h2>🏫 Identitas Website</h2>
          <p>Pengaturan logo dan identitas sekolah.</p>
          <span>Fitur berikutnya akan kita bangun di sini.</span>
        </div>

        <hr style="margin:35px 0;border:0;border-top:1px solid #e2e8f0;">

        <div class="form-heading">
  <h2>📞 Kontak dan Media Sosial</h2>
  <p>Kelola informasi kontak yang ditampilkan pada website sekolah.</p>
</div>

<div class="admin-form" style="margin-top:20px;">

  <div class="form-group">
    <label for="contact-address">Alamat Sekolah</label>
    <textarea id="contact-address" rows="2"
      placeholder="Masukkan alamat sekolah"></textarea>
  </div>

  <div class="form-group">
    <label for="contact-phone">Nomor WhatsApp</label>
    <input type="text" id="contact-phone"
      placeholder="Contoh: 6281234567890">
  </div>

  <div class="form-group">
    <label for="contact-email">Email Sekolah</label>
    <input type="email" id="contact-email"
      placeholder="Masukkan email sekolah">
  </div>

  <div class="form-group">
    <label for="contact-facebook">Facebook</label>
    <input type="url" id="contact-facebook"
      placeholder="https://facebook.com/...">
  </div>

  <div class="form-group">
    <label for="contact-instagram">Instagram</label>
    <input type="url" id="contact-instagram"
      placeholder="https://instagram.com/...">
  </div>

  <div class="form-group">
    <label for="contact-youtube">YouTube</label>
    <input type="url" id="contact-youtube"
      placeholder="https://youtube.com/...">
  </div>

  <div class="form-actions" style="margin-top:20px;">
    <button type="button" id="save-contact-settings" class="save-profile">
      💾 Simpan Kontak
    </button>
    <span id="contact-settings-message"></span>
  </div>

</div>

      </div>
    </section>
  `;

  const uploadInput = document.querySelector("#hero-image-upload");
  const preview = document.querySelector("#hero-image-preview");
  const emptyText = document.querySelector("#hero-image-empty");
  const saveButton = document.querySelector("#save-hero-image");
  const message = document.querySelector("#hero-image-message");

  let selectedHeroImage = "";
// Ambil gambar beranda dari Supabase
getWebsiteSettings().then(settings => {
  if (settings?.hero_image) {
    preview.src = settings.hero_image;
    preview.style.display = "block";
    emptyText.style.display = "none";
  }
}).catch(error => {
  console.error("Gagal mengambil pengaturan:", error);
});
  uploadInput.addEventListener("change", () => {
    const file = uploadInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      message.textContent = "File harus berupa gambar.";
      uploadInput.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      message.textContent = "Ukuran gambar maksimal 1 MB.";
      uploadInput.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      selectedHeroImage = reader.result;
      preview.src = selectedHeroImage;
      preview.style.display = "block";
      emptyText.style.display = "none";
      message.textContent = "Pratinjau gambar berhasil diperbarui.";
    };

    reader.readAsDataURL(file);
  });

  saveButton.addEventListener("click", async () => {
  const file = uploadInput.files[0];

  if (!file) {
    message.textContent = "Pilih gambar terlebih dahulu.";
    return;
  }

  try {
    message.textContent = "Mengunggah gambar...";

    const imageUrl = await uploadHeroImage(file);
    await saveHeroImage(imageUrl);
// Perbarui cache gambar beranda
localStorage.setItem("centuri_hero_image", imageUrl);
    preview.src = imageUrl;
    preview.style.display = "block";
    emptyText.style.display = "none";

    selectedHeroImage = "";
    uploadInput.value = "";

    message.textContent = "Gambar berhasil disimpan ke Supabase!";
  } catch (error) {
    console.error(error);
    message.textContent = "Gagal menyimpan gambar: " + error.message;
  }
});
// PENGATURAN KONTAK DAN MEDIA SOSIAL

const contactFields = {
  address: document.querySelector("#contact-address"),
  phone: document.querySelector("#contact-phone"),
  email: document.querySelector("#contact-email"),
  facebook: document.querySelector("#contact-facebook"),
  instagram: document.querySelector("#contact-instagram"),
  youtube: document.querySelector("#contact-youtube")
};

// Ambil data kontak dari Supabase
getWebsiteSettings().then(settings => {
  if (!settings) return;

  contactFields.address.value = settings.school_address || "";
  contactFields.phone.value = settings.school_phone || "";
  contactFields.email.value = settings.school_email || "";
  contactFields.facebook.value = settings.facebook_url || "";
  contactFields.instagram.value = settings.instagram_url || "";
  contactFields.youtube.value = settings.youtube_url || "";
}).catch(error => {
  console.error("Gagal mengambil data kontak:", error);
});

// TAMPILKAN DATA YANG SUDAH TERSIMPAN


// SIMPAN DATA KONTAK

document.querySelector("#save-contact-settings").addEventListener("click", async () => {
  const message = document.querySelector("#contact-settings-message");

  const contactData = {
    address: contactFields.address.value.trim(),
    phone: contactFields.phone.value.trim(),
    email: contactFields.email.value.trim(),
    facebook: contactFields.facebook.value.trim(),
    instagram: contactFields.instagram.value.trim(),
    youtube: contactFields.youtube.value.trim()
  };

  try {
    message.textContent = "Menyimpan data...";

    await saveWebsiteSettings(contactData);

    message.textContent = "Kontak dan media sosial berhasil disimpan!";
  } catch (error) {
    console.error(error);
    message.textContent = "Gagal menyimpan: " + error.message;
  }
});
  return;
}

  const main = document.querySelector(".admin-main");

  main.innerHTML = `
    <header class="admin-topbar">
      <div>
        <span class="breadcrumb">CENTURI CMS / ${page.title}</span>
        <h1>${page.title}</h1>
      </div>
      <div class="topbar-right">
        <span class="status-dot"></span>
        Mode pengembangan
      </div>
    </header>

    <section class="welcome-panel">
      <div>
        <span class="welcome-tag">PENGELOLAAN WEBSITE</span>
        <h2>${page.title}</h2>
        <p>${page.description}</p>
      </div>
      <div class="welcome-decoration">✦</div>
    </section>

    <section class="content-placeholder">
      <div class="placeholder-icon">✨</div>
      <h2>Ruang Pengelolaan ${page.title}</h2>
      <p>
        Fitur ini sedang kita bangun.
        Nantinya kamu dapat mengelola konten langsung
        dari Dashboard Admin tanpa mengubah kode program.
      </p>
      <button class="back-dashboard" id="back-dashboard">
        ← Kembali ke Dashboard
      </button>
    </section>
  `;

  document.querySelector("#back-dashboard")
    .addEventListener("click", () => location.reload());
}


document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    const menuIndex = Number(button.dataset.menu);
    const menuName = menuItems[menuIndex].label;

    if (menuName === "Dashboard") {
      window.location.reload();
      return;
    }

    openAdminPage(menuName);
  });
});

document.querySelectorAll(".management-card").forEach(button => {
  button.addEventListener("click", () => {
    const menuName = button.querySelector("strong").textContent.trim();

    document.querySelectorAll(".nav-item").forEach(item => {
      const menuIndex = Number(item.dataset.menu);
      item.classList.toggle(
        "active",
        menuItems[menuIndex].label === menuName
      );
    });

    openAdminPage(menuName);
  });
});
// SEMENTARA UNTUK MIGRASI PROGRAM
window.runProgramMigration = migrateOldProgramsToSupabase;