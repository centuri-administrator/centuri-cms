
import { supabase } from "../supabase.js";

// Mengambil seluruh program untuk Admin
export async function getAllPrograms() {
  const { data, error } = await supabase
    .from("school_programs")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Gagal mengambil program:", error);
    throw error;
  }

  return data;
}

// Mengambil program yang sudah diterbitkan untuk publik
export async function getPublishedPrograms() {
  const { data, error } = await supabase
    .from("school_programs")
    .select("*")
    .eq("status", "Terbit")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Gagal mengambil program publik:", error);
    throw error;
  }

  return data;
}

// Menambahkan program baru
export async function addProgram(program) {
  const { data, error } = await supabase
    .from("school_programs")
    .insert([program])
    .select()
    .single();

  if (error) {
    console.error("Gagal menambahkan program:", error);
    throw error;
  }

  return data;
}

// Memperbarui program
export async function updateProgram(id, program) {
  const { data, error } = await supabase
    .from("school_programs")
    .update({
      ...program,
      updated_at: new Date().toISOString()
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Gagal memperbarui program:", error);
    throw error;
  }

  return data;
}

// Menghapus program
export async function deleteProgram(id) {
  const { error } = await supabase
    .from("school_programs")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Gagal menghapus program:", error);
    throw error;
  }

  return true;
}

// Mengunggah foto program ke Supabase Storage
export async function uploadProgramImage(file, fileName) {
  const { data, error } = await supabase.storage
    .from("centuri-images")
    .upload(`programs/${fileName}`, file, {
      contentType: file.type,
      upsert: true
    });

  if (error) {
    console.error("Gagal mengunggah foto program:", error);
    throw error;
  }

  const { data: publicData } = supabase.storage
    .from("centuri-images")
    .getPublicUrl(data.path);

  return publicData.publicUrl;
}

// Menghapus foto program dari Supabase Storage
export async function deleteProgramImages(imageUrls) {
  const paths = imageUrls
    .filter(Boolean)
    .map(url => {
      const marker = "/storage/v1/object/public/centuri-images/";
      const index = url.indexOf(marker);

      if (index === -1) return null;

      return decodeURIComponent(
        url.substring(index + marker.length)
      );
    })
    .filter(path => path && path.startsWith("programs/"));

  if (paths.length === 0) return true;

  const { error } = await supabase.storage
    .from("centuri-images")
    .remove(paths);

  if (error) {
    console.error("Gagal menghapus foto program:", error);
    throw error;
  }

  return true;
}
