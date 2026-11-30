// Owner panel: sign-in, navigation, calendar, bookings, clients. Services, team, settings and the first-run wizard are in admin-setup.js.
import { h, icon, api, avatar, toast, clear, field, BOOT, applyAccent, store, download, initials, sheet } from "./ui.js";
import { LANG_NAMES, detectLang } from "./i18n.js";
import { hhmm, toMin, addDays, localNow, workIntervals, messageText, waLink, smsLink, showPhone, normPhone, LANGS, dateText, isDate } from "./logic.js";
import { A, tr, nm, staffName, termsOne, dur, eur, today, dayWord, longDate, timeRange, bookingTitle, clientLink, reloadCfg, viewHead, statusBadge } from "./admin-common.js";
import { viewServices, viewTeam, viewSettings, viewLink, runWizard, timeSelect } from "./admin-setup.js";

let root, viewEl, navEl, pollT;

export async function startAdmin(el) {
  root = el;
  A.date = today();
  try { await reloadCfg(); }
  catch (e) { if (e.status === 401) return renderLogin(); return renderError(); }
  await afterLogin();
}
async function afterLogin() {
  // panel language: the owner's own choice, else their browser language, else the business language
  A.lang = store.get("adm-lang") || detectLang(LANGS, A.cfg.lang);
  if (!LANGS.includes(A.lang)) A.lang = A.cfg.lang;
  document.documentElement.lang = { me: "sr-Latn-ME", en: "en", de: "de", ru: "ru" }[A.lang];
  try { A.tg = await api("GET", `/api/a/${A.slug}/tgstatus`); } catch (e) { /* optional */ }
  // the demo opens on a working day so the calendar is not empty on a Sunday
  if (BOOT.demo) for (let i = 0; i < 7 && A.cfg.staff.every(p => !workIntervals(A.cfg, p, A.date).length); i++) A.date = addDays(A.date, 1);
  if (!A.cfg.setupDone) return runWizard(root, () => shell());
  shell();
}
function renderError() {
  clear(root).appendChild(h("div.login", h("div.card.stack.center", h("p", { text: "Greška pri učitavanju. Osvježite stranicu. / Loading error, please reload." }), h("button.btn", { type: "button", onclick: () => location.reload() }, "OK"))));
}

/* ---------- sign-in */
function renderLogin() {
  A.lang = store.get("adm-lang") || detectLang(LANGS, "me");
  const pw = h("input", { type: "password", autocomplete: "current-password", required: true, maxlength: 200, id: "pw" });
  const msg = h("div"), btn = h("button.btn.block", { type: "submit" }, tr("a_signin"));
  clear(root).appendChild(h("main.login", h("form.card.stack", { onsubmit: async e => {
    e.preventDefault(); clear(msg); btn.disabled = true;
    try { await api("POST", `/api/a/${A.slug}/login`, { password: pw.value }); await reloadCfg(); await afterLogin(); }
    catch (err) { btn.disabled = false; msg.appendChild(h("div.note.err", { text: tr(err.code === "too_many" ? "a_too_many" : err.code === "bad_password" ? "a_bad_pw" : "e_save") })); pw.select(); }
  } },
    h("div.row", h("span.avatar", icon("calendar-days", 22)), h("div", h("h1", { style: { fontSize: "1.3rem" }, text: tr("a_login_title") }), h("p.small.muted", { text: A.slug }))),
    field(tr("a_password"), pw), msg, btn,
    h("a.small", { href: "https://wa.me/38267065707", target: "_blank", rel: "noopener", text: tr("a_forgot") }))));
  pw.focus();
}

/* ---------- frame */
const VIEWS = [
  ["cal", "calendar-days", "n_cal"], ["list", "list", "n_list"], ["clients", "users", "n_clients"], ["services", "clipboard-list", "n_services"], ["team", "user", "n_team"],
  ["link", "link", "n_link", true], ["settings", "settings", "n_settings", true],
];
function shell() {
  clear(root);
  applyAccent(A.cfg.accent);
  const page = h("div.adm");
  const top = h("header.topbar",
    avatar(A.cfg.name, A.cfg.logo), h("div.bn", { translate: "no", text: A.cfg.name }),
    h("a.tb-btn", { href: BOOT.demo ? (location.pathname.startsWith("/demo") ? "/demo" : "#") : "/" + A.slug, target: BOOT.demo ? null : "_blank", rel: "noopener" }, icon("external-link", 18), h("span", { class: "hide-s", text: tr("n_page") })),
    h("button.tb-btn", { type: "button", "aria-label": tr("n_settings"), onclick: () => show("settings") }, icon("settings", 20)));
  navEl = h("nav.nav", { "aria-label": "Menu" });
  viewEl = h("main.view", { id: "view" });
  page.append(top, navEl, viewEl);
  if (BOOT.demo && !BOOT.embed) root.appendChild(h("div.demo-strip", h("a.demo-home", { href: location.pathname.startsWith("/demo") ? "/" : "index.html" }, icon("chevron-left", 16), tr("demo_home")), h("span", { text: tr("demo_note") }), h("a", { href: location.pathname.startsWith("/demo") ? "/demo" : "#", text: tr("demo_client") })));
  root.appendChild(page);
  A.rerender = () => show(A.view);
  show(A.view);
  poll();
}
function drawNav() {
  clear(navEl);
  for (const [id, ic, label, wide] of VIEWS) {
    const b = h("button" + (wide ? ".only-wide" : ""), { type: "button", "aria-current": A.view === id ? "page" : null, onclick: () => show(id) }, icon(ic, 22), h("span", { text: tr(label) }));
    if (id === "list" && A.badge) b.appendChild(h("span.n", { text: String(A.badge) }));
    navEl.appendChild(b);
  }
}
export function show(view) {
  A.view = view;
  drawNav();
  clear(viewEl);
  document.querySelectorAll(".fab").forEach(f => f.remove());
  const fn = { cal: viewCalendar, list: viewList, clients: viewClients, services: viewServices, team: viewTeam, settings: viewSettings, link: viewLink }[view];
  fn(viewEl);
  scrollTo({ top: 0 });
}
async function poll() {
  clearTimeout(pollT);
  try {
    const r = await api("GET", `/api/a/${A.slug}/badge`);
    const changed = A.badge !== r.n;
    A.badge = r.n;
    if (A.lastSeen && r.last > A.lastSeen) { toast(tr("new_booking") + " ✓"); if (A.view === "cal" || A.view === "list") show(A.view); else drawNav(); }
    else if (changed) drawNav();
    A.lastSeen = Math.max(A.lastSeen, r.last || 0) || Date.now();
    document.title = (A.badge ? "(" + A.badge + ") " : "") + A.cfg.name + " · Admin";
  } catch (e) { if (e.status === 401) return location.reload(); }
  pollT = setTimeout(poll, document.hidden ? 120000 : 45000);
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && A.cfg && viewEl) poll(); });
const fab = (label, onclick) => document.body.appendChild(h("button.fab", { type: "button", onclick }, icon("plus", 22), label));

/* ---------- calendar */
const PX = 1.1;   // pixels per minute
async function viewCalendar(el) {
  const staff = A.cfg.staff.filter(p => p.active);
  const d = A.date, word = dayWord(d);
  const dateInput = h("input", { type: "date", value: d, "aria-label": tr("pick_date"), onchange: e => { if (isDate(e.target.value)) { A.date = e.target.value; show("cal"); } } });
  const bar = h("div.datebar",
    h("button.btn.white.icon", { type: "button", "aria-label": "‹", onclick: () => { A.date = addDays(A.date, -1); show("cal"); } }, icon("chevron-left", 22)),
    h("div.dt", { text: word || longDate(d).split(",")[0] }, h("small", { text: dateText(d, A.lang, true) })),
    d !== today() ? h("button.btn.small.ghost", { type: "button", onclick: () => { A.date = today(); show("cal"); } }, tr("Today")) : null,
    h("label.btn.white.icon", { title: tr("pick_date"), onclick: () => { try { dateInput.showPicker(); } catch (e) { dateInput.focus(); } } }, icon("calendar", 20), dateInput),
    h("button.btn.white.icon", { type: "button", "aria-label": "›", onclick: () => { A.date = addDays(A.date, 1); show("cal"); } }, icon("chevron-right", 22)));
  el.appendChild(bar);
  if (!staff.length) { el.appendChild(h("div.card.empty.stack", h("p", { text: tr("t_empty") }), h("button.btn", { type: "button", onclick: () => show("team") }, tr("t_add")))); return; }
  if (staff.length > 1) {
    const chips = h("div.chips.scroll", { style: { marginBottom: "12px" } });
    chips.appendChild(h("button.chip", { type: "button", "aria-pressed": A.staff === "all" ? "true" : "false", onclick: () => { A.staff = "all"; show("cal"); } }, tr("all")));
    for (const p of staff) chips.appendChild(h("button.chip", { type: "button", "aria-pressed": A.staff === p.id ? "true" : "false", onclick: () => { A.staff = p.id; show("cal"); } }, p.name));
    el.appendChild(chips);
  }
  const cols = A.staff === "all" ? staff : staff.filter(p => p.id === A.staff);
  if (!cols.length) { A.staff = "all"; return show("cal"); }
  const wrap = h("div.cal"); el.appendChild(wrap);
  wrap.appendChild(h("p.muted", { style: { padding: "16px" }, text: tr("loading") }));
  fab(tr("new_booking"), () => openForm({ date: A.date, staff: cols.length === 1 ? cols[0].id : null }));
  let rows = [];
  try { rows = (await api("GET", `/api/a/${A.slug}/bookings?from=${d}&to=${d}`)).rows; } catch (e) { clear(wrap).appendChild(h("div.note.err", { text: tr("e_save") })); return; }
  if (A.view !== "cal" || A.date !== d) return;
  const live = rows.filter(b => b.status !== "cancel");
  const ivs = cols.map(p => workIntervals(A.cfg, p, d));
  let lo = 24 * 60, hi = 0;
  for (const iv of ivs) for (const [a, b] of iv) { lo = Math.min(lo, a); hi = Math.max(hi, b); }
  for (const b of live) if (cols.some(p => p.id === b.staff)) { lo = Math.min(lo, b.t0); hi = Math.max(hi, b.t1); }
  if (hi <= lo) { lo = 8 * 60; hi = 20 * 60; }
  lo = Math.floor(lo / 60) * 60; hi = Math.min(1440, Math.ceil(hi / 60) * 60);
  const height = (hi - lo) * PX;
  const colW = cols.length > 1 ? "minmax(150px, 1fr)" : "1fr";
  const tpl = `52px repeat(${cols.length}, ${colW})`;
  clear(wrap);
  const head = h("div.cal-head", { style: { gridTemplateColumns: tpl } }, h("div"));
  for (const p of cols) head.appendChild(h("div", avatar(p.name, p.photo, "s"), h("span", { text: p.name })));
  const grid = h("div.cal-grid", { style: { gridTemplateColumns: tpl, height: height + "px" } });
  const times = h("div.cal-times", { style: { height: height + "px", position: "relative" } });
  for (let m = lo; m < hi; m += 60) times.appendChild(h("div", { style: { position: "absolute", top: (m - lo) * PX + "px", right: "0", left: "0" }, text: hhmm(m) }));
  grid.appendChild(times);
  const allOff = ivs.every(iv => !iv.length);
  cols.forEach((p, i) => {
    const col = h("div.cal-col", { style: { height: height + "px" }, "aria-label": p.name });
    for (let m = lo; m < hi; m += 30) col.appendChild(h("div.hr" + (m % 60 ? ".half" : ""), { style: { top: (m - lo) * PX + "px" } }));
    // closed time shaded
    let cur = lo;
    for (const [a, b] of ivs[i]) { if (a > cur) col.appendChild(h("div.shut", { style: { top: (cur - lo) * PX + "px", height: (a - cur) * PX + "px" } })); cur = Math.max(cur, b); }
    if (cur < hi) col.appendChild(h("div.shut", { style: { top: (cur - lo) * PX + "px", height: (hi - cur) * PX + "px" } }));
    for (const b of live.filter(x => x.staff === p.id)) {
      const ev = h("button.ev." + b.status + ((b.t1 - b.t0) * PX < 40 ? ".short" : ""), { type: "button", title: timeRange(b) + " " + b.name + " · " + bookingTitle(b), style: { top: (b.t0 - lo) * PX + 1 + "px", height: Math.max(26, (b.t1 - b.t0) * PX - 2) + "px" }, onclick: e => { e.stopPropagation(); openBooking(b); } },
        h("b", { text: hhmm(b.t0) + " " + b.name }), h("span", { text: bookingTitle(b) }));
      col.appendChild(ev);
    }
    col.addEventListener("click", e => {
      if (e.target.closest(".ev")) return;
      const y = e.clientY - col.getBoundingClientRect().top;
      const step = A.cfg.rules.step || 15;
      const m = Math.max(lo, Math.min(hi - step, lo + Math.floor(y / PX / step) * step));
      openForm({ date: d, time: hhmm(m), staff: p.id });
    });
    grid.appendChild(col);
  });
  if (d === today()) {
    const n = localNow().min;
    if (n >= lo && n <= hi) grid.appendChild(h("div.now-line", { style: { top: (n - lo) * PX + "px", left: "52px" } }));
  }
  wrap.append(head, grid);
  if (allOff) el.insertBefore(h("div.note", { style: { marginBottom: "10px" }, text: tr("day_off") }), wrap);
  el.appendChild(h("p.small.muted", { style: { marginTop: "10px" }, text: live.length ? tr("cal_hint") : tr("no_bookings_day") + " " + tr("cal_hint") }));
  // scroll to now or to the first booking
  const first = d === today() ? localNow().min - 60 : (live[0] ? live[0].t0 - 30 : lo);
  requestAnimationFrame(() => { wrap.scrollTop = Math.max(0, (first - lo) * PX); });
}

/* ---------- one booking */
function msgButtons(b, kinds) {
  const box = h("div.msgs");
  for (const kind of kinds) {
    const text = messageText(kind, b, A.cfg, b.lang || A.cfg.lang, clientLink(b));
    const mark = async () => { if (kind === "remind") { try { await api("PATCH", `/api/a/${A.slug}/bookings/${b.id}`, { reminded: true }); b.reminded = Date.now(); } catch (e) { /* not important */ } } };
    box.appendChild(h("a.btn.small.wa", { href: waLink(b.phone, text), target: "_blank", rel: "noopener", onclick: mark }, icon("message-circle", 16), tr("msg_" + kind)));
    box.appendChild(h("a.btn.small.white", { href: smsLink(b.phone, text), onclick: mark }, icon("message-square", 16), "SMS"));
  }
  return box;
}
export function openBooking(b0) {
  let b = Object.assign({}, b0);
  const p = A.cfg.staff.find(x => x.id === b.staff);
  return sheet(b.name, s => {
    const draw = () => {
      clear(s.body); clear(s.foot);
      const past = b.day < today() || (b.day === today() && b.t1 <= localNow().min);
      s.body.appendChild(h("div.stack",
        h("div.row", statusBadge(b.status), b.reminded > 0 ? h("span.badge.ok", icon("check", 14), tr("reminded")) : null),
        h("dl.kv",
          h("dt", { text: tr("b_when") }), h("dd", { text: longDate(b.day) + ", " + timeRange(b) }),
          h("dt", { text: tr("f_services") }), h("dd", { text: bookingTitle(b) + " · " + dur(b.t1 - b.t0) }),
          p ? h("dt", { text: termsOne() }) : null, p ? h("dd", { text: p.name }) : null,
          b.price ? h("dt", { text: tr("b_price") }) : null, b.price ? h("dd", { text: eur(b.price) }) : null,
          h("dt", { text: tr("f_tel") }), h("dd", h("a", { href: "tel:+" + b.phone, text: showPhone(b.phone) })),
          h("dt", { text: tr("client_lang") }), h("dd", { text: LANG_NAMES[b.lang] || "" }),
          b.note ? h("dt", { text: tr("b_note") }) : null, b.note ? h("dd", { text: b.note }) : null,
          h("dt", { text: "" }), h("dd.small.muted", { text: tr(b.src === "online" ? "b_src_online" : "b_src_owner") }))));
      const set = async (fields, okText) => {
        try { const r = await api("PATCH", `/api/a/${A.slug}/bookings/${b.id}`, fields); b = r.booking; toast(okText || tr("saved")); refresh(); draw(); }
        catch (e) { toast(e.code === "busy" ? tr("e_busy_owner") : tr("e_save")); }
      };
      if (b.status === "new") s.body.appendChild(h("button.btn.block", { type: "button", style: { marginTop: "16px" }, onclick: () => set({ status: "ok" }) }, icon("check", 18), tr("act_confirm")));
      if (b.status !== "cancel") {
        s.body.appendChild(h("div.stack-s", { style: { marginTop: "18px" } }, h("h3", { text: tr("msg_title") }), msgButtons(b, past ? ["ok"] : ["ok", "remind"]), h("p.tiny.muted", { text: tr("msg_hint") })));
        if (past || b.day === today()) s.body.appendChild(h("div.row.wrap", { style: { marginTop: "16px" } },
          h("button.btn.small" + (b.status === "done" ? "" : ".soft"), { type: "button", onclick: () => set({ status: "done" }) }, icon("user-check", 16), tr("act_done")),
          h("button.btn.small" + (b.status === "noshow" ? "" : ".white"), { type: "button", onclick: () => set({ status: "noshow" }) }, icon("user-x", 16), tr("act_noshow"))));
        const zone = h("div.stack-s", { style: { marginTop: "18px" } });
        const cancelAsk = () => {
          clear(zone);
          zone.append(h("p", { text: tr("q_cancel") }), h("div.row", h("button.btn.danger.grow", { type: "button", onclick: async () => {
            try { const r = await api("PATCH", `/api/a/${A.slug}/bookings/${b.id}`, { status: "cancel" }); b = r.booking; refresh(); draw();
              s.body.appendChild(h("div.stack-s", { style: { marginTop: "16px" } }, h("p", { text: tr("tell_client") }), msgButtons(b, ["cancel"]))); }
            catch (e) { toast(tr("e_save")); }
          } }, tr("yes")), h("button.btn.ghost.grow", { type: "button", onclick: () => { clear(zone); zone.append(cancelBtn); } }, tr("no"))));
        };
        const cancelBtn = h("button.btn.danger.block", { type: "button", onclick: cancelAsk }, icon("calendar-x", 18), tr("act_cancel"));
        zone.append(cancelBtn);
        s.body.appendChild(zone);
        s.foot.append(h("button.btn.ghost", { type: "button", onclick: () => { s.close(); openForm({ booking: b }); } }, icon("pencil", 18), tr("act_move")),
          h("button.btn.ghost", { type: "button", onclick: () => { s.close(); openClient(b.phone); } }, icon("user", 18), tr("b_client")));
      } else {
        s.body.appendChild(h("button.btn.block.soft", { type: "button", style: { marginTop: "16px" }, onclick: () => set({ status: "ok" }) }, icon("undo-2", 18), tr("act_restore")));
      }
      if (s.box.lastChild !== s.foot && s.foot.childNodes.length) s.box.appendChild(s.foot);
    };
    draw();
  }, { closeLabel: tr("close") });
}
function refresh() { if (A.view === "cal" || A.view === "list" || A.view === "clients") show(A.view); }

/* ---------- new booking or move: client, services, person, day, time */
export function openForm(opts) {
  const ed = opts.booking || null;
  const st = {
    phone: ed ? ed.phone : (opts.phone || ""), name: ed ? ed.name : (opts.name || ""), lang: ed ? ed.lang : (opts.lang || A.cfg.lang),
    svc: ed ? ed.svc.slice() : [], staff: ed ? ed.staff : (opts.staff || ""), date: ed ? ed.day : (opts.date || A.date || today()),
    time: ed ? hhmm(ed.t0) : (opts.time || ""), other: false, note: ed ? ed.note : "",
  };
  sheet(ed ? tr("act_move") : tr("new_booking"), s => {
    const services = A.cfg.services.filter(x => x.active || st.svc.includes(x.id));
    const phone = h("input", { type: "tel", inputmode: "tel", autocomplete: "off", value: st.phone, placeholder: "+382 67 123 456", disabled: !!ed });
    const name = h("input", { type: "text", autocomplete: "off", value: st.name, maxlength: 60, disabled: !!ed });
    const sugg = h("div.list", { style: { display: "none", marginTop: "6px" } });
    const lang = h("select", {}, LANGS.map(l => h("option", { value: l, selected: l === st.lang, text: LANG_NAMES[l] })));
    let qT;
    const lookup = () => {
      clearTimeout(qT);
      const q = (name.value.trim().length >= 2 ? name.value.trim() : "") || (phone.value.replace(/\D/g, "").length >= 3 ? phone.value.replace(/\D/g, "") : "");
      if (!q || ed) { sugg.style.display = "none"; return; }
      qT = setTimeout(async () => {
        try {
          const rows = (await api("GET", `/api/a/${A.slug}/clients?q=${encodeURIComponent(q)}`)).rows.slice(0, 4);
          clear(sugg);
          for (const c of rows) sugg.appendChild(h("button.item", { type: "button", onclick: () => { phone.value = showPhone(c.phone); name.value = c.name; if (c.lang) lang.value = c.lang; sugg.style.display = "none"; } },
            h("span.avatar.s", { text: initials(c.name) }), h("div.grow", h("div.t", { text: c.name }), h("div.s", { text: showPhone(c.phone) + " · " + tr("f_known") }))));
          sugg.style.display = rows.length ? "" : "none";
        } catch (e) { sugg.style.display = "none"; }
      }, 250);
    };
    phone.addEventListener("input", lookup); name.addEventListener("input", lookup);
    const svcBox = h("div.chips"), staffSel = h("select"), date = h("input", { type: "date", value: st.date }), freeBox = h("div.stack-s");
    const other = h("input", { type: "checkbox", checked: st.other }), timeIn = timeSelect(st.time || "10:00", 5, tr("f_other_time")); timeIn.style.maxWidth = "160px";
    const note = h("textarea", { rows: 2, maxlength: 300, value: st.note });
    const err = h("div");
    const drawSvc = () => {
      clear(svcBox);
      for (const x of services) svcBox.appendChild(h("button.chip", { type: "button", "aria-pressed": st.svc.includes(x.id) ? "true" : "false", onclick: () => {
        st.svc = st.svc.includes(x.id) ? st.svc.filter(i => i !== x.id) : (x.cap > 1 ? [x.id] : st.svc.filter(i => (A.cfg.services.find(y => y.id === i) || {}).cap <= 1).concat(x.id));
        drawSvc(); drawStaff(); loadFree();
      } }, nm(x.name), h("small.muted", { text: " " + x.dur + "′" })));
    };
    const drawStaff = () => {
      clear(staffSel);
      const all = A.cfg.staff.filter(p => p.active || p.id === st.staff);
      const ok = all.filter(p => st.svc.every(id => p.services.includes(id)));
      const list = ok.length ? ok : all;
      if (!list.some(p => p.id === st.staff)) st.staff = list[0] ? list[0].id : "";
      for (const p of list) staffSel.appendChild(h("option", { value: p.id, selected: p.id === st.staff, text: p.name }));
    };
    staffSel.addEventListener("change", () => { st.staff = staffSel.value; loadFree(); });
    date.addEventListener("change", () => { if (isDate(date.value)) { st.date = date.value; loadFree(); } });
    other.addEventListener("change", () => { st.other = other.checked; timeIn.style.display = st.other ? "" : "none"; });
    timeIn.style.display = st.other ? "" : "none";
    let reqN = 0;
    async function loadFree() {
      clear(freeBox);
      if (!st.svc.length || !st.staff) { freeBox.appendChild(h("p.small.muted", { text: tr("f_pick_service") })); return; }
      const n = ++reqN;
      try {
        const r = await api("GET", `/api/a/${A.slug}/avail?svc=${st.svc.join(",")}&staff=${st.staff}&from=${st.date}&days=1${ed ? "&except=" + ed.id : ""}`);
        if (n !== reqN) return;
        const list = (r.days[st.date] || []);
        clear(freeBox);
        if (!list.length) { freeBox.appendChild(h("p.small.muted", { text: tr("f_no_free") })); return; }
        const chips = h("div.chips");
        for (const x of list) chips.appendChild(h("button.chip", { type: "button", "aria-pressed": !st.other && st.time === hhmm(x.t) ? "true" : "false", onclick: () => { st.time = hhmm(x.t); st.other = false; other.checked = false; timeIn.style.display = "none"; timeIn.value = st.time; for (const c of chips.children) c.setAttribute("aria-pressed", c.textContent === st.time ? "true" : "false"); } }, hhmm(x.t)));
        freeBox.appendChild(chips);
      } catch (e) { clear(freeBox); freeBox.appendChild(h("p.small.muted", { text: tr("e_save") })); }
    }
    drawSvc(); drawStaff(); loadFree();
    s.body.appendChild(h("div.stack",
      field(tr("f_phone"), phone), field(tr("f_name"), name), sugg,
      field(tr("client_lang"), lang),
      h("div", h("span.label", { text: tr("f_services") }), svcBox),
      A.cfg.staff.length > 1 ? field(termsOne(), staffSel) : null,
      field(tr("f_date"), date),
      h("div", h("span.label", { text: tr("f_free") }), freeBox),
      h("label.check", other, h("span", { text: tr("f_other_time") })), timeIn,
      ed ? null : field(tr("b_note"), note), err));
    const save = h("button.btn", { type: "button", onclick: async () => {
      clear(err);
      const time = st.other ? timeIn.value : st.time;
      if (!st.svc.length) return err.appendChild(h("div.note.err", { text: tr("f_pick_service") }));
      if (!Number.isFinite(toMin(time))) return err.appendChild(h("div.note.err", { text: tr("f_pick_time") }));
      if (!ed && name.value.trim().length < 2) return err.appendChild(h("div.note.err", { text: tr("err_name") }));
      if (!ed && !normPhone(phone.value)) return err.appendChild(h("div.note.err", { text: tr("err_phone") }));
      save.disabled = true;
      try {
        let r;
        if (ed) r = await api("PATCH", `/api/a/${A.slug}/bookings/${ed.id}`, { move: { svc: st.svc, staff: st.staff, date: st.date, time, force: st.other } });
        else r = await api("POST", `/api/a/${A.slug}/bookings`, { svc: st.svc, staff: st.staff, date: st.date, time, name: name.value.trim(), phone: phone.value, lang: lang.value, note: note.value.trim(), force: st.other });
        s.close(); toast(tr("saved"));
        A.date = st.date; refresh();
        const nb = r.booking;
        setTimeout(() => openBookingAfterSave(nb, !!ed), 260);
      } catch (e) {
        save.disabled = false;
        err.appendChild(h("div.note.err", { text: e.code === "busy" ? tr("e_busy_owner") : e.code === "phone" ? tr("err_phone") : tr("e_save") }));
      }
    } }, icon("check", 18), tr("save"));
    s.foot.append(h("button.btn.ghost", { type: "button", onclick: () => s.close() }, tr("cancel")), save);
  }, { closeLabel: tr("close"), noFocus: true });
}
// right after saving: offer the WhatsApp message that fits (confirmation or new time)
function openBookingAfterSave(b, moved) {
  sheet(b.name, s => {
    s.body.appendChild(h("div.stack",
      h("div.note", { text: longDate(b.day) + ", " + timeRange(b) + " · " + bookingTitle(b) }),
      h("p", { text: tr("tell_client") }), msgButtons(b, [moved ? "moved" : "ok"]), h("p.tiny.muted", { text: tr("msg_hint") })));
    s.foot.append(h("button.btn.ghost", { type: "button", onclick: () => s.close() }, tr("close")));
  }, { closeLabel: tr("close") });
}

/* ---------- bookings list */
async function viewList(el) {
  el.appendChild(viewHead(tr("n_list")));
  const tabs = [["new", "l_new"], ["today", "l_today"], ["tomorrow", "l_tomorrow"], ["next", "l_next"], ["past", "l_past"], ["cancel", "l_cancelled"]];
  if (A.badge && A.listTab === "today" && !A.listTouched) A.listTab = "new";
  const chips = h("div.chips.scroll", { style: { marginBottom: "12px" } });
  for (const [id, label] of tabs) {
    const c = h("button.chip", { type: "button", "aria-pressed": A.listTab === id ? "true" : "false", onclick: () => { A.listTab = id; A.listTouched = true; show("list"); } }, tr(label));
    if (id === "new" && A.badge) c.appendChild(h("span.n", { text: String(A.badge) }));
    chips.appendChild(c);
  }
  const q = h("input", { type: "search", placeholder: tr("search"), "aria-label": tr("search"), style: { marginBottom: "12px" } });
  el.append(chips, q);
  const box = h("div", h("p.muted", { text: tr("loading") })); el.appendChild(box);
  fab(tr("new_booking"), () => openForm({ date: today() }));
  const d0 = today(), tab = A.listTab;
  let rows;
  try {
    if (tab === "new") rows = (await api("GET", `/api/a/${A.slug}/bookings/new`)).rows;
    else {
      const [from, to] = { today: [d0, d0], tomorrow: [addDays(d0, 1), addDays(d0, 1)], next: [d0, addDays(d0, 90)], past: [addDays(d0, -60), d0], cancel: [addDays(d0, -60), addDays(d0, 120)] }[tab];
      rows = (await api("GET", `/api/a/${A.slug}/bookings?from=${from}&to=${to}`)).rows;
      const nowMin = localNow().min;
      if (tab === "cancel") rows = rows.filter(b => b.status === "cancel");
      else rows = rows.filter(b => b.status !== "cancel");
      if (tab === "past") rows = rows.filter(b => b.day < d0 || b.t1 <= nowMin).reverse();
      if (tab === "next") rows = rows.filter(b => b.day > d0 || b.t1 > nowMin);
    }
  } catch (e) { clear(box).appendChild(h("div.note.err", { text: tr("e_save") })); return; }
  if (A.view !== "list" || A.listTab !== tab) return;
  const draw = () => {
    clear(box);
    const s = q.value.trim().toLowerCase(), digits = s.replace(/\D/g, "");
    const list = rows.filter(b => !s || b.name.toLowerCase().includes(s) || (digits.length >= 3 && b.phone.includes(digits)));
    if (tab === "tomorrow" && list.length) box.appendChild(h("div.note", { style: { marginBottom: "12px" }, text: tr("l_remind_hint") }));
    if (tab === "new" && list.length) box.appendChild(h("div.note.warn", { style: { marginBottom: "12px" }, text: tr("l_new_hint") }));
    if (!list.length) { box.appendChild(h("div.card.empty", { text: tr("l_empty") })); return; }
    let day = "", card = null;
    for (const b of list) {
      if (b.day !== day) { day = b.day; box.appendChild(h("div.day-title", { text: (dayWord(day) ? dayWord(day) + ", " + dateText(day, A.lang, true) : longDate(day)) })); card = h("div.list"); box.appendChild(card); }
      const kind = b.status === "new" ? "ok" : tab === "tomorrow" ? "remind" : b.status === "cancel" ? "cancel" : null;
      const wa = kind && b.day >= d0 ? h("a.btn.small.wa.icon", { href: waLink(b.phone, messageText(kind, b, A.cfg, b.lang || A.cfg.lang, clientLink(b))), target: "_blank", rel: "noopener", "aria-label": "WhatsApp: " + tr("msg_" + kind), title: tr("msg_" + kind),
        onclick: async () => { if (kind === "remind") { try { await api("PATCH", `/api/a/${A.slug}/bookings/${b.id}`, { reminded: true }); b.reminded = Date.now(); setTimeout(draw, 400); } catch (e) { /* ignore */ } } } }, icon("message-circle", 18)) : null;
      card.appendChild(h("div.bk-row",
        h("div.tm", { text: hhmm(b.t0) }, h("small", { text: hhmm(b.t1) })),
        h("div.main", { role: "button", tabindex: "0", onclick: () => openBooking(b), onkeydown: e => { if (e.key === "Enter") openBooking(b); } },
          h("b", { text: b.name }), h("span", { text: [bookingTitle(b), A.cfg.staff.length > 1 ? staffName(b.staff) : ""].filter(Boolean).join(" · ") }),
          b.reminded > 0 && tab === "tomorrow" ? h("span.badge.ok.mt", icon("check", 14), tr("reminded")) : (b.status !== "ok" ? h("span.mt", statusBadge(b.status)) : null)),
        wa));
    }
  };
  q.addEventListener("input", draw);
  draw();
}

/* ---------- clients */
async function viewClients(el) {
  const exp = h("button.btn.small.ghost", { type: "button" }, icon("download", 16), tr("c_export"));
  el.appendChild(viewHead(tr("n_clients"), exp));
  const q = h("input", { type: "search", placeholder: tr("search"), "aria-label": tr("search"), style: { marginBottom: "12px" } });
  const box = h("div"); el.append(q, box);
  let rows = [], qT;
  const load = async () => {
    try { rows = (await api("GET", `/api/a/${A.slug}/clients?q=${encodeURIComponent(q.value.trim())}`)).rows; } catch (e) { rows = []; }
    clear(box);
    if (!rows.length) { box.appendChild(h("div.card.empty", { text: q.value ? tr("l_empty") : tr("c_empty") })); return; }
    const list = h("div.list");
    for (const c of rows) list.appendChild(h("button.item", { type: "button", onclick: () => openClient(c.phone) },
      h("span.avatar", { text: initials(c.name) }),
      h("div.grow", h("div.t", { text: c.name || showPhone(c.phone) }), h("div.s", { text: [showPhone(c.phone), tr("c_visits", { n: c.visits || 0 }), c.next ? tr("c_next") + ": " + c.next.slice(8, 10) + "." + c.next.slice(5, 7) + " " + c.next.slice(11) : ""].filter(Boolean).join(" · ") })),
      c.note ? icon("clipboard-list", 18) : null, icon("chevron-right", 18)));
    box.appendChild(list);
  };
  q.addEventListener("input", () => { clearTimeout(qT); qT = setTimeout(load, 250); });
  exp.addEventListener("click", () => {
    const esc = v => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
    const csv = [["name", "phone", "visits", "last", "next", "note"].join(","), ...rows.map(c => [c.name, "+" + c.phone, c.visits || 0, c.last, c.next, c.note].map(esc).join(","))].join("\r\n");
    download("klijenti-" + today() + ".csv", "﻿" + csv, "text/csv;charset=utf-8");
  });
  load();
}
export function openClient(phone) {
  sheet(showPhone(phone), async s => {
    s.body.appendChild(h("p.muted", { text: tr("loading") }));
    let r;
    try { r = await api("GET", `/api/a/${A.slug}/clients/${phone}`); } catch (e) { clear(s.body).appendChild(h("div.note.err", { text: tr("e_save") })); return; }
    const c = r.client;
    const note = h("textarea", { rows: 3, maxlength: 1000, value: c.note || "" });
    const nameIn = h("input", { type: "text", maxlength: 60, value: c.name || "" });
    clear(s.body);
    s.body.appendChild(h("div.stack",
      h("div.row", h("span.avatar.l", { text: initials(c.name) }), h("div.grow", h("h3", { text: c.name || "" }), h("p.small.muted", { text: showPhone(phone) }))),
      h("div.row.wrap", h("a.btn.small.wa", { href: waLink(phone, ""), target: "_blank", rel: "noopener" }, icon("message-circle", 16), "WhatsApp"),
        h("a.btn.small.white", { href: "tel:+" + phone }, icon("phone", 16), tr("call")),
        h("button.btn.small.soft", { type: "button", onclick: () => { s.close(); openForm({ phone: showPhone(phone), name: c.name, lang: c.lang }); } }, icon("calendar-plus", 16), tr("c_book"))),
      field(tr("f_name"), nameIn),
      field(tr("c_note"), note, tr("c_note_hint")),
      h("button.btn.small.ghost", { type: "button", onclick: async () => { try { await api("PATCH", `/api/a/${A.slug}/clients/${phone}`, { note: note.value, name: nameIn.value }); toast(tr("saved")); if (A.view === "clients") show("clients"); } catch (e) { toast(tr("e_save")); } } }, icon("check", 16), tr("save")),
      h("h3", { text: tr("c_history") })));
    const list = h("div.list");
    for (const b of r.rows) list.appendChild(h("button.item", { type: "button", onclick: () => { s.close(); openBooking(b); } },
      h("div.grow", h("div.t", { text: dateText(b.day, A.lang) + ", " + hhmm(b.t0) }), h("div.s", { text: [bookingTitle(b), staffName(b.staff), b.price ? eur(b.price) : ""].filter(Boolean).join(" · ") })), statusBadge(b.status)));
    if (!r.rows.length) list.appendChild(h("div.empty", { text: tr("l_empty") }));
    s.body.appendChild(list);
  }, { closeLabel: tr("close"), noFocus: true });
}
