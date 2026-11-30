// State and helpers shared by the owner panel modules.
import { h, icon, api, toast, BOOT, applyAccent } from "./ui.js";
import { t } from "./i18n.js";
import { pick, money, durText, hhmm, dateText, addDays, localNow, LANGS, cap } from "./logic.js";
import { TERMS } from "./presets.js";

export const A = { cfg: null, ver: 0, slug: BOOT.slug, lang: "me", view: "cal", date: "", staff: "all", listTab: "today", badge: 0, lastSeen: 0, rerender: null, tg: { tg: false, bot: "", auto: "" } };
export const tr = (k, v) => t(k, A.lang, v);
export const nm = o => pick(o, A.lang, A.cfg.lang);
export const svcName = id => { const s = A.cfg.services.find(x => x.id === id); return s ? nm(s.name) : ""; };
export const staffName = id => { const p = A.cfg.staff.find(x => x.id === id); return p ? p.name : ""; };
export const termsOne = () => ((TERMS[A.cfg.terms] || TERMS.pro)[A.lang] || TERMS.pro.en).one;
export const dur = m => durText(m, { h: t("h", A.lang), min: t("min", A.lang) });
export const eur = c => money(c, A.lang);
export const today = () => localNow().date;
export const dayWord = d => d === today() ? t("Today", A.lang) : d === addDays(today(), 1) ? t("Tomorrow", A.lang) : "";
export const longDate = d => cap(dateText(d, A.lang, true));
export const timeRange = b => hhmm(b.t0) + "–" + hhmm(b.t1);
export const bookingTitle = b => (b.svc || []).map(svcName).filter(Boolean).join(" + ") || b.title || "";
export const pageUrl = () => BOOT.demo ? location.href.split("#")[0].replace(/\/admin\/?$/, "") + (location.pathname.startsWith("/demo") ? "" : "#") : location.origin + "/" + A.slug;
export const clientLink = b => BOOT.demo ? pageUrl() : location.origin + "/" + A.slug + "/t/" + b.tok;
export const otherLangs = () => A.cfg.langs.filter(l => l !== A.cfg.lang);
export const clone = x => JSON.parse(JSON.stringify(x));
export { LANGS };

// save the settings document; mutate gets a copy and changes it
export async function saveCfg(mutate, quiet) {
  const next = clone(A.cfg);
  mutate(next);
  try {
    const r = await api("PUT", `/api/a/${A.slug}/cfg`, { cfg: next, ver: A.ver });
    A.cfg = r.cfg; A.ver = r.ver; applyAccent(A.cfg.accent);
    if (!quiet) toast(tr("saved"));
    return true;
  } catch (e) {
    if (e.code === "stale") { await reloadCfg(); toast(tr("e_stale")); if (A.rerender) A.rerender(); }
    else if (e.status === 401) location.reload();
    else toast(tr("e_save"));
    return false;
  }
}
export async function reloadCfg() {
  const r = await api("GET", `/api/a/${A.slug}/cfg`);
  A.cfg = r.cfg; A.ver = r.ver; applyAccent(A.cfg.accent);
}
export const viewHead = (title, ...extra) => h("div.view-head", h("h1", { text: title }), ...extra);
export const sectionTitle = text => h("h2", { text });
export function statusBadge(st) { return h("span.badge." + st, { text: tr("st_" + st) }); }
export { icon };
