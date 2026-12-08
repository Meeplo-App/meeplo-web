// The page that turns Meeplo's email notices off. The email links here with its token; nothing happens until the
// person presses the button, because mail scanners open links on their own. The button posts the token to the
// send-email function (Meeplo-iOS migration 101), which needs nothing else.
(function () {
  "use strict";

  var BACKENDS = {
    production: "https://szulqqeyuxjqpynvggvy.supabase.co",
    staging: "https://osakliycgbzjasdyxsam.supabase.co",
    local: "http://127.0.0.1:54321",
  };

  var rules = window.MeeploUnsubscribe;
  var token = rules.parseToken(location.search);
  var $ = function (id) { return document.getElementById(id); };

  function chooseBackend() {
    var isLocalHost = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    var env = new URLSearchParams(location.search).get("env");
    return isLocalHost && env && BACKENDS[env] ? BACKENDS[env] : BACKENDS.production;
  }

  function show(state) {
    ["ask", "done", "unknown", "error", "invalid"].forEach(function (name) {
      $("state-" + name).hidden = name !== state;
    });
    if (state !== "ask") $("state-" + state).focus();
  }

  function unsubscribe() {
    var button = $("unsubscribe");
    button.disabled = true;
    button.textContent = "Un momento…";
    fetch(rules.unsubscribeURL(chooseBackend(), token), { method: "POST" })
      .then(function (response) {
        return response.json().catch(function () { return null; }).then(function (body) {
          return rules.outcome(response.status, body);
        });
      })
      .catch(function () { return "error"; })
      .then(function (result) {
        button.disabled = false;
        button.textContent = "Dejar de recibir estos correos";
        show(result);
      });
  }

  if (!token) {
    show("invalid");
    return;
  }
  $("unsubscribe").addEventListener("click", unsubscribe);
  $("retry").addEventListener("click", function () { show("ask"); unsubscribe(); });
  show("ask");
})();
