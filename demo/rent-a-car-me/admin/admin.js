(function () {
  var R = window.RC, AT = window.AT;
  var L = 'me';
  try { L = localStorage.getItem('rc-admin-lang') || 'me'; } catch (e) {}
  if (!AT[L]) L = 'me';
  var D = AT[L];
  var LOCALE = { me: 'sr-Latn-ME', en: 'en-GB', ru: 'ru-RU' }[L];
  var S = R.load();
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.btn,.icon-btn,.fab,.chip,.ai-fab,.chat-send'); if (!b) return;
    var r = b.getBoundingClientRect();
    b.style.setProperty('--rx', (e.clientX - r.left) + 'px'); b.style.setProperty('--ry', (e.clientY - r.top) + 'px');
    b.classList.remove('rip'); void b.offsetWidth; b.classList.add('rip');
  });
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
  var carName = function (id) { var c = R.carById(S, id); return c ? c.name + (c.plate ? ', ' + c.plate : '') : id; };
  var cust = function (id) { return S.customers[id] || { name: '?', phone: '' }; };
  var locName = function (id) { var l = R.locById(S, id); return l ? (l.name[L === 'ru' ? 'ru' : (L === 'en' ? 'en' : 'me')]) : ''; };
  var STAT = ['new', 'confirmed', 'out', 'returned', 'cancelled'];
  var art = function (c) { return R.carArt(c, ' ').replace('role="img" aria-label=" "', 'aria-hidden="true"'); };
  var pill = function (s) { return '<span class="pill st-' + s + '">' + esc(t('st_' + s)) + '</span>'; };
  var VIEWS = ['dash', 'cal', 'book', 'cars', 'mon', 'prices', 'cust', 'loy', 'ai', 'fin', 'set'];
  var NAVI = { dash: 'grid', cal: 'cal', book: 'list', cars: 'car', mon: 'repeat', prices: 'tag', cust: 'users', loy: 'gift', ai: 'chat', fin: 'chart', set: 'cog' };
  var PL = L === 'en' ? 'en' : 'ru';
  var forms = function (n, f) { return R.plural(n, f, PL); };
  var monTxt = function (n) { return n + ' ' + forms(n, D.mon_forms); };
  var dayDiff = function (s) { var d = R.parse(s); if (!d) return null; d = new Date(d); d.setHours(0, 0, 0, 0); return Math.round((d - today()) / 864e5); };
  var lvName = function (i) { return t('lv_' + (R.LEVELS[i] || 'start')); };
  var waHref = function (phone, text) { return 'https://wa.me/' + String(phone || '').replace(/\D/g, '') + (text ? '?text=' + encodeURIComponent(text) : ''); };
  var EQK = ['cp', 'aa', 'nav', 'cam', 'pdc', 'cc', 'awd', 'isofix', 'abs'];
  var view = (location.hash || '#dash').slice(1);
  var pendC = /^c=([A-Za-z0-9-]{2,20})$/.exec(view);
  if (pendC) view = 'cust';
  if (VIEWS.indexOf(view) < 0) view = 'dash';

  document.documentElement.lang = { me: 'sr-Latn-ME', en: 'en', ru: 'ru' }[L];
  var app = $('#app');
  var bar = $('.demo-bar'); if (bar) bar.textContent = t('demo_note');
  var setMeta = function () { var m = $('meta[name=theme-color]'); if (m) m.setAttribute('content', document.documentElement.getAttribute('data-theme') === 'night' ? '#09141E' : '#F5F7F4'); };
  setMeta();

  function login() {
    app.innerHTML = '<div class="login"><div class="login-card"><svg class="brand-mark" viewBox="0 0 40 40" aria-hidden="true"><use href="#brand"/></svg><h1>' + esc(t('login_h')) + '</h1><p>' + esc(t('login_p')) + '</p>' +
      '<button class="btn btn-sun btn-block" id="go">' + esc(t('login_btn')) + '</button>' + langSel('login-lang') + '</div></div>';
    $('#go').addEventListener('click', function () { try { sessionStorage.setItem('rc-admin', '1'); localStorage.setItem('rc-admin-dev', '1'); } catch (e) {} shell(); });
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
    $('#logout').addEventListener('click', function () { try { sessionStorage.removeItem('rc-admin'); sessionStorage.removeItem('rc-ai-log'); localStorage.removeItem('rc-admin-dev'); } catch (e) {} aiHide(); var fb = $('#ai-fab'), pn = $('#ai-pan'); if (fb) fb.remove(); if (pn) pn.remove(); login(); });
    $('#sheet').addEventListener('click', function (e) { if (e.target.id === 'sheet') closeSheet(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('#sheet') && $('#sheet').classList.contains('open')) closeSheet(); });
    window.addEventListener('hashchange', function () {
      var v = location.hash.slice(1), pc = /^c=([A-Za-z0-9-]{2,20})$/.exec(v);
      if ($('#sheet').classList.contains('open')) closeSheet();
      if (pc) { view = 'cust'; render(); openByCode(pc[1]); return; }
      if (VIEWS.indexOf(v) > -1) { view = v; render(); }
    });
    render();
    aiMount();
    if (pendC) openByCode(pendC[1]);
  }
  function openByCode(code) {
    var c = R.byCode(S, code);
    try { history.replaceState(null, '', '#cust'); } catch (e) {}
    if (c) editCust(c.id); else toast(t('scan_none'));
  }

  function toast(msg) { var el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('on'); }, 2200); }
  function head(title, actions) { return '<header class="v-head"><h1>' + esc(title) + '</h1><div class="v-act">' + (actions || '') + '</div></header>'; }

  function render() {
    var ctp = $('#cal-tip'); if (ctp) ctp.hidden = true;
    S = R.load();
    $$('.side-nav a').forEach(function (a) { if (a.dataset.v === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var v = $('#view');
    ({ dash: vDash, cal: vCal, book: vBook, cars: vCars, mon: vMon, prices: vPrices, cust: vCust, loy: vLoy, ai: vAi, fin: vFin, set: vSet })[view](v);
    autoSort(v);
    v.focus && v.setAttribute('tabindex', '-1');
  }

  function live(b) { return b.status !== 'cancelled'; }
  function inMonth(s, y, m) { var d = R.parse(s); return d && d.getFullYear() === y && d.getMonth() === m; }
  function sameDay(s, d) { var x = R.parse(s); return x && x.getFullYear() === d.getFullYear() && x.getMonth() === d.getMonth() && x.getDate() === d.getDate(); }

  var SORT = {};
  function sCmp(x, y) {
    if (typeof x === 'number' && typeof y === 'number') return x - y;
    return String(x == null ? '' : x).localeCompare(String(y == null ? '' : y), LOCALE, { numeric: true, sensitivity: 'base' });
  }
  function sorted(tb, list, get) {
    var o = SORT[tb]; if (!o || !get[o.i]) return list;
    var f = get[o.i];
    return list.slice().sort(function (a, b) { return o.d * sCmp(f(a), f(b)); });
  }
  function sIcon(dir) { return icon(dir > 0 ? 'sort-up' : (dir < 0 ? 'sort-dn' : 'sort')); }
  function sTh(tb, i, label, cls) {
    var o = SORT[tb], dir = o && o.i === i ? o.d : 0;
    return '<th' + (cls ? ' class="' + cls + '"' : '') + ' aria-sort="' + (dir > 0 ? 'ascending' : (dir < 0 ? 'descending' : 'none')) + '"><button type="button" class="th-s' + (dir ? ' on' : '') + '" data-st="' + tb + '" data-si="' + i + '">' + esc(label) + sIcon(dir) + '</button></th>';
  }
  function sSel(tb, labels) {
    var o = SORT[tb], cur = o ? o.i + ':' + o.d : '';
    return '<label class="sort-m"><span>' + esc(t('sort_by')) + '</span><select data-sm="' + tb + '"><option value="">' + esc(t('sort_def')) + '</option>' + labels.map(function (l, i) {
      return l ? '<option value="' + i + ':1"' + (cur === i + ':1' ? ' selected' : '') + '>' + esc(l + ', ' + t('sort_up')) + '</option><option value="' + i + ':-1"' + (cur === i + ':-1' ? ' selected' : '') + '>' + esc(l + ', ' + t('sort_dn')) + '</option>' : '';
    }).join('') + '</select></label>';
  }
  function sSet(tb, i, num) { var o = SORT[tb]; SORT[tb] = { i: i, d: o && o.i === i ? -o.d : (num ? -1 : 1) }; }
  function bindSort(root, redraw) {
    $$('[data-st]', root).forEach(function (b) {
      b.addEventListener('click', function () { var tb = b.dataset.st, i = +b.dataset.si; sSet(tb, i, b.parentNode.classList.contains('num')); redraw(); var nb = $('[data-st="' + tb + '"][data-si="' + i + '"]'); if (nb) nb.focus(); });
    });
    $$('[data-sm]', root).forEach(function (sel) {
      sel.addEventListener('change', function () { var x = sel.value.split(':'), tb = sel.dataset.sm; if (x[0] === '') delete SORT[tb]; else SORT[tb] = { i: +x[0], d: +x[1] }; redraw(); var ns = $('[data-sm="' + tb + '"]'); if (ns) ns.focus(); });
    });
  }
  function cellVal(td) {
    if (!td) return '';
    if (td.dataset.s != null) { var ns = +td.dataset.s; return td.dataset.s !== '' && !isNaN(ns) ? ns : td.dataset.s; }
    var inp = $('input,select', td);
    if (inp) { if (inp.type === 'checkbox') return inp.checked ? 1 : 0; var x = parseFloat(inp.value); return isNaN(x) ? inp.value : x; }
    var tx = Array.prototype.map.call(td.childNodes, function (n) { return n.nodeName === 'SMALL' ? '' : n.textContent; }).join('').trim();
    if (/\d/.test(tx) && /^[−\-–]?\s*€?\s*[\d.,\s  ]+\s*(€|%)?$/.test(tx)) {
      var neg = /^[−\-–]/.test(tx), raw = tx.replace(/[^\d.,]/g, '');
      raw = L === 'en' ? raw.replace(/,/g, '') : raw.replace(/\./g, '').replace(',', '.');
      var v = parseFloat(raw); if (!isNaN(v)) return neg ? -v : v;
    }
    return tx === '—' ? '' : tx;
  }
  function autoSort(root) {
    $$('table.tbl', root).forEach(function (tbl, ti) {
      if ($('.th-s', tbl) || tbl.hasAttribute('data-ns')) return;
      var body = tbl.tBodies[0]; if (!tbl.tHead || !body || body.rows.length < 2) return;
      var tb = tbl.getAttribute('data-key') || (view + ti), ths = $$('thead th', tbl);
      var labels = ths.map(function (th) { return th.textContent.trim(); });
      var apply = function () {
        var o = SORT[tb];
        ths.forEach(function (th, i) {
          if (!labels[i]) return;
          var dir = o && o.i === i ? o.d : 0;
          th.setAttribute('aria-sort', dir > 0 ? 'ascending' : (dir < 0 ? 'descending' : 'none'));
          th.innerHTML = '<button type="button" class="th-s' + (dir ? ' on' : '') + '" data-si="' + i + '">' + esc(labels[i]) + sIcon(dir) + '</button>';
        });
        if (o) {
          var rows = Array.prototype.slice.call(body.rows), pin = rows.filter(function (r) { return r.classList.contains('gen'); });
          rows.filter(function (r) { return !r.classList.contains('gen'); }).sort(function (a, b) { return o.d * sCmp(cellVal(a.cells[o.i]), cellVal(b.cells[o.i])); }).concat(pin).forEach(function (r) { body.appendChild(r); });
        }
        var sm = tbl.parentNode.previousElementSibling;
        if (sm && sm.classList.contains('sort-m')) { var sel = $('select', sm); sel.value = o ? o.i + ':' + o.d : ''; }
      };
      if (tbl.classList.contains('rows-m') && tbl.parentNode.classList.contains('table-wrap')) {
        var w = document.createElement('div'); w.innerHTML = sSel(tb, labels);
        var sm = w.firstChild; tbl.parentNode.parentNode.insertBefore(sm, tbl.parentNode);
        $('select', sm).addEventListener('change', function () { var x = this.value.split(':'); if (x[0] === '') delete SORT[tb]; else SORT[tb] = { i: +x[0], d: +x[1] }; apply(); });
      }
      $('thead', tbl).addEventListener('click', function (e) {
        var b = e.target.closest('.th-s'); if (!b) return;
        var i = +b.dataset.si; sSet(tb, i, ths[i].classList.contains('num')); apply();
        var nb = $('.th-s[data-si="' + i + '"]', tbl); if (nb) nb.focus();
      });
      apply();
    });
  }

  function effTag(c, st) { if (c.tag === 'none') return ''; return c.tag || (st && st.n >= (S.settings.regN || 3) ? 'regular' : ''); }
  function custLine(c, st) {
    st = st || { n: 0, sum: 0, last: '' };
    return [c.phone, c.email, t('crm_rent', { n: st.n }), st.sum ? M(st.sum) : '', st.last ? t('crm_last', { d: fd(R.parse(st.last), { day: 'numeric', month: 'short', year: 'numeric' }) }) : ''].filter(Boolean).join(', ');
  }
  var crmQ = '';
  function crmBox() {
    return '<section class="crm-s" role="search" aria-label="' + esc(t('crm_label')) + '"><label class="search-inp crm-inp">' + icon('search') + '<span class="sr">' + esc(t('crm_label')) + '</span><input type="search" id="crm-q" autocomplete="off" placeholder="' + esc(t('crm_ph')) + '" value="' + esc(crmQ) + '"></label><div id="crm-r" aria-live="polite"></div></section>';
  }
  function qDate(q) {
    var m = /^(\d{1,2})[.\/](\d{1,2})(?:[.\/](\d{2,4}))?\.?$/.exec(q), d;
    if (m) { var y = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : new Date().getFullYear(); d = new Date(y, +m[2] - 1, +m[1]); return d.getMonth() === +m[2] - 1 ? d : null; }
    m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(q);
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function crmFind(q) {
    q = q.trim();
    var lq = q.toLowerCase(), dg = q.replace(/\D/g, ''), pl = lq.replace(/[^a-z0-9]/g, ''), dt = qDate(q), r = { c: [], b: [], car: [], dt: dt }, isNo = /^#\d{1,6}$/.test(q);
    if (q.length < 2) return r;
    if (!dt) {
      for (var k in S.customers) {
        var c = S.customers[k];
        if (isNo ? lq === '#' + c.no : ((c.name + ' ' + (c.email || '') + ' ' + (c.code || '')).toLowerCase().indexOf(lq) > -1 || (dg.length >= 3 && c.phone.replace(/\D/g, '').indexOf(dg) > -1) || (c.no && q === String(c.no)))) r.c.push(c);
      }
      if (!isNo) r.car = S.cars.filter(function (c) { return c.name.toLowerCase().indexOf(lq) > -1 || (pl.length >= 3 && (c.plate || '').toLowerCase().replace(/[^a-z0-9]/g, '').indexOf(pl) > -1); });
    }
    var cids = {}, carIds = {};
    r.c.forEach(function (c) { cids[c.id] = 1; }); r.car.forEach(function (c) { carIds[c.id] = 1; });
    r.b = S.bookings.filter(function (b) {
      if (dt) { var a = R.parse(b.pd), z = R.parse(b.rd), a0 = new Date(a); a0.setHours(0, 0, 0, 0); return b.status !== 'cancelled' && a0 <= dt && z >= dt; }
      return (!isNo && b.code.toLowerCase().indexOf(lq) > -1) || cids[b.customer] || carIds[b.car];
    });
    var now = Date.now();
    r.b.sort(function (a, b) { return Math.abs(R.parse(a.pd) - now) - Math.abs(R.parse(b.pd) - now); });
    var st = custStats();
    r.c.sort(function (a, b) { return ((st[b.id] || {}).sum || 0) - ((st[a.id] || {}).sum || 0); });
    r.st = st;
    return r;
  }
  function crmHtml(q) {
    var r = crmFind(q), lim = 5;
    if (q.trim().length < 2) return '';
    if (!r.c.length && !r.b.length && !r.car.length) return '<p class="muted crm-none">' + esc(t('crm_none')) + '</p>';
    var grp = function (title, n, rows, all) { return '<div class="crm-g"><h3>' + esc(title) + ' <small>' + n + '</small></h3><ul class="crm-list">' + rows + '</ul>' + (all ? all : '') + '</div>'; };
    var out = '';
    if (r.c.length) out += grp(t('crm_c'), r.c.length, r.c.slice(0, lim).map(function (c) {
      var tg = effTag(c, r.st[c.id]);
      return '<li><button type="button" class="crm-row" data-oc="' + c.id + '"><span class="crm-top"><b>' + esc(c.name) + '</b><span class="code">#' + c.no + '</span>' + (tg ? '<span class="tag t-' + tg + '">' + esc(t('tag_' + tg)) + '</span>' : '') + '<span class="code">' + esc(c.code || '') + '</span></span><span class="crm-sub">' + esc(custLine(c, r.st[c.id])) + '</span></button></li>';
    }).join(''), r.c.length > lim ? '<button type="button" class="link-btn" data-all="cust">' + esc(t('crm_all_c', { n: r.c.length })) + '</button>' : '');
    if (r.b.length) out += grp(r.dt ? t('crm_b_on', { d: fd(r.dt, { day: 'numeric', month: 'long' }) }) : t('crm_b'), r.b.length, r.b.slice(0, lim).map(function (b) {
      var c = cust(b.customer), car = R.carById(S, b.car), left = b.status === 'cancelled' ? 0 : b.total - b.paid;
      return '<li><button type="button" class="crm-row" data-ob="' + b.id + '"><span class="crm-top"><b>' + esc(b.code) + '</b>' + pill(b.status) + '<b>' + esc(c.name) + '</b><span class="code">' + esc(c.phone) + '</span></span><span class="crm-sub">' +
        esc([(car ? car.name + (car.plate ? ' (' + car.plate + ')' : '') : b.car), fdt(b.pd) + ' – ' + fdt(b.rd), locName(b.pl), M(b.total) + (left > 0 ? ', ' + t('crm_left', { s: M(left) }) : ', ' + t('crm_paid'))].join(', ')) + '</span></button></li>';
    }).join(''), r.b.length > lim && !r.dt ? '<button type="button" class="link-btn" data-all="book">' + esc(t('crm_all_b', { n: r.b.length })) + '</button>' : (r.b.length > lim ? '<button type="button" class="link-btn" data-all="cal">' + esc(t('crm_all_cal')) + '</button>' : ''));
    if (r.car.length) out += grp(t('crm_cars'), r.car.length, r.car.slice(0, lim).map(function (c) {
      var x = carSt(c), stx = x.k === 'out' ? t('cf_out1') + ', ' + t('c_until', { d: fdt(x.until) }) : (x.k === 'svc' ? t('block') : (x.k === 'off' ? t('cf_off1') : t('free') + (x.next ? ', ' + t('c_booked', { d: fd(x.next) }) : '')));
      var curB = x.k === 'out' ? S.bookings.filter(function (b) { return b.car === c.id && b.status === 'out'; })[0] : null;
      return '<li><button type="button" class="crm-row" data-ocar="' + c.id + '"><span class="crm-top"><b>' + esc(c.name) + '</b>' + (c.plate ? '<span class="code">' + esc(c.plate) + '</span>' : '') + '</span><span class="crm-sub">' + esc([stx, curB ? cust(curB.customer).name : '', M(c.prices[new Date().getMonth()]) + ' ' + t('per_day')].filter(Boolean).join(', ')) + '</span></button></li>';
    }).join(''));
    return out;
  }
  function bindCrm(v) {
    var inp = $('#crm-q', v), box = $('#crm-r', v), tm = 0;
    var draw = function () {
      box.innerHTML = crmHtml(crmQ);
      $$('[data-oc]', box).forEach(function (b) { b.addEventListener('click', function () { editCust(b.dataset.oc); }); });
      $$('[data-ob]', box).forEach(function (b) { b.addEventListener('click', function () { editBooking(b.dataset.ob); }); });
      $$('[data-ocar]', box).forEach(function (b) { b.addEventListener('click', function () { editCar(b.dataset.ocar); }); });
      $$('[data-all]', box).forEach(function (b) {
        b.addEventListener('click', function () {
          if (b.dataset.all === 'cust') { cFilter.q = crmQ; cFilter.tag = ''; location.hash = '#cust'; }
          else if (b.dataset.all === 'book') { bFilter.q = crmQ; bFilter.st = ''; location.hash = '#book'; }
          else location.hash = '#cal';
        });
      });
    };
    inp.addEventListener('input', function () { crmQ = inp.value; clearTimeout(tm); tm = setTimeout(draw, 120); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Escape') { inp.value = ''; crmQ = ''; draw(); } if (e.key === 'Enter') { var f = $('.crm-row', box); if (f) f.click(); } });
    if (crmQ) draw();
  }

  function tipBind(card, title, rows) {
    var tip = $('.ch-tip', card), body = $('.ch-body', card), cur = null;
    if (!tip || !body) return;
    var hide = function () { tip.hidden = true; if (cur) cur.classList.remove('on'); cur = null; };
    var show = function (col) {
      var i = +col.dataset.i;
      tip.textContent = '';
      var h = document.createElement('b'); h.textContent = title(i); tip.appendChild(h);
      rows(i).forEach(function (x) {
        var p = document.createElement('p'), ic = document.createElement('i'), st = document.createElement('strong'), sp = document.createElement('span');
        ic.className = x[0]; st.textContent = x[1]; sp.textContent = x[2];
        if (x[3]) st.className = 'due';
        p.appendChild(ic); p.appendChild(st); p.appendChild(sp); tip.appendChild(p);
      });
      if (cur) cur.classList.remove('on');
      cur = col; col.classList.add('on'); tip.hidden = false;
      var br = body.getBoundingClientRect(), cr = col.getBoundingClientRect(), tw = tip.offsetWidth;
      var x = cr.right - br.left + 6;
      if (x + tw > br.width) x = cr.left - br.left - 6 - tw;
      if (x < 0) x = Math.max(0, Math.min(br.width - tw, cr.left - br.left + cr.width / 2 - tw / 2));
      tip.style.left = x + 'px'; tip.style.top = Math.max(0, cr.top - br.top) + 'px';
    };
    trend(card);
    $$('.ch-col', card).forEach(function (c) {
      c.addEventListener('pointerenter', function () { show(c); });
      c.addEventListener('pointerdown', function () { show(c); });
      c.addEventListener('focus', function () { show(c); });
      c.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hide(); });
      c.addEventListener('blur', hide);
    });
    document.addEventListener('pointerdown', function (e) { if (cur && !card.contains(e.target)) hide(); });
  }

  var MK_IC = { svc: 'wrench', reg: 'doc', tw: 'snow', ts: 'sun', fine: 'ticket' };
  function mmdd(x, y) { var q = String(x || '').split('-'); return new Date(y, (+q[0] || 1) - 1, +q[1] || 1); }
  function tySet() { return S.settings.tyres || { w: '11-15', s: '04-01', before: 7 }; }
  function tyreNeed(d) { var ty = tySet(), y = d.getFullYear(); return d >= mmdd(ty.w, y) || d < mmdd(ty.s, y) ? 'winter' : 'summer'; }
  function seasonFrom(need, d, next) {
    var ty = tySet(), y = d.getFullYear(), k = need === 'winter' ? ty.w : ty.s, x = mmdd(k, y);
    if (next) return x > d ? x : mmdd(k, y + 1);
    return x <= d ? x : mmdd(k, y - 1);
  }
  function carEvents(c, from, to) {
    var ev = [], ty = tySet();
    var add = function (k, d, x) { if (d && d >= from && d < to) ev.push({ k: k, d: d, c: c, f: x }); };
    add('svc', R.parse(c.svcNext)); add('reg', R.parse(c.regUntil));
    if (c.tyres && c.tyres !== 'all' && c.active !== false) for (var y = from.getFullYear(); y <= to.getFullYear(); y++) { if (c.tyres !== 'winter') add('tw', mmdd(ty.w, y)); if (c.tyres !== 'summer') add('ts', mmdd(ty.s, y)); }
    (S.fines || []).forEach(function (f) { if (f.car === c.id && !f.paid) add('fine', R.parse(f.due), f); });
    return ev;
  }
  function mtList() {
    var td = today(), out = [];
    S.cars.forEach(function (c) {
      if (c.active === false) return;
      if (c.svcNext && dayDiff(c.svcNext) <= 14) out.push({ k: 'svc', d: R.parse(c.svcNext), c: c });
      if (c.regUntil && dayDiff(c.regUntil) <= 30) out.push({ k: 'reg', d: R.parse(c.regUntil), c: c });
      if (c.tyres && c.tyres !== 'all') {
        var need = tyreNeed(td), soon = tyreNeed(R.addDays(td, tySet().before || 7));
        if (c.tyres !== need) out.push({ k: need === 'winter' ? 'tw' : 'ts', d: seasonFrom(need, td), c: c, need: need });
        else if (c.tyres !== soon) out.push({ k: soon === 'winter' ? 'tw' : 'ts', d: seasonFrom(soon, td, true), c: c, need: soon });
      }
    });
    (S.fines || []).forEach(function (f) { if (!f.paid && dayDiff(f.due) <= 7) out.push({ k: 'fine', d: R.parse(f.due), c: R.carById(S, f.car) || { id: f.car, name: f.car }, f: f }); });
    return out.sort(function (a, b) { return a.d - b.d; });
  }
  function mtTitle(x) { return x.k === 'fine' ? t('mt_fine', { s: M(x.f.amount) }) : t('mt_' + x.k); }
  function mtWhen(d) { var n = dayDiff(R.iso(d)); return n < 0 ? t('mt_late', { d: daysTxt(-n) }) : (n === 0 ? t('mt_d0') : (n === 1 ? t('mt_d1') : t('mt_dn', { d: daysTxt(n) }))); }
  function mtCard() {
    var list = mtList();
    return '<section class="card mt-card"><div class="card-h"><h2>' + icon('wrench') + esc(t('mt_h')) + ' (' + list.length + ')</h2><span class="mt-acts"><button type="button" class="link-btn" id="mt-fine">' + esc(t('fn_add')) + '</button><a class="link-btn" href="#set">' + esc(t('rem_set')) + '</a></span></div>' +
      (list.length ? '<ul class="mt-list' + (mtAll ? ' all' : '') + '" id="mt-list">' + list.map(function (x) {
        var late = dayDiff(R.iso(x.d)) < 0;
        var btn = x.k === 'tw' || x.k === 'ts' ? '<button type="button" class="btn btn-line btn-s" data-ty="' + esc(x.c.id) + '" data-need="' + x.need + '">' + esc(t('mt_done_ty')) + '</button>'
          : (x.k === 'fine' ? '<button type="button" class="btn btn-line btn-s" data-fine="' + esc(x.f.id) + '">' + esc(t('mt_open')) + '</button>' : '<button type="button" class="btn btn-line btn-s" data-mc="' + esc(x.c.id) + '">' + esc(t('mt_open')) + '</button>');
        return '<li><span class="mt-ic mk-' + x.k + '">' + icon(MK_IC[x.k]) + '</span><span class="mt-t"><b>' + esc(mtTitle(x)) + '</b><small>' + esc(x.c.name + (x.c.plate ? ', ' + x.c.plate : '') + ', ' + fd(x.d) + (x.f ? ', ' + x.f.what : '')) + '</small></span>' +
          '<span class="tag ' + (late ? 't-bad' : 'busy') + '">' + esc(mtWhen(x.d)) + '</span>' + btn + '</li>';
      }).join('') + '</ul>' + (list.length > MT_N ? '<button type="button" class="btn btn-line btn-s mt-more" id="mt-more" aria-controls="mt-list" aria-expanded="' + mtAll + '">' + esc(mtAll ? t('mt_less') : t('mt_all', { n: list.length })) + '</button>' : '') : '<p class="muted">' + esc(t('mt_none')) + '</p>') + '</section>';
  }
  var MT_N = 5, mtAll = false;
  function bindMt(v) {
    var mf = $('#mt-fine', v); if (mf) mf.addEventListener('click', function () { editFine(null); });
    var mm = $('#mt-more', v); if (mm) mm.addEventListener('click', function () { mtAll = !mtAll; $('#mt-list', v).classList.toggle('all', mtAll); mm.setAttribute('aria-expanded', String(mtAll)); mm.textContent = mtAll ? t('mt_less') : t('mt_all', { n: $$('#mt-list li', v).length }); });
    $$('[data-ty]', v).forEach(function (b) { b.addEventListener('click', function () { var c = R.carById(S, b.dataset.ty); if (!c) return; c.tyres = b.dataset.need; save(); toast(t('saved')); render(); }); });
    $$('[data-mc]', v).forEach(function (b) { b.addEventListener('click', function () { editCar(b.dataset.mc, 'mt'); }); });
    $$('[data-fine]', v).forEach(function (b) { b.addEventListener('click', function () { editFine(b.dataset.fine); }); });
  }
  var FINE_TPL = {
    en: 'Hello {name}, we received a traffic fine for the {car} you rented: {date}, {what}, {amount}. Please contact us to settle it. {company}',
    me: 'Poštovani {name}, stigla nam je saobraćajna kazna za vozilo {car} koje ste iznajmili: {date}, {what}, {amount}. Molimo Vas da nas kontaktirate radi plaćanja. {company}',
    ru: 'Здравствуйте, {name}! Пришёл штраф за нарушение ПДД на машине {car}, которую вы арендовали: {date}, {what}, {amount}. Пожалуйста, свяжитесь с нами, чтобы его оплатить. {company}',
    de: 'Hallo {name}, wir haben ein Bußgeld für den von Ihnen gemieteten {car} erhalten: {date}, {what}, {amount}. Bitte melden Sie sich bei uns, um es zu begleichen. {company}'
  };
  function fineDriver(f) {
    var at = R.parse(f.at); if (!at) return null;
    return S.bookings.filter(function (b) { return b.car === f.car && b.status !== 'cancelled' && R.parse(b.pd) <= at && R.parse(b.rd) >= at; })[0] || null;
  }
  function fineMap() {
    var m = {};
    (S.fines || []).forEach(function (f) { var d = fineDriver(f); if (d) (m[d.id] = m[d.id] || []).push(f); });
    return m;
  }
  function bfItems(b, fm) {
    var out = [];
    if (b.fine) out.push({ amt: b.fineAmt || 0, paid: !!b.finePaid });
    ((fm || fineMap())[b.id] || []).forEach(function (f) { out.push({ amt: f.amount, paid: !!f.back }); });
    return out;
  }
  function bfChips(b, fm) {
    return (b.acc ? '<span class="bf-chip bf-acc">' + esc(t('bf_acc')) + '</span>' : '') + bfItems(b, fm).map(function (x) {
      return '<span class="bf-chip ' + (x.paid ? 'bf-ok' : 'bf-due') + '">' + esc(t(x.paid ? 'bf_chip_paid' : 'bf_chip_due', { s: M(x.amt) })) + '</span>';
    }).join('');
  }
  function syncBFine(b) {
    S.income = (S.income || []).filter(function (k) { return k.bfine !== b.id; });
    if (b.fine && b.finePaid && b.fineAmt > 0) {
      b.finePaidOn = b.finePaidOn || R.iso(today());
      S.income.push({ id: 'ib' + b.id, car: b.car, date: b.finePaidOn, cat: 'fine', amount: b.fineAmt, note: t('bf_inc', { code: b.code }), bfine: b.id });
    } else b.finePaidOn = '';
  }
  function bfControls(b, pre) {
    var ck = function (k, on, label) { return '<label class="check"><input type="checkbox" ' + (pre ? 'name="' + k + '"' : 'data-k="' + k + '"') + (on ? ' checked' : '') + '> ' + esc(label) + '</label>'; };
    return ck('acc', b.acc, t('bf_acc')) + ck('fine', b.fine, t('bf_fine')) +
      '<label class="bf-amt"' + (b.fine ? '' : ' hidden') + '><span>' + esc(t('bf_amt')) + '</span><input type="number" min="0" step="1" inputmode="numeric" ' + (pre ? 'name="fineAmt"' : 'data-k="fineAmt"') + ' value="' + (b.fineAmt || '') + '"></label>' +
      '<div class="bf-paid"' + (b.fine ? '' : ' hidden') + '>' + ck('finePaid', b.finePaid, t('bf_paid')) + '</div>';
  }
  function fineMsg(f, b) {
    var c = cust(b.customer), lg = R.custLang(c, b), at = R.parse(f.at);
    var o = { name: (c.name || '').split(' ')[0], car: carName(f.car), date: R.fmtDate(at, lg, { day: 'numeric', month: 'long' }) + ' ' + pad(at.getHours()) + ':' + pad(at.getMinutes()), what: f.what, amount: R.money(f.amount, lg === 'en' ? 'en' : 'me'), company: S.settings.company };
    return { lang: lg, text: (FINE_TPL[lg] || FINE_TPL.en).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }) };
  }
  function finesCard() {
    var fs = (S.fines || []).slice().sort(function (a, b) { return (a.paid ? 1 : 0) - (b.paid ? 1 : 0) || (a.due < b.due ? -1 : 1); });
    return '<section class="card"><div class="card-h"><h2>' + icon('ticket') + esc(t('fn_h')) + '</h2><button class="btn btn-line" type="button" id="fine-new">' + icon('plus') + esc(t('fn_add')) + '</button></div><p class="muted small">' + esc(t('fn_lead')) + '</p>' +
      (fs.length ? '<ul class="mini-list">' + fs.map(function (f) {
        var b = fineDriver(f), c = b ? cust(b.customer) : null, n = dayDiff(f.due);
        return '<li><button type="button" data-fine="' + esc(f.id) + '"><b>' + M(f.amount) + '</b><span>' + esc(carName(f.car)) + ', ' + esc(fdt(f.at)) + '<small>' + esc(f.what) + (c ? ', ' + esc(t('fn_driver_s', { name: c.name })) : '') + '</small></span>' +
          (f.paid ? '<span class="tag ok">' + esc(t('fn_paid')) + '</span>' : '<span class="tag ' + (n < 0 ? 't-bad' : 'busy') + '">' + esc(t('fn_due', { d: fd(R.parse(f.due)) })) + '</span>') + '</button></li>';
      }).join('') + '</ul>' : '<p class="muted">' + esc(t('none')) + '</p>') + '</section>';
  }
  function editFine(id) {
    S.fines = S.fines || [];
    var f = id ? S.fines.filter(function (x) { return x.id === id; })[0] : { car: S.cars[0].id, at: R.isoDT(new Date()).slice(0, 14) + '00', amount: '', what: '', due: R.iso(R.addDays(today(), 8)), paid: false, back: false };
    if (!f) return;
    var html = '<div class="sh-head"><h2 id="sheet-h">' + esc(id ? t('fn_edit') + ', ' + carName(f.car) : t('fn_add')) + '</h2><button class="icon-btn" type="button" data-x aria-label="' + esc(t('close')) + '">' + icon('x') + '</button></div>' +
      '<form class="sh-body" id="fn-form" novalidate><div class="grid2">' + fld(t('f_car'), '<select name="car">' + opts(S.cars.map(function (x) { return [x.id, x.name + (x.plate ? ', ' + x.plate : '')]; }), f.car) + '</select>', 'span2') +
      fld(t('fn_at'), '<input name="at" type="datetime-local" value="' + esc(f.at) + '">') + fld(t('fn_due_l'), '<input name="due" type="date" value="' + esc(f.due) + '">') +
      fld(t('amount'), '<input name="amount" type="number" min="1" step="1" inputmode="numeric" value="' + esc(f.amount) + '"><em>€</em>', 'pct') + fld(t('fn_what'), '<input name="what" value="' + esc(f.what) + '">') + '</div>' +
      '<div class="fn-drv" id="fn-drv" aria-live="polite"></div>' +
      '<label class="check"><input type="checkbox" name="paid"' + (f.paid ? ' checked' : '') + '> ' + esc(t('fn_paid_l')) + '</label><label class="check"><input type="checkbox" name="back"' + (f.back ? ' checked' : '') + '> ' + esc(t('fn_back_l')) + '</label><p class="warn" id="fn-w"></p>' +
      '<div class="sh-foot"><button class="btn btn-sun" type="submit">' + esc(t('save')) + '</button><button class="btn btn-line" type="button" data-x>' + esc(t('close')) + '</button>' + (id ? '<button class="link-btn danger" type="button" id="fn-del">' + esc(t('delete')) + '</button>' : '') + '</div></form>';
    openSheet(html, function (inn) {
      var fm = $('#fn-form', inn), box = $('#fn-drv', inn);
      var drv = function () {
        var tmp = { car: fm.car.value, at: fm.at.value, what: fm.what.value.trim() || '…', amount: Math.round(+fm.amount.value || 0) }, b = fineDriver(tmp);
        if (!b) { box.innerHTML = '<p class="muted small">' + esc(t('fn_nodrv')) + '</p>'; return; }
        var c = cust(b.customer), m = fineMsg(tmp, b);
        box.innerHTML = '<h3>' + esc(t('fn_driver')) + '</h3><p><b>' + esc(c.name) + '</b> <span class="code">#' + c.no + '</span>' + (c.phone ? ', ' + esc(c.phone) : '') + '<br><span class="muted small">' + esc(t('fn_by_b', { code: b.code, d: fdt(b.pd) + ' – ' + fdt(b.rd) })) + '</span></p>' +
          '<details><summary>' + esc(t('rem_msg', { lang: m.lang.toUpperCase() })) + '</summary><p class="rem-msg">' + esc(m.text) + '</p></details>' +
          (c.phone ? '<a class="btn btn-sea" target="_blank" rel="noopener" href="' + esc(waHref(c.phone, m.text)) + '">' + icon('wa') + esc(t('fn_wa', { lang: m.lang.toUpperCase() })) + '</a>' : '');
      };
      drv();
      ['car', 'at', 'what', 'amount'].forEach(function (n) { fm[n].addEventListener('change', drv); });
      $$('[data-x]', inn).forEach(function (x) { x.addEventListener('click', closeSheet); });
      var del = $('#fn-del', inn);
      if (del) del.addEventListener('click', function () {
        if (!del.dataset.sure) { del.dataset.sure = '1'; del.textContent = t('del_sure'); return; }
        S.fines = S.fines.filter(function (x) { return x.id !== id; }); save(); closeSheet(); toast(t('saved')); render();
      });
      fm.addEventListener('submit', function (e) {
        e.preventDefault();
        var a = Math.round(+fm.amount.value || 0);
        if (a <= 0 || !fm.what.value.trim()) { $('#fn-w', inn).textContent = t('fn_need'); return; }
        Object.assign(f, { car: fm.car.value, at: fm.at.value || f.at, due: fm.due.value || f.due, amount: a, what: fm.what.value.trim(), paid: fm.paid.checked, back: fm.back.checked });
        if (!id) { f.id = 'f' + Date.now(); S.fines.push(f); }
        var td = R.iso(new Date());
        S.costs = S.costs.filter(function (k) { return k.fine !== f.id; });
        S.income = (S.income || []).filter(function (k) { return k.fine !== f.id; });
        if (f.paid) S.costs.push({ id: 'kf' + f.id, car: f.car, date: f.paidOn || (f.paidOn = td), cat: 'fine', amount: a, note: f.what, fine: f.id });
        if (f.back) S.income.push({ id: 'if' + f.id, car: f.car, date: f.backOn || (f.backOn = td), cat: 'fine', amount: a, note: f.what, fine: f.id });
        save(); closeSheet(); toast(t('saved')); render();
      });
    });
  }
  function ddmm(x) { var q = String(x || '').split('-'); return q.length === 2 ? q[1] + '.' + q[0] : ''; }
  function tyreSet() {
    var ty = tySet();
    return '<section class="card"><h2>' + esc(t('ty_set_h')) + '</h2><div class="grid2">' + fld(t('ty_w_from'), '<input data-ty-set="w" value="' + ddmm(ty.w) + '" placeholder="15.11" inputmode="decimal">') + fld(t('ty_s_from'), '<input data-ty-set="s" value="' + ddmm(ty.s) + '" placeholder="01.04" inputmode="decimal">') +
      fld(t('ty_before'), '<input data-ty-set="before" type="number" min="0" max="30" value="' + (ty.before || 0) + '">') + '</div><p class="warn" id="ty-w"></p><p class="muted small">' + esc(t('ty_note')) + '</p></section>';
  }
  function bindTyreSet(v) {
    $$('[data-ty-set]', v).forEach(function (i) {
      i.addEventListener('change', function () {
        var ty = S.settings.tyres = tySet(), k = i.dataset.tySet, w = $('#ty-w', v);
        if (k === 'before') ty.before = Math.max(0, Math.min(30, Math.round(+i.value || 0)));
        else {
          var m = /^(\d{1,2})[.\/-](\d{1,2})\.?$/.exec(i.value.trim());
          if (!m || +m[2] < 1 || +m[2] > 12 || +m[1] < 1 || +m[1] > 31) { w.textContent = t('ty_bad'); return; }
          ty[k] = pad(+m[2]) + '-' + pad(+m[1]); i.value = ddmm(ty[k]);
        }
        w.textContent = ''; save(); toast(t('saved'));
      });
    });
  }

  var AI_API = 'https://rent-demo-assistant.avosapp.workers.dev/admin';
  var aiLog = (function () { try { var x = JSON.parse(sessionStorage.getItem('rc-ai-log') || '[]'); return Array.isArray(x) ? x : []; } catch (e) { return []; } })();
  var aiBusy = false, aiRec = null;
  var AI_IC = { booking: 'cal', customer: 'user', cost: 'chart', income: 'chart', fine: 'ticket', car: 'wrench', status: 'list', find: 'search' };
  function aiSave() { try { sessionStorage.setItem('rc-ai-log', JSON.stringify(aiLog.slice(-20))); } catch (e) {} }
  function aiNorm(x) {
    var CY = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ђ: 'dj', е: 'e', ё: 'e', ж: 'z', з: 'z', и: 'i', й: 'j', ј: 'j', к: 'k', л: 'l', љ: 'lj', м: 'm', н: 'n', њ: 'nj', о: 'o', п: 'p', р: 'r', с: 's', т: 't', ћ: 'c', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'c', џ: 'dz', ш: 's', щ: 's', ы: 'y', э: 'e', ю: 'ju', я: 'ja', ь: '', ъ: '' };
    return String(x || '').toLowerCase().replace(/[а-яёђјљњћџ]/g, function (ch) { return CY[ch] != null ? CY[ch] : ch; }).replace(/đ/g, 'd').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  }
  function aiCust(a) {
    var dg = String(a.phone || '').replace(/\D/g, '').slice(-8), all = Object.keys(S.customers).map(function (k) { return S.customers[k]; });
    if (dg.length >= 7) { var byP = all.filter(function (c) { return c.phone && c.phone.replace(/\D/g, '').slice(-8) === dg; }); if (byP.length) return byP[0]; }
    if (a.email) { var byE = R.byContact(S, a.email); if (byE) return byE; }
    if (dg.length >= 7) return null;
    var q = aiNorm(a.name); if (q.length < 2) return null;
    var hit = all.filter(function (c) { var n = aiNorm(c.name); return q.every(function (w) { return n.indexOf(w) > -1; }); });
    return hit.length === 1 ? hit[0] : null;
  }
  function aiBook(a) {
    if (a.code) return S.bookings.filter(function (b) { return b.code === a.code; })[0] || null;
    var c = aiCust({ name: a.name }); if (!c) return null;
    var now = Date.now(), list = S.bookings.filter(function (b) { return b.customer === c.id && b.status !== 'cancelled'; });
    list.sort(function (x, y) { var ax = x.status === 'returned' ? 1 : 0, ay = y.status === 'returned' ? 1 : 0; return ax - ay || Math.abs(R.parse(x.pd) - now) - Math.abs(R.parse(y.pd) - now); });
    return list[0] || null;
  }
  function aiCarTxt(id) { var c = R.carById(S, id); return c ? c.name + (c.plate ? ', ' + c.plate : '') : ''; }
  function aiLines(a) {
    var L2 = [], add = function (k, v) { if (v != null && v !== '') L2.push([k, v]); };
    if (a.type === 'booking') {
      var c = aiCust(a);
      add(t('f_car'), aiCarTxt(a.car));
      if (a.pd || a.rd) add(t('ai_dates'), (a.pd ? fdt(a.pd) : '…') + ' – ' + (a.rd ? fdt(a.rd) : '…'));
      if (a.pl || a.rl) add(t('f_pl'), locName(a.pl || a.rl) + (a.rl && a.pl && a.rl !== a.pl ? ' → ' + locName(a.rl) : ''));
      add(t('f_cust'), c ? c.name + ' #' + c.no + ', ' + t('ai_c_have') : [a.name, a.phone].filter(Boolean).join(', ') + (a.name || a.phone ? ', ' + t('ai_c_new') : ''));
      if (a.total != null) add(t('f_total'), M(a.total)); if (a.paid != null) add(t('f_paid'), M(a.paid)); add(t('f_note'), a.note);
    } else if (a.type === 'customer') {
      var dup = aiCust(a);
      add(t('f_name'), a.name); add(t('f_phone'), a.phone); add(t('f_email'), a.email); if (a.tag) add(t('cu_status'), t('tag_' + a.tag)); if (a.lang) add(t('cu_lang'), t('ln_' + a.lang)); add(t('f_note'), a.note);
      if (dup) add(t('ai_warn'), t('cu_dup', { name: dup.name, no: dup.no }));
    } else if (a.type === 'cost' || a.type === 'income') {
      add(t('f_car'), a.car ? aiCarTxt(a.car) : (a.type === 'cost' ? t('gen_cost') : t('inc_nocar')));
      add(t('cost_cat'), a.type === 'cost' ? t('cat_' + a.cat) : t('ic_' + a.cat)); add(t('amount'), M(a.amount)); if (a.date) add(t('date'), fd(R.parse(a.date))); add(t('f_note'), a.note);
    } else if (a.type === 'fine') {
      add(t('f_car'), aiCarTxt(a.car)); if (a.at) add(t('fn_at'), fdt(a.at)); if (a.amount != null) add(t('amount'), M(a.amount)); add(t('fn_what'), a.what); if (a.due) add(t('fn_due_l'), fd(R.parse(a.due)));
      if (a.at) { var fb = fineDriver(a); add(t('fn_driver'), fb ? cust(fb.customer).name + ', ' + fb.code : t('fn_nodrv')); }
    } else if (a.type === 'car') {
      add(t('f_car'), aiCarTxt(a.car)); if (a.svcLast) add(t('f_svc_last'), fd(R.parse(a.svcLast))); if (a.svcNext) add(t('f_svc_next'), fd(R.parse(a.svcNext))); if (a.regUntil) add(t('f_reg'), fd(R.parse(a.regUntil))); if (a.tyres) add(t('f_tyres'), t('ty_' + a.tyres));
    } else if (a.type === 'status') {
      var b = aiBook(a);
      if (b) { add(t('ai_bk'), b.code + ', ' + cust(b.customer).name + ', ' + carName(b.car)); add(t('ai_dates'), fdt(b.pd) + ' – ' + fdt(b.rd)); }
      else add(t('ai_warn'), t('ai_nob'));
      if (a.status) add(t('f_status'), t('st_' + a.status)); if (a.paid != null) add(t('f_paid'), M(a.paid));
    }
    return L2;
  }
  function aiActHtml(i, j, a, done) {
    var title = t('ai_t_' + a.type), ok = true;
    if (a.type === 'find') return '<div class="ai-act"><div class="ai-act-h">' + icon('search') + '<b>' + esc(title) + ': ' + esc(a.q) + '</b></div><div class="ai-find" data-q="' + esc(a.q) + '">' + crmHtml(a.q) + '</div></div>';
    if (a.type === 'status' && !aiBook(a)) ok = false;
    if (a.car && !R.carById(S, a.car)) ok = false;
    return '<div class="ai-act"><div class="ai-act-h">' + icon(AI_IC[a.type] || 'list') + '<b>' + esc(title) + '</b>' + (done ? '<span class="tag ok">' + icon('check') + esc(t('saved')) + '</span>' : '') + '</div>' +
      '<dl class="ai-kv">' + aiLines(a).map(function (x) { return '<dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd>'; }).join('') + '</dl>' +
      (ok ? '<button type="button" class="btn ' + (done ? 'btn-line' : 'btn-sun') + ' btn-s" data-act="' + i + '|' + j + '">' + icon('fwd') + esc(done ? t('ai_again') : t('ai_open')) + '</button>' : '') + '</div>';
  }
  function aiDraw() {
    var log = $('#ai-log'); if (!log) return;
    var h = '';
    if (!aiLog.length) {
      h = '<div class="ai-intro"><p>' + esc(t('ai_lead')) + '</p><p class="muted small">' + esc(t('ai_try')) + '</p><div class="ai-ex">' + [1, 2, 3, 4].map(function (n) { return '<button type="button" class="chip" data-ex="' + n + '">' + esc(t('ai_ex' + n)) + '</button>'; }).join('') + '</div></div>';
    }
    aiLog.forEach(function (e, i) {
      if (e.r === 'u') h += '<div class="ai-m me">' + esc(e.t) + '</div>';
      else if (e.r === 'e') h += '<div class="ai-m bot err">' + esc(e.t) + '</div>';
      else h += '<div class="ai-m bot"><p>' + esc(e.t) + '</p>' + (e.a || []).map(function (a, j) { return aiActHtml(i, j, a, (e.d || [])[j]); }).join('') + '</div>';
    });
    if (aiBusy) h += '<div class="ai-m bot wait"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>' + esc(t('ai_wait')) + '</div>';
    log.innerHTML = h;
    $$('[data-ex]', log).forEach(function (b) { b.addEventListener('click', function () { var inp = $('#ai-in'); inp.value = t('ai_ex' + b.dataset.ex); inp.focus(); }); });
    $$('[data-act]', log).forEach(function (b) { b.addEventListener('click', function () { var q = b.dataset.act.split('|'); aiRun(+q[0], +q[1]); }); });
    $$('.ai-find', log).forEach(function (box) {
      $$('[data-oc]', box).forEach(function (b) { b.addEventListener('click', function () { aiOpen(function () { editCust(b.dataset.oc); }); }); });
      $$('[data-ob]', box).forEach(function (b) { b.addEventListener('click', function () { aiOpen(function () { editBooking(b.dataset.ob); }); }); });
      $$('[data-ocar]', box).forEach(function (b) { b.addEventListener('click', function () { aiOpen(function () { editCar(b.dataset.ocar); }); }); });
      $$('[data-all]', box).forEach(function (b) {
        b.addEventListener('click', function () {
          var q = box.dataset.q; aiHide();
          if (b.dataset.all === 'cust') { cFilter.q = q; cFilter.tag = ''; location.hash = '#cust'; }
          else if (b.dataset.all === 'book') { bFilter.q = q; bFilter.st = ''; location.hash = '#book'; }
          else location.hash = '#cal';
        });
      });
    });
    $('#ai-clear').hidden = !aiLog.length;
    var lastMe = $$('.ai-m.me', log).pop();
    log.scrollTop = aiBusy || !lastMe ? log.scrollHeight : Math.max(0, lastMe.offsetTop - 12);
  }
  function aiShow() {
    var pan = $('#ai-pan'), fab = $('#ai-fab'); if (!pan) return;
    pan.hidden = false; fab.hidden = true; fab.setAttribute('aria-expanded', 'true');
    aiDraw(); $('#ai-in').focus({ preventScroll: true });
  }
  function aiHide() {
    var pan = $('#ai-pan'), fab = $('#ai-fab'); if (!pan) return;
    if (aiRec) aiRec.stop();
    pan.hidden = true; fab.hidden = false; fab.setAttribute('aria-expanded', 'false');
  }
  function aiOpen(fn, onSaved) {
    var snap = localStorage.getItem(R.KEY);
    aiHide(); fn();
    closeSheet.cb = function () { if (onSaved && localStorage.getItem(R.KEY) !== snap) onSaved(); setTimeout(aiShow, 0); };
  }
  function aiFill(sel, vals) {
    var f = $(sel); if (!f) return;
    Object.keys(vals).forEach(function (k) {
      var v = vals[k], el = f.elements[k]; if (v === undefined || v === null || !el) return;
      if (el.tagName === 'SELECT' && !$$('option', el).some(function (o) { return o.value === String(v); })) return;
      el.value = v; el.dispatchEvent(new Event('change', { bubbles: true }));
      var lb = el.closest('.fld'); if (lb) lb.classList.add('ai-fill');
    });
  }
  function aiRun(i, j) {
    var e = aiLog[i], a = e && e.a && e.a[j]; if (!a) return;
    var saved = function () { e.d = e.d || []; e.d[j] = 1; aiSave(); };
    var pick = function (keys) { var o = {}; keys.forEach(function (k) { if (a[k] !== undefined) o[k] = a[k]; }); return o; };
    aiOpen(function () {
      if (a.type === 'booking') {
        var c = aiCust(a), pre = pick(['car', 'pd', 'rd', 'pl', 'rl']), u = pre.car && R.carById(S, pre.car);
        if (u && a.pd && a.rd && R.busy(S, u.id, a.pd, a.rd)) { var fu = R.freeUnit(S, R.modelOf(u), a.pd, a.rd); if (fu) pre.car = fu; }
        if (pre.pl && !pre.rl) pre.rl = pre.pl;
        if (c) pre.customer = c.id;
        editBooking(null, pre);
        aiFill('#bk-form', Object.assign({ car: pre.car }, pick(['pd', 'rd', 'pl']), { rl: pre.rl }, c ? { customer: c.id } : { cname: a.name, cphone: a.phone }, pick(['email', 'total', 'paid', 'note'])));
      } else if (a.type === 'customer') {
        newCust(); aiFill('#nc-form', pick(['name', 'phone', 'email', 'tag', 'lang', 'note']));
      } else if (a.type === 'cost') {
        addCost(); aiFill('#co-form', pick(['car', 'cat', 'date', 'amount', 'note']));
      } else if (a.type === 'income') {
        addIncome(); aiFill('#in-form', pick(['car', 'cat', 'date', 'amount', 'note']));
      } else if (a.type === 'fine') {
        editFine(null); aiFill('#fn-form', pick(['car', 'at', 'due', 'amount', 'what']));
      } else if (a.type === 'car') {
        editCar(a.car, 'mt'); aiFill('#car-form', pick(['svcLast', 'svcNext', 'regUntil', 'tyres']));
      } else if (a.type === 'status') {
        var b = aiBook(a); if (!b) return;
        editBooking(b.id); aiFill('#bk-form', pick(['status', 'paid']));
      }
    }, saved);
  }
  function aiSend(text) {
    text = String(text || '').trim().slice(0, 600);
    if (!text || aiBusy) return;
    aiLog.push({ r: 'u', t: text }); aiBusy = true; aiSave(); aiDraw();
    var msgs = aiLog.filter(function (e) { return e.r !== 'e'; }).slice(-8).map(function (e) {
      if (e.r === 'u') return { role: 'user', content: e.t };
      var js = JSON.stringify({ reply: e.t, actions: e.a || [] });
      return { role: 'assistant', content: js.length <= 800 ? js : e.t.slice(0, 800) };
    });
    while (msgs.length && msgs[0].role !== 'user') msgs.shift();
    var ln = L === 'ru' ? 'ru' : (L === 'en' ? 'en' : 'me');
    var ctx = { today: R.isoDT(new Date()), cars: S.cars.map(function (c) { return { id: c.id, name: c.name, plate: c.plate || '' }; }), locs: S.locations.map(function (l) { return { id: l.id, name: l.name[ln] || l.name.en }; }) };
    fetch(AI_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang: L, messages: msgs, ctx: ctx }) })
      .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(function (d) { aiLog.push({ r: 'a', t: String(d.reply || '').slice(0, 500), a: Array.isArray(d.actions) ? d.actions.slice(0, 5) : [] }); })
      .catch(function () { aiLog.push({ r: 'e', t: t('ai_err') }); })
      .then(function () { aiBusy = false; aiSave(); aiDraw(); });
  }
  function aiMount() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var w = document.createElement('div');
    w.innerHTML = '<button type="button" class="ai-fab" id="ai-fab" aria-expanded="false" aria-controls="ai-pan">' + icon('pen') + '<span>' + esc(t('ai_fab')) + '</span></button>' +
      '<section class="ai-pan" id="ai-pan" role="dialog" aria-modal="false" aria-labelledby="ai-h" hidden><div class="ai-head"><h2 id="ai-h">' + icon('pen') + esc(t('ai_fab')) + '</h2><button type="button" class="link-btn" id="ai-clear">' + esc(t('ai_clear')) + '</button><button type="button" class="icon-btn" id="ai-x" aria-label="' + esc(t('close')) + '">' + icon('x') + '</button></div>' +
      '<div class="ai-log" id="ai-log" aria-live="polite"></div>' +
      '<form class="ai-form" id="ai-form"><label class="sr" for="ai-in">' + esc(t('ai_in')) + '</label><textarea id="ai-in" rows="2" maxlength="600" placeholder="' + esc(t('ai_ph')) + '"></textarea>' +
      '<div class="ai-btns">' + (SR ? '<button type="button" class="btn btn-line" id="ai-mic" aria-pressed="false">' + icon('mic') + '<span>' + esc(t('ai_mic')) + '</span></button>' : '') + '<button type="submit" class="btn btn-sun">' + icon('send') + esc(t('ai_send')) + '</button></div>' +
      '<p class="muted small ai-note">' + esc(t('ai_note')) + '</p></form></section>';
    while (w.firstChild) document.body.appendChild(w.firstChild);
    $('#ai-fab').addEventListener('click', aiShow);
    $('#ai-x').addEventListener('click', function () { aiHide(); $('#ai-fab').focus(); });
    $('#ai-clear').addEventListener('click', function () { aiLog = []; aiSave(); aiDraw(); $('#ai-in').focus(); });
    var inp = $('#ai-in');
    $('#ai-form').addEventListener('submit', function (e) { e.preventDefault(); if (aiRec) aiRec.stop(); var v = inp.value; if (!v.trim() || aiBusy) return; inp.value = ''; aiSend(v); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#ai-form').requestSubmit ? $('#ai-form').requestSubmit() : $('#ai-form').dispatchEvent(new Event('submit')); } });
    $('#ai-pan').addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); aiHide(); $('#ai-fab').focus(); } });
    var mic = $('#ai-mic');
    if (mic) mic.addEventListener('click', function () {
      if (aiRec) { aiRec.stop(); return; }
      var rec = new SR(), base = inp.value.trim(), lab = $('span', mic);
      rec.lang = { me: 'hr-HR', en: 'en-GB', ru: 'ru-RU' }[L] || 'en-GB'; rec.interimResults = true; rec.continuous = false;
      rec.onresult = function (ev) { var tx = ''; for (var k = 0; k < ev.results.length; k++) tx += ev.results[k][0].transcript; inp.value = (base ? base + ' ' : '') + tx.trim(); };
      var off = function () { aiRec = null; mic.setAttribute('aria-pressed', 'false'); mic.classList.remove('on'); lab.textContent = t('ai_mic'); };
      rec.onend = off; rec.onerror = off;
      try { rec.start(); aiRec = rec; mic.setAttribute('aria-pressed', 'true'); mic.classList.add('on'); lab.textContent = t('ai_mic_on'); } catch (er) { off(); }
    });
    if (aiLog.length && sessionStorage.getItem('rc-ai-open') === '1') aiShow();
    window.addEventListener('pagehide', function () { try { sessionStorage.setItem('rc-ai-open', $('#ai-pan').hidden ? '0' : '1'); } catch (e) {} });
  }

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
    v.innerHTML = head(t('nav_dash')) + crmBox() +
      '<div class="kpis">' + kp(t('k_rev'), M(rev), esc(monthName(m))) + kp(t('k_out'), out + ' / ' + activeCars) + kp(t('k_new'), String(nw.length)) + kp(t('k_due'), M(due)) + '</div>' +
      (nw.length ? '<section class="card"><h2>' + esc(t('new_list')) + '</h2><ul class="rows">' + nw.map(function (b) {
        return '<li><button type="button" class="row-main" data-b="' + b.id + '"><b>' + esc(cust(b.customer).name) + '</b><span>' + esc(carName(b.car)) + ', ' + esc(fdt(b.pd)) + ' – ' + esc(fdt(b.rd)) + '</span><span>' + M(b.total) + '</span></button><button type="button" class="btn btn-sea" data-ok="' + b.id + '">' + esc(t('confirm')) + '</button></li>';
      }).join('') + '</ul></section>' : '') +
      remCard() + mtCard() + day(td, t('today')) + day(tm, t('tomorrow')) +
      chCard() +
      '<p class="muted small">' + esc(t('install')) + '</p>';
    $$('[data-b]', v).forEach(function (b) { b.addEventListener('click', function () { editBooking(b.dataset.b); }); });
    $$('[data-ok]', v).forEach(function (b) { b.addEventListener('click', function () { var k = findB(b.dataset.ok); k.status = 'confirmed'; save(); toast(t('saved')); render(); }); });
    bindRem(v);
    bindMt(v);
    bindChart($('.ch-card', v));
    bindCrm(v);
  }

  function remList() {
    var r = S.settings.remind || { d: [], m: [] }, out = [];
    S.bookings.forEach(function (b) {
      if (b.status !== 'out' && b.status !== 'confirmed') return;
      var n = dayDiff(b.rd), list = (b.months ? r.m : r.d) || [];
      if (n != null && list.indexOf(n) > -1) out.push({ b: b, n: n });
    });
    return out.sort(function (a, b) { return a.b.rd < b.b.rd ? -1 : 1; });
  }
  function remMsg(b) {
    var c = cust(b.customer), lg = R.custLang(c, b), tp = (S.settings.remind || {}).tpl || {}, tpl = tp[lg] || tp.en || '';
    var d = R.parse(b.rd), car = R.carById(S, b.car), l = R.locById(S, b.rl);
    var o = { name: (c.name || '').split(' ')[0], car: car ? car.name : b.car, date: R.fmtDate(d, lg, { weekday: 'long', day: 'numeric', month: 'long' }), time: pad(d.getHours()) + ':' + pad(d.getMinutes()), place: l ? (l.name[lg] || l.name.en) : '', company: S.settings.company || '' };
    return { lang: lg, text: tpl.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }) };
  }
  function whenTxt(n) { return n <= 0 ? t('rem_today') : (n === 1 ? t('rem_tom') : t('rem_in', { d: daysTxt(n) })); }
  function remCard() {
    var r = S.settings.remind || { d: [], m: [] }, list = remList();
    var items = list.map(function (x) {
      var b = x.b, c = cust(b.customer), m = remMsg(b), sent = (b.rem || {})[x.n];
      return '<li class="rem"><div class="rem-top"><span><b>' + esc(c.name) + '</b><small>' + esc(carName(b.car)) + ', ' + esc(fdt(b.rd)) + ', ' + esc(locName(b.rl)) + '</small></span>' +
        (b.months ? '<span class="tag mon">' + esc(t('mon_badge')) + '</span>' : '') + '<span class="tag busy">' + esc(whenTxt(x.n)) + '</span></div>' +
        '<details><summary>' + esc(t('rem_msg', { lang: m.lang.toUpperCase() })) + '</summary><p class="rem-msg">' + esc(m.text) + '</p></details>' +
        '<div class="rem-act">' + (c.phone ? '<a class="btn ' + (sent ? 'btn-line' : 'btn-sea') + '" target="_blank" rel="noopener" href="' + esc(waHref(c.phone, m.text)) + '" data-rem="' + b.id + '" data-n="' + x.n + '">' + icon('wa') + esc(t(sent ? 'rem_again' : 'rem_send')) + '</a>' : '<span class="muted small">' + esc(t('rem_nophone')) + '</span>') +
        (sent ? '<span class="tag ok">' + esc(t('rem_sent', { d: fd(R.parse(sent)) })) + '</span>' : '') + '<button type="button" class="link-btn" data-b="' + b.id + '">' + esc(t('open_b')) + ' ' + esc(b.code) + '</button></div></li>';
    }).join('');
    return '<section class="card"><div class="card-h"><h2>' + icon('bell') + esc(t('rem_h')) + ' (' + list.length + ')</h2><a class="link-btn" href="#set">' + esc(t('rem_set')) + '</a></div>' +
      '<p class="muted small">' + esc(t('rem_lead', { d: (r.d || []).join(', '), m: (r.m || []).join(', ') })) + '</p>' +
      (list.length ? '<ul class="rem-list">' + items + '</ul>' : '<p class="muted">' + esc(t('rem_none')) + '</p>') + '</section>';
  }
  function markRem(id, n) {
    var b = findB(id); if (!b) return;
    b.rem = b.rem || {}; b.rem[n] = R.iso(new Date()); save();
  }
  function bindRem(v) {
    $$('[data-rem]', v).forEach(function (a) { a.addEventListener('click', function () { markRem(a.dataset.rem, +a.dataset.n); setTimeout(render, 80); }); });
  }



  var chMode = 'all', CH_KEYS = ['inc', 'cost', 'prof', 'bk'];
  var CMP = new Intl.NumberFormat(LOCALE, { notation: 'compact', maximumFractionDigits: 1 });
  function chLbl() { return { inc: t('income'), cost: t('costs'), prof: t('profit'), bk: t('ch_bk') }; }
  function chData() {
    var n = new Date(), out = { m: [], inc: [], cost: [], prof: [], bk: [] };
    for (var i = 5; i >= 0; i--) {
      var d = new Date(n.getFullYear(), n.getMonth() - i, 1), y = d.getFullYear(), m = d.getMonth();
      var bs = S.bookings.filter(function (b) { return live(b) && inMonth(b.pd, y, m); });
      var inc = bs.reduce(function (a, b) { return a + b.total; }, 0);
      inc += (S.income || []).filter(function (k) { return inMonth(k.date, y, m); }).reduce(function (a, k) { return a + k.amount; }, 0);
      var cost = S.costs.filter(function (k) { return inMonth(k.date, y, m); }).reduce(function (a, k) { return a + k.amount; }, 0);
      out.m.push([y, m]); out.inc.push(inc); out.cost.push(cost); out.prof.push(inc - cost); out.bk.push(bs.length);
    }
    return out;
  }
  function chFmt(k, v) { return k === 'bk' ? String(v) : M(v); }
  function chMonth(d, i) { var s = monthName(d.m[i][1]); return s.charAt(0).toUpperCase() + s.slice(1) + ' ' + d.m[i][0]; }
  function chAria(d, i) { var l = chLbl(); return chMonth(d, i) + ': ' + CH_KEYS.map(function (k) { return l[k] + ' ' + chFmt(k, d[k][i]); }).join(', '); }
  function niceStep(x) { var e = Math.pow(10, Math.floor(Math.log(x) / Math.LN10)), f = x / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * e; }
  function chPlot(d, keys, h, o) {
    var vals = []; keys.forEach(function (k) { vals = vals.concat(d[k]); });
    var lo = Math.min(0, Math.min.apply(null, vals)), hi = Math.max(1, Math.max.apply(null, vals)), tk = [];
    if (o.ticks) { var st = niceStep((hi - lo) / 4); lo = Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st; for (var x = lo; x <= hi + st / 2; x += st) tk.push(x); }
    else { hi = hi * 1.2; if (lo < 0) lo = lo * 1.3; tk = [0]; }
    var sp = hi - lo, pc = function (v) { return 100 * (v - lo) / sp; };
    var grid = tk.map(function (x) { return '<span class="ch-tk' + (x === 0 ? ' z' : '') + '" style="bottom:' + pc(x).toFixed(2) + '%">' + (o.ticks ? '<em>' + esc(CMP.format(x)) + '</em>' : '') + '</span>'; }).join('');
    var cols = d.m.map(function (mm, i) {
      return '<div class="ch-col" data-i="' + i + '"' + (o.focus ? ' role="listitem" tabindex="0" aria-label="' + esc(o.aria ? o.aria(i) : chAria(d, i)) + '"' : '') + '><div class="ch-bars">' + keys.map(function (k) {
        var v = d[k][i], neg = v < 0, b = pc(Math.min(v, 0)), ht = 100 * Math.abs(v) / sp;
        var lab = o.labels ? '<b class="ch-v" style="' + (neg ? 'top:' + (100 - b).toFixed(2) + '%;margin-top:10px' : 'bottom:' + (b + ht).toFixed(2) + '%;margin-bottom:10px') + '">' + esc(chFmt(k, v)) + '</b>' : '';
        return '<span class="ch-slot"><i class="cs' + (o.cls != null ? o.cls : CH_KEYS.indexOf(k)) + (neg ? ' neg' : '') + '" style="bottom:' + b.toFixed(2) + '%;height:' + ht.toFixed(2) + '%"></i>' + lab + '</span>';
      }).join('') + '</div></div>';
    }).join('');
    return '<div class="ch-plot' + (o.gut ? ' gut' : '') + '" style="height:' + h + 'px"><div class="ch-grid" aria-hidden="true">' + grid + '</div><div class="ch-cols"' + (o.focus ? ' role="list" aria-label="' + esc(o.title || t('ch_h')) + '"' : ' aria-hidden="true"') + '>' + cols + '</div></div>';
  }
  function chX(ms, gut) { return '<div class="ch-x' + (gut ? ' gut' : '') + '" aria-hidden="true">' + ms.map(function (x) { return '<span>' + esc(monthName(x[1], 'short')) + '</span>'; }).join('') + '</div>'; }
  function trend(root) {
    $$('.ch-plot', root).forEach(function (plot) {
      var old = $('.ch-trend', plot); if (old) old.remove();
      var pr = plot.getBoundingClientRect(); if (!pr.width) return;
      var ser = {};
      $$('.ch-slot i', plot).forEach(function (bar) {
        var k = (bar.className.match(/cs(\d)/) || [])[1]; if (k == null) return;
        var r = bar.getBoundingClientRect(), neg = bar.classList.contains('neg');
        (ser[k] = ser[k] || []).push([(r.left + r.width / 2 - pr.left).toFixed(1), ((neg ? r.bottom : r.top) - pr.top).toFixed(1)]);
      });
      var svg = '<svg class="ch-trend" width="' + pr.width + '" height="' + pr.height + '" aria-hidden="true">' + Object.keys(ser).map(function (k) {
        var pts = ser[k]; if (pts.length < 2) return '';
        return '<polyline class="tl' + k + '" points="' + pts.map(function (q) { return q.join(','); }).join(' ') + '"/>' + pts.map(function (q) { return '<circle class="tl' + k + '" cx="' + q[0] + '" cy="' + q[1] + '" r="4"/>'; }).join('');
      }).join('') + '</svg>';
      plot.insertAdjacentHTML('beforeend', svg);
    });
  }
  var trendT = 0;
  window.addEventListener('resize', function () { clearTimeout(trendT); trendT = setTimeout(function () { trend(document); }, 120); });
  function chCard() {
    var d = chData(), l = chLbl(), all = chMode === 'all';
    var sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
    var xr = chX(d.m, all);
    var body = all ? chPlot(d, ['inc', 'cost', 'prof'], 220, { ticks: true, gut: true, focus: true }) + '<p class="ch-sub">' + esc(t('ch_bk_n')) + '</p>' + chPlot(d, ['bk'], 70, { labels: true, gut: true }) + xr
      : chPlot(d, [chMode], 220, { labels: true, focus: true }) + xr;
    var nm = monthName(d.m[5][1]);
    return '<section class="card ch-card"><h2>' + esc(t('ch_h')) + '</h2>' +
      '<div class="chips ch-f" role="group" aria-label="' + esc(t('ch_show')) + '">' + ['all'].concat(CH_KEYS).map(function (k) {
        return '<button type="button" class="chip" data-ch="' + k + '" aria-pressed="' + (chMode === k) + '">' + (k === 'all' ? '' : '<i class="sw cs' + CH_KEYS.indexOf(k) + '"></i>') + esc(k === 'all' ? t('ch_all') : l[k]) + '</button>';
      }).join('') + '</div>' +
      '<div class="ch-body">' + body + '<div class="ch-tip" hidden></div></div>' +
      (all ? '<p class="legend ch-lg">' + CH_KEYS.map(function (k, i) { return '<span><i class="cs' + i + '"></i>' + esc(l[k]) + '</span>'; }).join('') + '</p>' : '') +
      '<p class="muted small ch-note">' + esc(t('ch_tot', { inc: M(sum(d.inc)), cost: M(sum(d.cost)), prof: M(sum(d.prof)), n: sum(d.bk), m: nm })) + '</p>' +
      '<details class="ch-tbl"><summary>' + esc(t('ch_table')) + '</summary><div class="table-wrap"><table class="tbl mini"><thead><tr><th>' + esc(t('ch_month')) + '</th>' + CH_KEYS.map(function (k) { return '<th class="num">' + esc(l[k]) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      d.m.map(function (x, i) { return '<tr><td data-s="' + i + '">' + esc(chMonth(d, i)) + '</td>' + CH_KEYS.map(function (k) { return '<td class="num' + (d[k][i] < 0 ? ' due' : '') + '">' + esc(chFmt(k, d[k][i])) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div></details></section>';
  }
  function bindChart(card) {
    if (!card) return;
    var d = chData(), l = chLbl();
    $$('[data-ch]', card).forEach(function (b) {
      b.addEventListener('click', function () {
        chMode = b.dataset.ch;
        var w = document.createElement('div'); w.innerHTML = chCard();
        var nc = w.firstChild; card.replaceWith(nc); bindChart(nc);
        var nb = $('[data-ch="' + chMode + '"]', nc); if (nb) nb.focus();
      });
    });
    tipBind(card, function (i) { return chMonth(d, i); }, function (i) { return CH_KEYS.map(function (k, n) { return ['cs' + n, chFmt(k, d[k][i]), l[k], d[k][i] < 0]; }); });
    autoSort(card);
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
        return '<button type="button" class="bk st-' + b.status + '" style="left:' + (l * colW).toFixed(1) + 'px;width:' + Math.max(18, (r - l) * colW - 2).toFixed(1) + 'px" data-b="' + b.id + '" aria-label="' + esc(cust(b.customer).name + ', ' + t('st_' + b.status) + ', ' + fdt(b.pd) + ' – ' + fdt(b.rd)) + '"><span>' + esc(cust(b.customer).name) + '</span></button>';
      }).join('');
      var blocks = (S.blocks || []).filter(function (x) { return x.car === c.id; }).map(function (x) {
        var a = R.parse(x.from), z = R.addDays(R.parse(x.to), 1);
        if (z <= calStart || a >= end) return '';
        var l = Math.max(0, (a - calStart) / 864e5), r = Math.min(span, (z - calStart) / 864e5);
        return '<span class="bk blk" tabindex="0" data-blk="' + esc(x.id) + '" style="left:' + (l * colW).toFixed(1) + 'px;width:' + ((r - l) * colW - 2).toFixed(1) + 'px"><span>' + esc(x.note || t('block')) + '</span></span>';
      }).join('');
      var used = {};
      var mks = carEvents(c, calStart, end).map(function (x) {
        var l = Math.floor((x.d - calStart) / 864e5), n = used[l] = (used[l] || 0) + 1;
        return '<button type="button" class="c-mk mk-' + x.k + '" style="left:' + (l * colW + colW - 27 - (n - 1) * 19) + 'px" data-mk="' + x.k + '|' + c.id + '|' + R.iso(x.d) + (x.f ? '|' + x.f.id : '') + '" aria-label="' + esc(mtTitle(x) + ': ' + c.name + ', ' + fd(x.d)) + '">' + icon(MK_IC[x.k]) + '</button>';
      }).join('');
      return '<div class="c-row"><div class="c-car"><b>' + esc(c.name) + '</b><small>' + esc(c.plate || t('c_' + c.cls)) + '</small></div><div class="c-track" data-car="' + c.id + '" style="width:' + (span * colW) + 'px">' + blocks + items + mks + '</div></div>';
    }).join('');
    var lg = STAT.slice(0, 4).map(function (s) { return '<span><i class="st-' + s + '"></i>' + esc(t('st_' + s)) + '</span>'; }).join('') + '<span><i class="blk"></i>' + esc(t('block')) + '</span>' + [['svc', 'lg_svc'], ['reg', 'lg_reg'], ['tw', 'lg_ty'], ['fine', 'lg_fine']].map(function (x) { return '<span><b class="lg-mk mk-' + x[0] + '">' + icon(MK_IC[x[0]]) + '</b>' + esc(t(x[1])) + '</span>'; }).join('');
    v.innerHTML = head(t('nav_cal'), '<button class="btn btn-line" type="button" id="c-prev" aria-label="' + esc(t('prev')) + '">' + icon('back') + '</button><button class="btn btn-line" type="button" id="c-today">' + esc(t('today')) + '</button><button class="btn btn-line" type="button" id="c-next" aria-label="' + esc(t('next')) + '">' + icon('fwd') + '</button><button class="btn btn-sun" type="button" id="c-new">' + icon('plus') + esc(t('new_booking')) + '</button>') +
      '<p class="muted">' + esc((fd(calStart, { day: 'numeric', month: 'long' }) + ' – ' + fd(R.addDays(end, -1), { day: 'numeric', month: 'long', year: 'numeric' })).replace(/\.$/, '')) + '. ' + esc(t('cal_hint')) + '</p>' +
      '<div class="cal" style="--cw:' + colW + 'px"><div class="c-row c-hdr"><div class="c-car"></div><div class="c-days">' + hdr + '</div></div>' + rows + '</div><p class="legend">' + lg + '</p>';
    $('#c-prev').addEventListener('click', function () { calStart = R.addDays(calStart, -7); render(); });
    $('#c-next').addEventListener('click', function () { calStart = R.addDays(calStart, 7); render(); });
    $('#c-today').addEventListener('click', function () { calStart = R.addDays(today(), -2); render(); });
    $('#c-new').addEventListener('click', function () { editBooking(null); });
    $$('.bk[data-b]', v).forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); calTip().hidden = true; editBooking(b.dataset.b); }); });
    $$('.c-mk', v).forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); calTip().hidden = true; var q = b.dataset.mk.split('|'); if (q[0] === 'fine') editFine(q[3]); else editCar(q[1], 'mt'); }); });
    bindCalTip(v);
    $$('.c-track', v).forEach(function (tr) {
      tr.addEventListener('click', function (e) {
        if (e.target !== tr) return;
        var x = e.offsetX, d = R.addDays(calStart, Math.floor(x / colW));
        var a = new Date(d); a.setHours(10, 0); var z = R.addDays(a, 3);
        editBooking(null, { car: tr.dataset.car, pd: R.isoDT(a), rd: R.isoDT(z) });
      });
    });
  }

  function calTip() {
    var el = $('#cal-tip');
    if (!el) {
      el = document.createElement('div'); el.id = 'cal-tip'; el.className = 'cal-tip'; el.hidden = true; el.setAttribute('aria-hidden', 'true');
      document.body.appendChild(el);
      window.addEventListener('scroll', function () { el.hidden = true; }, { passive: true });
    }
    return el;
  }
  function calTipHtml(el) {
    var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
    if (el.dataset.mk) {
      var q = el.dataset.mk.split('|'), car = R.carById(S, q[1]), fn = q[3] ? (S.fines || []).filter(function (k) { return k.id === q[3]; })[0] : null, x = { k: q[0], d: R.parse(q[2]), c: car, f: fn };
      if (!car) return '';
      return '<div class="ct-top"><span class="pill ct-mk mk-' + x.k + '">' + esc(mtTitle(x)) + '</span></div><b class="ct-name">' + esc(car.name) + '</b>' + (car.plate ? '<span class="ct-sub">' + esc(car.plate) + '</span>' : '') + (fn ? '<span class="ct-sub">' + esc(fn.what) + '</span>' : '') +
        '<p class="ct-when">' + esc(cap(mtWhen(x.d))) + '</p><dl><dt>' + esc(t('date')) + '</dt><dd>' + esc(fd(x.d, { day: 'numeric', month: 'long', year: 'numeric' })) + '</dd></dl>';
    }
    if (el.dataset.blk) {
      var x = (S.blocks || []).filter(function (k) { return k.id === el.dataset.blk; })[0]; if (!x) return '';
      return '<div class="ct-top"><span class="pill ct-blk">' + esc(t('block')) + '</span></div><b class="ct-name">' + esc(carName(x.car)) + '</b>' + (x.note && x.note !== t('block') ? '<span class="ct-sub">' + esc(x.note) + '</span>' : '') + '<p class="ct-when">' + esc(t('tip_free')) + '</p>' +
        '<dl><dt>' + esc(t('tip_dates')) + '</dt><dd>' + esc(fd(R.parse(x.from))) + ' – ' + esc(fd(R.parse(x.to))) + '</dd></dl>';
    }
    var b = findB(el.dataset.b); if (!b) return '';
    var c = cust(b.customer), n = Math.max(1, Math.round((R.parse(b.rd) - R.parse(b.pd)) / 864e5)), left = Math.max(0, b.total - b.paid), when = '';
    if (b.status === 'out') { var dr = dayDiff(b.rd); when = dr < 0 ? t('tip_late') : cap(whenTxt(dr)); }
    else if (b.status === 'new' || b.status === 'confirmed') { var dp = dayDiff(b.pd); if (dp >= 0) when = dp === 0 ? t('tip_pick0') : (dp === 1 ? t('tip_pick1') : t('tip_pickn', { d: daysTxt(dp) })); }
    return '<div class="ct-top">' + pill(b.status) + (b.months ? '<span class="tag mon">' + esc(t('mon_badge')) + '</span>' : '') + '<small>' + esc(b.code) + '</small></div>' +
      '<b class="ct-name">' + esc(c.name) + '</b>' + (c.phone ? '<span class="ct-sub">' + esc(c.phone) + '</span>' : '') +
      '<span class="ct-sub">' + esc(carName(b.car)) + '</span>' + (when ? '<p class="ct-when">' + esc(when) + '</p>' : '') +
      '<dl><dt>' + esc(t('f_pd')) + '</dt><dd>' + esc(fdt(b.pd)) + '<small>' + esc(locName(b.pl)) + '</small></dd><dt>' + esc(t('f_rd')) + '</dt><dd>' + esc(fdt(b.rd)) + '<small>' + esc(locName(b.rl)) + '</small></dd>' +
      '<dt>' + esc(t('total')) + '</dt><dd>' + M(b.total) + ', ' + esc(daysTxt(n)) + '</dd><dt>' + esc(t('tip_paid')) + '</dt><dd>' + M(b.paid) + (left && b.status !== 'cancelled' ? ', <span class="due">' + esc(t('tip_left', { s: M(left) })) + '</span>' : '') + '</dd></dl>';
  }
  function bindCalTip(v) {
    var tip = calTip(), hide = function () { tip.hidden = true; };
    hide();
    var place = function (el, px) {
      var h = calTipHtml(el); if (!h) return;
      tip.innerHTML = h; tip.hidden = false; tip.dataset.k = el.dataset.b || el.dataset.blk || el.dataset.mk;
      var r = el.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
      var x = Math.min(Math.max(8, px != null ? px - 24 : r.left), innerWidth - tw - 8), y = r.bottom + 8;
      if (y + th > innerHeight - 8) y = r.top - th - 8;
      tip.style.left = x + 'px'; tip.style.top = Math.max(8, y) + 'px';
    };
    $$('.bk, .c-mk', v).forEach(function (el) {
      el.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' && (tip.hidden || tip.dataset.k !== (el.dataset.b || el.dataset.blk || el.dataset.mk))) place(el, e.clientX); });
      el.addEventListener('pointerleave', hide);
      el.addEventListener('focus', function () { if (el.matches(':focus-visible')) place(el); });
      el.addEventListener('blur', hide);
    });
    var cal = $('.cal', v); if (cal) cal.addEventListener('scroll', hide, { passive: true });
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
        var car = R.carById(S, b.car);
        return (c.name + ' ' + c.phone + ' ' + b.code + ' ' + carName(b.car) + ' ' + (car && car.plate || '') + ' #' + (c.no || '')).toLowerCase().indexOf(q) > -1;
      }).sort(function (a, b) { return a.pd < b.pd ? 1 : -1; });
      var td = today();
      list.sort(function (a, b) {
        var fa = R.parse(a.rd) >= td ? 0 : 1, fb = R.parse(b.rd) >= td ? 0 : 1;
        if (fa !== fb) return fa - fb;
        return fa === 0 ? (a.pd < b.pd ? -1 : 1) : (a.pd < b.pd ? 1 : -1);
      });
      var BC = [t('col_code'), t('col_cust'), t('col_car'), t('col_dates'), t('col_total'), t('col_left'), t('col_status')];
      var BG = [function (b) { return b.code; }, function (b) { return cust(b.customer).name; }, function (b) { return carName(b.car); }, function (b) { return b.pd; }, function (b) { return b.total; }, function (b) { return b.status === 'cancelled' ? 0 : b.total - b.paid; }, function (b) { return STAT.indexOf(b.status); }];
      list = sorted('bk', list, BG);
      var fm = fineMap();
      $('#b-list').innerHTML = sSel('bk', BC) + '<div class="table-wrap"><table class="tbl rows-m tb-book"><thead><tr>' + BC.map(function (l, i) { return sTh('bk', i, l, i === 4 || i === 5 ? 'num' : ''); }).join('') + '</tr></thead><tbody>' +
        list.slice(0, bFilter.n).map(function (b) {
          var left = b.status === 'cancelled' ? 0 : b.total - b.paid;
          return '<tr data-b="' + b.id + '" tabindex="0"><td class="code">' + esc(b.code) + '</td><td><b>' + esc(cust(b.customer).name) + '</b><small>' + esc(t('src_' + b.source)) + '</small>' + (b.acc || b.fine || fm[b.id] ? '<span class="bf-chips">' + bfChips(b, fm) + '</span>' : '') + '</td><td>' + esc(carName(b.car)) + '</td><td>' + esc(fdt(b.pd)) + '<small>' + esc(fdt(b.rd)) + '</small></td><td class="num">' + M(b.total) + '</td><td class="num' + (left > 0 ? ' due' : '') + '">' + (left > 0 ? M(left) : '—') + '</td><td>' + pill(b.status) + '</td></tr>';
        }).join('') + '</tbody></table></div>' + (list.length > bFilter.n ? '<button type="button" class="btn btn-line more-btn" id="b-more">' + esc(t('more', { n: list.length - bFilter.n })) + '</button>' : '');
      var mb = $('#b-more'); if (mb) mb.addEventListener('click', function () { bFilter.n += 40; draw(); });
      bindSort($('#b-list'), draw);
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
  function closeSheet() { if (closeSheet.cb) { var cb = closeSheet.cb; closeSheet.cb = null; cb(); } var sh = $('#sheet'); sh.classList.remove('open'); sh.setAttribute('aria-hidden', 'true'); if (openSheet._last && openSheet._last.focus) openSheet._last.focus(); }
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
        (c && c.phone ? '<a class="btn btn-line" target="_blank" rel="noopener" id="wa-link">' + icon('wa') + esc(t('wa_send')) + '</a>' : '') +
        (c && c.phone && (b.status === 'out' || b.status === 'confirmed') ? '<a class="btn btn-line" target="_blank" rel="noopener" id="rem-link">' + icon('bell') + esc(t('rem_btn')) + '</a>' : '') + '</div>' : '') +
      '<div class="grid2">' +
      fld(t('f_car'), '<select name="car">' + opts(S.cars.map(function (x) { return [x.id, carName(x.id)]; }), b.car) + '</select>', 'span2') +
      fld(t('f_cust'), '<select name="customer"><option value="">' + esc(t('new_cust')) + '</option>' + opts(custs.map(function (x) { return [x.id, x.name + (x.phone ? ', ' + x.phone : '')]; }), b.customer) + '</select>', 'span2') +
      '<div class="new-cust span2 grid2"' + (b.customer ? ' hidden' : '') + '>' + fld(t('f_name'), '<input name="cname" autocomplete="off">') + fld(t('f_phone'), '<input name="cphone" type="tel" autocomplete="off">') + '</div>' +
      fld(t('f_pd'), '<input name="pd" type="datetime-local" value="' + esc(b.pd) + '">') + fld(t('f_rd'), '<input name="rd" type="datetime-local" value="' + esc(b.rd) + '">') +
      fld(t('f_pl'), '<select name="pl">' + opts(locs, b.pl) + '</select>') + fld(t('f_rl'), '<select name="rl">' + opts(locs, b.rl) + '</select>') +
      fld(t('f_months'), '<select name="months">' + opts([[0, t('mon_no')]].concat([1, 2, 3, 4, 5, 6].map(function (n) { return [n, monTxt(n)]; })), b.months || 0) + '</select>', 'span2') +
      '</div><p class="warn" id="busy-w"></p><p class="warn" id="mon-w"></p>' +
      (b.disc || b.credit ? '<p class="muted small">' + [b.disc ? t('bk_disc', { p: M(-b.disc) }) : '', b.credit ? t('bk_credit', { p: M(-b.credit) }) : ''].filter(Boolean).map(esc).join(', ') + '</p>' : '') +
      '<div class="checks"><label class="check"><input type="checkbox" name="full"' + (b.full ? ' checked' : '') + '> ' + esc(t('f_full')) + '</label>' +
      '<label class="check"><input type="checkbox" name="driver"' + (b.driver ? ' checked' : '') + '> ' + esc(t('f_driver')) + '</label>' +
      '<label class="check"><input type="checkbox" name="green"' + (b.green ? ' checked' : '') + '> ' + esc(t('f_green')) + '</label>' +
      fld(t('f_seats'), '<input name="seats" type="number" min="0" max="3" value="' + (b.seats[0] + b.seats[1] + b.seats[2]) + '">', 'small-fld') + '</div>' +
      '<div class="grid2">' + fld(t('f_total'), '<input name="total" type="number" min="0" step="1" value="' + b.total + '">') + fld(t('f_paid'), '<input name="paid" type="number" min="0" step="1" value="' + b.paid + '">') + '</div>' +
      '<p class="muted small"><span id="calc"></span> <button type="button" class="link-btn" id="use-calc">' + esc(t('use_price')) + '</button></p>' +
      '<fieldset class="bf-set"><legend>' + esc(t('bf_h')) + '</legend><div class="bf-ctl">' + bfControls(b, true) + '</div></fieldset>' +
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
        return { car: f.car.value, pd: f.pd.value, rd: f.rd.value, pl: f.pl.value, rl: f.rl.value, full: f.full.checked, driver: f.driver.checked, green: f.green.checked, seats: [0, Math.min(3, s), 0], payFull: false, months: +f.months.value || 0 };
      };
      var upd = function () {
        var x = read(), q = R.quote(S, x), mok = R.monthlyOk(R.carById(S, x.car));
        q.total = Math.max(0, q.total - (b.disc || 0) - (b.credit || 0));
        $('#calc', inn).textContent = q.days ? t('recalc', { sum: M(q.total) }) + ', ' + (q.months ? monTxt(q.months) : daysTxt(q.days)) : '';
        $('#busy-w', inn).textContent = q.days && R.busy(S, x.car, x.pd, x.rd, b.id) ? t('busy_warn') : '';
        $('#mon-w', inn).textContent = x.months && !mok ? t('mon_not_on') : '';
        return q;
      };
      var monRd = function () { var n = +f.months.value || 0, a = R.parse(f.pd.value); if (n && a) f.rd.value = R.isoDT(R.addMonths(a, n)); };
      f.months.addEventListener('change', monRd);
      f.pd.addEventListener('change', function () { if (+f.months.value) monRd(); });
      upd();
      ['car', 'pd', 'rd', 'pl', 'rl', 'full', 'driver', 'green', 'seats', 'months'].forEach(function (n) { f[n].addEventListener('change', upd); });
      f.customer.addEventListener('change', function () { $('.new-cust', inn).hidden = !!f.customer.value; });
      f.fine.addEventListener('change', function () { $('.bf-amt', inn).hidden = $('.bf-paid', inn).hidden = !f.fine.checked; });
      $('#use-calc', inn).addEventListener('click', function () { f.total.value = upd().total; });
      $$('[data-x]', inn).forEach(function (x) { x.addEventListener('click', closeSheet); });
      $$('[data-set]', inn).forEach(function (x) { x.addEventListener('click', function () { f.status.value = x.dataset.set; f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit')); }); });
      var wl = $('#wa-link', inn);
      if (wl) {
        var cc = cust(b.customer);
        wl.href = 'https://wa.me/' + cc.phone.replace(/\D/g, '') + '?text=' + encodeURIComponent(t('wa_text', { name: cc.name.split(' ')[0], code: b.code, car: carName(b.car), from: fdt(b.pd), to: fdt(b.rd), place: locName(b.pl), total: M(b.total), paid: M(b.paid) }));
      }
      var rl = $('#rem-link', inn);
      if (rl) {
        rl.href = waHref(cust(b.customer).phone, remMsg(b).text);
        rl.addEventListener('click', function () { var n = dayDiff(b.rd); if (n != null && n >= 0) markRem(b.id, n); });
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
        if (!cid) cid = R.newCustomer(S, { name: f.cname.value.trim(), phone: f.cphone.value.trim(), email: f.email.value.trim() }).id;
        var rec = id ? findB(id) : { id: 'b' + Date.now(), code: R.code(), created: R.isoDT(new Date()) };
        Object.assign(rec, x, { customer: cid, total: Math.max(0, Math.round(+f.total.value || 0)), paid: Math.max(0, Math.round(+f.paid.value || 0)), status: f.status.value, source: f.source.value, flight: f.flight.value.trim(), note: f.note.value.trim(), email: f.email.value.trim() });
        rec.acc = f.acc.checked; rec.fine = f.fine.checked; rec.fineAmt = Math.max(0, Math.round(+f.fineAmt.value || 0)); rec.finePaid = rec.fine && f.finePaid.checked;
        if (!id) S.bookings.push(rec);
        syncBFine(rec);
        save(); closeSheet(); toast(t('saved')); render();
      });
    });
  }

  function carState(c) {
    var now = new Date();
    var cur = S.bookings.filter(function (b) { return b.car === c.id && b.status !== 'cancelled' && R.parse(b.pd) <= now && R.parse(b.rd) > now; })[0];
    return cur ? t('rented_until', { d: fdt(cur.rd) }) : t('free');
  }
  function carSt(c) {
    var now = new Date(), next = null;
    if (c.active === false) return { k: 'off' };
    var blk = (S.blocks || []).filter(function (x) { return x.car === c.id && R.parse(x.from) <= now && R.addDays(R.parse(x.to), 1) > now; })[0];
    if (blk) return { k: 'svc', until: R.addDays(R.parse(blk.to), 1) };
    var mine = S.bookings.filter(function (b) { return b.car === c.id && b.status !== 'cancelled' && b.status !== 'returned'; });
    var cur = mine.filter(function (b) { return R.parse(b.pd) <= now && R.parse(b.rd) > now; })[0];
    if (cur) return { k: 'out', until: cur.rd };
    mine.forEach(function (b) { var d = R.parse(b.pd); if (d > now && (!next || d < next)) next = d; });
    (S.blocks || []).forEach(function (x) { var d = R.parse(x.from); if (x.car === c.id && d > now && (!next || d < next)) next = d; });
    return { k: 'free', next: next && next - now < 30 * 864e5 ? next : null };
  }
  var carF = 'all';
  function vCars(v) {
    var m = new Date().getMonth(), sts = {};
    S.cars.forEach(function (c) { sts[c.id] = carSt(c); });
    var cnt = function (k) { return S.cars.filter(function (c) { return k === 'all' || sts[c.id].k === k; }).length; };
    var fl = [['all', t('all')], ['free', t('cf_free')], ['out', t('cf_out')], ['svc', t('cf_svc')], ['off', t('cf_off')]].filter(function (x) { return x[0] === 'all' || x[0] === 'free' || x[0] === 'out' || cnt(x[0]) > 0; });
    if (!fl.some(function (x) { return x[0] === carF; })) carF = 'all';
    var list = S.cars.filter(function (c) { return carF === 'all' || sts[c.id].k === carF; });
    var short = { day: 'numeric', month: 'short' };
    var tagOf = function (st) {
      if (st.k === 'off') return '<span class="tag">' + esc(t('cf_off1')) + '</span>';
      if (st.k === 'svc') return '<span class="tag busy">' + esc(t('block')) + '</span><small>' + esc(t('c_until', { d: fd(st.until, short) })) + '</small>';
      if (st.k === 'out') return '<span class="tag busy">' + esc(t('cf_out1')) + '</span><small>' + esc(t('c_until', { d: fdt(st.until) })) + '</small>';
      return '<span class="tag ok">' + esc(t('free')) + '</span>' + (st.next ? '<small>' + esc(t('c_booked', { d: fd(st.next, short) })) + '</small>' : '');
    };
    v.innerHTML = head(t('nav_cars'), '<button class="btn btn-sun" type="button" id="car-new">' + icon('plus') + esc(t('add_car')) + '</button>') +
      '<div class="chips car-f" role="group" aria-label="' + esc(t('cf_label')) + '">' + fl.map(function (x) { return '<button type="button" class="chip" data-cf="' + x[0] + '" aria-pressed="' + (carF === x[0]) + '">' + esc(x[1]) + ' <small>' + cnt(x[0]) + '</small></button>'; }).join('') + '</div>' +
      (list.length ? '<div class="car-grid">' + list.map(function (c) {
        return '<button type="button" class="car-tile' + (c.active === false ? ' off' : '') + '" data-c="' + c.id + '"><span class="ct-pic">' + (R.photoOf(S, c) ? '<img src="' + esc(R.photoOf(S, c)) + '" alt="" width="240" height="135">' : art(c)) + '</span>' +
          '<b>' + esc(c.name) + '</b><span class="muted">' + esc(t('c_' + c.cls)) + (c.plate ? ', ' + esc(c.plate) : '') + '</span>' +
          '<span class="ct-st">' + tagOf(sts[c.id]) + '</span>' +
          '<span class="ct-row"><span>' + M(c.prices[m]) + ' <small>' + esc(t('per_day')) + '</small></span>' +
          (R.monthlyOk(c) ? '<span class="tag mon">' + esc(t('mon_tag', { p: M(c.monthly.price) })) + '</span>' : '') + '</span></button>';
      }).join('') + '</div>' : '<p class="muted">' + esc(t('cf_none')) + '</p>') + finesCard();
    $('#fine-new', v).addEventListener('click', function () { editFine(null); });
    $$('[data-fine]', v).forEach(function (b) { b.addEventListener('click', function () { editFine(b.dataset.fine); }); });
    $$('[data-cf]', v).forEach(function (b) { b.addEventListener('click', function () { carF = b.dataset.cf; render(); var nb = $('[data-cf="' + carF + '"]'); if (nb) nb.focus(); }); });
    $$('[data-c]', v).forEach(function (b) { b.addEventListener('click', function () { editCar(b.dataset.c); }); });
    $('#car-new').addEventListener('click', function () { editCar(null); });
  }
  function editCar(id, focus) {
    var c = id ? R.carById(S, id) : { id: '', name: '', cls: 'economy', body: 'hatch', seats: 5, doors: 5, bags: 2, gear: 'M', fuel: 'p', color: '#9AA3A8', year: new Date().getFullYear(), prices: [25, 25, 26, 30, 35, 45, 57, 60, 44, 32, 25, 28], active: true, photo: '', purchase: 15000, bought: R.iso(new Date()), incomeBefore: 0, costsBefore: 0, plate: '',
      spec: { engine: '', hp: 0, cons: 0, boot: 0, abg: 6, ac: 'a', isofix: true, abs: true }, monthly: { on: false, price: 0 } };
    var photo0 = id ? R.photoOf(S, c) : '', photo = photo0, sp = c.spec || {}, mo = c.monthly || { on: false, price: 0 }, sibs = id ? R.siblings(S, c) : [];
    var cm = new Date().getMonth();
    var html = '<div class="sh-head"><h2 id="sheet-h">' + esc(c.name || t('add_car')) + '</h2><button class="icon-btn" type="button" data-x aria-label="' + esc(t('close')) + '">' + icon('x') + '</button></div>' +
      '<form class="sh-body" id="car-form" novalidate>' + (sibs.length ? '<p class="muted small">' + esc(t('car_sibs', { n: sibs.length + 1 })) + '</p>' : '') + '<div class="car-prev" id="car-prev"></div>' +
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
      '<h3 id="car-mt">' + esc(t('mt_car_h')) + '</h3><div class="grid2">' + fld(t('f_svc_last'), '<input name="svcLast" type="date" value="' + esc(c.svcLast || '') + '">') + fld(t('f_svc_next'), '<input name="svcNext" type="date" value="' + esc(c.svcNext || '') + '">') +
      fld(t('f_reg'), '<input name="regUntil" type="date" value="' + esc(c.regUntil || '') + '">') + fld(t('f_tyres'), '<select name="tyres">' + opts([['summer', t('ty_summer')], ['winter', t('ty_winter')], ['all', t('ty_all')]], c.tyres || 'summer') + '</select>') + '</div><p class="muted small">' + esc(t('mt_car_note')) + '</p>' +
      '<h3>' + esc(t('mon_h')) + '</h3><label class="check"><input type="checkbox" name="mon_on"' + (mo.on ? ' checked' : '') + '> ' + esc(t('mon_on')) + '</label>' +
      fld(t('mon_price'), '<input name="mon_price" type="number" min="0" step="10" inputmode="numeric" value="' + (mo.price || '') + '">') + '<p class="muted small" id="mon-hint"></p>' +
      '<h3>' + esc(t('spec_h')) + '</h3><div class="grid2">' + fld(t('sp_engine'), '<input name="engine" value="' + esc(sp.engine || '') + '" placeholder="1.5 dCi">') + fld(t('sp_hp'), '<input name="hp" type="number" min="0" max="900" value="' + (sp.hp || '') + '">') +
      fld(t('sp_cons'), '<input name="cons" type="number" min="0" max="30" step="0.1" value="' + (sp.cons || '') + '">') + fld(t('sp_boot'), '<input name="boot" type="number" min="0" max="5000" value="' + (sp.boot || '') + '">') +
      fld(t('sp_abg'), '<input name="abg" type="number" min="0" max="12" value="' + (sp.abg || 0) + '">') + fld(t('sp_doors'), '<input name="doors" type="number" min="2" max="5" value="' + (c.doors || 5) + '">') +
      fld(t('sp_ac'), '<select name="ac">' + opts([['a', t('ac_a')], ['m', t('ac_m')], ['n', t('ac_n')]], sp.ac || 'm') + '</select>', 'span2') + '</div>' +
      '<fieldset class="chk-grid"><legend class="sr">' + esc(t('spec_h')) + '</legend>' + EQK.map(function (k) { return '<label class="check"><input type="checkbox" name="eq_' + k + '"' + (sp[k] ? ' checked' : '') + '> ' + esc(t('eq_' + k)) + '</label>'; }).join('') + '</fieldset>' +
      '<div class="sh-foot"><button class="btn btn-sun" type="submit">' + esc(t('save')) + '</button><button class="btn btn-line" type="button" data-x>' + esc(t('close')) + '</button>' + (id ? '<button class="link-btn danger" type="button" id="del">' + esc(t('del')) + '</button>' : '') + '</div></form>';
    openSheet(html, function (inn) {
      var f = $('#car-form', inn);
      var prev = function () {
        var tmp = { name: f.name.value || ' ', body: f.body.value, color: f.color.value };
        $('#car-prev', inn).innerHTML = photo ? '<img src="' + esc(photo) + '" alt="" width="480" height="270">' : art(tmp);
      };
      prev();
      if (focus === 'mt') { var mh0 = $('#car-mt', inn); if (mh0) { mh0.scrollIntoView({ block: 'start' }); f.svcLast.focus({ preventScroll: true }); } }
      ['body', 'color', 'name'].forEach(function (n) { f[n].addEventListener('input', prev); });
      var mh = function () { $('#mon-hint', inn).textContent = t('mon_hint', { p: M(c.prices[cm] * 30) }); };
      mh();
      f.mon_on.addEventListener('change', function () { if (f.mon_on.checked && !+f.mon_price.value) f.mon_price.value = Math.round(c.prices[cm] * 30 * 0.6 / 10) * 10; });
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
          year: +f.year.value, plate: f.plate.value.trim(), bought: f.bought.value, purchase: +f.purchase.value || 0, incomeBefore: +f.incomeBefore.value || 0, costsBefore: +f.costsBefore.value || 0, active: f.active.checked,
          doors: Math.max(2, Math.min(5, +f.doors.value || 5)), monthly: { on: f.mon_on.checked && +f.mon_price.value > 0, price: Math.max(0, Math.round(+f.mon_price.value || 0)) } });
        var ns = { engine: f.engine.value.trim().slice(0, 30), hp: Math.max(0, Math.round(+f.hp.value || 0)), cons: Math.max(0, Math.round((+f.cons.value || 0) * 10) / 10), boot: Math.max(0, Math.round(+f.boot.value || 0)), abg: Math.max(0, Math.round(+f.abg.value || 0)), ac: ['a', 'm', 'n'].indexOf(f.ac.value) > -1 ? f.ac.value : 'm' };
        EQK.forEach(function (k) { ns[k] = f['eq_' + k].checked; });
        rec.spec = ns;
        var nl = f.svcLast.value, nn = f.svcNext.value;
        if (nl && nl !== (c.svcLast || '') && (!nn || nn <= nl || nn === (c.svcNext || ''))) { var dn = R.parse(nl); dn.setFullYear(dn.getFullYear() + 1); nn = R.iso(dn); }
        Object.assign(rec, { svcLast: nl, svcNext: nn, regUntil: f.regUntil.value, tyres: f.tyres.value });
        if (!id) {
          var same = S.cars.filter(function (k) { return k.name.trim().toLowerCase() === rec.name.toLowerCase(); })[0];
          rec.model = same ? R.modelOf(same) : rec.id; rec.prices = same ? same.prices.slice() : rec.prices;
          S.cars.push(rec);
        }
        var mates = R.siblings(S, rec);
        if (photo !== photo0) { rec.photo = photo; mates.forEach(function (k) { k.photo = ''; }); }
        mates.forEach(function (k) {
          ['name', 'cls', 'body', 'seats', 'doors', 'bags', 'gear', 'fuel'].forEach(function (x) { k[x] = rec[x]; });
          k.prices = rec.prices.slice(); k.monthly = { on: rec.monthly.on, price: rec.monthly.price }; k.spec = JSON.parse(JSON.stringify(rec.spec));
        });
        try { localStorage.setItem(R.KEY, JSON.stringify(S)); } catch (er) { S = R.load(); $('#ph-w', inn).textContent = t('photo_big'); return; }
        closeSheet(); toast(t('saved')); render();
      });
    });
  }

  var pState = { m: new Date().getMonth(), cls: '', pct: 10 };
  function vPrices(v) {
    var months = []; for (var i = 0; i < 12; i++) months.push(i);
    var cm = new Date().getMonth();
    var tbl = '<div class="table-wrap prices-wrap"><table class="tbl prices"><thead><tr><th class="stick">' + esc(t('col_car')) + '</th>' + months.map(function (m) { return '<th class="num' + (m === cm ? ' cur' : '') + '">' + esc(monthName(m, 'short')) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      R.models(S).map(function (c) { return '<tr><th class="stick" scope="row">' + esc(c.name) + '<small>' + esc(t('c_' + c.cls)) + (c.total > 1 ? ', ' + esc(t('n_cars', { n: c.total })) : '') + '</small></th>' + months.map(function (m) { return '<td class="' + (m === cm ? 'cur' : '') + '"><input type="number" min="1" step="1" inputmode="numeric" data-car="' + c.id + '" data-m="' + m + '" value="' + c.prices[m] + '" aria-label="' + esc(c.name + ', ' + monthName(m)) + '"></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    var st = S.settings;
    var num = function (key, val, label) { return fld(label, '<input type="number" min="0" step="1" data-set="' + key + '" value="' + val + '"><em>€</em>', 'pct'); };
    var tiers = st.tiers.map(function (tr, i) { return fld(t('tier_row', { n: tr[0] }), '<input type="number" step="1" data-tier="' + i + '" value="' + Math.round((tr[1] - 1) * 100) + '"><em>%</em>', 'pct'); }).join('');
    v.innerHTML = head(t('nav_prices')) + '<p class="muted">' + esc(t('prices_lead')) + '</p>' +
      '<section class="card"><h2>' + esc(t('bulk_h')) + '</h2><div class="bulk">' + fld(t('bulk_month'), '<select id="bk-m">' + opts(months.map(function (m) { return [m, monthName(m)]; }), pState.m) + '</select>') +
      fld(t('bulk_cls'), '<select id="bk-c"><option value="">' + esc(t('all')) + '</option>' + opts(S.classes.map(function (k) { return [k, t('c_' + k)]; }), pState.cls) + '</select>') +
      fld(t('bulk_pct'), '<input id="bk-p" type="number" step="1" value="' + pState.pct + '">') + '<button class="btn btn-sea" type="button" id="bk-go">' + esc(t('bulk_apply')) + '</button></div></section>' +
      '<section class="card flush">' + tbl + '</section>' +
      '<div class="cards2"><section class="card"><h2>' + esc(t('tiers_h')) + '</h2><div class="grid2">' + tiers + '</div>' + tierEx() + '</section>' +
      '<section class="card"><h2>' + esc(t('extras_h')) + '</h2><div class="grid2">' + num('seatDay', st.seatDay, t('seat_day')) + num('seatMax', st.seatMax, t('seat_max')) + num('driverDay', st.driverDay, t('driver_day')) + num('driverMax', st.driverMax, t('driver_max')) + num('nightFee', st.nightFee, t('night_fee')) + num('greenCard', st.greenCard, t('green_fee')) + '</div></section>' +
      '<section class="card"><h2>' + esc(t('dep_h')) + '</h2><table class="tbl mini"><thead><tr><th>' + esc(t('f_cls')) + '</th><th>' + esc(t('dep')) + ', €</th><th>' + esc(t('fullins')) + ', €</th></tr></thead><tbody>' +
      S.classes.map(function (k) { return '<tr><td>' + esc(t('c_' + k)) + '</td><td><input type="number" min="0" data-dep="' + k + '" value="' + S.deposit[k] + '" aria-label="' + esc(t('dep') + ', ' + t('c_' + k)) + '"></td><td><input type="number" min="0" data-fi="' + k + '" value="' + S.fullIns[k] + '" aria-label="' + esc(t('fullins') + ', ' + t('c_' + k)) + '"></td></tr>'; }).join('') + '</tbody></table></section>' +
      '<section class="card"><h2>' + esc(t('loc_h')) + '</h2><table class="tbl mini"><tbody>' + S.locations.map(function (l) { return '<tr><td>' + esc(locName(l.id)) + '</td><td><input type="number" min="0" data-loc="' + l.id + '" value="' + l.fee + '" aria-label="' + esc(t('fee') + ', ' + locName(l.id)) + '"></td></tr>'; }).join('') + '</tbody></table></section></div>';
    var commit = function () { save(); toast(t('saved')); };
    var reTier = function () { var el = $('.tier-ex', v); if (el) el.outerHTML = tierEx(); };
    $$('input[data-car]', v).forEach(function (i) { i.addEventListener('change', function () { var n = Math.max(1, Math.round(+i.value || 1)); S.cars.forEach(function (c) { if (R.modelOf(c) === i.dataset.car) c.prices[+i.dataset.m] = n; }); i.value = n; commit(); }); });
    $$('input[data-set]', v).forEach(function (i) { i.addEventListener('change', function () { S.settings[i.dataset.set] = Math.max(0, Math.round(+i.value || 0)); commit(); }); });
    $$('input[data-tier]', v).forEach(function (i) { i.addEventListener('change', function () { S.settings.tiers[+i.dataset.tier][1] = 1 + (Math.round(+i.value || 0)) / 100; commit(); reTier(); }); });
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

  function dayWord(n) { return forms(n, D.day_forms); }
  function tierEx() {
    var tr = S.settings.tiers || [], cm = new Date().getMonth(), ex = S.cars.filter(function (c) { return c.active !== false; })[0];
    if (!ex || !tr.length) return '';
    var base = ex.prices[cm];
    var li = tr.map(function (x, i) {
      var nx = tr[i + 1], a = x[0], z = nx ? nx[0] - 1 : 0;
      var range = !nx ? a + '+ ' + dayWord(a) : (z === a ? a + ' ' + dayWord(a) : a + '–' + z + ' ' + dayWord(z));
      var pct = Math.round((x[1] - 1) * 100);
      return '<li><b>' + esc(range) + '</b><span class="' + (pct > 0 ? 'pct-up' : (pct < 0 ? 'pct-down' : '')) + '">' + esc(pct ? (pct > 0 ? '+' : '−') + Math.abs(pct) + ' %' : t('tier_base')) + '</span><span>' + esc(t('tier_perday', { p: M(base * x[1]) })) + '</span></li>';
    }).join('');
    return '<div class="tier-ex"><p>' + esc(t('tiers_note')) + '</p><p><b>' + esc(t('tier_ex', { car: ex.name, month: monthName(cm), p: M(base) })) + '</b></p><ul>' + li + '</ul></div>';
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
    var stats = custStats(), regN = S.settings.regN || 3;
    var tags = ['', 'regular', 'vip', 'bad'];
    cFilter.n = cFilter.n || 60;
    var cnt = function (g) { return Object.keys(S.customers).filter(function (k) { return !g || effTag(S.customers[k], stats[k]) === g; }).length; };
    v.innerHTML = head(t('nav_cust'), '<button class="btn btn-line" type="button" id="c-scan">' + icon('qr') + esc(t('cu_scan')) + '</button><button class="btn btn-sun" type="button" id="c-new">' + icon('plus') + esc(t('cu_add')) + '</button>') +
      '<details class="help"><summary>' + esc(t('cu_help_h')) + '</summary><ul>' + ['cu_help1', 'cu_help2', 'cu_help3', 'cu_help4', 'cu_help5'].map(function (k) { return '<li>' + esc(t(k, { n: regN })) + '</li>'; }).join('') + '</ul></details>' +
      '<div class="toolbar"><label class="search-inp">' + icon('search') + '<span class="sr">' + esc(t('cust_search')) + '</span><input type="search" id="c-q" placeholder="' + esc(t('cust_search')) + '" value="' + esc(cFilter.q) + '"></label></div>' +
      '<div class="chips">' + tags.map(function (g) { return '<button type="button" class="chip" data-tag="' + g + '" aria-pressed="' + (cFilter.tag === g) + '">' + esc(g ? t('tag_' + g) : t('all')) + ' <small>' + cnt(g) + '</small></button>'; }).join('') + '</div><div id="c-list"></div>';
    var CC = [t('col_no'), t('col_cust'), t('f_phone'), t('cu_code'), t('col_rentals'), t('col_spent'), t('col_last')];
    var st = function (c) { return stats[c.id] || { n: 0, sum: 0, last: '' }; };
    var fmC = fineMap(), dueBy = {};
    S.bookings.forEach(function (b) { if (bfItems(b, fmC).some(function (x) { return !x.paid; })) dueBy[b.customer] = 1; });
    var CG = [function (c) { return c.no || 0; }, function (c) { return c.name; }, function (c) { return c.phone; }, function (c) { return c.code || ''; }, function (c) { return st(c).n; }, function (c) { return st(c).sum; }, function (c) { return st(c).last; }];
    var draw = function () {
      var q = cFilter.q.toLowerCase().trim(), qd = q.replace(/\D/g, '');
      var list = Object.keys(S.customers).map(function (k) { return S.customers[k]; }).filter(function (c) {
        return (!cFilter.tag || effTag(c, stats[c.id]) === cFilter.tag) && (!q || (/^#\d+$/.test(q) ? q === '#' + c.no : (c.name + ' ' + c.phone + ' ' + (c.email || '') + ' ' + (c.code || '') + ' #' + c.no + ' ').toLowerCase().indexOf(q) > -1 || (qd.length >= 3 && c.phone.replace(/\D/g, '').indexOf(qd) > -1)));
      }).sort(function (a, b) { return st(b).sum - st(a).sum; });
      list = sorted('cu', list, CG);
      $('#c-list').innerHTML = sSel('cu', CC) + '<div class="table-wrap"><table class="tbl rows-m tb-cust"><thead><tr>' + CC.map(function (l, i) { return sTh('cu', i, l, i === 4 || i === 5 ? 'num' : ''); }).join('') + '</tr></thead><tbody>' +
        list.slice(0, cFilter.n).map(function (c) {
          var x = st(c), tg = effTag(c, x);
          return '<tr data-c="' + c.id + '" tabindex="0"><td class="code">#' + c.no + '</td><td><b>' + esc(c.name) + '</b>' + (tg ? ' <span class="tag t-' + tg + '">' + esc(t('tag_' + tg)) + (tg === 'regular' && !c.tag ? ' <small>' + esc(t('tag_auto')) + '</small>' : '') + '</span>' : '') + (dueBy[c.id] ? ' <span class="bf-chip bf-due">' + esc(t('bf_cl_due')) + '</span>' : '') + '<small>' + esc(c.country || '') + '</small></td><td>' + esc(c.phone) + '</td><td class="code">' + esc(c.code || '') + '</td>' +
            '<td class="num" data-l="' + esc(t('col_rentals')) + ': ">' + x.n + '</td><td class="num">' + M(x.sum) + '</td><td>' + esc(x.last ? fd(R.parse(x.last), { day: 'numeric', month: 'short', year: 'numeric' }) : '—') + '</td></tr>';
        }).join('') + '</tbody></table></div>' + (list.length > cFilter.n ? '<button type="button" class="btn btn-line more-btn" id="c-more">' + esc(t('more', { n: list.length - cFilter.n })) + '</button>' : '') +
        (list.length ? '' : '<p class="muted">' + esc(t('none')) + '</p>');
      var mb = $('#c-more'); if (mb) mb.addEventListener('click', function () { cFilter.n += 60; draw(); });
      bindSort($('#c-list'), draw);
      $$('#c-list tr[data-c]').forEach(function (r) { r.addEventListener('click', function () { editCust(r.dataset.c); }); r.addEventListener('keydown', function (e) { if (e.key === 'Enter') editCust(r.dataset.c); }); });
    };
    draw();
    $('#c-q').addEventListener('input', function () { cFilter.q = this.value; cFilter.n = 60; draw(); });
    $$('.chip[data-tag]', v).forEach(function (c) { c.addEventListener('click', function () { cFilter.tag = c.dataset.tag; cFilter.n = 60; vCust(v); var nb = $('.chip[data-tag="' + cFilter.tag + '"]'); if (nb) nb.focus(); }); });
    $('#c-new').addEventListener('click', function () { editCust(null); });
    $('#c-scan').addEventListener('click', scanQr);
  }
  var SITE = location.origin + location.pathname.replace(/admin\/?(index\.html)?$/, '');
  function custFind(val) {
    val = String(val || '').trim(); if (!val) return null;
    var m = /[?&]ref=([A-Za-z0-9-]+)/.exec(val) || /#c=([A-Za-z0-9-]+)/.exec(val);
    if (m) return R.byCode(S, decodeURIComponent(m[1]));
    var c = R.byCode(S, val); if (c) return c;
    var n = val.replace(/^#/, '');
    if (/^\d{1,6}$/.test(n)) for (var k in S.customers) if (String(S.customers[k].no) === n) return S.customers[k];
    return R.byContact(S, val);
  }
  function scanQr() {
    var can = 'BarcodeDetector' in window && navigator.mediaDevices && navigator.mediaDevices.getUserMedia, stream = null, alive = true;
    var html = '<div class="sh-head"><h2 id="sheet-h">' + esc(t('scan_h')) + '</h2><button class="icon-btn" type="button" data-x aria-label="' + esc(t('close')) + '">' + icon('x') + '</button></div>' +
      '<div class="sh-body">' + (can ? '<div class="scan-v"><video playsinline muted></video><i aria-hidden="true"></i></div><p class="muted" id="scan-st">' + esc(t('scan_p')) + '</p>' : '<p class="muted">' + esc(t('scan_no')) + '</p>') +
      '<form id="scan-f" class="scan-f" novalidate>' + fld(t('scan_manual'), '<input name="q" autocomplete="off" autocapitalize="characters" spellcheck="false">') + '<button class="btn btn-sea" type="submit">' + esc(t('scan_find')) + '</button></form><p class="warn" id="scan-w"></p></div>';
    openSheet(html, function (inn) {
      var stop = function () { alive = false; if (stream) stream.getTracks().forEach(function (x) { x.stop(); }); stream = null; };
      closeSheet.cb = stop;
      $$('[data-x]', inn).forEach(function (x) { x.addEventListener('click', closeSheet); });
      var hit = function (val) { var c = custFind(val); if (c) { closeSheet(); editCust(c.id); return true; } $('#scan-w', inn).textContent = t('scan_none'); return false; };
      $('#scan-f', inn).addEventListener('submit', function (e) { e.preventDefault(); hit(this.q.value); });
      if (!can) return;
      var vid = $('video', inn), det = new window.BarcodeDetector({ formats: ['qr_code'] });
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (sm) {
        if (!alive) { sm.getTracks().forEach(function (x) { x.stop(); }); return; }
        stream = sm; vid.srcObject = sm; vid.play();
        var loop = function () {
          if (!alive) return;
          det.detect(vid).then(function (codes) { if (codes && codes[0] && hit(codes[0].rawValue)) return; setTimeout(loop, 250); }, function () { setTimeout(loop, 400); });
        };
        loop();
      }, function () { var st = $('#scan-st', inn); if (st) st.textContent = t('scan_denied'); var sv = $('.scan-v', inn); if (sv) sv.hidden = true; });
    });
  }
  function editCust(id) {
    if (!id) return newCust();
    var c = S.customers[id];
    var hist = S.bookings.filter(function (b) { return b.customer === id; }).sort(function (a, b) { return a.pd < b.pd ? 1 : -1; });
    var mb = R.member(S, id), refBy = c.ref && S.customers[c.ref];
    var lbox = '<h3>' + esc(t('cu_loy')) + '</h3><div class="loy-box"><div><span>' + esc(t('cu_code')) + '</span><b>' + esc(c.code || '—') + '</b></div>' +
      '<div><span>' + esc(t('cu_level')) + '</span><b>' + esc(lvName(mb.level)) + (mb.pct ? ', −' + mb.pct + ' %' : '') + '</b></div>' +
      '<div><span>' + esc(t('cu_days')) + '</span><b>' + mb.days + '</b>' + (mb.next ? '<small>' + esc(t('next_txt', { d: daysTxt(mb.next.left), lv: lvName(mb.level + 1) })) + '</small>' : '') + '</div>' +
      '<div><span>' + esc(t('cu_refs')) + '</span><b>' + esc(t('cu_refs_v', { n: mb.refs, k: mb.refsDone })) + '</b></div>' +
      '<div><span>' + esc(t('cu_credit')) + '</span><b>' + M(mb.credit) + '</b></div></div>' +
      (refBy ? '<p class="muted small">' + esc(t('cu_ref_by', { name: refBy.name })) + '</p>' : '');
    var stx = custStats()[id], url = R.refUrl(c, SITE), qr = R.qrSvg(url, 168), fm = fineMap();
    var qbox = '<h3>' + esc(t('cu_qr_h')) + '</h3><div class="qr-box"><div class="qr">' + qr + '</div><div><p>' + esc(t('cu_qr_p')) + '</p><p class="muted small">' + esc(t('cu_qr_link')) + ' <span class="code">' + esc(url.replace(/^https?:\/\//, '')) + '</span></p>' +
      (c.phone ? '<a class="btn btn-line" target="_blank" rel="noopener" href="' + esc(waHref(c.phone, t('cu_qr_wa', { name: c.name.split(' ')[0], url: url }))) + '">' + icon('wa') + esc(t('cu_qr_send')) + '</a>' : '') + '</div></div>';
    var html = '<div class="sh-head"><h2 id="sheet-h">' + esc(c.name) + ' <span class="code">#' + c.no + '</span></h2><button class="icon-btn" type="button" data-x aria-label="' + esc(t('close')) + '">' + icon('x') + '</button></div>' +
      '<form class="sh-body" id="cu-form" novalidate><div class="grid2">' + fld(t('f_name'), '<input name="name" value="' + esc(c.name) + '">', 'span2') + fld(t('f_phone'), '<input name="phone" type="tel" value="' + esc(c.phone) + '">') +
      fld(t('f_email'), '<input name="email" type="email" value="' + esc(c.email) + '">') + fld(t('country'), '<input name="country" value="' + esc(c.country) + '">') +
      fld(t('cu_status'), '<select name="tag">' + opts([['', t('tag_autoopt', { n: S.settings.regN || 3, now: effTag(c, stx) ? t('tag_' + effTag(c, stx)) : t('tag_') })], ['regular', t('tag_regular')], ['vip', t('tag_vip')], ['bad', t('tag_bad')], ['none', t('tag_none')]], c.tag || '') + '</select>') +
      fld(t('cu_lang'), '<select name="lang">' + opts([['', t('lang_auto')], ['me', t('ln_me')], ['en', t('ln_en')], ['ru', t('ln_ru')], ['de', t('ln_de')]], c.lang || '') + '</select>') + '</div>' +
      fld(t('f_note'), '<textarea name="note" rows="3">' + esc(c.note) + '</textarea>') +
      (c.phone ? '<a class="btn btn-line" target="_blank" rel="noopener" href="https://wa.me/' + c.phone.replace(/\D/g, '') + '">' + icon('wa') + 'WhatsApp</a>' : '') +
      lbox + qbox + '<h3>' + esc(t('history')) + '</h3><ul class="mini-list bh-list">' + hist.map(function (b) {
        var live2 = b.status === 'out' || b.status === 'returned';
        return '<li><button type="button" data-b="' + b.id + '"><b>' + esc(b.code) + '</b><span>' + esc(carName(b.car)) + '<small>' + esc(fdt(b.pd)) + ' – ' + esc(fdt(b.rd)) + ', ' + M(b.total) + '</small><span class="bf-chips" data-chips="' + b.id + '">' + bfChips(b, fm) + '</span></span>' + pill(b.status) + '</button>' +
          (live2 ? '<div class="bf-row" data-bf="' + b.id + '" role="group" aria-label="' + esc(t('bf_h') + ', ' + b.code) + '">' + bfControls(b, false) + '</div>' : '') + '</li>';
      }).join('') + '</ul>' +
      '<div class="sh-foot"><button class="btn btn-sun" type="submit">' + esc(t('save')) + '</button><button class="btn btn-line" type="button" data-x>' + esc(t('close')) + '</button></div></form>';
    openSheet(html, function (inn) {
      var f = $('#cu-form', inn);
      $$('[data-x]', inn).forEach(function (x) { x.addEventListener('click', closeSheet); });
      $$('[data-b]', inn).forEach(function (x) { x.addEventListener('click', function () { editBooking(x.dataset.b); }); });
      $$('[data-bf]', inn).forEach(function (row) {
        var b = findB(row.dataset.bf);
        $$('[data-k]', row).forEach(function (el) {
          el.addEventListener('change', function () {
            var k = el.dataset.k;
            if (k === 'fineAmt') b.fineAmt = Math.max(0, Math.round(+el.value || 0)); else b[k] = el.checked;
            if (k === 'fine' && !b.fine) b.finePaid = false;
            $('.bf-amt', row).hidden = $('.bf-paid', row).hidden = !b.fine;
            var fp = $('[data-k=finePaid]', row); if (fp) fp.checked = !!b.finePaid;
            syncBFine(b); save();
            $('[data-chips="' + b.id + '"]', inn).innerHTML = bfChips(b);
            toast(t('saved'));
          });
          if (el.dataset.k === 'fineAmt') el.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } });
        });
      });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        Object.assign(c, { name: f.name.value.trim() || c.name, phone: f.phone.value.trim(), email: f.email.value.trim(), country: f.country.value.trim(), tag: f.tag.value, note: f.note.value.trim(), lang: f.lang.value });
        save(); closeSheet(); toast(t('saved')); render();
      });
    });
  }

  function newCust() {
    var html = '<div class="sh-head"><h2 id="sheet-h">' + esc(t('cu_add')) + '</h2><button class="icon-btn" type="button" data-x aria-label="' + esc(t('close')) + '">' + icon('x') + '</button></div>' +
      '<form class="sh-body" id="nc-form" novalidate><div class="grid2">' + fld(t('f_name'), '<input name="name" autocomplete="off" required>', 'span2') + fld(t('f_phone'), '<input name="phone" type="tel" placeholder="+382">') +
      fld(t('f_email'), '<input name="email" type="email">') + fld(t('country'), '<input name="country">') +
      fld(t('cu_status'), '<select name="tag">' + opts([['', t('tag_autoopt', { n: S.settings.regN || 3, now: t('tag_') })], ['regular', t('tag_regular')], ['vip', t('tag_vip')], ['bad', t('tag_bad')], ['none', t('tag_none')]], '') + '</select>') +
      fld(t('cu_lang'), '<select name="lang">' + opts([['', t('lang_auto')], ['me', t('ln_me')], ['en', t('ln_en')], ['ru', t('ln_ru')], ['de', t('ln_de')]], '') + '</select>') +
      fld(t('cu_refby'), '<input name="ref" autocomplete="off" autocapitalize="characters" spellcheck="false">') + '</div>' +
      fld(t('f_note'), '<textarea name="note" rows="3"></textarea>') + '<p class="warn" id="nc-w"></p><p class="muted small">' + esc(t('cu_add_note')) + '</p>' +
      '<div class="sh-foot"><button class="btn btn-sun" type="submit">' + esc(t('save')) + '</button><button class="btn btn-line" type="button" data-x>' + esc(t('close')) + '</button></div></form>';
    openSheet(html, function (inn) {
      var f = $('#nc-form', inn);
      $$('[data-x]', inn).forEach(function (x) { x.addEventListener('click', closeSheet); });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var nm = f.name.value.trim(), ph = f.phone.value.trim(), w = $('#nc-w', inn);
        if (!nm) { w.textContent = t('cu_need'); f.name.focus(); return; }
        var dup = ph && R.byContact(S, ph) || (f.email.value.trim() && R.byContact(S, f.email.value.trim()));
        if (dup) { w.textContent = t('cu_dup', { name: dup.name, no: dup.no }); return; }
        var rb = f.ref.value.trim() ? R.byCode(S, f.ref.value) : null;
        if (f.ref.value.trim() && !rb) { w.textContent = t('mc_none_a'); f.ref.focus(); return; }
        var c = R.newCustomer(S, { name: nm, phone: ph, email: f.email.value.trim(), country: f.country.value.trim(), tag: f.tag.value, lang: f.lang.value, note: f.note.value.trim(), ref: rb ? rb.id : '' });
        save(); toast(t('saved')); render(); editCust(c.id);
      });
    });
  }

  var fPer = 'month', fFrom = '', fTo = '';
  function seasonStart(m) { return m === 11 ? 11 : (m < 2 ? -1 : Math.floor((m - 2) / 3) * 3 + 2); }
  function seasonKey(m) { var x = seasonStart(m); return x === 11 || x === -1 ? 'winter' : (x === 2 ? 'spring' : (x === 5 ? 'summer' : 'autumn')); }
  function period() {
    var n = new Date(), y = n.getFullYear(), m = n.getMonth(), td = today();
    if (fPer === 'today') return [td, R.addDays(td, 1)];
    if (fPer === 'month') return [new Date(y, m, 1), new Date(y, m + 1, 1)];
    if (fPer === 'prev') return [new Date(y, m - 1, 1), new Date(y, m, 1)];
    if (fPer === 'season') { var sm = seasonStart(m); return [new Date(y, sm, 1), new Date(y, sm + 3, 1)]; }
    if (fPer === 'half') return [new Date(y, m - 5, 1), new Date(y, m + 1, 1)];
    if (fPer === 'year') return [new Date(y, 0, 1), new Date(y + 1, 0, 1)];
    if (fPer === 'custom') {
      var a = R.parse(fFrom) || new Date(y, m, 1), b = R.parse(fTo) || td;
      if (b < a) { var x = a; a = b; b = x; }
      return [a, R.addDays(b, 1)];
    }
    return [new Date(2000, 0, 1), new Date(2100, 0, 1)];
  }
  function perTxt(p) { var o = { day: 'numeric', month: 'short', year: 'numeric' }, e = R.addDays(p[1], -1); return fPer === 'all' ? t('p_all') : (fPer === 'today' ? fd(p[0], o) : fd(p[0], o) + ' – ' + fd(e, o)); }
  function vFin(v) {
    var p = period(), all = fPer === 'all';
    var inP = function (s) { var d = R.parse(s); return d >= p[0] && d < p[1]; };
    var nowM = new Date();
    var rows = S.cars.map(function (c) {
      var inc = S.bookings.filter(function (b) { return b.car === c.id && live(b) && inP(b.pd); }).reduce(function (a, b) { return a + b.total; }, 0);
      inc += (S.income || []).filter(function (k) { return k.car === c.id && inP(k.date); }).reduce(function (a, k) { return a + k.amount; }, 0);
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
    var gen = S.costs.filter(function (k) { return !k.car && inP(k.date); }).reduce(function (a, k) { return a + k.amount; }, 0);
    tot.cost += gen;
    var oth = (S.income || []).filter(function (k) { return !k.car && inP(k.date); }).reduce(function (a, k) { return a + k.amount; }, 0);
    tot.inc += oth;
    var recM = (S.recurring || []).filter(function (r) { return r.on; }).reduce(function (a, r) { return a + r.amount; }, 0);
    var pers = [['today', t('p_today')], ['month', t('p_month')], ['prev', t('p_prev')], ['season', t('p_season', { s: t('season_' + seasonKey(nowM.getMonth())) })], ['half', t('p_half')], ['year', t('p_year', { y: nowM.getFullYear() })], ['all', t('p_all')], ['custom', t('p_custom')]];
    var pp = period();
    rows.sort(function (a, b) { return b.prof - a.prof; });
    var recent = S.costs.map(function (k) { return { k: k, inc: false }; }).concat((S.income || []).map(function (k) { return { k: k, inc: true }; })).sort(function (a, b) { return a.k.date < b.k.date ? 1 : -1; }).slice(0, 10);
    v.innerHTML = head(t('nav_fin'), '<button class="btn btn-line" type="button" id="inc-new">' + icon('plus') + esc(t('add_inc')) + '</button><button class="btn btn-sun" type="button" id="cost-new">' + icon('plus') + esc(t('add_cost')) + '</button>') + '<p class="muted">' + esc(t('fin_lead')) + '</p>' +
      '<div class="chips fin-per" role="group" aria-label="' + esc(t('p_label')) + '">' + pers.map(function (x) { return '<button type="button" class="chip" data-p="' + x[0] + '" aria-pressed="' + (fPer === x[0]) + '">' + (x[0] === 'custom' ? icon('cal') : '') + esc(x[1]) + '</button>'; }).join('') + '</div>' +
      (fPer === 'custom' ? '<div class="fin-dates">' + fld(t('p_from'), '<input type="date" id="f-from" value="' + R.iso(pp[0]) + '">') + fld(t('p_to'), '<input type="date" id="f-to" value="' + R.iso(R.addDays(pp[1], -1)) + '">') + '</div>' : '') +
      '<p class="fin-range muted">' + esc(perTxt(pp)) + '</p>' +
      '<div class="kpis">' + '<div class="kpi"><span>' + esc(t('income')) + '</span><b>' + M(tot.inc) + '</b></div><div class="kpi"><span>' + esc(t('costs')) + '</span><b>' + M(tot.cost) + '</b></div><div class="kpi"><span>' + esc(t('profit')) + '</span><b>' + M(tot.inc - tot.cost) + '</b></div></div>' +
      '<section class="card flush"><div class="table-wrap"><table class="tbl rows-m tb-fin"><thead><tr><th>' + esc(t('col_car')) + '</th><th class="num">' + esc(t('income')) + '</th><th class="num">' + esc(t('costs')) + '</th><th class="num">' + esc(t('profit')) + '</th><th>' + esc(t('payback')) + '</th></tr></thead><tbody>' +
      rows.map(function (r) {
        var pc = Math.max(0, Math.min(100, r.pct));
        return '<tr><td><b>' + esc(carName(r.c.id)) + '</b><small>' + M(r.c.purchase || 0) + '</small></td><td class="num" data-l="' + esc(t('income')) + ': ">' + M(r.inc) + '</td><td class="num" data-l="' + esc(t('costs')) + ': ">' + M(r.cost) + '</td><td class="num' + (r.prof < 0 ? ' due' : '') + '">' + M(r.prof) + '</td>' +
          '<td><div class="pay"><span class="pay-bar"><i style="width:' + pc + '%"></i></span><span>' + r.pct + '%' + (r.pct >= 100 ? ', ' + esc(t('paid_off')) : (r.left ? ', ' + esc(t('months_left', { n: r.left })) : '')) + '</span></div></td></tr>';
      }).join('') + (oth ? '<tr class="gen"><td><b>' + esc(t('oth_inc')) + '</b><small>' + esc(t('oth_sub')) + '</small></td><td class="num" data-l="' + esc(t('income')) + ': ">' + M(oth) + '</td><td></td><td class="num">' + M(oth) + '</td><td></td></tr>' : '') + (gen ? '<tr class="gen"><td><b>' + esc(t('gen_cost')) + '</b><small>' + esc(t('gen_sub')) + (recM ? ', ' + esc(t('rec_in', { s: M(recM) })) : '') + '</small></td><td></td><td class="num" data-l="' + esc(t('costs')) + ': ">' + M(gen) + '</td><td class="num due">' + M(-gen) + '</td><td></td></tr>' : '') + '</tbody><tfoot><tr><th>' + esc(t('total')) + '</th><th class="num">' + M(tot.inc) + '</th><th class="num">' + M(tot.cost) + '</th><th class="num">' + M(tot.inc - tot.cost) + '</th><th></th></tr></tfoot></table></div></section>' +
      recCard() +
      '<div class="cards2">' + chCard() +
      '<section class="card"><h2>' + esc(t('recent_ops')) + '</h2><ul class="mini-list">' + recent.map(function (x) { var k = x.k; return '<li><span class="ml-row"><b>' + esc(fd(R.parse(k.date))) + '</b><span>' + esc(k.car ? carName(k.car) : (x.inc ? t('oth_inc') : t('gen_cost'))) + '<small>' + esc(x.inc ? t('ic_' + k.cat) : t('cat_' + k.cat)) + (k.note && k.note !== t('cat_' + k.cat) ? ', ' + esc(k.note) : '') + '</small></span>' + (k.photo ? '<button type="button" class="icon-btn ph-btn" data-ph="' + esc(k.id) + '" aria-label="' + esc(t('cost_photo_v')) + '">' + icon('camera') + '</button>' : '') + '<b class="' + (x.inc ? 'pos' : 'neg') + '">' + (x.inc ? '+' : '−') + M(k.amount) + '</b></span></li>'; }).join('') + '</ul></section></div>';
    $$('.chip[data-p]', v).forEach(function (c) { c.addEventListener('click', function () { fPer = c.dataset.p; render(); var nb = $('.chip[data-p="' + fPer + '"]'); if (nb) nb.focus(); }); });
    var fdA = $('#f-from', v), fdB = $('#f-to', v);
    if (fdA) { fdA.addEventListener('change', function () { fFrom = fdA.value; render(); $('#f-from').focus(); }); fdB.addEventListener('change', function () { fTo = fdB.value; render(); $('#f-to').focus(); }); }
    $('#cost-new').addEventListener('click', addCost);
    $('#inc-new').addEventListener('click', addIncome);
    $$('[data-ph]', v).forEach(function (b) {
      b.addEventListener('click', function () {
        var k = S.costs.filter(function (x) { return x.id === b.dataset.ph; })[0]; if (!k) return;
        openSheet('<div class="sh-head"><h2 id="sheet-h">' + esc(t('cost_photo')) + ', ' + esc(fd(R.parse(k.date))) + '</h2><button class="icon-btn" type="button" data-x aria-label="' + esc(t('close')) + '">' + icon('x') + '</button></div><div class="sh-body"><img class="ph-full" src="' + k.photo + '" alt="' + esc(t('cost_photo') + ', ' + (k.car ? carName(k.car) : t('gen_cost')) + ', ' + M(k.amount)) + '"><p class="muted">' + esc((k.car ? carName(k.car) : t('gen_cost')) + ', ' + t('cat_' + k.cat) + (k.note ? ', ' + k.note : '') + ', ' + M(k.amount)) + '</p></div>', function (inn) { $$('[data-x]', inn).forEach(function (x) { x.addEventListener('click', closeSheet); }); });
      });
    });
    bindRec(v);
    bindChart($('.ch-card', v));
  }
  function addCost() {
    var cats = ['fuel', 'service', 'tyres', 'insurance', 'wash', 'repair', 'fine', 'salary', 'rent', 'ads', 'fees', 'acct', 'leasing', 'other'], photo = '';
    var html = '<div class="sh-head"><h2 id="sheet-h">' + esc(t('add_cost')) + '</h2><button class="icon-btn" type="button" data-x aria-label="' + esc(t('close')) + '">' + icon('x') + '</button></div>' +
      '<form class="sh-body" id="co-form" novalidate><div class="grid2">' + fld(t('f_car'), '<select name="car">' + opts([['', t('gen_cost')]].concat(S.cars.map(function (x) { return [x.id, carName(x.id)]; })), S.cars[0].id) + '</select>', 'span2') +
      fld(t('cost_cat'), '<select name="cat">' + opts(cats.map(function (k) { return [k, t('cat_' + k)]; }), 'service') + '</select>') + fld(t('date'), '<input name="date" type="date" value="' + R.iso(new Date()) + '">') +
      fld(t('amount'), '<input name="amount" type="number" min="1" step="1" inputmode="numeric" required><em>€</em>', 'pct') + fld(t('f_note'), '<input name="note">') + '</div>' +
      '<div class="photo-row"><label class="btn btn-line">' + icon('camera') + esc(t('cost_photo')) + '<input type="file" accept="image/*" capture="environment" id="co-ph" class="sr"></label><span class="co-prev" id="co-prev"></span></div><p class="warn" id="co-w"></p>' +
      '<div class="sh-foot"><button class="btn btn-sun" type="submit">' + esc(t('save')) + '</button><button class="btn btn-line" type="button" data-x>' + esc(t('close')) + '</button></div></form>';
    openSheet(html, function (inn) {
      var f = $('#co-form', inn);
      $$('[data-x]', inn).forEach(function (x) { x.addEventListener('click', closeSheet); });
      $('#co-ph', inn).addEventListener('change', function () {
        var file = this.files && this.files[0]; if (!file) return;
        var img = new Image(), rd = new FileReader();
        rd.onload = function () {
          img.onload = function () {
            var w = Math.min(900, img.width), h = Math.round(img.height * w / img.width), cv = document.createElement('canvas');
            cv.width = w; cv.height = h; cv.getContext('2d').drawImage(img, 0, 0, w, h);
            var data = cv.toDataURL('image/jpeg', 0.7);
            if (data.length > 400000) { $('#co-w', inn).textContent = t('photo_big'); return; }
            photo = data; $('#co-w', inn).textContent = '';
            $('#co-prev', inn).innerHTML = '<img src="' + data + '" alt="' + esc(t('cost_photo')) + '" width="64" height="' + Math.round(64 * h / w) + '">';
          };
          img.src = rd.result;
        };
        rd.readAsDataURL(file);
      });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var a = Math.round(+f.amount.value || 0); if (a <= 0) { f.amount.focus(); return; }
        var rec = { id: 'k' + Date.now(), car: f.car.value, date: f.date.value, cat: f.cat.value, amount: a, note: f.note.value.trim() };
        if (photo) rec.photo = photo;
        S.costs.push(rec);
        try { localStorage.setItem(R.KEY, JSON.stringify(S)); } catch (er) { S.costs.pop(); $('#co-w', inn).textContent = t('photo_big'); return; }
        closeSheet(); toast(t('saved')); render();
      });
    });
  }

  var INC_CATS = ['transfer', 'damage', 'fine', 'sale', 'other'];
  function addIncome() {
    var html = '<div class="sh-head"><h2 id="sheet-h">' + esc(t('add_inc')) + '</h2><button class="icon-btn" type="button" data-x aria-label="' + esc(t('close')) + '">' + icon('x') + '</button></div>' +
      '<form class="sh-body" id="in-form" novalidate><div class="grid2">' + fld(t('f_car'), '<select name="car">' + opts([['', t('inc_nocar')]].concat(S.cars.map(function (x) { return [x.id, carName(x.id)]; })), '') + '</select>', 'span2') +
      fld(t('cost_cat'), '<select name="cat">' + opts(INC_CATS.map(function (k) { return [k, t('ic_' + k)]; }), 'transfer') + '</select>') + fld(t('date'), '<input name="date" type="date" value="' + R.iso(new Date()) + '">') +
      fld(t('amount'), '<input name="amount" type="number" min="1" step="1" inputmode="numeric" required><em>€</em>', 'pct') + fld(t('f_note'), '<input name="note">') + '</div>' +
      '<div class="sh-foot"><button class="btn btn-sun" type="submit">' + esc(t('save')) + '</button><button class="btn btn-line" type="button" data-x>' + esc(t('close')) + '</button></div></form>';
    openSheet(html, function (inn) {
      var f = $('#in-form', inn);
      $$('[data-x]', inn).forEach(function (x) { x.addEventListener('click', closeSheet); });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var a = Math.round(+f.amount.value || 0); if (a <= 0) { f.amount.focus(); return; }
        S.income = S.income || [];
        S.income.push({ id: 'in' + Date.now(), car: f.car.value, date: f.date.value || R.iso(new Date()), cat: f.cat.value, amount: a, note: f.note.value.trim() });
        save(); closeSheet(); toast(t('saved')); render();
      });
    });
  }
  var REC_CATS = ['salary', 'acct', 'rent', 'ads', 'insurance', 'leasing', 'other'];
  function recCard() {
    var rs = S.recurring || [], tot = rs.filter(function (r) { return r.on; }).reduce(function (a, r) { return a + r.amount; }, 0);
    return '<section class="card rec-card"><div class="card-h"><h2>' + icon('repeat') + esc(t('rec_h')) + '</h2><button class="btn btn-line" type="button" id="rec-new">' + icon('plus') + esc(t('rec_add')) + '</button></div><p class="muted small">' + esc(t('rec_lead')) + '</p>' +
      (rs.length ? '<ul class="mini-list">' + rs.map(function (r) {
        return '<li><button type="button" data-rp="' + r.id + '"' + (r.on ? '' : ' class="off"') + '><b>' + esc(t('rec_day', { d: r.day })) + '</b><span>' + esc(r.name) + '<small>' + esc(t('cat_' + r.cat)) + ', ' + esc(r.car ? carName(r.car) : t('gen_cost')) + ', ' + esc(r.on ? t('rec_next', { d: fd(R.parse(r.next), { day: 'numeric', month: 'short' }) }) : t('rec_off')) + '</small></span><b>' + M(r.amount) + '</b></button></li>';
      }).join('') + '</ul><p class="rec-tot"><span>' + esc(t('rec_tot')) + '</span><b>' + M(tot) + '</b></p>' : '<p class="muted">' + esc(t('none')) + '</p>') + '</section>';
  }
  function bindRec(v) {
    $('#rec-new', v).addEventListener('click', function () { editRec(null); });
    $$('[data-rp]', v).forEach(function (b) { b.addEventListener('click', function () { editRec(b.dataset.rp); }); });
  }
  function editRec(id) {
    S.recurring = S.recurring || [];
    var r = id ? S.recurring.filter(function (x) { return x.id === id; })[0] : { name: '', cat: 'salary', amount: '', day: 5, car: '', on: true };
    var html = '<div class="sh-head"><h2 id="sheet-h">' + esc(id ? r.name : t('rec_add')) + '</h2><button class="icon-btn" type="button" data-x aria-label="' + esc(t('close')) + '">' + icon('x') + '</button></div>' +
      '<form class="sh-body" id="rp-form" novalidate><div class="grid2">' + fld(t('rec_name'), '<input name="name" value="' + esc(r.name) + '" placeholder="' + esc(t('rec_name_ph')) + '" required>', 'span2') +
      fld(t('cost_cat'), '<select name="cat">' + opts(REC_CATS.map(function (k) { return [k, t('cat_' + k)]; }), r.cat) + '</select>') +
      fld(t('amount'), '<input name="amount" type="number" min="1" step="1" inputmode="numeric" value="' + esc(r.amount) + '" required><em>€</em>', 'pct') +
      fld(t('rec_dayl'), '<input name="day" type="number" min="1" max="28" step="1" value="' + r.day + '">') +
      fld(t('f_car'), '<select name="car">' + opts([['', t('rec_nocar')]].concat(S.cars.map(function (x) { return [x.id, carName(x.id)]; })), r.car) + '</select>') + '</div>' +
      '<label class="check"><input type="checkbox" name="on"' + (r.on ? ' checked' : '') + '> ' + esc(t('rec_on')) + '</label><p class="muted small">' + esc(t('rec_note')) + '</p><p class="warn" id="rp-w"></p>' +
      '<div class="sh-foot"><button class="btn btn-sun" type="submit">' + esc(t('save')) + '</button><button class="btn btn-line" type="button" data-x>' + esc(t('close')) + '</button>' + (id ? '<button class="link-btn danger" type="button" id="rp-del">' + esc(t('delete')) + '</button>' : '') + '</div></form>';
    openSheet(html, function (inn) {
      var f = $('#rp-form', inn);
      $$('[data-x]', inn).forEach(function (x) { x.addEventListener('click', closeSheet); });
      var del = $('#rp-del', inn);
      if (del) del.addEventListener('click', function () {
        if (!del.dataset.sure) { del.dataset.sure = '1'; del.textContent = t('del_sure'); return; }
        S.recurring = S.recurring.filter(function (x) { return x.id !== id; }); save(); closeSheet(); toast(t('saved')); render();
      });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var a = Math.round(+f.amount.value || 0), d = Math.max(1, Math.min(28, Math.round(+f.day.value || 1)));
        if (!f.name.value.trim()) { $('#rp-w', inn).textContent = t('rec_need'); f.name.focus(); return; }
        if (a <= 0) { f.amount.focus(); return; }
        var td = today(), first = new Date(td.getFullYear(), td.getMonth(), d);
        if (first < td) first = R.nextMonthDay(first, d);
        if (!id) { r.id = 'rp' + Date.now(); r.next = R.iso(first); S.recurring.push(r); }
        else if (r.day !== d || (!r.on && f.on.checked)) r.next = R.iso(first);
        Object.assign(r, { name: f.name.value.trim(), cat: f.cat.value, amount: a, day: d, car: f.car.value, on: f.on.checked });
        save(); closeSheet(); toast(t('saved')); render();
      });
    });
  }

  function vSet(v) {
    var st = S.settings;
    var inp = function (key, label, type) { return fld(label, '<input data-k="' + key + '" type="' + (type || 'text') + '" value="' + esc(st[key]) + '">'); };
    v.innerHTML = head(t('nav_set')) + '<div class="cards2"><section class="card"><h2>' + esc(t('set_company')) + '</h2><div class="grid2">' + inp('company', t('f_company')) + inp('phone', t('f_cphone'), 'tel') + inp('wa', t('f_wa'), 'tel') + inp('email', t('f_cemail'), 'email') + inp('hours', t('f_hours')) + '</div></section>' +
      '<section class="card"><h2>' + esc(t('set_rules')) + '</h2><div class="grid2">' + inp('prepay', t('f_prepay'), 'number') + inp('minDays', t('f_min'), 'number') + inp('freeCancelHours', t('f_cancel'), 'number') + inp('age', t('f_age'), 'number') + inp('licenceYears', t('f_lic'), 'number') + inp('regN', t('f_regn'), 'number') + '</div></section>' +
      tyreSet() + remSet() + '<section class="card"><h2>' + esc(t('set_data')) + '</h2><p class="muted">' + esc(t('demo_note')) + '</p><button class="btn btn-line" type="button" id="reset">' + esc(t('reset')) + '</button></section></div>';
    $$('input[data-k]', v).forEach(function (i) {
      i.addEventListener('change', function () {
        var k = i.dataset.k; S.settings[k] = i.type === 'number' ? Math.max(0, Math.round(+i.value || 0)) : i.value.trim();
        if (k === 'wa') S.settings.wa = S.settings.wa.replace(/\D/g, '');
        save(); toast(t('saved'));
      });
    });
    bindRemSet(v);
    bindTyreSet(v);
    var rb = $('#reset');
    rb.addEventListener('click', function () {
      if (!rb.dataset.sure) { rb.dataset.sure = '1'; rb.textContent = t('reset_confirm'); return; }
      S = R.reset(); toast(t('saved')); render();
    });
  }

  function monShare(b) {
    var a = R.parse(b.pd), n = Math.max(1, R.days(b.pd, b.rd)), out = {}, k;
    for (var i = 0; i < n; i++) { var d = R.addDays(a, i); k = d.getFullYear() + '-' + d.getMonth(); out[k] = (out[k] || 0) + b.total / n; }
    return Object.keys(out).map(function (x) { var p = x.split('-'); return [+p[0], +p[1], out[x]]; });
  }
  function kpi(label, val, sub) { return '<div class="kpi"><span>' + esc(label) + '</span><b>' + val + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>'; }
  function vMon(v) {
    var now = new Date(), cm = now.getMonth(), y = now.getFullYear();
    var mb = S.bookings.filter(function (b) { return b.months && live(b); });
    var inc = function (yy, mm) { return mb.reduce(function (a, b) { return a + monShare(b).reduce(function (s, x) { return s + (x[0] === yy && x[1] === mm ? x[2] : 0); }, 0); }, 0); };
    var on = S.cars.filter(R.monthlyOk), ms = R.models(S);
    var out = mb.filter(function (b) { return b.status === 'out'; });
    var soon = mb.filter(function (b) { return (b.status === 'confirmed' || b.status === 'new') && R.parse(b.pd) > now; });
    var avg = on.length ? on.reduce(function (a, c) { return a + c.monthly.price; }, 0) / on.length : 0;
    var rows = ms.map(function (c) {
      var mo = c.monthly || { on: false, price: 0 }, d30 = c.prices[cm] * 30, ok = R.monthlyOk(c);
      var mine = function (b) { var u = R.carById(S, b.car); return u && R.modelOf(u) === c.id; };
      var cur = c.total > 1 ? null : mb.filter(function (b) { return mine(b) && b.status === 'out'; })[0];
      var nOut = mb.filter(function (b) { return mine(b) && b.status === 'out'; }).length;
      var tot = mb.filter(mine).reduce(function (a, b) { return a + b.total; }, 0);
      var less = mo.price ? Math.round(100 * (1 - mo.price / d30)) : 0;
      var st = c.total > 1 ? (ok ? '<span class="tag' + (nOut ? ' mon' : ' ok') + '">' + esc(t('mon_out_n', { n: nOut, all: c.total })) + '</span>' : '<span class="tag">' + esc(t('mon_off')) + '</span>') : cur ? '<span class="tag mon">' + esc(t('mon_until', { d: fd(R.parse(cur.rd)) })) + '</span>' : (ok ? '<span class="tag ' + (carState(c) === t('free') ? 'ok' : 'busy') + '">' + esc(carState(c)) + '</span>' : '<span class="tag">' + esc(t('mon_off')) + '</span>');
      return '<tr' + (ok ? '' : ' class="off"') + '><td><b>' + esc(c.name) + '</b><small>' + esc(t('c_' + c.cls)) + (c.total > 1 ? ', ' + esc(t('n_cars', { n: c.total })) : '') + '</small></td>' +
        '<td class="chk"><input type="checkbox" data-mon-on="' + c.id + '"' + (mo.on ? ' checked' : '') + ' aria-label="' + esc(t('mon_on_aria', { car: c.name })) + '"></td>' +
        '<td><input type="number" min="0" step="10" inputmode="numeric" data-mon-p="' + c.id + '" value="' + (mo.price || '') + '" aria-label="' + esc(t('col_mon_price') + ', ' + c.name) + '"></td>' +
        '<td class="num" data-l="' + esc(t('col_vs')) + ': ">' + M(d30) + (mo.price && less > 0 ? '<small>' + esc(t('mon_less', { p: less })) + '</small>' : '') + '</td>' +
        '<td>' + st + '</td><td class="num" data-l="' + esc(t('col_mon_inc')) + ': ">' + (tot ? M(tot) : '—') + '</td></tr>';
    }).join('');
    var act = out.concat(soon).sort(function (a, b) { return a.rd < b.rd ? -1 : 1; });
    var li = act.map(function (b) {
      var started = R.parse(b.pd) <= now, n = Math.max(0, dayDiff(b.rd));
      return '<li><button type="button" class="row-main" data-b="' + b.id + '"><b>' + esc(cust(b.customer).name) + '</b><span>' + esc(carName(b.car)) + '<small>' + esc(fd(R.parse(b.pd)) + ' – ' + fd(R.parse(b.rd)) + ', ' + monTxt(b.months)) + ', ' + M(b.total) + '</small></span><span>' + esc(started ? t('mon_left', { d: daysTxt(n) }) : t('mon_starts', { d: fd(R.parse(b.pd)) })) + '</span></button></li>';
    }).join('');
    var months = []; for (var i = -4; i <= 1; i++) { var dd = new Date(y, cm + i, 1); months.push([dd.getFullYear(), dd.getMonth()]); }
    var mv = months.map(function (x) { return inc(x[0], x[1]); }), md = { m: months, v: mv };
    v.innerHTML = head(t('nav_mon')) + '<p class="muted">' + esc(t('mon_lead')) + '</p>' +
      '<div class="kpis">' + kpi(t('mk_cars'), on.length + ' / ' + S.cars.length) + kpi(t('mk_out'), String(out.length), soon.length ? esc(t('mk_soon', { n: soon.length })) : '') + kpi(t('mk_inc'), M(inc(y, cm)), esc(monthName(cm))) + kpi(t('mk_avg'), M(avg)) + '</div>' +
      '<section class="card"><h2>' + esc(t('mon_act_h')) + ' (' + act.length + ')</h2>' + (act.length ? '<ul class="rows">' + li + '</ul>' : '<p class="muted">' + esc(t('none')) + '</p>') + '</section>' +
      '<section class="card flush"><h2 class="flush-h">' + esc(t('mon_cars_h')) + '</h2><div class="table-wrap"><table class="tbl rows-m tb-mon"><thead><tr><th>' + esc(t('col_car')) + '</th><th>' + esc(t('col_mon_on')) + '</th><th>' + esc(t('col_mon_price')) + ', €</th><th class="num">' + esc(t('col_vs')) + '</th><th>' + esc(t('col_status')) + '</th><th class="num">' + esc(t('col_mon_inc')) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></section>' +
      '<section class="card ch-card mon-ch"><h2>' + esc(t('mon_chart')) + '</h2><div class="ch-body">' + chPlot(md, ['v'], 200, { labels: true, cls: 0, focus: true, title: t('mon_chart'), aria: function (i) { return chMonth(md, i) + ': ' + M(mv[i]); } }) + chX(months) + '<div class="ch-tip" hidden></div></div><p class="muted small ch-note">' + esc(t('mon_chart_note')) + '</p>' +
      '<details class="ch-tbl"><summary>' + esc(t('ch_table')) + '</summary><div class="table-wrap"><table class="tbl mini"><thead><tr><th>' + esc(t('ch_month')) + '</th><th class="num">' + esc(t('income')) + '</th></tr></thead><tbody>' + months.map(function (x, i) { return '<tr><td data-s="' + i + '">' + esc(chMonth(md, i)) + '</td><td class="num">' + M(mv[i]) + '</td></tr>'; }).join('') + '</tbody></table></div></details></section>';
    tipBind($('.mon-ch', v), function (i) { return chMonth(md, i); }, function (i) { return [['cs0', M(mv[i]), t('income')]]; });
    $$('[data-b]', v).forEach(function (b) { b.addEventListener('click', function () { editBooking(b.dataset.b); }); });
    $$('[data-mon-on]', v).forEach(function (i) {
      i.addEventListener('change', function () {
        var k = i.dataset.monOn;
        S.cars.forEach(function (c) {
          if (R.modelOf(c) !== k) return;
          c.monthly = c.monthly || { on: false, price: 0 };
          if (i.checked && !c.monthly.price) c.monthly.price = Math.round(c.prices[cm] * 30 * 0.6 / 10) * 10;
          c.monthly.on = i.checked;
        });
        save(); toast(t('saved')); render();
        var el = $('[data-mon-on="' + k + '"]'); if (el) el.focus();
      });
    });
    $$('[data-mon-p]', v).forEach(function (i) {
      i.addEventListener('change', function () {
        var n = Math.max(0, Math.round((+i.value || 0) / 10) * 10);
        S.cars.forEach(function (c) {
          if (R.modelOf(c) !== i.dataset.monP) return;
          c.monthly = c.monthly || { on: false, price: 0 };
          c.monthly.price = n; if (!n) c.monthly.on = false;
        });
        i.value = n || ''; save(); toast(t('saved'));
      });
    });
  }

  var lF = { q: '', n: 30 };
  function vLoy(v) {
    var ly = S.settings.loyalty || (S.settings.loyalty = { levels: [[0, 0]], friendPct: 0, bonus: 0 });
    var all = Object.keys(S.customers).map(function (k) { return R.member(S, k); }).filter(Boolean);
    var sum = function (f) { return all.reduce(function (a, x) { return a + f(x); }, 0); };
    var given = S.bookings.reduce(function (a, b) { return a + (b.status !== 'cancelled' ? (b.disc || 0) + (b.credit || 0) : 0); }, 0);
    all.sort(function (a, b) { return b.days - a.days || b.refs - a.refs; });
    var lv = ly.levels.map(function (x, i) {
      return '<tr><td><span class="lv lv-' + i + '">' + esc(lvName(i)) + '</span></td><td><input type="number" min="0" step="1" data-lv="' + i + '" data-k="0" value="' + x[0] + '"' + (i === 0 ? ' disabled' : '') + ' aria-label="' + esc(lvName(i) + ', ' + t('col_from')) + '"></td>' +
        '<td><input type="number" min="0" max="50" step="1" data-lv="' + i + '" data-k="1" value="' + x[1] + '" aria-label="' + esc(lvName(i) + ', ' + t('col_pct')) + '"></td></tr>';
    }).join('');
    v.innerHTML = head(t('nav_loy')) + '<p class="muted">' + esc(t('loy_lead')) + '</p>' +
      '<div class="kpis">' + kpi(t('lk_members'), String(all.filter(function (x) { return x.level > 0; }).length)) + kpi(t('lk_refs'), String(sum(function (x) { return x.refs; }))) + kpi(t('lk_given'), M(given)) + kpi(t('lk_credit'), M(sum(function (x) { return x.credit; }))) + '</div>' +
      '<div class="cards2"><section class="card"><h2>' + esc(t('loy_set_h')) + '</h2><table class="tbl mini"><thead><tr><th>' + esc(t('col_lv')) + '</th><th>' + esc(t('col_from')) + '</th><th>' + esc(t('col_pct')) + '</th></tr></thead><tbody>' + lv + '</tbody></table>' +
      '<p class="warn" id="lv-w"></p><p class="muted small">' + esc(t('loy_days_note')) + '</p></section>' +
      '<section class="card"><h2>' + esc(t('loy_ref_h')) + '</h2><div class="grid2">' + fld(t('loy_friend'), '<input type="number" min="0" max="50" step="1" data-ly="friendPct" value="' + ly.friendPct + '"><em>%</em>', 'pct') + fld(t('loy_bonus'), '<input type="number" min="0" max="500" step="1" data-ly="bonus" value="' + ly.bonus + '"><em>€</em>', 'pct') + '</div>' +
      '<p class="muted small">' + esc(t('loy_how')) + '</p></section></div>' +
      '<section class="card flush"><h2 class="flush-h">' + esc(t('loy_list_h')) + '</h2><div class="toolbar flush-pad"><label class="search-inp">' + icon('search') + '<span class="sr">' + esc(t('loy_search')) + '</span><input type="search" id="l-q" placeholder="' + esc(t('loy_search')) + '" value="' + esc(lF.q) + '"></label></div><div id="l-list"></div></section>';
    var draw = function () {
      var q = lF.q.toLowerCase();
      var list = all.filter(function (x) { return !q || (x.c.name + ' ' + (x.c.code || '') + ' ' + x.c.phone).toLowerCase().indexOf(q) > -1; });
      var LC = [t('col_cust'), t('col_lv'), t('col_days'), t('col_next'), t('lk_refs'), t('col_bonus')];
      var LG = [function (x) { return x.c.name; }, function (x) { return x.level; }, function (x) { return x.days; }, function (x) { return x.next ? x.next.left : 1e9; }, function (x) { return x.refs; }, function (x) { return x.credit; }];
      list = sorted('ly', list, LG);
      $('#l-list').innerHTML = sSel('ly', LC) + '<div class="table-wrap"><table class="tbl rows-m tb-loy"><thead><tr>' + LC.map(function (l, i) { return sTh('ly', i, l, i === 2 || i === 4 || i === 5 ? 'num' : ''); }).join('') + '</tr></thead><tbody>' +
        list.slice(0, lF.n).map(function (x) {
          return '<tr data-c="' + x.c.id + '" tabindex="0"><td><b>' + esc(x.c.name) + '</b><small>' + esc(x.c.code || '') + '</small></td><td><span class="lv lv-' + x.level + '">' + esc(lvName(x.level)) + (x.pct ? ' −' + x.pct + ' %' : '') + '</span></td>' +
            '<td class="num" data-l="' + esc(t('col_days')) + ': ">' + x.days + '</td><td class="nx">' + esc(x.next ? t('next_txt', { d: daysTxt(x.next.left), lv: lvName(x.level + 1) }) : t('lv_top')) + '</td>' +
            '<td class="num" data-l="' + esc(t('lk_refs')) + ': ">' + x.refs + '</td><td class="num" data-l="' + esc(t('col_bonus')) + ': ">' + (x.credit ? M(x.credit) : '—') + '</td></tr>';
        }).join('') + '</tbody></table></div>' + (list.length > lF.n ? '<button type="button" class="btn btn-line more-btn" id="l-more">' + esc(t('more', { n: list.length - lF.n })) + '</button>' : '');
      var mb = $('#l-more'); if (mb) mb.addEventListener('click', function () { lF.n += 30; draw(); });
      bindSort($('#l-list'), draw);
      $$('#l-list tr[data-c]').forEach(function (r) { r.addEventListener('click', function () { editCust(r.dataset.c); }); r.addEventListener('keydown', function (e) { if (e.key === 'Enter') editCust(r.dataset.c); }); });
    };
    draw();
    $('#l-q').addEventListener('input', function () { lF.q = this.value; lF.n = 30; draw(); });
    $$('input[data-lv]', v).forEach(function (i) {
      i.addEventListener('change', function () {
        var k = +i.dataset.lv, f = +i.dataset.k, L2 = S.settings.loyalty.levels, n = Math.max(0, Math.round(+i.value || 0));
        if (f === 0) {
          var lo = k > 0 ? L2[k - 1][0] : -1, hi = L2[k + 1] ? L2[k + 1][0] : Infinity;
          if (n <= lo || n >= hi) { i.value = L2[k][0]; $('#lv-w', v).textContent = t('lv_order'); return; }
        } else n = Math.min(50, n);
        $('#lv-w', v).textContent = '';
        L2[k][f] = n; i.value = n; save(); toast(t('saved'));
      });
    });
    $$('input[data-ly]', v).forEach(function (i) { i.addEventListener('change', function () { var n = Math.max(0, Math.min(+i.max, Math.round(+i.value || 0))); S.settings.loyalty[i.dataset.ly] = n; i.value = n; save(); toast(t('saved')); }); });
  }

  function exChats() {
    var at = function (d, h, m) { var x = R.addDays(today(), d); x.setHours(h, m); return x.toISOString(); };
    return [
      { id: 'ex1', lang: 'me', started: at(-2, 18, 40), msgs: [
        { role: 'user', content: 'Dobar dan, treba mi auto za 7 osoba od aerodroma Tivat, od 10. do 14. decembra.' },
        { role: 'assistant', content: 'Za 7 osoba za te datume preporučujem Opel Vivaro 8+1 s 9 mjesta (dizel, manuelni mjenjač), u njega staje i dosta prtljaga. Preuzimanje na aerodromu Tivat je bez doplate, a ako let kasni, čekamo vas.', cars: ['opel-vivaro'] },
        { role: 'user', content: 'Da li Vivaro ima parking senzore?' },
        { role: 'assistant', content: 'Da, Opel Vivaro ima parking senzore i tempomat.' }] },
      { id: 'ex2', lang: 'ru', started: at(-1, 11, 15), msgs: [
        { role: 'user', content: 'Можно ли поехать на машине в Хорватию и Албанию?' },
        { role: 'assistant', content: 'Да, выезд в Хорватию, Боснию и Герцеговину, Сербию, Албанию и Северную Македонию разрешён с зелёной картой, она стоит 30 € за аренду. Отметьте её при бронировании. В Косово выезжать нельзя.' },
        { role: 'user', content: 'А детское кресло есть?' },
        { role: 'assistant', content: 'Да, детское кресло стоит 3 € в день, но не больше 30 € за аренду. Во всех машинах есть крепления ISOFIX.' }] },
      { id: 'ex3', lang: 'en', started: at(0, 9, 5), msgs: [
        { role: 'user', content: 'I need a small automatic for a month from 15 January, Podgorica.' },
        { role: 'assistant', content: 'For a month from Podgorica I would suggest the Škoda Fabia Automatic or the Škoda Scala Automatic: both are automatic and have a fixed monthly price. Tick "Monthly rental" in the search form to see it.', cars: ['skoda-fabia-a', 'skoda-scala-a'] }] }
    ];
  }
  function chatTime(s) { var d = new Date(s); return isNaN(d) ? '' : fd(d) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function convHtml(c, ex) {
    var first = ((c.msgs.filter(function (m) { return m.role === 'user'; })[0] || {}).content) || '', nm = c.msgs.length;
    return '<details class="conv"><summary><span><b>' + esc(String(first).slice(0, 160)) + '</b><small>' + esc(chatTime(c.started)) + ', ' + esc(String(c.lang || '').toUpperCase().slice(0, 2)) + ', ' + nm + ' ' + esc(forms(nm, D.msg_forms)) + '</small></span>' + (ex ? '<span class="tag">' + esc(t('ai_ex')) + '</span>' : '') + icon('down') + '</summary><div class="conv-log">' +
      c.msgs.map(function (m) {
        if (m.role === 'user') return '<p class="cm u"><span class="sr">' + esc(t('ai_guest')) + ': </span>' + esc(m.content) + '</p>';
        if (m.err) return '<p class="cm a err">' + esc(t('ai_err')) + '</p>';
        var cars = (m.cars || []).map(carName).join(', ');
        return '<p class="cm a"><span class="sr">' + esc(t('ai_bot')) + ': </span>' + esc(m.content) + (cars ? '<small>' + esc(t('ai_cars', { list: cars })) + '</small>' : '') + '</p>';
      }).join('') + '</div></details>';
  }
  function vAi(v) {
    var kb = S.kb || (S.kb = []), ab = S.settings.abroad || [];
    var real = []; try { real = JSON.parse(localStorage.getItem('rc-chats') || '[]'); } catch (e) { real = []; }
    if (!Array.isArray(real)) real = [];
    real = real.filter(function (c) { return c && Array.isArray(c.msgs) && c.msgs.some(function (m) { return m && m.role === 'user' && typeof m.content === 'string'; }); });
    var site = '../' + (L === 'en' ? '' : L + '/');
    var kbH = kb.map(function (x, i) {
      return '<div class="kb-row">' + fld(t('ai_q'), '<input data-kb="' + i + '" data-f="q" maxlength="200" value="' + esc(x.q) + '">') + fld(t('ai_a'), '<textarea data-kb="' + i + '" data-f="a" rows="2" maxlength="600">' + esc(x.a) + '</textarea>') +
        '<button type="button" class="icon-btn kb-del" data-kb-del="' + i + '" aria-label="' + esc(t('del') + ': ' + (x.q || t('ai_q'))) + '">' + icon('x') + '</button></div>';
    }).join('');
    var locH = S.locations.map(function (l) { return fld(locName(l.id), '<textarea data-li="' + l.id + '" rows="3" maxlength="300">' + esc(l.info || '') + '</textarea>'); }).join('');
    var abH = Object.keys(R.COUNTRIES).map(function (k) { return '<label class="check"><input type="checkbox" data-ab="' + k + '"' + (ab.indexOf(k) > -1 ? ' checked' : '') + '> ' + esc(R.COUNTRIES[k][L] || R.COUNTRIES[k].en) + '</label>'; }).join('');
    v.innerHTML = head(t('nav_ai'), '<a class="btn btn-line" href="' + site + '">' + icon('chat') + esc(t('ai_try')) + '</a>') + '<p class="muted">' + esc(t('ai_lead')) + '</p>' +
      '<section class="card"><h2>' + esc(t('ai_conv_h')) + ' (' + (real.length + 3) + ')</h2><p class="muted small">' + esc(t('ai_conv_note')) + '</p><div>' +
      real.slice(0, 40).map(function (c) { return convHtml(c, false); }).join('') + exChats().map(function (c) { return convHtml(c, true); }).join('') + '</div></section>' +
      '<section class="card"><div class="card-h"><h2>' + esc(t('ai_kb_h')) + ' (' + kb.length + ')</h2><button type="button" class="btn btn-line" id="kb-add">' + icon('plus') + esc(t('ai_add')) + '</button></div><p class="muted small">' + esc(t('ai_kb_note')) + '</p><div class="kb-list">' + kbH + '</div></section>' +
      '<div class="cards2"><section class="card"><h2>' + esc(t('ai_loc_h')) + '</h2>' + locH + '</section>' +
      '<section class="card"><h2>' + esc(t('ai_ab_h')) + '</h2><p class="muted small">' + esc(t('ai_ab_note', { p: M(S.settings.greenCard || 0) })) + '</p><fieldset class="chk-grid"><legend class="sr">' + esc(t('ai_ab_h')) + '</legend>' + abH + '</fieldset></section></div>';
    var ok = function () { save(); toast(t('saved')); };
    $$('[data-kb]', v).forEach(function (i) { i.addEventListener('change', function () { var x = S.kb[+i.dataset.kb]; if (!x) return; x[i.dataset.f] = i.value.trim().slice(0, i.dataset.f === 'q' ? 200 : 600); ok(); }); });
    $$('[data-kb-del]', v).forEach(function (b) { b.addEventListener('click', function () { S.kb.splice(+b.dataset.kbDel, 1); ok(); render(); var a = $('#kb-add'); if (a) a.focus(); }); });
    $('#kb-add').addEventListener('click', function () { S.kb.push({ q: '', a: '' }); save(); render(); var n = $$('[data-kb][data-f="q"]'); if (n.length) n[n.length - 1].focus(); });
    $$('[data-li]', v).forEach(function (i) { i.addEventListener('change', function () { R.locById(S, i.dataset.li).info = i.value.trim().slice(0, 300); ok(); }); });
    $$('[data-ab]', v).forEach(function (i) { i.addEventListener('change', function () { S.settings.abroad = $$('[data-ab]', v).filter(function (x) { return x.checked; }).map(function (x) { return x.dataset.ab; }); ok(); }); });
  }

  function remSet() {
    var r = S.settings.remind || (S.settings.remind = { d: [2, 1], m: [7, 3, 1], tpl: {} });
    return '<section class="card span-all"><h2>' + esc(t('set_rem')) + '</h2><div class="grid2">' + fld(t('rem_d'), '<input data-rd="d" inputmode="numeric" value="' + esc((r.d || []).join(', ')) + '" aria-describedby="rd-h">') +
      fld(t('rem_m'), '<input data-rd="m" inputmode="numeric" value="' + esc((r.m || []).join(', ')) + '" aria-describedby="rd-h">') + '</div><p class="muted small" id="rd-h">' + esc(t('rem_days_hint')) + '</p>' +
      '<div class="grid2">' + ['me', 'en', 'ru', 'de'].map(function (k) { return fld(t('rem_tpl', { lang: t('ln_' + k) }), '<textarea data-tpl="' + k + '" rows="5" maxlength="600">' + esc((r.tpl || {})[k] || '') + '</textarea>'); }).join('') + '</div>' +
      '<p class="muted small">' + esc(t('rem_vars')) + '</p></section>';
  }
  function bindRemSet(v) {
    $$('[data-rd]', v).forEach(function (i) {
      i.addEventListener('change', function () {
        var list = (i.value.match(/\d+/g) || []).map(Number).filter(function (n, k, a) { return n <= 60 && a.indexOf(n) === k; }).sort(function (a, b) { return b - a; }).slice(0, 5);
        S.settings.remind[i.dataset.rd] = list; i.value = list.join(', '); save(); toast(t('saved'));
      });
    });
    $$('[data-tpl]', v).forEach(function (i) { i.addEventListener('change', function () { var r = S.settings.remind; r.tpl = r.tpl || {}; r.tpl[i.dataset.tpl] = i.value.trim().slice(0, 600); save(); toast(t('saved')); }); });
  }

  var authed = false;
  try { authed = sessionStorage.getItem('rc-admin') === '1'; } catch (e) {}
  if (authed) shell(); else login();
})();
