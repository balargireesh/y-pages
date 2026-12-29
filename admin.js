let rows = [];
let editing = null;
const form = $("bizForm");
const say = (t) => ($("status").textContent = t);
$("category").innerHTML = categoryOptions();

// Turns "shop.ca" or "@shop" into a working link.
const fullUrl = (w) => (!w || /^https?:\/\//i.test(w) ? w || "" : "https://" + w.replace(/^@/, "instagram.com/"));
const isPending = (r) => r.status === "pending";

function rowHtml(r) {
  const site = safeUrl(r.website);
  return `<li class="row" data-id="${esc(r.id)}"><div><h3>${esc(r.name)}${r.featured ? '<span class="tag">Featured</span>' : ""}</h3>
    <p>${esc(catName(r.category))}, ${esc(r.city)}, ${esc(r.phone)}</p><p class="lede">${esc(r.about)}</p>
    ${site ? `<a href="${site}" target="_blank" rel="noopener">${site}</a>` : r.website ? `<p>${esc(r.website)}</p>` : ""}</div>
    <div class="btns">${isPending(r) ? '<button class="btn go" data-do="approve">Approve</button>' : ""}
    <button class="btn" data-do="edit">Edit</button>
    <button class="btn danger" data-do="remove">${isPending(r) ? "Reject" : "Remove"}</button></div></li>`;
}

function draw() {
  const pending = rows.filter(isPending);
  const live = rows.filter((r) => !isPending(r));
  const word = $("find").value.trim().toLowerCase();
  const shown = live.filter((r) => [r.name, r.city, catName(r.category)].join(" ").toLowerCase().includes(word));
  $("reqTitle").textContent = `Requests (${pending.length})`;
  $("liveTitle").textContent = `On the site (${live.length})`;
  $("requests").innerHTML = pending.map(rowHtml).join("") || '<li class="empty">No requests waiting. New ones from the site form show up here.</li>';
  $("live").innerHTML = shown.map(rowHtml).join("") || `<li class="empty">${word ? "No business matches that search." : "Nothing on the site yet. Add the first business above."}</li>`;
}

function resetForm() {
  editing = null;
  form.reset();
  $("formTitle").textContent = "Add a business";
  $("saveBtn").textContent = "Add business";
  $("cancel").hidden = true;
}

async function run(work, done) {
  say("Saving…");
  document.querySelectorAll("#panel button").forEach((b) => (b.disabled = true));
  let ok = false;
  try {
    await work();
    rows = await Store.all();
    ok = true;
    say(done);
  } catch (e) {
    say(`That didn’t save: ${e.message}`);
  }
  document.querySelectorAll("#panel button").forEach((b) => (b.disabled = false));
  draw();
  return ok;
}

$("panel").onclick = (e) => {
  const btn = e.target.closest("[data-do]");
  if (!btn) return;
  const r = rows.find((x) => String(x.id) === btn.closest("[data-id]").dataset.id);
  if (btn.dataset.do === "approve") run(() => Store.save({ ...r, website: fullUrl(r.website), status: "approved" }), `${r.name} is on the site.`);
  if (btn.dataset.do === "edit") {
    editing = r;
    for (const k of ["name", "category", "city", "phone", "website", "whatsapp", "about"]) form.elements[k].value = r[k] || "";
    if (!form.elements.category.value) form.elements.category.value = "other";
    form.elements.featured.checked = !!r.featured;
    $("formTitle").textContent = `Edit ${r.name}`;
    $("saveBtn").textContent = isPending(r) ? "Save and approve" : "Save changes";
    $("cancel").hidden = false;
    $("editor").scrollIntoView();
  }
  if (btn.dataset.do === "remove") {
    if (!btn.classList.contains("sure")) {
      btn.classList.add("sure");
      btn.textContent = "Tap again to delete";
      setTimeout(() => btn.isConnected && (btn.classList.remove("sure"), (btn.textContent = isPending(r) ? "Reject" : "Remove")), 4000);
      return;
    }
    if (editing?.id === r.id) resetForm();
    run(() => Store.remove(r.id), `${r.name} was deleted.`);
  }
};

form.onsubmit = async (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(form));
  for (const k in f) f[k] = f[k].trim();
  f.website = fullUrl(f.website);
  const item = { ...f, featured: form.elements.featured.checked, status: "approved" };
  if (editing) item.id = editing.id;
  if (await run(() => Store.save(item), `${f.name} is on the site.`)) { resetForm(); $("status").scrollIntoView({ block: "center" }); }
};
$("cancel").onclick = resetForm;
$("find").oninput = draw;

function remember(p) {
  try { p ? sessionStorage.setItem("ypages-admin", p) : sessionStorage.removeItem("ypages-admin"); } catch (e) {}
}
async function open(p) {
  Store.setPassword(p);
  say("Loading…");
  try {
    rows = await Store.all();
    $("loginForm").hidden = true;
    $("panel").hidden = false;
    $("signOut").hidden = Store.mode !== "live";
    if (Store.mode === "live") remember(p);
    say("");
    draw();
  } catch (e) {
    remember("");
    $("loginForm").hidden = false;
    say(e.message === "Wrong password" ? "Wrong password. Try again." : `Couldn’t reach your Sheet: ${e.message}`);
  }
}
$("loginForm").onsubmit = (e) => { e.preventDefault(); open($("password").value); };
$("signOut").onclick = () => { remember(""); location.reload(); };

if (Store.mode === "live") {
  let saved = "";
  try { saved = sessionStorage.getItem("ypages-admin") || ""; } catch (e) {}
  if (saved) open(saved); else $("loginForm").hidden = false;
} else {
  $("notice").hidden = false;
  if (Store.mode === "practice") {
    $("notice").textContent = "Practice mode: changes are saved in this browser only, and there is no password yet. Connect your Google Sheet (steps in README) before you go live.";
    open("");
  } else {
    $("notice").textContent = "No Google Sheet is connected, so there is nothing to manage here yet. Follow the steps in README, then paste the web app link into data.js.";
  }
}
