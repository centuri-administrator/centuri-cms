import { supabase } from "../supabase";

// Mengambil seluruh kegiatan untuk Admin
export async function getAllExtracurriculars() {
  const { data, error } = await supabase
    .from("extracurriculars")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

// Mengambil kegiatan yang sudah diterbitkan untuk website
export async function getPublishedExtracurriculars() {
  const { data, error } = await supabase
    .from("extracurriculars")
    .select("*")
    .eq("status", "Terbit")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

// Menambahkan kegiatan
export async function addExtracurricular(activity) {
  const { data, error } = await supabase
    .from("extracurriculars")
    .insert([activity])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Mengubah kegiatan
export async function updateExtracurricular(id, activity) {
  const { data, error } = await supabase
    .from("extracurriculars")
    .update({
      ...activity,
      updated_at: new Date().toISOString()
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Menghapus kegiatan
export async function deleteExtracurricular(id) {
  const { error } = await supabase
    .from("extracurriculars")
    .delete()
    .eq("id", id);

  if (error) throw error;
}