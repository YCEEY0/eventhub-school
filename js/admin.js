import { supabase } from "./supabase-client.js";

let currentLang = localStorage.getItem("lang") || "bg";
let currentTheme = localStorage.getItem("theme") || "dark";
let currentUserId = null;

let allEvents = [];
let allRegs = [];
let allUsers = [];
let allVenues = [];

const i18n = {
  bg: {
    admin_badge: "Админ панел",
    nav_back: "← Събития",
    nav_create: "+ Ново събитие",
    btn_logout: "Изход",
    loading: "Проверка на правата за достъп...",
    denied_title: "Достъпът е отказан",
    denied_msg: "Тази страница е достъпна само за администратори. Правата се проверяват директно в базата данни (Supabase RLS).",
    back_home: "Обратно към събитията",
    stat_events: "Общо събития",
    stat_confirmed: "Потвърдени / Чакащи",
    stat_free: "Свободни места",
    stat_users: "Потребители",
    tab_events: "Събития",
    tab_regs: "Участници и чакащи",
    tab_users: "Потребители и роли",
    tab_venues: "Зали",
    ph_search_ev: "Търси събитие...",
    ph_search_reg: "Търси по име или клас...",
    ph_search_user: "Търси по имейл или име...",
    ph_room: "Номер (напр. 311)",
    ph_venue_name: "Име (напр. Стая 311)",
    opt_all_cats: "Всички категории",
    opt_all_events: "Всички събития",
    opt_all_status: "Всички статуси",
    cat_tech: "Технологии",
    cat_culture: "Култура",
    cat_sport: "Спорт",
    st_confirmed: "Потвърден",
    st_waitlist: "Чакащ",
    btn_refresh: "↻ Обнови",
    btn_edit_cap: "Капацитет",
    btn_delete: "Изтрий",
    btn_promote: "Повиши",
    btn_add_venue: "+ Добави зала",
    col_title: "Заглавие",
    col_cat: "Категория",
    col_date: "Дата",
    col_venue: "Зала",
    col_spots: "Записани / Макс.",
    col_free: "Свободни",
    col_actions: "Действия",
    col_student: "Ученик",
    col_class: "Клас",
    col_event: "Събитие",
    col_status: "Статус",
    col_reg_date: "Дата на запис",
    col_name: "Име",
    col_email: "Имейл",
    col_role: "Роля",
    col_change_role: "Смяна на роля",
    col_room: "Стая",
    confirm_del_ev: "Сигурни ли сте, че искате да изтриете това събитие и всички записвания към него?",
    confirm_del_reg: "Сигурни ли сте, че искате да премахнете този участник? (Ако е потвърден, първият чакащ ще бъде повишен автоматично.)",
    confirm_del_venue: "Сигурни ли сте, че искате да изтриете тази зала?",
    prompt_cap: "Въведете нов максимален капацитет (> 0):",
    msg_saved: "Промяната е запазена.",
    msg_deleted: "Записът е изтрит.",
    msg_promoted: "Първият чакащ участник беше автоматично повишен в потвърден!",
    msg_err_cap: "Невалиден капацитет. Въведете цяло положително число.",
    msg_err_self: "Не можете да премахнете собствената си админ роля."
  },
  en: {
    admin_badge: "Admin Panel",
    nav_back: "← Events",
    nav_create: "+ New Event",
    btn_logout: "Log out",
    loading: "Verifying access permissions...",
    denied_title: "Access Denied",
    denied_msg: "This page is restricted to administrators only. Permissions are enforced directly in the database (Supabase RLS).",
    back_home: "Back to Events",
    stat_events: "Total Events",
    stat_confirmed: "Confirmed / Waitlist",
    stat_free: "Available Spots",
    stat_users: "Users",
    tab_events: "Events",
    tab_regs: "Participants & Waitlist",
    tab_users: "Users & Roles",
    tab_venues: "Venues",
    ph_search_ev: "Search events...",
    ph_search_reg: "Search by name or class...",
    ph_search_user: "Search by email or name...",
    ph_room: "Room # (e.g. 311)",
    ph_venue_name: "Name (e.g. Room 311)",
    opt_all_cats: "All Categories",
    opt_all_events: "All Events",
    opt_all_status: "All Statuses",
    cat_tech: "Tech",
    cat_culture: "Culture",
    cat_sport: "Sport",
    st_confirmed: "Confirmed",
    st_waitlist: "Waitlist",
    btn_refresh: "↻ Refresh",
    btn_edit_cap: "Capacity",
    btn_delete: "Delete",
    btn_promote: "Promote",
    btn_add_venue: "+ Add Venue",
    col_title: "Title",
    col_cat: "Category",
    col_date: "Date",
    col_venue: "Venue",
    col_spots: "Joined / Max",
    col_free: "Free",
    col_actions: "Actions",
    col_student: "Student",
    col_class: "Class",
    col_event: "Event",
    col_status: "Status",
    col_reg_date: "Registered At",
    col_name: "Name",
    col_email: "Email",
    col_role: "Role",
    col_change_role: "Change Role",
    col_room: "Room",
    confirm_del_ev: "Are you sure you want to delete this event and all its registrations?",
    confirm_del_reg: "Remove this participant? (If confirmed, the first waitlisted student will be automatically promoted.)",
    confirm_del_venue: "Are you sure you want to delete this venue?",
    prompt_cap: "Enter new max capacity (> 0):",
    msg_saved: "Changes saved.",
    msg_deleted: "Record deleted.",
    msg_promoted: "First waitlisted student was automatically promoted to confirmed!",
    msg_err_cap: "Invalid capacity. Enter a positive integer.",
    msg_err_self: "You cannot remove your own admin role."
  }
};

function t(key) {
  return (i18n[currentLang] && i18n[currentLang][key]) || i18n.bg[key] || key;
}

function showToast(msg, type = "success") {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.className = `toast ${type}`;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 3200);
}

function applyTheme() {
  document.documentElement.setAttribute("data-theme", currentTheme);
  document.getElementById("theme-toggle").textContent = currentTheme === "dark" ? "☀️" : "🌙";
  localStorage.setItem("theme", currentTheme);
}

function applyTranslations() {
  document.documentElement.lang = currentLang;
  document.getElementById("lang-toggle").textContent = currentLang === "bg" ? "EN" : "BG";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  localStorage.setItem("lang", currentLang);
  if (!document.getElementById("admin-content").classList.contains("hidden")) {
    renderAll();
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function loadAllData() {
  const [evRes, regRes, usrRes, venRes] = await Promise.all([
    supabase.from("events").select("*").order("event_date", { ascending: true }),
    supabase.from("registrations").select("*").order("created_at", { ascending: true }),
    supabase.from("profiles").select("*").order("created_at", { ascending: false }),
    supabase.from("venues").select("*").order("id", { ascending: true })
  ]);

  if (evRes.error || regRes.error || usrRes.error || venRes.error) {
    console.error(evRes.error, regRes.error, usrRes.error, venRes.error);
    showToast("Database error / Грешка при зареждане.", "error");
    return;
  }

  allEvents = evRes.data || [];
  allRegs = regRes.data || [];
  allUsers = usrRes.data || [];
  allVenues = venRes.data || [];

  populateEventFilter();
  renderAll();
}

function populateEventFilter() {
  const sel = document.getElementById("reg-event-filter");
  const prev = sel.value || "all";
  sel.innerHTML =
    `<option value="all">${t("opt_all_events")}</option>` +
    allEvents.map((e) => `<option value="${e.id}">${escapeHtml(e.title)}</option>`).join("");
  sel.value = prev;
}

function renderStats() {
  const confirmed = allRegs.filter((r) => r.status === "confirmed").length;
  const waitlist = allRegs.filter((r) => r.status === "waitlist").length;
  const totalFree = allEvents.reduce((sum, ev) => {
    const c = allRegs.filter((r) => r.event_id === ev.id && r.status === "confirmed").length;
    return sum + Math.max(0, ev.max_capacity - c);
  }, 0);

  document.getElementById("stat-events").textContent = allEvents.length;
  document.getElementById("stat-regs").textContent = `${confirmed} / ${waitlist}`;
  document.getElementById("stat-free").textContent = totalFree;
  document.getElementById("stat-users").textContent = allUsers.length;
}

function renderEvents() {
  const q = document.getElementById("ev-search").value.trim().toLowerCase();
  const cat = document.getElementById("ev-cat-filter").value;
  const venueMap = Object.fromEntries(allVenues.map((v) => [String(v.id), v.name]));

  const filtered = allEvents.filter((ev) => {
    const matchQ = !q || ev.title.toLowerCase().includes(q) || (ev.description || "").toLowerCase().includes(q);
    const matchCat = cat === "all" || ev.category === cat;
    return matchQ && matchCat;
  });

  document.getElementById("events-tbody").innerHTML = filtered
    .map((ev) => {
      const conf = allRegs.filter((r) => r.event_id === ev.id && r.status === "confirmed").length;
      const wait = allRegs.filter((r) => r.event_id === ev.id && r.status === "waitlist").length;
      const free = Math.max(0, ev.max_capacity - conf);
      const dt = new Date(ev.event_date).toLocaleString(currentLang === "bg" ? "bg-BG" : "en-GB", {
        dateStyle: "medium",
        timeStyle: "short"
      });
      return `
        <tr>
          <td><strong>${escapeHtml(ev.title)}</strong></td>
          <td>${escapeHtml(ev.category)}</td>
          <td>${dt}</td>
          <td>${escapeHtml(venueMap[String(ev.venue_id)] || ev.venue_id || "—")}</td>
          <td>${conf} / ${ev.max_capacity} ${wait ? `(+${wait})` : ""}</td>
          <td><strong>${free}</strong></td>
          <td style="white-space:nowrap;">
            <button class="btn btn-sm" data-act="edit-cap" data-id="${ev.id}" data-cap="${ev.max_capacity}">${t("btn_edit_cap")}</button>
            <button class="btn btn-danger btn-sm" data-act="del-ev" data-id="${ev.id}">${t("btn_delete")}</button>
          </td>
        </tr>
      `;
    })
    .join("");
}

function renderRegs() {
  const q = document.getElementById("reg-search").value.trim().toLowerCase();
  const evId = document.getElementById("reg-event-filter").value;
  const st = document.getElementById("reg-status-filter").value;
  const eventMap = Object.fromEntries(allEvents.map((e) => [e.id, e.title]));

  const filtered = allRegs.filter((r) => {
    const matchQ = !q || r.student_name.toLowerCase().includes(q) || r.student_class.toLowerCase().includes(q);
    const matchEv = evId === "all" || String(r.event_id) === String(evId);
    const matchSt = st === "all" || r.status === st;
    return matchQ && matchEv && matchSt;
  });

  document.getElementById("regs-tbody").innerHTML = filtered
    .map((r) => {
      const dt = new Date(r.created_at).toLocaleString(currentLang === "bg" ? "bg-BG" : "en-GB", {
        dateStyle: "short",
        timeStyle: "short"
      });
      const pillCls = r.status === "confirmed" ? "pill-confirmed" : "pill-waitlist";
      const label = r.status === "confirmed" ? t("st_confirmed") : t("st_waitlist");
      return `
        <tr>
          <td><strong>${escapeHtml(r.student_name)}</strong></td>
          <td>${escapeHtml(r.student_class)}</td>
          <td>${escapeHtml(eventMap[r.event_id] || `#${r.event_id}`)}</td>
          <td><span class="pill ${pillCls}">${label}</span></td>
          <td>${dt}</td>
          <td style="white-space:nowrap;">
            ${r.status === "waitlist" ? `<button class="btn btn-sm" data-act="promote-reg" data-id="${r.id}">${t("btn_promote")}</button>` : ""}
            <button class="btn btn-danger btn-sm" data-act="del-reg" data-id="${r.id}" data-ev="${r.event_id}" data-st="${r.status}">${t("btn_delete")}</button>
          </td>
        </tr>
      `;
    })
    .join("");
}

function renderUsers() {
  const q = document.getElementById("user-search").value.trim().toLowerCase();
  const filtered = allUsers.filter(
    (u) => !q || u.email.toLowerCase().includes(q) || (u.full_name || "").toLowerCase().includes(q)
  );

  document.getElementById("users-tbody").innerHTML = filtered
    .map((u) => {
      const pillCls = u.role === "admin" ? "pill-admin" : u.role === "organizer" ? "pill-organizer" : "pill-student";
      return `
        <tr>
          <td>${escapeHtml(u.full_name || "—")}</td>
          <td>${escapeHtml(u.email)}</td>
          <td><span class="pill ${pillCls}">${u.role}</span></td>
          <td>
            <select data-act="change-role" data-uid="${u.id}">
              <option value="student" ${u.role === "student" ? "selected" : ""}>student</option>
              <option value="organizer" ${u.role === "organizer" ? "selected" : ""}>organizer</option>
              <option value="admin" ${u.role === "admin" ? "selected" : ""}>admin</option>
            </select>
          </td>
        </tr>
      `;
    })
    .join("");
}

function renderVenues() {
  document.getElementById("venues-tbody").innerHTML = allVenues
    .map(
      (v) => `
      <tr>
        <td>${escapeHtml(v.id)}</td>
        <td><strong>${escapeHtml(v.name)}</strong></td>
        <td>${escapeHtml(v.room_number)}</td>
        <td>
          <button class="btn btn-danger btn-sm" data-act="del-venue" data-id="${escapeHtml(v.id)}">${t("btn_delete")}</button>
        </td>
      </tr>
    `
    )
    .join("");
}

function renderAll() {
  renderStats();
  renderEvents();
  renderRegs();
  renderUsers();
  renderVenues();
}

// Автоматично повишаване на първия чакащ (FIFO), когато се премахне потвърден участник
async function promoteNextWaitlisted(eventId) {
  const { data: waiting } = await supabase
    .from("registrations")
    .select("id")
    .eq("event_id", eventId)
    .eq("status", "waitlist")
    .order("created_at", { ascending: true })
    .limit(1);

  if (waiting && waiting.length > 0) {
    const { error } = await supabase
      .from("registrations")
      .update({ status: "confirmed" })
      .eq("id", waiting[0].id);
    if (!error) return true;
  }
  return false;
}

// Слушатели за действия
document.addEventListener("click", async (e) => {
  const tab = e.target.closest(".tab-btn");
  if (tab) {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    tab.classList.add("active");
    ["events", "registrations", "users", "venues"].forEach((name) => {
      document.getElementById(`panel-${name}`).classList.toggle("hidden", name !== tab.dataset.tab);
    });
    return;
  }

  const btn = e.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;

  if (act === "edit-cap") {
    const raw = prompt(t("prompt_cap"), btn.dataset.cap);
    if (raw === null) return;
    const cap = Number(raw);
    if (!Number.isInteger(cap) || cap <= 0) return showToast(t("msg_err_cap"), "error");
    const { error } = await supabase.from("events").update({ max_capacity: cap }).eq("id", Number(btn.dataset.id));
    if (error) return showToast(error.message, "error");
    showToast(t("msg_saved"));
    await loadAllData();
  }

  if (act === "del-ev") {
    if (!confirm(t("confirm_del_ev"))) return;
    const { error } = await supabase.from("events").delete().eq("id", Number(btn.dataset.id));
    if (error) return showToast(error.message, "error");
    showToast(t("msg_deleted"));
    await loadAllData();
  }

  if (act === "promote-reg") {
    const { error } = await supabase.from("registrations").update({ status: "confirmed" }).eq("id", Number(btn.dataset.id));
    if (error) return showToast(error.message, "error");
    showToast(t("msg_saved"));
    await loadAllData();
  }

  if (act === "del-reg") {
    if (!confirm(t("confirm_del_reg"))) return;
    const regId = Number(btn.dataset.id);
    const evId = Number(btn.dataset.ev);
    const wasConfirmed = btn.dataset.st === "confirmed";

    const { error } = await supabase.from("registrations").delete().eq("id", regId);
    if (error) return showToast(error.message, "error");

    let promoted = false;
    if (wasConfirmed) promoted = await promoteNextWaitlisted(evId);
    showToast(promoted ? t("msg_promoted") : t("msg_deleted"));
    await loadAllData();
  }

  if (act === "del-venue") {
    if (!confirm(t("confirm_del_venue"))) return;
    const { error } = await supabase.from("venues").delete().eq("id", btn.dataset.id);
    if (error) return showToast(error.message, "error");
    showToast(t("msg_deleted"));
    await loadAllData();
  }
});

document.addEventListener("change", async (e) => {
  if (e.target.dataset.act === "change-role") {
    const uid = e.target.dataset.uid;
    const newRole = e.target.value;
    if (uid === currentUserId && newRole !== "admin") {
      e.target.value = "admin";
      return showToast(t("msg_err_self"), "error");
    }
    const { error } = await supabase.from("profiles").update({ role: newRole }).eq("id", uid);
    if (error) return showToast(error.message, "error");
    showToast(t("msg_saved"));
    await loadAllData();
  }
});

document.getElementById("add-venue-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const room = document.getElementById("venue-room").value.trim();
  const name = document.getElementById("venue-name").value.trim();
  if (!room || !name) return;

  const { error } = await supabase.from("venues").insert({ id: room, name, room_number: room });
  if (error) return showToast(error.message, "error");

  e.target.reset();
  showToast(t("msg_saved"));
  await loadAllData();
});

["ev-search", "ev-cat-filter"].forEach((id) =>
  document.getElementById(id).addEventListener("input", renderEvents)
);
["reg-search", "reg-event-filter", "reg-status-filter"].forEach((id) =>
  document.getElementById(id).addEventListener("input", renderRegs)
);
document.getElementById("user-search").addEventListener("input", renderUsers);
document.getElementById("refresh-all").addEventListener("click", loadAllData);

document.getElementById("theme-toggle").addEventListener("click", () => {
  currentTheme = currentTheme === "dark" ? "light" : "dark";
  applyTheme();
});

document.getElementById("lang-toggle").addEventListener("click", () => {
  currentLang = currentLang === "bg" ? "en" : "bg";
  applyTranslations();
});

document.getElementById("logout-btn").addEventListener("click", async () => {
  localStorage.removeItem("eventhub_demo");
  await supabase.auth.signOut();
  window.location.href = "index.html";
});

// Проверка на сесията и ролята при зареждане
(async function initAdmin() {
  applyTheme();
  applyTranslations();

  const { data } = await supabase.auth.getSession();
  const session = data?.session;

  if (!session?.user) {
    document.getElementById("loading-view").classList.add("hidden");
    document.getElementById("denied-view").classList.remove("hidden");
    return;
  }

  currentUserId = session.user.id;
  document.getElementById("admin-email").textContent = session.user.email;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", session.user.id)
    .single();

  document.getElementById("loading-view").classList.add("hidden");

  if (error || profile?.role !== "admin") {
    document.getElementById("denied-view").classList.remove("hidden");
    return;
  }

  document.getElementById("admin-content").classList.remove("hidden");
  await loadAllData();
})();
