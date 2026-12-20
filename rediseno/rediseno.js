// Propuesta de rediseño: lo poco que la página hace con JavaScript. Sin él, todo se lee y todo enlace funciona;
// esto solo ordena las tiendas, marca el encabezado al bajar, mueve el escenario con el puntero y cambia los pasos.
{
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  // La tienda del teléfono que visita va primero, y «Descargar la app» lleva directo a ella.
  const stores = {
    ios: "https://apps.apple.com/mx/app/meeplo/id6824672527",
    android: "https://play.google.com/store/apps/details?id=com.meeplo.meeploapp",
  };
  const ua = navigator.userAgent || "";
  const uaPlatform = (navigator.userAgentData && navigator.userAgentData.platform) || "";
  const platform = /Android/i.test(uaPlatform) || /Android/.test(ua) ? "android"
    : /iPhone|iPod|iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "ios" : "other";
  root.classList.add("is-" + platform);
  if (platform !== "other") {
    for (const a of document.querySelectorAll("[data-store-cta]")) a.href = stores[platform];
  }

  // El menú de teléfono se cierra al elegir un destino.
  const menu = document.querySelector(".menu");
  if (menu) menu.addEventListener("click", (e) => { if (e.target.closest("a")) menu.open = false; });

  // Una línea bajo el encabezado en cuanto la página se mueve.
  const top = document.querySelector(".top");
  const onScroll = () => top.classList.toggle("is-scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // El escenario sigue un poco al puntero: cada sticker según su profundidad.
  const stage = document.querySelector("[data-parallax]");
  const fine = matchMedia("(pointer: fine)");
  if (stage) {
    let frame = 0;
    const set = (x, y) => { stage.style.setProperty("--mx", x.toFixed(3)); stage.style.setProperty("--my", y.toFixed(3)); };
    for (const el of stage.querySelectorAll("[data-depth]")) el.style.setProperty("--d", el.dataset.depth);
    addEventListener("pointermove", (e) => {
      if (!fine.matches || calm.matches) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = stage.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 1.2)));
        const y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 1.2)));
        set(-x, -y);
      });
    }, { passive: true });
    calm.addEventListener("change", () => set(0, 0));
  }

  // Cómo funciona: dos pestañas, tres pasos cada una, y el teléfono que muestra el paso elegido.
  const how = document.querySelector("[data-how]");
  if (how) {
    const tabs = [...how.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
    const screens = [...how.querySelectorAll(".scr")];
    const STEP_MS = 5500;
    let timer = 0;
    let visible = false;
    let touched = false;

    const steps = () => [...panels.find((p) => !p.hidden).querySelectorAll(".step")];
    const show = (step) => {
      for (const s of how.querySelectorAll(".step")) s.setAttribute("aria-pressed", String(s === step));
      for (const s of screens) s.classList.toggle("on", s.dataset.screen === step.dataset.screen);
      // Reinicia la barra de avance del paso.
      const bar = step.querySelector(".step__bar");
      bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = "";
    };
    const choose = (i) => {
      tabs.forEach((t, j) => {
        t.setAttribute("aria-selected", String(i === j));
        t.tabIndex = i === j ? 0 : -1;
        panels[j].hidden = i !== j;
      });
      show(steps()[0]);
    };
    const next = () => {
      const list = steps();
      const at = list.findIndex((s) => s.getAttribute("aria-pressed") === "true");
      if (at < list.length - 1) return show(list[at + 1]);
      const tab = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
      choose((tab + 1) % tabs.length);
    };
    const play = () => {
      clearInterval(timer);
      const on = visible && !touched && !calm.matches;
      how.classList.toggle("is-playing", on);
      if (on) timer = setInterval(next, STEP_MS);
    };
    const stop = () => { touched = true; play(); };

    tabs.forEach((t, i) => {
      t.addEventListener("click", () => { stop(); choose(i); });
      t.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const j = (i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
        stop(); choose(j); tabs[j].focus();
      });
    });
    for (const s of how.querySelectorAll(".step")) s.addEventListener("click", () => { stop(); show(s); });

    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) visible = e.isIntersecting;
      play();
    }, { threshold: 0.35 });
    seen.observe(how);
    calm.addEventListener("change", play);
  }

  // «En venta ahora»: los anuncios reales, del mismo catálogo público que /buscar/ (browse_catalog_page, sin cuenta).
  // Si no responde, la sección y la cifra se van: el sitio nunca muestra anuncios inventados. Solo una copia de
  // demostración (data-demo) cambia la falla por juegos de ejemplo, marcados como tales.
  const live = document.querySelector("[data-live]");
  const listingRules = window.MeeploListing;
  const catalogRules = window.MeeploCatalog;
  if (live && listingRules && catalogRules) {
    const BACKENDS = {
      production: { url: "https://szulqqeyuxjqpynvggvy.supabase.co", key: "sb_publishable_6C523n0LIzhj56sVMvh5NA_y_7yM41w" },
      staging: { url: "https://osakliycgbzjasdyxsam.supabase.co", key: "sb_publishable_tJmwwVKApf6blc5Rs10JwA_dkgGtYTc" },
    };
    // ?env=staging solo en localhost, como en las demás páginas.
    const env = new URLSearchParams(location.search).get("env");
    const backend = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && BACKENDS[env] ? BACKENDS[env] : BACKENDS.production;
    const RAIL_SIZE = 12;
    const rail = live.querySelector("[data-live-rail]");
    const total = document.querySelector("[data-live-total]");

    const el = (tag, cls, text) => {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      return n;
    };
    const meta = (item) => {
      const parts = [listingRules.labels.category[item.category]];
      if (item.is_expansion) parts.push("Expansión");
      return parts.filter(Boolean).join(" · ");
    };
    const card = (item, photo) => {
      const li = el("li", "lcard");
      const a = el("a");
      a.href = item.href || catalogRules.listingURL(item).replace("https://meeplo.com.mx", "..");
      const figure = el("span", "lcard__photo");
      if (photo) figure.append(photo);
      else figure.classList.add("missing");
      const condition = listingRules.labels.condition[item.condition];
      if (condition) figure.append(el("span", "lbadge lbadge--" + item.condition, condition));
      const body = el("span", "lcard__body");
      body.append(el("span", "lcard__title", item.title), el("span", "lcard__meta", meta(item)), el("span", "lcard__price", catalogRules.cardPrice(item)));
      a.append(figure, body);
      li.append(a);
      return li;
    };
    const realPhoto = (item) => {
      if (!item.card_path) return null;
      const img = new Image(400, 300);
      img.src = listingRules.photoURL(backend.url, item.card_path);
      img.alt = catalogRules.imageAlt(item);
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => { img.parentElement.classList.add("missing"); img.remove(); });
      return img;
    };
    const fill = (cards) => {
      rail.textContent = "";
      rail.append(...cards);
      rail.removeAttribute("aria-busy");
      updateNav();
    };
    const sample = () => {
      const games = [
        ["Valle de Faroles", "box-faroles", "like_new", "family", 480],
        ["Ruta Cósmica", "box-cosmica", "sealed", "strategy", 650],
        ["Mercado de Cacao", "box-cacao", "good", "strategy", 390],
        ["Isla Tortuga", "box-tortuga", "like_new", "family", 540],
        ["Torre de Dados", "box-dados", "acceptable", "party", 220],
        ["Jardín de Losetas", "box-losetas", "good", "abstract", 310],
      ];
      fill(games.map(([title, box, condition, category, price]) => {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 100 100");
        svg.setAttribute("aria-hidden", "true");
        const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
        use.setAttribute("href", "#" + box);
        svg.append(use);
        const holder = el("span", "lcard__box");
        holder.append(svg);
        return card({ title, condition, category, price_amount: price, price_currency: "MXN", href: "../buscar/" }, holder);
      }));
      live.querySelector("[data-live-note]").hidden = false;
    };
    const give = () => (live.hasAttribute("data-demo") ? sample() : (live.hidden = true));

    fetch(backend.url + "/rest/v1/rpc/browse_catalog_page", {
      method: "POST",
      headers: { apikey: backend.key, Authorization: "Bearer " + backend.key, "Content-Type": "application/json" },
      body: JSON.stringify({ p_query: null, p_limit: RAIL_SIZE, p_offset: 0 }),
    })
      .then((r) => { if (!r.ok) throw new Error("browse_catalog_page: " + r.status); return r.json(); })
      .then((data) => {
        const items = (data && data.listings) || [];
        if (!items.length) return give();
        fill(items.map((item) => card(item, realPhoto(item))));
        if (total && data.total > 0) {
          total.querySelector("b").textContent = catalogRules.countText(data.total);
          total.hidden = false;
        }
      })
      .catch(give);

    // Flechas en escritorio: avanzan una pantalla del carril.
    const arrows = live.querySelectorAll("[data-rail]");
    function updateNav() {
      const end = rail.scrollWidth - rail.clientWidth - 4;
      arrows.forEach((b) => { b.disabled = b.dataset.rail === "-1" ? rail.scrollLeft <= 4 : rail.scrollLeft >= end; });
    }
    arrows.forEach((b) => b.addEventListener("click", () => {
      rail.scrollBy({ left: Number(b.dataset.rail) * rail.clientWidth * 0.8, behavior: calm.matches ? "auto" : "smooth" });
    }));
    rail.addEventListener("scroll", updateNav, { passive: true });
    updateNav();
  }

  // Los meeples del quiz brincan al tocarlos.
  for (const m of document.querySelectorAll(".parade li")) {
    m.addEventListener("pointerdown", () => {
      if (calm.matches) return;
      m.classList.remove("hop");
      void m.offsetWidth;
      m.classList.add("hop");
    });
    m.addEventListener("animationend", () => m.classList.remove("hop"));
  }
}
