// Owner panel: services, team, settings, link and button, first-run wizard.
import { h, icon, api, avatar, toast, clear, field, BOOT, copyText, sheet, resizeImage, photoUrl, applyAccent, store } from "./ui.js";
import { LANG_NAMES, t } from "./i18n.js";
import { DAYS, dateText, cap, addDays, toMin, hhmm, isDate, rid, ACCENTS, normPhone, showPhone, LANGS, waLink } from "./logic.js";
import { PRESETS, presetOf, TERMS, TERM_NAMES } from "./presets.js";
import { A, tr, nm, dur, eur, today, viewHead, saveCfg, clone, pageUrl, otherLangs } from "./admin-common.js";
import { show } from "./admin.js";

const dayLong = i => cap(dateText(addDays("2030-01-07", i), A.lang, true).split(",")[0]);   // 2030-01-07 is a Monday
const euroIn = cents => cents == null ? "" : (cents / 100).toFixed(cents % 100 ? 2 : 0);
const centsOf = v => { const s = String(v).trim().replace(",", "."); if (s === "") return null; const n = Number(s); return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : NaN; };

/* ---------- reusable editors */
// 24-hour time picker as a plain list (native time inputs show AM/PM in some browsers)
export function timeSelect(value, step, label, onchange, allowEnd) {
  const sel = h("select.tsel", { "aria-label": label });
  const cur = toMin(value);
  for (let m = 0; m <= (allowEnd ? 1440 : 1440 - step); m += step) sel.appendChild(h("option", { value: hhmm(m), selected: m === cur, text: m === 1440 ? "24:00" : hhmm(m) }));
  if (Number.isFinite(cur) && cur % step) sel.insertBefore(h("option", { value: hhmm(cur), selected: true, text: hhmm(cur) }), sel.firstChild);
  sel.addEventListener("change", () => onchange && onchange(sel.value));
  return sel;
}
export function hoursEditor(hours) {
  const val = clone(hours);
  const el = h("div.hours-ed");
  const draw = () => {
    clear(el);
    DAYS.forEach((d, i) => {
      const on = val[d].length > 0;
      const sw = h("input", { type: "checkbox", checked: on, "aria-label": dayLong(i), onchange: () => { val[d] = sw.checked ? [["09:00", "17:00"]] : []; draw(); } });
      const ivs = h("div.ivs");
      if (!on) ivs.appendChild(h("span.muted", { style: { minHeight: "44px", display: "flex", alignItems: "center" }, text: tr("h_closed") }));
      val[d].forEach((iv, k) => {
        const a = timeSelect(iv[0], 15, dayLong(i) + " " + tr("t_from"), v => { val[d][k][0] = v; });
        const b = timeSelect(iv[1], 15, dayLong(i) + " " + tr("t_to"), v => { val[d][k][1] = v; }, true);
        ivs.appendChild(h("div.iv", a, "–", b, k > 0 ? h("button.btn.ghost.icon", { type: "button", "aria-label": tr("delete"), onclick: () => { val[d].splice(k, 1); draw(); } }, icon("x", 18)) : null));
      });
      if (on && val[d].length < 3) ivs.appendChild(h("button.linkbtn", { type: "button", style: { alignSelf: "flex-start", minHeight: "36px", padding: "2px" }, onclick: () => {
        const last = val[d][val[d].length - 1]; const s = Math.min(toMin(last[1]) + 60, 1380);
        val[d].push([hhmm(s), hhmm(Math.min(s + 120, 1440))]); draw();
      } }, tr("h_break")));
      el.appendChild(h("div.hrow", h("label.dayname", sw, dayLong(i)), ivs));
    });
    el.appendChild(h("button.btn.small.ghost", { type: "button", style: { marginTop: "8px" }, onclick: () => { for (const d of DAYS.slice(1)) if (val[d].length) val[d] = clone(val.mon); draw(); } }, icon("copy", 16), tr("h_copy")));
  };
  draw();
  // breaks: an interval list like 09–13, 14–19 means a lunch break 13–14
  return { el, get: () => { const out = {}; for (const d of DAYS) out[d] = val[d].filter(([a, b]) => toMin(a) < toMin(b)); return out; } };
}
function rangesEditor(list) {
  const val = clone(list || []);
  const el = h("div.stack-s");
  const draw = () => {
    clear(el);
    val.forEach((r, k) => {
      const a = h("input", { type: "date", value: r.from, "aria-label": tr("t_from"), onchange: () => { r.from = a.value; if (!r.to || r.to < r.from) { r.to = r.from; draw(); } } });
      const b = h("input", { type: "date", value: r.to, "aria-label": tr("t_to"), onchange: () => { r.to = b.value; } });
      el.appendChild(h("div.row", a, "–", b, h("button.btn.ghost.icon", { type: "button", "aria-label": tr("delete"), onclick: () => { val.splice(k, 1); draw(); } }, icon("trash-2", 18))));
    });
    el.appendChild(h("button.btn.small.ghost", { type: "button", onclick: () => { const d = addDays(today(), 7); val.push({ from: d, to: d, note: "" }); draw(); } }, icon("plus", 16), tr("t_off_add")));
  };
  draw();
  return { el, get: () => val.filter(r => isDate(r.from)).map(r => ({ from: r.from, to: isDate(r.to) && r.to >= r.from ? r.to : r.from, note: r.note || "" })) };
}
// main-language input plus optional translations in the other page languages
function multiInput(value, label, opts = {}) {
  const main = A.cfg.lang, v = Object.assign({}, value || {});
  const mk = l => opts.area ? h("textarea", { rows: 2, maxlength: opts.max || 400, value: v[l] || "" }) : h("input", { type: "text", maxlength: opts.max || 80, value: v[l] || "" });
  const mainIn = mk(main);
  const others = otherLangs().map(l => [l, mk(l)]);
  const el = h("div.stack-s", field(label + (opts.req ? "" : ""), mainIn));
  if (others.length) el.appendChild(h("details.more", h("summary", icon("globe", 16), tr("s_trans")), h("div.stack-s", h("p.tiny.muted", { text: tr("s_trans_hint") }), ...others.map(([l, inp]) => field(LANG_NAMES[l], inp)))));
  return { el, input: mainIn, get: () => { const o = {}; if (mainIn.value.trim()) o[main] = mainIn.value.trim(); for (const [l, inp] of others) if (inp.value.trim()) o[l] = inp.value.trim(); for (const l of LANGS) if (!(l in o) && v[l] && !A.cfg.langs.includes(l)) o[l] = v[l]; return o; } };
}
async function pickPhoto(max, square) {
  return new Promise(resolve => {
    const inp = h("input", { type: "file", accept: "image/*", style: { display: "none" } });
    inp.addEventListener("change", async () => {
      const f = inp.files && inp.files[0]; inp.remove();
      if (!f) return resolve(null);
      try {
        const data = await resizeImage(f, max, square);
        const r = await api("POST", `/api/a/${A.slug}/photo`, { data });
        resolve(r.id);
      } catch (e) { toast(tr("e_photo")); resolve(null); }
    });
    document.body.appendChild(inp); inp.click();
  });
}

/* ---------- services */
export function viewServices(el) {
  const c = A.cfg;
  el.appendChild(viewHead(tr("n_services"),
    h("button.btn.small.ghost", { type: "button", onclick: openTemplates }, icon("layers", 16), tr("s_from_tpl")),
    h("button.btn.small", { type: "button", onclick: () => openService(null) }, icon("plus", 16), tr("s_add"))));
  if (!c.services.length) { el.appendChild(h("div.card.empty", { text: tr("s_empty") })); return; }
  el.appendChild(h("p.small.muted", { style: { marginBottom: "10px" }, text: tr("s_example") }));
  const groups = [...c.cats, { id: "", name: { [c.lang]: tr("s_cat_none") } }];
  for (const g of groups) {
    const list = c.services.filter(s => (s.cat || "") === g.id);
    if (!list.length) continue;
    if (c.cats.length) el.appendChild(h("div.day-title", { text: nm(g.name) }));
    const box = h("div.list");
    for (const s of list) {
      const nobody = !c.staff.some(p => p.active && p.services.includes(s.id));
      box.appendChild(h("button.item", { type: "button", onclick: () => openService(s) },
        h("div.grow", h("div.t", { text: nm(s.name) }), h("div.s", { text: [dur(s.dur), s.price == null ? tr("on_request") : s.price === 0 ? tr("free") : (s.priceFrom ? tr("from") + " " : "") + eur(s.price), s.cap > 1 ? tr("s_group_n", { n: s.cap }) : ""].filter(Boolean).join(" · ") })),
        nobody ? h("span.badge.new", { title: tr("s_nobody") }, icon("triangle-alert", 14)) : null,
        !s.online || !s.active ? h("span.badge", { text: tr("s_hidden") }) : null, icon("chevron-right", 18)));
    }
    el.appendChild(box);
  }
}
function openService(s0) {
  const isNew = !s0;
  const s = s0 ? clone(s0) : { id: "s" + rid(6), cat: A.cfg.cats[0] ? A.cfg.cats[0].id : "", name: {}, desc: {}, dur: 30, price: null, priceFrom: false, cap: 1, times: [], active: true, online: true };
  const staffDoing = new Set(A.cfg.staff.filter(p => p.services.includes(s.id)).map(p => p.id));
  if (isNew) for (const p of A.cfg.staff) staffDoing.add(p.id);
  sheet(isNew ? tr("s_add") : nm(s.name), sh => {
    const name = multiInput(s.name, tr("s_name"), { req: true });
    const desc = multiInput(s.desc, tr("s_desc"), { area: true, max: 400 });
    const cat = h("select", {}, h("option", { value: "", text: tr("s_cat_none") }), A.cfg.cats.map(k => h("option", { value: k.id, selected: k.id === s.cat, text: nm(k.name) })), h("option", { value: "__new", text: tr("s_cat_new") }));
    const catNew = h("input", { type: "text", maxlength: 60, placeholder: tr("s_cat_name"), style: { display: "none", marginTop: "8px" } });
    cat.addEventListener("change", () => { catNew.style.display = cat.value === "__new" ? "" : "none"; if (cat.value === "__new") catNew.focus(); });
    const durIn = h("input", { type: "number", min: 5, max: 720, step: 5, value: s.dur, inputmode: "numeric", style: { maxWidth: "120px" } });
    const durChips = h("div.chips", { style: { marginBottom: "8px" } });
    const drawDur = () => { clear(durChips); for (const m of [15, 30, 45, 60, 90, 120]) durChips.appendChild(h("button.chip", { type: "button", "aria-pressed": +durIn.value === m ? "true" : "false", onclick: () => { durIn.value = m; drawDur(); } }, dur(m))); };
    durIn.addEventListener("input", drawDur); drawDur();
    const price = h("input", { type: "text", inputmode: "decimal", value: euroIn(s.price), placeholder: "—", style: { maxWidth: "160px" } });
    const from = h("input", { type: "checkbox", checked: s.priceFrom });
    const who = h("div.stack-s");
    for (const p of A.cfg.staff) {
      const cb = h("input", { type: "checkbox", checked: staffDoing.has(p.id), onchange: () => { cb.checked ? staffDoing.add(p.id) : staffDoing.delete(p.id); } });
      who.appendChild(h("label.check", cb, avatar(p.name, p.photo, "s"), h("span", { style: { alignSelf: "center" }, text: p.name })));
    }
    const cap = h("input", { type: "number", min: 1, max: 100, value: s.cap, inputmode: "numeric", style: { maxWidth: "120px" } });
    const times = h("input", { type: "text", value: s.times.join(", "), placeholder: "09:00, 18:30" });
    const online = h("input", { type: "checkbox", checked: s.online && s.active });
    const err = h("div");
    sh.body.appendChild(h("div.stack",
      name.el,
      field(tr("s_cat"), h("div", cat, catNew)),
      h("div", h("span.label", { text: tr("s_dur") }), durChips, h("div.row", durIn, h("span.muted", { text: tr("min") }))),
      field(tr("s_price"), price, tr("s_price_hint")),
      h("label.check", from, h("span", { text: tr("s_from") })),
      A.cfg.staff.length ? h("div", h("span.label", { text: tr("s_who") }), who) : null,
      h("label.switch", h("span", { text: tr("s_online") }), online),
      h("details.more", h("summary", icon("sliders-horizontal", 16), tr("s_more")), h("div.stack", desc.el, field(tr("s_cap"), cap, tr("s_cap_hint")), field(tr("s_times"), times, tr("s_times_hint")))),
      err,
      !isNew ? h("button.btn.danger.block", { type: "button", onclick: async () => {
        if (!confirmInline(sh.body, tr("s_delete_q"), async () => {
          if (await saveCfg(c => { c.services = c.services.filter(x => x.id !== s.id); for (const p of c.staff) p.services = p.services.filter(x => x !== s.id); })) { sh.close(); show("services"); }
        })) return;
      } }, icon("trash-2", 18), tr("delete")) : null));
    sh.foot.append(h("button.btn.ghost", { type: "button", onclick: () => sh.close() }, tr("cancel")), h("button.btn", { type: "button", onclick: async () => {
      clear(err);
      const n = name.get();
      if (!n[A.cfg.lang]) { err.appendChild(h("div.note.err", { text: tr("s_name") })); name.input.focus(); return; }
      const pc = centsOf(price.value);
      if (Number.isNaN(pc)) { err.appendChild(h("div.note.err", { text: tr("s_price") })); price.focus(); return; }
      const tl = times.value.split(/[,;\s]+/).filter(Boolean).map(x => x.replace(".", ":")).filter(x => Number.isFinite(toMin(x)));
      let catId = cat.value, newCat = null;
      if (catId === "__new") { if (catNew.value.trim()) { catId = "c" + rid(5); newCat = { id: catId, name: { [A.cfg.lang]: catNew.value.trim() } }; } else catId = ""; }
      const out = Object.assign({}, s, { name: n, desc: desc.get(), cat: catId, dur: Math.max(5, Math.min(720, +durIn.value || 30)), price: pc, priceFrom: from.checked, cap: Math.max(1, Math.min(100, +cap.value || 1)), times: tl, online: online.checked, active: true });
      const ok = await saveCfg(c => {
        if (newCat) c.cats.push(newCat);
        const i = c.services.findIndex(x => x.id === s.id);
        if (i >= 0) c.services[i] = out; else c.services.push(out);
        for (const p of c.staff) { const has = p.services.includes(s.id); if (staffDoing.has(p.id) && !has) p.services.push(s.id); if (!staffDoing.has(p.id) && has) p.services = p.services.filter(x => x !== s.id); }
      });
      if (ok) { sh.close(); show("services"); }
    } }, icon("check", 18), tr("save")));
  }, { closeLabel: tr("close"), noFocus: true });
}
// "are you sure" row placed above the sheet's content; returns false (the caller waits for the answer)
function confirmInline(body, text, onYes) {
  const box = h("div.note.warn.stack-s", { role: "alert" }, h("p", { text }), h("div.row", h("button.btn.small.danger.grow", { type: "button", onclick: () => { box.remove(); onYes(); } }, tr("yes")), h("button.btn.small.ghost.grow", { type: "button", onclick: () => box.remove() }, tr("no"))));
  body.prepend(box); body.scrollTop = 0;
  return false;
}
function openTemplates() {
  sheet(tr("n_services"), sh => {
    const list = h("div.types");
    const pickType = p => {
      clear(sh.body);
      const rows = p.services.map(s => ({ s, cb: h("input", { type: "checkbox", checked: !A.cfg.services.some(x => nm(x.name) === (s.name[A.cfg.lang] || s.name.me)) }) }));
      sh.body.appendChild(h("div.stack", h("h3", { text: p.name[A.lang] || p.name.me }), h("p.small.muted", { text: tr("s_example") }),
        h("div", ...rows.map(r => h("label.check", r.cb, h("span", { text: (r.s.name[A.lang] || r.s.name.me) + " · " + dur(r.s.dur) + (r.s.price != null ? " · " + eur(r.s.price) : "") }))))));
      clear(sh.foot);
      sh.foot.append(h("button.btn", { type: "button", onclick: async () => {
        const pickN = rows.filter(r => r.cb.checked);
        const ok = await saveCfg(c => {
          for (const k of p.cats) if (!c.cats.some(x => x.id === k.id)) c.cats.push(clone(k));
          for (const { s } of pickN) {
            const id = "s" + rid(6);
            c.services.push({ id, cat: s.cat && c.cats.some(x => x.id === s.cat) ? s.cat : "", name: clone(s.name), desc: {}, dur: s.dur, price: s.price, priceFrom: !!s.priceFrom, cap: s.cap || 1, times: s.times || [], active: true, online: true });
            for (const st of c.staff) st.services.push(id);
          }
        });
        if (ok) { sh.close(); show("services"); }
      } }, icon("plus", 18), tr("add")));
      if (!sh.foot.parentNode) sh.box.appendChild(sh.foot);
    };
    for (const p of PRESETS.filter(x => x.id !== "other")) list.appendChild(h("button.type", { type: "button", onclick: () => pickType(p) }, icon(p.icon, 26), p.name[A.lang] || p.name.me));
    sh.body.appendChild(list);
  }, { closeLabel: tr("close") });
}

/* ---------- team */
export function viewTeam(el) {
  el.appendChild(viewHead(tr("n_team"), h("button.btn.small", { type: "button", onclick: () => openPerson(null) }, icon("plus", 16), tr("t_add"))));
  if (!A.cfg.staff.length) { el.appendChild(h("div.card.empty", { text: tr("t_empty") })); return; }
  const box = h("div.list");
  for (const p of A.cfg.staff) box.appendChild(h("button.item", { type: "button", onclick: () => openPerson(p) },
    avatar(p.name, p.photo, "l"),
    h("div.grow", h("div.t", { text: p.name }), h("div.s", { text: [nm(p.title), tr("t_n_services", { n: p.services.length }), p.ownHours ? tr("t_hours_own") : ""].filter(Boolean).join(" · ") })),
    p.active ? null : h("span.badge", { text: tr("t_paused") }), icon("chevron-right", 18)));
  el.appendChild(box);
}
function openPerson(p0) {
  const isNew = !p0;
  const p = p0 ? clone(p0) : { id: "p" + rid(6), name: "", title: clone(presetOf(A.cfg.type).title), bio: {}, photo: "", services: A.cfg.services.map(s => s.id), ownHours: false, hours: clone(A.cfg.hours), off: [], active: true };
  sheet(isNew ? tr("t_add") : p.name, sh => {
    const name = h("input", { type: "text", maxlength: 60, value: p.name, autocomplete: "off" });
    const title = multiInput(p.title, tr("t_title"));
    const bio = multiInput(p.bio, tr("t_bio"), { area: true, max: 400 });
    const photoBox = h("div.person-ed");
    const drawPhoto = () => {
      clear(photoBox);
      photoBox.append(h("button.photo-btn", { type: "button", "aria-label": p.photo ? tr("t_photo_change") : tr("t_photo_add"), onclick: async () => { const id = await pickPhoto(480, true); if (id) { p.photo = id; drawPhoto(); } } }, avatar(name.value || "?", p.photo, "xl"), h("span.cam", icon("camera", 14))),
        h("div.stack-s", h("button.btn.small.ghost", { type: "button", onclick: async () => { const id = await pickPhoto(480, true); if (id) { p.photo = id; drawPhoto(); } } }, icon("upload", 16), p.photo ? tr("t_photo_change") : tr("t_photo_add")),
          p.photo ? h("button.linkbtn", { type: "button", onclick: () => { p.photo = ""; drawPhoto(); } }, tr("t_photo_remove")) : h("p.tiny.muted", { text: tr("w_skip_photo") })));
    };
    drawPhoto();
    const svcBox = h("div.stack-s"), sel = new Set(p.services);
    const allCb = h("input", { type: "checkbox", checked: A.cfg.services.every(s => sel.has(s.id)), onchange: () => { for (const s of A.cfg.services) allCb.checked ? sel.add(s.id) : sel.delete(s.id); drawSvc(); } });
    const drawSvc = () => { clear(svcBox); svcBox.appendChild(h("label.check", allCb, h("b", { text: tr("t_all") }))); for (const s of A.cfg.services) { const cb = h("input", { type: "checkbox", checked: sel.has(s.id), onchange: () => { cb.checked ? sel.add(s.id) : sel.delete(s.id); allCb.checked = A.cfg.services.every(x => sel.has(x.id)); } }); svcBox.appendChild(h("label.check", cb, h("span", { text: nm(s.name) + " · " + dur(s.dur) }))); } };
    drawSvc();
    const seg = h("div.seg", { role: "group" }), hoursBox = h("div");
    let own = p.ownHours, he = hoursEditor(p.ownHours ? p.hours : A.cfg.hours);
    const drawSeg = () => {
      clear(seg); clear(hoursBox);
      seg.append(h("button", { type: "button", "aria-pressed": !own ? "true" : "false", onclick: () => { own = false; drawSeg(); } }, tr("t_hours_same")), h("button", { type: "button", "aria-pressed": own ? "true" : "false", onclick: () => { own = true; drawSeg(); } }, tr("t_hours_own")));
      if (own) hoursBox.appendChild(he.el);
    };
    drawSeg();
    const off = rangesEditor(p.off);
    const active = h("input", { type: "checkbox", checked: p.active });
    const err = h("div");
    sh.body.appendChild(h("div.stack", photoBox, field(tr("t_name"), name), title.el,
      h("div", h("span.label", { text: tr("t_services") }), svcBox),
      h("div.stack-s", h("span.label", { text: tr("t_hours") }), seg, hoursBox),
      h("div.stack-s", h("span.label", { text: tr("t_off") }), off.el),
      h("label.switch", h("span", { text: tr("t_active") }), active),
      h("details.more", h("summary", icon("sliders-horizontal", 16), tr("s_more")), bio.el),
      err,
      !isNew ? h("button.btn.danger.block", { type: "button", onclick: () => confirmInline(sh.body, tr("t_delete_q"), async () => { if (await saveCfg(c => { c.staff = c.staff.filter(x => x.id !== p.id); })) { sh.close(); show("team"); } }) }, icon("trash-2", 18), tr("t_delete")) : null));
    sh.foot.append(h("button.btn.ghost", { type: "button", onclick: () => sh.close() }, tr("cancel")), h("button.btn", { type: "button", onclick: async () => {
      clear(err);
      if (name.value.trim().length < 1) { err.appendChild(h("div.note.err", { text: tr("t_name") })); name.focus(); return; }
      const out = Object.assign({}, p, { name: name.value.trim(), title: title.get(), bio: bio.get(), services: A.cfg.services.filter(s => sel.has(s.id)).map(s => s.id), ownHours: own, hours: own ? he.get() : p.hours, off: off.get(), active: active.checked });
      if (await saveCfg(c => { const i = c.staff.findIndex(x => x.id === p.id); if (i >= 0) c.staff[i] = out; else c.staff.push(out); })) { sh.close(); show("team"); }
    } }, icon("check", 18), tr("save")));
  }, { closeLabel: tr("close"), noFocus: true });
}

/* ---------- link, button, QR */
export function viewLink(el) {
  const url = pageUrl();
  el.appendChild(viewHead(tr("n_link")));
  const inp = h("input", { type: "text", readonly: true, value: url, "aria-label": tr("set_link"), onfocus: e => e.target.select() });
  const qrBox = h("div.print-me.stack-s", { style: { textAlign: "center" } });
  el.appendChild(h("div.card.stack",
    h("p.muted", { text: tr("set_link_hint") }),
    h("div.copybox", inp, h("button.btn", { type: "button", onclick: async () => { if (await copyText(url)) toast(tr("copied")); } }, icon("copy", 18), h("span.hide-s", { text: tr("copy") }))),
    h("div.row.wrap",
      h("a.btn.small.ghost", { href: url, target: "_blank", rel: "noopener" }, icon("external-link", 16), tr("open")),
      h("a.btn.small.wa", { href: "https://wa.me/?text=" + encodeURIComponent(t("share_text", A.cfg.lang, { url })), target: "_blank", rel: "noopener" }, icon("message-circle", 16), tr("share_wa")))));
  el.appendChild(h("div.sec", h("h2", { text: tr("qr") }), h("div.card.stack", qrBox, h("p.small.muted", { text: tr("put_counter") }), h("button.btn.small.ghost", { type: "button", onclick: () => print() }, icon("printer", 16), tr("print")))));
  import("./qrcode.js").then(({ default: qrcode }) => {
    const q = qrcode(0, "M"); q.addData(url); q.make();
    const n = q.getModuleCount(), cell = 8, pad = 4, size = (n + pad * 2) * cell;
    const c = h("canvas.qr", { width: size, height: size, role: "img", "aria-label": tr("qr") + ": " + url });
    const ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, size, size); ctx.fillStyle = "#16202a";
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) ctx.fillRect((k + pad) * cell, (r + pad) * cell, cell, cell);
    qrBox.append(h("p", { style: { fontWeight: "650" }, translate: "no", text: A.cfg.name }), c, h("p.small", { text: t("book_title", A.cfg.lang) + ": " + url.replace(/^https?:\/\//, "") }));
  }).catch(() => {});
  const code = `<a href="${url}" target="_blank" rel="noopener" style="display:inline-block;padding:14px 26px;border-radius:999px;background:${A.cfg.accent};color:#fff;font:600 16px/1.2 system-ui,sans-serif;text-decoration:none">${t("book_title", A.cfg.lang)}</a>`;
  el.appendChild(h("div.sec", h("h2", { text: tr("where_put") }), h("div.card.stack",
    h("p", { text: tr("put_google") }), h("p", { text: tr("put_insta") }), h("p", { text: tr("put_site") }),
    h("div.codebox", { text: code }),
    h("button.btn.small.ghost", { type: "button", onclick: async () => { if (await copyText(code)) toast(tr("copied")); } }, icon("code", 16), tr("copy") + ": " + tr("code_btn")))));
}

/* ---------- settings */
export function viewSettings(el) {
  const c = A.cfg;
  el.appendChild(viewHead(tr("n_settings")));
  if (BOOT.demo) el.appendChild(h("div.note.stack-s", h("p", { text: tr("demo_note") }), h("button.btn.small.white", { type: "button", onclick: async () => { const m = await import("./store-mem.js"); m.resetDemo(); location.reload(); } }, icon("refresh-cw", 16), tr("demo_reset"))));
  const sec = (title, ...kids) => h("section.sec", h("h2", { text: title }), h("div.card.stack", ...kids));
  const saveBtn = fn => h("button.btn", { type: "button", onclick: fn }, icon("check", 18), tr("save"));

  // link (wide screens have it in the menu too)
  el.appendChild(sec(tr("set_link"), h("p.small.muted", { text: tr("set_link_hint") }), h("button.btn.soft", { type: "button", onclick: () => show("link") }, icon("link", 18), tr("n_link"))));

  // business details
  const name = h("input", { type: "text", maxlength: 80, value: c.name });
  const type = h("select", {}, PRESETS.map(p => h("option", { value: p.id, selected: p.id === c.type, text: p.name[A.lang] || p.name.me })));
  const terms = h("select", {}, Object.keys(TERMS).map(k => h("option", { value: k, selected: k === c.terms, text: TERM_NAMES[k][A.lang] || TERM_NAMES[k].me })));
  const about = multiInput(c.about, tr("f_about"), { area: true, max: 1200 });
  const tel = h("input", { type: "tel", value: c.phone ? showPhone(c.phone) : "", autocomplete: "tel" });
  const wa = h("input", { type: "tel", value: c.whatsapp ? showPhone(c.whatsapp) : "" });
  const email = h("input", { type: "email", value: c.email, autocomplete: "email" });
  const addr = h("input", { type: "text", maxlength: 160, value: c.address, autocomplete: "street-address" });
  const city = h("input", { type: "text", maxlength: 60, value: c.city });
  const maps = h("input", { type: "url", value: c.maps, placeholder: "https://maps.app.goo.gl/…" });
  const insta = h("input", { type: "text", value: c.instagram, maxlength: 60 });
  let logo = c.logo, cover = c.cover, accent = c.accent;
  const logoBox = h("div.row"), coverBox = h("div.stack-s"), colors = h("div.colors", { role: "group", "aria-label": tr("f_color") });
  const drawImgs = () => {
    clear(logoBox); clear(coverBox); clear(colors);
    logoBox.append(avatar(name.value, logo, "l"), h("button.btn.small.ghost", { type: "button", onclick: async () => { const id = await pickPhoto(400, true); if (id) { logo = id; drawImgs(); } } }, icon("upload", 16), tr("f_upload")));
    if (logo) logoBox.append(h("button.linkbtn", { type: "button", onclick: () => { logo = ""; drawImgs(); } }, tr("t_photo_remove")));
    const prev = h("div.cover-prev"); if (cover) prev.style.backgroundImage = `url("${photoUrl(cover)}")`; prev.style.backgroundColor = accent;
    coverBox.append(prev, h("div.row", h("button.btn.small.ghost", { type: "button", onclick: async () => { const id = await pickPhoto(1600, false); if (id) { cover = id; drawImgs(); } } }, icon("image", 16), tr("f_upload")), cover ? h("button.linkbtn", { type: "button", onclick: () => { cover = ""; drawImgs(); } }, tr("t_photo_remove")) : null));
    for (const col of ACCENTS) { const b = h("button", { type: "button", "aria-label": col, "aria-pressed": col === accent ? "true" : "false", onclick: () => { accent = col; applyAccent(col); drawImgs(); } }); b.style.background = col; colors.appendChild(b); }
  };
  drawImgs();
  type.addEventListener("change", () => { const p = presetOf(type.value); terms.value = p.terms; });
  el.appendChild(sec(tr("set_biz"), field(tr("f_bizname"), name), field(tr("f_type"), type), field(tr("f_terms"), terms), about.el,
    field(tr("f_tel"), tel), field(tr("f_wa"), wa), field(tr("f_email"), email), field(tr("f_address"), addr), field(tr("f_city"), city), field(tr("f_maps"), maps), field(tr("f_insta"), insta),
    h("div", h("span.label", { text: tr("f_logo") }), logoBox), h("div", h("span.label", { text: tr("f_cover") }), coverBox), h("div", h("span.label", { text: tr("f_color") }), colors),
    saveBtn(async () => {
      if (name.value.trim().length < 2) { name.focus(); return; }
      const ok = await saveCfg(n => Object.assign(n, { name: name.value.trim(), type: type.value, terms: terms.value, about: about.get(), phone: normPhone(tel.value), whatsapp: normPhone(wa.value), email: email.value.trim(), address: addr.value.trim(), city: city.value.trim(), maps: maps.value.trim(), instagram: insta.value.trim(), logo, cover, accent }));
      if (ok) show("settings");
    })));

  // hours and closed days
  const he = hoursEditor(c.hours), closed = rangesEditor(c.closed);
  el.appendChild(sec(tr("set_hours"), he.el, h("span.label", { text: tr("set_closed") }), closed.el, saveBtn(() => saveCfg(n => { n.hours = he.get(); n.closed = closed.get(); }))));

  // booking rules
  const sel = (val, opts) => h("select", {}, opts.map(([v, label]) => h("option", { value: v, selected: String(v) === String(val), text: label })));
  const u = (k, n) => tr(k, { n });
  const r = c.rules;
  const maxDays = sel(r.maxDays, [7, 14, 30, 60, 90, 180].map(n => [n, u("u_d", n)]));
  const minNotice = sel(r.minNotice, [[0, tr("u_any")], [30, u("u_min", 30)], [60, u("u_h", 1)], [120, u("u_h", 2)], [180, u("u_h", 3)], [720, u("u_h", 12)], [1440, u("u_h", 24)]]);
  const step = sel(r.step, [10, 15, 20, 30, 60].map(n => [n, u("u_min", n)]));
  const buffer = sel(r.buffer, [[0, tr("u_none")], [5, u("u_min", 5)], [10, u("u_min", 10)], [15, u("u_min", 15)], [30, u("u_min", 30)]]);
  const cancelH = sel(r.cancelHours, [0, 1, 2, 3, 6, 12, 24, 48].map(n => [n, n ? u("u_h", n) + " " + tr("u_before") : tr("u_any")]));
  const confirm = sel(r.confirm, [["auto", tr("r_auto")], ["manual", tr("r_manual")]]);
  const pickStaff = sel(r.pickStaff ? "1" : "0", [["1", tr("yes")], ["0", tr("r_pickStaff_no")]]);
  el.appendChild(sec(tr("set_rules"), field(tr("r_confirm"), confirm), field(tr("r_pickStaff"), pickStaff), field(tr("r_maxDays"), maxDays), field(tr("r_minNotice"), minNotice), field(tr("r_step"), step), field(tr("r_buffer"), buffer), field(tr("r_cancel"), cancelH),
    saveBtn(() => saveCfg(n => { n.rules = Object.assign({}, n.rules, { maxDays: +maxDays.value, minNotice: +minNotice.value, step: +step.value, buffer: +buffer.value, cancelHours: +cancelH.value, confirm: confirm.value, pickStaff: pickStaff.value === "1" }); }))));

  // languages
  const mainL = sel(c.lang, LANGS.map(l => [l, LANG_NAMES[l]]));
  const boxes = LANGS.map(l => [l, h("input", { type: "checkbox", checked: c.langs.includes(l) })]);
  const panelL = sel(A.lang, LANGS.map(l => [l, LANG_NAMES[l]]));
  panelL.addEventListener("change", () => { store.set("adm-lang", panelL.value); A.lang = panelL.value; show("settings"); });
  el.appendChild(sec(tr("set_langs"), h("p.small.muted", { text: tr("langs_hint") }), field(tr("main_lang"), mainL), h("div", ...boxes.map(([l, cb]) => h("label.check", cb, h("span", { text: LANG_NAMES[l] })))),
    saveBtn(() => saveCfg(n => { n.lang = mainL.value; n.langs = boxes.filter(([, cb]) => cb.checked).map(([l]) => l); if (!n.langs.includes(n.lang)) n.langs.unshift(n.lang); })),
    hrSep(), field(tr("panel_lang"), panelL)));

  // notifications
  const notif = [h("p", { text: tr("notify_free") })];
  if (A.tg.bot || BOOT.demo) {
    const tgBox = h("div.stack-s");
    const drawTg = () => {
      clear(tgBox);
      tgBox.appendChild(h("span.label", { text: tr("notify_tg") }));
      if (A.tg.tg) tgBox.appendChild(h("div.row", h("span.badge.done", icon("check", 14), tr("tg_on")), h("button.linkbtn", { type: "button", onclick: async () => { try { await api("DELETE", `/api/a/${A.slug}/tg`, {}); A.tg.tg = false; drawTg(); } catch (e) { toast(tr("e_save")); } } }, tr("tg_off"))));
      else tgBox.appendChild(h("button.btn.small.soft", { type: "button", onclick: async () => {
        try { const r = await api("POST", `/api/a/${A.slug}/tg`, {}); open(r.url, "_blank", "noopener"); tgBox.appendChild(h("p.small.muted", { text: tr("tg_wait") }));
          setTimeout(async () => { try { A.tg = await api("GET", `/api/a/${A.slug}/tgstatus`); drawTg(); } catch (e) { /* later */ } }, 20000); }
        catch (e) { toast(BOOT.demo ? tr("demo_note") : tr("e_save")); }
      } }, icon("send", 16), tr("tg_connect")));
    };
    drawTg(); notif.push(tgBox);
  }
  const remind = sel(c.notify.remindHours, [2, 3, 12, 24, 48].map(n => [n, u("u_h", n) + " " + tr("u_before")]));
  notif.push(h("div.stack-s", h("span.label", { text: tr("notify_auto") }),
    A.tg.auto ? h("p.small", { text: tr("auto_on", { ch: A.tg.auto === "sms" ? "SMS" : "WhatsApp", n: c.notify.remindHours }) }) : h("p.small.muted", { text: tr("auto_off") }),
    A.tg.auto ? field(tr("remind_h"), remind) : h("a.btn.small.ghost", { href: waLink("38267065707", "MakeSiteFor booking: " + c.name + " (" + A.slug + ")"), target: "_blank", rel: "noopener" }, icon("message-circle", 16), tr("auto_ask")),
    A.tg.auto ? saveBtn(() => saveCfg(n => { n.notify.remindHours = +remind.value; })) : null));
  el.appendChild(sec(tr("set_notify"), ...notif));

  // password
  if (!BOOT.demo) {
    const old = h("input", { type: "password", autocomplete: "current-password", maxlength: 200 }), nw = h("input", { type: "password", autocomplete: "new-password", minlength: 8, maxlength: 200 });
    el.appendChild(sec(tr("set_password"), field(tr("pw_old"), old), field(tr("pw_new"), nw), h("button.btn.ghost", { type: "button", onclick: async () => {
      try { await api("POST", `/api/a/${A.slug}/password`, { old: old.value, new: nw.value }); old.value = nw.value = ""; toast(tr("pw_done")); }
      catch (e) { toast(tr("pw_bad")); }
    } }, icon("key-round", 18), tr("set_password"))));
  }
  el.appendChild(h("div.sec", h("button.btn.ghost.block", { type: "button", onclick: async () => { try { await api("POST", `/api/a/${A.slug}/logout`, {}); } catch (e) { /* ignore */ } location.reload(); } }, icon("log-out", 18), tr("logout"))));
}
const hrSep = () => h("hr.sep");

/* ---------- first-run wizard */
export function runWizard(root, done) {
  const W = { step: 1, type: A.cfg.type && A.cfg.type !== "other" ? A.cfg.type : "", name: A.cfg.name, phone: A.cfg.whatsapp || A.cfg.phone, address: A.cfg.address, city: A.cfg.city, rows: null, people: [{ name: "", photo: "" }], hours: null };
  const TOTAL = 5;
  const draw = () => {
    clear(root);
    const main = h("main.wiz.stack-l"), foot = h("div.wiz-foot"), inner = h("div");
    foot.appendChild(inner);
    main.appendChild(h("div.stack-s", h("p.small.muted", { text: tr("w_step", { a: W.step, b: TOTAL }) }), h("div.steps", ...Array.from({ length: TOTAL }, (_, i) => h("i" + (i < W.step ? ".on" : ""))))));
    const back = W.step > 1 ? h("button.btn.ghost", { type: "button", onclick: () => { W.step--; draw(); } }, tr("back")) : null;
    const next = (label, fn) => h("button.btn", { type: "button", onclick: fn }, label, icon("chevron-right", 18));
    if (W.step === 1) {
      main.appendChild(h("div.stack-s", h("h1", { text: tr("w_hello") }), h("h2", { text: tr("w_type") }), h("p.muted", { text: tr("w_type_hint") })));
      const grid = h("div.types");
      for (const p of PRESETS) grid.appendChild(h("button.type", { type: "button", "aria-pressed": W.type === p.id ? "true" : "false", onclick: () => { W.type = p.id; W.rows = null; W.hours = null; applyAccent(p.accent); draw(); } }, icon(p.icon, 28), p.name[A.lang] || p.name.me));
      main.appendChild(grid);
      inner.append(next(tr("next"), () => { if (W.type) { W.step = 2; draw(); } }));
      if (!W.type) inner.lastChild.disabled = true;
    } else if (W.step === 2) {
      const name = h("input", { type: "text", maxlength: 80, value: W.name, autocomplete: "organization" });
      const phone = h("input", { type: "tel", value: W.phone ? showPhone(W.phone) : "", placeholder: "+382 67 123 456" });
      const addr = h("input", { type: "text", maxlength: 160, value: W.address, autocomplete: "street-address" });
      const city = h("input", { type: "text", maxlength: 60, value: W.city || "" });
      const err = h("div");
      main.append(h("h2", { text: tr("w_info") }), h("div.card.stack", field(tr("f_bizname"), name), field(tr("f_wa"), phone, tr("phone_hint")), field(tr("f_address"), addr), field(tr("f_city"), city), err));
      inner.append(back, next(tr("next"), () => {
        clear(err);
        if (name.value.trim().length < 2) { err.appendChild(h("div.note.err", { text: tr("f_bizname") })); name.focus(); return; }
        Object.assign(W, { name: name.value.trim(), phone: normPhone(phone.value), address: addr.value.trim(), city: city.value.trim() }); W.step = 3; draw();
      }));
      setTimeout(() => name.focus(), 50);
    } else if (W.step === 3) {
      const p = presetOf(W.type);
      if (!W.rows) W.rows = p.services.map(s => ({ s, on: true, dur: s.dur, price: s.price }));
      main.append(h("div.stack-s", h("h2", { text: tr("w_services") }), h("p.muted", { text: tr("w_services_hint") })));
      const list = h("div.card");
      for (const r of W.rows) {
        const cb = h("input", { type: "checkbox", checked: r.on, "aria-label": r.s.name[A.lang] || r.s.name.me, onchange: () => { r.on = cb.checked; } });
        const d = h("input", { type: "number", min: 5, max: 720, step: 5, value: r.dur, inputmode: "numeric", onchange: () => { r.dur = Math.max(5, +d.value || r.dur); } });
        const pr = h("input", { type: "text", inputmode: "decimal", value: euroIn(r.price), placeholder: "—", onchange: () => { const c = centsOf(pr.value); r.price = Number.isNaN(c) ? r.price : c; } });
        list.appendChild(h("div.wsvc", cb, h("b", { text: r.s.name[A.lang] || r.s.name.me }), h("div.nums", h("label", d, tr("min")), h("label", pr, "€"))));
      }
      main.append(list, h("p.small.muted", { text: tr("s_example") }));
      inner.append(back, next(tr("next"), () => { W.step = 4; draw(); }));
    } else if (W.step === 4) {
      main.append(h("div.stack-s", h("h2", { text: tr("w_team") }), h("p.muted", { text: tr("w_team_hint") })));
      const list = h("div.card.stack");
      W.people.forEach((pp, i) => {
        const nmIn = h("input", { type: "text", maxlength: 60, value: pp.name, placeholder: tr("your_name_ph"), "aria-label": tr("t_name"), oninput: () => { pp.name = nmIn.value; } });
        const ph = h("button.photo-btn", { type: "button", "aria-label": tr("t_photo_add"), onclick: async () => { const id = await pickPhoto(480, true); if (id) { pp.photo = id; draw(); } } }, avatar(pp.name || "+", pp.photo, "l"), h("span.cam", icon("camera", 14)));
        list.appendChild(h("div.person-ed", ph, h("div.grow", nmIn), W.people.length > 1 ? h("button.btn.ghost.icon", { type: "button", "aria-label": tr("delete"), onclick: () => { W.people.splice(i, 1); draw(); } }, icon("x", 18)) : null));
      });
      list.appendChild(h("button.linkbtn", { type: "button", onclick: () => { W.people.push({ name: "", photo: "" }); draw(); } }, tr("w_add_person")));
      main.appendChild(list);
      inner.append(back, next(tr("next"), () => { W.people = W.people.filter(x => x.name.trim()); if (!W.people.length) { W.people = [{ name: "", photo: "" }]; draw(); toast(tr("t_empty")); return; } W.step = 5; draw(); }));
    } else if (W.step === 5) {
      if (!W.hours) W.hours = clone(presetOf(W.type).hours);
      const he = hoursEditor(W.hours);
      main.append(h("h2", { text: tr("w_hours") }), h("div.card", he.el));
      inner.append(back, h("button.btn", { type: "button", onclick: async e => {
        e.currentTarget.disabled = true;
        W.hours = he.get();
        const p = presetOf(W.type);
        const ok = await saveCfg(c => {
          const services = W.rows.filter(r => r.on).map(r => ({ id: "s" + rid(6), cat: r.s.cat, name: clone(r.s.name), desc: {}, dur: r.dur, price: r.price, priceFrom: !!r.s.priceFrom, cap: r.s.cap || 1, times: r.s.times || [], active: true, online: true }));
          const cats = p.cats.filter(k => services.some(s => s.cat === k.id)).map(clone);
          Object.assign(c, { type: p.id, terms: p.terms, accent: p.accent, name: W.name, phone: W.phone, whatsapp: W.phone, address: W.address, city: W.city, hours: W.hours, cats, services, setupDone: true });
          c.rules.step = p.step;
          c.staff = W.people.map(x => ({ id: "p" + rid(6), name: x.name.trim(), title: clone(p.title), bio: {}, photo: x.photo, services: services.map(s => s.id), ownHours: false, hours: clone(W.hours), off: [], active: true }));
        }, true);
        if (ok) { W.step = 6; draw(); } else e.currentTarget.disabled = false;
      } }, icon("check", 18), tr("save")));
    } else {
      const url = pageUrl();
      main.append(h("div.card.stack.center", h("div.done-mark", icon("check", 36)), h("h1", { text: tr("w_done") }), h("p.muted", { text: tr("w_done_hint") }),
        h("div.copybox", h("input", { type: "text", readonly: true, value: url, "aria-label": tr("set_link") }), h("button.btn", { type: "button", onclick: async () => { if (await copyText(url)) toast(tr("copied")); } }, icon("copy", 18))),
        h("a.btn.ghost", { href: url, target: "_blank", rel: "noopener" }, icon("external-link", 18), tr("open"))));
      inner.append(h("button.btn", { type: "button", onclick: () => done() }, tr("w_go"), icon("chevron-right", 18)));
    }
    root.append(main, foot);
    scrollTo({ top: 0 });
  };
  draw();
}
