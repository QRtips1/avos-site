(function () {
  var R = window.RC, AT = window.AT;
  var L = 'me';
  try { L = localStorage.getItem('rc-admin-lang') || 'me'; } catch (e) {}
  if (!AT[L]) L = 'me';
  var D = AT[L];
  var LOCALE = { me: 'sr-Latn-ME', en: 'en-GB', ru: 'ru-RU' }[L];
  var S = R.load();
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var M = function (n) { return R.money(n, L === 'en' ? 'en' : 'me'); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var t = function (k, o) { var s = D[k] != null ? D[k] : (AT.me[k] != null ? AT.me[k] : k); if (o) s = s.replace(/\{(\w+)\}/g, function (m, x) { return o[x] != null ? o[x] : m; }); return s; };
  var icon = function (n) { return '<svg aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  var save = function () { R.save(S); };
  var pad = R.pad;
  var today = function () { var d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  var fd = function (d, o) { return R.fmtDate(d, L === 'en' ? 'en' : (L === 'ru' ? 'ru' : 'me'), o || { day: 'numeric', month: 'short' }); };
  var fdt = function (s) { var d = R.parse(s); return d ? fd(d) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) : ''; };
  var daysTxt = function (n) { return n + ' ' + R.plural(n, D.day_forms, L === 'en' ? 'en' : 'ru'); };
  var monthName = function (m, style) { return new Intl.DateTimeFormat(LOCALE, { month: style || 'long' }).format(new Date(2026, m, 1)); };
  var carName = function (id) { var c = R.carById(S, id); return c ? c.name : id; };
  var cust = function (id) { return S.customers[id] || { name: '?', phone: '' }; };
  var locName = function (id) { var l = R.locById(S, id); return l ? (l.name[L === 'ru' ? 'ru' : (L === 'en' ? 'en' : 'me')]) : ''; };
  var STAT = ['new', 'confirmed', 'out', 'returned', 'cancelled'];
  var art = function (c) { return R.carArt(c, ' ').replace('role="img" aria-label=" "', 'aria-hidden="true"'); };
  var pill = function (s) { return '<span class="pill st-' + s + '">' + esc(t('st_' + s)) + '</span>'; };
  var VIEWS = ['dash', 'cal', 'book', 'cars', 'prices', 'cust', 'fin', 'set'];
  var NAVI = { dash: 'grid', cal: 'cal', book: 'list', cars: 'car', prices: 'tag', cust: 'users', fin: 'chart', set: 'cog' };
  var view = (location.hash || '#dash').slice(1);
  if (VIEWS.indexOf(view) < 0) view = 'dash';

  document.documentElement.lang = { me: 'sr-Latn-ME', en: 'en', ru: 'ru' }[L];
  var app = $('#app');
  var bar = $('.demo-bar'); if (bar) bar.textContent = t('demo_note');
  var setMeta = function () { var m = $('meta[name=theme-color]'); if (m) m.setAttribute('content', document.documentElement.getAttribute('data-theme') === 'night' ? '#09141E' : '#F5F7F4'); };
  setMeta();

  function login() {
    app.innerHTML = '<div class="login"><div class="login-card"><svg class="brand-mark" viewBox="0 0 40 40" aria-hidden="true"><use href="#brand"/></svg><h1>' + esc(t('login_h')) + '</h1><p>' + esc(t('login_p')) + '</p>' +
      '<button class="btn btn-sun btn-block" id="go">' + esc(t('login_btn')) + '</button>' + langSel('login-lang') + '</div></div>';
    $('#go').addEventListener('click', function () { try { sessionStorage.setItem('rc-admin', '1'); } catch (e) {} shell(); });
    bindLang();
  }
  function langSel(id) {
    return '<label class="lang-sel"><span class="sr">' + esc(t('lang')) + '</span><select id="' + id + '" data-lang-sel>' +
      [['me', 'Crnogorski'], ['en', 'English'], ['ru', 'Русский']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === L ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>';
  }
  function bindLang() {
    $$('[data-lang-sel]').forEach(function (s) { s.addEventListener('change', function () { try { localStorage.setItem('rc-admin-lang', s.value); } catch (e) {} location.reload(); }); });
  }

  function shell() {
    var nav = VIEWS.map(function (v) { return '<a href="#' + v + '" data-v="' + v + '">' + icon(NAVI[v]) + '<span>' + esc(t('nav_' + v)) + '</span></a>'; }).join('');
    app.innerHTML = '<div class="adm"><aside class="side"><div class="side-top"><a class="brand" href="#dash"><svg class="brand-mark" viewBox="0 0 40 40" aria-hidden="true"><use href="#brand"/></svg><span class="brand-name">RENT A CAR<small>ADMIN</small></span></a>' +
      '<button class="icon-btn theme-btn" type="button" aria-label="' + esc(t('to_night')) + '"><span class="sun">' + icon('moon') + '</span><span class="moon">' + icon('sun') + '</span></button></div>' +
      '<nav class="side-nav" aria-label="Admin">' + nav + '</nav>' +
      '<div class="side-foot"><a class="btn btn-line btn-block" href="../">' + esc(t('site')) + '</a>' + langSel('side-lang') + '<button class="link-btn" id="logout" type="button">' + esc(t('logout')) + '</button></div></aside>' +
      '<main class="main"><div id="view" class="view"></div></main></div>' +
      '<div class="sheet" id="sheet" aria-hidden="true"><div class="sheet-in" role="dialog" aria-modal="true" aria-labelledby="sheet-h"></div></div><div class="toast" id="toast" role="status" aria-live="polite"></div>';
    bindLang();
    var tb = $('.theme-btn');
    var setTB = function () { var n = document.documentElement.getAttribute('data-theme') === 'night'; tb.setAttribute('aria-label', t(n ? 'to_day' : 'to_night')); };
    setTB();
    tb.addEventListener('click', function () {
      var n = document.documentElement.getAttribute('data-theme') === 'night' ? 'day' : 'night';
      document.documentElement.setAttribute('data-theme', n); try { localStorage.setItem('rc-theme', n); } catch (e) {} setTB(); setMeta();
    });
    $('#logout').addEventListener('click', function () { try { sessionStorage.removeItem('rc-admin'); } catch (e) {} login(); });
    $('#sheet').addEventListener('click', function (e) { if (e.target.id === 'sheet') closeSheet(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('#sheet') && $('#sheet').classList.contains('open')) closeSheet(); });
    window.addEventListener('hashchange', function () { var v = location.hash.slice(1); if ($('#sheet').classList.contains('open')) closeSheet(); if (VIEWS.indexOf(v) > -1) { view = v; render(); } });
    render();
  }

  function toast(msg) { var el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('on'); }, 2200); }
  function head(title, actions) { return '<header class="v-head"><h1>' + esc(title) + '</h1><div class="v-act">' + (actions || '') + '</div></header>'; }

  function render() {
    S = R.load();
    $$('.side-nav a').forEach(function (a) { if (a.dataset.v === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var v = $('#view');
    ({ dash: vDash, cal: vCal, book: vBook, cars: vCars, prices: vPrices, cust: vCust, fin: vFin, set: vSet })[view](v);
    v.focus && v.setAttribute('tabindex', '-1');
  }

  function live(b) { return b.status !== 'cancelled'; }
  function inMonth(s, y, m) { var d = R.parse(s); return d && d.getFullYear() === y && d.getMonth() === m; }
  function sameDay(s, d) { var x = R.parse(s); return x && x.getFullYear() === d.getFullYear() && x.getMonth() === d.getMonth() && x.getDate() === d.getDate(); }

  function vDash(v) {
    var n = new Date(), y = n.getFullYear(), m = n.getMonth(), td = today(), tm = R.addDays(td, 1);
    var rev = S.bookings.filter(function (b) { return live(b) && inMonth(b.pd, y, m); }).reduce(function (a, b) { return a + b.total; }, 0);
    var out = S.bookings.filter(function (b) { return b.status === 'out'; }).length;
    var nw = S.bookings.filter(function (b) { return b.status === 'new'; });
    var due = S.bookings.filter(function (b) { return b.status === 'new' || b.status === 'confirmed'; }).reduce(function (a, b) { return a + Math.max(0, b.total - b.paid); }, 0);
    var kp = function (label, val, sub) { return '<div class="kpi"><span>' + esc(label) + '</span><b>' + val + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>'; };
    var activeCars = S.cars.filter(function (c) { return c.active !== false; }).length;
    var list = function (arr, key) {
      if (!arr.length) return '<p class="muted">' + esc(t('none')) + '</p>';
      return '<ul class="mini-list">' + arr.map(function (b) {
        var d = R.parse(b[key]);
        return '<li><button type="button" data-b="' + b.id + '"><b>' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + '</b><span>' + esc(carName(b.car)) + '<small>' + esc(cust(b.customer).name) + ', ' + esc(locName(key === 'pd' ? b.pl : b.rl)) + '</small></span>' + pill(b.status) + '</button></li>';
      }).join('') + '</ul>';
    };
    var day = function (d, label) {
      var p = S.bookings.filter(function (b) { return live(b) && sameDay(b.pd, d); }).sort(function (a, b) { return a.pd < b.pd ? -1 : 1; });
      var r = S.bookings.filter(function (b) { return live(b) && sameDay(b.rd, d); }).sort(function (a, b) { return a.rd < b.rd ? -1 : 1; });
      return '<section class="card"><h2>' + esc(label) + ', ' + esc(fd(d, { weekday: 'long', day: 'numeric', month: 'long' })) + '</h2><div class="two"><div><h3>' + esc(t('pickups')) + ' (' + p.length + ')</h3>' + list(p, 'pd') + '</div><div><h3>' + esc(t('returns')) + ' (' + r.length + ')</h3>' + list(r, 'rd') + '</div></div></section>';
    };
    var months = [];
    for (var i = 5; i >= 0; i--) { var dd = new Date(y, m - i, 1); months.push([dd.getFullYear(), dd.getMonth()]); }
    var revs = months.map(function (x) { return S.bookings.filter(function (b) { return live(b) && inMonth(b.pd, x[0], x[1]); }).reduce(function (a, b) { return a + b.total; }, 0); });
    v.innerHTML = head(t('nav_dash')) +
      '<div class="kpis">' + kp(t('k_rev'), M(rev), esc(monthName(m))) + kp(t('k_out'), out + ' / ' + activeCars) + kp(t('k_new'), String(nw.length)) + kp(t('k_due'), M(due)) + '</div>' +
      (nw.length ? '<section class="card"><h2>' + esc(t('new_list')) + '</h2><ul class="rows">' + nw.map(function (b) {
        return '<li><button type="button" class="row-main" data-b="' + b.id + '"><b>' + esc(cust(b.customer).name) + '</b><span>' + esc(carName(b.car)) + ', ' + esc(fdt(b.pd)) + ' – ' + esc(fdt(b.rd)) + '</span><span>' + M(b.total) + '</span></button><button type="button" class="btn btn-sea" data-ok="' + b.id + '">' + esc(t('confirm')) + '</button></li>';
      }).join('') + '</ul></section>' : '') +
      day(td, t('today')) + day(tm, t('tomorrow')) +
      '<section class="card"><h2>' + esc(t('rev6')) + '</h2>' + bars(months.map(function (x) { return monthName(x[1], 'short'); }), [revs]) + '</section>' +
      '<p class="muted small">' + esc(t('install')) + '</p>';
    $$('[data-b]', v).forEach(function (b) { b.addEventListener('click', function () { editBooking(b.dataset.b); }); });
    $$('[data-ok]', v).forEach(function (b) { b.addEventListener('click', function () { var k = findB(b.dataset.ok); k.status = 'confirmed'; save(); toast(t('saved')); render(); }); });
  }

  function bars(labels, series, legend) {
    var max = 1; series.forEach(function (x) { x.forEach(function (y) { if (y > max) max = y; }); });
    var desc = labels.map(function (l, i) { return l + ': ' + series.map(function (x) { return M(x[i]); }).join(' / '); }).join(', ');
    var out = '<div class="hbars' + (series.length > 1 ? ' multi' : '') + '" role="img" aria-label="' + esc(desc) + '">' + labels.map(function (l, i) {
      return '<div class="hb-col">' + (series.length === 1 ? '<span class="hb-v">' + esc(M(series[0][i])) + '</span>' : '') + '<span class="hb-track">' +
        series.map(function (x, k) { return '<i class="b' + k + '" style="height:' + Math.max(x[i] ? 2 : 0, Math.round(100 * x[i] / max)) + '%" title="' + esc(M(x[i])) + '"></i>'; }).join('') +
        '</span><span class="hb-l">' + esc(l) + '</span></div>';
    }).join('') + '</div>';
    if (legend) out += '<p class="legend">' + legend.map(function (l, k) { return '<span><i class="b' + k + '"></i>' + esc(l) + '</span>'; }).join('') + '</p>';
    return out;
  }

  var calStart = R.addDays(today(), -2);
  function vCal(v) {
    var span = window.innerWidth < 700 ? 10 : 21, colW = window.innerWidth < 700 ? 40 : 46;
    var end = R.addDays(calStart, span), td = today();
    var days = []; for (var i = 0; i < span; i++) days.push(R.addDays(calStart, i));
    var hdr = days.map(function (d) {
      var we = d.getDay() === 0 || d.getDay() === 6, it = d.getTime() === td.getTime();
      return '<div class="c-day' + (we ? ' we' : '') + (it ? ' now' : '') + '"><small>' + esc(fd(d, { weekday: 'short' })) + '</small><b>' + d.getDate() + '</b></div>';
    }).join('');
    var rows = S.cars.map(function (c) {
      var items = S.bookings.filter(function (b) { return b.car === c.id && b.status !== 'cancelled'; }).map(function (b) {
        var a = R.parse(b.pd), z = R.parse(b.rd);
        if (z <= calStart || a >= end) return '';
        var l = Math.max(0, (a - calStart) / 864e5), r = Math.min(span, (z - calStart) / 864e5);
        return '<button type="button" class="bk st-' + b.status + '" style="left:' + (l * colW).toFixed(1) + 'px;width:' + Math.max(18, (r - l) * colW - 2).toFixed(1) + 'px" data-b="' + b.id + '" title="' + esc(cust(b.customer).name + ', ' + fdt(b.pd) + ' – ' + fdt(b.rd)) + '"><span>' + esc(cust(b.customer).name) + '</span></button>';
      }).join('');
      var blocks = (S.blocks || []).filter(function (x) { return x.car === c.id; }).map(function (x) {
        var a = R.parse(x.from), z = R.addDays(R.parse(x.to), 1);
        if (z <= calStart || a >= end) return '';
        var l = Math.max(0, (a - calStart) / 864e5), r = Math.min(span, (z - calStart) / 864e5);
        return '<span class="bk blk" style="left:' + (l * colW).toFixed(1) + 'px;width:' + ((r - l) * colW - 2).toFixed(1) + 'px"><span>' + esc(x.note || t('block')) + '</span></span>';
      }).join('');
      return '<div class="c-row"><div class="c-car"><b>' + esc(c.name) + '</b><small>' + esc(c.plate || t('c_' + c.cls)) + '</small></div><div class="c-track" data-car="' + c.id + '" style="width:' + (span * colW) + 'px">' + blocks + items + '</div></div>';
    }).join('');
    var lg = STAT.slice(0, 4).map(function (s) { return '<span><i class="st-' + s + '"></i>' + esc(t('st_' + s)) + '</span>'; }).join('') + '<span><i class="blk"></i>' + esc(t('block')) + '</span>';
    v.innerHTML = head(t('nav_cal'), '<button class="btn btn-line" type="button" id="c-prev" aria-label="' + esc(t('prev')) + '">' + icon('back') + '</button><button class="btn btn-line" type="button" id="c-today">' + esc(t('today')) + '</button><button class="btn btn-line" type="button" id="c-next" aria-label="' + esc(t('next')) + '">' + icon('fwd') + '</button><button class="btn btn-sun" type="button" id="c-new">' + icon('plus') + esc(t('new_booking')) + '</button>') +
      '<p class="muted">' + esc((fd(calStart, { day: 'numeric', month: 'long' }) + ' – ' + fd(R.addDays(end, -1), { day: 'numeric', month: 'long', year: 'numeric' })).replace(/\.$/, '')) + '. ' + esc(t('cal_hint')) + '</p>' +
      '<div class="cal" style="--cw:' + colW + 'px"><div class="c-row c-hdr"><div class="c-car"></div><div class="c-days">' + hdr + '</div></div>' + rows + '</div><p class="legend">' + lg + '</p>';
    $('#c-prev').addEventListener('click', function () { calStart = R.addDays(calStart, -7); render(); });
    $('#c-next').addEventListener('click', function () { calStart = R.addDays(calStart, 7); render(); });
    $('#c-today').addEventListener('click', function () { calStart = R.addDays(today(), -2); render(); });
    $('#c-new').addEventListener('click', function () { editBooking(null); });
    $$('.bk[data-b]', v).forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); editBooking(b.dataset.b); }); });
    $$('.c-track', v).forEach(function (tr) {
      tr.addEventListener('click', function (e) {
        if (e.target !== tr) return;
        var x = e.offsetX, d = R.addDays(calStart, Math.floor(x / colW));
        var a = new Date(d); a.setHours(10, 0); var z = R.addDays(a, 3);
        editBooking(null, { car: tr.dataset.car, pd: R.isoDT(a), rd: R.isoDT(z) });
      });
    });
  }

  function findB(id) { for (var i = 0; i < S.bookings.length; i++) if (S.bookings[i].id === id) return S.bookings[i]; return null; }
  var bFilter = { st: '', q: '', n: 40 };
  function vBook(v) {
    var chips = [''].concat(STAT).map(function (s) {
      var n = s ? S.bookings.filter(function (b) { return b.status === s; }).length : S.bookings.length;
      return '<button type="button" class="chip" data-st="' + s + '" aria-pressed="' + (bFilter.st === s) + '">' + esc(s ? t('st_' + s) : t('all')) + ' <small>' + n + '</small></button>';
    }).join('');
    v.innerHTML = head(t('nav_book'), '<button class="btn btn-sun" type="button" id="b-new">' + icon('plus') + esc(t('new_booking')) + '</button>') +
      '<div class="toolbar"><label class="search-inp">' + icon('search') + '<span class="sr">' + esc(t('search')) + '</span><input type="search" id="b-q" placeholder="' + esc(t('search')) + '" value="' + esc(bFilter.q) + '"></label></div>' +
      '<div class="chips">' + chips + '</div><div id="b-list"></div>';
    var draw = function () {
      var q = bFilter.q.toLowerCase();
      var list = S.bookings.filter(function (b) {
        if (bFilter.st && b.status !== bFilter.st) return false;
        if (!q) return true;
        var c = cust(b.customer);
        return (c.name + ' ' + c.phone + ' ' + b.code + ' ' + carName(b.car)).toLowerCase().indexOf(q) > -1;
      }).sort(function (a, b) { return a.pd < b.pd ? 1 : -1; });
      var td = today();
      list.sort(function (a, b) {
        var fa = R.parse(a.rd) >= td ? 0 : 1, fb = R.parse(b.rd) >= td ? 0 : 1;
        if (fa !== fb) return fa - fb;
        return fa === 0 ? (a.pd < b.pd ? -1 : 1) : (a.pd < b.pd ? 1 : -1);
      });
      $('#b-list').innerHTML = '<div class="table-wrap"><table class="tbl rows-m tb-book"><thead><tr><th>' + esc(t('col_code')) + '</th><th>' + esc(t('col_cust')) + '</th><th>' + esc(t('col_car')) + '</th><th>' + esc(t('col_dates')) + '</th><th class="num">' + esc(t('col_total')) + '</th><th class="num">' + esc(t('col_left')) + '</th><th>' + esc(t('col_status')) + '</th></tr></thead><tbody>' +
        list.slice(0, bFilter.n).map(function (b) {
          var left = b.status === 'cancelled' ? 0 : b.total - b.paid;
          return '<tr data-b="' + b.id + '" tabindex="0"><td class="code">' + esc(b.code) + '</td><td><b>' + esc(cust(b.customer).name) + '</b><small>' + esc(t('src_' + b.source)) + '</small></td><td>' + esc(carName(b.car)) + '</td><td>' + esc(fdt(b.pd)) + '<small>' + esc(fdt(b.rd)) + '</small></td><td class="num">' + M(b.total) + '</td><td class="num' + (left > 0 ? ' due' : '') + '">' + (left > 0 ? M(left) : '—') + '</td><td>' + pill(b.status) + '</td></tr>';
        }).join('') + '</tbody></table></div>' + (list.length > bFilter.n ? '<button type="button" class="btn btn-line more-btn" id="b-more">' + esc(t('more', { n: list.length - bFilter.n })) + '</button>' : '');
      var mb = $('#b-more'); if (mb) mb.addEventListener('click', function () { bFilter.n += 40; draw(); });
      $$('#b-list tr[data-b]').forEach(function (r) {
        r.addEventListener('click', function () { editBooking(r.dataset.b); });
        r.addEventListener('keydown', function (e) { if (e.key === 'Enter') editBooking(r.dataset.b); });
      });
    };
    draw();
    $('#b-q').addEventListener('input', function () { bFilter.q = this.value; bFilter.n = 40; draw(); });
    $$('.chips .chip', v).forEach(function (c) { c.addEventListener('click', function () { bFilter.st = c.dataset.st; bFilter.n = 40; vBook(v); }); });
    $('#b-new').addEventListener('click', function () { editBooking(null); });
  }

  function openSheet(html, onReady) {
    var sh = $('#sheet'), inn = $('.sheet-in', sh);
    inn.innerHTML = html; sh.classList.add('open'); sh.setAttribute('aria-hidden', 'false');
    openSheet._last = document.activeElement;
    var f = $('input,select,button', inn); if (f) f.focus();
    if (onReady) onReady(inn);
  }
  function closeSheet() { var sh = $('#sheet'); sh.classList.remove('open'); sh.setAttribute('aria-hidden', 'true'); if (openSheet._last && openSheet._last.focus) openSheet._last.focus(); }
  function fld(label, inner, cls) { return '<label class="fld' + (cls ? ' ' + cls : '') + '"><span>' + esc(label) + '</span>' + inner + '</label>'; }
  function opts(list, val) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }

  function editBooking(id, preset) {
    var b = id ? JSON.parse(JSON.stringify(findB(id))) : Object.assign({ id: '', code: '', car: S.cars[0].id, customer: '', pd: R.isoDT(R.addDays(today(), 1)).slice(0, 11) + '10:00', rd: R.isoDT(R.addDays(today(), 4)).slice(0, 11) + '10:00',
      pl: 'tgd', rl: 'tgd', full: false, seats: [0, 0, 0], driver: false, green: false, payFull: false, total: 0, paid: 0, status: 'confirmed', source: 'wa', note: '', flight: '' }, preset || {});
    if (!id) b.total = R.quote(S, b).total;
    var custs = Object.keys(S.customers).map(function (k) { return S.customers[k]; }).sort(function (a, c) { return a.name < c.name ? -1 : 1; });
    var locs = S.locations.map(function (l) { return [l.id, l.name[L === 'ru' ? 'ru' : (L === 'en' ? 'en' : 'me')]]; });
    var c = b.customer ? cust(b.customer) : null;
    var html = '<div class="sh-head"><h2 id="sheet-h">' + esc(id ? t('bk_h') + ' ' + b.code : t('bk_new_h')) + '</h2><button class="icon-btn" type="button" data-x aria-label="' + esc(t('close')) + '">' + icon('x') + '</button></div>' +
      '<form class="sh-body" id="bk-form" novalidate>' +
      (id ? '<div class="sh-actions">' + (b.status === 'new' ? '<button type="button" class="btn btn-sea" data-set="confirmed">' + esc(t('confirm')) + '</button>' : '') +
        (b.status === 'confirmed' || b.status === 'new' ? '<button type="button" class="btn btn-line" data-set="out">' + esc(t('act_out')) + '</button>' : '') +
        (b.status === 'out' ? '<button type="button" class="btn btn-line" data-set="returned">' + esc(t('act_ret')) + '</button>' : '') +
        (c && c.phone ? '<a class="btn btn-line" target="_blank" rel="noopener" id="wa-link">' + icon('wa') + esc(t('wa_send')) + '</a>' : '') + '</div>' : '') +
      '<div class="grid2">' +
      fld(t('f_car'), '<select name="car">' + opts(S.cars.map(function (x) { return [x.id, x.name]; }), b.car) + '</select>', 'span2') +
      fld(t('f_cust'), '<select name="customer"><option value="">' + esc(t('new_cust')) + '</option>' + opts(custs.map(function (x) { return [x.id, x.name + (x.phone ? ', ' + x.phone : '')]; }), b.customer) + '</select>', 'span2') +
      '<div class="new-cust span2 grid2"' + (b.customer ? ' hidden' : '') + '>' + fld(t('f_name'), '<input name="cname" autocomplete="off">') + fld(t('f_phone'), '<input name="cphone" type="tel" autocomplete="off">') + '</div>' +
      fld(t('f_pd'), '<input name="pd" type="datetime-local" value="' + esc(b.pd) + '">') + fld(t('f_rd'), '<input name="rd" type="datetime-local" value="' + esc(b.rd) + '">') +
      fld(t('f_pl'), '<select name="pl">' + opts(locs, b.pl) + '</select>') + fld(t('f_rl'), '<select name="rl">' + opts(locs, b.rl) + '</select>') +
      '</div><p class="warn" id="busy-w"></p>' +
      '<div class="checks"><label class="check"><input type="checkbox" name="full"' + (b.full ? ' checked' : '') + '> ' + esc(t('f_full')) + '</label>' +
      '<label class="check"><input type="checkbox" name="driver"' + (b.driver ? ' checked' : '') + '> ' + esc(t('f_driver')) + '</label>' +
      '<label class="check"><input type="checkbox" name="green"' + (b.green ? ' checked' : '') + '> ' + esc(t('f_green')) + '</label>' +
      fld(t('f_seats'), '<input name="seats" type="number" min="0" max="3" value="' + (b.seats[0] + b.seats[1] + b.seats[2]) + '">', 'small-fld') + '</div>' +
      '<div class="grid2">' + fld(t('f_total'), '<input name="total" type="number" min="0" step="1" value="' + b.total + '">') + fld(t('f_paid'), '<input name="paid" type="number" min="0" step="1" value="' + b.paid + '">') + '</div>' +
      '<p class="muted small"><span id="calc"></span> <button type="button" class="link-btn" id="use-calc">' + esc(t('use_price')) + '</button></p>' +
      '<div class="grid2">' + fld(t('f_status'), '<select name="status">' + opts(STAT.map(function (s) { return [s, t('st_' + s)]; }), b.status) + '</select>') +
      fld(t('f_source'), '<select name="source">' + opts(['web', 'wa', 'phone', 'walk'].map(function (s) { return [s, t('src_' + s)]; }), b.source) + '</select>') +
      fld(t('f_flight'), '<input name="flight" value="' + esc(b.flight) + '">') + fld(t('f_email'), '<input name="email" type="email" value="' + esc(b.email || (c && c.email) || '') + '">') + '</div>' +
      fld(t('f_note'), '<textarea name="note" rows="3">' + esc(b.note) + '</textarea>') +
      '<p class="warn" id="need-w"></p>' +
      '<div class="sh-foot"><button class="btn btn-sun" type="submit">' + esc(t('save')) + '</button><button class="btn btn-line" type="button" data-x>' + esc(t('close')) + '</button>' + (id ? '<button class="link-btn danger" type="button" id="del">' + esc(t('del')) + '</button>' : '') + '</div></form>';
    openSheet(html, function (inn) {
      var f = $('#bk-form', inn);
      var read = function () {
        var s = +f.seats.value || 0;
        return { car: f.car.value, pd: f.pd.value, rd: f.rd.value, pl: f.pl.value, rl: f.rl.value, full: f.full.checked, driver: f.driver.checked, green: f.green.checked, seats: [0, Math.min(3, s), 0], payFull: false };
      };
      var upd = function () {
        var x = read(), q = R.quote(S, x);
        $('#calc', inn).textContent = q.days ? t('recalc', { sum: M(q.total) }) + ', ' + daysTxt(q.days) : '';
        $('#busy-w', inn).textContent = q.days && R.busy(S, x.car, x.pd, x.rd, b.id) ? t('busy_warn') : '';
        return q;
      };
      upd();
      ['car', 'pd', 'rd', 'pl', 'rl', 'full', 'driver', 'green', 'seats'].forEach(function (n) { f[n].addEventListener('change', upd); });
      f.customer.addEventListener('change', function () { $('.new-cust', inn).hidden = !!f.customer.value; });
      $('#use-calc', inn).addEventListener('click', function () { f.total.value = upd().total; });
      $$('[data-x]', inn).forEach(function (x) { x.addEventListener('click', closeSheet); });
      $$('[data-set]', inn).forEach(function (x) { x.addEventListener('click', function () { f.status.value = x.dataset.set; f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit')); }); });
      var wl = $('#wa-link', inn);
      if (wl) {
        var cc = cust(b.customer);
        wl.href = 'https://wa.me/' + cc.phone.replace(/\D/g, '') + '?text=' + encodeURIComponent(t('wa_text', { name: cc.name.split(' ')[0], code: b.code, car: carName(b.car), from: fdt(b.pd), to: fdt(b.rd), place: locName(b.pl), total: M(b.total), paid: M(b.paid) }));
      }
      var del = $('#del', inn);
      if (del) del.addEventListener('click', function () {
        if (!del.dataset.sure) { del.dataset.sure = '1'; del.textContent = t('reset_confirm'); return; }
        S.bookings = S.bookings.filter(function (k) { return k.id !== b.id; }); save(); closeSheet(); toast(t('saved')); render();
      });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var x = read();
        if (!x.car || !R.days(x.pd, x.rd) || (!f.customer.value && !f.cname.value.trim())) { $('#need-w', inn).textContent = t('err_need'); return; }
        var cid = f.customer.value;
        if (!cid) { cid = 'c' + Date.now(); S.customers[cid] = { id: cid, name: f.cname.value.trim(), phone: f.cphone.value.trim(), email: f.email.value.trim(), country: '', tag: '', note: '', created: R.iso(new Date()) }; }
        var rec = id ? findB(id) : { id: 'b' + Date.now(), code: R.code(), created: R.isoDT(new Date()) };
        Object.assign(rec, x, { customer: cid, total: Math.max(0, Math.round(+f.total.value || 0)), paid: Math.max(0, Math.round(+f.paid.value || 0)), status: f.status.value, source: f.source.value, flight: f.flight.value.trim(), note: f.note.value.trim(), email: f.email.value.trim() });
        if (!id) S.bookings.push(rec);
        save(); closeSheet(); toast(t('saved')); render();
      });
    });
  }

  function carState(c) {
    var now = new Date();
    var cur = S.bookings.filter(function (b) { return b.car === c.id && b.status !== 'cancelled' && R.parse(b.pd) <= now && R.parse(b.rd) > now; })[0];
    return cur ? t('rented_until', { d: fdt(cur.rd) }) : t('free');
  }
  function vCars(v) {
    var m = new Date().getMonth();
    v.innerHTML = head(t('nav_cars'), '<button class="btn btn-sun" type="button" id="car-new">' + icon('plus') + esc(t('add_car')) + '</button>') +
      '<div class="car-grid">' + S.cars.map(function (c) {
        var st = carState(c);
        return '<button type="button" class="car-tile' + (c.active === false ? ' off' : '') + '" data-c="' + c.id + '"><span class="ct-pic">' + (c.photo ? '<img src="' + esc(c.photo) + '" alt="" width="240" height="135">' : art(c)) + '</span>' +
          '<b>' + esc(c.name) + '</b><span class="muted">' + esc(t('c_' + c.cls)) + (c.plate ? ', ' + esc(c.plate) : '') + '</span>' +
          '<span class="ct-row"><span class="tag ' + (st === t('free') ? 'ok' : 'busy') + '">' + esc(c.active === false ? t('hidden') : st) + '</span><span>' + M(c.prices[m]) + ' <small>' + esc(t('per_day')) + '</small></span></span></button>';
      }).join('') + '</div>';
    $$('[data-c]', v).forEach(function (b) { b.addEventListener('click', function () { editCar(b.dataset.c); }); });
    $('#car-new').addEventListener('click', function () { editCar(null); });
  }
  function editCar(id) {
    var c = id ? R.carById(S, id) : { id: '', name: '', cls: 'economy', body: 'hatch', seats: 5, doors: 5, bags: 2, gear: 'M', fuel: 'p', color: '#9AA3A8', year: new Date().getFullYear(), prices: [25, 25, 26, 30, 35, 45, 57, 60, 44, 32, 25, 28], active: true, photo: '', purchase: 15000, bought: R.iso(new Date()), incomeBefore: 0, costsBefore: 0, plate: '' };
    var photo = c.photo || '';
    var html = '<div class="sh-head"><h2 id="sheet-h">' + esc(c.name || t('add_car')) + '</h2><button class="icon-btn" type="button" data-x aria-label="' + esc(t('close')) + '">' + icon('x') + '</button></div>' +
      '<form class="sh-body" id="car-form" novalidate><div class="car-prev" id="car-prev"></div>' +
      '<div class="photo-row"><label class="btn btn-line">' + icon('img') + esc(t('photo_btn')) + '<input type="file" accept="image/*" id="ph" class="sr"></label><button type="button" class="link-btn" id="ph-rm">' + esc(t('photo_rm')) + '</button></div><p class="warn" id="ph-w"></p>' +
      '<div class="grid2">' + fld(t('f_cname'), '<input name="name" value="' + esc(c.name) + '" required>', 'span2') +
      fld(t('f_cls'), '<select name="cls">' + opts(S.classes.map(function (k) { return [k, t('c_' + k)]; }), c.cls) + '</select>') +
      fld(t('f_body'), '<select name="body">' + opts(['city', 'hatch', 'sedan', 'wagon', 'suv', 'suv7', 'mpv', 'van'].map(function (k) { return [k, t('b_' + k)]; }), c.body) + '</select>') +
      fld(t('f_seats_n'), '<input name="seats" type="number" min="2" max="9" value="' + c.seats + '">') + fld(t('f_bags'), '<input name="bags" type="number" min="0" max="9" value="' + c.bags + '">') +
      fld(t('f_gear'), '<select name="gear">' + opts([['M', t('g_M')], ['A', t('g_A')]], c.gear) + '</select>') + fld(t('f_fuel'), '<select name="fuel">' + opts([['p', t('fu_p')], ['d', t('fu_d')], ['h', t('fu_h')]], c.fuel) + '</select>') +
      fld(t('f_color'), '<input name="color" type="color" value="' + esc(c.color) + '">') + fld(t('f_year'), '<input name="year" type="number" min="2000" max="2030" value="' + c.year + '">') +
      fld(t('f_plate'), '<input name="plate" value="' + esc(c.plate || '') + '" placeholder="PG AB123">') + fld(t('f_bought'), '<input name="bought" type="date" value="' + esc(c.bought || '') + '">') +
      fld(t('f_purchase'), '<input name="purchase" type="number" min="0" value="' + (c.purchase || 0) + '">') + fld(t('f_inc0'), '<input name="incomeBefore" type="number" min="0" value="' + (c.incomeBefore || 0) + '">') +
      fld(t('f_cost0'), '<input name="costsBefore" type="number" min="0" value="' + (c.costsBefore || 0) + '">') + '</div>' +
      '<label class="check"><input type="checkbox" name="active"' + (c.active !== false ? ' checked' : '') + '> ' + esc(t('f_active')) + '</label>' +
      '<div class="sh-foot"><button class="btn btn-sun" type="submit">' + esc(t('save')) + '</button><button class="btn btn-line" type="button" data-x>' + esc(t('close')) + '</button>' + (id ? '<button class="link-btn danger" type="button" id="del">' + esc(t('del')) + '</button>' : '') + '</div></form>';
    openSheet(html, function (inn) {
      var f = $('#car-form', inn);
      var prev = function () {
        var tmp = { name: f.name.value || ' ', body: f.body.value, color: f.color.value };
        $('#car-prev', inn).innerHTML = photo ? '<img src="' + esc(photo) + '" alt="" width="480" height="270">' : art(tmp);
      };
      prev();
      ['body', 'color', 'name'].forEach(function (n) { f[n].addEventListener('input', prev); });
      $('#ph', inn).addEventListener('change', function () {
        var file = this.files && this.files[0]; if (!file) return;
        var img = new Image(), rd = new FileReader();
        rd.onload = function () {
          img.onload = function () {
            var w = Math.min(900, img.width), h = Math.round(img.height * w / img.width), cv = document.createElement('canvas');
            cv.width = w; cv.height = h; cv.getContext('2d').drawImage(img, 0, 0, w, h);
            var data = cv.toDataURL('image/jpeg', 0.78);
            if (data.length > 450000) { $('#ph-w', inn).textContent = t('photo_big'); return; }
            $('#ph-w', inn).textContent = ''; photo = data; prev();
          };
          img.src = rd.result;
        };
        rd.readAsDataURL(file);
      });
      $('#ph-rm', inn).addEventListener('click', function () { photo = ''; prev(); });
      $$('[data-x]', inn).forEach(function (x) { x.addEventListener('click', closeSheet); });
      var del = $('#del', inn);
      if (del) del.addEventListener('click', function () {
        if (!del.dataset.sure) { del.dataset.sure = '1'; del.textContent = t('reset_confirm'); return; }
        S.cars = S.cars.filter(function (k) { return k.id !== id; }); save(); closeSheet(); render();
      });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!f.name.value.trim()) { f.name.focus(); return; }
        var rec = id ? R.carById(S, id) : Object.assign({}, c, { id: f.name.value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36).slice(-3) });
        Object.assign(rec, { name: f.name.value.trim(), cls: f.cls.value, body: f.body.value, seats: +f.seats.value, bags: +f.bags.value, gear: f.gear.value, fuel: f.fuel.value, color: f.color.value,
          year: +f.year.value, plate: f.plate.value.trim(), bought: f.bought.value, purchase: +f.purchase.value || 0, incomeBefore: +f.incomeBefore.value || 0, costsBefore: +f.costsBefore.value || 0, active: f.active.checked, photo: photo });
        if (!id) S.cars.push(rec);
        try { localStorage.setItem(R.KEY, JSON.stringify(S)); } catch (er) { rec.photo = c.photo || ''; S = R.load(); $('#ph-w', inn).textContent = t('photo_big'); return; }
        closeSheet(); toast(t('saved')); render();
      });
    });
  }

  var pState = { m: new Date().getMonth(), cls: '', pct: 10 };
  function vPrices(v) {
    var months = []; for (var i = 0; i < 12; i++) months.push(i);
    var cm = new Date().getMonth();
    var tbl = '<div class="table-wrap prices-wrap"><table class="tbl prices"><thead><tr><th class="stick">' + esc(t('col_car')) + '</th>' + months.map(function (m) { return '<th class="num' + (m === cm ? ' cur' : '') + '">' + esc(monthName(m, 'short')) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      S.cars.map(function (c) { return '<tr><th class="stick" scope="row">' + esc(c.name) + '<small>' + esc(t('c_' + c.cls)) + '</small></th>' + months.map(function (m) { return '<td class="' + (m === cm ? 'cur' : '') + '"><input type="number" min="1" step="1" inputmode="numeric" data-car="' + c.id + '" data-m="' + m + '" value="' + c.prices[m] + '" aria-label="' + esc(c.name + ', ' + monthName(m)) + '"></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    var st = S.settings;
    var num = function (key, val, label) { return fld(label, '<input type="number" min="0" step="1" data-set="' + key + '" value="' + val + '">'); };
    var tiers = st.tiers.map(function (tr, i) { return fld(t('tier_row', { n: tr[0] }), '<input type="number" step="1" data-tier="' + i + '" value="' + Math.round((tr[1] - 1) * 100) + '"><em>%</em>', 'pct'); }).join('');
    v.innerHTML = head(t('nav_prices')) + '<p class="muted">' + esc(t('prices_lead')) + '</p>' +
      '<section class="card"><h2>' + esc(t('bulk_h')) + '</h2><div class="bulk">' + fld(t('bulk_month'), '<select id="bk-m">' + opts(months.map(function (m) { return [m, monthName(m)]; }), pState.m) + '</select>') +
      fld(t('bulk_cls'), '<select id="bk-c"><option value="">' + esc(t('all')) + '</option>' + opts(S.classes.map(function (k) { return [k, t('c_' + k)]; }), pState.cls) + '</select>') +
      fld(t('bulk_pct'), '<input id="bk-p" type="number" step="1" value="' + pState.pct + '">') + '<button class="btn btn-sea" type="button" id="bk-go">' + esc(t('bulk_apply')) + '</button></div></section>' +
      '<section class="card flush">' + tbl + '</section>' +
      '<div class="cards2"><section class="card"><h2>' + esc(t('tiers_h')) + '</h2><div class="grid2">' + tiers + '</div></section>' +
      '<section class="card"><h2>' + esc(t('extras_h')) + '</h2><div class="grid2">' + num('seatDay', st.seatDay, t('seat_day')) + num('seatMax', st.seatMax, t('seat_max')) + num('driverDay', st.driverDay, t('driver_day')) + num('driverMax', st.driverMax, t('driver_max')) + num('nightFee', st.nightFee, t('night_fee')) + num('greenCard', st.greenCard, t('green_fee')) + '</div></section>' +
      '<section class="card"><h2>' + esc(t('dep_h')) + '</h2><table class="tbl mini"><thead><tr><th>' + esc(t('f_cls')) + '</th><th>' + esc(t('dep')) + ', €</th><th>' + esc(t('fullins')) + ', €</th></tr></thead><tbody>' +
      S.classes.map(function (k) { return '<tr><td>' + esc(t('c_' + k)) + '</td><td><input type="number" min="0" data-dep="' + k + '" value="' + S.deposit[k] + '" aria-label="' + esc(t('dep') + ', ' + t('c_' + k)) + '"></td><td><input type="number" min="0" data-fi="' + k + '" value="' + S.fullIns[k] + '" aria-label="' + esc(t('fullins') + ', ' + t('c_' + k)) + '"></td></tr>'; }).join('') + '</tbody></table></section>' +
      '<section class="card"><h2>' + esc(t('loc_h')) + '</h2><table class="tbl mini"><tbody>' + S.locations.map(function (l) { return '<tr><td>' + esc(locName(l.id)) + '</td><td><input type="number" min="0" data-loc="' + l.id + '" value="' + l.fee + '" aria-label="' + esc(t('fee') + ', ' + locName(l.id)) + '"></td></tr>'; }).join('') + '</tbody></table></section></div>';
    var commit = function () { save(); toast(t('saved')); };
    $$('input[data-car]', v).forEach(function (i) { i.addEventListener('change', function () { var c = R.carById(S, i.dataset.car); var n = Math.max(1, Math.round(+i.value || 1)); c.prices[+i.dataset.m] = n; i.value = n; commit(); }); });
    $$('input[data-set]', v).forEach(function (i) { i.addEventListener('change', function () { S.settings[i.dataset.set] = Math.max(0, Math.round(+i.value || 0)); commit(); }); });
    $$('input[data-tier]', v).forEach(function (i) { i.addEventListener('change', function () { S.settings.tiers[+i.dataset.tier][1] = 1 + (Math.round(+i.value || 0)) / 100; commit(); }); });
    $$('input[data-dep]', v).forEach(function (i) { i.addEventListener('change', function () { S.deposit[i.dataset.dep] = Math.max(0, Math.round(+i.value || 0)); commit(); }); });
    $$('input[data-fi]', v).forEach(function (i) { i.addEventListener('change', function () { S.fullIns[i.dataset.fi] = Math.max(0, Math.round(+i.value || 0)); commit(); }); });
    $$('input[data-loc]', v).forEach(function (i) { i.addEventListener('change', function () { R.locById(S, i.dataset.loc).fee = Math.max(0, Math.round(+i.value || 0)); commit(); }); });
    $('#bk-go').addEventListener('click', function () {
      pState = { m: +$('#bk-m').value, cls: $('#bk-c').value, pct: +$('#bk-p').value || 0 };
      var n = 0;
      S.cars.forEach(function (c) { if (pState.cls && c.cls !== pState.cls) return; c.prices[pState.m] = Math.max(1, Math.round(c.prices[pState.m] * (1 + pState.pct / 100))); n++; });
      save(); render(); toast(t('bulk_done', { n: n }));
    });
  }

  var cFilter = { q: '', tag: '' };
  function custStats() {
    var st = {};
    S.bookings.forEach(function (b) {
      if (b.status === 'cancelled') return;
      var s = st[b.customer] || (st[b.customer] = { n: 0, sum: 0, last: '' });
      s.n++; s.sum += b.total; if (b.pd > s.last) s.last = b.pd;
    });
    return st;
  }
  function vCust(v) {
    var stats = custStats();
    var tags = ['', 'regular', 'vip', 'bad'];
    v.innerHTML = head(t('nav_cust')) + '<div class="toolbar"><label class="search-inp">' + icon('search') + '<span class="sr">' + esc(t('cust_search')) + '</span><input type="search" id="c-q" placeholder="' + esc(t('cust_search')) + '" value="' + esc(cFilter.q) + '"></label></div>' +
      '<div class="chips">' + tags.map(function (g) { return '<button type="button" class="chip" data-tag="' + g + '" aria-pressed="' + (cFilter.tag === g) + '">' + esc(g ? t('tag_' + g) : t('all')) + '</button>'; }).join('') + '</div><div id="c-list"></div>';
    var draw = function () {
      var q = cFilter.q.toLowerCase();
      var list = Object.keys(S.customers).map(function (k) { return S.customers[k]; }).filter(function (c) {
        return (!cFilter.tag || c.tag === cFilter.tag) && (!q || (c.name + ' ' + c.phone).toLowerCase().indexOf(q) > -1);
      }).sort(function (a, b) { return ((stats[b.id] || {}).sum || 0) - ((stats[a.id] || {}).sum || 0); });
      $('#c-list').innerHTML = '<div class="table-wrap"><table class="tbl rows-m tb-cust"><thead><tr><th>' + esc(t('col_cust')) + '</th><th>' + esc(t('f_phone')) + '</th><th class="num">' + esc(t('col_rentals')) + '</th><th class="num">' + esc(t('col_spent')) + '</th><th>' + esc(t('col_last')) + '</th></tr></thead><tbody>' +
        list.map(function (c) { var s = stats[c.id] || { n: 0, sum: 0, last: '' };
          return '<tr data-c="' + c.id + '" tabindex="0"><td><b>' + esc(c.name) + '</b>' + (c.tag ? ' <span class="tag t-' + c.tag + '">' + esc(t('tag_' + c.tag)) + '</span>' : '') + '<small>' + esc(c.country || '') + '</small></td><td>' + esc(c.phone) + '</td><td class="num" data-l="' + esc(t('col_rentals')) + ': ">' + s.n + '</td><td class="num">' + M(s.sum) + '</td><td>' + esc(s.last ? fd(R.parse(s.last), { day: 'numeric', month: 'short', year: 'numeric' }) : '—') + '</td></tr>'; }).join('') + '</tbody></table></div>';
      $$('#c-list tr[data-c]').forEach(function (r) { r.addEventListener('click', function () { editCust(r.dataset.c); }); r.addEventListener('keydown', function (e) { if (e.key === 'Enter') editCust(r.dataset.c); }); });
    };
    draw();
    $('#c-q').addEventListener('input', function () { cFilter.q = this.value; draw(); });
    $$('.chip[data-tag]', v).forEach(function (c) { c.addEventListener('click', function () { cFilter.tag = c.dataset.tag; vCust(v); }); });
  }
  function editCust(id) {
    var c = S.customers[id];
    var hist = S.bookings.filter(function (b) { return b.customer === id; }).sort(function (a, b) { return a.pd < b.pd ? 1 : -1; });
    var html = '<div class="sh-head"><h2 id="sheet-h">' + esc(c.name) + '</h2><button class="icon-btn" type="button" data-x aria-label="' + esc(t('close')) + '">' + icon('x') + '</button></div>' +
      '<form class="sh-body" id="cu-form" novalidate><div class="grid2">' + fld(t('f_name'), '<input name="name" value="' + esc(c.name) + '">', 'span2') + fld(t('f_phone'), '<input name="phone" type="tel" value="' + esc(c.phone) + '">') +
      fld(t('f_email'), '<input name="email" type="email" value="' + esc(c.email) + '">') + fld(t('country'), '<input name="country" value="' + esc(c.country) + '">') +
      fld('Status', '<select name="tag">' + opts(['', 'regular', 'vip', 'bad'].map(function (g) { return [g, t('tag_' + g)]; }), c.tag) + '</select>') + '</div>' +
      fld(t('f_note'), '<textarea name="note" rows="3">' + esc(c.note) + '</textarea>') +
      (c.phone ? '<a class="btn btn-line" target="_blank" rel="noopener" href="https://wa.me/' + c.phone.replace(/\D/g, '') + '">' + icon('wa') + 'WhatsApp</a>' : '') +
      '<h3>' + esc(t('history')) + '</h3><ul class="mini-list">' + hist.map(function (b) { return '<li><button type="button" data-b="' + b.id + '"><b>' + esc(b.code) + '</b><span>' + esc(carName(b.car)) + '<small>' + esc(fdt(b.pd)) + ' – ' + esc(fdt(b.rd)) + ', ' + M(b.total) + '</small></span>' + pill(b.status) + '</button></li>'; }).join('') + '</ul>' +
      '<div class="sh-foot"><button class="btn btn-sun" type="submit">' + esc(t('save')) + '</button><button class="btn btn-line" type="button" data-x>' + esc(t('close')) + '</button></div></form>';
    openSheet(html, function (inn) {
      var f = $('#cu-form', inn);
      $$('[data-x]', inn).forEach(function (x) { x.addEventListener('click', closeSheet); });
      $$('[data-b]', inn).forEach(function (x) { x.addEventListener('click', function () { editBooking(x.dataset.b); }); });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        Object.assign(c, { name: f.name.value.trim() || c.name, phone: f.phone.value.trim(), email: f.email.value.trim(), country: f.country.value.trim(), tag: f.tag.value, note: f.note.value.trim() });
        save(); closeSheet(); toast(t('saved')); render();
      });
    });
  }

  var fPer = 'month';
  function period() {
    var n = new Date(), y = n.getFullYear(), m = n.getMonth();
    if (fPer === 'month') return [new Date(y, m, 1), new Date(y, m + 1, 1)];
    if (fPer === 'prev') return [new Date(y, m - 1, 1), new Date(y, m, 1)];
    if (fPer === '3m') return [new Date(y, m - 2, 1), new Date(y, m + 1, 1)];
    return [new Date(2000, 0, 1), new Date(2100, 0, 1)];
  }
  function vFin(v) {
    var p = period(), all = fPer === 'all';
    var inP = function (s) { var d = R.parse(s); return d >= p[0] && d < p[1]; };
    var nowM = new Date();
    var rows = S.cars.map(function (c) {
      var inc = S.bookings.filter(function (b) { return b.car === c.id && live(b) && inP(b.pd); }).reduce(function (a, b) { return a + b.total; }, 0);
      var cost = S.costs.filter(function (k) { return k.car === c.id && inP(k.date); }).reduce(function (a, k) { return a + k.amount; }, 0);
      if (all) { inc += c.incomeBefore || 0; cost += c.costsBefore || 0; }
      var bought = R.parse(c.bought || '') || nowM, months = Math.max(1, (nowM.getFullYear() - bought.getFullYear()) * 12 + nowM.getMonth() - bought.getMonth());
      var lifeInc = (c.incomeBefore || 0) + S.bookings.filter(function (b) { return b.car === c.id && live(b) && R.parse(b.pd) <= nowM; }).reduce(function (a, b) { return a + b.total; }, 0);
      var lifeCost = (c.costsBefore || 0) + S.costs.filter(function (k) { return k.car === c.id; }).reduce(function (a, k) { return a + k.amount; }, 0);
      var net = lifeInc - lifeCost, pct = c.purchase ? Math.round(100 * net / c.purchase) : 0;
      var perM = net / months, left = perM > 0 ? Math.ceil((c.purchase - net) / perM) : null;
      return { c: c, inc: inc, cost: cost, prof: inc - cost, pct: pct, left: left };
    });
    var tot = rows.reduce(function (a, r) { a.inc += r.inc; a.cost += r.cost; return a; }, { inc: 0, cost: 0 });
    var y = nowM.getFullYear(), m = nowM.getMonth(), months = [];
    for (var i = 5; i >= 0; i--) { var dd = new Date(y, m - i, 1); months.push([dd.getFullYear(), dd.getMonth()]); }
    var incS = months.map(function (x) { return S.bookings.filter(function (b) { return live(b) && inMonth(b.pd, x[0], x[1]); }).reduce(function (a, b) { return a + b.total; }, 0); });
    var cosS = months.map(function (x) { return S.costs.filter(function (k) { return inMonth(k.date, x[0], x[1]); }).reduce(function (a, k) { return a + k.amount; }, 0); });
    var pers = [['month', t('p_month')], ['prev', t('p_prev')], ['3m', t('p_3m')], ['all', t('p_all')]];
    rows.sort(function (a, b) { return b.prof - a.prof; });
    var recent = S.costs.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 8);
    v.innerHTML = head(t('nav_fin'), '<button class="btn btn-sun" type="button" id="cost-new">' + icon('plus') + esc(t('add_cost')) + '</button>') + '<p class="muted">' + esc(t('fin_lead')) + '</p>' +
      '<div class="chips">' + pers.map(function (x) { return '<button type="button" class="chip" data-p="' + x[0] + '" aria-pressed="' + (fPer === x[0]) + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>' +
      '<div class="kpis">' + '<div class="kpi"><span>' + esc(t('income')) + '</span><b>' + M(tot.inc) + '</b></div><div class="kpi"><span>' + esc(t('costs')) + '</span><b>' + M(tot.cost) + '</b></div><div class="kpi"><span>' + esc(t('profit')) + '</span><b>' + M(tot.inc - tot.cost) + '</b></div></div>' +
      '<section class="card flush"><div class="table-wrap"><table class="tbl rows-m tb-fin"><thead><tr><th>' + esc(t('col_car')) + '</th><th class="num">' + esc(t('income')) + '</th><th class="num">' + esc(t('costs')) + '</th><th class="num">' + esc(t('profit')) + '</th><th>' + esc(t('payback')) + '</th></tr></thead><tbody>' +
      rows.map(function (r) {
        var pc = Math.max(0, Math.min(100, r.pct));
        return '<tr><td><b>' + esc(r.c.name) + '</b><small>' + M(r.c.purchase || 0) + '</small></td><td class="num" data-l="' + esc(t('income')) + ': ">' + M(r.inc) + '</td><td class="num" data-l="' + esc(t('costs')) + ': ">' + M(r.cost) + '</td><td class="num' + (r.prof < 0 ? ' due' : '') + '">' + M(r.prof) + '</td>' +
          '<td><div class="pay"><span class="pay-bar"><i style="width:' + pc + '%"></i></span><span>' + r.pct + '%' + (r.pct >= 100 ? ', ' + esc(t('paid_off')) : (r.left ? ', ' + esc(t('months_left', { n: r.left })) : '')) + '</span></div></td></tr>';
      }).join('') + '</tbody><tfoot><tr><th>' + esc(t('total')) + '</th><th class="num">' + M(tot.inc) + '</th><th class="num">' + M(tot.cost) + '</th><th class="num">' + M(tot.inc - tot.cost) + '</th><th></th></tr></tfoot></table></div></section>' +
      '<div class="cards2"><section class="card"><h2>' + esc(t('fin_chart')) + '</h2>' + bars(months.map(function (x) { return monthName(x[1], 'short'); }), [incS, cosS], [t('income'), t('costs')]) + '</section>' +
      '<section class="card"><h2>' + esc(t('recent_costs')) + '</h2><ul class="mini-list">' + recent.map(function (k) { return '<li><span class="ml-row"><b>' + esc(fd(R.parse(k.date))) + '</b><span>' + esc(carName(k.car)) + '<small>' + esc(t('cat_' + k.cat)) + (k.note ? ', ' + esc(k.note) : '') + '</small></span><b>' + M(k.amount) + '</b></span></li>'; }).join('') + '</ul></section></div>';
    $$('.chip[data-p]', v).forEach(function (c) { c.addEventListener('click', function () { fPer = c.dataset.p; render(); }); });
    $('#cost-new').addEventListener('click', addCost);
  }
  function addCost() {
    var cats = ['fuel', 'service', 'tyres', 'insurance', 'wash', 'repair', 'other'];
    var html = '<div class="sh-head"><h2 id="sheet-h">' + esc(t('add_cost')) + '</h2><button class="icon-btn" type="button" data-x aria-label="' + esc(t('close')) + '">' + icon('x') + '</button></div>' +
      '<form class="sh-body" id="co-form" novalidate><div class="grid2">' + fld(t('f_car'), '<select name="car">' + opts(S.cars.map(function (x) { return [x.id, x.name]; }), S.cars[0].id) + '</select>', 'span2') +
      fld(t('cost_cat'), '<select name="cat">' + opts(cats.map(function (k) { return [k, t('cat_' + k)]; }), 'service') + '</select>') + fld(t('date'), '<input name="date" type="date" value="' + R.iso(new Date()) + '">') +
      fld(t('amount'), '<input name="amount" type="number" min="1" step="1" required>') + fld(t('f_note'), '<input name="note">') + '</div><p class="warn" id="co-w"></p>' +
      '<div class="sh-foot"><button class="btn btn-sun" type="submit">' + esc(t('save')) + '</button><button class="btn btn-line" type="button" data-x>' + esc(t('close')) + '</button></div></form>';
    openSheet(html, function (inn) {
      var f = $('#co-form', inn);
      $$('[data-x]', inn).forEach(function (x) { x.addEventListener('click', closeSheet); });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var a = Math.round(+f.amount.value || 0); if (a <= 0) { f.amount.focus(); return; }
        S.costs.push({ id: 'k' + Date.now(), car: f.car.value, date: f.date.value, cat: f.cat.value, amount: a, note: f.note.value.trim() });
        save(); closeSheet(); toast(t('saved')); render();
      });
    });
  }

  function vSet(v) {
    var st = S.settings;
    var inp = function (key, label, type) { return fld(label, '<input data-k="' + key + '" type="' + (type || 'text') + '" value="' + esc(st[key]) + '">'); };
    v.innerHTML = head(t('nav_set')) + '<div class="cards2"><section class="card"><h2>' + esc(t('set_company')) + '</h2><div class="grid2">' + inp('company', t('f_company')) + inp('phone', t('f_cphone'), 'tel') + inp('wa', t('f_wa'), 'tel') + inp('email', t('f_cemail'), 'email') + inp('hours', t('f_hours')) + '</div></section>' +
      '<section class="card"><h2>' + esc(t('set_rules')) + '</h2><div class="grid2">' + inp('prepay', t('f_prepay'), 'number') + inp('minDays', t('f_min'), 'number') + inp('freeCancelHours', t('f_cancel'), 'number') + inp('age', t('f_age'), 'number') + inp('licenceYears', t('f_lic'), 'number') + '</div></section>' +
      '<section class="card"><h2>' + esc(t('set_data')) + '</h2><p class="muted">' + esc(t('demo_note')) + '</p><button class="btn btn-line" type="button" id="reset">' + esc(t('reset')) + '</button></section></div>';
    $$('input[data-k]', v).forEach(function (i) {
      i.addEventListener('change', function () {
        var k = i.dataset.k; S.settings[k] = i.type === 'number' ? Math.max(0, Math.round(+i.value || 0)) : i.value.trim();
        if (k === 'wa') S.settings.wa = S.settings.wa.replace(/\D/g, '');
        save(); toast(t('saved'));
      });
    });
    var rb = $('#reset');
    rb.addEventListener('click', function () {
      if (!rb.dataset.sure) { rb.dataset.sure = '1'; rb.textContent = t('reset_confirm'); return; }
      S = R.reset(); toast(t('saved')); render();
    });
  }

  var authed = false;
  try { authed = sessionStorage.getItem('rc-admin') === '1'; } catch (e) {}
  if (authed) shell(); else login();
})();
