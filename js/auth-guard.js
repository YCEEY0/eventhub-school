import { supabase } from "./supabase-client.js";

(async function protectPage() {
  const { data } = await supabase.auth.getSession();
  const session = data?.session;
  const isDemo = localStorage.getItem("eventhub_demo") === "true";

  // Ако нито е влязъл, нито е в демо режим -> връща към login страницата
  if (!session && !isDemo) {
    window.location.href = "index.html";
    return;
  }

  const badge = document.getElementById("user-badge");
  const logoutBtn = document.getElementById("logout-btn");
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
    logoutBtn.addEventListener("click", async () => {
      localStorage.removeItem("eventhub_demo");
      await supabase.auth.signOut();
      window.location.href = "index.html";
    });
  }
})();
