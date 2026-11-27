import { supabase } from "../supabase.js";

// Mengambil seluruh data galeri untuk admin
export async function getAllGalleryItems() {
  const { data, error } = await supabase
    .from("gallery_items")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

// Mengambil galeri yang sudah diterbitkan untuk publik
export async function getPublishedGalleryItems() {
  const { data, error } = await supabase
    .from("gallery_items")
    .select("*")
    .eq("status", "Terbit")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

// Menambahkan data galeri
export async function addGalleryItem(item) {
  const { data, error } = await supabase
    .from("gallery_items")
    .insert([item])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Menghapus data galeri
export async function deleteGalleryItem(id) {
  const { error } = await supabase
    .from("gallery_items")
    .delete()
    .eq("id", id);

  if (error) throw error;
}

// Mengunggah foto ke Supabase Storage
export async function uploadGalleryImage(file) {
  const extension = file.name.split(".").pop();
  const fileName = `${crypto.randomUUID()}.${extension}`;
  const filePath = `gallery/${fileName}`;

  const { error } = await supabase.storage
    .from("centuri-images")
    .upload(filePath, file);

  if (error) throw error;

  const { data } = supabase.storage
    .from("centuri-images")
    .getPublicUrl(filePath);

  return data.publicUrl;
}

// Menghapus foto dari Supabase Storage
export async function deleteGalleryImage(imageUrl) {
  if (!imageUrl) return;

  const marker = "/storage/v1/object/public/centuri-images/";
  const position = imageUrl.indexOf(marker);

  if (position === -1) {
    console.error("URL foto tidak dikenali:", imageUrl);
    return;
  }

  const filePath = imageUrl.substring(position + marker.length);

  console.log("Mencoba menghapus foto:", filePath);

  const { data, error } = await supabase.storage
    .from("centuri-images")
    .remove([filePath]);

  if (error) {
    console.error("GAGAL MENGHAPUS FOTO STORAGE:", error);
    throw error;
  }

  console.log("Hasil penghapusan Storage:", data);
}