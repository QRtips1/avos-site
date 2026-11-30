// Small DOM helpers, the API client and shared pieces (avatars, sheets, toasts). Text goes in with textContent only.
import { icon } from "./icons.js";
// the demo store and handlers load only in demo mode
let memStore = null, handle = null;
export async function initDemo() {
  const [c, m] = await Promise.all([import("./core.js"), import("./store-mem.js")]);
  handle = c.handle; memStore = m.memStore;
  return m;
}

export function readBoot() {
  let b = {};
  try { b = JSON.parse(document.getElementById("boot").textContent || "{}"); } catch (e) { b = {}; }
  if (!b.mode) b.mode = location.hash.startsWith("#admin") ? "demo-admin" : "demo-book";   // static copy (no server): demo
  b.demo = b.mode.startsWith("demo");
  // shown inside the phone/laptop frames on the product page: no demo banner (#embed, #admin-embed)
  b.embed = b.demo && /embed/.test(location.hash);
  if (b.demo) b.slug = "primjer";
  return b;
}
export const BOOT = readBoot();

// h("div.card", {onclick}, child, "text", [children]) — no innerHTML anywhere
export function h(tag, attrs, ...kids) {
  const [name, ...cls] = tag.split(".");
  const el = document.createElement(name || "div");
  if (cls.length) el.className = cls.join(" ");
  if (attrs && (typeof attrs !== "object" || attrs instanceof Node || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
  for (const k in attrs || {}) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className += (el.className ? " " : "") + v;
    else if (k === "text") el.textContent = v;
    else if (k === "value") el.value = v;
    else if (k === "checked" || k === "disabled" || k === "selected" || k === "required") el[k] = !!v;
    else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  add(el, kids);
  return el;
}
function add(el, kids) {
  for (const k of kids) {
    if (k == null || k === false) continue;
    if (Array.isArray(k)) add(el, k);
    else el.appendChild(k instanceof Node ? k : document.createTextNode(String(k)));
  }
}
export { icon };
export const clear = el => { while (el.firstChild) el.removeChild(el.firstChild); return el; };

/* ---------- API: the real server, or the same handlers running on demo data in this browser */
export class ApiError extends Error { constructor(status, code) { super(code); this.status = status; this.code = code; } }
export async function api(method, path, body) {
  if (BOOT.demo) return demoApi(method, path, body);
  let res;
  try {
    res = await fetch(path, { method, credentials: "same-origin", headers: Object.assign({ accept: "application/json" }, method === "GET" ? {} : { "content-type": "application/json", "x-avos": "1" }), body: method === "GET" ? undefined : JSON.stringify(body || {}) });
  } catch (e) { throw new ApiError(0, "offline"); }
  let data = null; try { data = await res.json(); } catch (e) { data = null; }
  if (!res.ok) throw new ApiError(res.status, (data && data.error) || "server");
  return data;
}
async function demoApi(method, path, body) {
  const u = new URL(path, "https://x.invalid");
  const parts = u.pathname.split("/").filter(Boolean).slice(1);
  const what = parts[2];
  if (parts[0] === "a") {
    if (what === "login" || what === "logout") return { ok: true };
    if (what === "tgstatus") return { tg: false, bot: "", auto: "" };
    if (what === "password" || what === "tg") throw new ApiError(403, "demo");
    if (what === "photo") return { id: memStore.savePhoto(body.data) };
  }
  await new Promise(r => setTimeout(r, 120));   // feels like a network
  const r = await handle(memStore, { method, parts, query: Object.fromEntries(u.searchParams), body: JSON.parse(JSON.stringify(body || {})), auth: { biz: "demo" }, origin: location.origin });
  if (r.status !== 200) throw new ApiError(r.status, r.data && r.data.error);
  return r.data;
}
export const photoUrl = id => !id ? "" : BOOT.demo ? memStore.photoUrl(id) : "/p/" + encodeURIComponent(id);

/* ---------- pieces */
export function initials(name) {
  return String(name || "?").trim().split(/\s+/).slice(0, 2).map(w => w[0] || "").join("").toUpperCase() || "?";
}
export function avatar(name, photo, cls = "") {
  const a = h("span.avatar" + (cls ? "." + cls : ""), { "aria-hidden": "true" });
  const url = photoUrl(photo);
  if (url) a.appendChild(h("img", { src: url, alt: "", width: 96, height: 96, loading: "lazy", decoding: "async" }));
  else {
    a.textContent = initials(name);
    // a stable soft colour per name, so a team without photos is not a row of grey circles
    let n = 0; for (const ch of String(name || "")) n = (n * 31 + ch.codePointAt(0)) >>> 0;
    a.dataset.c = String(n % 6);
  }
  return a;
}
let toastEl, toastT;
export function toast(text) {
  if (!toastEl) { toastEl = h("div.toast", { role: "status", "aria-live": "polite" }); document.body.appendChild(toastEl); }
  toastEl.textContent = text; toastEl.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("on"), 2600);
}
// bottom sheet on phones, centred dialog on wide screens; returns {close, body, foot}
let openSheets = 0;
export function sheet(title, build, opts = {}) {
  const scrim = h("div.scrim"), body = h("div.sheet-body"), foot = h("div.sheet-foot");
  const closeBtn = h("button.tb-btn", { type: "button", "aria-label": opts.closeLabel || "Close", onclick: () => close() }, icon("x", 22));
  const box = h("div.sheet", { role: "dialog", "aria-modal": "true", "aria-label": title }, h("div.sheet-head", h("h2", { text: title }), closeBtn), body);
  let closed = false;
  const prevFocus = document.activeElement;
  function close(result) {
    if (closed) return; closed = true; openSheets--;
    box.classList.remove("on"); scrim.classList.remove("on");
    document.removeEventListener("keydown", onKey);
    setTimeout(() => { box.remove(); scrim.remove(); if (!openSheets) document.body.style.overflow = ""; }, 240);
    if (prevFocus && prevFocus.focus) try { prevFocus.focus(); } catch (e) { /* gone */ }
    if (opts.onclose) opts.onclose(result);
  }
  const onKey = e => { if (e.key === "Escape") close(); };
  scrim.addEventListener("click", () => close());
  document.addEventListener("keydown", onKey);
  const api = { close, body, foot, box };
  build(api);
  if (foot.childNodes.length) box.appendChild(foot);
  document.body.append(scrim, box);
  openSheets++; document.body.style.overflow = "hidden";
  requestAnimationFrame(() => { scrim.classList.add("on"); box.classList.add("on"); const f = box.querySelector("input:not([type=hidden]):not([type=checkbox]), select, textarea"); if (f && !opts.noFocus && matchMedia("(min-width: 720px)").matches) f.focus(); else closeBtn.focus({ preventScroll: true }); });
  return api;
}
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch (e) {
    const ta = h("textarea", { style: { position: "fixed", opacity: "0" } }); ta.value = text; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
    ta.remove(); return ok;
  }
}
export function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = h("a", { href: url, download: name }); document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* blocked */ } },
};
// accent colour of the business on every page
export function applyAccent(color) {
  if (/^#[0-9a-f]{6}$/i.test(color || "")) {
    const st = document.documentElement.style;
    st.setProperty("--accent", color);
    // near-black colours would turn the tinted background grey, so they tint it less
    const [r, g, b] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16) / 255);
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    st.setProperty("--bg", `color-mix(in srgb, var(--accent) ${lum < 0.18 ? 4 : 9}%, var(--base))`);
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", color);
  }
}
// resize a picked image in the browser before upload (keeps uploads small)
export function resizeImage(file, max, square) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type)) return reject(new Error("type"));
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      let sw = img.naturalWidth, sh = img.naturalHeight, sx = 0, sy = 0;
      if (square) { const s = Math.min(sw, sh); sx = (sw - s) / 2; sy = (sh - s) / 2; sw = sh = s; }
      const k = Math.min(1, max / Math.max(sw, sh)), w = Math.round(sw * k), hh = Math.round(sh * k);
      const c = document.createElement("canvas"); c.width = w; c.height = hh;
      const ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, hh); ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, hh);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("decode")); };
    img.src = url;
  });
}
export function field(label, input, hint, err) {
  return h("label.field", h("span", { text: label }), input, hint ? h("span.hint", { text: hint }) : null, err || null);
}
