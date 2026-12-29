const ICONS = {
  home: "M6 22 24 8l18 14M11 19v21h26V19M20 40V28h8v12",
  food: "M8 24h32a16 16 0 0 1-32 0zM16 42h16M18 17c-3-4 3-5 0-10M27 17c-3-4 3-5 0-10",
  basket: "M6 20h36l-4 21H10zM15 20l7-13M33 20 26 7M18 27v8M24 27v8M30 27v8",
  plane: "M5 27 43 8 33 41l-9-12zM24 29 43 8M24 29l-3 11-4-13",
  tooth: "M24 12c-5-4-15-4-15 6 0 8 4 9 5 17 1 6 5 7 6 0 1-6 7-6 8 0 1 7 5 6 6 0 1-8 5-9 5-17 0-10-10-10-15-6z",
  coins: "M8 14c0-7 24-7 24 0s-24 7-24 0zM8 14v10c0 7 24 7 24 0V14M16 29v6c0 7 24 7 24 0V25c0-3-4-5-8-5",
  scale: "M24 7v34M14 41h20M9 13h30M9 13 4 27h10zM39 13l-5 14h10zM4 27c0 6 10 6 10 0M34 27c0 6 10 6 10 0",
  tools: "M8 8h22v9H8zM30 12h9v10H22v7M19 29h6v13h-6z"
};

let phase = "loading"; // loading, ready or failed
const PAGE = 8;
const state = { q: "", cat: "", city: "", shown: PAGE };

/* Site details */
document.querySelectorAll("[data-site-name]").forEach((el) => (el.textContent = SITE.name));
document.title = `${SITE.name}: Malayali businesses in Canada`;
$("sampleNote").hidden = !SITE.sampleData;
$("footEmail").href = "mailto:" + SITE.email;
$("footEmail").textContent = SITE.email;

/* Menu */
const nav = $("nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  $("menuBtn").setAttribute("aria-expanded", open);
}
$("menuBtn").onclick = () => setMenu(!nav.classList.contains("open"));
nav.onclick = (e) => e.target.closest("a") && setMenu(false);

/* Filters */
function buildFilters() {
const chosen = $("city").value;
const cities = [...new Set(LISTINGS.map((l) => l.city))].sort();
$("city").innerHTML = `<option value="">all of Canada</option>` + cities.map((c) => `<option>${esc(c)}</option>`).join("");
$("city").value = cities.includes(chosen) ? chosen : "";

$("shops").innerHTML = CATEGORIES.map((c) => {
  const n = LISTINGS.filter((l) => l.category === c.id).length;
  return `<button class="shop" data-cat="${esc(c.id)}" aria-pressed="false">
    <span class="sign">${esc(c.name)}</span><span class="awning"></span>
    <span class="window"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="${ICONS[c.icon] || ICONS.home}"/></svg>${phase === "ready" ? `${n} listed` : "&nbsp;"}</span>
  </button>`;
}).join("");
}
$("addCat").innerHTML = categoryOptions();

function matches() {
  const words = state.q.toLowerCase().split(/\s+/).filter((w) => w && !["a", "an", "the"].includes(w));
  return LISTINGS
    .filter((l) => {
      if (state.cat && l.category !== state.cat) return false;
      if (state.city && l.city !== state.city) return false;
      const text = [l.name, catName(l.category), l.city, l.about].join(" ").toLowerCase();
      return words.every((w) => text.includes(w));
    })
    .sort((a, b) => !!b.featured - !!a.featured);
}

function render() {
  const found = matches();
  $("listTitle").textContent = state.cat ? catName(state.cat) : "All businesses";
  $("count").textContent = `${found.length} ${found.length === 1 ? "business" : "businesses"} in ${state.city || "Canada"}` + (state.q ? ` matching “${state.q}”` : "");
  if (phase !== "ready") $("count").textContent = phase === "loading" ? "Loading businesses…" : "";
  $("clear").hidden = !(state.q || state.cat || state.city);
  $("more").hidden = found.length <= state.shown;
  $("results").innerHTML = found.slice(0, state.shown).map((l) => `
    <li class="listing">
      <div><h3><button data-open="${LISTINGS.indexOf(l)}">${esc(l.name)}</button>${l.featured ? '<span class="tag">Featured</span>' : ""}</h3>
      <p class="about">${esc(l.about)}</p>${safeUrl(l.website) ? `<a href="${safeUrl(l.website)}" target="_blank" rel="noopener">Visit website</a>` : ""}</div>
      <p>${esc(catName(l.category))}<br>${esc(l.city)}</p>
      <a class="call" href="${telLink(l.phone)}">Call ${esc(l.phone)}</a>
    </li>`).join("") || (phase === "loading" ? '<li class="empty">Getting the latest businesses…</li>'
      : phase === "failed" ? '<li class="empty">The listings didn’t load. <button class="plain" id="retry">Try again</button></li>'
      : `<li class="empty">Nobody here yet. Try another city or a shorter search, or <a href="#add">list your business</a>.</li>`);
  document.querySelectorAll(".shop").forEach((s) => s.setAttribute("aria-pressed", s.dataset.cat === state.cat));
}

function filter(changes, scroll) {
  Object.assign(state, changes, { shown: PAGE });
  render();
  if (scroll) $("listings").scrollIntoView();
}

$("searchForm").onsubmit = (e) => {
  e.preventDefault();
  filter({ q: $("q").value.trim(), city: $("city").value, cat: "" }, true);
};
$("shops").onclick = (e) => {
  const shop = e.target.closest(".shop");
  if (!shop) return;
  const same = state.cat === shop.dataset.cat;
  filter({ cat: same ? "" : shop.dataset.cat }, !same);
};
$("clear").onclick = () => {
  $("searchForm").reset();
  filter({ q: "", cat: "", city: "" });
};
$("more").onclick = () => { state.shown += PAGE; render(); };

/* Business details */
$("results").onclick = (e) => {
  if (e.target.id === "retry") return load();
  const btn = e.target.closest("[data-open]");
  if (!btn) return;
  const l = LISTINGS[btn.dataset.open];
  const site = safeUrl(l.website);
  const wa = String(l.whatsapp || "").replace(/\D/g, "");
  $("detailBody").innerHTML = `<p>${esc(catName(l.category))} in ${esc(l.city)}</p><h2 id="dName">${esc(l.name)}</h2>
    <p>${esc(l.about)}</p>
    <div class="actions"><a class="call" href="${telLink(l.phone)}">Call ${esc(l.phone)}</a>
    ${wa ? `<a href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp</a>` : ""}
    ${site ? `<a href="${site}" target="_blank" rel="noopener">Visit website</a>` : ""}
    <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(l.name + " " + l.city)}" target="_blank" rel="noopener">Find on map</a></div>`;
  $("detail").showModal();
};
$("closeDetail").onclick = () => $("detail").close();
$("detail").onclick = (e) => e.target === $("detail") && $("detail").close();

/* Events */
const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const upcoming = EVENTS.map((ev) => ({ ...ev, day: new Date(ev.date + "T00:00") }))
  .filter((ev) => ev.day >= today).sort((a, b) => a.day - b.day);
$("eventList").innerHTML = upcoming.map((ev) => `
  <li class="event"><time datetime="${esc(ev.date)}">${ev.day.toLocaleDateString("en-CA", { month: "short", day: "numeric" })}</time>
  <div><h3>${esc(ev.name)}</h3><p>${esc(ev.place)}</p></div>
  ${safeUrl(ev.link) ? `<a href="${safeUrl(ev.link)}" target="_blank" rel="noopener">Get tickets</a>` : ""}</li>`).join("")
  || `<li class="event"><p class="wide">No events right now. Email ${esc(SITE.email)} to add yours.</p></li>`;

/* Quiz */
let step = 0, score = 0;
function showQuestion() {
  const box = $("quizBox");
  if (step >= QUIZ.length) {
    box.innerHTML = `<h3>You got ${score} out of ${QUIZ.length}.</h3><p>${score === QUIZ.length ? "Full marks. Somebody get this person a chaya." : "Have another go and beat it."}</p>
      <div class="quiz-foot"><button class="more" id="again">Play again</button></div>`;
    $("again").onclick = () => { step = score = 0; showQuestion(); };
    return;
  }
  const item = QUIZ[step];
  box.innerHTML = `<p>Question ${step + 1} of ${QUIZ.length}</p><h3>${esc(item.q)}</h3>
    <div class="answers">${item.options.map((o, i) => `<button data-i="${i}">${esc(o)}</button>`).join("")}</div>
    <div class="quiz-foot"><p id="verdict" role="status"></p><button class="more" id="next" hidden>${step + 1 === QUIZ.length ? "See score" : "Next question"}</button></div>`;
  const buttons = [...box.querySelectorAll(".answers button")];
  buttons.forEach((b) => (b.onclick = () => {
    const pick = Number(b.dataset.i);
    const right = pick === item.answer;
    if (right) score++;
    else b.classList.add("wrong");
    buttons[item.answer].classList.add("right");
    buttons.forEach((x) => (x.disabled = true));
    $("verdict").textContent = right ? "Correct." : `It’s ${item.options[item.answer]}.`;
    $("next").hidden = false;
    $("next").focus({ preventScroll: true });
  }));
  $("next").onclick = () => { step++; showQuestion(); };
}
showQuestion();

/* Add a listing */
$("addForm").onsubmit = async (e) => {
  e.preventDefault();
  const form = e.target;
  const f = Object.fromEntries(new FormData(form));
  const msg = $("formMsg");
  if (Store.mode === "email") {
    const body = `Business: ${f.name}\nCategory: ${catName(f.category)}\nCity: ${f.city}\nPhone: ${f.phone}\nWebsite: ${f.website || "none"}\n\nAbout:\n${f.about}`;
    location.href = `mailto:${SITE.email}?subject=${encodeURIComponent("New listing: " + f.name)}&body=${encodeURIComponent(body)}`;
    msg.textContent = `Your email app should be open. If it isn’t, write to ${SITE.email}.`;
    return;
  }
  const btn = form.querySelector("button");
  btn.disabled = true;
  msg.textContent = "Sending…";
  try {
    await Store.submit(f);
    form.reset();
    msg.textContent = Store.mode === "practice"
      ? "Practice mode: request saved in this browser only. Open admin.html to approve it."
      : "Request sent. Your listing goes up once we’ve checked it.";
  } catch (err) {
    msg.textContent = `That didn’t send. Try again, or write to ${SITE.email}.`;
  }
  btn.disabled = false;
};

/* Start: draw the page straight away, then fill in businesses when they arrive */
function show(list, next) {
  LISTINGS.splice(0, LISTINGS.length, ...list);
  phase = next;
  buildFilters();
  render();
}
async function load() {
  const saved = Store.lastSeen();
  show(saved || [], saved ? "ready" : "loading");
  try { show(await Store.published(), "ready"); }
  catch (err) { if (!saved) show([], "failed"); }
}
load();
