
import { supabase } from "../supabase.js";

// Mengambil pengaturan website
export async function getWebsiteSettings() {
  const { data, error } = await supabase
    .from("school_profile")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error) throw error;

  return data;
}

// Menyimpan kontak dan media sosial
export async function saveWebsiteSettings(settings) {
  const { data, error } = await supabase
    .from("school_profile")
    .update({
      school_address: settings.address,
      school_phone: settings.phone,
      school_email: settings.email,
      facebook_url: settings.facebook,
      instagram_url: settings.instagram,
      youtube_url: settings.youtube
    })
    .eq("id", 1)
    .select()
    .maybeSingle();

  if (error) throw error;

  return data;
}

// Mengunggah gambar beranda
export async function uploadHeroImage(file) {
  const extension = file.name.split(".").pop();
  const fileName = `${Date.now()}.${extension}`;
  const filePath = `hero/${fileName}`;

  const { data, error } = await supabase.storage
    .from("centuri-images")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false
    });

  if (error) throw error;

  const { data: urlData } = supabase.storage
    .from("centuri-images")
    .getPublicUrl(data.path);

  return urlData.publicUrl;
}

// Menyimpan URL gambar beranda
export async function saveHeroImage(imageUrl) {
  const { data, error } = await supabase
    .from("school_profile")
    .update({ hero_image: imageUrl })
    .eq("id", 1)
    .select()
    .maybeSingle();

  if (error) throw error;

  return data;
}
