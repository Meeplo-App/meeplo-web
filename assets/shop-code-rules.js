// Pure rules for the page that shows a store the code it writes in its Shopify (/tiendas/codigo/#c=ABCD-2345): no DOM, no
// network. Loaded by the page as a script (it sets window.MeeploShopCode) and by `node --test` as a CommonJS module.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.MeeploShopCode = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // Eight letters and numbers, without those that are taken for another: 0, O, 1, I and L.
  var CODE = /^[A-HJKMNP-Z2-9]{8}$/;

  /** The code after the # of the address, written as ABCD-2345, or null without a whole one. */
  function parseCode(hash) {
    var value = new URLSearchParams(String(hash || "").replace(/^#/, "")).get("c") || "";
    var letters = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    return CODE.test(letters) ? letters.slice(0, 4) + "-" + letters.slice(4) : null;
  }

  /** The code as a screen reader should say it: one by one. */
  function spelled(code) {
    return code.replace("-", "").split("").join(" ");
  }

  return { parseCode: parseCode, spelled: spelled };
});
