// Product page: texts in four languages, business type chips, the scaled live panel.
import { PRESETS } from "./presets.js";
import { icon } from "./icons.js";

const T = {
  en: {
    h1: "Clients book by themselves, at night too, in their own language",
    sub: "An online booking page for salons, barbers, clinics, gyms and studios. Put the link on Instagram, Google Maps and your website, and bookings land in your calendar.",
    try: "Try it as a client", owner: "See the owner's panel", demo: "The example runs in your browser, nothing is sent.",
    how: "How it works",
    s1t: "Pick your trade", s1: "Services, durations and opening hours fill in by themselves. Change the prices and add your team with photos.",
    s2t: "Share the link", s2: "On Instagram, Google Maps, your website or as a QR code at the desk.",
    s3t: "Clients book", s3: "The booking lands in your calendar. Send the confirmation and reminder on WhatsApp with one tap.",
    types: "For every trade", typesp: "14 ready set-ups, and you can make your own.",
    panelt: "A panel anyone can use", panel: "Calendar per person, booking list, clients and their history. Works on your phone, nothing to install.",
    p1t: "Four languages", p1: "Montenegrin, English, German and Russian. A tourist books without a phone call, in their own language.",
    p2t: "Ready for your trade", p2: "Pick your type: barbershop, salon, clinic, training… Services, durations and hours are filled in, you only change the prices.",
    p3t: "Reminders with one tap", p3: "The confirmation and reminder go to the client on WhatsApp or SMS with a ready text in their language. Fewer forgotten bookings.",
    ct: "Want a page like this?", cp: "Send us your business name and what you do. We'll set everything up for you.", foot: "Online booking",
  },
  de: {
    h1: "Kunden buchen selbst, auch nachts, in ihrer Sprache",
    sub: "Eine Online-Buchungsseite für Salons, Barbiere, Praxen, Fitness und Studios. Link auf Instagram, Google Maps und Ihre Website, die Termine landen in Ihrem Kalender.",
    try: "Als Kunde ausprobieren", owner: "Panel des Inhabers ansehen", demo: "Das Beispiel läuft in Ihrem Browser, nichts wird gesendet.",
    how: "So funktioniert es",
    s1t: "Branche wählen", s1: "Leistungen, Dauer und Öffnungszeiten sind schon eingetragen. Preise anpassen und Ihr Team mit Fotos hinzufügen.",
    s2t: "Link teilen", s2: "Auf Instagram, Google Maps, Ihrer Website oder als QR-Code an der Theke.",
    s3t: "Kunden buchen", s3: "Der Termin landet in Ihrem Kalender. Bestätigung und Erinnerung schicken Sie mit einem Tippen per WhatsApp.",
    types: "Für jede Branche", typesp: "14 fertige Vorlagen, eigene sind auch möglich.",
    panelt: "Ein Panel, das jeder versteht", panel: "Kalender pro Person, Terminliste, Kunden mit Verlauf. Läuft auf dem Handy, ohne Installation.",
    p1t: "Vier Sprachen", p1: "Montenegrinisch, Englisch, Deutsch und Russisch. Touristen buchen ohne Anruf in ihrer Sprache.",
    p2t: "Fertig für Ihre Branche", p2: "Branche wählen: Barbershop, Salon, Praxis, Training… Leistungen, Dauer und Öffnungszeiten sind eingetragen, Sie ändern nur die Preise.",
    p3t: "Erinnerung mit einem Tippen", p3: "Bestätigung und Erinnerung gehen per WhatsApp oder SMS mit fertigem Text in der Sprache des Kunden. Weniger vergessene Termine.",
    ct: "Möchten Sie so eine Seite?", cp: "Schreiben Sie uns Firmenname und Branche. Wir richten alles für Sie ein.", foot: "Online-Terminbuchung",
  },
  ru: {
    h1: "Клиенты записываются сами, даже ночью и на своём языке",
    sub: "Страница онлайн-записи для салонов, барбершопов, клиник, фитнеса и студий. Поставьте ссылку в Instagram, Google Maps и на сайт, а записи попадут в ваш календарь.",
    try: "Попробовать как клиент", owner: "Посмотреть панель владельца", demo: "Пример работает в вашем браузере, ничего не отправляется.",
    how: "Как это работает",
    s1t: "Выберите тип бизнеса", s1: "Услуги, длительность и часы работы впишутся сами. Поменяйте цены и добавьте команду с фото.",
    s2t: "Поставьте ссылку", s2: "В Instagram, Google Maps, на сайт или QR-кодом на стойке.",
    s3t: "Клиенты записываются", s3: "Запись приходит в ваш календарь. Подтверждение и напоминание отправляете в WhatsApp одним касанием.",
    types: "Для любого бизнеса", typesp: "14 готовых настроек, можно сделать и свою.",
    panelt: "Панель, понятная каждому", panel: "Календарь по мастерам, список записей, клиенты и их история. Работает на телефоне, ничего не нужно устанавливать.",
    p1t: "Четыре языка", p1: "Черногорский, английский, немецкий и русский. Турист записывается без звонка на своём языке.",
    p2t: "Готово под ваш бизнес", p2: "Выберите тип: барбершоп, салон, клиника, тренировки… Услуги, длительность и часы работы уже вписаны, вы меняете только цены.",
    p3t: "Напоминание в одно касание", p3: "Подтверждение и напоминание уходят клиенту в WhatsApp или SMS с готовым текстом на его языке. Меньше забытых записей.",
    ct: "Хотите такую страницу?", cp: "Напишите название и чем вы занимаетесь. Мы всё настроим за вас.", foot: "Онлайн-запись",
  },
};
const nodes = [...document.querySelectorAll("[data-t]")];
const ME = Object.fromEntries(nodes.map(n => [n.dataset.t, n.textContent]));
T.me = ME;

// business types as chips, each in its own preset colour; "other" is covered by the line above the chips
const chips = document.getElementById("type-chips");
function drawChips(l) {
  if (!chips) return;
  chips.textContent = "";
  for (const p of PRESETS.filter(x => x.id !== "other")) {
    const li = document.createElement("li");
    li.style.setProperty("--chip", p.accent);
    li.append(icon(p.icon, 20), document.createTextNode(p.name[l] || p.name.me));
    chips.appendChild(li);
  }
}

function setLang(l) {
  for (const n of nodes) n.textContent = (T[l] || ME)[n.dataset.t] || ME[n.dataset.t];
  document.documentElement.lang = { me: "sr-Latn-ME", en: "en", de: "de", ru: "ru" }[l];
  for (const b of document.querySelectorAll("[data-l]")) b.setAttribute("aria-pressed", b.dataset.l === l ? "true" : "false");
  drawChips(l);
  try { localStorage.setItem("bk-lang", l); } catch (e) { /* blocked */ }
}
for (const b of document.querySelectorAll("[data-l]")) b.addEventListener("click", () => setLang(b.dataset.l));
let start = "";
try { start = localStorage.getItem("bk-lang") || ""; } catch (e) { start = ""; }
if (!start) { const n = (navigator.language || "").toLowerCase(); start = /^(sr|hr|bs|cnr|me)/.test(n) ? "me" : n.startsWith("de") ? "de" : n.startsWith("ru") ? "ru" : n ? "en" : "me"; }
if (start !== "me") setLang(start); else drawChips("me");

// scale the 1200px-wide live panel to its laptop frame
const screen = document.querySelector(".ld-laptop-screen");
if (screen && "ResizeObserver" in window) new ResizeObserver(() => screen.style.setProperty("--k", String(screen.clientWidth / 1200))).observe(screen);
