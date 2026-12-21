import { supabase } from "./supabase-client.js";

(async function protectPage() {
  let session = null;
  try {
    const { data } = await supabase.auth.getSession();
    session = data?.session || null;
  } catch (err) {
    console.warn("Auth check skipped:", err);
  }

  const isDemo = localStorage.getItem("eventhub_demo") === "true";

  if (!session && !isDemo) {
    window.location.href = "index.html";
    return;
  }
  let userRole = "demo";
  if (session?.user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", session.user.id)
      .single();
    userRole = profile?.role || "student";
  }

  const adminLink = document.getElementById("admin-nav-link");
  const createBtn = document.querySelector('a[href="pages/add-event.html"]');

  if (adminLink) {
    adminLink.style.display = userRole === "admin" ? "inline-flex" : "none";
  }
if (createBtn) {
  createBtn.style.display =
    userRole === "admin" || userRole === "organizer" || userRole === "demo"
      ? "inline-flex"
      : "none";
}

  const badge = document.getElementById("user-badge");
  const logoutBtn = document.getElementById("logout-btn");
  const langToggle = document.getElementById("lang-toggle");

  function updateAuthLabels() {
    const lang = localStorage.getItem("lang") || "bg";
    if (badge) {
      badge.textContent = session?.user?.email
        ? session.user.email
        : lang === "en"
          ? "Demo mode"
          : "Демо режим";
    }
    if (logoutBtn) {
      logoutBtn.textContent = lang === "en" ? "Log out" : "Изход";
    }
  }

  updateAuthLabels();

  // Обновява етикета, когато потребителят смени BG / EN
  langToggle?.addEventListener("click", () => {
    setTimeout(updateAuthLabels, 0);
  });

logoutBtn?.addEventListener("click", async () => {
  localStorage.removeItem("eventhub_demo");
  sessionStorage.removeItem("eventhub_demo_events");
  try {
    await supabase.auth.signOut();
  } catch (err) {
    console.warn("Sign out error:", err);
  }
  window.location.href = "index.html";
});
})();
