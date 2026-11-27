
import { supabase } from "../supabase.js";

const TABLE = "ppdb_settings";
const BUCKET = "centuri-images";

// Mengambil pengaturan PPDB
export async function getPPDBSettings() {
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error) throw error;

  return data;
}

// Menyimpan pengaturan PPDB
export async function savePPDBSettings(settings) {
  const { data, error } = await supabase
    .from(TABLE)
    .upsert({
      id: 1,
      academic_year: settings.year,
      status: settings.status,
      start_date: settings.startDate || null,
      end_date: settings.endDate || null,
      quota: Number(settings.quota) || 0,
      requirements: settings.requirements,
      procedure_text: settings.procedure,
      description: settings.description,
      illustration_url: settings.illustration || "",
      updated_at: new Date().toISOString()
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Mengunggah ilustrasi PPDB
export async function uploadPPDBIllustration(file) {
  const extension = file.name.split(".").pop();
  const filePath = `ppdb/${Date.now()}.${extension}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, file, {
      upsert: false,
      contentType: file.type
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(filePath);

  return data.publicUrl;
}
