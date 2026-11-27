
import { supabase } from "../supabase.js";

// Mengambil daftar akun guru
export async function getAllTeacherAccounts() {
  const { data, error } = await supabase
    .from("teacher_profiles")
    .select("*")
    .order("teacher_name", { ascending: true });

  if (error) throw error;

  return data || [];
}


export async function createTeacherAccount(teacherData) {
  const { data, error } = await supabase.functions.invoke(
    "create-teacher",
    {
      body: teacherData
    }
  );

  if (error) {
    let detail = error.message;

    if (error.context) {
      try {
        const response = error.context;
        const result = await response.json();
        detail = result.error || result.message || detail;
      } catch {
        // Gunakan pesan error awal jika respons bukan JSON
      }
    }

    throw new Error(detail);
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  return data;
}

// Mengaktifkan atau menonaktifkan akun guru
export async function updateTeacherAccountStatus(id, isActive) {
  const { error } = await supabase
    .from("teacher_profiles")
    .update({ is_active: isActive })
    .eq("id", id);

  if (error) throw error;
}
