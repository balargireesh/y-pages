// Shared helpers, and the one place that reads and writes businesses.
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? esc(u) : "");
const catName = (id) => CATEGORIES.find((c) => c.id === id)?.name || "Other";
const telLink = (p) => "tel:" + String(p).replace(/[^\d+]/g, "");
const categoryOptions = () => CATEGORIES.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("") + '<option value="other">Something else</option>';

const Store = (() => {
  // live: Google Sheet. practice: this browser only. email: no Sheet and samples off.
  const mode = SITE.api ? "live" : SITE.sampleData ? "practice" : "email";
  const KEY = "ypages-practice";
  let password = "";

  function readLocal() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(saved)) return saved;
    } catch (e) {}
    return LISTINGS.map((l, i) => ({ ...l, id: "sample-" + i, status: "approved" }));
  }
  const writeLocal = (rows) => localStorage.setItem(KEY, JSON.stringify(rows));
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  async function answer(res) {
    const out = await res.json();
    if (!out.ok) throw new Error(out.error || "Something went wrong");
    return out.data;
  }
  const SEEN = "ypages-last-seen";
  async function getList() {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 20000);
    try { return await fetch(SITE.api, { signal: stop.signal }).then(answer); }
    finally { clearTimeout(timer); }
  }
  // Plain text keeps the browser from sending a preflight, which Apps Script can't answer.
  const post = (action, item) => fetch(SITE.api, { method: "POST", body: JSON.stringify({ action, item, password }) }).then(answer);

  return {
    mode,
    setPassword(p) { password = p; },
    // Businesses from this visitor's last visit, shown while the latest ones load.
    lastSeen() {
      if (mode !== "live") return null;
      try {
        const list = JSON.parse(localStorage.getItem(SEEN));
        return Array.isArray(list) && list.length ? list : null;
      } catch (e) { return null; }
    },
    async published() {
      if (mode === "live") {
        const list = await getList().catch(getList); // one retry for a slow or dropped connection
        try { localStorage.setItem(SEEN, JSON.stringify(list)); } catch (e) {}
        return list;
      }
      if (mode === "email") return [...LISTINGS];
      return readLocal().filter((l) => l.status === "approved");
    },
    async submit(item) {
      if (mode === "live") return post("submit", item);
      if (item.trap) return;
      const { trap, ...rest } = item;
      writeLocal([...readLocal(), { ...rest, id: newId(), status: "pending" }]);
    },
    async all() { return mode === "live" ? post("all") : readLocal(); },
    async save(item) {
      if (mode === "live") return post("save", item);
      const rows = readLocal();
      const i = rows.findIndex((r) => r.id === item.id);
      if (i >= 0) rows[i] = { ...rows[i], ...item };
      else rows.push({ ...item, id: newId() });
      writeLocal(rows);
    },
    async remove(id) {
      if (mode === "live") return post("remove", { id });
      writeLocal(readLocal().filter((r) => r.id !== id));
    }
  };
})();
