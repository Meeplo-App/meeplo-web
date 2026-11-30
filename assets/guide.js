// The public game guide page (/j/?s=<slug>, Meeplo-iOS P164): reads one guide through browse_game_guide and renders
// it read-only, as the apps' guide page (GameGuideScreen) shows it, plus what a publisher's guide adds: the official
// photos with their credit, «por Editorial ✓», «Preventa» or «Próximamente», the rulebook and the video (opened
// outside, never embedded) and the publisher's site. «Dónde conseguirlo» lists the newest listings anyone may open,
// each linking to /l/. Deseos and the app's own screens open the download sheet. No chat, no reviews.
//
// It counts with log_guide_stat (platform web): one view per guide and browser session, and the taps the contract
// names, each with the visit's source (`?o=`). The canonical address drops every parameter.
(function () {
  "use strict";

  var REASONS = {
    guide: "Para ver la ficha en la app, guardar el juego en tus deseos y ver quién lo vende cerca necesitas la app.",
    wish: "Para guardar este juego en tus deseos y que te avisemos cuando alguien lo publique cerca necesitas la app.",
    default: "Para seguir necesitas la app.",
  };

  var listing = window.MeeploListing;
  var rules = window.MeeploGuide;
  var shell = window.MeeploShell;
  var $ = shell.$;
  var slug = rules.parseGuideSlug(location.search);
  var source = rules.parseSource(location.search);

  function count(metric) { if (slug) shell.count(slug, metric, source); }
  function counter(metric) { return function () { count(metric); }; }

  // ---- Rendering ------------------------------------------------------------------------------------------------

  function render(state) {
    $("guide").hidden = state.kind !== "found";
    $("unavailable").hidden = state.kind !== "unavailable";
    $("generic").hidden = state.kind !== "generic";
    if (state.kind === "found") {
      fillGuide(state.data);
      shell.countViewOnce(slug, source);
    } else {
      shell.noindex();
    }
    shell.showBanner();
  }

  function fillGuide(guide) {
    shell.setSearchTags(rules.guideTitle(guide), rules.guideDescription(guide), rules.guideURL(slug));
    fillPictures(guide);
    fillHero(guide);
    fillFacts(guide);
    $("summary").textContent = guide.summary || "";
    fillList("steps", rules.strings(guide.steps), "li");
    fillList("why", rules.strings(guide.why), "li");
    fillList("ideal", rules.strings(guide.ideal_for), "li");
    fillList("check", rules.strings(guide.check_parts), "li");
    $("check-block").hidden = !rules.strings(guide.check_parts).length;
    fillRules(guide);
    fillWhere(guide);
    fillSite(guide);
    fillNext(guide.try_next || []);
  }

  // The official photos, each with its credit, as a row that scrolls; without them, the newest listing's photo,
  // which opens that listing, as the apps head the page. Neither: the hero's drawing alone.
  function fillPictures(guide) {
    var photos = rules.officialPhotos(guide);
    var list = $("photos");
    list.textContent = "";
    photos.forEach(function (photo, index) {
      var li = document.createElement("li");
      var figure = document.createElement("figure");
      var img = document.createElement("img");
      img.src = shell.photoURL({ bucket: "publisher-photos", path: photo.path });
      img.alt = "Foto " + (index + 1) + " de " + guide.name;
      if (index > 0) img.loading = "lazy";
      figure.appendChild(img);
      figure.appendChild(shell.text("figcaption", "photo-credit", photo.credit));
      li.appendChild(figure);
      list.appendChild(li);
    });
    list.hidden = !photos.length;

    var cover = guide.cover;
    var showCover = !photos.length && cover && cover.photo_path && cover.listing_id;
    $("cover").hidden = !showCover;
    if (showCover) {
      $("cover").href = shell.href(rules.listingPath(cover.listing_id));
      $("cover-img").src = shell.photoURL({ bucket: "listing-photos", path: cover.photo_path });
      $("cover-img").alt = "Foto de un anuncio de " + guide.name;
      $("cover-caption").textContent = "Foto de un anuncio · " + listing.formatPrice(cover.price_amount, cover.price_currency);
      $("cover").onclick = counter("listing_tap");
    }
    $("motif").hidden = photos.length > 0 || !!showCover;
  }

  function fillHero(guide) {
    $("hero").style.setProperty("--guide", rules.guideColor(guide.color));
    $("motif").className = "motif motif-" + (guide.motif || "mosaic");
    $("name").textContent = guide.name;
    $("hook").textContent = guide.hook || "";
    $("credit").textContent = guide.credit || "";
    $("credit").hidden = !guide.credit;
    $("award").textContent = guide.award ? "🏅 " + guide.award : "";
    $("award").hidden = !guide.award;

    var badges = $("badges");
    badges.textContent = "";
    [guide.is_new ? "Nueva" : null, rules.releaseLabel(guide.release_status)].filter(Boolean).forEach(function (label) {
      badges.appendChild(shell.text("li", label === "Nueva" ? "badge" : "badge release", label));
    });
    badges.hidden = !badges.children.length;
    var date = rules.releaseDateText(guide.release_date, guide.release_status);
    $("release-date").textContent = date || "";
    $("release-date").hidden = !date;

    var publisher = guide.publisher;
    $("by").hidden = !publisher;
    if (publisher) {
      var a = $("publisher-link");
      a.textContent = publisher.name;
      a.href = shell.href(rules.publisherPath(publisher.slug));
      a.onclick = counter("publisher_tap");
      // An SVG element has no `hidden` property: the attribute itself.
      $("publisher-seal").toggleAttribute("hidden", !publisher.is_verified);
    }

    // A preorder happens on the publisher's site, outside Meeplo: its link goes in the hero.
    var box = $("preorder-box");
    box.textContent = "";
    var site = rules.safeURL(guide.publisher_url);
    if (guide.release_status === "preorder" && site) {
      box.appendChild(shell.linkOut("Preventa en el sitio de la editorial", site, "store preorder", counter("site_tap")));
    }
    box.hidden = !box.children.length;

    $("share").onclick = share(guide);
  }

  // The browser's share sheet where there is one, else the link copied. Counted once the sheet is asked for.
  function share(guide) {
    return function () {
      count("share");
      var url = rules.guideURL(slug);
      if (navigator.share) {
        navigator.share({ title: guide.name + " · Meeplo", text: guide.hook || guide.name, url: url }).catch(function () {});
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { $("share-done").textContent = "Enlace copiado"; },
                                                function () { $("share-done").textContent = url; });
      } else {
        $("share-done").textContent = url;
      }
    };
  }

  function fillFacts(guide) {
    var facts = $("facts");
    facts.textContent = "";
    rules.guideFacts(guide).forEach(function (fact) {
      var box = document.createElement("div");
      box.appendChild(shell.text("dt", "", fact.label));
      box.appendChild(shell.text("dd", "", fact.value));
      facts.appendChild(box);
    });
    $("language").textContent = guide.language_note || "";
    $("language").hidden = !guide.language_note;
  }

  function fillList(id, items, tag) {
    var list = $(id);
    list.textContent = "";
    items.forEach(function (item) { list.appendChild(shell.text(tag, "", item)); });
    var block = list.closest("section");
    if (block && id !== "check") block.hidden = !items.length;
  }

  // The rulebook and the video, opened outside Meeplo (a new tab), never embedded (contract §2.2).
  function fillRules(guide) {
    var box = $("rules-links");
    box.textContent = "";
    var pdf = rules.safeURL(guide.rules_url), video = rules.safeURL(guide.video_url);
    if (pdf) box.appendChild(shell.linkOut("Ver PDF", pdf, "more", counter("rules_tap")));
    if (video) box.appendChild(shell.linkOut("Ver video", video, "more", counter("video_tap")));
    $("rules-block").hidden = !box.children.length;
  }

  // «Dónde conseguirlo»: the price range, the six newest listings (never the seller), «Ver n anuncios» in the
  // catalog and Deseos, which needs the app.
  function fillWhere(guide) {
    var price = guide.price;
    $("price").hidden = !price;
    if (price) {
      $("price").textContent = rules.priceRange(price, listing.formatPrice) + " · " + price.count + " anuncios";
    }
    var items = Array.isArray(guide.listings) ? guide.listings : [];
    var list = $("listings");
    list.textContent = "";
    items.forEach(function (item) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = shell.href(rules.listingPath(item.listing_id));
      a.addEventListener("click", counter("listing_tap"));
      var img = document.createElement("img");
      img.alt = "";
      img.loading = "lazy";
      if (item.cover_photo_path) img.src = shell.photoURL({ bucket: "listing-photos", path: item.cover_photo_path });
      else { img.src = "/assets/meeplo.png"; img.className = "placeholder"; }
      a.appendChild(img);
      var words = document.createElement("span");
      words.appendChild(shell.text("span", "title", item.title));
      words.appendChild(shell.text("span", "line", rules.listingLine(item, listing)));
      a.appendChild(words);
      a.appendChild(shell.text("span", "chevron", "›"));
      li.appendChild(a);
      list.appendChild(li);
    });
    $("listings-empty").hidden = items.length > 0;

    var total = guide.listing_count || 0;
    var all = $("all-listings");
    all.hidden = !total;
    if (total) {
      all.textContent = rules.listingsLabel(total);
      all.href = shell.href(rules.searchPath(guide.name));
      all.onclick = counter("where_tap");
    }
    $("wish").hidden = guide.game_id == null;
  }

  // The publisher's page for the game, when it is not a preorder (that one is in the hero).
  function fillSite(guide) {
    var box = $("site-links");
    box.textContent = "";
    var site = rules.safeURL(guide.publisher_url);
    if (site && guide.release_status !== "preorder") {
      box.appendChild(shell.linkOut("Sitio de la editorial", site, "more", counter("site_tap")));
    }
    $("site-block").hidden = !box.children.length;
  }

  // «Si te gustó, prueba»: other guides this page may open, each with the listing's photo or its colour.
  function fillNext(items) {
    var list = $("next");
    list.textContent = "";
    items.forEach(function (item) {
      if (!item || !rules.normalizeSlug(item.slug, 1)) return;
      list.appendChild(guideCard(item, shell.href("/j/?s=" + item.slug), rules.tryNextPicture(item)));
    });
    $("next-block").hidden = !list.children.length;
  }

  function guideCard(item, href, picture) {
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.className = "guide-card";
    a.href = href;
    a.style.setProperty("--guide", rules.guideColor(item.color));
    var art = document.createElement("span");
    art.className = "art-box";
    if (picture) {
      var img = document.createElement("img");
      img.src = shell.photoURL(picture);
      img.alt = "";
      img.loading = "lazy";
      art.appendChild(img);
    } else {
      art.appendChild(shell.text("span", "motif motif-" + (item.motif || "mosaic"), ""));
    }
    a.appendChild(art);
    a.appendChild(shell.text("span", "title", item.name));
    if (item.publisher_name) a.appendChild(shell.text("span", "by-line", "por " + item.publisher_name));
    a.appendChild(shell.text("span", "line", rules.cardLine(item)));
    li.appendChild(a);
    return li;
  }

  // ---- Wiring ---------------------------------------------------------------------------------------------------

  shell.fillStores();
  shell.wireSheet(REASONS, slug ? { kind: "guide", slug: slug } : null);
  if (!slug) {
    render({ kind: "generic" });
  } else {
    shell.appArgument(rules.guideURL(slug));
    shell.read("browse_game_guide", { p_slug: slug }).then(render);
  }

  window.MeeploPage = { render: render, slug: slug, source: source, backend: shell.backend.url };
})();
