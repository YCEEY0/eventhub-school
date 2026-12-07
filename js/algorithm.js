// js/algorithm.js
import { supabase } from "./supabase-client.js";

/**
 * Записване на участник (register)
 */
export async function registerForEvent(eventId, userEmail) {
  const email = userEmail.trim().toLowerCase();
  if (!email || !email.includes("@")) {
    return { ok: false, errorKey: "err_invalid_email" };
  }

  // 1. Вземаме събитието
  const { data: event, error: evErr } = await supabase
    .from("events")
    .select("*")
    .eq("id", eventId)
    .single();

  if (evErr || !event) return { ok: false, errorKey: "err_event_not_found" };
  if (event.status !== "published") return { ok: false, errorKey: "err_event_cancelled" };
  if (new Date(event.registration_deadline) < new Date()) {
    return { ok: false, errorKey: "err_deadline_passed" };
  }

  // 2. Вземаме текущите записвания за събитието
  const { data: regs, error: regErr } = await supabase
    .from("registrations")
    .select("*")
    .eq("event_id", eventId)
    .order("registered_at", { ascending: true });

  if (regErr) return { ok: false, errorKey: "err_db" };

  // Проверка за вече активно записване
  const existing = regs.find((r) => r.user_email === email && r.status !== "cancelled");
  if (existing) return { ok: false, errorKey: "err_already_registered" };

  // 3. Преброяваме потвърдените
  const confirmedCount = regs.filter((r) => r.status === "confirmed").length;
  const waitlistedCount = regs.filter((r) => r.status === "waitlisted").length;

  const newStatus = confirmedCount < event.capacity ? "confirmed" : "waitlisted";
  const waitlistPosition = newStatus === "waitlisted" ? waitlistedCount + 1 : null;

  // 4. Запис в Supabase (upsert обновява registered_at, ако преди е бил cancelled)
  const { error: saveErr } = await supabase
    .from("registrations")
    .upsert(
      {
        event_id: eventId,
        user_email: email,
        status: newStatus,
        registered_at: new Date().toISOString(),
      },
      { onConflict: "event_id,user_email" }
    );

  if (saveErr) return { ok: false, errorKey: "err_db" };

  return { ok: true, status: newStatus, waitlist_position: waitlistPosition };
}

/**
 * Отписване на участник (cancel) + автоматично повишаване от waitlist
 */
export async function cancelRegistration(eventId, userEmail) {
  const email = userEmail.trim().toLowerCase();

  // 1. Намираме текущото записване
  const { data: current } = await supabase
    .from("registrations")
    .select("*")
    .eq("event_id", eventId)
    .eq("user_email", email)
    .single();

  if (!current || current.status === "cancelled") {
    return { ok: false, errorKey: "err_not_registered" };
  }

  const wasConfirmed = current.status === "confirmed";

  // 2. Маркираме като cancelled
  const { error: updErr } = await supabase
    .from("registrations")
    .update({ status: "cancelled" })
    .eq("id", current.id);

  if (updErr) return { ok: false, errorKey: "err_db" };

  let promotedUser = null;

  // 3. Ако е бил confirmed, повишаваме първия чакащ (FIFO)
  if (wasConfirmed) {
    const { data: nextInLine } = await supabase
      .from("registrations")
      .select("*")
      .eq("event_id", eventId)
      .eq("status", "waitlisted")
      .order("registered_at", { ascending: true })
      .limit(1);

    if (nextInLine && nextInLine.length > 0) {
      await supabase
        .from("registrations")
        .update({ status: "confirmed" })
        .eq("id", nextInLine[0].id);
      promotedUser = nextInLine[0].user_email;
    }
  }

  return { ok: true, promoted: promotedUser };
}
