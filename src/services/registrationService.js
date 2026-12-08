
import { supabase } from "../supabase.js";

export async function submitPPDBRegistration(data) {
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
    p_guardian_relationship: data.guardianRelationship || null
  }
);

  if (error) throw error;

  return {
    registration_number: registrationNumber
  };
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
