/* Login dhe Register: Show/Hide Password dhe validimi */

/* ----- Show / Hide Password ----- */
document.querySelectorAll(".toggle-password").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.target);
    const hidden = input.type === "password";
    input.type = hidden ? "text" : "password";
    button.textContent = hidden ? "Fshih" : "Shfaq";
    button.setAttribute("aria-pressed", hidden);
  });
});

function showMessage(form, text, type) {
  const box = form.querySelector(".form-message");
  box.textContent = text;
  box.className = "form-message " + type;
}

/* ----- Hyrja ----- */
const loginForm = document.getElementById("login-form");
if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (loginForm.password.value.length < 6) {
      showMessage(loginForm, "Fjalëkalimi duhet të ketë të paktën 6 karaktere.", "error");
      return;
    }
    showMessage(loginForm, "Hyrja u krye me sukses!", "success");
  });
}

/* ----- Regjistrimi ----- */
const registerForm = document.getElementById("register-form");
if (registerForm) {
  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = registerForm;
    if (f.password.value.length < 6) {
      showMessage(f, "Fjalëkalimi duhet të ketë të paktën 6 karaktere.", "error");
    } else if (f.password.value !== f.confirm.value) {
      showMessage(f, "Fjalëkalimet nuk përputhen.", "error");
    } else if (!f.terms.checked) {
      showMessage(f, "Duhet të pranoni kushtet e përdorimit.", "error");
    } else {
      showMessage(f, "Llogaria u krijua me sukses!", "success");
      f.reset();
    }
  });
}
