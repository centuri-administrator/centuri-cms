import { getPPDBSettings } from "./services/ppdbService.js";
import { submitPPDBRegistration } from "./services/registrationService.js";
document.addEventListener("DOMContentLoaded", async () => {
    // Pastikan halaman PPDB dibuka dari posisi paling atas
  window.scrollTo(0, 0);
  let ppdbData = {};

try {
  const savedPPDB = await getPPDBSettings();

  if (savedPPDB) {
    ppdbData = {
      year: savedPPDB.academic_year || "",
      status: savedPPDB.status || "",
      startDate: savedPPDB.start_date || "",
      endDate: savedPPDB.end_date || "",
      quota: savedPPDB.quota ?? "",
      requirements: savedPPDB.requirements || "",
      procedure: savedPPDB.procedure_text || "",
      description: savedPPDB.description || "",
      illustration: savedPPDB.illustration_url || ""
    };
  } else {
    ppdbData = JSON.parse(
      localStorage.getItem("centuri_ppdb") || "{}"
    );
  }
} catch (error) {
  console.error("Gagal mengambil data PPDB dari Supabase:", error);

  ppdbData = JSON.parse(
    localStorage.getItem("centuri_ppdb") || "{}"
  );
}
// MENAMPILKAN ILUSTRASI BANNER PPDB DARI ADMIN
const bannerIllustration = document.querySelector(
  "#ppdb-banner-illustration"
);

if (bannerIllustration) {
  if (ppdbData.illustration) {
    bannerIllustration.src = ppdbData.illustration;
    bannerIllustration.style.display = "block";
  } else {
    bannerIllustration.style.display = "none";
  }
}
  const yearElement = document.querySelector("#ppdb-year");
  const statusElement = document.querySelector("#ppdb-status");
  const descriptionElement = document.querySelector(
    "#ppdb-status-description"
  );

  if (yearElement) {
    yearElement.textContent = ppdbData.year || "Belum ditentukan";
  }

  if (statusElement) {
    statusElement.textContent = ppdbData.status || "Belum diumumkan";
  }

  if (descriptionElement) {
    const status = (ppdbData.status || "").toLowerCase();

    if (status.includes("buka")) {
      descriptionElement.textContent =
        "Pendaftaran peserta didik baru sedang dibuka.";
    } else if (status.includes("tutup")) {
      descriptionElement.textContent =
        "Pendaftaran peserta didik baru telah ditutup.";
    } else {
      descriptionElement.textContent =
        "Pantau informasi terbaru melalui halaman ini.";
    }
  }

  // INFORMASI JADWAL PENDAFTARAN
  const scheduleElement = document.querySelector("#ppdb-schedule");
  const scheduleDescription = document.querySelector(
    "#ppdb-schedule-description"
  );

  if (scheduleElement) {
    const startDate = ppdbData.startDate;
    const endDate = ppdbData.endDate;

    if (startDate && endDate) {
      const formatDate = date => {
        return new Date(date + "T00:00:00").toLocaleDateString(
          "id-ID",
          {
            day: "numeric",
            month: "long",
            year: "numeric"
          }
        );
      };

      scheduleElement.textContent =
        formatDate(startDate) + " – " + formatDate(endDate);
    } else {
      scheduleElement.textContent = "Belum Ditentukan";
    }
  }

  if (scheduleDescription) {
    scheduleDescription.textContent =
      "Periode pendaftaran peserta didik baru.";
  }

  // INFORMASI KUOTA
  const quotaElement = document.querySelector("#ppdb-quota");

  if (quotaElement) {
    quotaElement.textContent =
      ppdbData.quota !== undefined && ppdbData.quota !== ""
        ? ppdbData.quota + " Peserta Didik"
        : "Belum Ditentukan";
  }

  // PERSYARATAN PENDAFTARAN
  const requirementsList = document.querySelector(
    "#ppdb-requirements-list"
  );

  if (requirementsList) {
    requirementsList.innerHTML = "";

    const requirements = (ppdbData.requirements || "")
      .split("\n")
      .map(item => item.trim())
      .filter(item => item !== "");

    if (requirements.length > 0) {
      requirements.forEach((item, index) => {
        const card = document.createElement("div");
        card.className = "ppdb-requirement-card";

        const number = document.createElement("span");
        number.className = "ppdb-requirement-number";
        number.textContent = String(index + 1).padStart(2, "0");

        const content = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = "Persyaratan " + (index + 1);

        const description = document.createElement("p");
        description.textContent = item;

        content.append(title, description);
        card.append(number, content);
        requirementsList.appendChild(card);
      });
    } else {
      requirementsList.textContent =
        "Informasi persyaratan pendaftaran belum tersedia.";
    }
  }

  // ALUR PENDAFTARAN
  const procedureList = document.querySelector(
    "#ppdb-procedure-list"
  );

  if (procedureList) {
    procedureList.innerHTML = "";

    const procedures = (ppdbData.procedure || "")
      .split("\n")
      .map(item => item.trim())
      .filter(item => item !== "");

    if (procedures.length > 0) {
      procedures.forEach((item, index) => {
        const card = document.createElement("div");
        card.className = "ppdb-process-card";

        const number = document.createElement("span");
        number.className = "ppdb-process-number";
        number.textContent = String(index + 1).padStart(2, "0");

        const title = document.createElement("h3");
        title.textContent = "Tahap " + (index + 1);

        const description = document.createElement("p");
        description.textContent = item;

        card.append(number, title, description);
        procedureList.appendChild(card);
      });
    } else {
      procedureList.textContent =
        "Informasi alur pendaftaran belum tersedia.";
    }
  }

  
  // INFORMASI TAMBAHAN - BENEFIT CARDS
  const additionalDescription = document.querySelector(
    "#ppdb-additional-description"
  );

  const additionalSection = document.querySelector(
    "#ppdb-additional-section"
  );

  if (additionalDescription && additionalSection) {
    const benefits = (ppdbData.description || "")
      .split("\n")
      .map(item => item.trim())
      .filter(item => item !== "");

    additionalDescription.innerHTML = "";

    if (benefits.length > 0) {
      benefits.forEach(item => {
        const card = document.createElement("div");
        card.className = "ppdb-benefit-item";

        const icon = document.createElement("span");
        icon.className = "ppdb-benefit-check";
        icon.textContent = "✓";

        const text = document.createElement("span");
        text.className = "ppdb-benefit-item-text";
        text.textContent = item;

        card.append(icon, text);
        additionalDescription.appendChild(card);
      });

      additionalSection.style.display = "";
    } else {
      
      additionalSection.style.display = "none";
    }
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const registrationForm = document.querySelector("#ppdb-registration-form");
  const registrationMessage = document.querySelector("#ppdb-registration-message");

  if (!registrationForm) return;

  registrationForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const submitButton = registrationForm.querySelector('button[type="submit"]');
    const formData = new FormData(registrationForm);

    const data = {
      studentName: formData.get("studentName").trim(),
      birthPlace: formData.get("birthPlace").trim(),
      birthDate: formData.get("birthDate"),
      gender: formData.get("gender"),
      address: formData.get("address").trim(),
     fatherName: formData.get("fatherName").trim(),
motherName: formData.get("motherName").trim(),
parentWhatsapp: formData.get("parentWhatsapp").trim(),
guardianName: formData.get("guardianName").trim(),
guardianRelationship: formData.get("guardianRelationship").trim(),
originSchool: formData.get("originSchool").trim(),
kkFile: formData.get("kkFile"),
birthCertificateFile: formData.get("birthCertificateFile"),      
parentConsent: formData.get("parentConsent") === "on"
    };

    submitButton.disabled = true;
    submitButton.textContent = "Mengirim...";
    registrationMessage.textContent = "";

    try {
      const result = await submitPPDBRegistration(data);

      registrationMessage.textContent =
        `Pendaftaran berhasil! Nomor pendaftaran Anda: ${result.registration_number}`;

      registrationForm.reset();
    } catch (error) {
      console.error(
  "DETAIL ERROR PPDB:",
  JSON.stringify(error, null, 2)
);
      registrationMessage.textContent =
        "Pendaftaran belum berhasil dikirim. Silakan coba kembali.";
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Kirim Pendaftaran";
    }
  });
});



