// Pure rules for the page that turns Meeplo's email notices off (/baja/?t=<token>): no DOM, no network. Loaded by
// the page as a script (it sets window.MeeploUnsubscribe) and by `node --test tests/` as a CommonJS module.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.MeeploUnsubscribe = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /** The token the email's link carries: 48 lowercase hexadecimal characters (Meeplo-iOS migration 101). */
  function parseToken(search) {
    var value = new URLSearchParams(search || "").get("t");
    if (!value) return null;
    value = value.trim().toLowerCase();
    return /^[0-9a-f]{48}$/.test(value) ? value : null;
  }

  /** The send-email function's address that turns the emails off for `token`. */
  function unsubscribeURL(backendURL, token) {
    return backendURL.replace(/\/+$/, "") + "/functions/v1/send-email?t=" + encodeURIComponent(token);
  }

  /** What the page says after the request: done (200 with unsubscribed), unknown (404) or error (anything else). */
  function outcome(status, body) {
    if (status === 200 && body && body.unsubscribed === true) return "done";
    if (status === 404) return "unknown";
    return "error";
  }

  return {
    parseToken: parseToken,
    unsubscribeURL: unsubscribeURL,
    outcome: outcome,
  };
});
