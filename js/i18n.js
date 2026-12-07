// js/i18n.js
const translations = {
  bg: {
    title: "EVENT HUB — Училищни събития",
    btn_register: "Запиши се",
    btn_cancel: "Отпиши се",
    err_invalid_email: "Въведете валиден имейл.",
    err_already_registered: "Вече сте записани за това събитие.",
    err_deadline_passed: "Крайният срок за записване е изтекъл.",
    err_event_cancelled: "Събитието е отменено.",
    err_not_registered: "Нямате активно записване.",
    err_db: "Грешка при връзка с базата данни.",
    msg_confirmed: "Успешно записване! Статус: Потвърден.",
    msg_waitlisted: "Няма свободни места. Вие сте в списъка на чакащите №",
    msg_cancelled: "Успешно отписване.",
  },
  en: {
    title: "EVENT HUB — School Events",
    btn_register: "Register",
    btn_cancel: "Cancel",
    err_invalid_email: "Please enter a valid email.",
    err_already_registered: "You are already registered for this event.",
    err_deadline_passed: "Registration deadline has passed.",
    err_event_cancelled: "This event is cancelled.",
    err_not_registered: "No active registration found.",
    err_db: "Database connection error.",
    msg_confirmed: "Successfully registered! Status: Confirmed.",
    msg_waitlisted: "Event is full. You are on the waitlist #",
    msg_cancelled: "Registration cancelled.",
  },
};

let currentLang = localStorage.getItem("lang") || "bg";

export function t(key) {
  return translations[currentLang][key] || key;
}

export function toggleLanguage() {
  currentLang = currentLang === "bg" ? "en" : "bg";
  localStorage.setItem("lang", currentLang);
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    el.textContent = t(key);
  });
}
