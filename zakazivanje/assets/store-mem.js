// Demo store: the same interface as the D1 store, kept in this browser only (localStorage, or memory if blocked).
import { addDays, localNow, hhmm, rid } from "./logic.js";
import { configFromPreset } from "./core.js";
import { presetOf } from "./presets.js";

const KEY = "avos-booking-demo-v2";
let mem = null;
function load() {
  if (mem) return mem;
  try { const s = localStorage.getItem(KEY); if (s) mem = JSON.parse(s); } catch (e) { /* private mode */ }
  if (!mem || !mem.biz) mem = seed();
  return mem;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* full or blocked: keep in memory */ } }
export function resetDemo() { mem = seed(); save(); }

function seed() {
  const p = presetOf("barber");
  const cfg = configFromPreset(p, {
    name: "Barber Studio Primjer", lang: "me", setupDone: true, phone: "38267000000", whatsapp: "38267000000",
    address: "Bulevar Svetog Petra Cetinjskog 1", city: "Podgorica",
    staff: [{ name: "Marko", title: { me: "Berber", en: "Barber", de: "Barbier", ru: "Барбер" } }, { name: "Luka", title: { me: "Berber", en: "Barber", de: "Barbier", ru: "Барбер" } }, { name: "Nikola", title: { me: "Šef salona", en: "Head barber", de: "Chef-Barbier", ru: "Старший барбер" } }],
  });
  cfg.accent = "#2f6b4f";
  cfg.about = { me: "Primjer stranice za zakazivanje. Izaberite uslugu i vrijeme, kao pravi klijent.", en: "An example booking page. Pick a service and a time, just like a real customer.", de: "Eine Beispiel-Buchungsseite. Wählen Sie Leistung und Uhrzeit wie ein echter Kunde.", ru: "Пример страницы записи. Выберите услугу и время, как настоящий клиент." };
  cfg.staff[1].services = cfg.services.filter(s => s.cat === "hair").map(s => s.id);   // Luka does haircuts only
  cfg.staff[2].ownHours = true; cfg.staff[2].hours = Object.assign({}, cfg.hours, { mon: [], sat: [["10:00", "14:00"]] });
  const biz = { id: "demo", slug: "primjer", status: "on", demo: true, cfg, ver: 1 };
  const now = localNow(), names = ["Petar Vuković", "Stefan Ivanović", "Milan Đukanović", "Aleksa Popović", "Jovan Radović", "Dmitry Sokolov", "Lukas Weber", "Tom Bennett", "Andrija Šćepanović", "Vuk Perović"];
  const phones = ["38267111222", "38269222333", "38268333444", "38267444555", "38269555666", "79161234567", "4915112345678", "447700900123", "38267666777", "38268777888"];
  const bookings = [], clients = {};
  let n = 0;
  for (let d = -3; d <= 4; d++) {
    const day = addDays(now.date, d);
    const wd = (new Date(day + "T00:00:00Z").getUTCDay() + 6) % 7; if (wd === 6) continue;
    for (const [pi, times] of [[0, [570, 660, 780, 960]], [1, [600, 720, 900]], [2, [630, 840]]]) {
      if (pi === 2 && wd === 0) continue;   // Nikola is off on Mondays
      for (const t0 of times) {
        if ((n++ % 3) === 2) continue;
        const staff = cfg.staff[pi], svc = staff.services[(n + pi) % Math.min(3, staff.services.length)];
        const s = cfg.services.find(x => x.id === svc), k = n % names.length;
        const past = d < 0 || (d === 0 && t0 + s.dur < now.min);
        const lang = phones[k].startsWith("7") ? "ru" : phones[k].startsWith("49") ? "de" : phones[k].startsWith("44") ? "en" : "me";
        bookings.push({ id: rid(10), biz: "demo", staff: staff.id, day, t0, t1: t0 + s.dur, svc: [svc], title: s.name.me, price: s.price, name: names[k], phone: phones[k], lang, note: "",
          status: past ? (n % 7 === 0 ? "noshow" : "done") : (d === 1 && n % 4 === 0 ? "new" : "ok"), src: n % 3 ? "online" : "owner", tok: rid(24), seats: 1, reminded: 0, created: Date.now() - (5 - d) * 864e5, updated: Date.now() });
        const c = clients[phones[k]] || (clients[phones[k]] = { phone: phones[k], name: names[k], lang, note: "", visits: 0, last: "", created: Date.now() });
        if (past) { c.visits++; if (day > c.last) c.last = day; }
      }
    }
  }
  clients["38267111222"].note = "Voli kratko sa strane. Kafa bez šećera.";
  return { biz, bookings, clients, photos: {} };
}

const copy = x => JSON.parse(JSON.stringify(x));
const overlaps = (b, row, buf) => b.staff === row.staff && b.day === row.day && b.status !== "cancel" && b.t0 < row.t1 + buf && row.t0 < b.t1 + buf;
function guardOk(list, row, guard) {
  if (!guard) return true;
  const others = list.filter(b => b.id !== row.id);
  if (guard.group) {
    const same = b => b.t0 === row.t0 && b.svc.length === 1 && b.svc[0] === guard.group.id;
    if (others.some(b => overlaps(b, row, guard.buf) && !same(b))) return false;
    return others.filter(b => b.staff === row.staff && b.day === row.day && b.status !== "cancel" && same(b)).length < guard.group.cap;
  }
  return !others.some(b => overlaps(b, row, guard.buf));
}

export const memStore = {
  async getBiz(slug) { const m = load(); return m.biz.slug === slug ? copy(m.biz) : null; },
  async putCfg(id, cfg, ver) { const m = load(); if (m.biz.ver !== ver) return 0; m.biz.cfg = cfg; m.biz.ver++; save(); return m.biz.ver; },
  async bookings(id, from, to) { return copy(load().bookings.filter(b => b.day >= from && b.day <= to).sort((a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : a.t0 - b.t0)); },
  async bookingsByStatus(id, st) { return copy(load().bookings.filter(b => b.status === st).sort((a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : a.t0 - b.t0)); },
  async bookingsOfClient(id, phone) { return copy(load().bookings.filter(b => b.phone === phone).sort((a, b) => a.day > b.day ? -1 : a.day < b.day ? 1 : b.t0 - a.t0)).slice(0, 100); },
  async booking(id, bid) { const b = load().bookings.find(x => x.id === bid); return b ? copy(b) : null; },
  async bookingByTok(id, tok) { const b = load().bookings.find(x => x.tok === tok); return b ? copy(b) : null; },
  async insertBooking(row, guard) { const m = load(); if (!guardOk(m.bookings, row, guard)) return false; m.bookings.push(copy(row)); save(); return true; },
  async updateBooking(id, bid, fields, guard) {
    const m = load(), b = m.bookings.find(x => x.id === bid); if (!b) return false;
    if (!guardOk(m.bookings, Object.assign({}, b, fields), guard)) return false;
    Object.assign(b, fields); save(); return true;
  },
  async upsertClient(id, phone, name, lang, ts) {
    const m = load(), c = m.clients[phone] || (m.clients[phone] = { phone, name, lang, note: "", visits: 0, last: "", created: ts });
    c.name = name || c.name; c.lang = lang || c.lang; save();
  },
  async clients(id, q) {
    const m = load(), s = (q || "").toLowerCase(), digits = s.replace(/\D/g, "");
    const today = localNow().date;
    return copy(Object.values(m.clients).map(c => {
      const mine = m.bookings.filter(b => b.phone === c.phone && b.status !== "cancel");
      const past = mine.filter(b => b.day < today || b.status === "done");
      const next = mine.filter(b => b.day >= today && (b.status === "ok" || b.status === "new")).sort((a, b) => a.day < b.day ? -1 : 1)[0];
      return Object.assign({}, c, { visits: past.filter(b => b.status === "done").length, last: past.map(b => b.day).sort().pop() || "", next: next ? next.day + " " + hhmm(next.t0) : "" });
    }).filter(c => !s || c.name.toLowerCase().includes(s) || (digits && c.phone.includes(digits))).sort((a, b) => (b.last || "").localeCompare(a.last || "")).slice(0, 300));
  },
  async client(id, phone) { const c = load().clients[phone]; return c ? copy(c) : null; },
  async setClient(id, phone, f) {
    const m = load(), c = m.clients[phone] || (m.clients[phone] = { phone, name: "", lang: "", note: "", visits: 0, last: "", created: Date.now() });
    if (f.name !== undefined) c.name = f.name; if (f.note !== undefined) c.note = f.note; save();
  },
  async badge() { const m = load(); return { n: m.bookings.filter(b => b.status === "new").length, last: Math.max(0, ...m.bookings.map(b => b.created)) }; },
  // photos: data URLs kept with the demo data
  savePhoto(dataUrl) { const m = load(), id = "ph" + rid(8); m.photos[id] = dataUrl; save(); return id; },
  photoUrl(id) { const m = load(); return m.photos[id] || ""; },
};
