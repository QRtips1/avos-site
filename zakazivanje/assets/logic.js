// Shared booking logic. Runs in the Worker (server checks) and in the browser (pages, demo mode).
// Pure functions only: no storage, no network. All times are local to the business (Europe/Podgorica).
export const TZ = "Europe/Podgorica";
export const LANGS = ["me", "en", "de", "ru"];
export const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];   // index 0 = Monday
export const STATUSES = ["new", "ok", "done", "noshow", "cancel"];
export const LIMITS = { services: 200, staff: 40, cats: 30, name: 80, text: 400, about: 1200, off: 60, closed: 60, times: 24 };

/* ---------- small helpers */
export const clean = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
export const int = (v, lo, hi, def = lo) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : def; };
export const isId = s => typeof s === "string" && /^[a-z0-9_-]{1,24}$/.test(s);
export const isSlug = s => typeof s === "string" && /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/.test(s);
export function rid(n = 8) {
  const a = "abcdefghijkmnpqrstuvwxyz23456789", b = crypto.getRandomValues(new Uint8Array(n));
  let s = ""; for (const x of b) s += a[x % a.length]; return s;
}
export function slugify(s) {
  const map = { č: "c", ć: "c", š: "s", ž: "z", đ: "dj", ä: "a", ö: "o", ü: "u", ß: "ss" };
  const ru = "абвгдеёжзийклмнопрстуфхцчшщъыьэюя", lat = ["a","b","v","g","d","e","e","zh","z","i","y","k","l","m","n","o","p","r","s","t","u","f","h","c","ch","sh","sch","","y","","e","yu","ya"];
  return String(s || "").toLowerCase().split("").map(c => map[c] != null ? map[c] : ru.indexOf(c) >= 0 ? lat[ru.indexOf(c)] : c).join("")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "");
}

/* ---------- dates and times */
export const toMin = s => { const m = /^(\d{1,2}):(\d{2})$/.exec(s || ""); return m && +m[1] <= 24 && +m[2] < 60 ? Math.min(1440, +m[1] * 60 + +m[2]) : NaN; };
export const hhmm = m => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
export const isDate = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(s + "T00:00:00Z").toISOString().slice(0, 10) === s;
export const addDays = (d, n) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
export const weekday = d => (new Date(Date.parse(d + "T00:00:00Z")).getUTCDay() + 6) % 7;
export const dayDiff = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 864e5);
export function localNow(tz = TZ, at = new Date()) {
  try {
    const p = {}; for (const x of new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(at)) p[x.type] = x.value;
    return { date: `${p.year}-${p.month}-${p.day}`, min: (+p.hour % 24) * 60 + +p.minute };
  } catch (e) { return { date: at.toISOString().slice(0, 10), min: at.getUTCHours() * 60 + at.getUTCMinutes() }; }
}
const inRanges = (d, list) => (list || []).some(r => r && d >= r.from && d <= (r.to || r.from));

/* ---------- names in several languages: {me, en, de, ru}; owners fill the main one, the others are optional */
export function tx(v, main = "me", max = LIMITS.name) {
  const o = {};
  if (typeof v === "string") { const s = clean(v, max); if (s) o[main] = s; return o; }
  if (v && typeof v === "object") for (const l of LANGS) { const s = clean(v[l], max); if (s) o[l] = s; }
  return o;
}
export function pick(t, lang, main = "me") {
  if (!t) return "";
  if (typeof t === "string") return t;
  return t[lang] || t[main] || t.me || t.en || t.de || t.ru || "";
}

/* ---------- phone numbers: digits with country code, Montenegro by default */
export function normPhone(s, cc = "382") {
  let d = String(s || "").replace(/[^\d+]/g, "");
  const plus = d.startsWith("+"); d = d.replace(/\D/g, "");
  if (!plus) {
    if (d.startsWith("00")) d = d.slice(2);
    else if (d.startsWith("0")) d = cc + d.slice(1);
    else if (d.length <= 8) d = cc + d;
  }
  return d.length >= 8 && d.length <= 15 ? d : "";
}
export function showPhone(d) {
  if (!d) return "";
  if (d.startsWith("382") && d.length >= 10) { const r = d.slice(3); return "+382 " + r.slice(0, 2) + " " + r.slice(2, 5) + " " + r.slice(5); }
  return "+" + d;
}

/* ---------- money: integer cents, EUR */
export function money(cents, lang) {
  const c = Math.round(cents || 0), whole = c % 100 === 0;
  const n = whole ? String(c / 100) : (c / 100).toFixed(2);
  return lang === "en" ? "€" + n : n.replace(".", ",") + "\u00a0€";
}
export function priceText(s, lang, fromWord) {
  if (!s || s.price == null || s.price < 0) return "";
  if (s.price === 0) return "";
  return (s.priceFrom ? fromWord + " " : "") + money(s.price, lang);
}
export function durText(min, L) {
  const h = Math.floor(min / 60), m = min % 60;
  return h ? (h + " " + L.h + (m ? " " + m + " " + L.min : "")) : m + " " + L.min;
}

/* ---------- config: everything the owner edits, kept as one JSON document */
const defHours = () => ({ mon: [["09:00", "19:00"]], tue: [["09:00", "19:00"]], wed: [["09:00", "19:00"]], thu: [["09:00", "19:00"]], fri: [["09:00", "19:00"]], sat: [["09:00", "15:00"]], sun: [] });
export function normHours(h, fallback) {
  const out = {}; let any = false;
  for (const d of DAYS) {
    const list = Array.isArray(h && h[d]) ? h[d] : [];
    const iv = [];
    for (const p of list.slice(0, 4)) {
      if (!Array.isArray(p)) continue;
      const a = toMin(p[0]), b = toMin(p[1]);
      if (Number.isFinite(a) && Number.isFinite(b) && a < b) iv.push([hhmm(a), hhmm(b)]);
    }
    iv.sort((x, y) => toMin(x[0]) - toMin(y[0]));
    out[d] = iv; if (iv.length) any = true;
  }
  return any || !fallback ? out : fallback();
}
function normRanges(list, max) {
  const out = [];
  for (const r of Array.isArray(list) ? list.slice(0, max) : []) {
    if (!r || !isDate(r.from)) continue;
    const to = isDate(r.to) && r.to >= r.from ? r.to : r.from;
    out.push({ from: r.from, to, note: clean(r.note, 80) });
  }
  return out;
}
const COLORS = ["#0f6f78", "#1f2a37", "#8a4b2e", "#b0466c", "#2f6b4f", "#5b4db3", "#b7791f", "#0b63b6"];
export const ACCENTS = COLORS;
export function normConfig(raw, base) {
  const c = raw && typeof raw === "object" ? raw : {};
  const main = LANGS.includes(c.lang) ? c.lang : "me";
  const langs = Array.isArray(c.langs) ? LANGS.filter(l => c.langs.includes(l)) : LANGS.slice();
  if (!langs.includes(main)) langs.unshift(main);
  const r = c.rules || {};
  const cats = [];
  for (const k of Array.isArray(c.cats) ? c.cats.slice(0, LIMITS.cats) : []) if (k && isId(k.id)) cats.push({ id: k.id, name: tx(k.name, main) });
  const catIds = new Set(cats.map(k => k.id));
  const services = [];
  for (const s of Array.isArray(c.services) ? c.services.slice(0, LIMITS.services) : []) {
    if (!s || !isId(s.id) || services.some(x => x.id === s.id)) continue;
    const name = tx(s.name, main); if (!Object.keys(name).length) continue;
    const times = [];
    for (const t of Array.isArray(s.times) ? s.times.slice(0, LIMITS.times) : []) { const m = toMin(t); if (Number.isFinite(m) && m < 1440 && !times.includes(hhmm(m))) times.push(hhmm(m)); }
    times.sort();
    services.push({
      id: s.id, cat: catIds.has(s.cat) ? s.cat : "", name, desc: tx(s.desc, main, LIMITS.text),
      dur: int(s.dur, 5, 720, 30), price: s.price == null || s.price === "" ? null : int(s.price, 0, 10_000_00), priceFrom: !!s.priceFrom,
      cap: int(s.cap, 1, 100, 1), times, active: s.active !== false, online: s.online !== false,
    });
  }
  const svcIds = new Set(services.map(s => s.id));
  const staff = [];
  for (const p of Array.isArray(c.staff) ? c.staff.slice(0, LIMITS.staff) : []) {
    if (!p || !isId(p.id) || staff.some(x => x.id === p.id)) continue;
    const name = clean(p.name, 60); if (!name) continue;
    staff.push({
      id: p.id, name, title: tx(p.title, main), bio: tx(p.bio, main, LIMITS.text), photo: isId(p.photo) ? p.photo : "",
      services: (Array.isArray(p.services) ? p.services : []).filter(id => svcIds.has(id)),
      ownHours: !!p.ownHours, hours: normHours(p.hours, defHours), off: normRanges(p.off, LIMITS.off), active: p.active !== false,
    });
  }
  const n = c.notify || {};
  return {
    v: 1,
    type: clean(c.type, 24) || "other",
    terms: clean(c.terms, 24) || "",
    setupDone: !!c.setupDone,
    name: clean(c.name, 80) || (base && base.name) || "",
    about: tx(c.about, main, LIMITS.about),
    lang: main, langs,
    phone: normPhone(c.phone), whatsapp: normPhone(c.whatsapp), email: clean(c.email, 120),
    address: clean(c.address, 160), city: clean(c.city, 60), maps: /^https:\/\/[^\s"'<>]{4,400}$/.test(c.maps || "") ? c.maps : "",
    instagram: clean(c.instagram, 60).replace(/^@/, "").replace(/[^a-zA-Z0-9._]/g, ""),
    logo: isId(c.logo) ? c.logo : "", cover: isId(c.cover) ? c.cover : "",
    accent: COLORS.includes(c.accent) ? c.accent : COLORS[0],
    hours: normHours(c.hours, defHours),
    closed: normRanges(c.closed, LIMITS.closed),
    rules: {
      step: [5, 10, 15, 20, 30, 60].includes(+r.step) ? +r.step : 15,
      minNotice: int(r.minNotice, 0, 7 * 1440, 60),
      maxDays: int(r.maxDays, 1, 365, 30),
      cancelHours: int(r.cancelHours, 0, 168, 3),
      buffer: int(r.buffer, 0, 120, 0),
      confirm: r.confirm === "manual" ? "manual" : "auto",
      pickStaff: r.pickStaff !== false,
    },
    cats, services, staff,
    notify: { remindHours: int(n.remindHours, 0, 72, 24), auto: n.auto === "sms" || n.auto === "wa" ? n.auto : "", tg: !!n.tg },
  };
}

/* ---------- availability */
export const blocking = b => b && b.status !== "cancel";
export function staffDoing(cfg, ids) {
  return cfg.staff.filter(p => p.active && ids.every(id => p.services.includes(id)));
}
export function servicesOf(cfg, ids) {
  const out = [];
  for (const id of ids) { const s = cfg.services.find(x => x.id === id && x.active); if (!s) return null; out.push(s); }
  return out.length ? out : null;
}
export function workIntervals(cfg, p, date) {
  if (inRanges(date, cfg.closed) || inRanges(date, p.off)) return [];
  const h = p.ownHours ? p.hours : cfg.hours;
  return (h[DAYS[weekday(date)]] || []).map(([a, b]) => [toMin(a), toMin(b)]).filter(([a, b]) => a < b);
}
// bookings: rows {staff, day, t0, t1, svc: [ids], status} for that day (all staff)
// returns [{t: minutes, staff: [ids], left}] sorted by time
export function slotsForDay(cfg, bookings, date, ids, staffId, now, opts = {}) {
  const svcs = servicesOf(cfg, ids); if (!svcs) return [];
  const owner = !!opts.owner, r = cfg.rules;
  if (!owner) {
    if (date < now.date || dayDiff(now.date, date) > r.maxDays) return [];
    if (svcs.some(s => !s.online)) return [];
  }
  const group = svcs.length === 1 && svcs[0].cap > 1 ? svcs[0] : null;
  const dur = svcs.reduce((a, s) => a + s.dur, 0), buf = r.buffer;
  const fixed = svcs.length === 1 && svcs[0].times.length ? svcs[0].times.map(toMin) : null;
  const people = staffDoing(cfg, ids).filter(p => staffId === "any" || !staffId || p.id === staffId);
  const earliest = !owner && date === now.date ? now.min + r.minNotice : -1;
  const map = new Map();
  for (const p of people) {
    const iv = workIntervals(cfg, p, date); if (!iv.length) continue;
    const mine = bookings.filter(b => blocking(b) && b.staff === p.id && b.day === date && b.id !== opts.except);
    const cands = [];
    if (fixed) cands.push(...fixed);
    else for (const [a, b] of iv) for (let t = Math.ceil(a / r.step) * r.step; t + dur <= b; t += r.step) cands.push(t);
    for (const t of cands) {
      if (t < earliest || !iv.some(([a, b]) => t >= a && t + dur <= b)) continue;
      let left = 1, ok = true;
      if (group) {
        const same = mine.filter(b => b.t0 === t && b.svc.length === 1 && b.svc[0] === group.id);
        const other = mine.filter(b => !(b.t0 === t && b.svc.length === 1 && b.svc[0] === group.id));
        ok = !other.some(b => t < b.t1 + buf && b.t0 < t + dur + buf);
        left = group.cap - same.reduce((a, b) => a + (b.seats || 1), 0);
        if (left <= 0) ok = false;
      } else ok = !mine.some(b => t < b.t1 + buf && b.t0 < t + dur + buf);
      if (!ok) continue;
      const e = map.get(t) || { t, staff: [], left: 0 };
      e.staff.push(p.id); e.left += left; map.set(t, e);
    }
  }
  return [...map.values()].sort((a, b) => a.t - b.t);
}
// Server-side check of one requested booking. Returns {staff, t0, t1, price, dur} or {error}.
export function checkBooking(cfg, dayBookings, req, now, opts = {}) {
  const svcs = servicesOf(cfg, req.services);
  if (!svcs) return { error: "service" };
  if (svcs.length > 1 && svcs.some(s => s.cap > 1)) return { error: "service" };
  const t0 = toMin(req.time);
  if (!isDate(req.date) || !Number.isFinite(t0)) return { error: "time" };
  const dur = svcs.reduce((a, s) => a + s.dur, 0);
  const price = svcs.reduce((a, s) => a + (s.price || 0), 0);
  if (opts.force) {   // the owner may put a booking anywhere (walk-in, overtime); only the person must do the service
    const p = cfg.staff.find(x => x.id === req.staff && x.active);
    if (!p) return { error: "staff" };
    return { staff: p.id, t0, t1: Math.min(1440, t0 + dur), dur, price, svcs };
  }
  if (!cfg.rules.pickStaff && !opts.owner) req = Object.assign({}, req, { staff: "any" });
  const slots = slotsForDay(cfg, dayBookings, req.date, req.services, req.staff || "any", now, opts);
  const s = slots.find(x => x.t === t0);
  if (!s) return { error: "busy" };
  let staff = s.staff[0];
  if (s.staff.length > 1) {   // "anyone": give it to whoever has the fewest bookings that day
    const load = id => dayBookings.filter(b => blocking(b) && b.staff === id).length;
    staff = s.staff.slice().sort((a, b) => load(a) - load(b))[0];
  }
  return { staff, t0, t1: t0 + dur, dur, price, svcs };
}
// first free slot from a date on, for the "nearest time" shortcut
export function firstFree(cfg, bookings, from, ids, staffId, now, days = 14) {
  for (let i = 0; i < days; i++) {
    const d = addDays(from, i), s = slotsForDay(cfg, bookings, d, ids, staffId, now);
    if (s.length) return { date: d, t: s[0].t, staff: s[0].staff };
  }
  return null;
}

/* ---------- dates in words (fixed tables, so the server and every browser print the same) */
const DN = {
  me: { s: ["pon", "uto", "sri", "čet", "pet", "sub", "ned"], l: ["ponedjeljak", "utorak", "srijeda", "četvrtak", "petak", "subota", "nedjelja"], m: ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "avg", "sep", "okt", "nov", "dec"], ml: ["januar", "februar", "mart", "april", "maj", "jun", "jul", "avgust", "septembar", "oktobar", "novembar", "decembar"] },
  en: { s: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], l: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], m: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], ml: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] },
  de: { s: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"], l: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"], m: ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sep.", "Okt.", "Nov.", "Dez."], ml: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"] },
  ru: { s: ["пн", "вт", "ср", "чт", "пт", "сб", "вс"], l: ["понедельник", "вторник", "среда", "четверг", "пятница", "суббота", "воскресенье"], m: ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"], ml: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"] },
};
export const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
export const dayShort = (d, lang) => (DN[lang] || DN.en).s[weekday(d)];
export function dateText(d, lang, long) {
  const t = DN[lang] || DN.en, wd = weekday(d), day = +d.slice(8, 10), mo = +d.slice(5, 7) - 1;
  if (lang === "en") return long ? `${t.l[wd]}, ${day} ${t.ml[mo]}` : `${t.s[wd]} ${day} ${t.m[mo]}`;
  if (lang === "de") return long ? `${t.l[wd]}, ${day}. ${t.ml[mo]}` : `${t.s[wd]}., ${day}. ${t.m[mo]}`;
  if (lang === "ru") return long ? `${t.l[wd]}, ${day} ${t.ml[mo]}` : `${t.s[wd]}, ${day} ${t.m[mo]}`;
  return long ? `${t.l[wd]}, ${day}. ${t.ml[mo]}` : `${t.s[wd]}, ${day}. ${t.m[mo]}`;
}

/* ---------- messages the owner sends with one tap (wa.me / sms:) and the paid senders use */
const MSG = {
  me: {
    ok: "Zdravo {name}! Potvrđujemo Vaš termin u {biz}: {when} u {time}, {what}{who}.{addr} Otkazivanje ili promjena: {link}",
    remind: "Zdravo {name}! Podsjetnik: {when} u {time} imate termin u {biz} ({what}{who}).{addr} Ako ne možete doći, otkažite ovdje: {link}",
    cancel: "Zdravo {name}, Vaš termin u {biz} {when} u {time} je otkazan. Novi termin možete zakazati ovdje: {link}",
    moved: "Zdravo {name}! Vaš termin u {biz} je pomjeren na {when} u {time} ({what}{who}). Detalji: {link}",
    toBiz: "Zdravo! Upravo sam zakazao/la termin preko sajta: {when} u {time}, {what}{who}. Ime: {name}.",
    with: ", kod: {staff}", at: " Adresa: {address}.",
  },
  en: {
    ok: "Hi {name}! Your booking at {biz} is confirmed: {when} at {time}, {what}{who}.{addr} To cancel or change: {link}",
    remind: "Hi {name}! Reminder: {when} at {time} you have a booking at {biz} ({what}{who}).{addr} Can't make it? Cancel here: {link}",
    cancel: "Hi {name}, your booking at {biz} on {when} at {time} has been cancelled. You can book a new time here: {link}",
    moved: "Hi {name}! Your booking at {biz} has moved to {when} at {time} ({what}{who}). Details: {link}",
    toBiz: "Hello! I've just booked online: {when} at {time}, {what}{who}. Name: {name}.",
    with: ", with {staff}", at: " Address: {address}.",
  },
  de: {
    ok: "Hallo {name}! Ihr Termin bei {biz} ist bestätigt: {when} um {time}, {what}{who}.{addr} Absagen oder ändern: {link}",
    remind: "Hallo {name}! Erinnerung: {when} um {time} haben Sie einen Termin bei {biz} ({what}{who}).{addr} Falls Sie nicht kommen können, sagen Sie hier ab: {link}",
    cancel: "Hallo {name}, Ihr Termin bei {biz} am {when} um {time} wurde abgesagt. Einen neuen Termin können Sie hier buchen: {link}",
    moved: "Hallo {name}! Ihr Termin bei {biz} wurde verschoben auf {when} um {time} ({what}{who}). Details: {link}",
    toBiz: "Hallo! Ich habe gerade online gebucht: {when} um {time}, {what}{who}. Name: {name}.",
    with: ", bei {staff}", at: " Adresse: {address}.",
  },
  ru: {
    ok: "Здравствуйте, {name}! Подтверждаем вашу запись в {biz}: {when} в {time}, {what}{who}.{addr} Отменить или перенести: {link}",
    remind: "Здравствуйте, {name}! Напоминаем: {when} в {time} у вас запись в {biz} ({what}{who}).{addr} Если не получается прийти, отмените здесь: {link}",
    cancel: "Здравствуйте, {name}. Ваша запись в {biz} на {when} в {time} отменена. Записаться на другое время: {link}",
    moved: "Здравствуйте, {name}! Ваша запись в {biz} перенесена на {when} в {time} ({what}{who}). Подробности: {link}",
    toBiz: "Здравствуйте! Я только что записался(-ась) онлайн: {when} в {time}, {what}{who}. Имя: {name}.",
    with: ", мастер: {staff}", at: " Адрес: {address}.",
  },
};
export function messageText(kind, b, cfg, lang, link) {
  const L = MSG[lang] || MSG[cfg.lang] || MSG.me;
  const staff = cfg.staff.find(p => p.id === b.staff);
  const what = (b.svc || []).map(id => { const s = cfg.services.find(x => x.id === id); return s ? pick(s.name, lang, cfg.lang) : ""; }).filter(Boolean).join(" + ") || b.title || "";
  const v = {
    name: (b.name || "").split(/\s+/)[0], biz: cfg.name, when: dateText(b.day, lang, true), time: hhmm(b.t0), what,
    who: staff && cfg.staff.filter(p => p.active).length > 1 ? L.with.replace("{staff}", staff.name) : "",
    addr: cfg.address && kind !== "cancel" ? L.at.replace("{address}", cfg.address + (cfg.city ? ", " + cfg.city : "")) : "",
    link: link || "",
  };
  let s = L[kind] || ""; for (const k in v) s = s.split("{" + k + "}").join(v[k]);
  return s.replace(/\s+:\s*$/, "").replace(/ {2,}/g, " ").trim();
}
export const waLink = (phone, text) => "https://wa.me/" + phone + (text ? "?text=" + encodeURIComponent(text) : "");
export const smsLink = (phone, text) => "sms:+" + phone + (text ? "?&body=" + encodeURIComponent(text) : "");

/* ---------- calendar file for the client */
export function icsText(b, cfg, lang, link) {
  const p = n => String(n).padStart(2, "0");
  const dt = (d, m) => d.replace(/-/g, "") + "T" + p(Math.floor(m / 60)) + p(m % 60) + "00";
  const esc = s => String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  const what = (b.svc || []).map(id => { const s = cfg.services.find(x => x.id === id); return s ? pick(s.name, lang, cfg.lang) : ""; }).filter(Boolean).join(" + ");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AVOS//Booking//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
    "UID:" + b.id + "@avos-booking", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z",
    "DTSTART;TZID=" + TZ + ":" + dt(b.day, b.t0), "DTEND;TZID=" + TZ + ":" + dt(b.day, b.t1),
    "SUMMARY:" + esc(cfg.name + ": " + what), "LOCATION:" + esc([cfg.address, cfg.city].filter(Boolean).join(", ")),
    "DESCRIPTION:" + esc(link || ""), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}
