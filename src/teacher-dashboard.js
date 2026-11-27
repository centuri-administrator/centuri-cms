
import { supabase } from "./supabase.js";
export async function getCurrentTeacher() {
  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError || !authData.user) {
    throw new Error("Sesi login guru tidak ditemukan.");
  }

  const { data: teacher, error } = await supabase
    .from("teacher_profiles")
    .select("*")
    .eq("user_id", authData.user.id)
    .single();

  if (error) throw error;

  if (!teacher || !teacher.is_active) {
    throw new Error("Akun guru tidak aktif.");
  }

  return teacher;
}
const app = document.querySelector("#teacher-dashboard");

async function loadTeacherDashboard() {
  try {
    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      window.location.href = "/teacher-login.html";
      return;
    }

    const { data: teacher, error } = await supabase
      .from("teacher_profiles")
      .select("*")
      .eq("user_id", authData.user.id)
      .single();

    if (error) throw error;

    if (!teacher || !teacher.is_active) {
      await supabase.auth.signOut();
      window.location.href = "/teacher-login.html";
      return;
    }

    app.innerHTML = `
      <header class="teacher-dashboard-header">
        <div>
          <strong>C✳ CENTURI</strong>
          <span>Dashboard Guru</span>
        </div>
        <button id="teacher-logout">Keluar</button>
      </header>

      <main class="teacher-dashboard-main">
        <section class="teacher-welcome">
          <span>Selamat datang,</span>
          <h1>${escapeHTML(teacher.teacher_name)}</h1>
          <p>Selamat berkarya dan mendampingi peserta didik.</p>
        </section>

        <section class="teacher-profile">
          <h2>Profil Mengajar</h2>

          <div class="teacher-profile-row">
            <span>ID Guru</span>
            <strong>${escapeHTML(teacher.teacher_code)}</strong>
          </div>

          <div class="teacher-profile-row">
            <span>Mata Pelajaran</span>
            <strong>${escapeHTML((teacher.subjects || []).join(", ") || "-")}</strong>
          </div>

          <div class="teacher-profile-row">
            <span>Kelas yang Diampu</span>
            <strong>${escapeHTML((teacher.classes || []).join(", ") || "-")}</strong>
          </div>
        </section>

        <section class="teacher-feature">
  <h2>E-Question</h2>
  <p>Kelola soal dan ujian untuk peserta didik.</p>

  <button id="open-teacher-equestion">
    Buka E-Question →
  </button>
</section>
      </main>
    `;

    document.querySelector("#teacher-logout")
      .addEventListener("click", async () => {
        await supabase.auth.signOut();
        window.location.href = "/teacher-login.html";
      });
document.querySelector("#open-teacher-equestion")
  .addEventListener("click", () => {
    window.location.href = "/teacher-equestion.html";
  });
  } catch (error) {
    console.error("Gagal memuat dashboard guru:", error);
    app.innerHTML = `
      <p>Dashboard gagal dimuat. Silakan login kembali.</p>
      <a href="/teacher-login.html">Kembali ke Login Guru</a>
    `;
  }
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

loadTeacherDashboard();
