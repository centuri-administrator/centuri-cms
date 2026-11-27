
import { supabase } from "./supabase.js";

const form = document.querySelector("#teacher-login-form");
const message = document.querySelector("#teacher-login-message");
const button = form.querySelector('button[type="submit"]');

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const teacherCode = form.elements.teacher_code.value
    .trim()
    .toUpperCase();

  const password = form.elements.password.value;

  const email = `${teacherCode.toLowerCase()}@akun.sdn1turi.my.id`;

  try {
    button.disabled = true;
    message.textContent = "Sedang memeriksa akun...";

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    const { data: profile, error: profileError } = await supabase
      .from("teacher_profiles")
      .select("id, teacher_name, is_active")
      .eq("user_id", data.user.id)
      .single();

    if (profileError) throw profileError;

    if (!profile.is_active) {
      await supabase.auth.signOut();
      throw new Error("Akun guru sedang dinonaktifkan. Hubungi administrator.");
    }

    message.style.color = "#16834a";
    message.textContent = `Selamat datang, ${profile.teacher_name}!`;

    window.location.href = "/teacher-dashboard.html";

  } catch (error) {
    console.error("Login guru gagal:", error);
    message.style.color = "#d14343";
    message.textContent = error.message || "Login gagal.";
  } finally {
    button.disabled = false;
  }
});
