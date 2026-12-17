(function () {
  var KEY = 'tp-demo-v1';
  var B = window.TPB;

  function rnd(seed) {
    return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function pick(r, list) { return list[Math.floor(r() * list.length)]; }
  function wpick(r, pairs) {
    var sum = 0, i, x;
    for (i = 0; i < pairs.length; i++) sum += pairs[i][1];
    x = r() * sum;
    for (i = 0; i < pairs.length; i++) { x -= pairs[i][1]; if (x <= 0) return pairs[i][0]; }
    return pairs[0][0];
  }

  var FIRST = ['Anna', 'Lukas', 'Sophie', 'Jonas', 'Emma', 'Paul', 'Mia', 'Felix', 'Olga', 'Ivan', 'Elena', 'Dmitrij', 'James', 'Oliver', 'Charlotte', 'Thomas', 'Marta', 'Piotr', 'Ana', 'Marko', 'Nina', 'Luca', 'Giulia', 'Sara', 'David', 'Laura', 'Max', 'Hannah', 'Sergej', 'Irina', 'Tomasz', 'Eva'];
  var LAST = ['Müller', 'Schmidt', 'Weber', 'Novak', 'Kowalski', 'Smith', 'Brown', 'Ivanova', 'Petrov', 'Rossi', 'Bianchi', 'Horvat', 'Fischer', 'Wagner', 'Becker', 'Taylor', 'Wilson', 'Nowak', 'Keller', 'Hoffmann', 'Lindqvist', 'Dubois'];
  var CODES = ['+49', '+44', '+48', '+43', '+39', '+33', '+31', '+46', '+7', '+381', '+420', '+41'];
  var AIRL = ['W6', '4O', 'JU', 'LH', 'OS', 'FR', 'U2', 'TK', 'LO', 'SN'];
  var POP = { podgorica: 10, budva: 18, kotor: 14, tivat: 9, 'herceg-novi': 8, bar: 7, ulcinj: 7, 'sveti-stefan': 6, petrovac: 6, cetinje: 3, niksic: 3, kolasin: 3, zabljak: 4, dubrovnik: 3, tirana: 2 };
  var SEASON = [12, 12, 18, 30, 45, 70, 95, 100, 70, 40, 15, 18];
  var SOURCES = [['google', 30], ['ads', 18], ['maps', 12], ['partner', 20], ['ref', 9], ['repeat', 7], ['direct', 4]];

  function baseRoutes() {
    var o = {};
    Object.keys(B.routes).forEach(function (a) {
      o[a] = B.routes[a].map(function (r) { return [r[0], r[1], r[2], r[3], r[4], 1]; });
    });
    return o;
  }

  function seed() {
    var r = rnd(20261216), now = new Date(), s = {
      v: 2, routes: baseRoutes(), names: {}, photos: {}, texts: {}, settings: { wa: '', email: '' },
      vehicles: [
        { id: 'v1', name: 'Mercedes E 220d', plate: 'PG AA101', kind: 'sedan' },
        { id: 'v2', name: 'Mercedes C 220d', plate: 'PG AA202', kind: 'sedan' },
        { id: 'v3', name: 'Mercedes Vito', plate: 'PG AA303', kind: 'minivan' }
      ],
      partners: [
        { id: 'p1', name: 'Partner agencija A', pct: 10 },
        { id: 'p2', name: 'Partner agencija B', pct: 15 },
        { id: 'p3', name: 'Kolega taksista', pct: 10 }
      ],
      bookings: [], costs: [], visits: {}, n: 0
    };
    var start = new Date(now.getFullYear() - 2, now.getMonth(), 1), end = new Date(now.getTime() + 21 * 864e5);
    var today = iso(now), km = {};
    for (var d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      var g = 0.8 + 0.2 * Math.min(1, (d - start) / (now - start)), w = SEASON[d.getMonth()] / 30 * g, k = Math.floor(w + r());
      if (d > now) k = r() < 0.55 * w + 0.1 ? 1 : 0;
      for (var i = 0; i < k; i++) {
        var a = r() < 0.64 ? 'TGD' : 'TIV';
        var list = s.routes[a];
        var p = wpick(r, list.map(function (x) { return [x, POP[x[0]] || 2]; }));
        var van = r() < 0.24, price = van ? p[2] : p[1], ret = r() < 0.12;
        var inbound = r() < 0.56, src = wpick(r, SOURCES), date = iso(d);
        var past = date < today, partner = src === 'partner' ? pick(r, s.partners) : null;
        var veh = van ? 'v3' : (r() < 0.55 ? 'v1' : 'v2');
        var st = past ? (r() < 0.07 ? 'cancel' : 'done') : (r() < 0.35 ? 'new' : 'ok');
        var total = ret ? price * 2 : price;
        s.n++;
        s.bookings.push({
          id: 'T' + (1000 + s.n), created: iso(new Date(d.getTime() - Math.floor(2 + r() * 25) * 864e5)),
          date: date, time: pad(5 + Math.floor(r() * 18)) + ':' + pick(r, ['00', '15', '30', '45']),
          from: inbound ? a : p[0], to: inbound ? p[0] : a,
          car: van ? 'minivan' : 'sedan', pax: van ? 5 + Math.floor(r() * 4) : 1 + Math.floor(r() * 4),
          flight: pick(r, AIRL) + ' ' + (100 + Math.floor(r() * 8800)),
          name: pick(r, FIRST) + ' ' + pick(r, LAST), phone: pick(r, CODES) + ' ' + (600000000 + Math.floor(r() * 99999999)),
          email: '', notes: '', ret: ret, price: total, status: st, source: src,
          partner: partner ? partner.id : '', commission: partner ? Math.round(total * partner.pct / 100) : 0,
          vehicle: veh, km: p[3] * (ret ? 2 : 1)
        });
        if (st === 'done') { var mk = date.slice(0, 7) + '|' + veh; km[mk] = (km[mk] || 0) + p[3] * (ret ? 2 : 1) * 2; }
      }
    }
    Object.keys(km).forEach(function (mk) {
      var m = mk.split('|');
      s.costs.push({ id: 'c' + s.costs.length, date: m[0] + '-28', vehicle: m[1], kind: 'fuel', amount: Math.round(km[mk] * (m[1] === 'v3' ? 0.11 : 0.085)), note: '' });
      s.costs.push({ id: 'c' + s.costs.length, date: m[0] + '-28', vehicle: m[1], kind: 'toll', amount: Math.round(km[mk] / 160) * 3, note: '' });
      s.costs.push({ id: 'c' + s.costs.length, date: m[0] + '-15', vehicle: m[1], kind: 'wash', amount: 20, note: '' });
    });
    var y0 = start.getFullYear(), m0 = start.getMonth();
    for (var j = 0; j < 25; j++) {
      var md = new Date(y0, m0 + j, 1), ym = md.getFullYear() + '-' + pad(md.getMonth() + 1);
      if (md > now) break;
      if (j % 6 === 2) s.vehicles.forEach(function (v) { s.costs.push({ id: 'c' + s.costs.length, date: ym + '-10', vehicle: v.id, kind: 'service', amount: v.kind === 'minivan' ? 260 : 210, note: '' }); });
      if (md.getMonth() === 3) s.vehicles.forEach(function (v) { s.costs.push({ id: 'c' + s.costs.length, date: ym + '-05', vehicle: v.id, kind: 'insurance', amount: v.kind === 'minivan' ? 640 : 520, note: '' }); });
      var cnt = s.bookings.filter(function (b) { return b.date.slice(0, 7) === ym && b.source !== 'partner'; }).length;
      s.visits[ym] = Math.round(cnt / (0.03 + r() * 0.015)) + 40;
    }
    s.bookings.sort(function (x, y) { return (x.date + x.time) < (y.date + y.time) ? 1 : -1; });
    return s;
  }

  function nextMonthDay(d, day) { return new Date(d.getFullYear(), d.getMonth() + 1, Math.min(28, day)); }
  function fin(s) {
    var ch = false, now = new Date(), td = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (!s.fin) {
      var r = rnd(20261217), start = new Date(now.getFullYear() - 2, now.getMonth(), 1);
      var BUY = { v1: [36000, 7, 1250], v2: [21500, 30, 1050], v3: [34000, 11, 1500] };
      s.vehicles.forEach(function (v) {
        var b = BUY[v.id]; if (!b) return;
        v.purchase = b[0]; v.bought = iso(new Date(start.getFullYear(), start.getMonth() - b[1], 1));
        v.incomeBefore = Math.round(b[1] * b[2] * (0.9 + r() * 0.2) / 10) * 10;
        v.costsBefore = Math.round(v.incomeBefore * 0.32 / 10) * 10;
      });
      s.income = [];
      for (var d = new Date(start); d <= now; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
        var k = Math.floor(SEASON[d.getMonth()] / 35 + r());
        for (var i = 0; i < k; i++) {
          var dd = new Date(d.getFullYear(), d.getMonth(), 1 + Math.floor(r() * 27));
          if (dd > now) continue;
          s.income.push({ id: 'i' + s.income.length, date: iso(dd), vehicle: r() < 0.6 ? 'v1' : 'v3', kind: 'tour', amount: Math.round((90 + r() * 110) / 10) * 10, note: '' });
        }
        var d12 = new Date(d.getFullYear(), d.getMonth(), 12);
        if (r() < 0.45 && d12 <= now) s.income.push({ id: 'i' + s.income.length, date: iso(d12), vehicle: 'v2', kind: 'parcel', amount: 20 + Math.round(r() * 3) * 10, note: '' });
      }
      s.recurring = [['Knjigovođa', 'acct', 120, 5], ['Telefon i internet', 'phone', 35, 10], ['Google oglasi', 'ads', 150, 1], ['Garaža', 'rent', 90, 1]].map(function (x, i) {
        return { id: 'rp' + i, name: x[0], kind: x[1], amount: x[2], day: x[3], vehicle: '', next: iso(new Date(start.getFullYear(), start.getMonth(), x[3])), on: true };
      });
      s.fin = 1; ch = true;
    }
    (s.recurring || []).forEach(function (rp) {
      var d = rp.next ? new Date(rp.next + 'T00:00') : null, guard = 0;
      while (rp.on && d && d <= td && guard++ < 40) {
        s.costs.push({ id: 'r' + rp.id + iso(d), date: iso(d), vehicle: rp.vehicle || '', kind: rp.kind, amount: rp.amount, note: rp.name, rec: rp.id });
        d = nextMonthDay(d, rp.day); rp.next = iso(d); ch = true;
      }
    });
    return ch;
  }
  var TAR = { sedan: [10, 0.7, 15], minivan: [15, 0.85, 25], minibus: [30, 1.3, 60], bus: [60, 2.2, 120], round: 5 };
  function tariff(s) {
    if (s.tariff) return false;
    s.tariff = JSON.parse(JSON.stringify(TAR));
    return true;
  }
  function fleet(s) {
    if (s.fleet) return false;
    var n = new Date(), d = function (k) { return iso(new Date(n.getFullYear(), n.getMonth(), n.getDate() + k)); };
    var X = { v1: [4, 2021, 74, 203, 18], v2: [4, 2019, 12, 141, 96], v3: [8, 2020, 211, 9, -4] };
    s.vehicles.forEach(function (v) {
      var x = X[v.id]; if (!x) return;
      if (v.id === 'v2' && v.name === 'Škoda Superb') v.name = 'Mercedes C 220d';
      v.seats = v.seats || x[0]; v.year = v.year || x[1]; v.fuel = v.fuel || 'diesel';
      v.reg = v.reg || d(x[2]); v.ins = v.ins || d(x[3]); v.svc = v.svc || d(x[4]);
    });
    s.fleet = 1;
    return true;
  }
  function carOf(pax) { return pax > 19 ? 'bus' : pax > 8 ? 'minibus' : pax > 4 ? 'minivan' : 'sedan'; }
  function fixed(s, a, b, any) {
    var R = s.routes || {}, l, i;
    l = R[a]; if (l) for (i = 0; i < l.length; i++) if (l[i][0] === b && (any || l[i][5])) return l[i];
    l = R[b]; if (l) for (i = 0; i < l.length; i++) if (l[i][0] === a && (any || l[i][5])) return l[i];
    return null;
  }
  function mins(km) { return Math.max(10, Math.round((km / 55 * 60 + 5) / 5) * 5); }
  function dist(s, a, b) {
    var r = fixed(s, a, b, true);
    if (r && r[3]) return { km: r[3], min: r[4] || mins(r[3]), est: false };
    var d = B.dist && B.dist[a] && B.dist[a][b];
    if (d) return { km: d[0], min: d[1], est: false };
    var best = 0;
    Object.keys(s.routes || {}).forEach(function (x) {
      var ka = x === a ? 0 : (fixed(s, x, a, true) || [])[3], kb = x === b ? 0 : (fixed(s, x, b, true) || [])[3];
      if (ka == null || kb == null || ka + kb === 0) return;
      if (!best || ka + kb < best) best = ka + kb;
    });
    return best ? { km: best, min: mins(best), est: true } : null;
  }
  function quote(s, a, b, car) {
    if (!a || !b || a === b) return null;
    var T = s.tariff || TAR, d = dist(s, a, b);
    var r = car === 'sedan' || car === 'minivan' ? fixed(s, a, b) : null, fp = r ? (car === 'minivan' ? r[2] : r[1]) : 0;
    if (fp > 0) return { price: fp, km: r[3] || (d ? d.km : 0), min: r[4] || (d ? d.min : 0), fixed: true };
    if (!d) return null;
    var t = T[car] || T.sedan, rd = +T.round || 1, raw = t[0] + d.km * t[1];
    return { price: Math.max(t[2], Math.round(raw / rd) * rd), km: d.km, min: d.min, fixed: false, est: d.est, base: t[0], perKm: t[1], minP: t[2], raw: raw, round: rd };
  }

  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = null; }
    if (!s || s.v !== 2) { s = seed(); fin(s); tariff(s); fleet(s); save(s); }
    else { var c1 = fin(s), c2 = tariff(s), c3 = fleet(s); if (c1 || c2 || c3) save(s); }
    return s;
  }
  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; }
  }
  function reset() { localStorage.removeItem(KEY); return load(); }

  function routes(s) {
    var o = {};
    Object.keys(s.routes).forEach(function (a) {
      o[a] = s.routes[a].filter(function (x) { return x[5]; }).map(function (x) { return x.slice(0, 5); });
    });
    return o;
  }
  function name(s, key, lang) {
    if (B.airports[key]) return B.airports[key][lang] || B.airports[key].en;
    if (B.names[key]) return B.names[key][lang] || B.names[key].en;
    return (s && s.names[key]) || key;
  }
  function add(s, b) {
    s.n = (s.n || 0) + 1;
    b.id = 'T' + (1000 + s.n);
    b.created = iso(new Date());
    b.status = 'new';
    s.bookings.unshift(b);
    return save(s);
  }

  window.TPS = { quote: quote, carOf: carOf, TAR: TAR, nextMonthDay: nextMonthDay, load: load, save: save, reset: reset, routes: routes, name: name, add: add, iso: iso };
})();
