import { supabase } from "../supabase";

// Mengambil seluruh data guru dan tendik untuk Admin
export async function getAllTeachers() {
  const { data, error } = await supabase
    .from("teachers")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

// Mengambil guru dan tendik yang sudah diterbitkan
export async function getPublishedTeachers() {
  const { data, error } = await supabase
    .from("teachers")
    .select("*")
    .eq("status", "Terbit")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

// Menambahkan data guru dan tendik
export async function addTeacher(teacher) {
  const { data, error } = await supabase
    .from("teachers")
    .insert([teacher])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Mengubah data guru dan tendik
export async function updateTeacher(id, teacher) {
  const { data, error } = await supabase
    .from("teachers")
    .update({
      ...teacher,
      updated_at: new Date().toISOString()
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Menghapus data guru dan tendik
export async function deleteTeacher(id) {
  const { error } = await supabase
    .from("teachers")
    .delete()
    .eq("id", id);

  if (error) throw error;
}

// Mengunggah foto guru dan tendik
export async function uploadTeacherPhoto(file) {
  const fileExt = file.name.split(".").pop();
  const fileName = `${crypto.randomUUID()}.${fileExt}`;
  const filePath = `teachers/${fileName}`;

  const { error } = await supabase.storage
    .from("centuri-images")
    .upload(filePath, file);

  if (error) throw error;

  const { data } = supabase.storage
    .from("centuri-images")
    .getPublicUrl(filePath);

  return data.publicUrl;
}

// Menghapus foto guru dan tendik dari Storage
export async function deleteTeacherPhoto(photoUrl) {
  if (!photoUrl) return;

  const marker = "/storage/v1/object/public/centuri-images/";
  const position = photoUrl.indexOf(marker);

  if (position === -1) return;

  const filePath = photoUrl.substring(
    position + marker.length
  );

  const { error } = await supabase.storage
    .from("centuri-images")
    .remove([filePath]);

  if (error) throw error;
}