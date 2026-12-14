// js/auth.js
let isRegisterMode = false;
let currentLang = localStorage.getItem('lang') || 'bg';

const authTexts = {
  bg: {
    loginTitle: 'Вход в EventHub',
    registerTitle: 'Регистрация в EventHub',
    loginBtn: 'Влез',
    registerBtn: 'Регистрирай се',
    noAccount: 'Нямаш акаунт? Регистрация',
    haveAccount: 'Вече имаш акаунт? Вход',
    emptyFields: 'Моля, попълни имейл и парола.',
    invalidEmail: 'Моля, въведи валиден имейл адрес.',
    shortPassword: 'Паролата трябва да е поне 6 символа.',
    loginSuccess: 'Успешен вход!',
    registerSuccess: 'Успешна регистрация! Вече си влязъл.',
    invalidCredentials: 'Грешен имейл или парола.',
    genericError: 'Възникна грешка. Опитай отново.'
  },
  en: {
    loginTitle: 'Log in to EventHub',
    registerTitle: 'Sign up for EventHub',
    loginBtn: 'Log in',
    registerBtn: 'Sign up',
    noAccount: 'No account? Sign up',
    haveAccount: 'Already have an account? Log in',
    emptyFields: 'Please fill in both email and password.',
    invalidEmail: 'Please enter a valid email address.',
    shortPassword: 'Password must be at least 6 characters.',
    loginSuccess: 'Logged in successfully!',
    registerSuccess: 'Registration successful! You are now logged in.',
    invalidCredentials: 'Invalid email or password.',
    genericError: 'An error occurred. Please try again.'
  }
};

const authSection = document.getElementById('authSection');
const authForm = document.getElementById('authForm');
const authTitle = document.getElementById('authTitle');
const authEmail = document.getElementById('authEmail');
const authPassword = document.getElementById('authPassword');
const authMessage = document.getElementById('authMessage');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const toggleAuthModeBtn = document.getElementById('toggleAuthModeBtn');
const openAuthBtn = document.getElementById('openAuthBtn');
const userStatusBar = document.getElementById('userStatusBar');
const userEmailDisplay = document.getElementById('userEmailDisplay');
const logoutBtn = document.getElementById('logoutBtn');

function t(key) {
  currentLang = localStorage.getItem('lang') || 'bg';
  return authTexts[currentLang]?.[key] || authTexts.bg[key];
}

function showMessage(text, isError = false) {
  authMessage.textContent = text;
  authMessage.style.color = isError ? '#ff6b6b' : '#51cf66';
}

function updateAuthModeUI() {
  authTitle.textContent = isRegisterMode ? t('registerTitle') : t('loginTitle');
  authSubmitBtn.textContent = isRegisterMode ? t('registerBtn') : t('loginBtn');
  toggleAuthModeBtn.textContent = isRegisterMode ? t('haveAccount') : t('noAccount');
}

// Отваряне/затваряне на формата
openAuthBtn.addEventListener('click', () => {
  authSection.style.display = authSection.style.display === 'none' ? 'block' : 'none';
  authMessage.textContent = '';
});

// Превключване Вход <-> Регистрация (запазва въведения имейл)
toggleAuthModeBtn.addEventListener('click', () => {
  isRegisterMode = !isRegisterMode;
  updateAuthModeUI();
  authMessage.textContent = '';
});

// Изпращане на формата
authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = authEmail.value.trim();
  const password = authPassword.value;

  // 1. Валидация на входа
  if (!email || !password) {
    return showMessage(t('emptyFields'), true);
  }
  if (!email.includes('@') || !email.includes('.')) {
    return showMessage(t('invalidEmail'), true);
  }
  if (password.length < 6) {
    return showMessage(t('shortPassword'), true);
  }

  authSubmitBtn.disabled = true;
  authMessage.textContent = '...';

  try {
    let result;
    if (isRegisterMode) {
      result = await supabaseClient.auth.signUp({ email, password });
    } else {
      result = await supabaseClient.auth.signInWithPassword({ email, password });
    }

    if (result.error) {
      const msg = result.error.message.includes('Invalid login')
        ? t('invalidCredentials')
        : result.error.message || t('genericError');
      showMessage(msg, true);
    } else {
      showMessage(isRegisterMode ? t('registerSuccess') : t('loginSuccess'), false);
      authPassword.value = '';
      setTimeout(() => {
        authSection.style.display = 'none';
      }, 800);
    }
  } catch (err) {
    showMessage(t('genericError'), true);
  } finally {
    authSubmitBtn.disabled = false;
  }
});

// Изход
logoutBtn.addEventListener('click', async () => {
  await supabaseClient.auth.signOut();
});

// Обновяване на интерфейса според текущата сесия (работи и след презареждане F5)
function renderUserSession(session) {
  if (session && session.user) {
    userEmailDisplay.textContent = session.user.email;
    userStatusBar.style.display = 'inline-flex';
    openAuthBtn.style.display = 'none';
    authSection.style.display = 'none';
  } else {
    userEmailDisplay.textContent = '';
    userStatusBar.style.display = 'none';
    openAuthBtn.style.display = 'inline-block';
  }
}

// Проверка при зареждане на страницата + слушане за промени
(async function initAuth() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  renderUserSession(session);

  supabaseClient.auth.onAuthStateChange((_event, newSession) => {
    renderUserSession(newSession);
  });
})();
