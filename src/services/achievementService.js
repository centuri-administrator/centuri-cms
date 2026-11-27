
import { supabase } from "../supabase.js";

// Mengambil seluruh data prestasi untuk Admin
export async function getAllAchievements() {
  const { data, error } = await supabase
    .from("achievements")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

// Mengambil prestasi yang sudah diterbitkan untuk website
export async function getPublishedAchievements() {
  const { data, error } = await supabase
    .from("achievements")
    .select("*")
    .eq("status", "Terbit")
    .order("year", { ascending: false });

  if (error) throw error;
  return data || [];
}

// Menambahkan prestasi
export async function addAchievement(achievement) {
  const { data, error } = await supabase
    .from("achievements")
    .insert([achievement])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Memperbarui prestasi
export async function updateAchievement(id, achievement) {
  const { data, error } = await supabase
    .from("achievements")
    .update({
      ...achievement,
      updated_at: new Date().toISOString()
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Menghapus data prestasi
export async function deleteAchievement(id) {
  const { error } = await supabase
    .from("achievements")
    .delete()
    .eq("id", id);

  if (error) throw error;
}

// Mengunggah foto prestasi ke Storage
export async function uploadAchievementPhoto(file) {
  const extension = file.name.split(".").pop().toLowerCase();
  const fileName = `${crypto.randomUUID()}.${extension}`;
  const filePath = `achievements/${fileName}`;

  const { error } = await supabase.storage
    .from("centuri-images")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from("centuri-images")
    .getPublicUrl(filePath);

  return data.publicUrl;
}

// Menghapus foto prestasi dari Storage
export async function deleteAchievementPhoto(photoUrl) {
  if (!photoUrl) return;

  const marker = "/storage/v1/object/public/centuri-images/";
  const position = photoUrl.indexOf(marker);

  if (position === -1) {
    console.error("URL foto prestasi tidak dikenali:", photoUrl);
    return;
  }

  const filePath = photoUrl.substring(position + marker.length);

  const { error } = await supabase.storage
    .from("centuri-images")
    .remove([filePath]);

  if (error) throw error;
}
