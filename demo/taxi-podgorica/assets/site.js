(function () {
  var TP = window.TP || {};
  var t = TP.t || {};
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var mb = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (mb && nav) mb.addEventListener('click', function () {
    var o = nav.classList.toggle('open');
    mb.setAttribute('aria-expanded', o ? 'true' : 'false');
  });

  document.querySelectorAll('[role=tablist]').forEach(function (list) {
    var tabs = [].slice.call(list.querySelectorAll('[role=tab]'));
    function sel(tab) {
      tabs.forEach(function (x) {
        var on = x === tab;
        x.setAttribute('aria-selected', on ? 'true' : 'false');
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { sel(tab); });
      tab.addEventListener('keydown', function (ev) {
        var d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        var n = tabs[(i + d + tabs.length) % tabs.length];
        sel(n); n.focus(); ev.preventDefault();
      });
    });
  });

  function money(v) { return TP.lang === 'en' ? '€' + v : v + ' €'; }
  function dur(m) {
    var h = Math.floor(m / 60), mm = m % 60;
    if (h && mm) return h + ' ' + t.h + ' ' + mm + ' ' + t.min;
    return h ? h + ' ' + t.h : mm + ' ' + t.min;
  }
  function flap(el, text) {
    if (!el) return;
    if (el.dataset.v === text) return;
    var old = el.dataset.v || '';
    el.dataset.v = text;
    el.setAttribute('aria-label', text);
    el.textContent = '';
    for (var i = 0; i < text.length; i++) {
      var s = document.createElement('span');
      s.className = 'c' + (text[i] === ' ' ? ' sp' : '');
      s.setAttribute('aria-hidden', 'true');
      s.textContent = text[i];
      if (!reduce && old && old[i] !== text[i]) { s.className += ' f'; s.style.animationDelay = (i * 40) + 'ms'; }
      el.appendChild(s);
    }
  }
  function find(from, to) {
    var list = TP.routes && TP.routes[from];
    if (list) for (var i = 0; i < list.length; i++) if (list[i][0] === to) return list[i];
    list = TP.routes && TP.routes[to];
    if (list) for (var j = 0; j < list.length; j++) if (list[j][0] === from) return list[j];
    return null;
  }

  var ST = window.TPS ? TPS.load() : null;
  try { if (!sessionStorage.getItem('tp-src')) sessionStorage.setItem('tp-src', /[?&]gclid=/.test(location.search) ? 'ads' : /google\./.test(document.referrer) ? 'google' : 'direct'); } catch (e) {}
  if (ST) {
    TP.routes = TPS.routes(ST);
    Object.keys(ST.names || {}).forEach(function (k) { TP.places[k] = ST.names[k]; });
    if (ST.settings && ST.settings.wa) TP.wa = ST.settings.wa.replace(/\D/g, '');
    document.querySelectorAll('img[data-ph]').forEach(function (im) {
      var u = ST.photos && ST.photos[im.dataset.ph];
      if (u) { im.removeAttribute('srcset'); im.src = u; }
    });
    var tx = ST.texts && ST.texts[TP.lang];
    if (tx) document.querySelectorAll('[data-t]').forEach(function (el) { if (tx[el.dataset.t]) el.textContent = tx[el.dataset.t]; });
    document.querySelectorAll('table.board[data-a]').forEach(function (tb) {
      var a = tb.dataset.a, lim = +tb.dataset.limit || 99, body = tb.tBodies[0];
      body.textContent = '';
      (TP.routes[a] || []).slice(0, lim).forEach(function (r) {
        var tr = document.createElement('tr'), th = document.createElement('th'), sub = document.createElement('span');
        th.scope = 'row';
        var nm = TP.places[r[0]] || r[0];
        if (tb.dataset.book) {
          var ln = document.createElement('a');
          ln.href = tb.dataset.book + '?from=' + a + '&to=' + encodeURIComponent(r[0]);
          ln.textContent = nm; th.appendChild(ln);
        } else th.appendChild(document.createTextNode(nm));
        sub.className = 'sub'; sub.textContent = '≈ ' + r[3] + ' ' + t.km + ' · ' + dur(r[4]);
        th.appendChild(sub); tr.appendChild(th);
        [[r[3] + ' ' + t.km, 'n'], [dur(r[4]), 'n'], [money(r[1]), 'p'], [money(r[2]), 'p']].forEach(function (c) {
          var td = document.createElement('td'); td.className = c[1]; td.textContent = c[0]; tr.appendChild(td);
        });
        body.appendChild(tr);
      });
    });
    document.querySelectorAll('[data-route]').forEach(function (el) {
      var k = el.dataset.route.split(':'), r = find(k[0], k[1]);
      if (!r) { var li = el.closest('li'); if (li) li.hidden = true; return; }
      if (el.dataset.kind === 'from') el.textContent = money(r[1]);
      else el.textContent = t.sedan + ' ' + money(r[1]) + ' · ' + t.minivan + ' ' + money(r[2]);
    });
  }

  var q = document.querySelector('[data-quote]');
  if (q) {
    var to = q.querySelector('select[name=to]'), out = q.querySelector('[data-price]'), meta = q.querySelector('[data-meta]');
    var metaIcons = meta.querySelectorAll('svg');
    var road = metaIcons[0].outerHTML, clock = metaIcons[1].outerHTML;
    flap(out, out.textContent.trim());
    function fill() {
      var from = q.querySelector('input[name=from]:checked').value, cur = to.value;
      to.textContent = '';
      TP.routes[from].forEach(function (r) {
        var o = document.createElement('option');
        o.value = r[0]; o.textContent = TP.places[r[0]];
        to.appendChild(o);
      });
      to.value = find(from, cur) ? cur : TP.routes[from][0][0];
    }
    function upd() {
      var from = q.querySelector('input[name=from]:checked').value;
      var car = q.querySelector('input[name=car]:checked').value;
      var r = find(from, to.value);
      if (!r) return;
      flap(out, money(car === 'minivan' ? r[2] : r[1]));
      meta.innerHTML = road + ' ≈ ' + r[3] + ' ' + t.km + ' · ' + clock + ' ' + dur(r[4]);
    }
    q.addEventListener('change', function (ev) {
      if (ev.target.name === 'from') fill();
      upd();
    });
    if (ST) { fill(); upd(); }
  }

  var f = document.getElementById('bform');
  if (!f) return;
  var $ = function (n) { return document.getElementById('b-' + n); };
  var sum = document.querySelector('.summary');
  var S = function (k) { return sum.querySelector('[data-s=' + k + ']'); };
  var p = new URLSearchParams(location.search);
  function has(sel, v) { return [].some.call(sel.options, function (o) { return o.value === v; }); }
  if (ST) Object.keys(ST.names || {}).forEach(function (k) {
    ['from', 'to'].forEach(function (n) {
      if (has($(n), k)) return;
      var o = document.createElement('option'); o.value = k; o.textContent = ST.names[k];
      $(n).insertBefore(o, $(n).querySelector('option[value=other]'));
    });
  });
  if (p.get('from') && has($('from'), p.get('from'))) $('from').value = p.get('from');
  else $('from').value = 'TGD';
  if (p.get('to') && has($('to'), p.get('to'))) $('to').value = p.get('to');
  if (p.get('car') === 'minivan') $('pax').value = '5';
  var today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  $('date').min = today; $('rdate').min = today;

  function show(name, on) { f.querySelector('[data-f=' + name + ']').hidden = !on; }
  function label(v) { return TP.airports[v] || TP.places[v] || t.f_other; }
  var AIR = TP.air || ['TGD', 'TIV'], tl = f.querySelector('label[for=b-time]');
  function isAir(v) { return AIR.indexOf(v) >= 0; }
  function carOf(pax) { return pax > 19 ? 'bus' : pax > 8 ? 'minibus' : pax > 4 ? 'minivan' : 'sedan'; }
  var Q = null;
  function calc() {
    var from = $('from').value, dest = $('to').value, pax = +$('pax').value, air = isAir(from);
    show('pickup', !air); show('dropoff', !isAir(dest)); show('flight', air);
    tl.textContent = air ? t.f_time_land : t.f_time_pick;
    show('childage', $('child').checked);
    f.querySelector('[data-ret]').hidden = !$('ret').checked;
    sum.querySelector('[data-s-ret]').hidden = !$('ret').checked;
    var car = carOf(pax);
    S('route').textContent = label(from) + ' → ' + label(dest);
    S('car').textContent = car === 'sedan' || car === 'minivan' ? t[car] + ' · ' + pax : $('pax').selectedOptions[0].textContent;
    Q = window.TPS && ST ? TPS.quote(ST, from, dest, car) : null;
    S('dist').textContent = Q && Q.km ? '≈ ' + Q.km + ' ' + t.km + ' · ' + dur(Q.min) : '–';
    var price = Q ? Q.price : 0;
    S('ret').textContent = $('ret').checked ? label(dest) + ' → ' + label(from) : '';
    if (price) flap(S('total'), money($('ret').checked ? price * 2 : price));
    else { S('total').dataset.v = ''; S('total').removeAttribute('aria-label'); S('total').textContent = '–'; }
    return price;
  }
  f.addEventListener('change', calc);
  calc();

  var rules = {
    name: function (v) { return v.trim().length > 1 ? '' : t.e_name; },
    phone: function (v) { return v.replace(/\D/g, '').length >= 7 ? '' : t.e_phone; },
    email: function (v) { return !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : t.e_email; },
    date: function (v) { return v ? '' : t.e_date; },
    time: function (v) { return v ? '' : t.e_time; },
    to: function (v) { return v !== $('from').value ? '' : t.e_same; },
    rdate: function (v) { return !$('ret').checked || v ? '' : t.e_date; },
    rtime: function (v) { return !$('ret').checked || v ? '' : t.e_time; }
  };
  function check(n) {
    var el = $(n), msg = rules[n](el.value), box = el.closest('.fld'), err = $(n + '-err');
    box.classList.toggle('bad', !!msg);
    err.hidden = !msg; err.textContent = msg;
    if (msg) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', n + '-err'); }
    else { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); }
    return !msg;
  }
  Object.keys(rules).forEach(function (n) {
    $(n).addEventListener('blur', function () { if ($(n).value) check(n); });
    $(n).addEventListener('input', function () { if ($(n).closest('.fld').classList.contains('bad')) check(n); });
  });

  f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var bad = Object.keys(rules).filter(function (n) { return !check(n); });
    if (bad.length) { $(bad[0]).focus(); return; }
    var btn = f.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = t.f_sending;
    var route = label($('from').value) + ' → ' + label($('to').value);
    var d = new Date($('date').value + 'T00:00');
    var date = d.toLocaleDateString(TP.lang === 'me' ? 'sr-Latn-ME' : TP.lang, { day: 'numeric', month: 'long' });
    if (window.TPS) {
      var s2 = TPS.load(), pr = calc(), pax = +$('pax').value, src = 'direct', air = isAir($('from').value), rt = $('ret').checked ? 2 : 1;
      try { src = sessionStorage.getItem('tp-src') || 'direct'; } catch (e) {}
      TPS.add(s2, {
        date: $('date').value, time: $('time').value, from: $('from').value, to: $('to').value,
        pickup: air ? '' : $('pickup').value.trim(), dropoff: isAir($('to').value) ? '' : $('dropoff').value.trim(), car: carOf(pax), pax: pax,
        flight: air ? $('flight').value.trim() : '', name: $('name').value.trim(), phone: $('phone').value.trim(), email: $('email').value.trim(),
        notes: $('notes').value.trim(), ret: $('ret').checked, rdate: $('rdate').value, rtime: $('rtime').value,
        child: $('child').checked, price: pr * rt, source: src,
        partner: '', commission: 0, vehicle: '', km: Q ? Q.km * rt : 0, lang: TP.lang, site: true
      });
    }
    if (TP.wa) {
      var lines = [route, $('date').value + ' ' + $('time').value, isAir($('from').value) ? $('flight').value : '', $('pax').value + ' pax, ' + $('bags').value + ' bags', $('name').value, $('phone').value, $('email').value, $('notes').value].filter(Boolean);
      window.open('https://wa.me/' + TP.wa + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    }
    setTimeout(function () {
      var done = document.getElementById('done');
      done.querySelector('[data-done-h]').textContent = t.ok_h.replace('{name}', $('name').value.trim().split(' ')[0]);
      done.querySelector('[data-done-p]').textContent = t.ok_p.replace('{route}', route).replace('{date}', date).replace('{time}', $('time').value);
      f.hidden = true; sum.hidden = true; done.hidden = false; done.focus();
      if (window.gtag) gtag('event', 'generate_lead', { form: 'taxi-demo' });
    }, 700);
  });
  document.querySelector('[data-new]').addEventListener('click', function () {
    var btn = f.querySelector('button[type=submit]');
    btn.disabled = false; btn.textContent = t.f_send;
    document.getElementById('done').hidden = true; f.hidden = false; sum.hidden = false;
    $('name').focus();
  });
})();
