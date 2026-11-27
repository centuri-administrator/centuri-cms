import { supabase } from "../supabase.js";

// Mengambil daftar ujian untuk kelas siswa
export async function getAvailableExams(studentClass) {
  const { data, error } = await supabase.rpc(
    "get_available_equestion_exams",
    {
      p_student_class: studentClass
    }
  );

  if (error) throw error;

  return data || [];
}

// Memulai ujian
export async function startExam(examId, studentName, studentClass) {
  const { data, error } = await supabase.rpc(
    "start_equestion_exam",
    {
      p_exam_id: examId,
      p_student_name: studentName,
      p_student_class: studentClass
    }
  );

  if (error) throw error;

  return data;
}

// Mengumpulkan jawaban dan menghitung nilai
export async function submitExam(attemptId, attemptToken, answers) {
  const { data, error } = await supabase.rpc(
    "submit_equestion_exam",
    {
      p_attempt_id: attemptId,
      p_attempt_token: attemptToken,
      p_answers: answers
    }
  );

  if (error) throw error;

  return data;
}
// Mengambil daftar ujian untuk admin
export async function getAdminExams() {
  const { data, error } = await supabase
    .from("equestion_exams")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

// Membuat ujian baru
export async function createExam(examData) {
  const { data, error } = await supabase
    .from("equestion_exams")
    .insert(examData)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Memperbarui ujian
export async function updateExam(examId, examData) {
  const { data, error } = await supabase
    .from("equestion_exams")
    .update(examData)
    .eq("id", examId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Menghapus ujian
export async function deleteExam(examId) {
  const { error } = await supabase
    .from("equestion_exams")
    .delete()
    .eq("id", examId);

  if (error) throw error;
}
// Mengambil semua soal dalam satu ujian
export async function getExamQuestions(examId) {
  const { data, error } = await supabase
    .from("equestion_questions")
    .select("*")
    .eq("exam_id", examId)
    .order("sort_order", { ascending: true });

  if (error) throw error;

  return data || [];
}

// Menambahkan soal
export async function addExamQuestion(questionData) {
  const { data, error } = await supabase
    .from("equestion_questions")
    .insert(questionData)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Memperbarui soal
export async function updateExamQuestion(questionId, questionData) {
  const { data, error } = await supabase
    .from("equestion_questions")
    .update(questionData)
    .eq("id", questionId)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Menghapus soal
export async function deleteExamQuestion(questionId) {
  const { error } = await supabase
    .from("equestion_questions")
    .delete()
    .eq("id", questionId);

  if (error) throw error;
}
// Mengambil daftar hasil ujian siswa untuk admin
export async function getExamAttempts(examId) {
  const { data, error } = await supabase
    .from("equestion_attempts")
    .select(`
      id,
      student_name,
      student_class,
      started_at,
      submitted_at,
      status,
      score,
      correct_count,
      total_questions
    `)
    .eq("exam_id", examId)
    .order("started_at", { ascending: false });

  if (error) throw error;

  return data || [];
}

// Mengambil detail jawaban siswa untuk admin
export async function getExamAttemptDetails(attemptId) {
  const { data, error } = await supabase
    .from("equestion_answers")
    .select(`
      id,
      selected_option,
      is_correct,
      awarded_points,
      question_id,
      equestion_questions (
        question_text,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_option,
        points
      )
    `)
    .eq("attempt_id", attemptId);

  if (error) throw error;

  return data || [];
}
