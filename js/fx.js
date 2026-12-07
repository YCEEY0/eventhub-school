/* EventHub — Визуални ефекти и жива диаграма (Apple Contrast Orange) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);

  /* 1. Оптичен отблясък, който следва курсора върху стъклените карти */
  document.addEventListener("pointermove", (e) => {
    const el = e.target.closest?.(".card,.metric-item,.form-card,.dash-donut");
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", e.clientX - r.left + "px");
    el.style.setProperty("--my", e.clientY - r.top + "px");
  });

  /* 2. Фин ripple ефект при клик */
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest?.("button,.nav-cta");
    if (!b || b.disabled) return;
    const r = b.getBoundingClientRect();
    const d = Math.max(r.width, r.height) * 1.8;
    const s = document.createElement("span");
    s.className = "ripple";
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.appendChild(s);
    setTimeout(() => s.remove(), 600);
  });

  /* 3. Конфети в Contrast Orange / Titanium палитра при успех */
  const toast = $("#toast");
  if (toast) {
    const colors = ["#ff5500", "#ff7a33", "#f59e0b", "#ffffff", "#06b6d4"];
    new MutationObserver(() => {
      if (!toast.classList.contains("show") || !toast.classList.contains("success")) return;
      const x = toast.getBoundingClientRect().left + toast.offsetWidth / 2;
      for (let i = 0; i < 24; i++) {
        const p = document.createElement("i");
        Object.assign(p.style, {
          position: "fixed",
          left: x + "px",
          top: window.innerHeight - 70 + "px",
          width: "8px",
          height: "8px",
          borderRadius: i % 2 ? "50%" : "2px",
          background: colors[i % colors.length],
          zIndex: 400,
          pointerEvents: "none"
        });
        document.body.appendChild(p);
        const a = Math.PI * (1 + Math.random());
        const v = 90 + Math.random() * 170;
        p.animate(
          [
            { transform: "translate(0,0) scale(1)", opacity: 1 },
            {
              transform: `translate(${Math.cos(a) * v}px, ${Math.sin(a) * v - 40}px) scale(.3) rotate(${Math.random() * 540}deg)`,
              opacity: 0
            }
          ],
          { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.2,.8,.3,1)" }
        ).onfinish = () => p.remove();
      }
    }).observe(toast, { attributes: true, attributeFilter: ["class"] });
  }

  /* 4. Донът-диаграма „Събития по категория“ с живи данни от Supabase */
  const grid = $("#events-grid");
  const host = $(".page-header");
  if (grid && host) {
    const panel = document.createElement("section");
    panel.className = "dash-donut";
    host.append(panel);

    const cats = [
      ["Технологии", "#ff5500"],
      ["Култура", "#f59e0b"],
      ["Спорт", "#06b6d4"]
    ];

    const draw = () => {
      const evs = Array.isArray(window.__eventhubEvents) ? window.__eventhubEvents : [];
      const bg = document.documentElement.lang !== "en";
      const total = evs.length;
      const denom = total || 1;
      let acc = 0;

      const rows = cats.map(([c, col]) => ({
        col,
        k: evs.filter((e) => e.category === c).length,
        name: $(`.pill[data-cat="${c}"]`)?.textContent || c
      }));

      const stops = rows
        .map((r) => {
          const start = acc;
          acc += (r.k / denom) * 100;
          return `${r.col} ${start}% ${acc}%`;
        })
        .join(",");

      panel.innerHTML = `
        <div class="donut-wrap">
          <div class="donut" style="background:conic-gradient(${stops}, rgba(148,163,184,0.25) ${acc}% 100%)"></div>
          <b>${total}<small>${bg ? "събития" : "events"}</small></b>
        </div>
        <div>
          <h2>${bg ? "Събития по категория" : "Events by category"}</h2>
          <ul>${rows.map((r) => `<li><i style="background:${r.col}"></i>${r.name}<b>${r.k}</b></li>`).join("")}</ul>
        </div>`;
    };

    window.addEventListener("eventhub:update", draw);
    draw();
  }
})();
