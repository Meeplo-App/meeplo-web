// The public publisher page (/e/?s=<slug>, Meeplo-iOS P164): reads one public publisher through
// browse_publisher_page and renders it read-only, as the iPhone draws it (design §5.1, «como la tienda»): over a cover
// in its brand colour (its photo when it has one), in white on the cover's shade, «✦ EDITORIAL FUNDADORA» above the
// logo and the name, «Editorial» under the name, «Editorial verificada» only when it is, the description and its
// Instagram, site and e-mail buttons (the first filled in its colour, the rest with a border); then its city and its
// guides in «En preventa», «Próximamente» and «Sus juegos», with no section and no text when it has none. No chat and no
// reviews (decided).
//
// It counts with log_publisher_stat (platform web, contract §4b): one view per publisher and browser session, the
// share button, and the taps on its site, Instagram and e-mail, each with the visit's source (`?o=`; `ficha` from a
// guide). Opening one of its guides is not a page metric: the guide counts its view, with the source `editorial`.
(function () {
  "use strict";

  var REASONS = {
    publisher: "Para ver la editorial en la app y guardar sus juegos en tus deseos necesitas la app.",
    default: "Para seguir necesitas la app.",
  };

  var listing = window.MeeploListing;
  var rules = window.MeeploGuide;
  var shell = window.MeeploShell;
  var $ = shell.$;
  var slug = rules.parsePublisherSlug(location.search);
  var source = rules.parseSource(location.search);

  function counter(metric) { return function () { shell.countPublisher(slug, metric, source); }; }

  function render(state) {
    $("publisher").hidden = state.kind !== "found";
    $("unavailable").hidden = state.kind !== "unavailable";
    $("generic").hidden = state.kind !== "generic";
    if (state.kind === "found") {
      fillPublisher(state.data);
      shell.countPublisherViewOnce(slug, source);
    } else {
      shell.noindex();
    }
    shell.showBanner();
  }

  function fillPublisher(publisher) {
    shell.setSearchTags(rules.publisherTitle(publisher), rules.publisherDescription(publisher), rules.publisherURL(slug),
                        rules.NOINDEX_PUBLISHERS);
    $("name").textContent = publisher.name;
    $("verified").hidden = !publisher.is_verified;
    $("founder").hidden = !publisher.is_founder;
    $("description").textContent = publisher.description || "";
    $("description").hidden = !publisher.description;
    if (publisher.logo_path) {
      var logo = $("logo");
      logo.src = rules.publisherPhotoURL(shell.backend.url, publisher.logo_path);
      logo.alt = "Logo de " + publisher.name;
      logo.hidden = false;
      $("logo-fallback").hidden = true;
    } else {
      $("logo-fallback").textContent = publisher.name.trim().charAt(0).toUpperCase();
    }

    $("city").textContent = publisher.city || "";
    $("facts").hidden = !publisher.city;
    fillContacts(publisher);
    fillCover(publisher);

    shell.wireShare($("share"), $("share-done"),
                    { title: publisher.name + " · Meeplo", text: rules.publisherDescription(publisher), url: rules.publisherURL(slug) },
                    counter("share"));

    fillGuides(Array.isArray(publisher.guides) ? publisher.guides : []);
  }

  // The cover as the apps' store page draws it: the brand colour (purple when missing), the photo when there is one
  // (else the pattern); white text on its shade, or dark text with no shade over a light colour with no photo;
  // the filled button's text follows the colour.
  function fillCover(publisher) {
    var cover = $("cover");
    var color = rules.publisherBrandColor(publisher);
    cover.style.setProperty("--brand", color);
    cover.style.setProperty("--on-brand", rules.brandTextIsDark(color) ? "#1b1830" : "#fff");
    var path = rules.publisherCoverPath(publisher);
    cover.classList.toggle("with-photo", !!path);
    // Its pattern is the board's; no photo and a light colour: dark text, as the iPhone does.
    cover.classList.toggle("dark-text", listing.coverIsDark(!!path, color, "board"));
    if (path) {
      cover.style.setProperty("--cover-photo", 'url("' + rules.publisherPhotoURL(shell.backend.url, path) + '")');
      cover.style.setProperty("--cover-focus", Math.round(rules.publisherCoverFocus(publisher) * 100) + "%");
    } else {
      cover.style.removeProperty("--cover-photo");
      cover.style.removeProperty("--cover-focus");
    }
  }

  // Instagram, Sitio web and Correo over the cover, only those present, then the app and «Compartir»: the first filled.
  var CONTACT_METRIC = { instagram: "instagram_tap", site: "site_tap", email: "email_tap" };
  function fillContacts(publisher) {
    var links = $("links");
    links.textContent = "";
    var buttons = rules.publisherCoverButtons(publisher);
    $("open-in-app").classList.toggle("filled", buttons[0].kind === "app");
    buttons.forEach(function (contact) {
      if (contact.kind === "app" || contact.kind === "share") return;
      var a;
      if (contact.kind === "email") {
        a = document.createElement("a");
        a.href = contact.href;
        a.textContent = contact.label;
        a.addEventListener("click", counter(CONTACT_METRIC.email));
        a.setAttribute("aria-label", contact.label + " a " + publisher.name);
      } else {
        a = shell.linkOut(contact.label, contact.href, null, counter(CONTACT_METRIC[contact.kind]));
        // The visible text starts the name («Instagram de X»), and the link opens another tab.
        a.setAttribute("aria-label", contact.label + " de " + publisher.name + " (se abre en otra pestaña)");
      }
      a.classList.toggle("filled", contact.filled);
      links.appendChild(a);
    });
  }

  // «Sus juegos»: each card with its official photo and credit (else a listing's photo, else its colour), its name,
  // players and length, «Nueva», «Preventa» or «Próximamente», and how many are for sale.
  function fillGuides(guides) {
    var holder = $("sections");
    holder.textContent = "";
    rules.publisherSections(guides.filter(function (card) { return card && rules.normalizeSlug(card.slug, 1); })).forEach(function (section) {
      var block = document.createElement("section");
      block.className = "block";
      block.setAttribute("aria-labelledby", "title-" + section.id);
      var title = shell.text("h2", "block-title", section.title);
      title.id = "title-" + section.id;
      var list = document.createElement("ul");
      list.className = "guide-cards wide";
      block.appendChild(title);
      block.appendChild(list);
      holder.appendChild(block);
      fillCards(list, section.guides);
    });
  }

  function fillCards(list, guides) {
    guides.forEach(function (card) {
      if (!card || !rules.normalizeSlug(card.slug, 1)) return;
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.className = "guide-card";
      a.href = shell.href(rules.guidePathFromPublisher(card.slug));
      a.style.setProperty("--guide", rules.guideColor(card.color));
      var art = document.createElement("span");
      art.className = "art-box";
      var picture = rules.cardPicture(card);
      if (picture) {
        var img = document.createElement("img");
        img.src = shell.photoURL(picture);
        img.alt = picture.credit ? "Foto de " + card.name : "Foto de un anuncio de " + card.name;
        img.loading = "lazy";
        art.appendChild(img);
        if (picture.credit) art.appendChild(shell.text("span", "photo-credit", picture.credit));
      } else {
        art.appendChild(shell.text("span", "motif motif-" + (card.motif || "mosaic"), ""));
      }
      var labels = [card.is_new ? "Nueva" : null, rules.releaseLabel(card.release_status)].filter(Boolean);
      if (labels.length) {
        var badges = document.createElement("span");
        badges.className = "card-badges";
        labels.forEach(function (label) { badges.appendChild(shell.text("span", label === "Nueva" ? "badge" : "badge release", label)); });
        art.appendChild(badges);
      }
      a.appendChild(art);
      a.appendChild(shell.text("span", "title", card.name));
      if (card.hook) a.appendChild(shell.text("span", "hook-line", card.hook));
      a.appendChild(shell.text("span", "line", rules.cardLine(card)));
      var available = rules.availability(card, listing.formatPrice);
      if (available) a.appendChild(shell.text("span", "line strong", available));
      li.appendChild(a);
      list.appendChild(li);
    });
  }

  shell.fillStores();
  shell.wireSheet(REASONS, slug ? { kind: "publisher", slug: slug } : null);
  if (!slug) {
    render({ kind: "generic" });
  } else {
    shell.appArgument(rules.publisherURL(slug));
    shell.read("browse_publisher_page", { p_slug: slug }).then(render);
  }

  window.MeeploPage = { render: render, slug: slug, source: source, backend: shell.backend.url };
})();
