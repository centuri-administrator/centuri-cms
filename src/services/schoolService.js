
import { supabase } from "../supabase.js";

// Mengambil data profil sekolah
export async function getSchoolProfile() {
  const { data, error } = await supabase
    .from("school_profile")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("Gagal mengambil profil sekolah:", error);
    return null;
  }

  return data;
}

// Menyimpan data profil sekolah ke Supabase
export async function saveSchoolProfile(profile, images = {}) {
  const payload = {
    school_name: profile.schoolName,
    npsn: profile.npsn,
    school_address: profile.address,
    profile_title: profile.profileTitle,
    profile_description: profile.profileDescription,
    school_history: profile.history,
    school_vision: profile.vision,
    school_mission: profile.mission,
    principal_name: profile.principalName,
    principal_position: profile.principalPosition,
    principal_welcome: profile.welcome,
    ...(images.profilePhoto
      ? { profile_photo: images.profilePhoto }
      : {}),
    ...(images.principalPhoto
      ? { principal_photo: images.principalPhoto }
      : {}),
  };

  const { data: existing, error: checkError } = await supabase
    .from("school_profile")
    .select("id")
    .limit(1)
    .maybeSingle();

  if (checkError) {
    return { success: false, message: checkError.message };
  }

  let result;

  if (existing) {
    result = await supabase
      .from("school_profile")
      .update(payload)
      .eq("id", existing.id)
      .select()
      .maybeSingle();
  } else {
    result = await supabase
      .from("school_profile")
      .insert(payload)
      .select()
      .single();
  }

  if (result.error || !result.data) {
    console.error("Gagal menyimpan profil:", result.error);

    return {
      success: false,
      message: result.error?.message || "Data tidak berhasil disimpan.",
    };
  }

  return {
    success: true,
    data: result.data,
  };
}

// Mengunggah foto profil dan kepala sekolah
export async function uploadSchoolImage(file, folder) {
  const fileExt = file.name.split(".").pop();
  const fileName = `${Date.now()}.${fileExt}`;
  const filePath = `${folder}/${fileName}`;

  const { data, error } = await supabase.storage
    .from("centuri-images")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    console.error("Gagal mengunggah foto:", error);
    return {
      success: false,
      message: error.message,
    };
  }

  const { data: publicUrlData } = supabase.storage
    .from("centuri-images")
    .getPublicUrl(data.path);

  return {
    success: true,
    url: publicUrlData.publicUrl,
  };
}
