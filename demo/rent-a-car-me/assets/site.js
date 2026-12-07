(function () {
  var T = window.T, R = window.RC;
  var B = document.body, lang = B.dataset.lang, page = B.dataset.page;
  var HL = page === 'fleet' ? 'h2' : 'h3';
  var S = R.load();
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var M = function (n) { return R.money(n, lang); };
  var icon = function (n) { return '<svg aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  function fmt(str, o) { return str.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function daysTxt(n) { return n + ' ' + R.plural(n, T._plural.day, lang); }
  function locName(id) { var l = R.locById(S, id); return l ? (l.name[lang] || l.name.en) : ''; }
  function clsName(c) { return T['cls_' + c] || c; }

  var root = document.documentElement;
  var themeBtn = $('.theme-btn');
  function setThemeUI() {
    var night = root.getAttribute('data-theme') === 'night';
    if (themeBtn) themeBtn.setAttribute('aria-label', night ? themeBtn.dataset.day : themeBtn.dataset.night);
    var m = $('meta[name=theme-color]'); if (m) m.setAttribute('content', night ? '#09141E' : '#F5F7F4');
  }
  setThemeUI();
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'night' ? 'day' : 'night';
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
  var vals = { hours: st.hours, phone: st.phone, age: st.age, licenceYears: st.licenceYears, prepay: st.prepay, freeCancelHours: st.freeCancelHours,
    depMin: M(Math.min.apply(null, depVals)), depMax: M(Math.max.apply(null, depVals)) };
  $$('[data-v]').forEach(function (el) { if (vals[el.dataset.v] != null) el.textContent = vals[el.dataset.v]; });

  function pad(n) { return R.pad(n); }
  function defaults() {
    var d = new Date(); d.setDate(d.getDate() + 1);
    var r = new Date(d); r.setDate(r.getDate() + 7);
    return { pl: 'tgd', rl: 'tgd', pd: R.iso(d) + 'T10:00', rd: R.iso(r) + 'T10:00' };
  }
  function readSearch() {
    var q = new URLSearchParams(location.search), s = null;
    if (q.get('pd') && q.get('rd')) s = { pl: q.get('pl') || 'tgd', rl: q.get('rl') || q.get('pl') || 'tgd', pd: q.get('pd'), rd: q.get('rd') };
    if (!s) { try { s = JSON.parse(sessionStorage.getItem('rc-search') || 'null'); } catch (e) { s = null; } }
    var d = defaults();
    if (!s || !R.parse(s.pd) || !R.parse(s.rd) || R.parse(s.pd) < new Date(new Date().setHours(0, 0, 0, 0))) s = d;
    if (!R.locById(S, s.pl)) s.pl = 'tgd';
    if (!R.locById(S, s.rl)) s.rl = s.pl;
    return s;
  }
  var trip = readSearch();
  function saveTrip() { try { sessionStorage.setItem('rc-search', JSON.stringify(trip)); } catch (e) {} }
  function qs(extra) {
    var p = new URLSearchParams({ pl: trip.pl, rl: trip.rl, pd: trip.pd, rd: trip.rd });
    Object.keys(extra || {}).forEach(function (k) { p.set(k, extra[k]); });
    return '?' + p.toString();
  }
  function tripDays() { return R.days(trip.pd, trip.rd); }
  function tripLine() {
    var a = R.parse(trip.pd), b = R.parse(trip.rd);
    var f = function (d) { return R.fmtDate(d, lang, { day: 'numeric', month: 'short' }) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
    var place = locName(trip.pl) + (trip.rl !== trip.pl ? ' – ' + locName(trip.rl) : '');
    return { place: place, when: f(a) + ' – ' + f(b) + ', ' + daysTxt(tripDays()) };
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
    var today = R.iso(new Date());
    $('#pd', form).min = today; $('#rd', form).min = today;
  }
  function readForm() {
    var same = $('#same', form).checked;
    var pl = $('#pl', form).value;
    return { pl: pl, rl: same ? pl : $('#rl', form).value, pd: $('#pd', form).value + 'T' + $('[name=pt]', form).value, rd: $('#rd', form).value + 'T' + $('[name=rt]', form).value };
  }
  function validTrip(x) {
    var err = $('.err', form);
    var a = R.parse(x.pd), b = R.parse(x.rd);
    if (!a || !b || b <= a) { err.textContent = T.err_dates; return false; }
    var n = R.days(x.pd, x.rd);
    if (n < st.minDays) { err.textContent = fmt(T.err_min, { n: daysTxt(st.minDays) }); return false; }
    err.textContent = ''; return true;
  }
  var onTrip = function () {};
  if (form) {
    fillForm();
    if (page === 'book') $('.go', form).textContent = T.apply;
    $('#same', form).addEventListener('change', function () {
      var same = this.checked; $('.ret-place', form).hidden = same; form.classList.toggle('same-place', same);
      if (!same) $('#rl', form).value = $('#pl', form).value;
    });
    $('#pd', form).addEventListener('change', function () {
      var a = R.parse(this.value + 'T' + $('[name=pt]', form).value), b = R.parse($('#rd', form).value + 'T' + $('[name=rt]', form).value);
      if (a && (!b || b <= a)) { var r = new Date(a); r.setDate(r.getDate() + 7); $('#rd', form).value = R.iso(r); }
      $('#rd', form).min = this.value;
    });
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
    var l = tripLine(); el.innerHTML = '<b>' + esc(l.place) + '</b><span>' + esc(l.when) + '</span>';
  }

  function specs(c) {
    return '<ul class="specs"><li title="' + esc(T.seats) + '">' + icon('seat') + '<span class="sr">' + esc(T.seats) + ' </span>' + c.seats + '</li>' +
      '<li title="' + esc(T.bags) + '">' + icon('bag') + '<span class="sr">' + esc(T.bags) + ' </span>' + c.bags + '</li>' +
      '<li>' + icon('gear') + esc(T['gear_' + c.gear]) + '</li><li>' + icon('fuel') + esc(T['fuel_' + c.fuel]) + '</li></ul>';
  }
  function pic(c) {
    return c.photo ? '<img src="' + esc(c.photo) + '" alt="' + esc(c.name) + '" width="640" height="360" loading="lazy">' : R.carArt(c);
  }
  function card(c) {
    var n = tripDays(), sum = R.rent(S, c, trip.pd, n), per = Math.round(sum / n);
    var busy = R.busy(S, c.id, trip.pd, trip.rd);
    var act = busy ? '<span class="btn btn-line" aria-disabled="true">' + esc(T.btn_book) + '</span>'
      : '<a class="btn btn-sun" href="' + B.dataset.book + qs({ car: c.id }) + '" aria-label="' + esc(T.btn_book + ': ' + c.name) + '">' + esc(T.btn_book) + '</a>';
    return '<article class="car' + (busy ? ' is-busy' : '') + '"><div class="car-pic"><span class="cls">' + esc(clsName(c.cls)) + '</span>' + pic(c) + '</div>' +
      '<div class="car-body"><' + HL + '>' + esc(c.name) + '</' + HL + '>' + specs(c) + (busy ? '<p class="busy-note">' + esc(T.busy) + '</p>' : '') +
      '<div class="price-row"><div class="price"><b>' + M(per) + ' <small>' + esc(T.per_day) + '</small></b><span>' + fmt(T.total_for, { sum: M(sum), days: daysTxt(n) }) + '</span></div>' + act + '</div></div></article>';
  }
  function active() { return S.cars.filter(function (c) { return c.active !== false; }); }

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
      return '<a class="class-tile" href="' + B.dataset.fleet + qs({ cls: k }) + '">' + R.carArt(cs[0], clsName(k)) + '<b>' + esc(clsName(k)) + '</b><span>' + esc(T.from) + ' <strong>' + M(R.fromPrice(S, cs[0])) + '</strong> ' + esc(T.per_day) + '</span></a>';
    }).join('');
    var l = tripLine();
    $('#trip-line').textContent = l.place + ', ' + l.when;
    var n = tripDays();
    var picks = S.classes.map(function (k) {
      var cs = list.filter(function (c) { return c.cls === k && !R.busy(S, c.id, trip.pd, trip.rd); });
      cs.sort(function (a, b) { return R.rent(S, a, trip.pd, n) - R.rent(S, b, trip.pd, n); });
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
    list.forEach(function (c) { c._p = R.rent(S, c, trip.pd, n); c._b = R.busy(S, c.id, trip.pd, trip.rd); });
    list.sort(function (a, b) { return (a._b - b._b) || (sort === 'high' ? b._p - a._p : a._p - b._p); });
    $('#fleet').innerHTML = list.map(card).join('');
    $('#count').textContent = list.length + ' ' + R.plural(list.length, T._plural.car, lang);
    $('#empty').hidden = list.length > 0;
    var q = new URLSearchParams(location.search); if (filt.cls) q.set('cls', filt.cls); else q.delete('cls');
    history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q.toString() : ''));
  }

  var carId = new URLSearchParams(location.search).get('car');
  var opt = { seats: [0, 0, 0], driver: false, green: false, full: false, payFull: false };
  function currentQuote() {
    return R.quote(S, { car: carId, pd: trip.pd, rd: trip.rd, pl: trip.pl, rl: trip.rl, full: opt.full, seats: opt.seats, driver: opt.driver, green: opt.green, payFull: opt.payFull });
  }
  function renderBook() {
    var car = R.carById(S, carId);
    renderTripText();
    if (!car) { location.replace(B.dataset.fleet + qs()); return; }
    $('#back-link').href = B.dataset.fleet + qs();
    $('#chosen').innerHTML = (car.photo ? '<img src="' + esc(car.photo) + '" alt="" width="120" height="68">' : R.carArt(car)) +
      '<div><h2>' + esc(car.name) + '</h2>' + specs(car) + '<a href="' + B.dataset.fleet + qs() + '">' + esc(T.other_car) + '</a></div>';
    var q = currentQuote();
    var busy = R.busy(S, car.id, trip.pd, trip.rd);
    $('#busy-msg').textContent = busy ? T.err_busy : '';
    $('#ins-basic-n').textContent = fmt(T.ins_basic_n, { sum: M(S.deposit[car.cls]) });
    $('#ins-full-n').textContent = fmt(T.ins_full_n, { sum: M(S.fullIns[car.cls]) });
    $('#driver-n').textContent = M(st.driverDay) + ' ' + T.per_day + ', ' + fmt(T.max, { sum: M(st.driverMax) });
    $('#green-n').textContent = M(st.greenCard) + ' ' + T.per_rental;
    $('#pay-part-l').textContent = fmt(T.pay_part, { p: st.prepay });
    var qPart = R.quote(S, Object.assign({}, q, { pd: trip.pd, rd: trip.rd, pl: trip.pl, rl: trip.rl, payFull: false }));
    $('#pay-part-n').textContent = M(qPart.now) + ' + ' + M(qPart.later);
    $('#pay-full-n').textContent = M(q.total);
    var seatsTotal = opt.seats[0] + opt.seats[1] + opt.seats[2];
    $$('.stepper').forEach(function (s) {
      var i = +s.dataset.seat; $('output', s).textContent = opt.seats[i];
      $('[data-d="-1"]', s).disabled = opt.seats[i] === 0; $('[data-d="1"]', s).disabled = seatsTotal >= 3;
    });
    var rows = [[fmt(T.sum_rent, { days: daysTxt(q.days) }), q.rent]];
    if (q.fullIns) rows.push([T.sum_full, q.fullIns]);
    if (q.seatSum) rows.push([T.sum_seats + ' × ' + seatsTotal, q.seatSum]);
    if (q.driverSum) rows.push([T.sum_driver, q.driverSum]);
    if (q.delivery) rows.push([T.sum_delivery, q.delivery]);
    if (q.night) rows.push([T.sum_night, q.night]);
    if (q.greenSum) rows.push([T.sum_green, q.greenSum]);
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
    var name = $('#name').value.trim(), email = $('#email').value.trim(), phone = $('#phone').value.trim();
    var chk = function (id, bad, msg, el) { setErr(id, bad ? msg : ''); if (bad) { ok = false; first = first || el; } };
    chk('w-name', name.length < 3, T.err_name, $('#name'));
    chk('w-email', !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email), T.err_email, $('#email'));
    chk('w-phone', !/^\+?[\d\s()-]{8,}$/.test(phone) || phone.replace(/\D/g, '').length < 8, T.err_phone, $('#phone'));
    var age = $('#age').checked;
    $('#age-e').textContent = age ? '' : T.err_age; if (!age) { ok = false; first = first || $('#age'); }
    $('#form-e').textContent = ok ? '' : T.err_form;
    if (first) first.focus();
    return ok;
  }
  var pm = $('#paymodal'), lastFocus = null;
  function openPay(q) { lastFocus = document.activeElement; $('#pm-amount').textContent = M(q.now); pm.classList.add('open'); $('#pm-ok').focus(); }
  function closePay() { pm.classList.remove('open'); var ok = $('#pm-ok'); ok.disabled = false; ok.textContent = T.btn_sim; if (lastFocus) lastFocus.focus(); }
  function finish() {
    var q = currentQuote();
    var name = $('#name').value.trim(), email = $('#email').value.trim(), phone = $('#phone').value.trim();
    S = R.load();
    var digits = phone.replace(/\D/g, ''), cust = null;
    Object.keys(S.customers).forEach(function (k) { if (S.customers[k].phone.replace(/\D/g, '') === digits) cust = S.customers[k]; });
    if (!cust) { cust = { id: 'c' + Date.now(), name: name, phone: phone, email: email, country: '', tag: '', note: '', created: R.iso(new Date()) }; S.customers[cust.id] = cust; }
    else { cust.email = cust.email || email; }
    var code = R.code();
    S.bookings.push({ id: 'b' + Date.now(), code: code, car: carId, customer: cust.id, pd: trip.pd, rd: trip.rd, pl: trip.pl, rl: trip.rl,
      full: q.full, seats: q.seats, driver: q.driver, green: q.green, payFull: q.payFull, total: q.total, paid: q.now, status: 'new',
      source: 'web', note: $('#note').value.trim(), flight: $('#flight').value.trim(), email: email, lang: lang, created: R.isoDT(new Date()) });
    R.save(S);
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

  renderExtras();
  if (page === 'home') { renderHome(); }
  if (page === 'fleet') {
    var c0 = new URLSearchParams(location.search).get('cls'); if (c0 && S.classes.indexOf(c0) > -1) filt.cls = c0;
    renderFilters(); renderFleet();
    $('#sort').addEventListener('change', renderFleet);
    $('#reset').addEventListener('click', function () { filt = { cls: '', gear: '', fuel: '', seats: '' }; renderFilters(); renderFleet(); });
    onTrip = renderFleet;
  }
  if (page === 'book') { renderBook(); bindBook(); onTrip = renderBook; }
  window.addEventListener('storage', function (e) { if (e.key === R.KEY) { S = R.load(); if (page === 'home') renderHome(); if (page === 'fleet') renderFleet(); if (page === 'book') renderBook(); } });
})();
