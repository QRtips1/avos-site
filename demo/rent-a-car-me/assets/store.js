(function () {
  var KEY = 'rc-demo-v1';
  var D = window.RC_DEFAULTS;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function isoDT(d) { return iso(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function parse(s) {
    if (!s) return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(s);
    if (!m) return null;
    return new Date(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 0, m[5] ? +m[5] : 0);
  }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function addMonths(d, n) { var x = new Date(d), day = x.getDate(); x.setDate(1); x.setMonth(x.getMonth() + n); x.setDate(Math.min(day, new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate())); return x; }
  var FOLD = { 'č': 'C', 'ć': 'C', 'š': 'S', 'ž': 'Z', 'đ': 'D', 'ü': 'U', 'ö': 'O', 'ä': 'A', 'é': 'E', 'è': 'E', 'ı': 'I', 'ş': 'S', 'ł': 'L' };
  function memberCode(c) {
    var f = (c.name || 'RC').split(' ')[0].toLowerCase().replace(/[^\u0000-\u007f]/g, function (ch) { return FOLD[ch] || ''; }).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6) || 'RC';
    var d = String(c.phone || c.id).replace(/\D/g, '');
    return f + '-' + (d.slice(-3) || '100');
  }

  function rng(seed) {
    return function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  }

  var PEOPLE = [
    ['Marko Petrović', 'ME', '+382 69 000 412'], ['Anna Schneider', 'DE', '+49 151 000 2840'],
    ['Ivan Smirnov', 'RU', '+7 916 000 1837'], ['James Walker', 'GB', '+44 7700 000 318'],
    ['Ana Vuković', 'ME', '+382 67 000 905'], ['Lukas Becker', 'DE', '+49 160 000 7731'],
    ['Olga Ivanova', 'RU', '+7 925 000 4410'], ['Sofia Rossi', 'IT', '+39 347 000 2291'],
    ['Milan Jovanović', 'RS', '+381 64 000 3381'], ['Emma Johnson', 'GB', '+44 7700 000 925'],
    ['Dmitry Kuznetsov', 'RU', '+7 903 000 6624'], ['Jelena Popović', 'ME', '+382 68 000 177'],
    ['Thomas Müller', 'AT', '+43 664 000 5512'], ['Katarzyna Nowak', 'PL', '+48 601 000 448'],
    ['Nikola Đurović', 'ME', '+382 69 000 860'], ['Elena Morozova', 'RU', '+7 977 000 2093'],
    ['Daniel Svensson', 'SE', '+46 70 000 3150'], ['Amir Hodžić', 'BA', '+387 61 000 274'],
    ['Laura Fischer', 'DE', '+49 176 000 6680'], ['Aleksandr Volkov', 'RU', '+7 911 000 5036'],
    ['Petra Horvat', 'HR', '+385 91 000 7710'], ['Sarah Cohen', 'IL', '+972 50 000 6143'],
    ['Stefan Ilić', 'RS', '+381 63 000 9142'], ['Marta Kowalska', 'PL', '+48 512 000 803']
  ];
  var PURCHASE = { mini: 12500, economy: 15500, compact: 21000, suv: 29000, premium: 43000, van: 36000 };
  var YEARLY = { mini: 650, economy: 700, compact: 850, suv: 1000, premium: 1500, van: 1200 };

  function seed() {
    var s = clone(D);
    s.v = VER;
    s.bookings = [];
    s.customers = {};
    s.costs = [];
    s.blocks = [];
    var r = rng(20261207);
    var today = new Date(); today.setHours(0, 0, 0, 0);
    PEOPLE.forEach(function (p, i) {
      s.customers['c' + (i + 1)] = { id: 'c' + (i + 1), name: p[0], country: p[1], phone: p[2], email: '', tag: '', note: '', created: iso(addDays(today, -200 + i * 5)) };
    });
    var POOL = {
      ME: [['Marko', 'Nikola', 'Luka', 'Vuk', 'Danilo', 'Milica', 'Jovana', 'Tamara', 'Sara', 'Ivana'], ['Radović', 'Kovačević', 'Vujović', 'Bulatović', 'Šćepanović', 'Perović', 'Knežević', 'Raičević', 'Lalić', 'Bojović'], '+382 6%d 000 %03d'],
      RS: [['Stefan', 'Nemanja', 'Dragan', 'Jelena', 'Milena', 'Ana'], ['Nikolić', 'Stojanović', 'Pavlović', 'Ristić', 'Marić', 'Savić'], '+381 6%d 000 %03d'],
      DE: [['Jonas', 'Leon', 'Felix', 'Paul', 'Mia', 'Hannah', 'Lena', 'Julia'], ['Weber', 'Wagner', 'Hoffmann', 'Schulz', 'Koch', 'Richter', 'Klein', 'Braun'], '+49 15%d 000 %04d'],
      RU: [['Sergey', 'Andrey', 'Pavel', 'Mikhail', 'Artem', 'Maria', 'Natalia', 'Yulia', 'Ekaterina', 'Anastasia'], ['Popov', 'Sokolov', 'Lebedev', 'Kozlov', 'Novikov', 'Orlov', 'Pavlov', 'Belov'], '+7 91%d 000 %04d', 5],
      GB: [['Oliver', 'Harry', 'George', 'Jack', 'Charlotte', 'Amelia', 'Emily', 'Grace'], ['Smith', 'Taylor', 'Wilson', 'Evans', 'Roberts', 'Clarke', 'Hughes', 'Wright'], '+44 7700 %d00 %03d'],
      IT: [['Marco', 'Luca', 'Matteo', 'Giulia', 'Chiara', 'Francesca'], ['Bianchi', 'Romano', 'Colombo', 'Ricci', 'Greco', 'Conti'], '+39 34%d 000 %04d'],
      FR: [['Louis', 'Hugo', 'Jules', 'Camille', 'Léa', 'Chloé'], ['Martin', 'Bernard', 'Dubois', 'Moreau', 'Laurent', 'Lefèvre'], '+33 6 %d0 00 %04d'],
      TR: [['Emre', 'Burak', 'Elif', 'Zeynep'], ['Yılmaz', 'Kaya', 'Demir', 'Şahin'], '+90 53%d 000 %04d']
    };
    var CTRY = ['ME', 'ME', 'RS', 'DE', 'DE', 'RU', 'RU', 'RU', 'GB', 'IT', 'FR', 'TR'];
    var NC = 300;
    for (var ci2 = PEOPLE.length + 1; ci2 <= NC; ci2++) {
      var cc = CTRY[Math.floor(r() * CTRY.length)], pl2 = POOL[cc];
      var fi = Math.floor(r() * pl2[0].length), first = pl2[0][fi], last = pl2[1][Math.floor(r() * pl2[1].length)];
      if (pl2[3] && fi >= pl2[3]) last += 'a';
      var num = String(Math.floor(r() * 9000) + 100);
      var ph = pl2[2].replace('%d', String(1 + Math.floor(r() * 8))).replace(/%0(\d)d/, function (m, k) { while (num.length < +k) num = '0' + num; return num.slice(-k); });
      s.customers['c' + ci2] = { id: 'c' + ci2, name: first + ' ' + last, country: cc, phone: ph, email: '', tag: '', note: '', created: iso(addDays(today, -260 + Math.floor(r() * 250))) };
    }
    s.customers.c2.email = 'anna.schneider@example.com';
    s.customers.c2.tag = 'vip'; s.customers.c7.tag = 'regular'; s.customers.c11.tag = 'regular'; s.customers.c16.tag = 'bad';
    s.customers.c2.note = 'Uvijek uzima SUV, dolazi avionom iz Minhena.';
    s.customers.c16.note = 'Vratila auto s praznim rezervoarom i oštećenim branikom.';
    var n = 1000, monAct = 0, OFF = [3, 7, 1, 16, 24, 11];
    s.cars.forEach(function (car, ci) {
      var d = addDays(today, -200 + Math.floor(r() * 6)), jumped = false;
      var mw = null;
      if (car.monthly && car.monthly.on && ci % 3 === 1 && monAct < OFF.length) {
        var mm = monAct % 3 === 2 ? 2 : 1, end = addDays(today, OFF[monAct++]); end.setHours(10, 0);
        mw = [addMonths(end, -mm), end, mm];
      } else if (car.monthly && car.monthly.on && ci % 3 === 2) {
        var st0 = addDays(today, -118 + Math.floor(r() * 25)); st0.setHours(10, 0);
        var mm2 = r() < 0.4 ? 2 : 1; mw = [st0, addMonths(st0, mm2), mm2];
      }
      while (d < addDays(today, 45)) {
        if (mw && addDays(d, 10) > mw[0]) {
          var mf = mw[0], mt = mw[1], mcust = 'c' + (PEOPLE.length + 1 + Math.floor(r() * (NC - PEOPLE.length)));
          var mq = quote(s, { car: car.id, pd: isoDT(mf), rd: isoDT(mt), pl: 'pg', rl: 'pg', months: mw[2], payFull: true });
          n += 1 + Math.floor(r() * 3);
          s.bookings.push({ id: 'b' + n, code: 'RC-' + n, car: car.id, customer: mcust, pd: isoDT(mf), rd: isoDT(mt), pl: 'pg', rl: 'pg', months: mw[2],
            full: false, seats: [0, 0, 0], driver: false, green: false, payFull: true, total: mq.total, paid: mt < today ? mq.total : (mf <= today ? mq.total : mq.now),
            status: mt < today ? 'returned' : (mf <= today ? 'out' : 'confirmed'), source: r() < 0.5 ? 'phone' : 'wa', note: '', flight: '', created: isoDT(addDays(mf, -5 - Math.floor(r() * 10))) });
          d = addDays(mt, 2 + Math.floor(r() * 5)); mw = null; jumped = jumped || mt >= today; continue;
        }
        if (!jumped && d >= addDays(today, -2)) {
          jumped = true;
          if (r() < 0.7) { d = addDays(today, 9 + Math.floor(r() * 18)); continue; }
        }
        if (car.monthly && car.monthly.on && ci % 3 === 0 && d > addDays(today, 3)) break;
        var len = 2 + Math.floor(r() * 8);
        var gap = 1 + Math.floor(r() * 7) + (d > today ? 6 + Math.floor(r() * 10) : 0);
        var from = new Date(d); from.setHours([8, 9, 10, 11, 12, 14, 16, 18][Math.floor(r() * 8)], 0);
        var to = addDays(from, len); to.setHours([9, 10, 12, 15, 17, 19][Math.floor(r() * 6)], 0);
        var cust = 'c' + (r() < 0.2 ? 1 + Math.floor(r() * PEOPLE.length) : PEOPLE.length + 1 + Math.floor(r() * (NC - PEOPLE.length)));
        var locs = ['tgd', 'tgd', 'tgd', 'pg', 'tiv', 'tiv', 'bud', 'kot', 'bar'];
        var pl = locs[Math.floor(r() * locs.length)];
        var full = r() < 0.4;
        var q = quote(s, { car: car.id, pd: isoDT(from), rd: isoDT(to), pl: pl, rl: pl, full: full, seats: [r() < 0.15 ? 1 : 0, r() < 0.12 ? 1 : 0, 0], driver: r() < 0.2, green: r() < 0.08, payFull: r() < 0.5 });
        var status, paid;
        if (to < today) { status = 'returned'; paid = q.total; }
        else if (from <= today) { status = 'out'; paid = q.total; }
        else { status = r() < 0.05 ? 'new' : 'confirmed'; paid = q.now; }
        if (ci % 9 === 4 && from > today && r() < 0.3) { status = 'cancelled'; paid = 0; }
        n += 1 + Math.floor(r() * 3);
        s.bookings.push({ id: 'b' + n, code: 'RC-' + n, car: car.id, customer: cust, pd: isoDT(from), rd: isoDT(to), pl: pl, rl: pl,
          full: q.full, seats: q.seats, driver: q.driver, green: q.green, payFull: q.payFull, total: q.total, paid: paid,
          status: status, source: r() < 0.7 ? 'web' : (r() < 0.5 ? 'wa' : 'phone'), note: '', flight: '', created: isoDT(addDays(from, -3 - Math.floor(r() * 30))) });
        d = addDays(to, gap);
      }
      var bought = new Date(car.year, Math.floor(r() * 4) + 2, 1);
      var monthsOwned = Math.max(1, (today.getFullYear() - bought.getFullYear()) * 12 + today.getMonth() - bought.getMonth());
      car.purchase = Math.round(PURCHASE[car.cls] * (0.85 + r() * 0.3) / 100) * 100;
      car.bought = iso(bought);
      car.incomeBefore = Math.round(car.prices[3] * 13 * Math.max(0, monthsOwned - 7) * (0.8 + r() * 0.3) / 10) * 10;
      car.costsBefore = Math.round((YEARLY[car.cls] * monthsOwned / 12 + monthsOwned * 35) / 10) * 10;
      s.costs.push({ id: 'k' + ci + 'a', car: car.id, date: iso(addDays(today, -60 - Math.floor(r() * 20))), cat: 'service', amount: 80 + Math.floor(r() * 120), note: 'Mali servis' });
      if (r() < 0.5) s.costs.push({ id: 'k' + ci + 'b', car: car.id, date: iso(addDays(today, -25 - Math.floor(r() * 20))), cat: 'tyres', amount: 240 + Math.floor(r() * 200), note: 'Zimske gume' });
      for (var w = 0; w < 7; w++) s.costs.push({ id: 'k' + ci + 'w' + w, car: car.id, date: iso(addDays(today, -5 - w * 30 - Math.floor(r() * 20))), cat: 'wash', amount: 15 + Math.floor(r() * 25), note: '' });
      s.costs.push({ id: 'k' + ci + 'e', car: car.id, date: iso(addDays(today, -150 - Math.floor(r() * 30))), cat: 'service', amount: 90 + Math.floor(r() * 160), note: 'Servis prije sezone' });
      if (r() < 0.6) s.costs.push({ id: 'k' + ci + 'f', car: car.id, date: iso(addDays(today, -185 - Math.floor(r() * 12))), cat: 'tyres', amount: 220 + Math.floor(r() * 180), note: 'Ljetne gume' });
      if (r() < 0.25) s.costs.push({ id: 'k' + ci + 'g', car: car.id, date: iso(addDays(today, -100 - Math.floor(r() * 50))), cat: 'repair', amount: 120 + Math.floor(r() * 380), note: 'Ogrebotina na vratima' });
      if (ci % 3 === 0) s.costs.push({ id: 'k' + ci + 'd', car: car.id, date: iso(addDays(today, -40 - Math.floor(r() * 30))), cat: 'insurance', amount: YEARLY[car.cls], note: 'Registracija i osiguranje' });
    });
    var used = {};
    Object.keys(s.customers).forEach(function (k, i) {
      var c = s.customers[k], cd = memberCode(c), x = 1;
      while (used[cd]) cd = memberCode(c) + (x++);
      used[cd] = 1; c.code = cd;
      if (i >= PEOPLE.length && r() < 0.08) c.ref = 'c' + (3 + Math.floor(r() * (PEOPLE.length - 2)));
    });
    var annaRefs = 0;
    Object.keys(s.customers).forEach(function (k, i) {
      if (annaRefs >= 3 || i < 60) return;
      var c = s.customers[k];
      if (!c.ref && s.bookings.some(function (b) { return b.customer === k && b.status === 'returned'; })) { c.ref = 'c2'; annaRefs++; }
    });
    s.customers.c299.ref = 'c2';
    var ab = s.bookings.filter(function (b) { return b.customer === 'c2' && b.status === 'returned'; });
    if (ab.length > 1) { var lastA = ab[ab.length - 1]; lastA.credit = 10; lastA.disc = Math.round(lastA.total * 0.05); lastA.total -= lastA.credit + lastA.disc; lastA.paid = lastA.total; }
    var gi = 0, g0 = addDays(today, -200);
    for (var gm = new Date(g0.getFullYear(), g0.getMonth(), 5); gm <= today; gm = new Date(gm.getFullYear(), gm.getMonth() + 1, 5)) {
      var hiS = gm.getMonth() >= 4 && gm.getMonth() <= 8, pm = new Date(gm.getFullYear(), gm.getMonth() - 1, 1);
      var pInc = s.bookings.filter(function (b) { var x = parse(b.pd); return b.status !== 'cancelled' && x.getFullYear() === pm.getFullYear() && x.getMonth() === pm.getMonth(); }).reduce(function (a, b) { return a + b.total; }, 0);
      [['salary', hiS ? 6400 : 3900, hiS ? 'Pet zaposlenih' : 'Tri zaposlena'], ['rent', 1200, 'Parking i kancelarija'], ['ads', hiS ? 450 : 200, 'Google i Instagram'], ['acct', 150, ''], ['fees', Math.round(pInc * 0.018), 'Kartice, prethodni mjesec']].forEach(function (g) {
        if (g[1] > 0) s.costs.push({ id: 'g' + (gi++), car: '', date: iso(gm), cat: g[0], amount: g[1], note: g[2] });
      });
    }
    s.blocks.push({ id: 'x1', car: 'skoda-fabia-4', from: iso(addDays(today, 3)), to: iso(addDays(today, 6)), note: 'Servis' });
    s.bookings.sort(function (a, b) { return a.pd < b.pd ? -1 : 1; });
    return s;
  }

  var VER = 5;
  function fromOtherTab(e) {
    if (e.key !== KEY) return false;
    var nv = null;
    try { nv = JSON.parse(e.newValue || 'null'); } catch (x) { nv = null; }
    if (!nv || nv.v !== VER || !nv.cars) { if (nv && nv.v > VER) location.reload(); return false; }
    return true;
  }
  function load() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { raw = null; }
    if (!raw || raw.v !== VER || !raw.cars) { raw = seed(); save(raw); }
    if (migrate(raw)) save(raw);
    return raw;
  }
  function custNo(s) { var n = 0; for (var k in s.customers) n = Math.max(n, s.customers[k].no || 0); return n + 1; }
  function newCustomer(s, d) {
    var c = { id: 'c' + Date.now() + Math.floor(Math.random() * 100), name: d.name || '', phone: d.phone || '', email: d.email || '', country: d.country || '', tag: d.tag || '', note: d.note || '', lang: d.lang || '', created: iso(new Date()), ref: d.ref || '' };
    c.no = custNo(s);
    var base = memberCode(c), cd = base, i = 1;
    while (byCode(s, cd)) cd = base + (i++);
    c.code = cd; s.customers[c.id] = c;
    return c;
  }
  function nextMonthDay(d, day) { return new Date(d.getFullYear(), d.getMonth() + 1, Math.min(28, day)); }
  function migrate(s) {
    var ch = false, list = Object.keys(s.customers).map(function (k) { return s.customers[k]; });
    s.phSet = s.phSet || {};
    D.cars.forEach(function (d) {
      var k = d.model || d.id;
      if (!d.photo || s.phSet[k]) return;
      s.phSet[k] = 1; ch = true;
      var mine = s.cars.filter(function (c) { return (c.model || c.id) === k; });
      if (mine.length && !mine.some(function (c) { return c.photo; })) mine[0].photo = d.photo;
    });
    if (!s.no1) {
      var first = {};
      s.bookings.forEach(function (b) { var k = (b.created || b.pd || '').slice(0, 10); if (k && (!first[b.customer] || k < first[b.customer])) first[b.customer] = k; });
      list.forEach(function (c) { if (first[c.id] && (!c.created || first[c.id] < c.created)) c.created = first[c.id]; });
      list.sort(function (a, b) { var x = a.created || '9', y = b.created || '9'; return x < y ? -1 : (x > y ? 1 : (a.id < b.id ? -1 : 1)); }).forEach(function (c, i) { c.no = i + 1; });
      s.no1 = 1; ch = true;
    }
    if (list.some(function (c) { return !c.no || !c.code; })) {
      var n = custNo(s) - 1;
      list.sort(function (a, b) { return (a.created || '') < (b.created || '') ? -1 : ((a.created || '') > (b.created || '') ? 1 : 0); }).forEach(function (c) {
        if (!c.no) c.no = ++n;
        if (!c.code) { var base = memberCode(c), cd = base, i = 1; while (byCode(s, cd)) cd = base + (i++); c.code = cd; }
      });
      ch = true;
    }
    if (s.settings.regN == null) { s.settings.regN = 3; ch = true; }
    if (!s.settings.tyres) { s.settings.tyres = { w: '11-15', s: '04-01', before: 7 }; ch = true; }
    s.cars.forEach(function (c, i) {
      if (c.svcNext !== undefined) return;
      var t0 = new Date(); t0.setHours(0, 0, 0, 0);
      var due = i % 7 === 2 ? 4 + i % 9 : (i % 11 === 5 ? -3 : 30 + (i * 37) % 300);
      c.svcNext = iso(addDays(t0, due)); c.svcLast = iso(addDays(t0, due - 365));
      c.regUntil = iso(addDays(t0, i % 9 === 4 ? 12 + i % 10 : 40 + (i * 53) % 320));
      c.tyres = i % 10 === 3 ? 'all' : (i % 6 === 1 ? 'summer' : 'winter');
      ch = true;
    });
    if (!s.fines) {
      s.fines = [];
      var td0 = new Date(); td0.setHours(0, 0, 0, 0);
      var past = s.bookings.filter(function (b) { return b.status === 'returned' && parse(b.rd) > addDays(td0, -40); }).slice(0, 3);
      [['Prekoračenje brzine 20 km/h, Budva', 60, 6, false], ['Nepropisno parkiranje, Kotor', 30, -2, false], ['Prekoračenje brzine 10 km/h, Podgorica', 40, 10, true]].forEach(function (x, i) {
        var b = past[i]; if (!b) return;
        var a = parse(b.pd), z = parse(b.rd), at = new Date(a.getTime() + (z - a) / 2); at.setMinutes(0);
        s.fines.push({ id: 'f' + i, car: b.car, at: isoDT(at), amount: x[1], what: x[0], due: iso(addDays(td0, x[2])), paid: x[3], back: false });
      });
      ch = true;
    }
    var td = new Date(); td.setHours(0, 0, 0, 0);
    if (!s.income) {
      s.income = [[-75, 'damage', 180, 'Ogrebotina na braniku, naplaćeno od klijenta'], [-48, 'transfer', 40, 'Transfer aerodrom Tivat'], [-20, 'transfer', 35, 'Transfer Budva'], [-9, 'other', 60, 'Pranje i dostava van radnog vremena']]
        .map(function (x, i) { return { id: 'in' + i, car: '', date: iso(addDays(td, x[0])), cat: x[1], amount: x[2], note: x[3] }; });
      ch = true;
    }
    if (!s.bfSeed) {
      var ret = s.bookings.filter(function (b) { return b.status === 'returned'; }).sort(function (a, b) { return a.rd < b.rd ? 1 : -1; });
      var bx = ret[4], by = ret[9];
      if (bx) { bx.acc = true; bx.fine = true; bx.fineAmt = 250; bx.finePaid = false; }
      if (by) { by.fine = true; by.fineAmt = 80; by.finePaid = true; by.finePaidOn = by.rd.slice(0, 10); s.income.push({ id: 'ib' + by.id, car: by.car, date: by.finePaidOn, cat: 'fine', amount: 80, note: 'Kazna po najmu ' + by.code, bfine: by.id }); }
      s.bfSeed = 1; ch = true;
    }
    if (!s.recurring) {
      var nx = iso(nextMonthDay(td, 5)), hi = td.getMonth() >= 4 && td.getMonth() <= 8;
      s.recurring = [['Plate zaposlenih', 'salary', hi ? 6400 : 3900], ['Zakup parkinga i kancelarije', 'rent', 1200], ['Knjigovođa', 'acct', 150], ['Google i Instagram oglasi', 'ads', hi ? 450 : 200]]
        .map(function (x, i) { return { id: 'rp' + i, name: x[0], cat: x[1], amount: x[2], day: 5, car: '', next: nx, on: true }; });
      ch = true;
    }
    s.recurring.forEach(function (r) {
      var d = parse(r.next), guard = 0;
      while (r.on && d && d <= td && guard++ < 24) {
        s.costs.push({ id: 'k' + r.id + iso(d), car: r.car || '', date: iso(d), cat: r.cat, amount: r.amount, note: r.name, rec: r.id });
        d = nextMonthDay(d, r.day); r.next = iso(d); ch = true;
      }
    });
    return ch;
  }
  function qrSvg(text, px) {
    if (!window.qrcode) return '';
    var q = window.qrcode(0, 'M'); q.addData(text); q.make();
    var n = q.getModuleCount(), d = '', w = n + 8;
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + c + ' ' + r + 'h1v1h-1z';
    return '<svg class="qr-svg" viewBox="-4 -4 ' + w + ' ' + w + '" width="' + px + '" height="' + px + '" aria-hidden="true" shape-rendering="crispEdges"><rect x="-4" y="-4" width="' + w + '" height="' + w + '" fill="#fff"/><path d="' + d + '" fill="#0F1A22"/></svg>';
  }
  function refUrl(c, base) { var lp = { me: 'me/', ru: 'ru/', de: 'de/' }[c.lang] || ''; return base + lp + '?ref=' + encodeURIComponent(c.code); }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function reset() { var s = seed(); save(s); return s; }

  function unitById(s, id) { for (var i = 0; i < s.cars.length; i++) if (s.cars[i].id === id) return s.cars[i]; return null; }
  function modelOf(c) { return c.model || c.id; }
  function models(s) {
    var out = [], at = {};
    s.cars.forEach(function (c) {
      var k = modelOf(c), m = at[k];
      if (!m) { m = at[k] = { all: [], units: [] }; out.push(m); }
      m.all.push(c);
      if (c.active !== false) m.units.push(c.id);
    });
    return out.map(function (m) {
      var rep = m.units.length ? unitById(s, m.units[0]) : m.all[0], x = {};
      for (var k in rep) x[k] = rep[k];
      x.id = modelOf(rep); x.units = m.units; x.n = m.units.length; x.total = m.all.length; x.active = m.units.length > 0;
      x.photo = ''; m.all.some(function (c) { if (c.photo) { x.photo = c.photo; return true; } return false; });
      return x;
    });
  }
  function carById(s, id) {
    var u = unitById(s, id);
    if (u) return u;
    var ms = models(s);
    for (var i = 0; i < ms.length; i++) if (ms[i].id === id) return ms[i];
    return null;
  }
  function photoOf(s, c) {
    if (c.photo) return c.photo;
    var k = modelOf(c), p = '';
    s.cars.some(function (x) { if (modelOf(x) === k && x.photo) { p = x.photo; return true; } return false; });
    return p;
  }
  function siblings(s, c) { var k = modelOf(c); return s.cars.filter(function (x) { return x.id !== c.id && modelOf(x) === k; }); }
  function locById(s, id) { for (var i = 0; i < s.locations.length; i++) if (s.locations[i].id === id) return s.locations[i]; return null; }

  function days(pd, rd) {
    var a = parse(pd), b = parse(rd);
    if (!a || !b || b <= a) return 0;
    var h = (b - a) / 3600000;
    return Math.max(1, Math.ceil((h - 1) / 24));
  }
  function tier(s, n) {
    var f = 1;
    (s.settings.tiers || []).forEach(function (t) { if (n >= t[0]) f = t[1]; });
    return f;
  }
  function rent(s, car, pd, n) {
    var a = parse(pd), sum = 0;
    for (var i = 0; i < n; i++) sum += car.prices[addDays(a, i).getMonth()];
    return Math.round(sum * tier(s, n));
  }
  function fromPrice(s, car) {
    var m = new Date().getMonth();
    return Math.round(car.prices[m] * tier(s, 7));
  }
  function nightHour(dt) { var d = parse(dt); if (!d) return false; var h = d.getHours() + d.getMinutes() / 60; return h < 7 || h >= 22; }

  function monthlyOk(car) { return !!(car && car.monthly && car.monthly.on && car.monthly.price > 0); }
  function quote(s, o) {
    var car = carById(s, o.car), st = s.settings;
    var n = days(o.pd, o.rd);
    var q = { car: o.car, days: n, full: !!o.full, seats: (o.seats || [0, 0, 0]).slice(0, 3), driver: !!o.driver, green: !!o.green, payFull: !!o.payFull, months: 0 };
    if (!car || !n) { q.total = 0; q.now = 0; q.later = 0; q.lines = []; return q; }
    if (o.months && monthlyOk(car)) { q.months = Math.max(1, Math.min(12, o.months | 0)); q.rent = car.monthly.price * q.months; }
    else q.rent = rent(s, car, o.pd, n);
    q.discPct = Math.max(0, Math.min(50, +o.disc || 0));
    q.disc = Math.round(q.rent * q.discPct / 100);
    q.perDay = Math.round(q.rent / n);
    q.fullIns = q.full ? s.fullIns[car.cls] * n : 0;
    var seatCount = q.seats[0] + q.seats[1] + q.seats[2];
    q.seatSum = seatCount * Math.min(st.seatDay * n, st.seatMax);
    q.driverSum = q.driver ? Math.min(st.driverDay * n, st.driverMax) : 0;
    var lp = locById(s, o.pl), lr = locById(s, o.rl || o.pl);
    q.delivery = (lp ? lp.fee : 0) + (lr ? lr.fee : 0);
    q.night = (nightHour(o.pd) ? st.nightFee : 0) + (nightHour(o.rd) ? st.nightFee : 0);
    q.greenSum = q.green ? st.greenCard : 0;
    q.total = q.rent - q.disc + q.fullIns + q.seatSum + q.driverSum + q.delivery + q.night + q.greenSum;
    q.credit = Math.max(0, Math.min(Math.round(+o.credit || 0), q.total));
    q.total -= q.credit;
    q.deposit = q.full ? 0 : s.deposit[car.cls];
    q.now = q.payFull ? q.total : Math.ceil(q.total * st.prepay / 100);
    q.later = q.total - q.now;
    return q;
  }

  function overlaps(a1, a2, b1, b2) { return a1 < b2 && b1 < a2; }
  function unitsOf(s, id) {
    if (unitById(s, id)) return [id];
    return s.cars.filter(function (c) { return modelOf(c) === id && c.active !== false; }).map(function (c) { return c.id; });
  }
  function freeUnit(s, id, pd, rd, except) {
    var u = unitsOf(s, id);
    for (var i = 0; i < u.length; i++) if (!unitBusy(s, u[i], pd, rd, except)) return u[i];
    return null;
  }
  function busy(s, id, pd, rd, except) {
    if (!parse(pd) || !parse(rd)) return false;
    return !freeUnit(s, id, pd, rd, except);
  }
  function unitBusy(s, carId, pd, rd, except) {
    var a = parse(pd), b = parse(rd);
    if (!a || !b) return false;
    for (var i = 0; i < s.bookings.length; i++) {
      var k = s.bookings[i];
      if (k.car !== carId || k.id === except || k.status === 'cancelled') continue;
      if (overlaps(a, b, parse(k.pd), parse(k.rd))) return true;
    }
    for (var j = 0; j < (s.blocks || []).length; j++) {
      var x = s.blocks[j];
      if (x.car !== carId) continue;
      if (overlaps(a, b, parse(x.from), addDays(parse(x.to), 1))) return true;
    }
    return false;
  }

  function money(n, lang) {
    var neg = n < 0; n = Math.abs(Math.round(n));
    var sep = lang === 'en' ? ',' : (lang === 'ru' ? ' ' : '.');
    var s = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
    s = lang === 'en' ? '€' + s : s + ' €';
    return (neg ? '−' : '') + s;
  }
  var LOC = { en: 'en-GB', me: 'sr-Latn-ME', ru: 'ru-RU', de: 'de-DE' };
  function fmtDate(d, lang, opt) {
    if (typeof d === 'string') d = parse(d);
    if (!d) return '';
    try { var o = new Intl.DateTimeFormat(LOC[lang] || 'en-GB', opt || { day: 'numeric', month: 'short' }).format(d); return lang === 'me' ? o.replace(/ponedeljak/g, 'ponedjeljak').replace(/sreda/g, 'srijeda').replace(/\bsre\b/g, 'sri') : o; }
    catch (e) { return iso(d); }
  }
  function plural(n, forms, lang) {
    if (lang === 'ru' || lang === 'me') {
      var m10 = n % 10, m100 = n % 100;
      if (m10 === 1 && m100 !== 11) return forms[0];
      if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return forms[1];
      return forms[2];
    }
    return n === 1 ? forms[0] : forms[1];
  }

  var SHAPES = {
    city: { w: [80, 218], r: 17, body: 'M36 92C28 92 26 84 27 76L29 64C31 55 38 50 50 48L70 46C82 30 100 20 126 19L172 19C194 19 208 28 222 44L240 48C258 51 270 60 272 72L274 84C274 90 270 92 264 92L239 92A21 21 0 0 0 197 92L101 92A21 21 0 0 0 59 92Z', win: ['M78 46C88 33 102 26 122 25L140 25L140 46Z', 'M148 25L170 25C188 25 200 32 212 46L148 46Z'], belt: 52, door: [144], head: [264, 58], tail: [33, 60] },
    hatch: { w: [84, 232], r: 17, body: 'M30 92C22 92 20 84 21 76L23 62C25 54 32 49 44 47L66 45C80 30 98 23 124 22L182 22C200 22 214 30 230 44L256 48C274 51 284 60 285 72L286 84C286 90 282 92 276 92L253 92A21 21 0 0 0 211 92L105 92A21 21 0 0 0 63 92Z', win: ['M74 45C86 33 100 28 122 27L150 27L150 45Z', 'M158 27L180 27C196 27 208 33 220 45L158 45Z'], belt: 51, door: [154], head: [277, 57], tail: [26, 58] },
    sedan: { w: [80, 236], r: 17, body: 'M22 92C14 92 12 86 12 80L13 70C14 63 20 60 30 59L62 57C78 40 98 29 124 27L178 27C198 27 214 37 232 52L262 55C280 57 292 64 293 74L294 84C294 90 290 92 284 92L257 92A21 21 0 0 0 215 92L101 92A21 21 0 0 0 59 92Z', win: ['M74 56C88 42 102 33 124 32L152 32L152 56Z', 'M160 32L176 32C192 32 206 40 220 55L160 55Z'], belt: 62, door: [156], head: [285, 64], tail: [16, 66] },
    wagon: { w: [80, 236], r: 17, body: 'M22 92C14 92 12 86 12 80L13 62C14 52 18 40 26 30C30 25 36 24 44 24L178 24C198 24 214 34 232 50L262 54C280 56 292 64 293 74L294 84C294 90 290 92 284 92L257 92A21 21 0 0 0 215 92L101 92A21 21 0 0 0 59 92Z', win: ['M34 50L38 32C40 29 42 29 46 29L96 29L96 50Z', 'M104 29L152 29L152 50Z', 'M160 29L176 29C192 29 206 38 220 50L160 50Z'], belt: 56, door: [100, 156], head: [285, 63], tail: [16, 56] },
    suv: { w: [82, 234], r: 19, body: 'M24 88C16 88 14 82 14 74L16 48C17 38 22 30 32 26C38 23 44 22 54 22L180 22C198 22 212 30 228 44L260 50C278 53 288 60 289 72L290 80C290 86 286 88 280 88L257 88A23 23 0 0 0 211 88L105 88A23 23 0 0 0 59 88Z', win: ['M30 46L34 32C36 28 40 27 46 27L96 27L96 46Z', 'M104 27L154 27L154 46Z', 'M162 27L178 27C194 27 206 34 218 46L162 46Z'], belt: 53, door: [100, 158], head: [281, 60], tail: [19, 52], rails: true },
    van: { w: [74, 242], r: 17, body: 'M18 92C12 92 10 88 10 82L10 22C10 14 16 10 26 10L214 10C228 10 236 16 244 26L266 48C280 52 290 60 290 72L291 84C291 90 287 92 281 92L263 92A21 21 0 0 0 221 92L95 92A21 21 0 0 0 53 92Z', win: ['M22 18L84 18L84 44L22 44Z', 'M92 18L152 18L152 44L92 44Z', 'M160 18L212 18C222 18 228 22 234 30L246 44L160 44Z'], belt: 50, door: [88, 156], head: [282, 60], tail: [13, 56] }
  };
  SHAPES.suv7 = SHAPES.suv; SHAPES.mpv = SHAPES.wagon;

  function lum(hex) {
    var h = hex.replace('#', '');
    var r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }
  var uid = 0;
  function carArt(car, label) {
    var sh = SHAPES[car.body] || SHAPES.hatch;
    var id = 'ca' + (++uid);
    var light = lum(car.color) > 0.72;
    var out = '<svg class="car-art" viewBox="0 0 300 116" role="img" aria-label="' + (label || car.name).replace(/"/g, '') + '">';
    out += '<ellipse cx="152" cy="' + (sh.w[0] ? 106 : 106) + '" rx="132" ry="6" class="car-shadow"/>';
    out += '<clipPath id="' + id + '"><path d="' + sh.body + '"/></clipPath>';
    out += '<path d="' + sh.body + '" fill="' + car.color + '"' + (light ? ' stroke="rgba(15,34,48,.28)" stroke-width="1"' : '') + '/>';
    out += '<g clip-path="url(#' + id + ')"><rect x="0" y="' + (sh.belt + 18) + '" width="300" height="40" fill="#000" opacity=".1"/>';
    out += '<rect x="0" y="' + sh.belt + '" width="300" height="2.2" fill="#fff" opacity=".35"/></g>';
    sh.win.forEach(function (w) { out += '<path d="' + w + '" class="car-win"/>'; });
    sh.door.forEach(function (x) { out += '<path d="M' + x + ' ' + (sh.belt - 6) + 'V' + (sh.w ? 86 : 86) + '" stroke="#000" stroke-opacity=".18" stroke-width="1.2"/>'; });
    if (sh.rails) out += '<path d="M52 19H176" stroke="#1d2329" stroke-width="3" stroke-linecap="round"/>';
    out += '<ellipse cx="' + sh.head[0] + '" cy="' + sh.head[1] + '" rx="6" ry="3.2" fill="#F7EBC2"/>';
    out += '<rect x="' + (sh.tail[0] - 3) + '" y="' + (sh.tail[1] - 3) + '" width="6" height="7" rx="2" fill="#C2312F"/>';
    var cy = car.body === 'suv' || car.body === 'suv7' ? 86 : 90;
    sh.w.forEach(function (x) {
      out += '<circle cx="' + x + '" cy="' + cy + '" r="' + sh.r + '" fill="#1C2126"/>';
      out += '<circle cx="' + x + '" cy="' + cy + '" r="' + (sh.r * 0.56) + '" fill="#C6CED3"/>';
      out += '<circle cx="' + x + '" cy="' + cy + '" r="' + (sh.r * 0.2) + '" fill="#59636B"/>';
    });
    out += '</svg>';
    return out;
  }

  function code() { return 'RC-' + String(Date.now()).slice(-5); }

  var LEVELS = ['start', 'silver', 'gold', 'platinum'];
  function member(s, id) {
    var c = s.customers[id]; if (!c) return null;
    var L = s.settings.loyalty || { levels: [[0, 0]], friendPct: 0, bonus: 0 };
    var bk = s.bookings.filter(function (b) { return b.customer === id; }).sort(function (a, b) { return a.pd < b.pd ? 1 : -1; });
    var dsum = 0, saved = 0, used = 0;
    bk.forEach(function (b) { if (b.status === 'returned') dsum += days(b.pd, b.rd); if (b.status !== 'cancelled') { saved += (b.disc || 0) + (b.credit || 0); used += b.credit || 0; } });
    var lv = 0; L.levels.forEach(function (x, i) { if (dsum >= x[0]) lv = i; });
    var nx = L.levels[lv + 1];
    var refs = Object.keys(s.customers).filter(function (k) { return s.customers[k].ref === id; });
    var done = refs.filter(function (k) { return s.bookings.some(function (b) { return b.customer === k && b.status === 'returned'; }); }).length;
    return { c: c, days: dsum, level: lv, key: LEVELS[lv] || 'start', pct: L.levels[lv][1], next: nx ? { days: nx[0], left: nx[0] - dsum, pct: nx[1], key: LEVELS[lv + 1] } : null,
      refs: refs.length, refsDone: done, credit: Math.max(0, done * L.bonus - used), saved: saved, bookings: bk };
  }
  function byCode(s, code) {
    code = String(code || '').trim().toUpperCase(); if (!code) return null;
    for (var k in s.customers) if (s.customers[k].code === code) return s.customers[k];
    return null;
  }
  function byContact(s, v) {
    v = String(v || '').trim().toLowerCase(); if (!v) return null;
    var dg = v.replace(/\D/g, '');
    for (var k in s.customers) {
      var c = s.customers[k];
      if (v.indexOf('@') > -1 ? (c.email || '').toLowerCase() === v : (dg.length >= 7 && c.phone.replace(/\D/g, '') === dg)) return c;
    }
    return null;
  }
  var COUNTRIES = {
    HR: { en: 'Croatia', me: 'Hrvatska', ru: 'Хорватия', de: 'Kroatien' }, BA: { en: 'Bosnia and Herzegovina', me: 'Bosna i Hercegovina', ru: 'Босния и Герцеговина', de: 'Bosnien und Herzegowina' },
    RS: { en: 'Serbia', me: 'Srbija', ru: 'Сербия', de: 'Serbien' }, AL: { en: 'Albania', me: 'Albanija', ru: 'Албания', de: 'Albanien' },
    MK: { en: 'North Macedonia', me: 'Sjeverna Makedonija', ru: 'Северная Македония', de: 'Nordmazedonien' }, XK: { en: 'Kosovo', me: 'Kosovo', ru: 'Косово', de: 'Kosovo' },
    GR: { en: 'Greece', me: 'Grčka', ru: 'Греция', de: 'Griechenland' }, BG: { en: 'Bulgaria', me: 'Bugarska', ru: 'Болгария', de: 'Bulgarien' }
  };
  function custLang(c, b) {
    if (c && c.lang && /^(en|me|ru|de)$/.test(c.lang)) return c.lang;
    if (b && b.lang && /^(en|me|ru|de)$/.test(b.lang)) return b.lang;
    var k = (c && c.country) || '';
    if (/^(ME|RS|BA|HR)$/.test(k)) return 'me';
    if (/^(RU|BY|KZ)$/.test(k)) return 'ru';
    if (/^(DE|AT|CH)$/.test(k)) return 'de';
    return 'en';
  }

  var EQ = ['cp', 'aa', 'nav', 'cam', 'pdc', 'cc', 'awd'];
  function chatCtx(s, lang, t) {
    var m = t ? parse(t.pd).getMonth() : new Date().getMonth(), st = s.settings, cut = function (v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n); };
    var terms = {};
    ['seatDay', 'seatMax', 'driverDay', 'driverMax', 'nightFee', 'greenCard', 'age', 'licenceYears', 'freeCancelHours', 'prepay'].forEach(function (k) { terms[k] = Math.round(+st[k] || 0); });
    terms.deposit = s.deposit; terms.fullIns = s.fullIns;
    var ly = st.loyalty || { levels: [[0, 0]], friendPct: 0, bonus: 0 };
    return {
      company: cut(st.company || 'Rent a Car', 60), phone: st.phone, hours: st.hours, today: iso(new Date()),
      cars: models(s).filter(function (c) { return c.active; }).slice(0, 60).map(function (c) {
        var p = c.spec || {};
        return { id: c.id, name: cut(c.name, 60), cls: c.cls, seats: +c.seats, bags: +c.bags, gear: c.gear, fuel: c.fuel, price: Math.round(c.prices[m]), busy: t ? busy(s, c.id, t.pd, t.rd) : false,
          year: +c.year || 0, doors: +c.doors || 0, n: c.n, monthly: monthlyOk(c) ? Math.round(c.monthly.price) : 0,
          spec: c.spec ? { engine: cut(p.engine, 30), hp: Math.round(+p.hp || 0), cons: Math.round((+p.cons || 0) * 10) / 10, boot: Math.round(+p.boot || 0), abg: Math.round(+p.abg || 0), ac: ['a', 'm', 'n'].indexOf(p.ac) > -1 ? p.ac : 'm', isofix: !!p.isofix,
            eq: EQ.filter(function (k) { return p[k]; }) } : null };
      }),
      locs: s.locations.slice(0, 20).map(function (l) { return { id: l.id, name: cut(l.name[lang] || l.name.en, 60), fee: Math.round(+l.fee || 0), info: cut(l.info, 300) }; }),
      terms: terms,
      tiers: (st.tiers || []).slice(0, 8).map(function (x) { return [Math.round(+x[0]), Math.round(+x[1] * 100) / 100]; }),
      abroad: (st.abroad || []).slice(0, 10).map(function (k) { return (COUNTRIES[k] || {}).en || k; }),
      loyalty: { levels: ly.levels.slice(0, 6).map(function (x) { return [Math.round(+x[0]), Math.round(+x[1])]; }), friendPct: Math.round(+ly.friendPct || 0), bonus: Math.round(+ly.bonus || 0) },
      kb: (s.kb || []).filter(function (x) { return x && x.q && x.a; }).slice(0, 40).map(function (x) { return { q: cut(x.q, 200), a: cut(x.a, 600) }; }),
      trip: t ? { pl: t.pl, pd: t.pd, rd: t.rd, days: days(t.pd, t.rd) } : null
    };
  }

  window.RC = { KEY: KEY, VER: VER, fromOtherTab: fromOtherTab, newCustomer: newCustomer, nextMonthDay: nextMonthDay, qrSvg: qrSvg, refUrl: refUrl, load: load, save: save, reset: reset, seed: seed, carById: carById, unitById: unitById, models: models, modelOf: modelOf, photoOf: photoOf, siblings: siblings, freeUnit: freeUnit, locById: locById,
    days: days, rent: rent, fromPrice: fromPrice, quote: quote, busy: busy, money: money, fmtDate: fmtDate,
    plural: plural, carArt: carArt, iso: iso, isoDT: isoDT, parse: parse, addDays: addDays, code: code, pad: pad, tier: tier,
    addMonths: addMonths, monthlyOk: monthlyOk, chatCtx: chatCtx, member: member, byCode: byCode, byContact: byContact, memberCode: memberCode, LEVELS: LEVELS, COUNTRIES: COUNTRIES, custLang: custLang };
})();
