// Paste this into your Google Sheet: Extensions > Apps Script. Not used by the website directly.
// Set the password in Project Settings > Script properties, with the name ADMIN_PASSWORD.
const COLS = ["id", "status", "name", "category", "city", "phone", "website", "whatsapp", "about", "featured", "created"];
const LIMITS = { name: 120, category: 40, city: 80, phone: 30, website: 300, whatsapp: 30, about: 600 };

function sheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let s = book.getSheetByName("Listings");
  if (!s) { s = book.insertSheet("Listings"); s.appendRow(COLS); s.setFrozenRows(1); }
  return s;
}
function rows_(s) {
  return s.getDataRange().getValues().slice(1).map(function (v) {
    const o = {};
    COLS.forEach(function (c, i) { o[c] = c === "featured" ? String(v[i]).toLowerCase() === "true" : String(v[i]); });
    return o;
  });
}
function clean_(item) {
  const o = {};
  Object.keys(LIMITS).forEach(function (k) { o[k] = String(item[k] || "").trim().slice(0, LIMITS[k]); });
  if (!o.name || !o.city || !o.phone) throw new Error("Name, city and phone are needed");
  return o;
}
// The leading apostrophe makes Sheets store text, so nobody can submit a formula.
function cells_(o) { return COLS.map(function (c) { return "'" + String(o[c] === undefined ? "" : o[c]); }); }
function reply_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doGet() {
  try {
    const data = rows_(sheet_()).filter(function (r) { return r.status === "approved"; })
      .map(function (r) { delete r.created; return r; });
    return reply_({ ok: true, data: data });
  } catch (e) { return reply_({ ok: false, error: e.message }); }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const req = JSON.parse(e.postData.contents);
    const item = req.item || {};
    if (req.action !== "submit") {
      const secret = PropertiesService.getScriptProperties().getProperty("ADMIN_PASSWORD");
      if (!secret || secret.length < 12) throw new Error("Set ADMIN_PASSWORD (12 characters or more) in Script properties");
      if (req.password !== secret) { Utilities.sleep(1000); throw new Error("Wrong password"); }
    }
    lock.waitLock(15000);
    const s = sheet_();
    const all = rows_(s);

    if (req.action === "all") return reply_({ ok: true, data: all });

    if (req.action === "submit") {
      if (item.trap) return reply_({ ok: true });
      if (all.filter(function (r) { return r.status === "pending"; }).length >= 300) throw new Error("Too many requests waiting");
      const o = clean_(item);
      o.id = Utilities.getUuid(); o.status = "pending"; o.featured = false; o.created = new Date().toISOString();
      s.appendRow(cells_(o));
      return reply_({ ok: true });
    }

    const at = all.findIndex(function (r) { return r.id === String(item.id); });
    if (req.action === "save") {
      const o = clean_(item);
      o.status = item.status === "pending" ? "pending" : "approved";
      o.featured = item.featured === true;
      if (item.id && at < 0) throw new Error("That business is no longer in the Sheet");
      o.id = at >= 0 ? all[at].id : Utilities.getUuid();
      o.created = at >= 0 ? all[at].created : new Date().toISOString();
      if (at >= 0) s.getRange(at + 2, 1, 1, COLS.length).setValues([cells_(o)]);
      else s.appendRow(cells_(o));
      return reply_({ ok: true });
    }
    if (req.action === "remove") {
      if (at >= 0) s.deleteRow(at + 2);
      return reply_({ ok: true });
    }
    throw new Error("Unknown action");
  } catch (err) {
    return reply_({ ok: false, error: err.message });
  } finally { lock.releaseLock(); }
}
