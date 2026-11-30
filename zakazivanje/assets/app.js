// Entry: picks the page by the boot data the server wrote into the HTML (or the #hash in a static demo copy).
import { BOOT, initDemo, h, clear } from "./ui.js";

const root = document.getElementById("app");
async function start() {
  if (BOOT.demo) await initDemo();
  const m = BOOT.mode;
  if (m === "book" || m === "manage" || m === "demo-book") return (await import("./book.js")).startBook(root);
  if (m === "admin" || m === "demo-admin") return (await import("./admin.js")).startAdmin(root);
  if (m === "super") return (await import("./super.js")).startSuper(root);
  clear(root).appendChild(h("div.login", h("div.card.stack", { style: { textAlign: "center" } }, h("p", { text: "Ova stranica ne postoji. / This page does not exist." }), h("a.btn", { href: "/" }, "OK"))));
}
// the static demo switches between client page and owner panel with #admin
if (BOOT.demo && !location.pathname.startsWith("/demo")) addEventListener("hashchange", () => location.reload());
start().catch(() => { clear(root).appendChild(h("p", { style: { padding: "24px" }, text: "Greška. Osvježite stranicu. / Error, please reload." })); });
