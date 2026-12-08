(function () {
  var T = window.T, R = window.RC;
  var B = document.body, lang = B.dataset.lang, page = B.dataset.page;
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.btn,.icon-btn,.fab,.chip,.ai-fab,.chat-send'); if (!b) return;
    var r = b.getBoundingClientRect();
    b.style.setProperty('--rx', (e.clientX - r.left) + 'px'); b.style.setProperty('--ry', (e.clientY - r.top) + 'px');
    b.classList.remove('rip'); void b.offsetWidth; b.classList.add('rip');
  });
  var refQ = /[?&]ref=([A-Za-z0-9-]{2,20})/.exec(location.search), refAdm = false;
  if (refQ) {
    try { refAdm = localStorage.getItem('rc-admin-dev') === '1'; if (!refAdm) sessionStorage.setItem('rc-ref', refQ[1].toUpperCase()); } catch (e) {}
    if (refAdm) { location.replace(B.dataset.admin + '#c=' + refQ[1].toUpperCase()); return; }
  }
  var HL = page === 'fleet' ? 'h2' : 'h3';
  var S = R.load();
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var M = function (n) { return R.money(n, lang); };
  var icon = function (n) { return '<svg aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  function fmt(str, o) { return str.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function daysTxt(n) { return n + ' ' + R.plural(n, T._plural.day, lang); }
  function monTxt(n) { return n + ' ' + R.plural(n, T._plural.month, lang); }
  var LOCS = { en: 'en-GB', me: 'sr-Latn-ME', ru: 'ru-RU', de: 'de-DE' };
  function num1(x) { return Number(x).toLocaleString(LOCS[lang] || 'en-GB', { maximumFractionDigits: 1 }); }
  function getMe() { try { return sessionStorage.getItem('rc-me'); } catch (e) { return null; } }
  function setMe(id) { try { if (id) sessionStorage.setItem('rc-me', id); else sessionStorage.removeItem('rc-me'); } catch (e) {} }
  function lvName(k) { return T['lv_' + k] || k; }
  function locName(id) { var l = R.locById(S, id); return l ? (l.name[lang] || l.name.en) : ''; }
  function clsName(c) { return T['cls_' + c] || c; }

  var root = document.documentElement;
  var themeBtn = $('.theme-btn');
  function nightPics() {
    [].forEach.call(document.querySelectorAll('.scene-photo [data-srcset]'), function (e) { e.srcset = e.dataset.srcset; e.removeAttribute('data-srcset'); });
    [].forEach.call(document.querySelectorAll('.scene-photo [data-src]'), function (e) { e.src = e.dataset.src; e.removeAttribute('data-src'); });
    [].forEach.call(document.querySelectorAll('.hp-dark img,.hp-lit img'), function (e) {
      if (e.complete && e.naturalWidth) e.classList.add('on');
      else e.addEventListener('load', function () { e.classList.add('on'); });
    });
  }
  if (root.getAttribute('data-theme') === 'night') nightPics();
  else window.addEventListener('load', function () { setTimeout(nightPics, 1200); });
  function setThemeUI() {
    var night = root.getAttribute('data-theme') === 'night';
    if (themeBtn) themeBtn.setAttribute('aria-label', night ? themeBtn.dataset.day : themeBtn.dataset.night);
    var m = $('meta[name=theme-color]'); if (m) m.setAttribute('content', night ? '#09141E' : '#F5F7F4');
  }
  setThemeUI();
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'night' ? 'day' : 'night';
    nightPics();
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('rc-theme', next); } catch (e) {}
    setThemeUI();
  });
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $$('svg.scene').forEach(function (s) { if (s.pauseAnimations) s.pauseAnimations(); });
  }

  var lw = $('.lang');
  if (lw) {
    var lb = $('button', lw);
    lb.addEventListener('click', function (e) { e.stopPropagation(); var o = lw.classList.toggle('open'); lb.setAttribute('aria-expanded', o); });
    document.addEventListener('click', function () { lw.classList.remove('open'); lb.setAttribute('aria-expanded', 'false'); });
    $$('a', lw).forEach(function (a) { a.addEventListener('click', function () { a.href = a.href.split('?')[0] + location.search; }); });
  }
  var drawer = $('#drawer'), mb = $('.menu-btn');
  function closeDrawer() { drawer.classList.remove('open'); if (mb) { mb.setAttribute('aria-expanded', 'false'); mb.focus(); } }
  if (mb) mb.addEventListener('click', function () { drawer.classList.add('open'); mb.setAttribute('aria-expanded', 'true'); $('[data-close]', drawer).focus(); });
  if (drawer) {
    drawer.addEventListener('click', function (e) { if (e.target === drawer || e.target.closest('[data-close]') || e.target.closest('a.dl')) closeDrawer(); });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (drawer && drawer.classList.contains('open')) closeDrawer();
    if (lw) lw.classList.remove('open');
    var pm = $('#paymodal'); if (pm && pm.classList.contains('open')) closePay();
  });
  var top = $('#top');
  function onScroll() {
    var y = window.scrollY;
    if (B.classList.contains('home')) top.classList.toggle('fixed', y > 30);
    else top.classList.toggle('scrolled', y > 4);
    if (fab && sw) {
      var a = fab.getBoundingClientRect(), b = sw.getBoundingClientRect();
      fab.classList.toggle('away', a.top < b.bottom && a.bottom > b.top && a.left < b.right);
    }
  }
  var fab = $('.fab'), sw = $('.search-wrap');
  window.addEventListener('resize', onScroll);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var st = S.settings;
  var waUrl = 'https://wa.me/' + st.wa, telUrl = 'tel:' + st.phone.replace(/\s/g, '');
  $$('[data-wa]').forEach(function (a) { a.href = waUrl; });
  $$('[data-tel]').forEach(function (a) { a.href = telUrl; if (/^\+?[\d\s]+$/.test(a.textContent.trim())) a.textContent = st.phone; });
  var depVals = Object.keys(S.deposit).map(function (k) { return S.deposit[k]; });
  var LY = st.loyalty || { levels: [[0, 0]], friendPct: 0, bonus: 0 };
  var vals = { hours: st.hours, phone: st.phone, age: st.age, licenceYears: st.licenceYears, prepay: st.prepay, freeCancelHours: st.freeCancelHours,
    depMin: M(Math.min.apply(null, depVals)), depMax: M(Math.max.apply(null, depVals)), company: st.company, nightFee: M(st.nightFee), greenCard: M(st.greenCard),
    abroad: (st.abroad || []).map(function (k) { return (R.COUNTRIES[k] || {})[lang] || k; }).join(', '), friendPct: LY.friendPct, bonus: M(LY.bonus) };
  $$('[data-v]').forEach(function (el) { if (vals[el.dataset.v] != null) el.textContent = vals[el.dataset.v]; });

  function pad(n) { return R.pad(n); }
  function defaults() {
    var d = new Date(); d.setDate(d.getDate() + 1);
    var r = new Date(d); r.setDate(r.getDate() + 7);
    return { pl: 'tgd', rl: 'tgd', pd: R.iso(d) + 'T10:00', rd: R.iso(r) + 'T10:00', mn: 0 };
  }
  function readSearch() {
    var q = new URLSearchParams(location.search), s = null;
    if (q.get('pd') && q.get('rd')) s = { pl: q.get('pl') || 'tgd', rl: q.get('rl') || q.get('pl') || 'tgd', pd: q.get('pd'), rd: q.get('rd'), mn: +q.get('mn') || 0 };
    if (!s) { try { s = JSON.parse(sessionStorage.getItem('rc-search') || 'null'); } catch (e) { s = null; } }
    var d = defaults();
    if (!s || !R.parse(s.pd) || !R.parse(s.rd) || R.parse(s.pd) < new Date(new Date().setHours(0, 0, 0, 0))) s = d;
    if (!R.locById(S, s.pl)) s.pl = 'tgd';
    if (!R.locById(S, s.rl)) s.rl = s.pl;
    s.mn = Math.max(0, Math.min(6, s.mn | 0));
    if (s.mn) s.rd = R.isoDT(R.addMonths(R.parse(s.pd), s.mn));
    return s;
  }
  var trip = readSearch();
  function saveTrip() { try { sessionStorage.setItem('rc-search', JSON.stringify(trip)); } catch (e) {} }
  function qs(extra) {
    var p = new URLSearchParams({ pl: trip.pl, rl: trip.rl, pd: trip.pd, rd: trip.rd });
    if (trip.mn) p.set('mn', trip.mn);
    Object.keys(extra || {}).forEach(function (k) { p.set(k, extra[k]); });
    return '?' + p.toString();
  }
  function tripDays() { return R.days(trip.pd, trip.rd); }
  function tripLine() {
    var a = R.parse(trip.pd), b = R.parse(trip.rd);
    var f = function (d) { return R.fmtDate(d, lang, { day: 'numeric', month: 'short' }) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
    var place = locName(trip.pl) + (trip.rl !== trip.pl ? ' – ' + locName(trip.rl) : '');
    return { place: place, when: f(a) + ' – ' + f(b) + ', ' + (trip.mn ? monTxt(trip.mn) : daysTxt(tripDays())) };
  }

  var form = $('#search');
  function fillForm() {
    if (!form) return;
    var same = trip.pl === trip.rl;
    $('#pl', form).value = trip.pl; $('#rl', form).value = trip.rl;
    $('#same', form).checked = same;
    $('.ret-place', form).hidden = same; form.classList.toggle('same-place', same);
    $('#pd', form).value = trip.pd.slice(0, 10); $('[name=pt]', form).value = trip.pd.slice(11, 16);
    $('#rd', form).value = trip.rd.slice(0, 10); $('[name=rt]', form).value = trip.rd.slice(11, 16);
    $('#mon', form).checked = !!trip.mn; if (trip.mn) $('#mn', form).value = String(trip.mn);
    setMon(!!trip.mn); dtText();
  }
  function setMon(on) {
    $('.f-mon', form).hidden = !on; $('.f-rd', form).hidden = on; form.classList.toggle('is-mon', on);
  }
  function dtText() {
    var f = function (v) { var d = R.parse(v); return d ? R.fmtDate(d, lang, { weekday: 'short', day: 'numeric', month: 'short' }) : '—'; };
    $('#pd-b span', form).textContent = f($('#pd', form).value); $('#rd-b span', form).textContent = f($('#rd', form).value);
  }
  function readForm() {
    var same = $('#same', form).checked, mon = $('#mon', form).checked;
    var pl = $('#pl', form).value, pd = $('#pd', form).value + 'T' + $('[name=pt]', form).value, mn = mon ? +$('#mn', form).value || 1 : 0;
    var rd = mn ? R.isoDT(R.addMonths(R.parse(pd), mn)) : $('#rd', form).value + 'T' + $('[name=rt]', form).value;
    return { pl: pl, rl: same ? pl : $('#rl', form).value, pd: pd, rd: rd, mn: mn };
  }
  function validTrip(x) {
    var err = $('.err', form);
    var a = R.parse(x.pd), b = R.parse(x.rd);
    if (!a || !b || b <= a) { err.textContent = T.err_dates; return false; }
    var n = R.days(x.pd, x.rd);
    if (n < st.minDays) { err.textContent = fmt(T.err_min, { n: daysTxt(st.minDays) }); return false; }
    err.textContent = ''; return true;
  }
  function datePicker(f) {
    var pdI = $('#pd', f), rdI = $('#rd', f), pdB = $('#pd-b', f), rdB = $('#rd-b', f);
    var dp = document.createElement('div'), back = document.createElement('div');
    dp.className = 'dp'; dp.hidden = true; dp.setAttribute('role', 'dialog'); dp.setAttribute('aria-label', T.dp_title);
    back.className = 'dp-back'; back.hidden = true;
    dp.innerHTML = '<div class="dp-head"><button type="button" class="icon-btn dp-prev" aria-label="' + esc(T.dp_prev) + '">' + icon('back') + '</button><p class="dp-hint" aria-live="polite"></p>' +
      '<button type="button" class="icon-btn dp-next" aria-label="' + esc(T.dp_next) + '">' + icon('fwd') + '</button></div><div class="dp-months"></div>' +
      '<div class="dp-foot"><span class="dp-sum"></span><button type="button" class="btn btn-sun dp-ok">' + esc(T.dp_done) + '</button></div>';
    document.body.appendChild(back); document.body.appendChild(dp);
    var a = null, b = null, phase = 'a', view = null, trig = pdB, hover = null, today = R.iso(new Date());
    var wk = []; for (var i = 0; i < 7; i++) wk.push(R.fmtDate(new Date(2026, 5, 1 + i), lang, { weekday: 'short' }).replace(/\.$/, ''));
    var mon = function () { return $('#mon', f).checked; }, months = function () { return +$('#mn', f).value || 1; };
    var wide = function () { return window.innerWidth >= 700; };
    var fdd = function (iso) { return R.fmtDate(R.parse(iso), lang, { day: 'numeric', month: 'short' }); };
    function grid(y, m) {
      var first = new Date(y, m, 1), off = (first.getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
      var h = '<div class="dp-m"><p class="dp-mt">' + esc(R.fmtDate(first, lang, { month: 'long', year: 'numeric' })) + '</p><div class="dp-wd" aria-hidden="true">' +
        wk.map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('') + '</div><div class="dp-g">';
      for (var i = 0; i < off; i++) h += '<span></span>';
      for (var d = 1; d <= n; d++) {
        var dt = new Date(y, m, d), iso = R.iso(dt);
        h += '<button type="button" class="d' + (iso === today ? ' now' : '') + '" data-d="' + iso + '" tabindex="-1"' + (iso < today ? ' disabled' : '') +
          ' aria-label="' + esc(R.fmtDate(dt, lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) + '">' + d + '</button>';
      }
      return h + '</div></div>';
    }
    function paint() {
      var end = b || (phase === 'b' && hover && a && hover > a ? hover : null);
      $$('.d', dp).forEach(function (x) {
        var d = x.dataset.d;
        x.classList.toggle('a', d === a); x.classList.toggle('b', d === b || (!b && d === end));
        x.classList.toggle('in', !!(a && end && d > a && d < end));
        x.setAttribute('aria-pressed', String(d === a || d === b));
      });
      $('.dp-hint', dp).textContent = phase === 'a' || mon() ? T.dp_pick : T.dp_ret;
      $('.dp-sum', dp).textContent = a && b ? fdd(a) + ' – ' + fdd(b) + ', ' + (mon() ? monTxt(months()) : daysTxt(R.days(a + 'T10:00', b + 'T10:00'))) : (a ? fdd(a) + ' – …' : '');
    }
    function render(focusIso) {
      var h = ''; for (var k = 0; k < (wide() ? 2 : 1); k++) { var dd = new Date(view.getFullYear(), view.getMonth() + k, 1); h += grid(dd.getFullYear(), dd.getMonth()); }
      $('.dp-months', dp).innerHTML = h;
      var cur = new Date(); $('.dp-prev', dp).disabled = view.getFullYear() * 12 + view.getMonth() <= cur.getFullYear() * 12 + cur.getMonth();
      paint();
      var fb = (focusIso && $('.d[data-d="' + focusIso + '"]', dp)) || $('.d.a', dp) || $('.d:not([disabled])', dp);
      if (fb) { fb.tabIndex = 0; if (focusIso) fb.focus({ preventScroll: true }); }
      place();
    }
    function place() {
      if (wide()) {
        var r = (trig.closest('.ctrl') || trig).getBoundingClientRect(), w = dp.offsetWidth || 640;
        dp.classList.remove('sheet'); back.hidden = true;
        dp.style.top = (r.bottom + window.scrollY + 8) + 'px';
        dp.style.left = Math.max(12, Math.min(r.left + window.scrollX, window.scrollX + document.documentElement.clientWidth - w - 12)) + 'px';
      } else { dp.classList.add('sheet'); back.hidden = false; dp.style.top = ''; dp.style.left = ''; }
    }
    function open(which) {
      a = pdI.value; b = mon() ? R.iso(R.addMonths(R.parse(a), months())) : rdI.value;
      phase = which === 'b' && !mon() ? 'b' : 'a'; hover = null;
      trig = which === 'b' ? rdB : pdB;
      var base = R.parse(phase === 'b' ? b : a) || new Date();
      view = new Date(base.getFullYear(), base.getMonth() - (phase === 'b' && wide() && base.getMonth() !== (R.parse(a) || base).getMonth() ? 1 : 0), 1);
      dp.hidden = false; trig.setAttribute('aria-expanded', 'true');
      render(phase === 'b' ? b : a);
    }
    function close(ret) {
      if (dp.hidden) return;
      dp.hidden = true; back.hidden = true;
      pdB.setAttribute('aria-expanded', 'false'); rdB.setAttribute('aria-expanded', 'false');
      if (a) pdI.value = a;
      if (b && b > a) rdI.value = b;
      else if (!rdI.value || rdI.value <= pdI.value) rdI.value = R.iso(R.addDays(R.parse(pdI.value), 3));
      dtText();
      if (ret !== false) trig.focus();
    }
    function pick(d) {
      if (mon()) { a = d; b = R.iso(R.addMonths(R.parse(d), months())); paint(); setTimeout(close, 220); return; }
      if (phase === 'a' || d <= a) { a = d; b = null; phase = 'b'; hover = null; paint(); return; }
      b = d; phase = 'a'; paint(); setTimeout(close, 220);
    }
    pdB.addEventListener('click', function () { if (!dp.hidden && trig === pdB) close(); else open('a'); });
    rdB.addEventListener('click', function () { if (!dp.hidden && trig === rdB) close(); else open('b'); });
    dp.addEventListener('click', function (e) {
      var x = e.target.closest('.d');
      if (x && !x.disabled) { pick(x.dataset.d); return; }
      if (e.target.closest('.dp-prev')) { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); render(); }
      else if (e.target.closest('.dp-next')) { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); render(); }
      else if (e.target.closest('.dp-ok')) close();
    });
    dp.addEventListener('mouseover', function (e) { var x = e.target.closest('.d'); if (x && phase === 'b' && !b && x.dataset.d !== hover) { hover = x.dataset.d; paint(); } });
    dp.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
      var x = e.target.closest('.d'); if (!x) return;
      var step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!step) return;
      e.preventDefault();
      var nd = R.iso(R.addDays(R.parse(x.dataset.d), step)); if (nd < today) return;
      var el = $('.d[data-d="' + nd + '"]', dp);
      if (!el) { var p2 = R.parse(nd); view = new Date(p2.getFullYear(), p2.getMonth() - (step > 0 && wide() ? 1 : 0), 1); render(nd); }
      else { $$('.d', dp).forEach(function (y) { y.tabIndex = -1; }); el.tabIndex = 0; el.focus({ preventScroll: true }); if (phase === 'b' && !b) { hover = nd; paint(); } }
    });
    back.addEventListener('click', function () { close(false); });
    document.addEventListener('click', function (e) { if (!dp.hidden && !dp.contains(e.target) && !e.target.closest('.dt')) close(false); });
    window.addEventListener('resize', function () { if (!dp.hidden) render(); });
    $('#mn', f).addEventListener('change', dtText);
  }

  var onTrip = function () {};
  if (form) {
    fillForm();
    if (page === 'book') $('.go', form).textContent = T.apply;
    $('#same', form).addEventListener('change', function () {
      var same = this.checked; $('.ret-place', form).hidden = same; form.classList.toggle('same-place', same);
      if (!same) $('#rl', form).value = $('#pl', form).value;
    });
    $('#mon', form).addEventListener('change', function () { setMon(this.checked); });
    datePicker(form);
    var submit = function (e) {
      if (e) e.preventDefault();
      var x = readForm();
      if (!validTrip(x)) return;
      trip = x; saveTrip();
      if (page === 'home') { location.href = B.dataset.fleet + qs(); return; }
      history.replaceState(null, '', location.pathname + qs(page === 'book' ? { car: carId } : {}));
      onTrip();
      var pop = $('#search-pop'); if (pop) { pop.hidden = true; $('#trip-edit').setAttribute('aria-expanded', 'false'); }
    };
    if (form.tagName === 'FORM') form.addEventListener('submit', submit);
    else $('.go', form).addEventListener('click', submit);
  }
  var tripEdit = $('#trip-edit');
  if (tripEdit) tripEdit.addEventListener('click', function () {
    var pop = $('#search-pop'); pop.hidden = !pop.hidden; tripEdit.setAttribute('aria-expanded', String(!pop.hidden));
    if (!pop.hidden) { fillForm(); $('#pl', pop).focus(); }
  });
  function renderTripText() {
    var el = $('#trip-text'); if (!el) return;
    var l = tripLine(); el.innerHTML = '<b>' + esc(l.place) + '</b><span>' + esc(l.when) + '</span>' + (trip.mn ? '<span class="mon-n">' + esc(T.mon_note) + '</span>' : '');
  }

  function specs(c) {
    return '<ul class="specs"><li title="' + esc(T.seats) + '">' + icon('seat') + '<span class="sr">' + esc(T.seats) + ' </span>' + c.seats + '</li>' +
      '<li title="' + esc(T.bags) + '">' + icon('bag') + '<span class="sr">' + esc(T.bags) + ' </span>' + c.bags + '</li>' +
      '<li>' + icon('gear') + esc(T['gear_' + c.gear]) + '</li><li>' + icon('fuel') + esc(T['fuel_' + c.fuel]) + '</li></ul>';
  }
  function specList(c, open) {
    var p = c.spec; if (!p) return '';
    var rows = [[T.sp_engine, esc(p.engine) + ', ' + p.hp + ' ' + esc(T.sp_hp) + ' (' + Math.round(p.hp * 0.7355) + ' kW)'], [T.sp_cons, num1(p.cons) + ' l/100 km'],
      [T.sp_gear, esc(T['gear_' + c.gear])], [T.sp_fuel, esc(T['fuel_' + c.fuel])], [T.sp_boot, p.boot + ' l'], [T.sp_sd, c.seats + ' / ' + c.doors], [T.sp_year, c.year]];
    var eq = [[p.ac !== 'n', p.ac === 'a' ? T.sp_ac_a : T.sp_ac_m], [p.cp, 'Apple CarPlay'], [p.aa, 'Android Auto'], [p.nav, T.sp_nav], [p.cam, T.sp_cam], [p.pdc, T.sp_pdc], [p.cc, T.sp_cc],
      [p.abg > 0, p.abg + ' ' + R.plural(p.abg, T._plural.airbag, lang)], [p.isofix, T.sp_isofix], [p.abs, T.sp_abs]];
    if (p.awd) eq.push([true, T.sp_awd]);
    return '<details class="sp"' + (open ? ' open' : '') + '><summary>' + esc(T.sp_all) + icon('down') + '</summary><div class="sp-in"><dl class="sp-dl">' +
      rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl><ul class="sp-eq" aria-label="' + esc(T.sp_equip) + '">' +
      eq.map(function (e) { return '<li class="' + (e[0] ? 'y' : 'n') + '">' + (e[0] ? icon('check') : '<i aria-hidden="true">—</i><span class="sr">' + esc(T.sp_no) + ': </span>') + esc(e[1]) + '</li>'; }).join('') + '</ul></div></details>';
  }
  function isMon(c) { return !!(trip.mn && R.monthlyOk(c)); }
  function tripPrice(c) { return isMon(c) ? c.monthly.price * trip.mn : R.rent(S, c, trip.pd, tripDays()); }
  function pic(c) {
    return c.photo ? '<img src="' + esc(c.photo) + '" alt="' + esc(c.name) + '" width="640" height="360" loading="lazy">' : R.carArt(c);
  }
  function card(c) {
    var n = tripDays(), mon = isMon(c), sum = tripPrice(c), per = mon ? c.monthly.price : Math.round(sum / n);
    var busy = R.busy(S, c.id, trip.pd, trip.rd);
    var act = busy ? '<span class="btn btn-line" aria-disabled="true">' + esc(T.btn_book) + '</span>'
      : '<a class="btn btn-sun" href="' + B.dataset.book + qs({ car: c.id }) + '" aria-label="' + esc(T.btn_book + ': ' + c.name) + '">' + esc(T.btn_book) + '</a>';
    return '<article class="car' + (busy ? ' is-busy' : '') + '"><div class="car-pic"><span class="cls">' + esc(clsName(c.cls)) + '</span>' + pic(c) + '</div>' +
      '<div class="car-body"><div class="car-top"><' + HL + '>' + esc(c.name) + '</' + HL + '>' + specs(c) + (busy ? '<p class="busy-note">' + esc(T.busy) + '</p>' : '') + '</div>' +
      '<div class="price-row"><div class="price"><b>' + M(per) + ' <small>' + esc(mon ? T.per_month : T.per_day) + '</small></b><span>' + fmt(T.total_for, { sum: M(sum), days: mon ? monTxt(trip.mn) : daysTxt(n) }) + '</span></div>' + act + '</div>' + specList(c) + '</div></article>';
  }
  function active() { return R.models(S).filter(function (c) { return c.active && (!trip.mn || R.monthlyOk(c)); }); }

  function renderExtras() {
    var ex = { seat: M(st.seatDay) + ' ' + T.per_day + '<small>' + fmt(T.max, { sum: M(st.seatMax) }) + '</small>',
      driver: M(st.driverDay) + ' ' + T.per_day + '<small>' + fmt(T.max, { sum: M(st.driverMax) }) + '</small>',
      full: T.from + ' ' + M(Math.min.apply(null, Object.keys(S.fullIns).map(function (k) { return S.fullIns[k]; }))) + ' ' + T.per_day,
      delivery: T.from + ' ' + M(Math.min.apply(null, S.locations.filter(function (l) { return l.fee > 0; }).map(function (l) { return l.fee; }).concat([999]))),
      night: M(st.nightFee), green: M(st.greenCard) + '<small>' + esc(T.per_rental) + '</small>' };
    $$('[data-x]').forEach(function (el) { if (ex[el.dataset.x]) el.innerHTML = ex[el.dataset.x]; });
    var ll = $('#loc-list');
    if (ll) ll.innerHTML = S.locations.map(function (l) {
      return '<li><span>' + esc(l.name[lang] || l.name.en) + '</span><b class="' + (l.fee ? '' : 'free') + '">' + (l.fee ? M(l.fee) : esc(T.free)) + '</b></li>';
    }).join('');
  }

  function renderHome() {
    var list = active();
    var row = $('#class-row');
    row.innerHTML = S.classes.map(function (k) {
      var cs = list.filter(function (c) { return c.cls === k; });
      if (!cs.length) return '';
      cs.sort(function (a, b) { return R.fromPrice(S, a) - R.fromPrice(S, b); });
      return '<a class="class-tile" href="' + B.dataset.fleet + qs({ cls: k }) + '">' + ((window.RC_DEFAULTS.classPhotos || {})[k] ? '<img class="cls-ph" src="' + window.RC_DEFAULTS.classPhotos[k] + '" alt="" width="640" height="360" loading="lazy">' : R.carArt(cs[0], clsName(k))) + '<b>' + esc(clsName(k)) + '</b><span>' + esc(T.from) + ' <strong>' + M(R.fromPrice(S, cs[0])) + '</strong> ' + esc(T.per_day) + '</span></a>';
    }).join('');
    var l = tripLine();
    $('#trip-line').textContent = l.place + ', ' + l.when;
    var n = tripDays();
    var picks = S.classes.map(function (k) {
      var cs = list.filter(function (c) { return c.cls === k && !R.busy(S, c.id, trip.pd, trip.rd); });
      cs.sort(function (a, b) { return tripPrice(a) - tripPrice(b); });
      return cs[0];
    }).filter(Boolean);
    $('#top-cars').innerHTML = picks.map(card).join('');
    $('#all-cars').href = B.dataset.fleet + qs();
    $('#all-cars').textContent = fmt(T.btn_all.replace(/\d+/, '{n}'), { n: list.length });
  }

  var filt = { cls: '', gear: '', fuel: '', seats: '' };
  function renderFilters() {
    var f = $('#filters');
    var chips = [''].concat(S.classes).map(function (k) {
      return '<button type="button" class="chip" data-cls="' + k + '" aria-pressed="' + (filt.cls === k) + '">' + esc(k ? clsName(k) : T.all) + '</button>';
    }).join('');
    var sel = function (id, label, opts) {
      return '<label class="chip-sel"><span class="sr">' + esc(label) + '</span><select data-f="' + id + '"><option value="">' + esc(label) + ': ' + esc(id === 'gear' || id === 'fuel' ? T.any : T.any) + '</option>' +
        opts.map(function (o) { return '<option value="' + o[0] + '"' + (filt[id] === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>';
    };
    f.innerHTML = chips + sel('gear', T.f_gear, [['M', T.gear_M], ['A', T.gear_A]]) + sel('fuel', T.f_fuel, [['p', T.fuel_p], ['d', T.fuel_d], ['h', T.fuel_h]]) +
      sel('seats', T.f_seats, [['5', '5+'], ['7', '7+']]);
    $$('.chip', f).forEach(function (b) { b.addEventListener('click', function () { filt.cls = b.dataset.cls; renderFilters(); renderFleet(); }); });
    $$('select', f).forEach(function (s) { s.addEventListener('change', function () { filt[s.dataset.f] = s.value; renderFleet(); }); });
  }
  function renderFleet() {
    renderTripText();
    var n = tripDays(), sort = $('#sort').value;
    var list = active().filter(function (c) {
      return (!filt.cls || c.cls === filt.cls) && (!filt.gear || c.gear === filt.gear) && (!filt.fuel || c.fuel === filt.fuel) && (!filt.seats || c.seats >= +filt.seats);
    });
    list.forEach(function (c) { c._p = tripPrice(c); c._b = R.busy(S, c.id, trip.pd, trip.rd); });
    list.sort(function (a, b) { return (a._b - b._b) || (sort === 'high' ? b._p - a._p : a._p - b._p); });
    $('#fleet').innerHTML = list.map(card).join('');
    $('#count').textContent = list.length + ' ' + R.plural(list.length, T._plural.model, lang);
    $('#empty').hidden = list.length > 0;
    var q = new URLSearchParams(location.search); if (filt.cls) q.set('cls', filt.cls); else q.delete('cls');
    history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q.toString() : ''));
  }

  var carId = new URLSearchParams(location.search).get('car');
  var opt = { seats: [0, 0, 0], driver: false, green: false, full: false, payFull: false, disc: 0, ref: '', useCredit: false };
  function meInfo() { var id = getMe(); return id && S.customers[id] ? R.member(S, id) : null; }
  function qo() {
    var car = R.carById(S, carId), mi = meInfo();
    return { car: carId, pd: trip.pd, rd: trip.rd, pl: trip.pl, rl: trip.rl, full: opt.full, seats: opt.seats, driver: opt.driver, green: opt.green, payFull: opt.payFull,
      months: trip.mn && R.monthlyOk(car) ? trip.mn : 0, disc: opt.disc, credit: opt.useCredit && mi ? mi.credit : 0 };
  }
  function currentQuote() { return R.quote(S, qo()); }
  function renderBook() {
    var car = R.carById(S, carId);
    renderTripText();
    if (!car) { location.replace(B.dataset.fleet + qs()); return; }
    $('#back-link').href = B.dataset.fleet + qs();
    $('#chosen').innerHTML = (car.photo ? '<img src="' + esc(car.photo) + '" alt="" width="120" height="68">' : R.carArt(car)) +
      '<div><h2>' + esc(car.name) + '</h2>' + specs(car) + '<a href="' + B.dataset.fleet + qs() + '">' + esc(T.other_car) + '</a></div>' + specList(car, window.innerWidth >= 900);
    $('#mon-msg').textContent = trip.mn && !R.monthlyOk(car) ? T.mon_no : '';
    var q = currentQuote();
    var busy = R.busy(S, car.id, trip.pd, trip.rd);
    $('#busy-msg').textContent = busy ? T.err_busy : '';
    $('#ins-basic-n').textContent = fmt(T.ins_basic_n, { sum: M(S.deposit[car.cls]) });
    $('#ins-full-n').textContent = fmt(T.ins_full_n, { sum: M(S.fullIns[car.cls]) });
    $('#driver-n').textContent = M(st.driverDay) + ' ' + T.per_day + ', ' + fmt(T.max, { sum: M(st.driverMax) });
    $('#green-n').textContent = M(st.greenCard) + ' ' + T.per_rental;
    $('#pay-part-l').textContent = fmt(T.pay_part, { p: st.prepay });
    var qPart = R.quote(S, Object.assign(qo(), { payFull: false }));
    $('#pay-part-n').textContent = M(qPart.now) + ' + ' + M(qPart.later);
    $('#pay-full-n').textContent = M(q.total);
    var seatsTotal = opt.seats[0] + opt.seats[1] + opt.seats[2];
    $$('.stepper').forEach(function (s) {
      var i = +s.dataset.seat; $('output', s).textContent = opt.seats[i];
      $('[data-d="-1"]', s).disabled = opt.seats[i] === 0; $('[data-d="1"]', s).disabled = seatsTotal >= 3;
    });
    var rows = [[fmt(T.sum_rent, { days: q.months ? monTxt(q.months) : daysTxt(q.days) }), q.rent]];
    if (q.disc) rows.push([fmt(T.sum_disc, { p: q.discPct }), -q.disc]);
    if (q.fullIns) rows.push([T.sum_full, q.fullIns]);
    if (q.seatSum) rows.push([T.sum_seats + ' × ' + seatsTotal, q.seatSum]);
    if (q.driverSum) rows.push([T.sum_driver, q.driverSum]);
    if (q.delivery) rows.push([T.sum_delivery, q.delivery]);
    if (q.night) rows.push([T.sum_night, q.night]);
    if (q.greenSum) rows.push([T.sum_green, q.greenSum]);
    if (q.credit) rows.push([T.sum_credit, -q.credit]);
    var html = rows.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + M(r[1]) + '</dd>'; }).join('');
    html += '<dt class="tot">' + esc(T.sum_total) + '</dt><dd>' + M(q.total) + '</dd>';
    html += '<dt class="now">' + esc(T.sum_now) + '</dt><dd class="now">' + M(q.now) + '</dd>';
    if (q.later) html += '<dt>' + esc(T.sum_later) + '</dt><dd>' + M(q.later) + '</dd>';
    html += '<dt>' + esc(T.sum_deposit) + '</dt><dd>' + M(q.deposit) + '</dd>';
    $('#summary').innerHTML = html;
    $$('.pay-btn').forEach(function (b) { b.textContent = fmt(T.btn_pay, { sum: M(q.now) }); b.disabled = busy; });
    $('#pb-total').textContent = M(q.total);
  }

  function setErr(id, msg) {
    var w = $('#' + id); if (!w) return;
    w.classList.toggle('bad', !!msg);
    var e = $('.e', w); if (e) e.textContent = msg || '';
    var i = $('input', w); if (i) i.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function validate() {
    var ok = true, first = null;
    var name = $('#name').value.trim();
    var chk = function (id, bad, msg, el) { setErr(id, bad ? msg : ''); if (bad) { ok = false; first = first || el; } };
    chk('w-name', name.length < 3, T.err_name, $('#name'));
    chk('w-email', !emailOk(), T.err_email, $('#email'));
    chk('w-phone', !phoneOk(), T.err_phone, $('#phone'));
    $('#v-e').textContent = ver.ok ? '' : T.v_need; if (!ver.ok) { ok = false; first = first || $('.v-btns button'); }
    var age = $('#age').checked;
    $('#age-e').textContent = age ? '' : T.err_age; if (!age) { ok = false; first = first || $('#age'); }
    var acc = $('#acc').checked;
    $('#acc-e').textContent = acc ? '' : T.err_acc; if (!acc) { ok = false; first = first || $('#acc'); }
    $('#form-e').textContent = ok ? '' : T.err_form;
    if (first) first.focus();
    return ok;
  }
  function emailOk() { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($('#email').value.trim()); }
  function phoneOk() { var v = $('#phone').value.trim(); return /^\+?[\d\s()-]{5,}$/.test(v) && v.replace(/\D/g, '').length >= 6; }
  function fullPhone() { var v = $('#phone').value.trim(); return v.charAt(0) === '+' ? v : $('#cc').value + ' ' + v; }
  var ver = { ok: '', code: '', ch: '', val: '' };
  function vReset() {
    ver = { ok: '', code: '', ch: '', val: '' };
    $('#v-done').hidden = true; $('#w-vcode').hidden = true; $('.v-btns').hidden = false;
  }
  function vCheck() {
    if ($('#vcode').value.trim() !== ver.code) { setErr('w-vcode', T.v_bad); $('#vcode').focus(); return; }
    setErr('w-vcode', ''); ver.ok = ver.ch; $('#w-vcode').hidden = true; $('.v-btns').hidden = true;
    var d = $('#v-done'); d.hidden = false; $('span', d).textContent = T['v_done_' + ver.ch] + ': ' + ver.val; $('#v-e').textContent = '';
  }
  function setPhone(full) {
    var raw = String(full || '').replace(/\s+/g, ' ').trim(), opts = $$('#cc option').map(function (o) { return o.value; }).sort(function (x, y) { return y.length - x.length; });
    for (var i = 0; i < opts.length; i++) {
      if (raw.replace(/\s/g, '').indexOf(opts[i]) !== 0) continue;
      var need = opts[i].length - 1, k = 0, j = 0;
      while (j < raw.length && k < need) { if (/\d/.test(raw[j])) k++; j++; }
      $('#cc').value = opts[i]; $('#phone').value = raw.slice(j).trim(); return;
    }
    $('#phone').value = raw;
  }
  function applyMember() {
    var mi = meInfo(), box = $('#mem-box'), wc = $('#w-credit');
    if (!mi) { box.hidden = true; wc.hidden = true; return; }
    var c = mi.c;
    if (!$('#name').value) $('#name').value = c.name;
    if (!$('#email').value) $('#email').value = c.email || '';
    if (!$('#phone').value) setPhone(c.phone);
    opt.ref = ''; opt.disc = mi.pct;
    box.hidden = false; box.textContent = fmt(T.mem_box, { name: c.name.split(' ')[0], level: lvName(mi.key), p: mi.pct });
    ver = { ok: 'member', code: '', ch: '', val: '' }; $('.v-btns').hidden = true; $('#w-vcode').hidden = true;
    var d = $('#v-done'); d.hidden = false; $('span', d).textContent = fmt(T.v_member, { name: c.name });
    wc.hidden = !(mi.credit > 0); $('span', wc).textContent = fmt(T.mem_credit, { sum: M(mi.credit) });
  }
  function applyCode() {
    var v = $('#mcode').value.trim(), h = $('#mc-h'); setErr('w-mcode', '');
    if (!v) return;
    var c = R.byCode(S, v), mi = meInfo();
    if (!c) { setErr('w-mcode', T.mc_none); return; }
    var known = mi ? mi.c : (R.byContact(S, $('#email').value) || (phoneOk() ? R.byContact(S, fullPhone()) : null));
    if (known && known.id === c.id) { var m2 = R.member(S, c.id); opt.disc = m2.pct; opt.ref = ''; h.textContent = fmt(T.mc_own, { level: lvName(m2.key), p: m2.pct }); renderBook(); return; }
    if (known && R.member(S, known.id).bookings.some(function (b) { return b.status !== 'cancelled'; })) { setErr('w-mcode', T.mc_first); return; }
    opt.ref = c.id; opt.disc = LY.friendPct; h.textContent = fmt(T.mc_friend, { p: LY.friendPct }); renderBook();
  }
  function newCode(c) {
    var base = R.memberCode(c), cd = base, i = 1;
    while (R.byCode(S, cd)) cd = base + (i++);
    return cd;
  }
  var pm = $('#paymodal'), lastFocus = null;
  function openPay(q) { lastFocus = document.activeElement; $('#pm-amount').textContent = M(q.now); pm.classList.add('open'); $('#pm-ok').focus(); }
  function closePay() { pm.classList.remove('open'); var ok = $('#pm-ok'); ok.disabled = false; ok.textContent = T.btn_sim; if (lastFocus) lastFocus.focus(); }
  function finish() {
    var q = currentQuote();
    var name = $('#name').value.trim(), email = $('#email').value.trim(), phone = fullPhone(), mi = meInfo();
    S = R.load();
    var cust = mi ? S.customers[mi.c.id] : (R.byContact(S, email) || R.byContact(S, phone));
    if (!cust) {
      var sel = $('#cc').selectedOptions[0];
      cust = R.newCustomer(S, { name: name, phone: phone, email: email, country: sel ? sel.textContent.split(' ')[0] : '', ref: opt.ref || '', lang: lang });
    } else { cust.email = cust.email || email; if (!cust.code) cust.code = newCode(cust); }
    var code = R.code();
    S.bookings.push({ id: 'b' + Date.now(), code: code, car: R.freeUnit(S, carId, trip.pd, trip.rd) || carId, customer: cust.id, pd: trip.pd, rd: trip.rd, pl: trip.pl, rl: trip.rl, months: q.months, disc: q.disc, credit: q.credit,
      full: q.full, seats: q.seats, driver: q.driver, green: q.green, payFull: q.payFull, total: q.total, paid: q.now, status: 'new',
      source: 'web', note: $('#note').value.trim(), flight: $('#flight').value.trim(), email: email, lang: lang, created: R.isoDT(new Date()) });
    R.save(S); setMe(cust.id);
    $('#done-mem').textContent = fmt(T.done_member, { code: cust.code });
    pm.classList.remove('open');
    $('#book-main').hidden = true; $('#paybar').hidden = true;
    var d = $('#done'); d.hidden = false;
    $('#done-p').textContent = fmt(T.done_p, { code: code, email: email });
    $('#done-sum').textContent = T.paid + ': ' + M(q.now);
    window.scrollTo(0, 0); $('h1', d).setAttribute('tabindex', '-1'); $('h1', d).focus();
  }
  function bindBook() {
    var f = $('#book');
    $$('[name=ins]', f).forEach(function (r) { r.addEventListener('change', function () { opt.full = r.value === 'full' && r.checked; renderBook(); }); });
    $$('[name=pay]', f).forEach(function (r) { r.addEventListener('change', function () { opt.payFull = r.value === 'full' && r.checked; renderBook(); }); });
    $('[name=driver]', f).addEventListener('change', function () { opt.driver = this.checked; renderBook(); });
    $('[name=green]', f).addEventListener('change', function () { opt.green = this.checked; renderBook(); });
    $$('.stepper button').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = +b.closest('.stepper').dataset.seat, d = +b.dataset.d;
        opt.seats[i] = Math.max(0, Math.min(3, opt.seats[i] + d)); renderBook();
      });
    });
    ['name', 'email', 'phone'].forEach(function (id) { $('#' + id).addEventListener('input', function () { setErr('w-' + id, ''); }); });
    $('#age').addEventListener('change', function () { if (this.checked) $('#age-e').textContent = ''; });
    $('#acc').addEventListener('change', function () { if (this.checked) $('#acc-e').textContent = ''; });
    $$('.v-btns button').forEach(function (b) {
      b.addEventListener('click', function () {
        var ch = b.dataset.ch;
        if (ch === 'email' && !emailOk()) { setErr('w-email', T.err_email); $('#email').focus(); return; }
        if (ch === 'sms' && !phoneOk()) { setErr('w-phone', T.err_phone); $('#phone').focus(); return; }
        ver.ch = ch; ver.code = String(1000 + Math.floor(Math.random() * 9000)); ver.val = ch === 'email' ? $('#email').value.trim() : fullPhone();
        $('#w-vcode').hidden = false; $('#v-demo').textContent = fmt(T['v_demo_' + ch], { code: ver.code }); $('#vcode').value = ''; setErr('w-vcode', ''); $('#v-e').textContent = '';
        $('#vcode').focus();
      });
    });
    $('#v-ok').addEventListener('click', vCheck);
    $('#vcode').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); vCheck(); } });
    $('#email').addEventListener('input', function () { if (ver.ok !== 'member' && ver.ch === 'email') vReset(); });
    ['#phone', '#cc'].forEach(function (k) { $(k).addEventListener('input', function () { if (ver.ok !== 'member' && ver.ch === 'sms') vReset(); }); });
    $('#phone').addEventListener('change', function () { var v = this.value.trim(); if (/^(\+|00)/.test(v)) setPhone(v.replace(/^00/, '+')); });
    $('#mc-ok').addEventListener('click', applyCode);
    $('#mcode').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); applyCode(); } });
    $('#credit').addEventListener('change', function () { opt.useCredit = this.checked; renderBook(); });
    applyMember(); renderBook();
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!R.carById(S, carId) || R.busy(S, carId, trip.pd, trip.rd)) return;
      if (!validate()) return;
      openPay(currentQuote());
    });
    $('#pm-cancel').addEventListener('click', closePay);
    pm.addEventListener('click', function (e) { if (e.target === pm) closePay(); });
    $('#pm-ok').addEventListener('click', function () { var b = this; b.disabled = true; b.textContent = T.paying; setTimeout(finish, 1100); });
    $('#pb-details').addEventListener('click', function () { $('#summary-panel').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  }

  function ladderHtml(cur) {
    return LY.levels.map(function (x, i) {
      var k = R.LEVELS[i] || 'start';
      var sub = i === 0 ? T.lv_zero : fmt(T.lv_from, { days: daysTxt(x[0]) }), disc = i === 0 ? T.lv_zero_d : fmt(T.lv_disc, { p: x[1] });
      return '<li class="lv-' + k + (i === cur ? ' cur' : '') + (cur != null && i < cur ? ' past' : '') + '"' + (i === cur ? ' aria-current="step"' : '') + '><b>' + esc(lvName(k)) + '</b><span>' + esc(sub) + '</span><em>' + esc(disc) + '</em></li>';
    }).join('');
  }
  function withQr(cb) {
    if (window.qrcode) return cb();
    var me = $('script[src*="store.js"]'), sc = document.createElement('script');
    sc.src = me.src.replace(/store\.js(\?.*)?$/, 'qr.js'); sc.onload = cb; document.head.appendChild(sc);
  }
  function renderAccount() {
    var view = $('#acc-view'), login = $('#acc-login'), id = getMe();
    var mi = id && S.customers[id] ? R.member(S, id) : null;
    if (!mi) { view.hidden = true; login.hidden = false; return; }
    login.hidden = true; view.hidden = false;
    var c = mi.c, nx = mi.next, prev = LY.levels[mi.level][0];
    var pct = nx ? Math.round(100 * (mi.days - prev) / Math.max(1, nx.days - prev)) : 100;
    var refLink = location.origin + B.dataset.root + '?ref=' + encodeURIComponent(c.code);
    var share = fmt(T.acc_share_t, { p: LY.friendPct, code: c.code, url: refLink });
    var stName = function (b) { return b.status === 'cancelled' ? 'cancel' : (b.status === 'returned' ? 'done' : (b.status === 'out' ? 'now' : 'up')); };
    var hist = mi.bookings.map(function (b) {
      var car = R.carById(S, b.car), n = R.days(b.pd, b.rd), stn = stName(b);
      var f = function (v) { return R.fmtDate(R.parse(v), lang, { day: 'numeric', month: 'short', year: 'numeric' }); };
      return '<li><span class="bh-pic">' + (car ? R.carArt(car, ' ').replace('role="img" aria-label=" "', 'aria-hidden="true"') : '') + '</span><span class="bh-t"><b>' + esc(car ? car.name : b.car) + '</b>' +
        '<span>' + esc(f(b.pd) + ' – ' + f(b.rd)) + ', ' + esc(b.months ? monTxt(b.months) : daysTxt(n)) + '</span><span class="bh-m"><span class="bs bs-' + stn + '">' + esc(T['bs_' + stn]) + '</span> ' + M(b.total) + ' · ' + esc(b.code) + '</span></span>' +
        (car && car.active !== false ? '<a class="btn btn-line" href="' + B.dataset.book + '?car=' + encodeURIComponent(car.id) + '" aria-label="' + esc(T.acc_again + ': ' + car.name) + '">' + esc(T.acc_again) + '</a>' : '') + '</li>';
    }).join('');
    var sum = [[T.acc_days, String(mi.days)], [T.acc_bk, String(mi.bookings.filter(function (b) { return b.status !== 'cancelled'; }).length)], [T.acc_disc, mi.pct + '%'],
      [T.acc_saved, M(mi.saved)], [T.acc_credit, M(mi.credit)], [T.acc_refs, String(mi.refs)]];
    view.innerHTML = '<div class="acc-top"><div><h2>' + esc(fmt(T.acc_hi, { name: c.name.split(' ')[0] })) + '</h2><p class="acc-code">' + esc(T.acc_code) + ': <b translate="no">' + esc(c.code) + '</b> ' +
      '<button type="button" class="btn btn-line btn-s" id="a-copy">' + icon('copy') + '<span>' + esc(T.acc_copy) + '</span></button></p></div>' +
      '<div class="row"><a class="btn btn-sun" href="' + B.dataset.fleet + '">' + esc(T.acc_new) + '</a><button type="button" class="btn btn-line" id="a-out">' + esc(T.acc_out) + '</button></div></div>' +
      '<div class="acc-grid"><section class="panel lvl"><h2>' + esc(fmt(T.acc_level, { level: lvName(mi.key) })) + '</h2>' +
      '<div class="lvl-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-label="' + esc(nx ? fmt(T.acc_next, { days: daysTxt(nx.left), level: lvName(nx.key), p: nx.pct }) : T.acc_top) + '"><i style="width:' + pct + '%"></i></div>' +
      '<p class="lvl-txt">' + esc(nx ? fmt(T.acc_next, { days: daysTxt(nx.left), level: lvName(nx.key), p: nx.pct }) : T.acc_top) + '</p><ol class="ladder ladder-s">' + ladderHtml(mi.level) + '</ol></section>' +
      '<section class="panel"><h2>' + esc(T.acc_sum) + '</h2><ul class="acc-sum">' + sum.map(function (x) { return '<li><span>' + esc(x[0]) + '</span><b>' + esc(x[1]) + '</b></li>'; }).join('') + '</ul></section></div>' +
      '<section class="contact acc-ref"><div class="acc-qr" id="acc-qr"></div><div><h2>' + esc(T.lp_ref_h) + '</h2><p>' + esc(fmt(T.lp_ref_p, { p: LY.friendPct, sum: M(LY.bonus) })) + '</p><h3>' + esc(T.acc_qr_h) + '</h3><p>' + esc(fmt(T.acc_qr_p, { p: LY.friendPct })) + '</p><div class="row"><a class="btn btn-sun" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(share) + '">' + icon('wa') + esc(T.acc_share) + '</a></div></div></section>' +
      '<section class="acc-hist"><h2>' + esc(T.acc_hist) + '</h2>' + (hist ? '<ul class="bh">' + hist + '</ul>' : '<p class="muted">' + esc(T.acc_none) + '</p>') + '</section>';
    withQr(function () { var q = $('#acc-qr'); if (q) q.innerHTML = R.qrSvg(refLink, 176); });
    $('#a-out').addEventListener('click', function () { setMe(null); aStep = 0; renderAccount(); $('#aid').value = ''; $('#w-acode').hidden = true; $('#a-go').textContent = T.acc_send; $('#aid').focus(); });
    $('#a-copy').addEventListener('click', function () {
      var b = this, done = function () { $('span', b).textContent = T.acc_copied; setTimeout(function () { $('span', b).textContent = T.acc_copy; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(c.code).then(done, done); else done();
    });
  }
  var aStep = 0, aCode = '', aCust = null;
  function bindAccount() {
    $('#acc-form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (aStep === 0) {
        var v = $('#aid').value.trim();
        if (!v || (v.indexOf('@') < 0 && v.replace(/\D/g, '').length < 7)) { setErr('w-aid', T.acc_bad_id); $('#aid').focus(); return; }
        aCust = R.byContact(S, v);
        if (!aCust) { setErr('w-aid', T.acc_unknown); return; }
        setErr('w-aid', ''); aStep = 1; aCode = String(1000 + Math.floor(Math.random() * 9000));
        $('#w-acode').hidden = false; $('#a-demo').textContent = fmt(T[v.indexOf('@') > -1 ? 'v_demo_email' : 'v_demo_sms'], { code: aCode });
        $('#a-go').textContent = T.acc_in; $('#acode').focus(); return;
      }
      if ($('#acode').value.trim() !== aCode) { setErr('w-acode', T.v_bad); $('#acode').focus(); return; }
      setErr('w-acode', ''); setMe(aCust.id); renderAccount(); $('h2', $('#acc-view')).setAttribute('tabindex', '-1'); $('h2', $('#acc-view')).focus();
    });
    $('#aid').addEventListener('input', function () { setErr('w-aid', ''); if (aStep) { aStep = 0; $('#w-acode').hidden = true; $('#a-go').textContent = T.acc_send; } });
    $('#a-demo-btn').addEventListener('click', function () { setMe('c2'); renderAccount(); $('h2', $('#acc-view')).setAttribute('tabindex', '-1'); $('h2', $('#acc-view')).focus(); });
  }
  window.addEventListener('rc-trip', function () {
    var s2 = null; try { s2 = JSON.parse(sessionStorage.getItem('rc-search') || 'null'); } catch (e) {}
    if (!s2 || !R.parse(s2.pd) || !R.parse(s2.rd) || !R.locById(S, s2.pl)) return;
    trip = { pl: s2.pl, rl: R.locById(S, s2.rl) ? s2.rl : s2.pl, pd: s2.pd, rd: s2.rd, mn: 0 };
    if (form) fillForm();
    if (page === 'home') renderHome();
    else if (page === 'fleet' || page === 'book') { history.replaceState(null, '', location.pathname + qs(page === 'book' ? { car: carId } : {})); onTrip(); }
  });

  renderExtras();
  if (page === 'home') { renderHome(); }
  if (page === 'loyalty') { $('#ladder').innerHTML = ladderHtml(null); }
  if (page === 'account') { renderAccount(); bindAccount(); }
  if (refQ) {
    var rc = R.byCode(S, refQ[1]), mainEl = $('main');
    if (rc && mainEl) { var rn = document.createElement('p'); rn.className = 'ref-note wrap'; rn.setAttribute('role', 'status'); rn.textContent = fmt(T.ref_saved, { code: rc.code, p: LY.friendPct }); mainEl.insertBefore(rn, mainEl.firstChild); }
  }
  if (page === 'book') {
    var rr = null; try { rr = sessionStorage.getItem('rc-ref'); } catch (e) {}
    if (rr && !$('#mcode').value && !meInfo()) { $('#mcode').value = rr; applyCode(); }
  }
  if (page === 'fleet') {
    var c0 = new URLSearchParams(location.search).get('cls'); if (c0 && S.classes.indexOf(c0) > -1) filt.cls = c0;
    renderFilters(); renderFleet();
    $('#sort').addEventListener('change', renderFleet);
    $('#reset').addEventListener('click', function () { filt = { cls: '', gear: '', fuel: '', seats: '' }; renderFilters(); renderFleet(); });
    onTrip = renderFleet;
  }
  if (page === 'book') { renderBook(); bindBook(); onTrip = renderBook; }
  window.addEventListener('storage', function (e) {
    if (!R.fromOtherTab(e)) return;
    S = R.load();
    var keep = $$('details.sp').map(function (d) { return d.open; });
    if (page === 'home') renderHome(); if (page === 'fleet') renderFleet(); if (page === 'book') renderBook(); if (page === 'account') renderAccount();
    $$('details.sp').forEach(function (d, i) { if (keep[i]) d.open = true; });
  });
})();
