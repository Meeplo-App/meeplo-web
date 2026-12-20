// La portada: lo poco que hace con JavaScript. Sin él, todo se lee y todo enlace funciona; esto mueve el escenario
// con el puntero, cambia los pasos, cuenta «La vida de un juego» al bajar, trae los anuncios reales y suelta los
// meeples. El encabezado y la tienda de cada teléfono son de brand.js.
{
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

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

  // El banner del quiz: su meeple cambia de color cada poco, como cuando el quiz revela el tuyo. Solo mientras se ve
  // y la pestaña está al frente; cada imagen se carga antes de mostrarla, así nunca parpadea un hueco.
  const shuffle = document.querySelector("[data-meeple-shuffle]");
  if (shuffle) {
    const COLORS = ["morado", "rojo", "amarillo", "azul", "rosa", "verde", "naranja", "celeste", "negro", "fucsia", "blanco", "cafe", "gris", "mantequilla"];
    const EVERY = 1500;
    const folder = shuffle.getAttribute("src").replace(/[^/]+\.png$/, "");
    let at = 0, timer = 0, seen = false;
    const next = () => {
      const color = COLORS[(at + 1) % COLORS.length];
      const img = new Image();
      img.src = folder + color + ".png";
      img.decode().then(() => {
        at = (at + 1) % COLORS.length;
        shuffle.src = img.src;
        shuffle.classList.remove("is-pop");
        void shuffle.offsetWidth;
        shuffle.classList.add("is-pop");
      }, () => { at = (at + 1) % COLORS.length; });
    };
    const run = () => {
      clearInterval(timer);
      timer = seen && !document.hidden && !calm.matches ? setInterval(next, EVERY) : 0;
    };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(shuffle);
    document.addEventListener("visibilitychange", run);
    calm.addEventListener("change", run);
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

  // «La vida de un juego»: la sección se queda fija y cambia de escena al bajar. Sin esto, las escenas se leen
  // como lista. En pantallas muy bajas (un teléfono acostado) también se queda como lista.
  const story = document.querySelector("[data-story]");
  const roomy = matchMedia("(min-height: 520px)");
  if (story && roomy.matches) {
    const SCENES = 5;
    const track = story.querySelector(".story__track");
    story.classList.add("is-pinned");
    let scene = 0;
    let frame = 0;
    const progress = () => {
      const total = track.offsetHeight - innerHeight;
      return Math.min(1, Math.max(0, -track.getBoundingClientRect().top / Math.max(1, total)));
    };
    const update = () => {
      frame = 0;
      const p = progress();
      story.style.setProperty("--p", p.toFixed(4));
      const next = Math.min(SCENES, Math.floor(p * SCENES) + 1);
      if (next !== scene) { scene = next; story.dataset.ch = String(scene); }
    };
    addEventListener("scroll", () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
    addEventListener("resize", update);
    update();

    // Ir a una escena: al centro de su tramo.
    const goTo = (n) => {
      const total = track.offsetHeight - innerHeight;
      const top = track.getBoundingClientRect().top + scrollY + total * ((n - 0.5) / SCENES);
      scrollTo({ top, behavior: calm.matches ? "auto" : "smooth" });
    };
    for (const b of story.querySelectorAll("[data-go]")) b.addEventListener("click", () => goTo(Number(b.dataset.go)));
    // Con teclado, un enlace de una escena que no se ve la trae a la vista.
    for (const c of story.querySelectorAll("[data-chap]")) {
      c.addEventListener("focusin", () => { if (story.dataset.ch !== c.dataset.chap) goTo(Number(c.dataset.chap)); });
    }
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
      a.href = item.href || catalogRules.listingURL(item).replace("https://meeplo.com.mx", "");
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
        return card({ title, condition, category, price_amount: price, price_currency: "MXN", href: "./buscar/" }, holder);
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

  // Los 14 meeples del quiz: se apilan en una charola y se pueden agarrar y lanzar. Cada uno es un círculo con
  // gravedad, rebote y un poco de giro. La pila se calcula antes de dibujarla, así nunca empiezan escondidos;
  // al entrar en pantalla brincan una vez. Con movimiento reducido se quedan quietos en su pila.
  const tray = document.querySelector("[data-pile]");
  if (tray) {
    const GRAVITY = 2600;       // px/s²
    const BOUNCE = 0.32;
    const AIR = 0.25;           // pérdida de velocidad por segundo en el aire
    const SPIN_DRAG = 1.6;
    const STEP = 1 / 240;
    const MAX_THROW = 2800;
    let seed = 11;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    tray.classList.add("is-live");
    for (const img of tray.querySelectorAll("img")) img.src = img.getAttribute("src").replace("/meeple/", "/meeple/recorte/");
    const bodies = [...tray.querySelectorAll("li")].map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0, a: 0, w: 0 }));
    let W = 0, H = 0, size = 0, r = 0;
    let held = null, grab = { x: 0, y: 0, t: 0 }, frame = 0, last = 0, quiet = 0;

    const measure = () => {
      W = tray.clientWidth; H = tray.clientHeight;
      size = Math.round(Math.min(W / 4.4, H / 3, 130));
      r = size * 0.43;
      tray.style.setProperty("--size", size + "px");
    };
    const draw = () => {
      for (const b of bodies) b.el.style.transform = `translate(${(b.x - size / 2).toFixed(1)}px, ${(b.y - size / 2).toFixed(1)}px) rotate(${b.a.toFixed(3)}rad)`;
    };
    const step = (dt) => {
      const air = Math.exp(-AIR * dt), spin = Math.exp(-SPIN_DRAG * dt);
      for (const b of bodies) {
        if (b === held) continue;
        b.vy += GRAVITY * dt;
        b.vx *= air; b.vy *= air; b.w *= spin;
        b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt;
      }
      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < bodies.length; i++) {
          const A = bodies[i];
          if (A !== held) {
            if (A.y > H - r) { A.y = H - r; if (A.vy > 0) A.vy *= -BOUNCE; A.vx *= 0.96; A.w = A.w * 0.8 + (A.vx / r) * 0.2; }
            if (A.y < r - H) A.y = r - H;
            if (A.x < r) { A.x = r; if (A.vx < 0) A.vx *= -BOUNCE; }
            if (A.x > W - r) { A.x = W - r; if (A.vx > 0) A.vx *= -BOUNCE; }
          }
          for (let k = i + 1; k < bodies.length; k++) {
            const B = bodies[k];
            const dx = B.x - A.x, dy = B.y - A.y, d2 = dx * dx + dy * dy, min = 2 * r;
            if (d2 >= min * min || d2 < 0.0001) continue;
            const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, over = min - d;
            const ma = A === held ? 0 : 1, mb = B === held ? 0 : 1, sum = ma + mb;
            if (!sum) continue;
            A.x -= nx * over * ma / sum; A.y -= ny * over * ma / sum;
            B.x += nx * over * mb / sum; B.y += ny * over * mb / sum;
            const rel = (B.vx - A.vx) * nx + (B.vy - A.vy) * ny;
            if (rel < 0) {
              const j = (-(1 + BOUNCE) * rel) / sum;
              A.vx -= j * nx * ma; A.vy -= j * ny * ma; B.vx += j * nx * mb; B.vy += j * ny * mb;
              const slide = (B.vx - A.vx) * -ny + (B.vy - A.vy) * nx;
              A.w += (slide / r) * 0.12 * ma; B.w -= (slide / r) * 0.12 * mb;
            }
          }
        }
      }
    };
    // Una pila natural: se sueltan uno tras otro y se deja correr el tiempo antes de dibujar.
    const settle = () => {
      measure();
      bodies.forEach((b, i) => {
        b.x = r + rand() * (W - 2 * r); b.y = -i * r * 1.6 - r;
        b.vx = (rand() - 0.5) * 300; b.vy = 0; b.a = (rand() - 0.5) * 5; b.w = (rand() - 0.5) * 8;
      });
      for (let i = 0; i < 2400; i++) step(STEP);
      for (const b of bodies) { b.vx = b.vy = b.w = 0; }
      draw();
    };
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      for (let t = 0; t < dt; t += STEP) step(STEP);
      draw();
      const moving = held || bodies.some((b) => Math.abs(b.vx) + Math.abs(b.vy) > 12);
      quiet = moving ? 0 : quiet + dt;
      frame = quiet > 0.6 ? 0 : requestAnimationFrame(loop);
    };
    const wake = () => { quiet = 0; if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop); } };
    const hop = () => {
      if (calm.matches) return;
      for (const b of bodies) { b.vy = -(900 + rand() * 900); b.vx += (rand() - 0.5) * 500; b.w += (rand() - 0.5) * 14; }
      wake();
    };

    settle();
    new IntersectionObserver((entries, seen) => {
      if (entries.some((e) => e.isIntersecting)) { seen.disconnect(); setTimeout(hop, 250); }
    }, { threshold: 0.5 }).observe(tray);
    new ResizeObserver(() => {
      const w = W;
      measure();
      if (w && Math.abs(w - tray.clientWidth) > 1) { for (const b of bodies) b.x = Math.min(W - r, Math.max(r, b.x)); wake(); }
    }).observe(tray);

    // Agarrar y lanzar.
    const point = (e) => { const box = tray.getBoundingClientRect(); return { x: e.clientX - box.left, y: e.clientY - box.top }; };
    tray.addEventListener("pointerdown", (e) => {
      if (calm.matches) return;
      const li = e.target.closest("li");
      if (!li) { hop(); return; }
      held = bodies.find((b) => b.el === li);
      li.setPointerCapture(e.pointerId);
      const p = point(e);
      grab = { x: p.x, y: p.y, t: performance.now() };
      held.vx = held.vy = 0;
      li.style.zIndex = "2";
      wake();
    });
    tray.addEventListener("pointermove", (e) => {
      if (!held) return;
      const p = point(e), now = performance.now(), dt = Math.max(0.008, (now - grab.t) / 1000);
      held.vx = (p.x - grab.x) / dt; held.vy = (p.y - grab.y) / dt;
      held.x = Math.min(W - r, Math.max(r, p.x)); held.y = Math.min(H - r, Math.max(r - H, p.y));
      held.w = held.vx / r * 0.4;
      grab = { x: p.x, y: p.y, t: now };
    });
    const release = () => {
      if (!held) return;
      const speed = Math.hypot(held.vx, held.vy);
      if (speed > MAX_THROW) { held.vx *= MAX_THROW / speed; held.vy *= MAX_THROW / speed; }
      if (performance.now() - grab.t > 90) { held.vx = 0; held.vy = 0; }
      held.el.style.zIndex = "";
      held = null;
      wake();
    };
    tray.addEventListener("pointerup", release);
    tray.addEventListener("pointercancel", release);
  }
}
