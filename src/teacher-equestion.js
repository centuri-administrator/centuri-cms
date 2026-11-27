import { supabase } from "./supabase.js";

const app = document.querySelector("#teacher-equestion");

async function loadTeacherEQuestion() {
    function scrollToTeacherSection(selector) {
  const target = document.querySelector(selector);

  if (target) {
    setTimeout(() => {
      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 100);
  }
}
function clearOtherTeacherPanels(activeSelector) {
  [
    "#teacher-exam-form-container",
    "#teacher-question-manager",
    "#teacher-results-container"
  ].forEach(selector => {
    if (selector !== activeSelector) {
      document.querySelector(selector).innerHTML = "";
    }
  });
}
  try {
    // Memastikan guru sudah login
    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      window.location.href = "/teacher-login.html";
      return;
    }

    // Mengambil profil guru
    const { data: teacher, error: teacherError } =
      await supabase
        .from("teacher_profiles")
        .select("*")
        .eq("user_id", authData.user.id)
        .single();

    if (teacherError) throw teacherError;

    if (!teacher || !teacher.is_active) {
      await supabase.auth.signOut();
      window.location.href = "/teacher-login.html";
      return;
    }

    // Mengambil ujian yang dibuat oleh guru tersebut
    const { data: exams, error: examError } =
      await supabase
        .from("equestion_exams")
        .select("*")
        .eq("teacher_id", teacher.id)
        .order("created_at", { ascending: false });

    if (examError) throw examError;

    // Menampilkan halaman
    app.innerHTML = `
      <header class="teacher-equestion-header">
        <div>
          <strong>C✳ CENTURI</strong>
          <span>E-Question · Ruang Guru</span>
        </div>
        <button id="teacher-equestion-logout">Keluar</button>
      </header>

      <main class="teacher-equestion-main">
        <section class="teacher-equestion-welcome">
          <h1>E-Question Guru</h1>
          <p>Selamat datang, ${escapeHTML(teacher.teacher_name)}.</p>
        </section>

        <section class="profile-form teacher-exam-panel">
          <div class="teacher-exam-heading">
            <div>
              <h2>Ujian Saya</h2>
              <p>Daftar ujian yang dibuat dan dikelola melalui akun Anda.</p>
            </div>

            <button id="create-teacher-exam">
              + Buat Ujian Baru
            </button>
          </div>


          <div class="article-list teacher-exam-list">
            ${
              exams.length
                ? exams.map(exam => `
                    <article class="article-card teacher-exam-item">
                      <h3>${escapeHTML(exam.title)}</h3>
                      <p>Mata Pelajaran: ${escapeHTML(exam.subject)}</p>
                      <p>Kelas: ${escapeHTML(exam.class)}</p>
                      <p>Durasi: ${exam.duration_minutes} menit</p>
                      <p>Status: ${escapeHTML(exam.status)}</p>

                      <div class="article-actions teacher-exam-actions">
                        <button
                          class="edit-teacher-exam"
                          data-exam-id="${exam.id}">
                          Edit Ujian
                        </button>

                        <button
                          class="delete-teacher-exam"
                          data-exam-id="${exam.id}">
                          Hapus Ujian
                        </button>

                        <button
                          class="manage-teacher-questions"
                          data-exam-id="${exam.id}">
                          Kelola Soal
                        </button>

                        <button
                          class="view-teacher-results"
                          data-exam-id="${exam.id}">
                          Hasil Ujian
                        </button>
                      </div>
                    </article>
                  `).join("")
                : `
                    <div class="teacher-exam-empty">
                      Belum ada ujian yang dibuat melalui akun Anda.
                    </div>
                  `
            }
          </div>
           <div id="teacher-exam-form-container"></div>
          <div id="teacher-question-manager"></div>
          <div id="teacher-results-container"></div>
        </section>
      </main>
    `;

    // Membuka formulir pembuatan ujian
    document.querySelector("#create-teacher-exam")
      .addEventListener("click", () => {
        clearOtherTeacherPanels("#teacher-exam-form-container");
        const container = document.querySelector("#teacher-exam-form-container");

        container.innerHTML = `
          <form id="teacher-exam-create-form" class="profile-form teacher-exam-item">
            <h3>Buat Ujian Baru</h3>

            <p>Judul Ujian</p>
            <input name="title" type="text" required placeholder="Contoh: Penilaian Harian Bab 1">

            <p>Mata Pelajaran</p>
            <input name="subject" type="text" required placeholder="Contoh: Pendidikan Agama Islam">

            <p>Kelas</p>
            <select name="exam_class" required>
              <option value="">Pilih Kelas</option>
              <option value="Kelas 1">Kelas 1</option>
              <option value="Kelas 2">Kelas 2</option>
              <option value="Kelas 3">Kelas 3</option>
              <option value="Kelas 4">Kelas 4</option>
              <option value="Kelas 5">Kelas 5</option>
              <option value="Kelas 6">Kelas 6</option>
              <option value="Semua Kelas">Semua Kelas</option>
            </select>

            <p>Deskripsi</p>
            <textarea name="description" placeholder="Keterangan ujian"></textarea>

            <p>Durasi (menit)</p>
            <input name="duration" type="number" min="1" value="60" required>

            <p>Status Ujian</p>
            <select name="status">
              <option value="Draft">Draft</option>
              <option value="Terbit">Terbit</option>
            </select>

            <br><br>
            <button type="submit">Simpan Ujian</button>
            <button type="button" id="cancel-teacher-exam">Batal</button>

            <p id="teacher-exam-form-message"></p>
          </form>
        `;
scrollToTeacherSection("#teacher-exam-form-container");
        const form = document.querySelector("#teacher-exam-create-form");

        document.querySelector("#cancel-teacher-exam")
          .addEventListener("click", () => {
            container.innerHTML = "";
          });

        form.addEventListener("submit", async (event) => {
          event.preventDefault();

          const message = document.querySelector("#teacher-exam-form-message");
          const submitButton = form.querySelector('button[type="submit"]');

          const examData = {
            title: form.elements.title.value.trim(),
            subject: form.elements.subject.value.trim(),
            class: form.elements.exam_class.value.trim(),
            description: form.elements.description.value.trim(),
            duration_minutes: Number(form.elements.duration.value),
            status: form.elements.status.value,
            teacher_id: teacher.id
          };

          try {
            submitButton.disabled = true;
            message.textContent = "Menyimpan ujian...";

            const { error } = await supabase
              .from("equestion_exams")
              .insert(examData);

            if (error) throw error;

            alert("Ujian berhasil dibuat!");

            await loadTeacherEQuestion();

          } catch (error) {
            console.error("Gagal membuat ujian:", error);
            message.textContent = error.message || "Ujian gagal disimpan.";
            submitButton.disabled = false;
          }
        });
      });

    document.querySelectorAll(".edit-teacher-exam")
      .forEach(button => {
        button.addEventListener("click", () => {
            clearOtherTeacherPanels("#teacher-exam-form-container");
          const examId = button.dataset.examId;
          const exam = exams.find(item => item.id === examId);

          if (!exam) return;

          const container = document.querySelector("#teacher-exam-form-container");

          container.innerHTML = `
            <form id="teacher-exam-edit-form" class="profile-form teacher-exam-item">
              <h3>Edit Ujian</h3>

              <p>Judul Ujian</p>
              <input name="title" value="${escapeHTML(exam.title)}" required>

              <p>Mata Pelajaran</p>
              <input name="subject" value="${escapeHTML(exam.subject)}" required>

              <p>Kelas</p>
              <select name="exam_class" required>
                <option value="">Pilih Kelas</option>
                <option value="Kelas 1" ${exam.class === "Kelas 1" ? "selected" : ""}>Kelas 1</option>
                <option value="Kelas 2" ${exam.class === "Kelas 2" ? "selected" : ""}>Kelas 2</option>
                <option value="Kelas 3" ${exam.class === "Kelas 3" ? "selected" : ""}>Kelas 3</option>
                <option value="Kelas 4" ${exam.class === "Kelas 4" ? "selected" : ""}>Kelas 4</option>
                <option value="Kelas 5" ${exam.class === "Kelas 5" ? "selected" : ""}>Kelas 5</option>
                <option value="Kelas 6" ${exam.class === "Kelas 6" ? "selected" : ""}>Kelas 6</option>
                <option value="Semua Kelas" ${exam.class === "Semua Kelas" ? "selected" : ""}>Semua Kelas</option>
              </select>

              <p>Deskripsi</p>
              <textarea name="description">${escapeHTML(exam.description)}</textarea>

              <p>Durasi (menit)</p>
              <input name="duration" type="number" min="1"
                value="${exam.duration_minutes}" required>

              <p>Status Ujian</p>
              <select name="status">
                <option value="Draft" ${exam.status === "Draft" ? "selected" : ""}>Draft</option>
                <option value="Terbit" ${exam.status === "Terbit" ? "selected" : ""}>Terbit</option>
              </select>

              <br><br>
              <button type="submit">Simpan Perubahan</button>
              <button type="button" id="cancel-edit-teacher-exam">Batal</button>

              <p id="teacher-edit-exam-message"></p>
            </form>
          `;
scrollToTeacherSection("#teacher-exam-form-container");
          const form = document.querySelector("#teacher-exam-edit-form");

          document.querySelector("#cancel-edit-teacher-exam")
            .addEventListener("click", () => {
              container.innerHTML = "";
            });

          form.addEventListener("submit", async event => {
            event.preventDefault();

            const message = document.querySelector("#teacher-edit-exam-message");
            const submitButton = form.querySelector('button[type="submit"]');

            try {
              submitButton.disabled = true;
              message.textContent = "Menyimpan perubahan...";

              const { error } = await supabase
                .from("equestion_exams")
                .update({
                  title: form.elements.title.value.trim(),
                  subject: form.elements.subject.value.trim(),
                  class: form.elements.exam_class.value.trim(),
                  description: form.elements.description.value.trim(),
                  duration_minutes: Number(form.elements.duration.value),
                  status: form.elements.status.value
                })
                .eq("id", examId)
                .eq("teacher_id", teacher.id);

              if (error) throw error;

              alert("Ujian berhasil diperbarui!");

              await loadTeacherEQuestion();

            } catch (error) {
              console.error("Gagal mengedit ujian:", error);
              message.textContent = error.message || "Perubahan gagal disimpan.";
              submitButton.disabled = false;
            }
          });
        });
      });
          // Menghapus ujian
    document.querySelectorAll(".delete-teacher-exam")
      .forEach(button => {
        button.addEventListener("click", async () => {
          const examId = button.dataset.examId;
          const exam = exams.find(item => item.id === examId);

          if (!exam) return;

          const confirmed = confirm(
            `Apakah Anda yakin ingin menghapus ujian "${exam.title}" beserta seluruh soalnya?`
          );

          if (!confirmed) return;

          try {
            button.disabled = true;
            button.textContent = "Menghapus...";

            const { error } = await supabase
              .from("equestion_exams")
              .delete()
              .eq("id", examId)
              .eq("teacher_id", teacher.id);

            if (error) throw error;

            alert("Ujian berhasil dihapus.");

            await loadTeacherEQuestion();

          } catch (error) {
            console.error("Gagal menghapus ujian:", error);
            alert(error.message || "Ujian gagal dihapus.");

            button.disabled = false;
            button.textContent = "Hapus Ujian";
          }
        });
      });

    
    // Menampilkan hasil ujian dalam bentuk tabel
    document.querySelectorAll(".view-teacher-results")
      .forEach(button => {
        button.addEventListener("click", async () => {
            clearOtherTeacherPanels("#teacher-results-container");
          const examId = button.dataset.examId;
          const container = document.querySelector("#teacher-results-container");
          const selectedExam = exams.find(item => item.id === examId);

          container.innerHTML = `
            <section class="profile-form teacher-exam-panel">
              <h2>Kelola E-Question</h2>
              <p>Buat ujian, susun soal pilihan ganda, dan pantau hasil siswa.</p>
              <p>Memuat hasil ujian...</p>
            </section>
          `;

          try {
            const { data: attempts, error } = await supabase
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

            const formatDate = date => {
              return date
                ? new Date(date).toLocaleString("id-ID")
                : "-";
            };

            const csvEscape = value => {
              return `"${String(value ?? "").replace(/"/g, '""')}"`;
            };

            container.innerHTML = `
              <section class="profile-form teacher-exam-panel">

                <h2>Kelola E-Question</h2>
                <p>Buat ujian, susun soal pilihan ganda, dan pantau hasil siswa.</p>

                <div class="teacher-results-title">
                  <h3>📊 Hasil Ujian Siswa</h3>
                  <h4>${escapeHTML(selectedExam?.title || "Ujian")}</h4>
                </div>

                <div class="teacher-results-toolbar">
                  <button type="button" id="back-teacher-exams">
                    ← Kembali ke Daftar Ujian
                  </button>

                  <button type="button" id="download-teacher-excel">
                    📥 Unduh Rekap Excel
                  </button>

                  <button type="button" id="print-teacher-report">
                    🖨️ Cetak Laporan PDF
                  </button>
                </div>

                <h3>Daftar Hasil Pengerjaan</h3>

                <p>Jumlah peserta: ${attempts.length} siswa</p>

                <div class="teacher-results-table-wrap">
                  <table class="teacher-results-table">
                    <thead>
                      <tr>
                        <th>No.</th>
                        <th>Nama Siswa</th>
                        <th>Kelas</th>
                        <th>Status</th>
                        <th>Nilai</th>
                        <th>Jawaban Benar</th>
                        <th>Waktu Selesai</th>
                        <th>Detail</th>
                      </tr>
                    </thead>

                    <tbody>
                      ${
                        attempts.length
                          ? attempts.map((attempt, index) => `
                              <tr>
                                <td>${index + 1}</td>
                                <td>${escapeHTML(attempt.student_name)}</td>
                                <td>${escapeHTML(attempt.student_class)}</td>
                                <td>
                                  <span class="teacher-result-status ${
                                    attempt.submitted_at ? "completed" : "pending"
                                  }">
                                    ${attempt.submitted_at ? "Selesai" : "Belum selesai"}
                                  </span>
                                </td>
                                <td>${attempt.score ?? "-"}</td>
                                <td>
                                  ${attempt.correct_count ?? 0} / ${attempt.total_questions ?? 0}
                                </td>
                                <td>${formatDate(attempt.submitted_at)}</td>
                                <td>
                                  <button
                                    type="button"
                                    class="view-teacher-answer"
                                    data-attempt-id="${attempt.id}">
                                    Lihat Detail
                                  </button>
                                </td>
                              </tr>
                            `).join("")
                          : `
                              <tr>
                                <td colspan="8" class="teacher-results-empty">
                                  Belum ada siswa yang mengikuti ujian ini.
                                </td>
                              </tr>
                            `
                      }
                    </tbody>
                  </table>
                </div>

                <div id="teacher-answer-details"></div>

              </section>
            `;
scrollToTeacherSection("#teacher-results-container");
            // Kembali ke daftar ujian
            container.querySelector("#back-teacher-exams")
              .addEventListener("click", () => {
                container.innerHTML = "";
                document.querySelector(".teacher-exam-list")
                  ?.scrollIntoView({ behavior: "smooth" });
              });

            // Unduh rekap dalam format CSV yang dapat dibuka Excel
            container.querySelector("#download-teacher-excel")
              .addEventListener("click", () => {
                const rows = [
                  [
                    "No.",
                    "Nama Siswa",
                    "Kelas",
                    "Status",
                    "Nilai",
                    "Jawaban Benar",
                    "Waktu Selesai"
                  ],
                  ...attempts.map((attempt, index) => [
                    index + 1,
                    attempt.student_name,
                    attempt.student_class,
                    attempt.submitted_at ? "Selesai" : "Belum selesai",
                    attempt.score ?? "-",
                    `${attempt.correct_count ?? 0} / ${attempt.total_questions ?? 0}`,
                    formatDate(attempt.submitted_at)
                  ])
                ];

                const csv = "\uFEFF" + rows
                  .map(row => row.map(csvEscape).join(","))
                  .join("\n");

                const blob = new Blob([csv], {
                  type: "text/csv;charset=utf-8;"
                });

                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");

                link.href = url;
                link.download = `Rekap-${selectedExam?.title || "Ujian"}.csv`;
                link.click();

                URL.revokeObjectURL(url);
              });

            // Cetak laporan atau simpan sebagai PDF
container.querySelector("#print-teacher-report")
  .addEventListener("click", () => {

    try {
      const printWindow = window.open("", "_blank");

      if (!printWindow) {
        alert("Izinkan pop-up pada browser untuk mencetak laporan.");
        return;
      }

      const rows = attempts.map((attempt, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${escapeHTML(attempt.student_name)}</td>
          <td>${escapeHTML(attempt.student_class)}</td>
          <td>${attempt.submitted_at ? "Selesai" : "Belum selesai"}</td>
          <td>${attempt.score ?? "-"}</td>
          <td>${attempt.correct_count ?? 0} / ${attempt.total_questions ?? 0}</td>
          <td>${formatDate(attempt.submitted_at)}</td>
        </tr>
      `).join("");

      printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="id">
        <head>
          <meta charset="UTF-8">
          <title>Laporan Hasil Ujian</title>

          <style>
            body {
              font-family: Arial, sans-serif;
              color: #222;
              padding: 30px;
            }

            .header {
              text-align: center;
              border-bottom: 3px double #222;
              padding-bottom: 15px;
              margin-bottom: 25px;
            }

            .header h2 {
              margin: 0 0 5px;
              font-size: 20px;
            }

            .header p {
              margin: 4px 0;
              font-size: 12px;
            }

            h3 {
              text-align: center;
              margin-bottom: 20px;
            }

            .identity {
              margin-bottom: 20px;
              line-height: 1.8;
            }

            table {
              width: 100%;
              border-collapse: collapse;
              font-size: 11px;
            }

            th, td {
              border: 1px solid #555;
              padding: 9px 7px;
              text-align: center;
            }

            th {
              background: #eaf0f8;
            }

            td:nth-child(2) {
              text-align: left;
            }

            .signature {
              width: 260px;
              margin: 55px 0 0 auto;
              text-align: center;
              line-height: 1.6;
            }

            @media print {
              body {
                padding: 0;
              }

              th {
                background: #eaf0f8 !important;
                print-color-adjust: exact;
              }

              @page {
                size: landscape;
                margin: 15mm;
              }
            }
          </style>
        </head>

        <body>
          <div class="header">
            <h2>SD NEGERI TURI 1 PANEKAN</h2>
            <p>KECAMATAN PANEKAN, KABUPATEN MAGETAN</p>
            <p>PROVINSI JAWA TIMUR</p>
          </div>

          <h3>LAPORAN HASIL UJIAN E-QUESTION</h3>

          <div class="identity">
            <strong>Nama Ujian:</strong> ${escapeHTML(selectedExam?.title || "-")}<br>
            <strong>Mata Pelajaran:</strong> ${escapeHTML(selectedExam?.subject || "-")}<br>
            <strong>Kelas:</strong> ${escapeHTML(selectedExam?.class || "-")}<br>
            <strong>Tanggal Cetak:</strong> ${new Date().toLocaleDateString("id-ID")}
          </div>

          <table>
            <thead>
              <tr>
                <th>No.</th>
                <th>Nama Siswa</th>
                <th>Kelas</th>
                <th>Status</th>
                <th>Nilai</th>
                <th>Jawaban Benar</th>
                <th>Tanggal Selesai</th>
              </tr>
            </thead>

            <tbody>
              ${rows || `
                <tr>
                  <td colspan="7">Belum ada peserta ujian.</td>
                </tr>
              `}
            </tbody>
          </table>

          <div class="signature">
            Panekan, ${new Date().toLocaleDateString("id-ID")}<br>
            Guru Mata Pelajaran,
            <br><br><br><br>
            ( ................................ )
          </div>
        </body>
        </html>
      `);

      printWindow.onload = () => {
        printWindow.focus();
        printWindow.print();
      };

      printWindow.document.close();

    } catch (error) {
      console.error("Gagal mencetak laporan:", error);
      alert("Gagal mencetak laporan: " + error.message);
    }
  });

            // Membuka detail jawaban siswa
            container.querySelectorAll(".view-teacher-answer")
              .forEach(answerButton => {
                answerButton.addEventListener("click", async () => {
                  const attemptId = answerButton.dataset.attemptId;
                  const detailContainer =
                    container.querySelector("#teacher-answer-details");

                  detailContainer.innerHTML = `
                    <section class="profile-form">
                      <p>Memuat detail jawaban...</p>
                    </section>
                  `;

                  try {
                    const { data: answers, error } = await supabase
                      .from("equestion_answers")
                      .select(`
                        selected_option,
                        is_correct,
                        awarded_points,
                        equestion_questions (
                          question_text,
                          correct_option
                        )
                      `)
                      .eq("attempt_id", attemptId);

                    if (error) throw error;

                    detailContainer.innerHTML = `
                      <section class="profile-form">
                        <h3>Detail Jawaban Siswa</h3>

                        <div class="article-list">
                          ${
                            answers.length
                              ? answers.map((answer, index) => {
                                  const question = answer.equestion_questions;

                                  return `
                                    <article class="article-card equestion-detail-card">
                                      <h4>Soal ${index + 1}</h4>
                                      <p>${escapeHTML(question?.question_text || "-")}</p>
                                      <p>Jawaban siswa: ${escapeHTML(answer.selected_option || "-")}</p>
                                      <p>Jawaban benar: ${escapeHTML(question?.correct_option || "-")}</p>
                                      <p>Status: ${answer.is_correct ? "Benar" : "Salah"}</p>
                                      <p>Poin: ${answer.awarded_points ?? 0}</p>
                                    </article>
                                  `;
                                }).join("")
                              : `
                                <article class="article-card">
                                  Belum ada detail jawaban.
                                </article>
                              `
                          }
                        </div>
                      </section>
                    `;
                  } catch (error) {
                    console.error("Gagal memuat detail jawaban:", error);

                    detailContainer.innerHTML = `
                      <section class="profile-form">
                        <p>Gagal memuat detail: ${escapeHTML(error.message)}</p>
                      </section>
                    `;
                  }
                });
              });

          } catch (error) {
            console.error("Gagal memuat hasil ujian:", error);

            container.innerHTML = `
              <section class="profile-form teacher-exam-panel">
                <h2>Hasil Ujian</h2>
                <p>Gagal memuat hasil: ${escapeHTML(error.message)}</p>
                <div id="teacher-answer-details"></div>
              </section>
            `;
          }
        });
      });

          // Mengelola soal ujian
    document.querySelectorAll(".manage-teacher-questions")
      .forEach(button => {
        button.addEventListener("click", async () => {
            clearOtherTeacherPanels("#teacher-question-manager");
          const examId = button.dataset.examId;
          const manager = document.querySelector("#teacher-question-manager");

          manager.innerHTML = `
            <section class="profile-form">
              <p>Memuat daftar soal...</p>
            </section>
          `;

          try {
            const { data: questions, error } = await supabase
              .from("equestion_questions")
              .select("*")
              .eq("exam_id", examId)
              .order("sort_order", { ascending: true });

            if (error) throw error;

            manager.innerHTML = `
              <section class="profile-form teacher-exam-panel">
                <h2>Kelola Soal</h2>
                <p>Jumlah soal: ${questions.length}</p>

                <div class="article-actions">
                  <button
                    id="add-teacher-question"
                    data-exam-id="${examId}">
                    + Tambah Soal
                  </button>
                </div>

                <div id="teacher-question-form"></div>

                <div class="article-list teacher-exam-list">
                  ${
                    questions.length
                      ? questions.map((question, index) => `
                          <article class="article-card teacher-exam-item">
                            <h3>Soal ${index + 1}</h3>
                            <p>${escapeHTML(question.question_text)}</p>
                            <p>A. ${escapeHTML(question.option_a)}</p>
                            <p>B. ${escapeHTML(question.option_b)}</p>
                            <p>C. ${escapeHTML(question.option_c)}</p>
                            <p>D. ${escapeHTML(question.option_d)}</p>
                            <p>Jawaban benar: ${escapeHTML(question.correct_option)}</p>
                            <p>Bobot nilai: ${question.points}</p>

                            <div class="article-actions">
                              <button
                                class="edit-teacher-question"
                                data-question-id="${question.id}">
                                Edit Soal
                              </button>

                              <button
                                class="delete-teacher-question"
                                data-question-id="${question.id}">
                                Hapus Soal
                              </button>
                            </div>
                          </article>
                        `).join("")
                      : `
                          <article class="article-card">
                            Belum ada soal pada ujian ini.
                          </article>
                        `
                  }
                </div>
              </section>
            `;
scrollToTeacherSection("#teacher-question-manager");
            // Mengedit soal
            manager.querySelectorAll(".edit-teacher-question")
              .forEach(editButton => {
                editButton.addEventListener("click", () => {
                  const questionId = editButton.dataset.questionId;
                  const question = questions.find(item => item.id === questionId);

                  if (!question) return;

                  const formContainer = manager.querySelector("#teacher-question-form");

                  formContainer.innerHTML = `
                    <form id="teacher-question-edit-form" class="profile-form">
                      <h3>Edit Soal</h3>

                      <p>Pertanyaan</p>
                      <textarea name="question_text" required>${escapeHTML(question.question_text)}</textarea>

                      <p>Pilihan A</p>
                      <input name="option_a" value="${escapeHTML(question.option_a)}" required>

                      <p>Pilihan B</p>
                      <input name="option_b" value="${escapeHTML(question.option_b)}" required>

                      <p>Pilihan C</p>
                      <input name="option_c" value="${escapeHTML(question.option_c)}" required>

                      <p>Pilihan D</p>
                      <input name="option_d" value="${escapeHTML(question.option_d)}" required>

                      <p>Jawaban Benar</p>
                      <select name="correct_option" required>
                        <option value="A" ${question.correct_option === "A" ? "selected" : ""}>A</option>
                        <option value="B" ${question.correct_option === "B" ? "selected" : ""}>B</option>
                        <option value="C" ${question.correct_option === "C" ? "selected" : ""}>C</option>
                        <option value="D" ${question.correct_option === "D" ? "selected" : ""}>D</option>
                      </select>

                      <p>Bobot Nilai</p>
                      <input name="points" type="number" min="1" value="${question.points}" required>

                      <br><br>
                      <button type="submit">Simpan Perubahan</button>
                      <button type="button" id="cancel-edit-question">Batal</button>
                      <p id="edit-question-message"></p>
                    </form>
                  `;
scrollToTeacherSection("#teacher-question-form");
                  const form = formContainer.querySelector("#teacher-question-edit-form");

                  formContainer.querySelector("#cancel-edit-question")
                    .addEventListener("click", () => {
                      formContainer.innerHTML = "";
                    });

                  form.addEventListener("submit", async event => {
                    event.preventDefault();

                    const message = form.querySelector("#edit-question-message");
                    const submitButton = form.querySelector('button[type="submit"]');

                    try {
                      submitButton.disabled = true;
                      message.textContent = "Menyimpan perubahan...";

                      const { error } = await supabase
                        .from("equestion_questions")
                        .update({
                          question_text: form.elements.question_text.value.trim(),
                          option_a: form.elements.option_a.value.trim(),
                          option_b: form.elements.option_b.value.trim(),
                          option_c: form.elements.option_c.value.trim(),
                          option_d: form.elements.option_d.value.trim(),
                          correct_option: form.elements.correct_option.value,
                          points: Number(form.elements.points.value)
                        })
                        .eq("id", questionId)
                        .eq("exam_id", examId);

                      if (error) throw error;

                      alert("Soal berhasil diperbarui!");

                      const refreshButton = document.querySelector(
                        `.manage-teacher-questions[data-exam-id="${examId}"]`
                      );

                      refreshButton.click();

                    } catch (error) {
                      console.error("Gagal mengedit soal:", error);
                      message.textContent = error.message || "Perubahan soal gagal disimpan.";
                      submitButton.disabled = false;
                    }
                  });
                });
              });

            // Menghapus soal
            manager.querySelectorAll(".delete-teacher-question")
              .forEach(deleteButton => {
                deleteButton.addEventListener("click", async () => {
                  const questionId = deleteButton.dataset.questionId;

                  const question = questions.find(item => item.id === questionId);

                  if (!question) return;

                  const confirmed = confirm(
                    "Apakah Anda yakin ingin menghapus soal ini?"
                  );

                  if (!confirmed) return;

                  try {
                    deleteButton.disabled = true;
                    deleteButton.textContent = "Menghapus...";

                    const { error } = await supabase
                      .from("equestion_questions")
                      .delete()
                      .eq("id", questionId)
                      .eq("exam_id", examId);

                    if (error) throw error;

                    alert("Soal berhasil dihapus!");

                    const refreshButton = document.querySelector(
                      `.manage-teacher-questions[data-exam-id="${examId}"]`
                    );

                    refreshButton.click();

                  } catch (error) {
                    console.error("Gagal menghapus soal:", error);
                    alert(error.message || "Soal gagal dihapus.");

                    deleteButton.disabled = false;
                    deleteButton.textContent = "Hapus Soal";
                  }
                });
              });
                          // Membuka formulir tambah soal
            const addQuestionButton = manager.querySelector("#add-teacher-question");

            addQuestionButton.addEventListener("click", () => {
              const formContainer = manager.querySelector("#teacher-question-form");

              formContainer.innerHTML = `
                <form id="teacher-question-create-form" class="profile-form">
                  <h3>Tambah Soal Pilihan Ganda</h3>

                  <p>Pertanyaan</p>
                  <textarea name="question_text" required placeholder="Tuliskan pertanyaan..."></textarea>

                  <p>Pilihan A</p>
                  <input name="option_a" required>

                  <p>Pilihan B</p>
                  <input name="option_b" required>

                  <p>Pilihan C</p>
                  <input name="option_c" required>

                  <p>Pilihan D</p>
                  <input name="option_d" required>

                  <p>Jawaban Benar</p>
                  <select name="correct_option" required>
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                  </select>

                  <p>Bobot Nilai</p>
                  <input name="points" type="number" min="1" value="10" required>

                  <br><br>
                  <button type="submit">Simpan Soal</button>
                  <button type="button" id="cancel-teacher-question">Batal</button>

                  <p id="teacher-question-message"></p>
                </form>
              `;
scrollToTeacherSection("#teacher-question-form");
              const questionForm = formContainer.querySelector("#teacher-question-create-form");

              formContainer.querySelector("#cancel-teacher-question")
                .addEventListener("click", () => {
                  formContainer.innerHTML = "";
                });

              questionForm.addEventListener("submit", async (event) => {
                event.preventDefault();

                const message = questionForm.querySelector("#teacher-question-message");
                const submitButton = questionForm.querySelector('button[type="submit"]');

                const questionData = {
                  exam_id: examId,
                  question_text: questionForm.elements.question_text.value.trim(),
                  option_a: questionForm.elements.option_a.value.trim(),
                  option_b: questionForm.elements.option_b.value.trim(),
                  option_c: questionForm.elements.option_c.value.trim(),
                  option_d: questionForm.elements.option_d.value.trim(),
                  correct_option: questionForm.elements.correct_option.value,
                  points: Number(questionForm.elements.points.value),
                  sort_order: questions.length + 1
                };

                try {
                  submitButton.disabled = true;
                  message.textContent = "Menyimpan soal...";

                  const { error } = await supabase
                    .from("equestion_questions")
                    .insert(questionData);

                  if (error) throw error;

                  alert("Soal berhasil disimpan!");

                  button.click();

                } catch (error) {
                  console.error("Gagal menyimpan soal:", error);
                  message.textContent = error.message || "Soal gagal disimpan.";
                  submitButton.disabled = false;
                }
              });
            });

          } catch (error) {
            console.error("Gagal memuat soal:", error);

            manager.innerHTML = `
              <section class="profile-form">
                <p>Gagal memuat soal: ${escapeHTML(error.message)}</p>
              </section>
            `;
          }
        });
      });

    // Tombol keluar
    document.querySelector("#teacher-equestion-logout")
      .addEventListener("click", async () => {
        await supabase.auth.signOut();
        window.location.href = "/teacher-login.html";
      });

  } catch (error) {
    console.error("E-Question guru gagal dimuat:", error);

    app.innerHTML = `
      <main class="teacher-equestion-main">
        <h2>Halaman gagal dimuat</h2>
        <p>${escapeHTML(error.message)}</p>
        <a href="/teacher-dashboard.html">Kembali ke Dashboard Guru</a>
      </main>
    `;
  }
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

loadTeacherEQuestion();