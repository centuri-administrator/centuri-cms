
import { supabase } from "../supabase.js";

// Mengambil seluruh karya untuk admin
export async function getAllShowcaseWorks() {
  const { data, error } = await supabase
    .from("showcase_works")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

// Mengambil karya yang sudah diterbitkan untuk publik
export async function getPublishedShowcaseWorks() {
  const { data, error } = await supabase
    .from("showcase_works")
    .select("*")
    .eq("status", "Terbit")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

// Menambahkan karya baru
export async function addShowcaseWork(item) {
  const { data, error } = await supabase
    .from("showcase_works")
    .insert([item])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Memperbarui karya
export async function updateShowcaseWork(id, item) {
  const { data, error } = await supabase
    .from("showcase_works")
    .update({
      ...item,
      updated_at: new Date().toISOString()
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Menghapus karya
export async function deleteShowcaseWork(id) {
  const { error } = await supabase
    .from("showcase_works")
    .delete()
    .eq("id", id);

  if (error) throw error;
}

// Mengunggah file karya
export async function uploadShowcaseFile(file) {
  const extension = file.name.split(".").pop().toLowerCase();
  const fileName = `${crypto.randomUUID()}.${extension}`;
  const filePath = `showcase/${fileName}`;

  const { error } = await supabase.storage
    .from("centuri-showcase")
    .upload(filePath, file);

  if (error) throw error;

  const { data } = supabase.storage
    .from("centuri-showcase")
    .getPublicUrl(filePath);

  return {
    filePath,
    publicUrl: data.publicUrl
  };
}

// Menghapus file karya
export async function deleteShowcaseFile(filePath) {
  if (!filePath) return;

  const { error } = await supabase.storage
    .from("centuri-showcase")
    .remove([filePath]);

  if (error) throw error;
}
