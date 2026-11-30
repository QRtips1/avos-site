// Request handlers shared by the Worker (real data in D1) and the browser demo (data in localStorage).
// A "store" does the reading and writing; see src/store-d1.js and assets/store-mem.js.
// handle() gets a plain request {method, parts, query, body, auth, origin} and returns {status, data}.
import { normConfig, slotsForDay, checkBooking, localNow, addDays, isDate, isId, isSlug, normPhone, clean, int, pick, rid, LANGS, STATUSES, toMin, dayDiff } from "./logic.js";

const MAX_RANGE = 62;   // days per availability or list request
const ok = data => ({ status: 200, data });
const fail = (status, error, more) => ({ status, data: Object.assign({ error }, more || {}) });

// what anyone may see about a business: no clients, no bookings, no internal flags
export function publicView(biz) {
  const c = biz.cfg;
  return {
    slug: biz.slug, name: c.name, type: c.type, terms: c.terms, about: c.about, lang: c.lang, langs: c.langs,
    phone: c.phone, whatsapp: c.whatsapp, address: c.address, city: c.city, maps: c.maps, instagram: c.instagram,
    logo: c.logo, cover: c.cover, accent: c.accent, hours: c.hours, closed: c.closed.map(r => ({ from: r.from, to: r.to })),
    rules: { maxDays: c.rules.maxDays, minNotice: c.rules.minNotice, cancelHours: c.rules.cancelHours, confirm: c.rules.confirm, pickStaff: c.rules.pickStaff, step: c.rules.step, buffer: c.rules.buffer },
    cats: c.cats,
    services: c.services.filter(s => s.active && s.online).map(s => ({ id: s.id, cat: s.cat, name: s.name, desc: s.desc, dur: s.dur, price: s.price, priceFrom: s.priceFrom, cap: s.cap, times: s.times, active: true, online: true })),
    staff: c.staff.filter(p => p.active).map(p => ({ id: p.id, name: p.name, title: p.title, bio: p.bio, photo: p.photo, services: p.services, active: true, ownHours: p.ownHours, hours: p.hours, off: p.off.map(r => ({ from: r.from, to: r.to })) })),
    demo: !!biz.demo,
  };
}
// the shape the availability code needs, without personal data
const slim = b => ({ id: b.id, staff: b.staff, day: b.day, t0: b.t0, t1: b.t1, svc: b.svc, status: b.status, seats: b.seats || 1 });
export function clientBooking(biz, b) {
  const c = biz.cfg, p = c.staff.find(x => x.id === b.staff);
  const now = localNow();
  const mins = dayDiff(now.date, b.day) * 1440 + b.t0 - now.min;
  return {
    id: b.id, day: b.day, t0: b.t0, t1: b.t1, svc: b.svc, title: b.title, price: b.price, status: b.status,
    name: b.name, staff: b.staff, staffName: p ? p.name : "", lang: b.lang,
    canCancel: (b.status === "new" || b.status === "ok") && mins >= c.rules.cancelHours * 60,
    past: mins < 0,
  };
}
function titleOf(cfg, ids) {
  return ids.map(id => { const s = cfg.services.find(x => x.id === id); return s ? pick(s.name, cfg.lang, cfg.lang) : ""; }).filter(Boolean).join(" + ").slice(0, 200);
}
const svcList = v => (Array.isArray(v) ? v : String(v || "").split(",")).filter(isId).slice(0, 8);

async function avail(store, biz, q, owner) {
  const now = localNow();
  const from = isDate(q.from) ? q.from : now.date;
  const days = int(q.days, 1, MAX_RANGE, 14);
  const to = addDays(from, days - 1);
  const ids = svcList(q.svc);
  if (!ids.length) return fail(400, "service");
  const staff = q.staff && q.staff !== "any" ? (isId(q.staff) ? q.staff : "") : "any";
  if (!staff) return fail(400, "staff");
  const rows = (await store.bookings(biz.id, from, to)).map(slim);
  const out = {};
  for (let i = 0; i < days; i++) {
    const d = addDays(from, i);
    const s = slotsForDay(biz.cfg, rows, d, ids, staff, now, { owner, except: q.except });
    if (s.length) out[d] = s.map(x => ({ t: x.t, s: x.staff, l: x.left }));
  }
  return ok({ from, to, days: out, today: now.date, now: now.min });
}

function readBookingInput(b, cfg) {
  return {
    services: svcList(b.svc), staff: b.staff === "any" || !b.staff ? "any" : (isId(b.staff) ? b.staff : "?"),
    date: b.date, time: b.time,
    name: clean(b.name, 60), phone: normPhone(b.phone), note: clean(b.note, 300),
    lang: LANGS.includes(b.lang) ? b.lang : cfg.lang,
  };
}

async function createBooking(store, biz, body, owner) {
  const cfg = biz.cfg, inp = readBookingInput(body, cfg);
  if (inp.name.length < 2) return fail(400, "name");
  if (!inp.phone) return fail(400, "phone");
  if (!owner && body.consent !== true) return fail(400, "consent");
  if (!isDate(inp.date) || !Number.isFinite(toMin(inp.time))) return fail(400, "time");
  const now = localNow();
  const day = await store.bookings(biz.id, inp.date, inp.date);
  const force = owner && body.force === true;
  const chk = checkBooking(cfg, day.map(slim), inp, now, { owner, force });
  if (chk.error) return fail(chk.error === "busy" ? 409 : 400, chk.error);
  const group = chk.svcs.length === 1 && chk.svcs[0].cap > 1 ? chk.svcs[0] : null;
  const row = {
    id: rid(10), biz: biz.id, staff: chk.staff, day: inp.date, t0: chk.t0, t1: chk.t1, svc: inp.services,
    title: titleOf(cfg, inp.services), price: chk.price, name: inp.name, phone: inp.phone, lang: inp.lang, note: inp.note,
    status: owner ? "ok" : (cfg.rules.confirm === "manual" ? "new" : "ok"), src: owner ? "owner" : "online",
    tok: rid(24), seats: 1, reminded: 0, created: Date.now(), updated: Date.now(),
  };
  const guard = force ? null : { buf: cfg.rules.buffer, group: group ? { id: group.id, cap: group.cap } : null };
  if (!(await store.insertBooking(row, guard))) return fail(409, "busy");
  await store.upsertClient(biz.id, row.phone, row.name, row.lang, row.created);
  return { status: 200, data: { booking: row }, created: row };
}

async function moveBooking(store, biz, cur, body) {
  const cfg = biz.cfg;
  const inp = {
    services: body.svc ? svcList(body.svc) : cur.svc, staff: isId(body.staff) ? body.staff : cur.staff,
    date: isDate(body.date) ? body.date : cur.day, time: body.time || "",
  };
  if (!Number.isFinite(toMin(inp.time))) return fail(400, "time");
  const now = localNow(), force = body.force === true;
  const day = (await store.bookings(biz.id, inp.date, inp.date)).filter(b => b.id !== cur.id).map(slim);
  const chk = checkBooking(cfg, day, inp, now, { owner: true, force });
  if (chk.error) return fail(chk.error === "busy" ? 409 : 400, chk.error);
  const group = chk.svcs.length === 1 && chk.svcs[0].cap > 1 ? chk.svcs[0] : null;
  const fields = { staff: chk.staff, day: inp.date, t0: chk.t0, t1: chk.t1, svc: inp.services, title: titleOf(cfg, inp.services), price: chk.price, reminded: 0, updated: Date.now() };
  if (cur.status === "cancel") fields.status = "ok";
  const guard = force ? null : { buf: cfg.rules.buffer, group: group ? { id: group.id, cap: group.cap } : null };
  if (!(await store.updateBooking(biz.id, cur.id, fields, guard))) return fail(409, "busy");
  return ok({ booking: Object.assign({}, cur, fields) });
}

export async function handle(store, req) {
  const { method, parts, query: q = {}, body = {}, auth } = req;
  // parts: ["b", slug, ...] public, ["a", slug, ...] owner
  const [area, slug, what, id, act] = parts;
  if (!isSlug(slug || "")) return fail(404, "not_found");
  const biz = await store.getBiz(slug);
  if (!biz || biz.status === "off") return fail(404, "not_found");

  if (area === "b") {
    if (method === "GET" && !what) return ok(publicView(biz));
    if (method === "GET" && what === "avail") return avail(store, biz, q, false);
    if (method === "POST" && what === "book") {
      if (body.hp) return fail(400, "spam");
      const r = await createBooking(store, biz, body, false);
      if (r.status !== 200) return r;
      return { status: 200, data: { tok: r.created.tok, booking: clientBooking(biz, r.created) }, created: r.created };
    }
    if (what === "my" && /^[a-z0-9]{24}$/.test(id || "")) {
      const b = await store.bookingByTok(biz.id, id);
      if (!b) return fail(404, "not_found");
      if (method === "GET") return ok({ booking: clientBooking(biz, b) });
      if (method === "POST" && act === "cancel") {
        if (!clientBooking(biz, b).canCancel) return fail(409, "too_late");
        await store.updateBooking(biz.id, b.id, { status: "cancel", updated: Date.now(), cancelledBy: "client" }, null);
        const nb = Object.assign({}, b, { status: "cancel" });
        return { status: 200, data: { booking: clientBooking(biz, nb) }, cancelled: nb };
      }
    }
    return fail(404, "not_found");
  }

  if (area !== "a") return fail(404, "not_found");
  if (!auth || auth.biz !== biz.id) return fail(401, "login");

  if (what === "cfg") {
    if (method === "GET") return ok({ cfg: biz.cfg, ver: biz.ver, slug: biz.slug, demo: !!biz.demo });
    if (method === "PUT") {
      const cfg = normConfig(body.cfg, biz.cfg);
      const ver = await store.putCfg(biz.id, cfg, int(body.ver, 0, 1e9, 0));
      if (!ver) return fail(409, "stale");
      return ok({ cfg, ver });
    }
  }
  if (what === "avail" && method === "GET") return avail(store, biz, q, true);
  if (what === "badge" && method === "GET") return ok(await store.badge(biz.id));
  if (what === "bookings") {
    if (method === "GET" && !id) {
      const from = isDate(q.from) ? q.from : localNow().date;
      const to = isDate(q.to) && q.to >= from && dayDiff(from, q.to) <= 400 ? q.to : addDays(from, 30);
      return ok({ rows: await store.bookings(biz.id, from, to, { all: true, status: q.status }) });
    }
    if (method === "GET" && id === "new") return ok({ rows: await store.bookingsByStatus(biz.id, "new") });
    if (method === "POST" && !id) { const r = await createBooking(store, biz, body, true); return r.status === 200 ? ok(r.data) : r; }
    if (method === "PATCH" && isId(id)) {
      const cur = await store.booking(biz.id, id);
      if (!cur) return fail(404, "not_found");
      if (body.move) return moveBooking(store, biz, cur, body.move);
      const fields = { updated: Date.now() };
      if (body.status != null) {
        if (!STATUSES.includes(body.status)) return fail(400, "status");
        if (cur.status === "cancel" && body.status !== "cancel") {   // bringing a cancelled booking back must not double-book
          const m = await moveBooking(store, biz, cur, { date: cur.day, time: String(Math.floor(cur.t0 / 60)).padStart(2, "0") + ":" + String(cur.t0 % 60).padStart(2, "0") });
          if (m.status !== 200) return m;
        }
        fields.status = body.status;
        if (body.status === "cancel") fields.cancelledBy = "owner";
      }
      if (body.reminded != null) fields.reminded = body.reminded ? Date.now() : 0;
      if (body.note != null) fields.note = clean(body.note, 300);
      if (body.name != null && clean(body.name, 60).length >= 2) fields.name = clean(body.name, 60);
      if (body.phone != null) { const p = normPhone(body.phone); if (!p) return fail(400, "phone"); fields.phone = p; }
      await store.updateBooking(biz.id, id, fields, null);
      return ok({ booking: Object.assign({}, cur, fields) });
    }
  }
  if (what === "clients") {
    if (method === "GET" && !id) return ok({ rows: await store.clients(biz.id, clean(q.q, 60)) });
    const phone = normPhone(id);
    if (!phone) return fail(404, "not_found");
    if (method === "GET") {
      const c = await store.client(biz.id, phone);
      return ok({ client: c || { phone, name: "", note: "" }, rows: await store.bookingsOfClient(biz.id, phone) });
    }
    if (method === "PATCH") {
      await store.setClient(biz.id, phone, { name: body.name != null ? clean(body.name, 60) : undefined, note: body.note != null ? clean(body.note, 1000) : undefined });
      return ok({ ok: true });
    }
  }
  return fail(404, "not_found");
}

// first configuration of a new business, from a preset
export function configFromPreset(preset, opts = {}) {
  const lang = opts.lang || "me";
  const cats = preset.cats.map(c => ({ id: c.id, name: c.name }));
  const services = preset.services.map((s, i) => ({ id: "s" + (i + 1) + rid(3), cat: s.cat, name: s.name, desc: {}, dur: s.dur, price: s.price, priceFrom: !!s.priceFrom, cap: s.cap || 1, times: s.times || [], active: true, online: true }));
  const staff = (opts.staff || []).map((p, i) => ({ id: "p" + (i + 1) + rid(3), name: p.name, title: p.title || preset.title, bio: {}, photo: p.photo || "", services: services.map(s => s.id), ownHours: false, hours: preset.hours, off: [], active: true }));
  return normConfig({
    type: preset.id, terms: preset.terms, name: opts.name || "", lang, langs: LANGS.slice(), accent: preset.accent,
    hours: preset.hours, rules: { step: preset.step }, cats, services, staff, setupDone: !!opts.setupDone,
    phone: opts.phone, whatsapp: opts.whatsapp, address: opts.address, city: opts.city,
  });
}
