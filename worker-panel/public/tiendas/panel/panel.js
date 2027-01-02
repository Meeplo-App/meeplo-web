// The panel's page: asks Meeplo how the shop is and shows it with Shopify's own components, and connects, publishes and
// disconnects it. What to show is decided in rules.js, and the words are in texts.js.
//
// Every question carries a token that Shopify gives for whoever has the page open, good for a minute, so each one asks for its
// own. They go one at a time: two at once could each spend the other's permission.
import { bulkEditorURL, languageOf, marketsURL, nextLook, tidyCode, viewOf } from "./rules.js";
import { pages, texts } from "./texts.js";

const api = document.querySelector('meta[name="meeplo-api"]').content;
const page = document.getElementById("panel");
const language = languageOf(
  window.shopify?.config?.locale, new URLSearchParams(location.search).get("locale"), navigator.language,
);
const words = texts[language];
document.documentElement.lang = language;

/** Longer than Meeplo gives itself to answer. */
const patience = 30_000;
/** Coming back to the page asks again, unless it was asked just before. */
const freshFor = 5_000;
/** What the question before disconnecting may take to go away. */
const longestGoodbye = 1_000;

/**
 * What is on the page: the last answer, and what the store is doing with it. `isOld`: the last time Meeplo did not answer.
 * `isOther`: the store offered is not theirs. `hasCode`: the field for the code is open.
 */
const shown = {
  answer: null, view: null, busy: null, code: "", error: null, askedAt: 0, isOld: false, isHushed: false, isOther: false,
  hasCode: false,
};
let timer = null;
/** The reading that is going on, or the last one. */
let reading = null;

look();
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && !shown.busy && Date.now() - shown.askedAt > freshFor) look();
});

// Asking

/** One action of the panel's function: its answer, or an Error whose message is why there is none. */
async function ask(action, body) {
  // A token whose minute ended on the way is refused once; the next one is new.
  for (const isLastTry of [false, true]) {
    const token = await window.shopify.idToken();
    const response = await fetch(`${api}/${action}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(body ?? {}),
      signal: AbortSignal.timeout(patience),
    });
    const answer = await response.json().catch(() => null);
    if (response.ok && answer) return answer;
    if (response.status !== 401 || isLastTry) throw new Error(answer?.error ?? "OTHER");
  }
}

/** Reads how the shop is and shows it. When that fails, what was on the page stays. */
async function look() {
  shown.busy = "look";
  const isNews = await read();
  // A button may have been pressed meanwhile, which is waiting for this.
  if (shown.busy === "look") shown.busy = null;
  if (!shown.view) return showFailure();
  // The same again leaves the page alone, with whatever is being typed in it.
  if (isNews) show();
}

/** Whether there is something new to show. */
function read() {
  reading = readNow();
  return reading;
}

async function readNow() {
  clearTimeout(timer);
  shown.askedAt = Date.now();
  let isNews = false;
  try {
    const answer = await ask("estado");
    isNews = JSON.stringify(answer) !== JSON.stringify(shown.answer);
    shown.answer = answer;
    shown.view = viewOf(answer);
    shown.isOld = false;
  } catch (error) {
    console.error("estado", error);
    shown.isOld = true;
  }
  plan();
  return isNews;
}

/** Asks again by itself while something is moving, and only while someone is looking. */
function plan() {
  const wait = shown.view && nextLook(shown.view);
  if (!wait) return;
  timer = setTimeout(() => (document.visibilityState === "visible" && !shown.busy ? look() : plan()), wait);
}

/** Runs what a button does, with it turning meanwhile, and then reads the shop again. `place` is where to say why not. */
async function run(name, body, done, place = name) {
  if (shown.busy && shown.busy !== "look") return;
  clearTimeout(timer);
  shown.busy = name;
  shown.error = null;
  show();
  await reading;
  let reason = null;
  try {
    const answer = await ask(name, body);
    if (answer.ok !== true) reason = answer.reason ?? "OTHER";
  } catch (error) {
    console.error(name, error);
    reason = error.message;
  }
  // Another tab got there first: the shop is as it was wanted.
  if (reason === "ALREADY_CONNECTED") reason = null;
  shown.isHushed = false;
  if (reason) {
    shown.error = { of: place, text: refusal(reason) };
  } else {
    shown.code = "";
    window.shopify.toast?.show(done);
  }
  await read();
  shown.busy = null;
  show();
}

function refusal(reason) {
  const text = words.refusals[reason] ?? words.refusals.OTHER;
  return typeof text === "function" ? text(site()) : text;
}

/** The shop's own site, as it is said in a sentence. */
function site() {
  return shown.answer?.shop?.host ?? words.thisShop;
}

/** Asks again whether the store asked for this shop in the app, and says so when it did not. */
async function search() {
  if (shown.busy && shown.busy !== "look") return;
  shown.busy = "buscar";
  shown.error = null;
  shown.isOther = false;
  show();
  await reading;
  await read();
  shown.busy = null;
  if (shown.isOld) shown.error = { of: "buscar", text: words.refusals.OTHER };
  else if (shown.view.account === null && !shown.view.match) shown.error = { of: "buscar", text: words.account.notFound(site()) };
  show();
}

function connectByCode() {
  if (shown.code.replace("-", "").length < 8) {
    shown.error = { of: "codigo", text: shown.code ? words.refusals.INVALID_BODY : words.account.codeMissing };
    return show();
  }
  return run("conectar", { code: shown.code }, words.account.connectedNow, "codigo");
}

// The page

function show() {
  const { view } = shown;
  if (!view) return;
  const isConnected = view.account !== null;
  const isOffered = offered(view) !== null;
  page.replaceChildren(
    ...[
      ...view.notices.map(notice),
      view.obstacles.length > 0 && obstacles(view),
      account(view),
      view.games && publishing(view),
      !isConnected && !isOffered && steps(),
      !isConnected && !isOffered && needs(),
      section(words.buying.title, paragraph(words.buying.body)),
      reads(),
      help(),
    ].filter(Boolean),
  );
}

function showFailure() {
  page.replaceChildren(h("s-banner", { tone: "critical", heading: words.failure.title },
    paragraph(words.failure.body),
    h("s-button", { slot: "secondary-actions", onclick: retry }, words.failure.retry)), help());
}

function retry(event) {
  event.currentTarget.setAttribute("loading", "");
  look();
}

function notice({ key, tone, value }) {
  // Good news can be put away until there is other news.
  if (key === "live" && shown.isHushed) return null;
  const [heading, body] = words.notices[key];
  const banner = h("s-banner", { tone, heading, ...(key === "live" ? { dismissible: "" } : {}) },
    paragraph(typeof body === "function" ? body(value) : body),
    key === "empty" && h("s-button", { slot: "secondary-actions", href: bulkEditorURL, target: "_top" }, words.games.manage));
  banner.addEventListener("dismiss", () => { shown.isHushed = true; });
  return banner;
}

function obstacles(view) {
  const lines = view.obstacles.map(({ key, value }) => {
    const text = words.obstacles[key];
    return paragraph(typeof text === "function" ? text(value) : text);
  });
  const isAboutMarkets = view.obstacles.some(({ key }) => key === "market");
  return h("s-banner", { tone: "critical", heading: words.obstacles.title }, ...lines,
    isAboutMarkets && h("s-button", { slot: "secondary-actions", href: marketsURL, target: "_top" }, words.obstacles.markets));
}

/** The store to connect with a yes, or null without one or when it is not theirs. */
function offered(view) {
  return shown.isOther ? null : view.match;
}

/** Always on the page: whose account it is, and how to connect it or leave. */
function account(view) {
  const match = offered(view);
  if (match) return offer(match);
  const name = view.account?.name;
  const status = h("s-stack", {}, h("s-heading", {}, "Meeplo"),
    h("s-text", { color: "subdued" }, view.account ? words.account.connected(name) : words.account.none));
  if (view.account) {
    return section(words.account.title,
      row(status, h("s-button", {
        tone: "critical", commandfor: "leaving", command: "--show", ...busyWith("desconectar"),
      }, words.account.disconnect)),
      errorOf("desconectar"), leaving());
  }
  return section(words.account.title, h("s-stack", { gap: "base" },
    status,
    paragraph(words.account.ask),
    errorOf("buscar", "warning"), errorOf("conectar"),
    h("s-stack", { direction: "inline", gap: "small-200" },
      h("s-button", { variant: "primary", onclick: search, ...busyWith("buscar") }, words.account.search),
      !shown.hasCode && h("s-button", { variant: "tertiary", onclick: () => change({ hasCode: true }) }, words.account.haveCode)),
    ...(shown.hasCode ? codeField() : []),
    ...conditions()));
}

/** For a store that does not show though its site is right, as with a shop on a host under it, and for whoever reviews the app. */
function codeField() {
  const field = h("s-text-field", {
    label: words.account.code, name: "code", details: words.account.codeHelp, placeholder: "ABCD-2345", autocomplete: "off",
    value: shown.code, ...(shown.error?.of === "codigo" ? { error: shown.error.text } : {}),
    ...(shown.busy === "conectar" ? { disabled: "" } : {}),
  });
  field.addEventListener("input", () => { shown.code = tidyCode(field.value); });
  field.addEventListener("change", () => { shown.code = field.value = tidyCode(field.value); });
  field.addEventListener("keydown", (event) => { if (event.key === "Enter") { shown.code = tidyCode(field.value); connectByCode(); } });
  return [field, h("s-stack", { direction: "inline" },
    h("s-button", { onclick: connectByCode, ...busyWith("conectar") }, words.account.connect))];
}

/** Changes what is open on the page, without asking anything. */
function change(what) {
  Object.assign(shown, what, { error: null });
  show();
}

/** The store that asked for this shop in the app: only a yes is missing. */
function offer(match) {
  const yes = () => run("conectar", { store_id: match.id }, words.account.connectedNow);
  return section(words.account.found, h("s-stack", { gap: "base" },
    h("s-stack", {}, h("s-heading", {}, match.name), h("s-text", { color: "subdued" }, words.account.of(match.username))),
    paragraph(words.account.foundBody),
    errorOf("conectar"),
    h("s-stack", { direction: "inline", gap: "small-200" },
      h("s-button", { variant: "primary", onclick: yes, ...busyWith("conectar") }, words.account.connect),
      h("s-button", { variant: "tertiary", onclick: () => change({ isOther: true, hasCode: true }), ...busyWith("otra") },
        words.account.notMine)),
    ...conditions()));
}

/** What is accepted by connecting, next to either button. */
function conditions() {
  const [start, terms, middle, privacy, end] = words.account.terms;
  return [paragraph(words.account.free), paragraph(start, link(pages.terms, terms), middle, link(pages.privacy, privacy), end)];
}

/** Asked before leaving, since every game goes away at once. */
function leaving() {
  const modal = h("s-modal", { id: "leaving", heading: words.leaving.title },
    paragraph(words.leaving.body),
    h("s-button", {
      slot: "primary-action", variant: "primary", tone: "critical", commandfor: "leaving", command: "--hide",
      onclick: async () => {
        // The page is drawn again once the question is gone, never under it.
        await Promise.race([
          new Promise((done) => modal.addEventListener("afterhide", done, { once: true })),
          new Promise((done) => setTimeout(done, longestGoodbye)),
        ]);
        run("desconectar", null, words.account.disconnected);
      },
    }, words.leaving.confirm),
    h("s-button", { slot: "secondary-actions", commandfor: "leaving", command: "--hide" }, words.leaving.cancel));
  return modal;
}

function publishing(view) {
  const { games } = view;
  const numbers = [
    games.isPublished ? [words.games.published, games.published] : [words.games.ready, games.ready],
    games.inReview > 0 && games.isPublished && [words.games.inReview, games.inReview],
    games.soldOut > 0 && [words.games.soldOut, games.soldOut],
    games.withProblem > 0 && [words.games.withProblem, games.withProblem],
    games.leftOut > 0 && [words.games.leftOut, games.leftOut],
  ].filter(Boolean);
  return section(words.games.title, h("s-stack", { gap: "base" },
    h("s-stack", { gap: "small-200" }, ...numbers.map(([label, count]) =>
      row(h("s-text", {}, label), h("s-text", { type: "strong" }, count.toLocaleString(language))))),
    games.readAt && h("s-paragraph", { color: "subdued" }, words.games.readAt(when(games.readAt))),
    games.problems.length > 0 && h("s-stack", { gap: "small-200" },
      h("s-heading", {}, words.games.problemsTitle),
      list(games.problems.map(({ reason, count }) => words.skip[reason](count))),
      h("s-paragraph", { color: "subdued" }, words.games.problemsHelp)),
    paragraph(words.games.manageHelp),
    errorOf("publicar"),
    h("s-stack", { direction: "inline", gap: "small-200" },
      view.publish === "yes" && h("s-button", {
        variant: "primary", onclick: () => run("publicar", null, words.games.publishedNow), ...busyWith("publicar"),
      }, words.games.publish),
      h("s-button", { href: bulkEditorURL, target: "_top" }, words.games.manage),
      h("s-button", { href: view.links.games ?? pages.market, target: "_blank" },
        view.links.games ? words.games.see : words.games.market))));
}

function steps() {
  return section(words.steps.title, h("s-stack", { gap: "base" },
    list(words.steps.items, "s-ordered-list"),
    h("s-stack", { direction: "inline" }, h("s-button", { href: pages.download, target: "_blank" }, words.steps.download))));
}

function needs() {
  return section(words.needs.title, list(words.needs.items.map((item) => (typeof item === "function" ? item(site()) : item))));
}

function reads() {
  return section(words.reads.title, h("s-stack", { gap: "small-200" },
    paragraph(words.reads.yes), paragraph(words.reads.no), h("s-paragraph", { color: "subdued" }, words.reads.permission)));
}

function help() {
  return section(words.help.title, paragraph(words.help.body, " ", link(pages.help, words.help.link)));
}

// Pieces

/** An element with `attributes` (those starting with "on" are listeners) and `children`, whose text is never read as HTML. */
function h(name, attributes, ...children) {
  const element = document.createElement(name);
  for (const [key, value] of Object.entries(attributes)) {
    if (key.startsWith("on")) element.addEventListener(key.slice(2), value);
    else element.setAttribute(key, value);
  }
  element.append(...children.filter((child) => child !== null && child !== undefined && child !== false));
  return element;
}

function section(heading, ...children) {
  return h("s-section", { heading }, ...children);
}

function paragraph(...children) {
  return h("s-paragraph", {}, ...children);
}

/** Every link leaves the panel where it is. */
function link(href, text) {
  return h("s-link", { href, target: "_blank" }, text);
}

function list(items, kind = "s-unordered-list") {
  return h(kind, {}, ...items.map((item) => h("s-list-item", {}, item)));
}

function row(start, end) {
  return h("s-grid", { gridtemplatecolumns: "1fr auto", gap: "base", alignitems: "center" }, start, end);
}

function busyWith(name) {
  if (shown.busy === name) return { loading: "" };
  return shown.busy && shown.busy !== "look" ? { disabled: "" } : {};
}

function errorOf(place, tone = "critical") {
  return shown.error?.of === place && h("s-banner", { tone }, paragraph(shown.error.text));
}

function when(date) {
  return new Intl.DateTimeFormat(language, { dateStyle: "long", timeStyle: "short" }).format(new Date(date));
}
