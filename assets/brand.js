// Lo que el encabezado compartido (brand.css) hace con JavaScript, en todas las páginas. Sin él, el menú abre y
// cierra con su botón y «Descargar la app» lleva a la sección de descarga de la portada.
{
  const root = document.documentElement;

  // «Descargar la app» lleva directo a la tienda del teléfono que visita.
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

  // El menú de teléfono se cierra al elegir un destino, al tocar fuera o con Escape.
  const menu = document.querySelector(".top .menu");
  if (menu) {
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) menu.open = false; });
    document.addEventListener("click", (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.open) { menu.open = false; menu.querySelector("summary").focus(); }
    });
  }

  // Una línea bajo el encabezado en cuanto la página se mueve.
  const top = document.querySelector(".top");
  if (top) {
    const onScroll = () => top.classList.toggle("is-scrolled", scrollY > 8);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // El índice de un texto largo: abierto en pantallas anchas, y marca la sección que se está leyendo.
  const toc = document.querySelector(".document aside details");
  if (toc) {
    if (matchMedia("(min-width: 901px)").matches) toc.open = true;
    const links = new Map();
    for (const a of toc.querySelectorAll('a[href^="#"]')) {
      const target = document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1)));
      if (target) links.set(target, a);
    }
    if (links.size && "IntersectionObserver" in window) {
      let current = null;
      const seen = new Set();
      const mark = () => {
        const visible = [...links.keys()].filter((el) => seen.has(el));
        const first = visible.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
        if (!first || first === current) return;
        if (current) links.get(current).removeAttribute("aria-current");
        current = first;
        links.get(current).setAttribute("aria-current", "true");
      };
      const io = new IntersectionObserver((entries) => {
        for (const e of entries) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }
        mark();
      }, { rootMargin: "-90px 0px -55% 0px" });
      for (const el of links.keys()) io.observe(el);
    }
  }
}
