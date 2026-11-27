
import {
  checkAdminSession,
  loginAdmin,
  logoutAdmin
} from "./auth.js";

const app = document.querySelector("#admin-app");

function showLogin(message = "") {
  app.innerHTML = `
    <div style="
      min-height:100vh;
      display:flex;
      align-items:center;
      justify-content:center;
      background:#f3f6fb;
      font-family:Arial,sans-serif;
      padding:20px;
      box-sizing:border-box;
    ">
      <form id="admin-login-form" style="
        width:100%;
        max-width:390px;
        background:white;
        padding:35px;
        border-radius:14px;
        box-shadow:0 8px 30px rgba(0,0,0,.08);
        box-sizing:border-box;
      ">
        <div style="text-align:center;margin-bottom:28px">
          <h2 style="margin:0;color:#173b70">CENTURI CMS</h2>
          <p style="color:#718096;font-size:13px">
            SD Negeri Turi 1 Panekan
          </p>
          <h3 style="color:#26364b">Login Administrator</h3>
        </div>

        <label style="display:block;margin-bottom:7px">Email</label>
        <input
          type="email"
          id="admin-email"
          autocomplete="username"
          required
          style="width:100%;padding:12px;border:1px solid #d5dce5;border-radius:7px;box-sizing:border-box;margin-bottom:18px"
        >

        <label style="display:block;margin-bottom:7px">Password</label>
        <input
          type="password"
          id="admin-password"
          autocomplete="current-password"
          required
          style="width:100%;padding:12px;border:1px solid #d5dce5;border-radius:7px;box-sizing:border-box;margin-bottom:18px"
        >

        <p id="login-message" style="color:#dc2626;font-size:13px">
          ${message}
        </p>

        <button type="submit" style="
          width:100%;
          padding:13px;
          border:0;
          border-radius:7px;
          background:#173b70;
          color:white;
          font-weight:bold;
          cursor:pointer;
        ">
          Masuk ke Dashboard
        </button>
      </form>
    </div>
  `;

  document
    .querySelector("#admin-login-form")
    .addEventListener("submit", async (event) => {
      event.preventDefault();

      const email = document.querySelector("#admin-email").value;
      const password = document.querySelector("#admin-password").value;
      const button = event.currentTarget.querySelector("button");
      const message = document.querySelector("#login-message");

      button.disabled = true;
      button.textContent = "Memeriksa...";
      message.textContent = "";

      const result = await loginAdmin(email, password);

      if (!result.success) {
        message.textContent = "Login gagal. Periksa email dan password.";
        button.disabled = false;
        button.textContent = "Masuk ke Dashboard";
        return;
      }

      await loadDashboard();
    });
}


async function loadDashboard() {
  app.innerHTML = "";
  await import("./admin.js");

  const topbar = document.querySelector(".topbar-right");

  if (!topbar) {
    console.error("Area topbar tidak ditemukan.");
    return;
  }

  if (document.querySelector("#admin-logout")) return;

  const logoutButton = document.createElement("button");
  logoutButton.id = "admin-logout";
  logoutButton.textContent = "Logout";

  logoutButton.style.cssText = `
    margin-left:18px;
    padding:8px 16px;
    border:0;
    border-radius:6px;
    background:#dc3545;
    color:white;
    cursor:pointer;
    font-weight:bold;
  `;

  topbar.appendChild(logoutButton);

  logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    logoutButton.textContent = "Keluar...";

    const success = await logoutAdmin();

    if (success) {
      showLogin();
    } else {
      logoutButton.disabled = false;
      logoutButton.textContent = "Logout";
      alert("Gagal keluar. Silakan coba kembali.");
    }
  });
}


async function start() {
  const isLoggedIn = await checkAdminSession();

  if (isLoggedIn) {
    await loadDashboard();
  } else {
    showLogin();
  }
}

start();
