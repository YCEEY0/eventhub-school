document.addEventListener("DOMContentLoaded", () => {
  const SUPABASE_URL = "https://lzkbonxbraqfpmfzbftl.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_CeqkU3BCFKzE_-S7xzzdWQ_EUe-YDCd";

  const sb =
    window.supabase && typeof window.supabase.createClient === "function"
      ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
      : null;

  let currentLang = localStorage.getItem("lang") || "bg";
  let currentTheme = localStorage.getItem("theme") || "dark";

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
      swipeDemo: "Плъзни за демо режим »",
      swipeDone: "Отваряне на демо режим...",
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
      swipeDemo: "Swipe for demo mode »",
      swipeDone: "Entering demo mode...",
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
    divider: document.getElementById("divider-text"),
    themeBtn: document.getElementById("theme-toggle"),
    langBg: document.getElementById("lang-bg"),
    langEn: document.getElementById("lang-en"),
    swipeTrack: document.getElementById("demo-swipe-track"),
    swipeFill: document.getElementById("demo-swipe-fill"),
    swipeLabel: document.getElementById("demo-swipe-label"),
    swipeThumb: document.getElementById("demo-swipe-thumb")
  };

  let swipeCompleted = false;

  function t(key) {
    return translations[currentLang]?.[key] || translations.bg[key];
  }

  function showFeedback(message, type) {
    if (!el.feedback) return;
    el.feedback.textContent = message;
    el.feedback.className = `feedback ${type}`;
  }

  function clearFeedback() {
    if (!el.feedback) return;
    el.feedback.textContent = "";
    el.feedback.className = "feedback hidden";
  }

  function applyTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    if (el.themeBtn) el.themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";
  }

  function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem("lang", lang);
    document.documentElement.lang = lang;

    if (el.eyebrow) el.eyebrow.textContent = t("eyebrow");
    if (el.title) el.title.textContent = t("title");
    if (el.subtitle) el.subtitle.textContent = t("subtitle");
    if (el.lblEmail) el.lblEmail.textContent = t("emailLabel");
    if (el.lblPassword) el.lblPassword.textContent = t("passwordLabel");
    if (el.passwordInput) el.passwordInput.placeholder = t("passwordPlaceholder");
    if (el.btnLogin) el.btnLogin.textContent = t("loginBtn");
    if (el.btnRegister) el.btnRegister.textContent = t("registerBtn");
    if (el.divider) el.divider.textContent = t("divider");
    if (el.swipeLabel) {
      el.swipeLabel.textContent = swipeCompleted ? t("swipeDone") : t("swipeDemo");
    }

    el.langBg?.classList.toggle("active", lang === "bg");
    el.langEn?.classList.toggle("active", lang === "en");
  }

  function setLoading(isLoading) {
    if (el.btnLogin) el.btnLogin.disabled = isLoading;
    if (el.btnRegister) el.btnRegister.disabled = isLoading;
  }

  function validateInputs() {
    const email = (el.emailInput?.value || "").trim();
    const password = el.passwordInput?.value || "";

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

      if (action === "register" && !response.data?.session) {
        showFeedback(t("okConfirmEmail"), "success");
        return;
      }

      localStorage.removeItem("eventhub_demo");
      sessionStorage.removeItem("eventhub_demo_events");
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

  // ===== SWIPE ЗА ДЕМО РЕЖИМ (НЕ РАБОТИ С ОБИКНОВЕН КЛИК) =====
  function setupSwipeDemo() {
    const track = el.swipeTrack;
    const fill = el.swipeFill;
    const thumb = el.swipeThumb;
    if (!track || !fill || !thumb) return;

    const icon = thumb.querySelector(".swipe-icon");
    const PADDING = 4;
    let isDragging = false;
    let startX = 0;
    let currentX = 0;
    let maxTravel = 0;

    function getMaxTravel() {
      return Math.max(0, track.clientWidth - thumb.offsetWidth - PADDING * 2);
    }

    function updatePosition(x) {
      const clamped = Math.max(0, Math.min(x, maxTravel));
      currentX = clamped;
      const progress = maxTravel > 0 ? clamped / maxTravel : 0;

      thumb.style.transform = `translateX(${clamped}px)`;
      fill.style.width = `${clamped + thumb.offsetWidth + PADDING * 2}px`;
      if (el.swipeLabel) {
        el.swipeLabel.style.opacity = String(Math.max(0.15, 1 - progress * 0.9));
      }
      track.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    }

    function resetSlider(wasJustClick) {
      track.classList.add("snapping");
      updatePosition(0);
      if (el.swipeLabel) el.swipeLabel.style.opacity = "1";

      if (wasJustClick) {
        track.classList.remove("nudge");
        void track.offsetWidth;
        track.classList.add("nudge");
      }
    }

    function completeSwipe() {
      swipeCompleted = true;
      track.classList.add("snapping", "completed");
      updatePosition(maxTravel);
      fill.style.width = "100%";
      if (el.swipeLabel) {
        el.swipeLabel.style.opacity = "1";
        el.swipeLabel.textContent = t("swipeDone");
      }
      if (icon) icon.textContent = "✓";

      sessionStorage.removeItem("eventhub_demo_events");
      localStorage.setItem("eventhub_demo", "true");

      setTimeout(() => {
        window.location.href = "events.html";
      }, 480);
    }

    thumb.addEventListener("pointerdown", (e) => {
      if (swipeCompleted) return;
      isDragging = true;
      maxTravel = getMaxTravel();
      startX = e.clientX - currentX;
      track.classList.remove("snapping", "nudge");
      thumb.setPointerCapture(e.pointerId);
    });

    thumb.addEventListener("pointermove", (e) => {
      if (!isDragging || swipeCompleted) return;
      updatePosition(e.clientX - startX);
    });

    function endDrag(e) {
      if (!isDragging || swipeCompleted) return;
      isDragging = false;
      if (thumb.hasPointerCapture(e.pointerId)) {
        thumb.releasePointerCapture(e.pointerId);
      }

      const progress = maxTravel > 0 ? currentX / maxTravel : 0;
      if (progress >= 0.8) {
        completeSwipe();
      } else {
        resetSlider(currentX < 10);
      }
    }

    thumb.addEventListener("pointerup", endDrag);
    thumb.addEventListener("pointercancel", endDrag);

    track.addEventListener("click", (e) => {
      if (swipeCompleted || e.target === thumb || thumb.contains(e.target)) return;
      track.classList.remove("nudge");
      void track.offsetWidth;
      track.classList.add("nudge");
    });
  }

  el.themeBtn?.addEventListener("click", () => {
    applyTheme(currentTheme === "dark" ? "light" : "dark");
  });

  el.langBg?.addEventListener("click", () => applyLanguage("bg"));
  el.langEn?.addEventListener("click", () => applyLanguage("en"));

  el.form?.addEventListener("submit", (e) => {
    e.preventDefault();
    handleAuth("login");
  });

  el.btnRegister?.addEventListener("click", () => {
    handleAuth("register");
  });

  setupSwipeDemo();
  applyTheme(currentTheme);
  applyLanguage(currentLang);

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
