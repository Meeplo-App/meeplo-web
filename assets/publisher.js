// The public publisher page (/e/?s=<slug>, Meeplo-iOS P164): reads one public publisher through
// browse_publisher_page and renders it read-only, as design §6 draws it: logo, name, «Editorial verificada»,
// «Editorial fundadora», description, city, its site, Instagram and (only when it asked) a generic e-mail, then its
// guides. No chat and no reviews (decided).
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
    shell.setSearchTags(rules.publisherTitle(publisher), rules.publisherDescription(publisher), rules.publisherURL(slug));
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
    var links = $("links");
    links.textContent = "";
    var website = rules.safeURL(publisher.website);
    if (website) links.appendChild(shell.linkOut("Sitio web", website, null, counter("site_tap")));
    if (publisher.instagram) {
      links.appendChild(shell.linkOut("Instagram @" + publisher.instagram, rules.instagramURL(publisher.instagram), null,
                                      counter("instagram_tap")));
    }
    if (publisher.contact_email) {
      var mail = document.createElement("a");
      mail.href = "mailto:" + publisher.contact_email;
      mail.textContent = publisher.contact_email;
      mail.addEventListener("click", counter("email_tap"));
      links.appendChild(mail);
    }
    links.hidden = !links.children.length;

    shell.wireShare($("share"), $("share-done"),
                    { title: publisher.name + " · Meeplo", text: rules.publisherDescription(publisher), url: rules.publisherURL(slug) },
                    counter("share"));

    fillGuides(Array.isArray(publisher.guides) ? publisher.guides : [], publisher.name);
  }

  // «Sus juegos»: each card with its official photo and credit (else a listing's photo, else its colour), its name,
  // players and length, «Nueva», «Preventa» or «Próximamente», and how many are for sale.
  function fillGuides(guides, publisherName) {
    var list = $("guides");
    list.textContent = "";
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
    $("guides-empty").hidden = list.children.length > 0;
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
