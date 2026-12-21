/* EventHub — Liquid Glass ефекти и жива диаграма „Събития по категория“ */
(() => {
  const $ = (s, r = document) => r.querySelector(s);

  /* 0. SVG филтър за пречупване на фона (Chrome / Edge Liquid Glass) */
  if (!$("#lg")) {
    document.body.insertAdjacentHTML(
      "afterbegin",
      `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
        <filter id="lg" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".007 .011" numOctaves="2" seed="4" result="n"/>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="22" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </svg>`
    );
  }

 /* 1. Оптичен отблясък, който следва курсора (throttled, без трептене) */
  let rafId = null;
  let lastEl = null;
  let lastX = 0;
  let lastY = 0;

  document.addEventListener(
    "pointermove",
    (e) => {
      const el = e.target?.closest?.(".card,.metric-item,.form-card,.dash-donut");
      if (!el) return;
      lastEl = el;
      lastX = e.clientX;
      lastY = e.clientY;
      if (rafId !== null) return;

      rafId = requestAnimationFrame(() => {
        const target = lastEl;
        const x = lastX;
        const y = lastY;
        rafId = null;
        if (!target || !target.isConnected) return;
        const r = target.getBoundingClientRect();
        target.style.setProperty("--mx", `${Math.round(x - r.left)}px`);
        target.style.setProperty("--my", `${Math.round(y - r.top)}px`);
      });
    },
    { passive: true }
  );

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

  /* 3. Конфети в Contrast Orange палитра при успех */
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

  /* 4. Донът-диаграма „Събития по категория“ (Supabase + Демо събития) */
  const grid = $("#events-grid");
  const host = $(".page-header");
  if (grid && host) {
    const panel = document.createElement("section");
    panel.className = "dash-donut";
    host.append(panel);

    const cats = [
      { key: "Технологии", aliases: ["технологии", "technology", "tech"], col: "#ff5500" },
      { key: "Култура", aliases: ["култура", "culture"], col: "#f59e0b" },
      { key: "Спорт", aliases: ["спорт", "sports", "sport"], col: "#06b6d4" }
    ];

    const draw = () => {
      const evs = Array.isArray(window.__eventhubEvents) ? window.__eventhubEvents : [];
      const bg = document.documentElement.lang !== "en";
      const total = evs.length;
      const denom = total || 1;
      let acc = 0;

      const rows = cats.map((c) => {
        const count = evs.filter((e) =>
          c.aliases.includes(String(e.category || "").trim().toLowerCase())
        ).length;
        const name = $(`.pill[data-cat="${c.key}"]`)?.textContent?.trim() || c.key;
        return { col: c.col, k: count, name };
      });

      const stops = rows
        .map((r) => {
          const start = acc;
          acc += (r.k / denom) * 100;
          return `${r.col} ${start}% ${acc}%`;
        })
        .join(",");

      panel.innerHTML = `
        <div class="donut-wrap">
          <div class="donut" style="background:conic-gradient(${stops}, rgba(148,163,184,0.22) ${acc}% 100%)"></div>
          <b>${total}<small>${bg ? "събития" : "events"}</small></b>
        </div>
        <div>
          <h2>${bg ? "Събития по категория" : "Events by category"}</h2>
          <ul>${rows.map((r) => `<li><i style="background:${r.col}"></i>${r.name}<b>${r.k}</b></li>`).join("")}</ul>
        </div>`;
    };

    window.addEventListener("eventhub:update", draw);
    new MutationObserver(draw).observe(grid, { childList: true });
    new MutationObserver(draw).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"]
    });
    draw();
  }
})();
