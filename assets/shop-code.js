// The page that tells a store to finish connecting its Shopify in the panel of Meeplo inside it, where the store shows by
// itself. Meeplo's app opens it (the `shopify` Edge Function sends here). It also has a code to write in that panel, for a
// store that does not show. The code comes after the # of the address, which no server gets, and leaves this page only when
// it is copied.
(function () {
  "use strict";

  // Meeplo's page in Shopify's app store, from which it is installed. Empty until it exists: the button is not shown.
  var LISTING_URL = "";
  var COPIED_FOR = 2500;

  var rules = window.MeeploShopCode;
  var $ = function (id) { return document.getElementById(id); };

  function show() {
    var code = rules.parseCode(location.hash);
    $("state-code").hidden = !code;
    $("state-invalid").hidden = Boolean(code);
    if (!code) return;
    $("code").textContent = code;
    $("code").setAttribute("aria-label", rules.spelled(code));
    $("install").hidden = !LISTING_URL;
    if (LISTING_URL) $("install-link").href = LISTING_URL;
  }

  function copy() {
    var button = $("copy");
    var said = button.textContent;
    navigator.clipboard.writeText($("code").textContent).then(function () {
      button.textContent = "Copiado";
      $("said").textContent = "Código copiado";
      setTimeout(function () { button.textContent = said; $("said").textContent = ""; }, COPIED_FOR);
    }, function () {
      // Without leave to copy, the code is left selected.
      getSelection().selectAllChildren($("code"));
    });
  }

  $("copy").addEventListener("click", copy);
  window.addEventListener("hashchange", show);
  show();
})();
