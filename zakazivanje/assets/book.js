// Client booking page: service → person → day and time → name and phone → done. Also the "my booking" page.
import { h, icon, api, avatar, toast, clear, copyText, download, store, applyAccent, field, BOOT, photoUrl } from "./ui.js";
import { t, detectLang, LANG_NAMES, LANG_SHORT } from "./i18n.js";
import { pick, money, durText, hhmm, dateText, cap, dayShort, addDays, localNow, weekday, DAYS, messageText, waLink, icsText, normPhone, dayDiff, showPhone } from "./logic.js";
import { TERMS } from "./presets.js";

let B = null, L = "me";               // business (public view) and current language
const S = { step: "svc", sel: [], staff: null, prefStaff: null, date: "", t: null, slotStaff: null, avail: null, availKey: "", result: null, tok: "" };
let root, mainEl, barEl;

const tr = (k, v) => t(k, L, v);
const nm = o => pick(o, L, B.lang);
const termsOf = () => (TERMS[B.terms] || TERMS.pro)[L] || TERMS.pro.en;
const svcById = id => B.services.find(s => s.id === id);
const staffById = id => B.staff.find(p => p.id === id);
const multiStaff = () => B.rules.pickStaff && B.staff.length > 1;
const doers = ids => B.staff.filter(p => ids.every(id => p.services.includes(id)));
const durOf = ids => ids.reduce((a, id) => a + (svcById(id) || { dur: 0 }).dur, 0);
const dur = m => durText(m, { h: tr("h"), min: tr("min") });
function priceOf(ids) {
  const list = ids.map(svcById).filter(Boolean);
  if (!list.length || list.every(s => s.price == null)) return "";
  const sum = list.reduce((a, s) => a + (s.price || 0), 0);
  if (sum === 0 && list.every(s => s.price === 0)) return tr("free");
  return (list.some(s => s.priceFrom || s.price == null) ? tr("from") + " " : "") + money(sum, L);
}
function svcPrice(s) {
  if (s.price == null) return "";
  if (s.price === 0) return tr("free");
  return (s.priceFrom ? tr("from") + " " : "") + money(s.price, L);
}
const dayWord = d => { const n = localNow().date; return d === n ? tr("today") : d === addDays(n, 1) ? tr("tomorrow") : dateText(d, L); };

export async function startBook(el) {
  root = el;
  try { B = await api("GET", "/api/b/" + BOOT.slug); }
  catch (e) { return renderMissing(); }
  applyAccent(B.accent);
  const saved = store.get("bk-lang");
  L = saved && B.langs.includes(saved) ? saved : detectLang(B.langs, B.lang);
  const q = new URLSearchParams(location.search);
  if (q.get("lang") && B.langs.includes(q.get("lang"))) L = q.get("lang");
  if (BOOT.mode === "manage") return renderManage();
  history.replaceState({ step: "svc" }, "");
  addEventListener("popstate", e => { const st = e.state && e.state.step; if (st && st !== S.step && S.step !== "done") { S.step = st; render(); } });
  render();
}

function go(step) {
  S.step = step;
  history.pushState({ step }, "");
  render();
  scrollTo({ top: Math.max(0, (mainEl ? mainEl.offsetTop : 0) - 12), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

/* ---------- frame: header with the business, main column, side column, bottom bar, footer */
function render() {
  document.documentElement.lang = { me: "sr-Latn-ME", en: "en", de: "de", ru: "ru" }[L];
  document.title = B.name + " · " + tr("book_title");
  clear(root);
  const page = h("div.bk");
  if (B.demo && !BOOT.embed) page.appendChild(h("div.demo-strip", h("a.demo-home", { href: location.pathname.startsWith("/demo") ? "/" : "index.html" }, icon("chevron-left", 16), tr("demo_home")), h("span", { text: tr("demo_bar") }), h("a", { href: BOOT.mode === "demo-book" && !location.pathname.startsWith("/demo") ? "#admin" : "/demo/admin", text: tr("demo_owner") })));
  page.appendChild(header());
  mainEl = h("main.bk-main", { id: "main" });
  const flow = h("section.flow", { "aria-live": "polite" });
  mainEl.append(flow, side());
  page.appendChild(mainEl);
  if (B.about && nm(B.about) && S.step === "svc") flow.appendChild(h("p.about", { text: nm(B.about) }));
  ({ svc: stepServices, staff: stepStaff, time: stepTime, form: stepForm, done: stepDone })[S.step](flow);
  page.appendChild(mobileInfo());
  page.appendChild(footer());
  barEl = h("div.bar"); page.appendChild(barEl);
  root.appendChild(page);
  updateBar();
}

function header() {
  const cover = h("div.bk-cover" + (B.cover ? ".has" : ""));
  if (B.cover) cover.style.backgroundImage = `url("${photoUrl(B.cover)}")`;
  const top = h("div.bk-top", cover, langSwitch());
  const today = localNow(), iv = (B.closed.some(r => today.date >= r.from && today.date <= r.to) ? [] : B.hours[DAYS[weekday(today.date)]]) || [];
  const open = iv.length ? tr("open_today", { a: iv[0][0], b: iv[iv.length - 1][1] }) : tr("closed_today");
  const where = [B.address, B.city].filter(Boolean).join(", ");
  const actions = h("div.bk-meta",
    h("span.open-line" + (iv.length ? "" : ".shut"), h("i.dot"), open),
    B.whatsapp ? h("a.btn.small.wa", { href: waLink(B.whatsapp, ""), target: "_blank", rel: "noopener", "aria-label": "WhatsApp" }, icon("message-circle", 18), "WhatsApp") : null,
    B.phone ? h("a.btn.small.white.icon", { href: "tel:+" + B.phone, "aria-label": tr("call"), title: tr("call") }, icon("phone", 18)) : null,
    where ? h("a.btn.small.white.icon", { href: B.maps || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(B.name + ", " + where), target: "_blank", rel: "noopener", "aria-label": tr("directions"), title: tr("directions") }, icon("map-pin", 18)) : null);
  const id = h("div.bk-id", avatar(B.name, B.logo), h("h1", { translate: "no", text: B.name }), h("p.where", { text: where || tr("book_title") }), actions);
  return h("header", top, h("div.bk-head", id));
}
function langSwitch() {
  if (B.langs.length < 2) return null;
  const menu = h("div.lang-menu", { role: "menu" });
  const btn = h("button.lang-btn", { type: "button", "aria-haspopup": "true", "aria-expanded": "false", "aria-label": tr("language"), onclick: e => { e.stopPropagation(); const on = !menu.classList.contains("on"); menu.classList.toggle("on", on); btn.setAttribute("aria-expanded", on); } }, icon("globe", 18), LANG_SHORT[L]);
  for (const l of B.langs) menu.appendChild(h("button", { type: "button", role: "menuitem", "aria-current": l === L ? "true" : "false", lang: { me: "sr-Latn-ME", en: "en", de: "de", ru: "ru" }[l], onclick: () => { L = l; store.set("bk-lang", l); render(); } }, LANG_NAMES[l], l === L ? icon("check", 18) : null));
  document.addEventListener("click", () => { menu.classList.remove("on"); btn.setAttribute("aria-expanded", "false"); }, { once: true });
  return h("div.bk-lang", btn, menu);
}
function hoursTable() {
  const today = localNow().date, wd = weekday(today);
  const tb = h("table.hours-t");
  DAYS.forEach((d, i) => {
    const iv = B.hours[d] || [];
    const dd = addDays(today, (i - wd + 7) % 7);
    tb.appendChild(h("tr" + (i === wd ? ".today" : ""), h("td", { text: cap(dateText(dd, L, true).split(",")[0]) }), h("td", { text: iv.length ? iv.map(x => x[0] + "–" + x[1]).join(", ") : tr("closed") })));
  });
  return tb;
}
function side() {
  const where = [B.address, B.city].filter(Boolean).join(", ");
  return h("aside.bk-side", h("div.card.side-card.stack",
    h("h3", { text: tr("hours") }), hoursTable(),
    where ? h("p.small.muted", icon("map-pin", 16), " ", where) : null,
    B.phone ? h("p.small", h("a", { href: "tel:+" + B.phone, text: showPhone(B.phone) })) : null,
    B.instagram ? h("p.small", h("a", { href: "https://instagram.com/" + B.instagram, target: "_blank", rel: "noopener", text: "@" + B.instagram })) : null));
}
function mobileInfo() {
  const d = h("details.card.flat.stack", { style: { margin: "0 16px" } }, h("summary.row", { style: { cursor: "pointer", minHeight: "44px", fontWeight: "600" } }, icon("clock", 18), tr("hours")), hoursTable());
  return h("div.mob-only", { style: { maxWidth: "1080px", margin: "0 auto", width: "100%" } }, d);
}
function footer() {
  return h("footer.foot", tr("powered") + " ", h("a", { href: BOOT.demo ? "#" : "/", translate: "no", text: "by AVOS" }));
}
function stepHead(n, total, title, back) {
  const steps = h("div.steps", { "aria-hidden": "true" }); for (let i = 1; i <= total; i++) steps.appendChild(h("i" + (i <= n ? ".on" : "")));
  return h("div.stack-s", steps, h("div.step-head", back ? h("button.btn.ghost.icon", { type: "button", "aria-label": tr("back"), onclick: () => history.back(), style: { border: "0" } }, icon("chevron-left", 24)) : null, h("h2", { text: title })));
}
const totalSteps = () => multiStaff() && !S.prefStaff ? 4 : 3;

/* ---------- step 1: services */
function stepServices(flow) {
  flow.appendChild(stepHead(1, totalSteps(), tr("choose_service"), false));
  if (multiStaff()) {
    const row = h("div.team-row", { role: "group", "aria-label": tr("team_pick") });
    for (const p of B.staff) row.appendChild(h("button.team-pick", { type: "button", "aria-pressed": S.prefStaff === p.id ? "true" : "false", onclick: () => {
      S.prefStaff = S.prefStaff === p.id ? null : p.id;
      if (S.prefStaff) S.sel = S.sel.filter(id => p.services.includes(id));
      render();
    } }, avatar(p.name, p.photo), h("span", { text: p.name })));
    flow.appendChild(h("div.stack-s", h("p.small.muted", { text: tr("team_pick") }), row));
  }
  const bookable = B.services.filter(s => doers([s.id]).length && (!S.prefStaff || staffById(S.prefStaff).services.includes(s.id)));
  if (!bookable.length) { flow.appendChild(h("div.card.empty", { text: tr("nothing_free") })); return; }
  if (bookable.length > 1 && !bookable.some(s => s.cap > 1)) flow.appendChild(h("p.small.muted", { text: tr("can_pick_more") }));
  for (const g of [...B.cats, { id: "", name: null }]) {
    const list = bookable.filter(s => (s.cat || "") === g.id || (!g.id && !B.cats.some(c => c.id === s.cat)));
    if (!list.length) continue;
    const box = h("div");
    if (g.name && B.cats.length > 1) box.appendChild(h("h3.cat-title", { text: nm(g.name) }));
    for (const s of list) box.appendChild(svcButton(s));
    flow.appendChild(box);
  }
}
function svcButton(s) {
  const on = S.sel.includes(s.id);
  const meta = h("div.meta", h("span", icon("clock", 14), " ", dur(s.dur)), s.cap > 1 ? h("span", icon("users", 14), " " + s.cap) : null, s.times.length ? h("span", { text: s.times.join(", ") }) : null);
  return h("button.svc", { type: "button", "aria-pressed": on ? "true" : "false", onclick: () => toggleSvc(s) },
    h("span.tick", icon("check", 16)),
    h("div.grow", h("div.nm", { text: nm(s.name) }), nm(s.desc) ? h("div.ds", { text: nm(s.desc) }) : null, meta),
    h("div.pr", { text: svcPrice(s) || "" }));
}
function toggleSvc(s) {
  if (S.sel.includes(s.id)) S.sel = S.sel.filter(x => x !== s.id);
  else if (s.cap > 1) S.sel = [s.id];
  else { S.sel = S.sel.filter(id => svcById(id).cap <= 1); S.sel.push(s.id); if (!doers(S.sel).length) S.sel = [s.id]; }
  S.t = null; S.date = ""; S.avail = null;
  render();
}
function updateBar() {
  if (!barEl) return;
  clear(barEl);
  if (S.step !== "svc" || !S.sel.length) { barEl.classList.remove("on"); return; }
  const titles = S.sel.map(id => nm(svcById(id).name)).join(" + ");
  barEl.appendChild(h("div.bar-in", h("div.info", h("b.ellip", { text: titles }), h("span", { text: [dur(durOf(S.sel)), priceOf(S.sel)].filter(Boolean).join(" · ") })),
    h("button.btn", { type: "button", onclick: afterServices }, tr("next"), icon("chevron-right", 18))));
  requestAnimationFrame(() => barEl.classList.add("on"));
}
function afterServices() {
  if (S.prefStaff) { S.staff = S.prefStaff; go("time"); }
  else if (multiStaff()) go("staff");
  else { S.staff = B.rules.pickStaff && B.staff.length === 1 ? B.staff[0].id : "any"; go("time"); }
}

/* ---------- availability (cached per services + person) */
async function loadAvail(staff) {
  const key = S.sel.join(",") + "|" + staff;
  if (S.avail && S.availKey === key) return S.avail;
  const days = Math.min(62, B.rules.maxDays + 1);
  const r = await api("GET", `/api/b/${BOOT.slug}/avail?svc=${encodeURIComponent(S.sel.join(","))}&staff=${encodeURIComponent(staff)}&days=${days}`);
  S.avail = r; S.availKey = key;
  return r;
}
function firstTimes(av, staffId, n) {
  const out = [];
  for (const d of Object.keys(av.days).sort()) {
    for (const s of av.days[d]) if (staffId === "any" || s.s.includes(staffId)) { out.push({ d, t: s.t, s: s.s }); if (out.length >= n) return out; }
    if (out.length) return out;   // keep the chips on one day
  }
  return out;
}

/* ---------- step 2: person, with their next free times right on the card */
function stepStaff(flow) {
  flow.appendChild(stepHead(2, 4, termsOf().choose, true));
  const box = h("div", h("p.muted", { text: tr("loading") }));
  flow.appendChild(box);
  loadAvail("any").then(av => {
    clear(box);
    const people = doers(S.sel);
    const card = (p, any) => {
      const id = any ? "any" : p.id, times = firstTimes(av, id, 3);
      const top = h("button.who-top", { type: "button", onclick: () => { S.staff = id; S.date = ""; go("time"); } },
        any ? h("span.avatar", icon("users", 22)) : avatar(p.name, p.photo, "l"),
        h("div.grow", h("div.nm", { text: any ? termsOf().any : p.name }), any ? null : (nm(p.title) ? h("div.tl", { text: nm(p.title) }) : null), !any && nm(p.bio) ? h("div.tl", { text: nm(p.bio) }) : null),
        icon("chevron-right", 20));
      const tm = h("div.times");
      if (times.length) {
        tm.appendChild(h("span.when", { text: tr("nearest") + ": " + dayWord(times[0].d) }));
        for (const x of times) tm.appendChild(h("button.chip", { type: "button", onclick: () => { S.staff = id; S.date = x.d; S.t = x.t; S.slotStaff = x.s; go("form"); } }, hhmm(x.t)));
        tm.appendChild(h("button.linkbtn", { type: "button", onclick: () => { S.staff = id; S.date = ""; go("time"); } }, icon("calendar-days", 18), tr("other_day")));
      } else tm.appendChild(h("span.when", { text: tr("no_free_14") }));
      return h("div.who" + (any ? ".any" : ""), top, tm);
    };
    if (people.length > 1) box.appendChild(card(null, true));
    for (const p of people) box.appendChild(card(p, false));
  }).catch(() => { clear(box); box.appendChild(h("div.note.err", { text: tr("err_generic") })); });
}

/* ---------- step 3: day strip and time slots */
function stepTime(flow) {
  const n = totalSteps() === 4 ? 3 : 2;
  flow.appendChild(stepHead(n, totalSteps(), tr("choose_time"), true));
  const who = S.staff && S.staff !== "any" ? staffById(S.staff) : null;
  flow.appendChild(h("p.muted", { text: S.sel.map(id => nm(svcById(id).name)).join(" + ") + " · " + dur(durOf(S.sel)) + (who ? " · " + tr("with") + " " + who.name : "") }));
  const box = h("div.stack.timepick", h("p.muted", { text: tr("loading") }));
  flow.appendChild(box);
  loadAvail(S.staff || "any").then(av => {
    clear(box);
    const keys = Object.keys(av.days).sort();
    if (!keys.length) { box.appendChild(h("div.card.stack", h("p", { text: tr("nothing_free") }), B.whatsapp ? h("a.btn.wa", { href: waLink(B.whatsapp, ""), target: "_blank", rel: "noopener" }, icon("message-circle", 18), tr("write_wa")) : null)); return; }
    if (!S.date || !av.days[S.date]) S.date = keys[0];
    // calendar of the next weeks (5 at a time, from Monday): free days stand out, closed and full days fade out;
    // the chosen day's free times sit under it (beside it on wide screens)
    const mon0 = addDays(av.from, -weekday(av.from)), PAGE = 35;
    const pages = Math.floor(dayDiff(mon0, av.to) / PAGE) + 1;
    let page = Math.max(0, Math.min(pages - 1, Math.floor(dayDiff(mon0, S.date) / PAGE)));
    const cal = h("div.cal", { role: "group", "aria-label": tr("choose_time") });
    const slotsBox = h("div", { id: "slots" });
    box.append(cal, slotsBox);
    const fmt = new Intl.DateTimeFormat({ me: "sr-Latn-ME", en: "en-GB", de: "de-DE", ru: "ru-RU" }[L] || "en-GB", { month: "long", timeZone: "UTC" });
    const monthName = d => cap(fmt.format(new Date(d + "T12:00:00Z"))) + (d.slice(0, 4) !== av.today.slice(0, 4) ? " " + d.slice(0, 4) : "");
    const renderCal = () => {
      clear(cal);
      const start = addDays(mon0, page * PAGE), end = addDays(start, PAGE - 1);
      const a = monthName(start < av.from ? av.from : start), z = monthName(end > av.to ? av.to : end);
      const prev = h("button.tb-btn", { type: "button", "aria-label": tr("month_prev"), disabled: page === 0, onclick: () => { page--; renderCal(); } }, icon("chevron-left", 20));
      const next = h("button.tb-btn", { type: "button", "aria-label": tr("month_next"), disabled: page >= pages - 1, onclick: () => { page++; renderCal(); } }, icon("chevron-right", 20));
      cal.appendChild(h("div.cal-head", prev, h("b", { "aria-live": "polite", text: a === z ? a : a + " – " + z }), next));
      const grid = h("div.cal-grid");
      for (let i = 0; i < 7; i++) grid.appendChild(h("span.cal-wd", { "aria-hidden": "true", text: dayShort(addDays(start, i), L) }));
      for (let i = 0; i < PAGE; i++) {
        const d = addDays(start, i), n = (av.days[d] || []).length;
        grid.appendChild(h("button.cal-day" + (d === av.today ? ".today" : ""), { type: "button", disabled: !n, "aria-pressed": d === S.date ? "true" : "false", "aria-label": dateText(d, L, true),
          onclick: () => { S.date = d; renderCal(); renderSlots(); if (matchMedia("(max-width: 719px)").matches) slotsBox.scrollIntoView({ behavior: "smooth", block: "start" }); } },
          h("span", { text: String(+d.slice(8)) }), d.slice(8) === "01" ? h("small", { text: dateText(d, L).split(" ").pop() }) : null));
      }
      cal.appendChild(grid);
    };
    const renderSlots = () => {
      clear(slotsBox);
      const list = av.days[S.date] || [];
      slotsBox.appendChild(h("h3.slots-day", { text: cap(dateText(S.date, L, true)) }));
      if (!list.length) { slotsBox.appendChild(h("p.muted", { text: tr("day_full") })); return; }
      const parts = [["morning", 0, 720], ["afternoon", 720, 1020], ["evening", 1020, 1441]];
      for (const [k, a, b] of parts) {
        const sl = list.filter(s => s.t >= a && s.t < b); if (!sl.length) continue;
        const grid = h("div.slots");
        for (const s of sl) grid.appendChild(h("button.slot", { type: "button", "aria-pressed": S.t === s.t ? "true" : "false", onclick: () => { S.t = s.t; S.slotStaff = s.s; go("form"); } },
          hhmm(s.t), svcById(S.sel[0]).cap > 1 ? h("small", { text: tr("seats", { n: s.l }) }) : null));
        slotsBox.appendChild(h("div.slots-part", h("h3", { text: tr(k) }), grid));
      }
    };
    renderCal(); renderSlots();
  }).catch(() => { clear(box); box.appendChild(h("div.note.err", { text: tr("err_generic") })); });
}

/* ---------- step 4: summary, name, phone */
function summary(b) {
  const ids = b ? b.svc : S.sel;
  const staffId = b ? b.staff : (S.staff && S.staff !== "any" ? S.staff : (S.slotStaff && S.slotStaff.length === 1 ? S.slotStaff[0] : null));
  const p = staffId ? staffById(staffId) : null;
  const day = b ? b.day : S.date, t0 = b ? b.t0 : S.t;
  const where = [B.address, B.city].filter(Boolean).join(", ");
  const price = b ? (b.price ? money(b.price, L) : "") : priceOf(ids);
  return h("div.sum",
    h("div.sum-row", icon("calendar-days", 20), h("div.grow", h("b", { text: cap(dateText(day, L, true)) }), h("span.muted", { text: hhmm(t0) + "–" + hhmm(t0 + durOf(ids)) }))),
    h("div.sum-row", icon("clipboard-list", 20), h("div.grow", h("b", { text: ids.map(id => svcById(id) ? nm(svcById(id).name) : "").filter(Boolean).join(" + ") || (b && b.title) || "" }), h("span.muted", { text: [dur(durOf(ids)), price].filter(Boolean).join(" · ") }))),
    p && B.staff.length > 1 ? h("div.sum-row", avatar(p.name, p.photo, "s"), h("div.grow", h("b", { text: p.name }), nm(p.title) ? h("span.muted", { text: nm(p.title) }) : null)) : null,
    where ? h("div.sum-row", icon("map-pin", 20), h("div.grow", h("b", { translate: "no", text: B.name }), h("span.muted", { text: where }))) : null);
}
function stepForm(flow) {
  flow.appendChild(stepHead(totalSteps(), totalSteps(), tr("step_details"), true));
  flow.appendChild(summary());
  const saved = store.get("bk-me") || {};
  const name = h("input", { type: "text", name: "name", autocomplete: "name", required: true, maxlength: 60, value: saved.name || "" });
  const phone = h("input", { type: "tel", name: "tel", autocomplete: "tel", inputmode: "tel", required: true, maxlength: 24, placeholder: "+382 67 123 456", value: saved.phone || "" });
  const note = h("textarea", { name: "note", maxlength: 300, rows: 2 });
  const hp = h("input", { type: "text", name: "website", tabindex: "-1", autocomplete: "off", class: "sr", "aria-hidden": "true" });
  const consent = h("input", { type: "checkbox", name: "consent" });
  const eName = h("span.err"), ePhone = h("span.err"), eConsent = h("span.err"), eForm = h("div");
  const btn = h("button.btn.block", { type: "submit" }, tr("book_btn"));
  const form = h("form.card.stack", { novalidate: true, onsubmit: async e => {
    e.preventDefault();
    eName.textContent = ePhone.textContent = eConsent.textContent = ""; clear(eForm);
    let bad = false;
    if (name.value.trim().length < 2) { eName.textContent = tr("err_name"); name.setAttribute("aria-invalid", "true"); bad = true; } else name.removeAttribute("aria-invalid");
    if (!normPhone(phone.value)) { ePhone.textContent = tr("err_phone"); phone.setAttribute("aria-invalid", "true"); bad = true; } else phone.removeAttribute("aria-invalid");
    if (!consent.checked) { eConsent.textContent = tr("err_consent"); bad = true; }
    if (bad) { (form.querySelector('[aria-invalid="true"]') || consent).focus(); return; }
    btn.disabled = true; btn.textContent = tr("sending");
    try {
      const r = await api("POST", `/api/b/${BOOT.slug}/book`, { svc: S.sel, staff: S.staff || "any", date: S.date, time: hhmm(S.t), name: name.value.trim(), phone: phone.value, note: note.value.trim(), lang: L, consent: true, hp: hp.value });
      store.set("bk-me", { name: name.value.trim(), phone: phone.value.trim() });
      S.result = r.booking; S.tok = r.tok; S.avail = null;
      S.step = "done"; history.replaceState({ step: "done" }, ""); render(); scrollTo({ top: 0 });
    } catch (err) {
      btn.disabled = false; btn.textContent = tr("book_btn");
      const code = err.code;
      if (code === "busy") { S.avail = null; eForm.appendChild(h("div.note.warn.stack-s", h("p", { text: tr("err_busy") }), h("button.btn.small.white", { type: "button", onclick: () => history.back() }, tr("choose_time")))); }
      else if (code === "phone") { ePhone.textContent = tr("err_phone"); phone.focus(); }
      else eForm.appendChild(h("div.note.err", { text: tr(code === "too_many" ? "err_many" : code === "offline" ? "err_offline" : "err_generic") }));
    }
  } },
    field(tr("your_name"), name, null, eName),
    field(tr("your_phone"), phone, tr("phone_hint"), ePhone),
    field(tr("your_note"), note),
    hp,
    h("label.check", consent, h("span.small", { text: tr("consent", { biz: B.name }) })), eConsent,
    eForm, btn,
    h("p.tiny.muted.center", { text: tr("pay_there") }));
  flow.appendChild(form);
}

/* ---------- done */
function manageUrl(tok) { return BOOT.demo ? location.href.split("#")[0] : location.origin + "/" + BOOT.slug + "/t/" + tok; }
function afterActions(b, tok) {
  const box = h("div.stack");
  const link = manageUrl(tok);
  const ics = () => download((B.name || "termin").replace(/[^\w-]+/g, "-") + ".ics", icsText(Object.assign({}, b), B, L, BOOT.demo ? "" : link), "text/calendar");
  if (B.whatsapp && b.status !== "cancel") box.appendChild(h("a.btn.block.wa", { href: waLink(B.whatsapp, messageText("toBiz", b, B, L, "")), target: "_blank", rel: "noopener" }, icon("message-circle", 18), tr("write_wa")));
  if (b.status !== "cancel" && !b.past) box.appendChild(h("button.btn.block.white", { type: "button", onclick: ics }, icon("calendar-plus", 18), tr("add_cal")));
  return box;
}
function stepDone(flow) {
  const b = S.result, pending = b.status === "new";
  flow.appendChild(h("div.card.stack.center",
    h("div.done-mark" + (pending ? ".wait" : ""), icon(pending ? "clock" : "check", 36)),
    h("h2", { text: pending ? tr("st_new") : tr("done_title") }),
    h("p.muted", { text: pending ? tr("done_pending", { biz: B.name }) : tr("done_ok") })));
  flow.appendChild(summary(b));
  flow.appendChild(afterActions(b, S.tok));
  if (!BOOT.demo) {
    const link = manageUrl(S.tok);
    flow.appendChild(h("div.card.flat.stack-s", h("p.small", { text: tr("save_link") }), h("a.small", { href: link, text: link, style: { overflowWrap: "anywhere" } }),
      h("button.btn.small.ghost", { type: "button", onclick: async () => { if (await copyText(link)) toast(tr("copied")); } }, icon("copy", 16), tr("copy_link"))));
  }
  flow.appendChild(h("button.btn.ghost.block", { type: "button", onclick: () => { S.sel = []; S.t = null; S.date = ""; S.staff = null; S.prefStaff = null; S.result = null; S.step = "svc"; history.replaceState({ step: "svc" }, ""); render(); } }, tr("book_again")));
}

/* ---------- the client's own booking (link from the confirmation) */
async function renderManage() {
  document.documentElement.lang = { me: "sr-Latn-ME", en: "en", de: "de", ru: "ru" }[L];
  let b;
  try { b = (await api("GET", `/api/b/${BOOT.slug}/my/${BOOT.tok}`)).booking; }
  catch (e) { return renderMissing(tr("link_not_found")); }
  if (!store.get("bk-lang") && B.langs.includes(b.lang)) L = b.lang;
  clear(root);
  const page = h("div.bk"); page.appendChild(header());
  const main = h("main.bk-main", { id: "main" }), flow = h("section.flow.stack");
  main.append(flow, side()); page.append(main, footer()); root.appendChild(page);
  const draw = () => {
    clear(flow);
    flow.appendChild(h("div.row", h("h2.grow", { text: tr("your_booking") }), h("span.badge." + b.status, { text: tr("st_" + b.status) })));
    flow.appendChild(summary(b));
    if (b.status === "cancel") {
      flow.appendChild(h("div.note", { text: tr("cancelled_msg") }));
      flow.appendChild(h("a.btn.block", { href: "/" + BOOT.slug }, tr("book_again")));
      return;
    }
    flow.appendChild(afterActions(b, BOOT.tok));
    if (b.canCancel) {
      const zone = h("div.stack-s");
      const ask = () => { clear(zone); zone.append(h("p", { text: tr("cancel_q") }), h("div.row", h("button.btn.danger.grow", { type: "button", onclick: doCancel }, tr("yes_cancel")), h("button.btn.ghost.grow", { type: "button", onclick: () => { clear(zone); zone.appendChild(cancelBtn); } }, tr("keep")))); };
      const cancelBtn = h("button.btn.danger.block", { type: "button", onclick: ask }, icon("calendar-x", 18), tr("cancel_btn"));
      const doCancel = async () => {
        try { b = (await api("POST", `/api/b/${BOOT.slug}/my/${BOOT.tok}/cancel`, {})).booking; toast(tr("cancelled_msg")); draw(); }
        catch (e) { clear(zone); zone.appendChild(h("div.note.err", { text: tr(e.code === "too_late" ? "err_generic" : "err_generic") })); }
      };
      zone.appendChild(cancelBtn); flow.appendChild(zone);
    } else if (!b.past) flow.appendChild(h("div.note.warn", { text: tr("cancel_late", { h: B.rules.cancelHours }) }));
    flow.appendChild(h("a.btn.ghost.block", { href: "/" + BOOT.slug }, tr("book_again")));
  };
  applyAccent(B.accent); draw();
}
function renderMissing(text) {
  clear(root);
  L = detectLang(["me", "en", "de", "ru"], "me");
  root.appendChild(h("div.login", h("div.card.stack.center", icon("calendar-x", 40), h("p", { text: text || t("not_found", L) }))));
}
