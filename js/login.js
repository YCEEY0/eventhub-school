import { supabase } from "./supabase-client.js";

let currentLang = localStorage.getItem("lang") || "bg";

const translations = {
  bg: {
    subtitle: "Влез, за да управляваш и да се записваш за училищни събития.",
    emailLabel: "EMAIL",
    passwordLabel: "ПАРОЛА",
    loginBtn: "Вход",
    registerBtn: "Регистрация",
    demoBtn: "Разглеждай в демо режим (без вход)",
    errEmpty: "Моля, попълни email и парола.",
    errEmail: "Моля, въведи валиден email адрес.",
    errPassword: "Паролата трябва да е поне 6 символа.",
    errInvalidLogin: "Грешен email или парола.",
    errAlreadyRegistered: "Този email вече е регистриран. Натисни „Вход“.",
    errGeneric: "Възникна грешка. Опитай отново.",
    okLogin: "Успешен вход! Пренасочване...",
    okRegister: "Успешна регистрация! Пренасочване..."
  },
  en: {
    subtitle: "Log in to manage and register for school events.",
    emailLabel: "EMAIL",
    passwordLabel: "PASSWORD",
    loginBtn: "Log in",
    registerBtn: "Sign up",
    demoBtn: "Browse in demo mode (no login)",
    errEmpty: "Please enter both email and password.",
    errEmail: "Please enter a valid email address.",
    errPassword: "Password must be at least 6 characters.",
    errInvalidLogin: "Invalid email or password.",
    errAlreadyRegistered: "This email is already registered. Click Log in.",
    errGeneric: "An error occurred. Please try again.",
    okLogin: "Logged in! Redirecting...",
    okRegister: "Account created! Redirecting..."
  }
};

const el = {
  subtitle: document.getElementById("app-subtitle"),
  lblEmail: document.getElementById("lbl-email"),
  lblPassword: document.getElementById("lbl-password"),
  emailInput: document.getElementById("email-input"),
  passwordInput: document.getElementById("password-input"),
  feedback: document.getElementById("auth-feedback"),
  form: document.getElementById("auth-form"),
  btnLogin: document.getElementById("btn-login"),
  btnRegister: document.getElementById("btn-register"),
  btnDemo: document.getElementById("btn-demo"),
  langBg: document.getElementById("lang-bg"),
  langEn: document.getElementById("lang-en")
};

function t(key) {
  return translations[currentLang]?.[key] || translations.bg[key];
}

function showFeedback(message, type) {
  el.feedback.textContent = message;
  el.feedback.className = `feedback ${type}`;
}

function clearFeedback() {
  el.feedback.textContent = "";
  el.feedback.className = "feedback hidden";
}

function applyLanguage(lang) {
  currentLang = lang;
  localStorage.setItem("lang", lang);
  document.documentElement.lang = lang;

  el.subtitle.textContent = t("subtitle");
  el.lblEmail.textContent = t("emailLabel");
  el.lblPassword.textContent = t("passwordLabel");
  el.btnLogin.textContent = t("loginBtn");
  el.btnRegister.textContent = t("registerBtn");
  el.btnDemo.textContent = t("demoBtn");

  el.langBg.classList.toggle("active", lang === "bg");
  el.langEn.classList.toggle("active", lang === "en");
}

function setButtonsDisabled(disabled) {
  el.btnLogin.disabled = disabled;
  el.btnRegister.disabled = disabled;
  el.btnDemo.disabled = disabled;
}

function validateInputs() {
  const email = el.emailInput.value.trim();
  const password = el.passwordInput.value;

  if (!email || !password) {
    showFeedback(t("errEmpty"), "error");
    return null;
  }
  if (!email.includes("@") || !email.includes(".")) {
    showFeedback(t("errEmail"), "error");
    return null;
  }
  if (password.length < 6) {
    showFeedback(t("errPassword"), "error");
    return null;
  }
  return { email, password };
}

async function handleAuth(action) {
  clearFeedback();
  const credentials = validateInputs();
  if (!credentials) return;

  setButtonsDisabled(true);

  try {
    const response =
      action === "register"
        ? await supabase.auth.signUp(credentials)
        : await supabase.auth.signInWithPassword(credentials);

    if (response.error) {
      const rawMsg = response.error.message.toLowerCase();
      let friendlyMsg = response.error.message || t("errGeneric");
      if (rawMsg.includes("invalid login")) friendlyMsg = t("errInvalidLogin");
      if (rawMsg.includes("already registered")) friendlyMsg = t("errAlreadyRegistered");
      showFeedback(friendlyMsg, "error");
      return;
    }

    localStorage.removeItem("eventhub_demo");
    showFeedback(action === "register" ? t("okRegister") : t("okLogin"), "success");

    setTimeout(() => {
      window.location.href = "events.html";
    }, 550);
  } catch (err) {
    showFeedback(t("errGeneric"), "error");
  } finally {
    setButtonsDisabled(false);
  }
}

// Събития на бутоните
el.form.addEventListener("submit", (e) => {
  e.preventDefault();
  handleAuth("login");
});

el.btnRegister.addEventListener("click", () => {
  handleAuth("register");
});

el.btnDemo.addEventListener("click", () => {
  localStorage.setItem("eventhub_demo", "true");
  window.location.href = "events.html";
});

el.langBg.addEventListener("click", () => applyLanguage("bg"));
el.langEn.addEventListener("click", () => applyLanguage("en"));

// Инициализация и проверка дали потребителят вече е влязъл
(async function init() {
  applyLanguage(currentLang);

  const { data } = await supabase.auth.getSession();
  if (data?.session) {
    window.location.href = "events.html";
  }
})();
