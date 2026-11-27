
import { supabase } from "../supabase.js";

// Memeriksa apakah Admin sudah login
export async function checkAdminSession() {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    console.error("Gagal memeriksa sesi Admin:", error);
    return false;
  }

  return Boolean(data.session);
}

// Proses login Admin
export async function loginAdmin(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return {
      success: false,
      message: error.message,
    };
  }

  return {
    success: true,
    user: data.user,
  };
}

// Proses logout Admin
export async function logoutAdmin() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("Gagal logout:", error.message);
    return false;
  }

  return true;
}
