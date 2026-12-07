(function () {
  var T = window.T, R = window.RC, B = document.body, lang = B.dataset.lang;
  var API = 'https://rent-demo-assistant.avosapp.workers.dev/chat';
  var LOG = 'rc-chats', CUR = 'rc-chat-cur';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var fab = $('#chat-open');
  if (!fab) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fmt = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); };
  var icon = function (n) { return '<svg aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  var M = function (n) { return R.money(n, lang); };
  var S = R.load();
  var waUrl = 'https://wa.me/' + S.settings.wa;

  var cur = null;
  try { cur = JSON.parse(sessionStorage.getItem(CUR) || 'null'); } catch (e) { cur = null; }
  if (!cur || !cur.msgs) cur = { id: 'h' + Date.now(), lang: lang, started: new Date().toISOString(), msgs: [] };
  var busyReq = false;

  var box = document.createElement('div');
  box.className = 'chat'; box.id = 'chat'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'chat-h');
  box.innerHTML = '<div class="chat-head"><svg class="brand-mark" viewBox="0 0 40 40" aria-hidden="true"><use href="#brand"/></svg><div class="chat-t"><b id="chat-h">' + esc(T.chat_title) + '</b><small>' + esc(T.chat_sub) + '</small></div>' +
    '<button class="icon-btn" type="button" id="chat-new" aria-label="' + esc(T.chat_reset) + '" title="' + esc(T.chat_reset) + '">' + icon('plus') + '</button>' +
    '<button class="icon-btn" type="button" id="chat-x" aria-label="' + esc(T.chat_close) + '">' + icon('x') + '</button></div>' +
    '<div class="chat-log" id="chat-log" aria-live="polite"></div>' +
    '<div class="chat-chips" id="chat-chips"></div>' +
    '<form class="chat-form" id="chat-form" novalidate><label class="sr" for="chat-in">' + esc(T.chat_ph) + '</label><input id="chat-in" type="text" autocomplete="off" maxlength="500" enterkeyhint="send" placeholder="' + esc(T.chat_ph) + '">' +
    '<button class="chat-send" type="submit" aria-label="' + esc(T.chat_send) + '">' + icon('send') + '</button></form>' +
    '<p class="chat-note">' + esc(T.chat_note) + ' <a href="' + esc(waUrl) + '" target="_blank" rel="noopener">' + esc(T.chat_wa) + '</a></p>';
  document.body.appendChild(box);
  var log = $('#chat-log'), input = $('#chat-in'), form = $('#chat-form'), chips = $('#chat-chips');

  function saveCur() {
    try { sessionStorage.setItem(CUR, JSON.stringify(cur)); } catch (e) {}
    if (!cur.msgs.some(function (m) { return m.role === 'user'; })) return;
    try {
      var all = JSON.parse(localStorage.getItem(LOG) || '[]');
      all = all.filter(function (c) { return c.id !== cur.id; });
      all.unshift(cur);
      localStorage.setItem(LOG, JSON.stringify(all.slice(0, 40)));
    } catch (e) {}
  }

  function trip() {
    var s = null;
    try { s = JSON.parse(sessionStorage.getItem('rc-search') || 'null'); } catch (e) { s = null; }
    if (!s || !R.parse(s.pd) || !R.parse(s.rd) || !R.days(s.pd, s.rd)) return null;
    if (R.parse(s.pd) < new Date(new Date().setHours(0, 0, 0, 0))) return null;
    if (!R.locById(S, s.pl)) return null;
    return s;
  }
  function setTrip(t) {
    var s = { pl: t.pl, rl: t.pl, pd: t.pd, rd: t.rd };
    try { sessionStorage.setItem('rc-search', JSON.stringify(s)); } catch (e) {}
    window.dispatchEvent(new Event('rc-trip'));
  }
  function locName(id) { var l = R.locById(S, id); return l ? (l.name[lang] || l.name.en) : ''; }
  function when(s) {
    var f = function (d) { d = R.parse(d); return R.fmtDate(d, lang, { weekday: 'short', day: 'numeric', month: 'short' }) + ' ' + R.pad(d.getHours()) + ':' + R.pad(d.getMinutes()); };
    return locName(s.pl) + ', ' + f(s.pd) + ' – ' + f(s.rd);
  }
  function qs(car, t) {
    var p = new URLSearchParams(t ? { pl: t.pl, rl: t.rl || t.pl, pd: t.pd, rd: t.rd } : {});
    p.set('car', car);
    return '?' + p.toString();
  }

  function carCard(id, t) {
    var c = R.carById(S, id);
    if (!c || c.active === false) return '';
    var pic = c.photo ? '<img src="' + esc(c.photo) + '" alt="" width="96" height="54">' : R.carArt(c, ' ').replace('role="img" aria-label=" "', 'aria-hidden="true"');
    var price, act, busy = false;
    if (t) {
      var n = R.days(t.pd, t.rd), sum = R.rent(S, c, t.pd, n);
      busy = R.busy(S, c.id, t.pd, t.rd);
      price = '<b>' + M(sum) + '</b> <small>' + esc(fmt(T.total_for, { sum: '', days: n + ' ' + R.plural(n, T._plural.day, lang) }).replace(/^\s+/, '')) + '</small>';
    } else {
      price = '<small>' + esc(T.from) + '</small> <b>' + M(R.fromPrice(S, c)) + '</b> <small>' + esc(T.per_day) + '</small>';
    }
    act = busy ? '<span class="cc-busy">' + esc(T.busy) + '</span>' : '<a class="btn btn-sun cc-btn" href="' + esc(B.dataset.book + qs(c.id, t)) + '" aria-label="' + esc(T.btn_book + ': ' + c.name) + '">' + esc(T.btn_book) + '</a>';
    return '<div class="cc"><span class="cc-pic">' + pic + '</span><span class="cc-txt"><b>' + esc(c.name) + '</b><span>' + esc(T['gear_' + c.gear]) + ', ' + c.seats + ' ' + esc(lang === 'de' ? T.seats : T.seats.toLowerCase()) + '</span><span class="cc-price">' + price + '</span></span>' + act + '</div>';
  }

  function render() {
    S = R.load();
    var html = '<div class="msg bot"><p>' + esc(T.chat_hello) + '</p></div>';
    cur.msgs.forEach(function (m) {
      if (m.role === 'user') { html += '<div class="msg me"><p>' + esc(m.content) + '</p></div>'; return; }
      if (m.err) { html += '<div class="msg bot err"><p>' + esc(T.chat_err) + '</p><a class="btn btn-line cc-wa" href="' + esc(waUrl) + '" target="_blank" rel="noopener">' + icon('wa') + esc(T.chat_wa_btn) + '</a></div>'; return; }
      var t = m.trip || null;
      html += '<div class="msg bot"><p>' + esc(m.content) + '</p>' + (t ? '<p class="msg-trip">' + icon('cal') + esc(when(t)) + '</p>' : '') +
        ((m.cars || []).length ? '<div class="cc-list">' + m.cars.map(function (id) { return carCard(id, m.trip || m.tripUsed || null); }).join('') + '</div>' : '') + '</div>';
    });
    if (busyReq) html += '<div class="msg bot typing" aria-label="' + esc(T.chat_typing) + '"><span></span><span></span><span></span></div>';
    log.innerHTML = html;
    log.scrollTop = log.scrollHeight;
    chips.hidden = cur.msgs.length > 0;
    if (!chips.hidden && !chips.innerHTML) {
      chips.innerHTML = ['chat_q1', 'chat_q2', 'chat_q3', 'chat_q4'].map(function (k) { return '<button type="button" class="chip">' + esc(T[k]) + '</button>'; }).join('');
      Array.prototype.forEach.call(chips.querySelectorAll('button'), function (b) { b.addEventListener('click', function () { send(b.textContent); }); });
    }
  }

  function ctx(t) { return R.chatCtx(S, lang, t); }

  function send(text) {
    text = String(text || '').trim().slice(0, 500);
    if (!text || busyReq) return;
    cur.msgs.push({ role: 'user', content: text, at: new Date().toISOString() });
    busyReq = true; saveCur(); render();
    var t = trip();
    var msgs = cur.msgs.filter(function (m) { return !m.err; }).slice(-10).map(function (m) { return { role: m.role, content: m.content.slice(0, 800) }; });
    while (msgs.length && msgs[0].role !== 'user') msgs.shift();
    var done = function (m) { busyReq = false; m.at = new Date().toISOString(); cur.msgs.push(m); saveCur(); render(); };
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 25000);
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang: lang, messages: msgs, ctx: ctx(t) }), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (d) {
        clearTimeout(timer);
        if (!d || typeof d.reply !== 'string') throw new Error('bad');
        var nt = d.trip && R.locById(S, d.trip.pl) && R.days(d.trip.pd, d.trip.rd) ? d.trip : null;
        if (nt) setTrip(nt);
        done({ role: 'assistant', content: d.reply.slice(0, 1200), cars: (d.cars || []).filter(function (id) { return R.carById(S, id); }).slice(0, 3), trip: nt, tripUsed: nt ? null : t });
      })
      .catch(function () { clearTimeout(timer); done({ role: 'assistant', content: '', err: true }); });
  }

  function open() {
    box.hidden = false; fab.setAttribute('aria-expanded', 'true'); B.classList.add('chat-on');
    render(); setTimeout(function () { input.focus(); }, 30);
  }
  function close() { box.hidden = true; fab.setAttribute('aria-expanded', 'false'); B.classList.remove('chat-on'); fab.focus(); }
  fab.addEventListener('click', function () { if (box.hidden) open(); else close(); });
  $('#chat-x').addEventListener('click', close);
  $('#chat-new').addEventListener('click', function () { cur = { id: 'h' + Date.now(), lang: lang, started: new Date().toISOString(), msgs: [] }; saveCur(); chips.innerHTML = ''; render(); input.focus(); });
  box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
  form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value; input.value = ''; send(v); });
  window.addEventListener('storage', function (e) { if (!box.hidden && R.fromOtherTab(e)) render(); });
  if (cur.msgs.length && sessionStorage.getItem('rc-chat-open') === '1') open();
  window.addEventListener('pagehide', function () { try { sessionStorage.setItem('rc-chat-open', box.hidden ? '0' : '1'); } catch (e) {} });
})();
