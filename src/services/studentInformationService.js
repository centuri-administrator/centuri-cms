import { supabase } from "../supabase.js";

const TABLE = "student_information";
const BUCKET = "centuri-images";
const FOLDER = "student-info";

// Mengambil seluruh informasi untuk admin
export async function getStudentInformation() {
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data || [];
}

// Mengunggah file ke Supabase Storage
export async function uploadStudentInfoFile(file) {
  if (!file) return null;

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath = `${FOLDER}/${Date.now()}-${safeName}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, file);

  if (error) throw error;

  const { data } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(filePath);

  return {
    file_url: data.publicUrl,
    file_name: file.name
  };
}

// Menambahkan informasi baru
export async function addStudentInformation(data) {
  const { data: result, error } = await supabase
    .from(TABLE)
    .insert(data)
    .select()
    .single();

  if (error) throw error;

  return result;
}

// Memperbarui informasi
export async function updateStudentInformation(id, data) {
  const { data: result, error } = await supabase
    .from(TABLE)
    .update({
      ...data,
      updated_at: new Date().toISOString()
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return result;
}

// Menghapus informasi
export async function deleteStudentInformation(id) {
  const { error } = await supabase
    .from(TABLE)
    .delete()
    .eq("id", id);

  if (error) throw error;
}