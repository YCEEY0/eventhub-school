document.addEventListener("DOMContentLoaded", () => {
  const SUPABASE_URL = "https://lzkbonxbraqfpmfzbftl.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_CeqkU3BCFKzE_-S7xzzdWQ_EUe-YDCd";

  const sb =
    window.supabase && typeof window.supabase.createClient === "function"
      ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
      : null;

  let currentLang = localStorage.getItem("lang") || "bg";
  let currentTheme = localStorage.getItem("theme") || "light";

  const translations = {
    bg: {
      eyebrow: "Училищен портал",
      title: "Добре дошли в EventHub",
      subtitle: "Влез, за да разглеждаш, създаваш и да се записваш за училищни събития.",
      emailLabel: "Имейл",
      passwordLabel: "Парола",
      passwordPlaceholder: "Минимум 6 символа",
      loginBtn: "Вход",
      registerBtn: "Регистрация",
      divider: "или",
      demoBtn: "Разглеждай в демо режим (без вход)",
      errNoClient: "Няма връзка със сървъра за вход. Провери интернет връзката.",
      errEmpty: "Моля, попълни имейл и парола.",
      errEmail: "Моля, въведи валиден имейл адрес.",
      errPassword: "Паролата трябва да е поне 6 символа.",
      errInvalidLogin: "Грешен имейл или парола.",
      errAlreadyRegistered: "Този имейл вече е регистриран. Натисни „Вход“.",
      errGeneric: "Възникна грешка. Опитай отново.",
      okLogin: "Успешен вход! Пренасочване...",
      okRegister: "Успешна регистрация! Пренасочване...",
      okConfirmEmail: "Регистрацията е успешна! Изключи 'Confirm email' в Supabase или потвърди имейла си."
    },
    en: {
      eyebrow: "School Portal",
      title: "Welcome to EventHub",
      subtitle: "Log in to browse, create, and register for school events.",
      emailLabel: "Email",
      passwordLabel: "Password",
      passwordPlaceholder: "At least 6 characters",
      loginBtn: "Log in",
      registerBtn: "Sign up",
      divider: "or",
      demoBtn: "Browse in demo mode (no login)",
      errNoClient: "Cannot connect to auth server. Check your internet connection.",
      errEmpty: "Please enter both email and password.",
      errEmail: "Please enter a valid email address.",
      errPassword: "Password must be at least 6 characters.",
      errInvalidLogin: "Invalid email or password.",
      errAlreadyRegistered: "This email is already registered. Click Log in.",
      errGeneric: "An error occurred. Please try again.",
      okLogin: "Logged in! Redirecting...",
      okRegister: "Account created! Redirecting...",
      okConfirmEmail: "Registered! Disable 'Confirm email' in Supabase or verify your email."
    }
  };

  const el = {
    eyebrow: document.getElementById("eyebrow-text"),
    title: document.getElementById("app-title"),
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
    divider: document.getElementById("divider-text"),
    themeBtn: document.getElementById("theme-toggle"),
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

  function applyTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    el.themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";
  }

  function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem("lang", lang);
    document.documentElement.lang = lang;

    el.eyebrow.textContent = t("eyebrow");
    el.title.textContent = t("title");
    el.subtitle.textContent = t("subtitle");
    el.lblEmail.textContent = t("emailLabel");
    el.lblPassword.textContent = t("passwordLabel");
    el.passwordInput.placeholder = t("passwordPlaceholder");
    el.btnLogin.textContent = t("loginBtn");
    el.btnRegister.textContent = t("registerBtn");
    el.divider.textContent = t("divider");
    el.btnDemo.textContent = t("demoBtn");

    el.langBg.classList.toggle("active", lang === "bg");
    el.langEn.classList.toggle("active", lang === "en");
  }

  function setLoading(isLoading) {
    el.btnLogin.disabled = isLoading;
    el.btnRegister.disabled = isLoading;
    el.btnDemo.disabled = isLoading;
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

    if (!sb) {
      showFeedback(t("errNoClient"), "error");
      return;
    }

    setLoading(true);

    try {
      const response =
        action === "register"
          ? await sb.auth.signUp(credentials)
          : await sb.auth.signInWithPassword(credentials);

      if (response.error) {
        const raw = response.error.message.toLowerCase();
        let msg = response.error.message || t("errGeneric");
        if (raw.includes("invalid login")) msg = t("errInvalidLogin");
        if (raw.includes("already registered")) msg = t("errAlreadyRegistered");
        showFeedback(msg, "error");
        return;
      }

      // Ако в Supabase все още е включен Confirm email при регистрация
      if (action === "register" && !response.data?.session) {
        showFeedback(t("okConfirmEmail"), "success");
        return;
      }

      localStorage.removeItem("eventhub_demo");
      showFeedback(action === "register" ? t("okRegister") : t("okLogin"), "success");

      setTimeout(() => {
        window.location.href = "events.html";
      }, 450);
    } catch (err) {
      showFeedback(t("errGeneric"), "error");
    } finally {
      setLoading(false);
    }
  }

  // Закачаме всички бутони веднага
  el.themeBtn.addEventListener("click", () => {
    applyTheme(currentTheme === "dark" ? "light" : "dark");
  });

  el.langBg.addEventListener("click", () => applyLanguage("bg"));
  el.langEn.addEventListener("click", () => applyLanguage("en"));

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

  // Прилагане на запазена тема и език
  applyTheme(currentTheme);
  applyLanguage(currentLang);

  // Ако вече има активна сесия -> директно към events.html
  if (sb) {
    sb.auth
      .getSession()
      .then(({ data }) => {
        if (data?.session) {
          window.location.href = "events.html";
        }
      })
      .catch(() => {});
  }
});
