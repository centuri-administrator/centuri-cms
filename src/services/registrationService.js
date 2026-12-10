
import { supabase } from "../supabase.js";

export async function submitPPDBRegistration(data) {
  const bucket = supabase.storage.from("ppdb-documents");

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf"
  ];

  const maxSize = 2 * 1024 * 1024;

  const files = [
    { file: data.kkFile, prefix: "kk" },
    {
      file: data.birthCertificateFile,
      prefix: "akta"
    }
  ];

  for (const item of files) {
    if (!item.file || item.file.size === 0) {
      throw new Error("Dokumen KK dan Akta Kelahiran wajib diisi.");
    }

    if (!allowedTypes.includes(item.file.type)) {
      throw new Error("Format dokumen tidak didukung.");
    }

    if (item.file.size > maxSize) {
      throw new Error("Ukuran setiap dokumen maksimal 2 MB.");
    }
  }

  const uploadedPaths = [];

  try {
    const paths = {};

    for (const item of files) {
      const extension = item.file.name.split(".").pop().toLowerCase();
      const path = `registrations/${crypto.randomUUID()}_${item.prefix}.${extension}`;

      const { error } = await bucket.upload(path, item.file, {
        contentType: item.file.type,
        upsert: false
      });

      if (error) throw error;

      uploadedPaths.push(path);

      if (item.prefix === "kk") {
        paths.kk = path;
      } else {
        paths.akta = path;
      }
    }

    const { data: registrationNumber, error } = await supabase.rpc(
      "submit_ppdb_registration",
      {
        p_student_name: data.studentName,
        p_birth_place: data.birthPlace,
        p_birth_date: data.birthDate,
        p_gender: data.gender,
        p_address: data.address,
        p_parent_guardian_name: data.guardianName || data.fatherName,
        p_parent_whatsapp: data.parentWhatsapp,
        p_origin_school: data.originSchool || null,
        p_parent_consent: data.parentConsent,
        p_father_name: data.fatherName,
        p_mother_name: data.motherName,
        p_guardian_name: data.guardianName || null,
        p_guardian_relationship: data.guardianRelationship || null,
        p_kk_file_path: paths.kk,
        p_birth_certificate_file_path: paths.akta
      }
    );

    if (error) throw error;

    return {
      registration_number: registrationNumber
    };

  } catch (error) {
    if (uploadedPaths.length > 0) {
      const { error: cleanupError } = await bucket.remove(uploadedPaths);

      if (cleanupError) {
        console.error("Gagal membersihkan file sementara:", cleanupError);
      }
    }

    throw error;
  }
}

export async function getPPDBRegistrations() {
  const { data, error } = await supabase
    .from("ppdb_registrations")
    .select("*")
    .order("submitted_at", { ascending: false });

  if (error) throw error;

  return data;
}

export async function updatePPDBRegistrationStatus(id, status) {
  const { error } = await supabase
    .from("ppdb_registrations")
    .update({ status })
    .eq("id", id);

  if (error) throw error;
}

export async function deletePPDBRegistration(id) {
  const { error } = await supabase
    .from("ppdb_registrations")
    .delete()
    .eq("id", id);

  if (error) throw error;
}

export async function getPPDBDocumentUrl(filePath) {
  if (!filePath) {
    throw new Error("Dokumen belum tersedia.");
  }

  const { data, error } = await supabase.storage
    .from("ppdb-documents")
    .createSignedUrl(filePath, 300);

  if (error) throw error;

  return data.signedUrl;
}
