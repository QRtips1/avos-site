(function () {
  'use strict';
  var B = window.TPB, S = TPS.load();
  var app = document.getElementById('app'), toastEl = document.getElementById('toast');
  var pref = {};
  try { pref = JSON.parse(localStorage.getItem('tp-admin')) || {}; } catch (e) { pref = {}; }
  var L = pref.lang || 'me';

  var I = {
    me: {
      html: 'sr-Latn-ME', admin: 'Admin panel', demo: 'Demo: svi podaci su primjer i čuvaju se samo u ovom pregledaču. Izmjene cijena, ruta, fotografija i tekstova odmah se vide na sajtu u istom pregledaču.',
      login_h: 'Prijava u admin panel', login_p: 'Ovo je demo: lozinka je već upisana.', email: 'E-mail', pass: 'Lozinka', login: 'Prijavi se', logout: 'Odjava', site: 'Otvori sajt',
      ov: 'Pregled', bk: 'Rezervacije', pr: 'Cijene i rute', md: 'Fotografije i tekstovi', an: 'Analitika', cs: 'Troškovi', st: 'Podešavanja',
      k_rides: 'Vožnje ovog mjeseca', k_rev: 'Prihod ovog mjeseca', k_avg: 'Prosječna vožnja', k_new: 'Čekaju potvrdu',
      to_confirm: 'Treba potvrditi', next: 'Sljedećih 7 dana', none: 'Nema ništa za sada.', confirm: 'Potvrdi', open: 'Otvori',
      rev_months: 'Prihod po mjesecima', rides_months: 'Broj vožnji po mjesecima', today: 'Danas', tomorrow: 'Sjutra',
      search: 'Pretraga', search_ph: 'Ime, telefon, let, ruta', status: 'Status', period: 'Period', all: 'Sve',
      up: 'Od danas', p30: 'Posljednjih 30 dana', month: 'Ovaj mjesec',
      s_new: 'Nova', s_ok: 'Potvrđena', s_done: 'Završena', s_cancel: 'Otkazana',
      date: 'Datum', time: 'Vrijeme', route: 'Ruta', from: 'Polazak', to: 'Odredište', car: 'Vozilo', pax: 'Putnici', client: 'Klijent', name: 'Ime i prezime', phone: 'Telefon',
      flight: 'Let', price: 'Cijena', source: 'Izvor', partner: 'Partner', commission: 'Provizija', vehicle: 'Auto', notes: 'Napomena', ret: 'Sa povratkom',
      add_bk: 'Nova rezervacija', edit_bk: 'Rezervacija', save: 'Sačuvaj', close: 'Zatvori', del: 'Obriši', wa: 'WhatsApp klijentu', more: 'Prikaži još',
      count: '{n} rezervacija · {sum}', sedan: 'Sedan', minivan: 'Minivan', bus: 'Kombi / bus', other: 'Druga adresa', no_partner: 'Bez partnera', not_set: 'Nije dodijeljeno',
      from_site: 'Sa sajta', saved: 'Sačuvano', deleted: 'Obrisano', del_q: 'Obrisati ovu rezervaciju?',
      pr_p: 'Cijena je za cijelo vozilo, u jednom smjeru. Izmjena se odmah vidi u cjenovniku, kalkulatoru i formi za rezervaciju.',
      dest: 'Destinacija', km: 'km', min: 'min', on_site: 'Na sajtu', remove: 'Ukloni', add_route: 'Dodaj rutu', new_place: 'Novo mjesto…', place_name: 'Naziv mjesta', add: 'Dodaj', see_prices: 'Pogledaj cjenovnik na sajtu',
      md_p: 'Zamijenite fotografiju i ona se odmah pojavi na sajtu. Najbolje je horizontalna fotografija, najmanje 1200 px širine.', replace: 'Zamijeni', restore: 'Vrati staru', changed: 'Izmijenjeno',
      texts_h: 'Naslov na početnoj stranici', h1: 'Naslov', sub: 'Podnaslov', restore_txt: 'Vrati originalni tekst', lang: 'Jezik', too_big: 'Fotografija je prevelika za demo. Probajte manju.',
      ph_hero: 'Početna, glavna fotografija', ph_kotor: 'Kotor', ph_budva: 'Budva', 'ph_sveti-stefan': 'Sveti Stefan', ph_boka: 'Tivat i Boka', ph_zabljak: 'Žabljak', ph_cetinje: 'Cetinje i Lovćen', ph_sedan: 'Sedan, početna', ph_interior: 'Enterijer, dno stranice',
      last12: 'Posljednjih 12 mjeseci', year: 'Ova godina', rides: 'Vožnje', revenue: 'Prihod', costs: 'Troškovi', profit: 'Zarada', commissions: 'Provizije',
      top_routes: 'Rute koje donose najviše', by_airport: 'Po aerodromu', sources: 'Odakle dolaze klijenti', conv: 'Posjetioci sajta i rezervacije', visitors: 'Posjetioci', site_bk: 'Rezervacije sa sajta', rate: 'Konverzija',
      partners: 'Agencije i kolege', vehicles: 'Vozila', per_vehicle: 'Zarada po vozilu', table: 'Tabela', no_airport: 'Bez aerodroma', share: 'Udio',
      src_google: 'Google pretraga', src_ads: 'Google Ads', src_maps: 'Google mape', src_partner: 'Agencije i kolege', src_ref: 'Preporuka', src_repeat: 'Stalni klijent', src_direct: 'Direktno',
      cs_p: 'Upišite trošak i on ulazi u zaradu po vozilu i po mjesecu.', kind: 'Vrsta', amount: 'Iznos', add_cost: 'Dodaj trošak', total: 'Ukupno', all_veh: 'Sva vozila',
      c_fuel: 'Gorivo', c_toll: 'Putarine', c_service: 'Servis', c_wash: 'Pranje', c_insurance: 'Osiguranje', c_other: 'Ostalo',
      wa_set: 'WhatsApp za rezervacije', wa_help: 'Upišite broj sa pozivnim brojem, npr. +382 67 123 456. Forma na sajtu tada šalje rezervaciju na taj WhatsApp.',
      mail_set: 'E-mail za obavještenja', plate: 'Tablice', type: 'Tip', pct: 'Provizija %', add_vehicle: 'Dodaj vozilo', add_partner: 'Dodaj partnera',
      reset: 'Vrati demo podatke', reset_q: 'Obrisati sve izmjene i vratiti primjer podataka?', reset_done: 'Demo podaci vraćeni'
    },
    en: {
      html: 'en', admin: 'Admin panel', demo: 'Demo: all data is an example and is kept only in this browser. Changes to prices, routes, photos and texts show on the site right away in the same browser.',
      login_h: 'Sign in to the admin panel', login_p: 'This is a demo: the password is already filled in.', email: 'E-mail', pass: 'Password', login: 'Sign in', logout: 'Sign out', site: 'Open site',
      ov: 'Overview', bk: 'Bookings', pr: 'Prices and routes', md: 'Photos and texts', an: 'Analytics', cs: 'Costs', st: 'Settings',
      k_rides: 'Rides this month', k_rev: 'Revenue this month', k_avg: 'Average ride', k_new: 'Waiting for confirmation',
      to_confirm: 'To confirm', next: 'Next 7 days', none: 'Nothing for now.', confirm: 'Confirm', open: 'Open',
      rev_months: 'Revenue by month', rides_months: 'Rides by month', today: 'Today', tomorrow: 'Tomorrow',
      search: 'Search', search_ph: 'Name, phone, flight, route', status: 'Status', period: 'Period', all: 'All',
      up: 'From today', p30: 'Last 30 days', month: 'This month',
      s_new: 'New', s_ok: 'Confirmed', s_done: 'Done', s_cancel: 'Cancelled',
      date: 'Date', time: 'Time', route: 'Route', from: 'From', to: 'To', car: 'Vehicle', pax: 'Passengers', client: 'Client', name: 'Full name', phone: 'Phone',
      flight: 'Flight', price: 'Price', source: 'Source', partner: 'Partner', commission: 'Commission', vehicle: 'Car', notes: 'Note', ret: 'Return trip',
      add_bk: 'New booking', edit_bk: 'Booking', save: 'Save', close: 'Close', del: 'Delete', wa: 'WhatsApp the client', more: 'Show more',
      count: '{n} bookings · {sum}', sedan: 'Sedan', minivan: 'Minivan', bus: 'Van / bus', other: 'Other address', no_partner: 'No partner', not_set: 'Not assigned',
      from_site: 'From the site', saved: 'Saved', deleted: 'Deleted', del_q: 'Delete this booking?',
      pr_p: 'Price per vehicle, one way. A change shows right away in the price list, the calculator and the booking form.',
      dest: 'Destination', km: 'km', min: 'min', on_site: 'On site', remove: 'Remove', add_route: 'Add a route', new_place: 'New place…', place_name: 'Place name', add: 'Add', see_prices: 'See the price list on the site',
      md_p: 'Replace a photo and it appears on the site right away. A landscape photo at least 1200 px wide works best.', replace: 'Replace', restore: 'Restore old', changed: 'Changed',
      texts_h: 'Home page headline', h1: 'Headline', sub: 'Subheadline', restore_txt: 'Restore original text', lang: 'Language', too_big: 'The photo is too large for the demo. Try a smaller one.',
      ph_hero: 'Home, main photo', ph_kotor: 'Kotor', ph_budva: 'Budva', 'ph_sveti-stefan': 'Sveti Stefan', ph_boka: 'Tivat and Boka Bay', ph_zabljak: 'Žabljak', ph_cetinje: 'Cetinje and Lovćen', ph_sedan: 'Sedan, home page', ph_interior: 'Interior, page bottom',
      last12: 'Last 12 months', year: 'This year', rides: 'Rides', revenue: 'Revenue', costs: 'Costs', profit: 'Profit', commissions: 'Commissions',
      top_routes: 'Routes that earn the most', by_airport: 'By airport', sources: 'Where clients come from', conv: 'Site visitors and bookings', visitors: 'Visitors', site_bk: 'Site bookings', rate: 'Conversion',
      partners: 'Agencies and colleagues', vehicles: 'Vehicles', per_vehicle: 'Profit per vehicle', table: 'Table', no_airport: 'No airport', share: 'Share',
      src_google: 'Google search', src_ads: 'Google Ads', src_maps: 'Google Maps', src_partner: 'Agencies and colleagues', src_ref: 'Recommendation', src_repeat: 'Returning client', src_direct: 'Direct',
      cs_p: 'Enter a cost and it counts in the profit per vehicle and per month.', kind: 'Type', amount: 'Amount', add_cost: 'Add a cost', total: 'Total', all_veh: 'All vehicles',
      c_fuel: 'Fuel', c_toll: 'Tolls', c_service: 'Service', c_wash: 'Car wash', c_insurance: 'Insurance', c_other: 'Other',
      wa_set: 'WhatsApp for bookings', wa_help: 'Enter the number with the country code, e.g. +382 67 123 456. The site form then sends each booking to that WhatsApp.',
      mail_set: 'E-mail for notifications', plate: 'Plates', type: 'Type', pct: 'Commission %', add_vehicle: 'Add a vehicle', add_partner: 'Add a partner',
      reset: 'Restore demo data', reset_q: 'Delete all changes and restore the example data?', reset_done: 'Demo data restored'
    },
    ru: {
      html: 'ru', admin: 'Админ-панель', demo: 'Демо: все данные примерные и хранятся только в этом браузере. Изменения цен, маршрутов, фото и текстов сразу видны на сайте в этом же браузере.',
      login_h: 'Вход в админ-панель', login_p: 'Это демо: пароль уже введён.', email: 'E-mail', pass: 'Пароль', login: 'Войти', logout: 'Выйти', site: 'Открыть сайт',
      ov: 'Обзор', bk: 'Брони', pr: 'Цены и маршруты', md: 'Фото и тексты', an: 'Аналитика', cs: 'Расходы', st: 'Настройки',
      k_rides: 'Поездок в этом месяце', k_rev: 'Выручка за месяц', k_avg: 'Средняя поездка', k_new: 'Ждут подтверждения',
      to_confirm: 'Нужно подтвердить', next: 'Ближайшие 7 дней', none: 'Пока ничего нет.', confirm: 'Подтвердить', open: 'Открыть',
      rev_months: 'Выручка по месяцам', rides_months: 'Поездки по месяцам', today: 'Сегодня', tomorrow: 'Завтра',
      search: 'Поиск', search_ph: 'Имя, телефон, рейс, маршрут', status: 'Статус', period: 'Период', all: 'Все',
      up: 'С сегодня', p30: 'Последние 30 дней', month: 'Этот месяц',
      s_new: 'Новая', s_ok: 'Подтверждена', s_done: 'Выполнена', s_cancel: 'Отменена',
      date: 'Дата', time: 'Время', route: 'Маршрут', from: 'Откуда', to: 'Куда', car: 'Машина', pax: 'Пассажиры', client: 'Клиент', name: 'Имя и фамилия', phone: 'Телефон',
      flight: 'Рейс', price: 'Цена', source: 'Источник', partner: 'Партнёр', commission: 'Комиссия', vehicle: 'Авто', notes: 'Заметка', ret: 'С обратной дорогой',
      add_bk: 'Новая бронь', edit_bk: 'Бронь', save: 'Сохранить', close: 'Закрыть', del: 'Удалить', wa: 'WhatsApp клиенту', more: 'Показать ещё',
      count: '{n} броней · {sum}', sedan: 'Седан', minivan: 'Минивэн', bus: 'Микроавтобус', other: 'Другой адрес', no_partner: 'Без партнёра', not_set: 'Не назначено',
      from_site: 'С сайта', saved: 'Сохранено', deleted: 'Удалено', del_q: 'Удалить эту бронь?',
      pr_p: 'Цена за машину в одну сторону. Изменение сразу видно в прайсе, калькуляторе и форме брони.',
      dest: 'Направление', km: 'км', min: 'мин', on_site: 'На сайте', remove: 'Убрать', add_route: 'Добавить маршрут', new_place: 'Новое место…', place_name: 'Название места', add: 'Добавить', see_prices: 'Посмотреть прайс на сайте',
      md_p: 'Замените фото, и оно сразу появится на сайте. Лучше всего горизонтальное фото шириной от 1200 px.', replace: 'Заменить', restore: 'Вернуть старое', changed: 'Изменено',
      texts_h: 'Заголовок на главной', h1: 'Заголовок', sub: 'Подзаголовок', restore_txt: 'Вернуть исходный текст', lang: 'Язык', too_big: 'Фото слишком большое для демо. Попробуйте поменьше.',
      ph_hero: 'Главная, основное фото', ph_kotor: 'Котор', ph_budva: 'Будва', 'ph_sveti-stefan': 'Свети-Стефан', ph_boka: 'Тиват и Бока', ph_zabljak: 'Жабляк', ph_cetinje: 'Цетине и Ловчен', ph_sedan: 'Седан, главная', ph_interior: 'Салон, низ страницы',
      last12: 'Последние 12 месяцев', year: 'Этот год', rides: 'Поездки', revenue: 'Выручка', costs: 'Расходы', profit: 'Прибыль', commissions: 'Комиссии',
      top_routes: 'Самые доходные маршруты', by_airport: 'По аэропортам', sources: 'Откуда приходят клиенты', conv: 'Посетители сайта и брони', visitors: 'Посетители', site_bk: 'Брони с сайта', rate: 'Конверсия',
      partners: 'Агентства и коллеги', vehicles: 'Машины', per_vehicle: 'Прибыль по машинам', table: 'Таблица', no_airport: 'Без аэропорта', share: 'Доля',
      src_google: 'Поиск Google', src_ads: 'Google Ads', src_maps: 'Google Карты', src_partner: 'Агентства и коллеги', src_ref: 'Рекомендация', src_repeat: 'Постоянный клиент', src_direct: 'Напрямую',
      cs_p: 'Внесите расход, и он учтётся в прибыли по машине и по месяцу.', kind: 'Тип', amount: 'Сумма', add_cost: 'Добавить расход', total: 'Итого', all_veh: 'Все машины',
      c_fuel: 'Топливо', c_toll: 'Платные дороги', c_service: 'Сервис', c_wash: 'Мойка', c_insurance: 'Страховка', c_other: 'Другое',
      wa_set: 'WhatsApp для броней', wa_help: 'Укажите номер с кодом страны, например +382 67 123 456. Тогда форма на сайте отправляет бронь в этот WhatsApp.',
      mail_set: 'E-mail для уведомлений', plate: 'Номер', type: 'Тип', pct: 'Комиссия %', add_vehicle: 'Добавить машину', add_partner: 'Добавить партнёра',
      reset: 'Вернуть демо-данные', reset_q: 'Удалить все изменения и вернуть примерные данные?', reset_done: 'Демо-данные возвращены'
    }
  };
  var LOC = { me: 'sr-Latn-ME', en: 'en-GB', ru: 'ru-RU' };
  var TABS = ['ov', 'bk', 'pr', 'md', 'an', 'cs', 'st'];
  var STATUSES = ['new', 'ok', 'done', 'cancel'];
  var KINDS = ['fuel', 'toll', 'service', 'wash', 'insurance', 'other'];
  var SRC = ['google', 'ads', 'maps', 'partner', 'ref', 'repeat', 'direct'];

  function tr(k) { return (I[L] && I[L][k]) || I.en[k] || k; }
  function num(v) { return Math.round(v).toLocaleString(LOC[L]); }
  function eur(v) { return L === 'en' ? '€' + num(v) : num(v) + ' €'; }
  function pct(v) { return (Math.round(v * 1000) / 10).toLocaleString(LOC[L]) + ' %'; }
  function fdate(s, o) { return new Date(s + 'T00:00').toLocaleDateString(LOC[L], o || { day: 'numeric', month: 'short' }); }
  function mshort(ym) { return new Date(ym + '-01T00:00').toLocaleDateString(LOC[L], { month: 'short' }).replace('.', ''); }
  function mlong(ym) { return new Date(ym + '-01T00:00').toLocaleDateString(LOC[L], { month: 'long', year: 'numeric' }); }
  function today() { return TPS.iso(new Date()); }
  function addDays(s, n) { var d = new Date(s + 'T00:00'); d.setDate(d.getDate() + n); return TPS.iso(d); }
  function ym(s) { return s.slice(0, 7); }
  function months(n) {
    var out = [], d = new Date(); d.setDate(1);
    for (var i = n - 1; i >= 0; i--) { var x = new Date(d.getFullYear(), d.getMonth() - i, 1); out.push(TPS.iso(x).slice(0, 7)); }
    return out;
  }
  function place(k, b, side) {
    if (k === 'other') return (b && (side === 'from' ? b.pickup : b.dropoff)) || tr('other');
    return TPS.name(S, k, L);
  }
  function short(k) { return k === 'TGD' || k === 'TIV' ? k : place(k); }
  function routeLabel(b) { return short(b.from) + ' → ' + short(b.to); }
  function live(b) { return b.status !== 'cancel'; }
  function vehName(id) { var v = S.vehicles.find(function (x) { return x.id === id; }); return v ? v.name : tr('not_set'); }
  function partner(id) { return S.partners.find(function (x) { return x.id === id; }); }
  function save(msg) { var ok = TPS.save(S); toast(ok ? (msg || tr('saved')) : tr('too_big')); return ok; }

  function h(tag, a, kids) {
    var el = document.createElement(tag);
    if (a) Object.keys(a).forEach(function (k) {
      var v = a[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') el.textContent = v;
      else if (k === 'class') el.className = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else if (k === 'checked' || k === 'selected' || k === 'disabled' || k === 'hidden') el[k] = !!v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) { if (c !== null && c !== undefined && c !== false) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }
  function sel(opts, value, a) {
    var s = h('select', a);
    opts.forEach(function (o) { s.appendChild(h('option', { value: o[0], text: o[1], selected: String(o[0]) === String(value) })); });
    return s;
  }
  function field(label, input, cls) {
    var id = 'f' + Math.random().toString(36).slice(2, 8);
    input.id = id;
    return h('div', { class: 'fld ' + (cls || '') }, [h('label', { for: id, text: label }), input]);
  }
  var tt;
  function toast(m) {
    toastEl.textContent = m; toastEl.classList.add('on');
    clearTimeout(tt); tt = setTimeout(function () { toastEl.classList.remove('on'); }, 1800);
  }
  function pill(st) { return h('span', { class: 'pill pill-' + st, text: tr('s_' + st) }); }
  function card(title, kids, cls) { return h('section', { class: 'card ' + (cls || '') }, [title ? h('h2', { text: title }) : null].concat(kids)); }

  function vbars(data, fmt) {
    var max = Math.max.apply(null, data.map(function (d) { return d.v; }).concat([1]));
    var mi = data.reduce(function (m, d, i) { return d.v > data[m].v ? i : m; }, 0);
    var wrap = h('div', { class: 'vb', role: 'img', 'aria-label': data.map(function (d) { return d.full + ': ' + fmt(d.v); }).join('; ') });
    data.forEach(function (d, i) {
      wrap.appendChild(h('div', { class: 'vb-c' + (i === mi ? ' max' : '') + (d.part ? ' part' : ''), tabindex: '0' }, [
        h('span', { class: 'vb-tip', text: d.full + ': ' + fmt(d.v) }),
        i === mi ? h('span', { class: 'vb-v', 'aria-hidden': 'true', text: fmt(d.v) }) : null,
        h('span', { class: 'vb-t' }, [h('span', { class: 'vb-b', style: 'height:' + Math.max(d.v / max * 100, d.v ? 1.5 : 0) + '%' })]),
        h('span', { class: 'vb-l', text: d.label })
      ]));
    });
    return wrap;
  }
  function hbars(data, fmt, extra) {
    var max = Math.max.apply(null, data.map(function (d) { return d.v; }).concat([1]));
    return h('ul', { class: 'hb' }, data.map(function (d) {
      return h('li', null, [
        h('span', { class: 'hb-l', text: d.label }),
        h('span', { class: 'hb-t' }, [h('span', { class: 'hb-b', style: 'width:' + Math.max(d.v / max * 100, d.v ? 1 : 0) + '%' })]),
        h('span', { class: 'hb-v', text: fmt(d.v) + (extra ? extra(d) : '') })
      ]);
    }));
  }
  function table(head, rows, cls) {
    return h('div', { class: 'tw' }, [h('table', { class: 'tbl ' + (cls || '') }, [
      h('thead', null, [h('tr', null, head.map(function (x, i) { return h('th', { scope: 'col', class: i ? 'r' : '', text: x }); }))]),
      h('tbody', null, rows.map(function (r) { return h('tr', null, r.map(function (x, i) { return i ? h('td', { class: 'r', 'data-l': head[i], text: x }) : h('th', { scope: 'row', text: x }); })); }))
    ])]);
  }
  function details(head, rows) { return h('details', { class: 'dt' }, [h('summary', { text: tr('table') }), table(head, rows)]); }

  function login() {
    document.documentElement.lang = tr('html');
    var em = h('input', { type: 'email', value: 'demo@taxipodgorica.me', autocomplete: 'username' });
    var pw = h('input', { type: 'password', value: 'demo-demo', autocomplete: 'current-password' });
    app.textContent = '';
    app.appendChild(h('main', { class: 'login' }, [
      h('form', { class: 'login-card', onsubmit: function (ev) { ev.preventDefault(); try { sessionStorage.setItem('tp-admin-in', '1'); } catch (e) {} shell(); } }, [
        brand(), h('h1', { text: tr('login_h') }), h('p', { class: 'muted', text: tr('login_p') }),
        field(tr('email'), em), field(tr('pass'), pw),
        h('button', { class: 'btn', type: 'submit', text: tr('login') }), langs()
      ])
    ]));
  }
  function brand() {
    return h('span', { class: 'brand', translate: 'no' }, [h('span', { class: 'mark', 'aria-hidden': 'true' }), 'Taxi Podgorica', h('small', { text: tr('admin') })]);
  }
  function langs() {
    return h('div', { class: 'langs', role: 'group', 'aria-label': tr('lang') }, ['me', 'en', 'ru'].map(function (x) {
      return h('button', { type: 'button', 'aria-pressed': x === L ? 'true' : 'false', text: x.toUpperCase(), onclick: function () {
        L = x; pref.lang = x; try { localStorage.setItem('tp-admin', JSON.stringify(pref)); } catch (e) {}
        start();
      } });
    }));
  }

  var main, navEl;
  function shell() {
    document.documentElement.lang = tr('html');
    app.textContent = '';
    var siteLang = L === 'en' ? 'en' : L;
    navEl = h('nav', { class: 'tabs', 'aria-label': tr('admin') }, TABS.map(function (k) { return h('a', { href: '#' + k, 'data-k': k, text: tr(k) }); }));
    main = h('main', { class: 'main', id: 'main', tabindex: '-1' });
    app.appendChild(h('header', { class: 'bar' }, [
      brand(),
      h('div', { class: 'bar-r' }, [langs(), h('a', { class: 'btn btn-ghost', href: B.site[siteLang], target: '_blank', rel: 'noopener', text: tr('site') }),
        h('button', { class: 'btn btn-ghost', type: 'button', text: tr('logout'), onclick: function () { try { sessionStorage.removeItem('tp-admin-in'); } catch (e) {} login(); } })])
    ]));
    app.appendChild(h('p', { class: 'demo-note', text: tr('demo') }));
    app.appendChild(navEl);
    app.appendChild(main);
    route();
  }
  function route() {
    if (!main) return;
    var k = (location.hash || '#ov').slice(1);
    if (TABS.indexOf(k) < 0) k = 'ov';
    [].forEach.call(navEl.children, function (a) { if (a.dataset.k === k) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    main.textContent = '';
    main.appendChild(h('h1', { class: 'sr', text: tr(k) }));
    VIEWS[k]();
  }
  window.addEventListener('hashchange', function () { route(); if (main) main.focus({ preventScroll: true }); });

  function kpis(list) {
    return h('div', { class: 'kpis' }, list.map(function (x) { return h('div', { class: 'kpi' }, [h('span', { class: 'kpi-l', text: x[0] }), h('span', { class: 'kpi-v', text: x[1] })]); }));
  }
  function monthSeries(keys, fn) {
    var cur = ym(today());
    return keys.map(function (k) { return { label: mshort(k), full: mlong(k), v: fn(k), part: k === cur }; });
  }
  function revOf(list) { return list.reduce(function (s, b) { return s + (b.price || 0); }, 0); }

  function rideRow(b) {
    var d = b.date === today() ? tr('today') : b.date === addDays(today(), 1) ? tr('tomorrow') : fdate(b.date, { weekday: 'short', day: 'numeric', month: 'short' });
    return h('li', { class: 'ride' }, [
      h('span', { class: 'ride-t' }, [h('strong', { text: b.time }), ' ', d]),
      h('span', { class: 'ride-r' }, [h('strong', { text: routeLabel(b) }), h('span', { class: 'muted', text: [b.flight, b.pax + ' ' + tr('pax').toLowerCase(), vehName(b.vehicle)].filter(Boolean).join(' · ') })]),
      h('span', { class: 'ride-a' }, [pill(b.status),
        b.status === 'new' ? h('button', { class: 'btn btn-sm', type: 'button', text: tr('confirm'), onclick: function () { b.status = 'ok'; save(); route(); } }) : null,
        h('button', { class: 'btn btn-sm btn-ghost', type: 'button', text: tr('open'), onclick: function () { editBooking(b); } })])
    ]);
  }

  var VIEWS = {};
  VIEWS.ov = function () {
    var m = ym(today()), mine = S.bookings.filter(function (b) { return ym(b.date) === m && live(b); });
    var rev = revOf(mine), pending = S.bookings.filter(function (b) { return b.status === 'new'; }).sort(byDate);
    main.appendChild(kpis([[tr('k_rides'), num(mine.length)], [tr('k_rev'), eur(rev)], [tr('k_avg'), eur(mine.length ? rev / mine.length : 0)], [tr('k_new'), num(pending.length)]]));
    var t0 = today(), t7 = addDays(t0, 7);
    var next = S.bookings.filter(function (b) { return b.date >= t0 && b.date <= t7 && b.status === 'ok'; }).sort(byDate);
    var grid = h('div', { class: 'grid2' }, [
      card(tr('to_confirm'), [pending.length ? h('ul', { class: 'rides' }, pending.slice(0, 8).map(rideRow)) : h('p', { class: 'muted', text: tr('none') })]),
      card(tr('next'), [next.length ? h('ul', { class: 'rides' }, next.slice(0, 10).map(rideRow)) : h('p', { class: 'muted', text: tr('none') })])
    ]);
    main.appendChild(grid);
    var keys = months(12), series = monthSeries(keys, function (k) { return revOf(S.bookings.filter(function (b) { return ym(b.date) === k && live(b); })); });
    main.appendChild(card(tr('rev_months'), [vbars(series, eur), details([tr('period'), tr('revenue')], series.map(function (d) { return [d.full, eur(d.v)]; }))]));
  };
  function byDate(a, b) { return (a.date + a.time) < (b.date + b.time) ? -1 : 1; }

  var bkState = { q: '', st: '', per: 'up', lim: 60 };
  VIEWS.bk = function () {
    var q = h('input', { type: 'search', value: bkState.q, placeholder: tr('search_ph') });
    var st = sel([['', tr('all')]].concat(STATUSES.map(function (s) { return [s, tr('s_' + s)]; })), bkState.st);
    var per = sel([['up', tr('up')], ['p30', tr('p30')], ['m', tr('month')], ['all', tr('all')]], bkState.per);
    var out = h('div');
    function draw() {
      bkState.q = q.value; bkState.st = st.value; bkState.per = per.value;
      var t0 = today(), s = bkState.q.trim().toLowerCase();
      var list = S.bookings.filter(function (b) {
        if (bkState.st && b.status !== bkState.st) return false;
        if (bkState.per === 'up' && b.date < t0) return false;
        if (bkState.per === 'p30' && (b.date < addDays(t0, -30) || b.date > t0)) return false;
        if (bkState.per === 'm' && ym(b.date) !== ym(t0)) return false;
        if (s && (b.name + ' ' + b.phone + ' ' + b.flight + ' ' + routeLabel(b) + ' ' + b.id).toLowerCase().indexOf(s) < 0) return false;
        return true;
      });
      if (bkState.per === 'up') list.sort(byDate);
      out.textContent = '';
      out.appendChild(h('p', { class: 'muted', text: tr('count').replace('{n}', num(list.length)).replace('{sum}', eur(revOf(list.filter(live)))) }));
      var rows = list.slice(0, bkState.lim).map(function (b) {
        return h('tr', { tabindex: '0', class: b.site && b.status === 'new' ? 'is-new' : '', onclick: function () { editBooking(b); }, onkeydown: function (ev) { if (ev.key === 'Enter') editBooking(b); } }, [
          h('td', { 'data-l': tr('date') }, [h('strong', { text: fdate(b.date) }), ' ', b.time]),
          h('td', { 'data-l': tr('route') }, [routeLabel(b), b.ret ? h('span', { class: 'muted', text: ' ⇄' }) : null]),
          h('td', { 'data-l': tr('client') }, [b.name, h('span', { class: 'muted sub', text: b.phone })]),
          h('td', { 'data-l': tr('car') }, [tr(b.car) + ' · ' + b.pax]),
          h('td', { 'data-l': tr('flight'), text: b.flight || '–' }),
          h('td', { 'data-l': tr('price'), class: 'r', text: b.price ? eur(b.price) : '–' }),
          h('td', { 'data-l': tr('status') }, [pill(b.status)]),
          h('td', { 'data-l': tr('source'), text: b.site ? tr('from_site') : tr('src_' + b.source) })
        ]);
      });
      out.appendChild(h('div', { class: 'tw' }, [h('table', { class: 'tbl tbl-bk' }, [
        h('thead', null, [h('tr', null, ['date', 'route', 'client', 'car', 'flight', 'price', 'status', 'source'].map(function (k) { return h('th', { scope: 'col', class: k === 'price' ? 'r' : '', text: tr(k) }); }))]),
        h('tbody', null, rows)
      ])]));
      if (list.length > bkState.lim) out.appendChild(h('button', { class: 'btn btn-ghost', type: 'button', text: tr('more'), onclick: function () { bkState.lim += 100; draw(); } }));
    }
    q.addEventListener('input', draw); st.addEventListener('change', draw); per.addEventListener('change', draw);
    main.appendChild(h('div', { class: 'filters' }, [field(tr('search'), q, 'grow'), field(tr('status'), st), field(tr('period'), per),
      h('button', { class: 'btn', type: 'button', text: tr('add_bk'), onclick: function () { editBooking(null); } })]));
    main.appendChild(out);
    draw();
  };

  function placeOpts() {
    var o = [['TGD', place('TGD')], ['TIV', place('TIV')]];
    Object.keys(B.names).concat(Object.keys(S.names || {})).forEach(function (k) { o.push([k, place(k)]); });
    o.push(['other', tr('other')]);
    return o;
  }
  function editBooking(b) {
    var isNew = !b;
    var x = b ? JSON.parse(JSON.stringify(b)) : { date: addDays(today(), 1), time: '12:00', from: 'TGD', to: 'budva', car: 'sedan', pax: 2, flight: '', name: '', phone: '', email: '', notes: '', ret: false, price: 0, status: 'ok', source: 'direct', partner: '', commission: 0, vehicle: 'v1', km: 0 };
    var f = {
      date: h('input', { type: 'date', value: x.date, required: true }), time: h('input', { type: 'time', value: x.time, required: true }),
      from: sel(placeOpts(), x.from), to: sel(placeOpts(), x.to),
      car: sel([['sedan', tr('sedan')], ['minivan', tr('minivan')], ['bus', tr('bus')]], x.car), pax: h('input', { type: 'number', min: '1', max: '60', value: x.pax }),
      flight: h('input', { type: 'text', value: x.flight || '' }), name: h('input', { type: 'text', value: x.name || '', required: true, autocomplete: 'off' }),
      phone: h('input', { type: 'tel', value: x.phone || '', autocomplete: 'off' }), email: h('input', { type: 'email', value: x.email || '', autocomplete: 'off' }),
      price: h('input', { type: 'number', min: '0', step: '1', value: x.price || 0 }),
      status: sel(STATUSES.map(function (s) { return [s, tr('s_' + s)]; }), x.status),
      vehicle: sel([['', tr('not_set')]].concat(S.vehicles.map(function (v) { return [v.id, v.name + ' · ' + v.plate]; })), x.vehicle),
      source: sel(SRC.map(function (s) { return [s, tr('src_' + s)]; }), x.source),
      partner: sel([['', tr('no_partner')]].concat(S.partners.map(function (p) { return [p.id, p.name + ' · ' + p.pct + ' %']; })), x.partner),
      ret: h('input', { type: 'checkbox', checked: x.ret }), notes: h('textarea', { rows: '2' })
    };
    f.notes.value = x.notes || '';
    var autoPrice = function () {
      var list = S.routes[f.from.value] || S.routes[f.to.value] || [], other = S.routes[f.from.value] ? f.to.value : f.from.value;
      var r = list.find(function (y) { return y[0] === other; });
      if (r && f.car.value !== 'bus') f.price.value = (f.car.value === 'minivan' ? r[2] : r[1]) * (f.ret.checked ? 2 : 1);
    };
    ['from', 'to', 'car', 'ret'].forEach(function (k) { f[k].addEventListener('change', autoPrice); });
    var dlg = h('dialog', { class: 'dlg', 'aria-labelledby': 'dlg-h' });
    var digits = (x.phone || '').replace(/\D/g, '');
    var form = h('form', { method: 'dialog', onsubmit: function (ev) {
      ev.preventDefault();
      if (!f.name.value.trim()) { f.name.focus(); return; }
      var y = b || {};
      ['date', 'time', 'from', 'to', 'car', 'flight', 'name', 'phone', 'email', 'status', 'vehicle', 'source', 'partner'].forEach(function (k) { y[k] = f[k].value; });
      y.pax = +f.pax.value || 1; y.price = +f.price.value || 0; y.ret = f.ret.checked; y.notes = f.notes.value;
      var p = partner(y.partner); y.commission = p ? Math.round(y.price * p.pct / 100) : 0;
      if (isNew) { S.n = (S.n || 0) + 1; y.id = 'T' + (1000 + S.n); y.created = today(); y.km = 0; S.bookings.unshift(y); }
      save(); dlg.close(); route();
    } }, [
      h('div', { class: 'dlg-h' }, [h('h2', { id: 'dlg-h', text: tr('edit_bk') + (x.id ? ' ' + x.id : '') }), x.site ? h('span', { class: 'pill pill-new', text: tr('from_site') }) : null]),
      h('div', { class: 'fgrid' }, [
        field(tr('date'), f.date), field(tr('time'), f.time), field(tr('from'), f.from), field(tr('to'), f.to),
        field(tr('car'), f.car), field(tr('pax'), f.pax), field(tr('flight'), f.flight), field(tr('price') + ' €', f.price),
        field(tr('name'), f.name), field(tr('phone'), f.phone), field(tr('email'), f.email), field(tr('status'), f.status),
        field(tr('vehicle'), f.vehicle), field(tr('source'), f.source), field(tr('partner'), f.partner),
        h('label', { class: 'chk' }, [f.ret, tr('ret')]), field(tr('notes'), f.notes, 'wide')
      ]),
      h('div', { class: 'dlg-a' }, [
        h('button', { class: 'btn', type: 'submit', text: tr('save') }),
        digits.length > 6 ? h('a', { class: 'btn btn-ghost', href: 'https://wa.me/' + digits, target: '_blank', rel: 'noopener', text: tr('wa') }) : null,
        b ? h('button', { class: 'btn btn-ghost danger', type: 'button', text: tr('del'), onclick: function () {
          if (!window.confirm(tr('del_q'))) return;
          S.bookings.splice(S.bookings.indexOf(b), 1); save(tr('deleted')); dlg.close(); route();
        } }) : null,
        h('button', { class: 'btn btn-ghost', type: 'button', text: tr('close'), onclick: function () { dlg.close(); } })
      ])
    ]);
    if (x.site && (x.pickup || x.dropoff || x.child || x.rdate)) {
      form.insertBefore(h('p', { class: 'muted', text: [x.pickup, x.dropoff, x.rdate ? tr('ret') + ': ' + x.rdate + ' ' + (x.rtime || '') : '', x.child ? '+ child seat' : ''].filter(Boolean).join(' · ') }), form.children[1]);
    }
    dlg.appendChild(form);
    dlg.addEventListener('close', function () { dlg.remove(); });
    document.body.appendChild(dlg);
    dlg.showModal();
    if (isNew) autoPrice();
  }

  var prAir = 'TGD';
  VIEWS.pr = function () {
    var seg = h('div', { class: 'seg', role: 'group' }, ['TGD', 'TIV'].map(function (a) {
      return h('button', { type: 'button', 'aria-pressed': a === prAir ? 'true' : 'false', text: place(a), onclick: function () { prAir = a; route(); } });
    }));
    var list = S.routes[prAir];
    var timer;
    function upd(r, i, v) { r[i] = i === 5 ? (v ? 1 : 0) : Math.max(0, Math.round(+v || 0)); clearTimeout(timer); timer = setTimeout(function () { save(); }, 300); }
    var rows = list.map(function (r) {
      var inp = function (i, lbl) { return h('input', { type: 'number', min: '0', step: '1', value: r[i], 'aria-label': place(r[0]) + ', ' + lbl, oninput: function (ev) { upd(r, i, ev.target.value); } }); };
      return h('tr', { class: r[5] ? '' : 'off' }, [
        h('th', { scope: 'row', 'data-l': tr('dest'), text: place(r[0]) }),
        h('td', { 'data-l': tr('sedan') + ' €' }, [inp(1, tr('sedan'))]),
        h('td', { 'data-l': tr('minivan') + ' €' }, [inp(2, tr('minivan'))]),
        h('td', { 'data-l': tr('km') }, [inp(3, tr('km'))]),
        h('td', { 'data-l': tr('min') }, [inp(4, tr('min'))]),
        h('td', { 'data-l': tr('on_site') }, [h('input', { type: 'checkbox', checked: !!r[5], 'aria-label': place(r[0]) + ', ' + tr('on_site'), onchange: function (ev) { upd(r, 5, ev.target.checked); ev.target.closest('tr').classList.toggle('off', !ev.target.checked); } })]),
        h('td', null, [h('button', { class: 'btn btn-sm btn-ghost', type: 'button', text: tr('remove'), onclick: function () { list.splice(list.indexOf(r), 1); save(); route(); } })])
      ]);
    });
    var used = list.map(function (r) { return r[0]; });
    var avail = Object.keys(B.names).concat(Object.keys(S.names || {})).filter(function (k) { return used.indexOf(k) < 0; });
    var pick = sel(avail.map(function (k) { return [k, place(k)]; }).concat([['+', tr('new_place')]]), avail[0] || '+');
    var nm = h('input', { type: 'text', placeholder: tr('place_name') });
    var nmF = field(tr('place_name'), nm); nmF.hidden = pick.value !== '+';
    pick.addEventListener('change', function () { nmF.hidden = pick.value !== '+'; });
    main.appendChild(h('div', { class: 'head-row' }, [seg, h('a', { href: B.site[L] + 'prices/', target: '_blank', rel: 'noopener', text: tr('see_prices') })]));
    main.appendChild(h('p', { class: 'muted', text: tr('pr_p') }));
    main.appendChild(h('div', { class: 'tw' }, [h('table', { class: 'tbl tbl-pr' }, [
      h('thead', null, [h('tr', null, [tr('dest'), tr('sedan') + ' €', tr('minivan') + ' €', tr('km'), tr('min'), tr('on_site'), ''].map(function (x) { return h('th', { scope: 'col', text: x }); }))]),
      h('tbody', null, rows)
    ])]));
    main.appendChild(card(tr('add_route'), [h('form', { class: 'filters', onsubmit: function (ev) {
      ev.preventDefault();
      var k = pick.value;
      if (k === '+') {
        var n = nm.value.trim(); if (!n) { nm.focus(); return; }
        k = 'x-' + n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString(36).slice(-4);
        S.names[k] = n;
      }
      list.push([k, 0, 0, 0, 0, 1]); save(); route();
    } }, [field(tr('dest'), pick), nmF, h('button', { class: 'btn', type: 'submit', text: tr('add') })])]));
  };

  var mdLang = 'en';
  VIEWS.md = function () {
    main.appendChild(h('p', { class: 'muted', text: tr('md_p') }));
    main.appendChild(h('ul', { class: 'photos' }, Object.keys(B.photos).map(function (k) {
      var img = h('img', { src: S.photos[k] || B.photos[k], alt: tr('ph_' + k), width: '640', height: '360', loading: 'lazy' });
      var file = h('input', { type: 'file', accept: 'image/*', class: 'sr', onchange: function (ev) {
        var fl = ev.target.files[0]; if (!fl) return;
        var rd = new FileReader();
        rd.onload = function () {
          var im = new Image();
          im.onload = function () {
            var w = Math.min(1200, im.naturalWidth), c = document.createElement('canvas');
            c.width = w; c.height = Math.round(im.naturalHeight * w / im.naturalWidth);
            c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
            var old = S.photos[k];
            S.photos[k] = c.toDataURL('image/jpeg', 0.8);
            if (!save()) { if (old) S.photos[k] = old; else delete S.photos[k]; return; }
            route();
          };
          im.src = rd.result;
        };
        rd.readAsDataURL(fl);
      } });
      return h('li', { class: 'ph' }, [img, h('div', { class: 'ph-b' }, [
        h('strong', { text: tr('ph_' + k) }), S.photos[k] ? h('span', { class: 'pill pill-ok', text: tr('changed') }) : null,
        h('div', { class: 'ph-a' }, [h('label', { class: 'btn btn-sm' }, [tr('replace'), file]),
          S.photos[k] ? h('button', { class: 'btn btn-sm btn-ghost', type: 'button', text: tr('restore'), onclick: function () { delete S.photos[k]; save(); route(); } }) : null])
      ])]);
    })));
    var segL = h('div', { class: 'seg', role: 'group', 'aria-label': tr('lang') }, B.langs.map(function (x) {
      return h('button', { type: 'button', 'aria-pressed': x === mdLang ? 'true' : 'false', text: x.toUpperCase(), onclick: function () { mdLang = x; route(); } });
    }));
    var cur = (S.texts[mdLang] = S.texts[mdLang] || {}), def = B.texts[mdLang], timer;
    var h1 = h('input', { type: 'text', value: cur.h1 || def.h1, maxlength: '90' });
    var sub = h('textarea', { rows: '3', maxlength: '220' }); sub.value = cur.sub || def.sub;
    function upd() { cur.h1 = h1.value.trim() === def.h1 ? '' : h1.value.trim(); cur.sub = sub.value.trim() === def.sub ? '' : sub.value.trim(); clearTimeout(timer); timer = setTimeout(function () { save(); }, 400); }
    h1.addEventListener('input', upd); sub.addEventListener('input', upd);
    main.appendChild(card(tr('texts_h'), [segL, field(tr('h1'), h1, 'wide'), field(tr('sub'), sub, 'wide'),
      h('div', { class: 'ph-a' }, [h('button', { class: 'btn btn-sm btn-ghost', type: 'button', text: tr('restore_txt'), onclick: function () { S.texts[mdLang] = {}; save(); route(); } }),
        h('a', { href: B.site[mdLang], target: '_blank', rel: 'noopener', text: tr('site') })])]));
  };

  var anPer = '12';
  VIEWS.an = function () {
    var keys = anPer === '12' ? months(12) : months(new Date().getMonth() + 1);
    var inP = function (b) { return keys.indexOf(ym(b.date)) >= 0; };
    var bk = S.bookings.filter(function (b) { return inP(b) && live(b); });
    var cs = S.costs.filter(inP);
    var rev = revOf(bk), com = bk.reduce(function (s, b) { return s + (b.commission || 0); }, 0), cost = cs.reduce(function (s, c) { return s + c.amount; }, 0);
    var per = sel([['12', tr('last12')], ['y', tr('year')]], anPer, { onchange: function (ev) { anPer = ev.target.value; route(); } });
    main.appendChild(h('div', { class: 'filters' }, [field(tr('period'), per)]));
    main.appendChild(kpis([[tr('rides'), num(bk.length)], [tr('revenue'), eur(rev)], [tr('commissions'), eur(com)], [tr('costs'), eur(cost)], [tr('profit'), eur(rev - com - cost)]]));
    var rs = monthSeries(keys, function (k) { return revOf(bk.filter(function (b) { return ym(b.date) === k; })); });
    var cs2 = monthSeries(keys, function (k) { return bk.filter(function (b) { return ym(b.date) === k; }).length; });
    main.appendChild(h('div', { class: 'grid2' }, [
      card(tr('rev_months'), [vbars(rs, eur), details([tr('period'), tr('revenue')], rs.map(function (d) { return [d.full, eur(d.v)]; }))]),
      card(tr('rides_months'), [vbars(cs2, num), details([tr('period'), tr('rides')], cs2.map(function (d) { return [d.full, num(d.v)]; }))])
    ]));
    var byR = {};
    bk.forEach(function (b) { var k = routeLabel(b.from === 'TGD' || b.from === 'TIV' ? b : { from: b.to, to: b.from }); byR[k] = (byR[k] || 0) + b.price; });
    var top = Object.keys(byR).map(function (k) { return { label: k, v: byR[k] }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 8);
    var byA = { TGD: 0, TIV: 0, x: 0 };
    bk.forEach(function (b) { var a = b.from === 'TGD' || b.to === 'TGD' ? 'TGD' : b.from === 'TIV' || b.to === 'TIV' ? 'TIV' : 'x'; byA[a] += b.price; });
    var air = [{ label: place('TGD'), v: byA.TGD }, { label: place('TIV'), v: byA.TIV }].concat(byA.x ? [{ label: tr('no_airport'), v: byA.x }] : []);
    main.appendChild(h('div', { class: 'grid2' }, [
      card(tr('top_routes'), [hbars(top, eur)]),
      card(tr('by_airport'), [hbars(air, eur, function (d) { return ' · ' + pct(rev ? d.v / rev : 0); })])
    ]));
    var bySrc = {};
    bk.forEach(function (b) { var k = b.site ? (b.source || 'direct') : b.source; bySrc[k] = (bySrc[k] || 0) + 1; });
    var srcD = SRC.filter(function (k) { return bySrc[k]; }).map(function (k) { return { label: tr('src_' + k), v: bySrc[k] }; }).sort(function (a, b) { return b.v - a.v; });
    var convRows = keys.map(function (k) {
      var v = S.visits[k] || 0, n = S.bookings.filter(function (b) { return ym(b.date) === k && b.source !== 'partner'; }).length;
      return [mlong(k), num(v), num(n), v ? pct(n / v) : '–'];
    });
    var tv = keys.reduce(function (s, k) { return s + (S.visits[k] || 0); }, 0), tn = S.bookings.filter(function (b) { return inP(b) && b.source !== 'partner'; }).length;
    main.appendChild(h('div', { class: 'grid2' }, [
      card(tr('sources'), [hbars(srcD, num, function (d) { return ' · ' + pct(bk.length ? d.v / bk.length : 0); })]),
      card(tr('conv'), [kpis([[tr('visitors'), num(tv)], [tr('site_bk'), num(tn)], [tr('rate'), tv ? pct(tn / tv) : '–']]), details([tr('period'), tr('visitors'), tr('site_bk'), tr('rate')], convRows)])
    ]));
    var pRows = S.partners.map(function (p) {
      var l = bk.filter(function (b) { return b.partner === p.id; });
      return [p.name, num(l.length), eur(revOf(l)), eur(l.reduce(function (s, b) { return s + (b.commission || 0); }, 0))];
    });
    var vRows = S.vehicles.map(function (v) {
      var l = bk.filter(function (b) { return b.vehicle === v.id; }), c = cs.filter(function (x) { return x.vehicle === v.id; }).reduce(function (s, x) { return s + x.amount; }, 0);
      var r = revOf(l), cm = l.reduce(function (s, b) { return s + (b.commission || 0); }, 0);
      return [v.name + ' · ' + v.plate, num(l.length), num(l.reduce(function (s, b) { return s + (b.km || 0); }, 0)), eur(r), eur(c + cm), eur(r - c - cm)];
    });
    main.appendChild(card(tr('partners'), [table([tr('partner'), tr('rides'), tr('revenue'), tr('commission')], pRows)]));
    main.appendChild(card(tr('per_vehicle'), [table([tr('vehicle'), tr('rides'), tr('km'), tr('revenue'), tr('costs'), tr('profit')], vRows, 'tbl-m')]));
  };

  var csState = { m: '', v: '' };
  VIEWS.cs = function () {
    var ms = months(13).reverse();
    if (!csState.m) csState.m = ms[0];
    var mSel = sel(ms.map(function (k) { return [k, mlong(k)]; }), csState.m, { onchange: function (ev) { csState.m = ev.target.value; route(); } });
    var vSel = sel([['', tr('all_veh')]].concat(S.vehicles.map(function (v) { return [v.id, v.name]; })), csState.v, { onchange: function (ev) { csState.v = ev.target.value; route(); } });
    var list = S.costs.filter(function (c) { return ym(c.date) === csState.m && (!csState.v || c.vehicle === csState.v); }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var byK = {};
    list.forEach(function (c) { byK[c.kind] = (byK[c.kind] || 0) + c.amount; });
    var nf = {
      date: h('input', { type: 'date', value: today(), required: true }),
      vehicle: sel(S.vehicles.map(function (v) { return [v.id, v.name]; }), csState.v || S.vehicles[0] && S.vehicles[0].id),
      kind: sel(KINDS.map(function (k) { return [k, tr('c_' + k)]; }), 'fuel'),
      amount: h('input', { type: 'number', min: '1', step: '1', required: true }), note: h('input', { type: 'text' })
    };
    main.appendChild(h('p', { class: 'muted', text: tr('cs_p') }));
    main.appendChild(card(tr('add_cost'), [h('form', { class: 'filters', onsubmit: function (ev) {
      ev.preventDefault();
      if (!(+nf.amount.value > 0)) { nf.amount.focus(); return; }
      S.costs.push({ id: 'c' + Date.now().toString(36), date: nf.date.value, vehicle: nf.vehicle.value, kind: nf.kind.value, amount: Math.round(+nf.amount.value), note: nf.note.value.trim() });
      csState.m = ym(nf.date.value); save(); route();
    } }, [field(tr('date'), nf.date), field(tr('vehicle'), nf.vehicle), field(tr('kind'), nf.kind), field(tr('amount') + ' €', nf.amount), field(tr('notes'), nf.note, 'grow'), h('button', { class: 'btn', type: 'submit', text: tr('add') })])]));
    main.appendChild(h('div', { class: 'filters' }, [field(tr('month'), mSel), field(tr('vehicle'), vSel)]));
    var tot = list.reduce(function (s, c) { return s + c.amount; }, 0);
    main.appendChild(h('div', { class: 'grid2' }, [
      card(tr('total') + ': ' + eur(tot), [hbars(KINDS.filter(function (k) { return byK[k]; }).map(function (k) { return { label: tr('c_' + k), v: byK[k] }; }), eur)]),
      card(tr('costs'), [list.length ? h('ul', { class: 'costs' }, list.map(function (c) {
        return h('li', null, [h('span', null, [h('strong', { text: tr('c_' + c.kind) }), h('span', { class: 'muted', text: ' · ' + fdate(c.date) + ' · ' + vehName(c.vehicle) + (c.note ? ' · ' + c.note : '') })]),
          h('span', { class: 'r' }, [eur(c.amount), h('button', { class: 'btn btn-sm btn-ghost', type: 'button', 'aria-label': tr('del') + ': ' + tr('c_' + c.kind) + ' ' + eur(c.amount), text: '×', onclick: function () { S.costs.splice(S.costs.indexOf(c), 1); save(tr('deleted')); route(); } })])]);
      })) : h('p', { class: 'muted', text: tr('none') })])
    ]));
  };

  VIEWS.st = function () {
    var timer, deb = function () { clearTimeout(timer); timer = setTimeout(function () { save(); }, 400); };
    var wa = h('input', { type: 'tel', value: S.settings.wa || '', placeholder: '+382 …', oninput: function (ev) { S.settings.wa = ev.target.value.trim(); deb(); } });
    var em = h('input', { type: 'email', value: S.settings.email || '', oninput: function (ev) { S.settings.email = ev.target.value.trim(); deb(); } });
    main.appendChild(card(null, [field(tr('wa_set'), wa, 'wide'), h('p', { class: 'muted', text: tr('wa_help') }), field(tr('mail_set'), em, 'wide')]));
    main.appendChild(card(tr('vehicles'), [h('ul', { class: 'edit-list' }, S.vehicles.map(function (v) {
      return h('li', null, [
        field(tr('car'), h('input', { type: 'text', value: v.name, oninput: function (ev) { v.name = ev.target.value; deb(); } }), 'grow'),
        field(tr('plate'), h('input', { type: 'text', value: v.plate, oninput: function (ev) { v.plate = ev.target.value; deb(); } })),
        field(tr('type'), sel([['sedan', tr('sedan')], ['minivan', tr('minivan')]], v.kind, { onchange: function (ev) { v.kind = ev.target.value; deb(); } }))
      ]);
    })), h('button', { class: 'btn btn-ghost', type: 'button', text: tr('add_vehicle'), onclick: function () { S.vehicles.push({ id: 'v' + Date.now().toString(36), name: '', plate: '', kind: 'sedan' }); save(); route(); } })]));
    main.appendChild(card(tr('partners'), [h('ul', { class: 'edit-list' }, S.partners.map(function (p) {
      return h('li', null, [
        field(tr('partner'), h('input', { type: 'text', value: p.name, oninput: function (ev) { p.name = ev.target.value; deb(); } }), 'grow'),
        field(tr('pct'), h('input', { type: 'number', min: '0', max: '50', value: p.pct, oninput: function (ev) { p.pct = Math.max(0, +ev.target.value || 0); deb(); } }))
      ]);
    })), h('button', { class: 'btn btn-ghost', type: 'button', text: tr('add_partner'), onclick: function () { S.partners.push({ id: 'p' + Date.now().toString(36), name: '', pct: 10 }); save(); route(); } })]));
    main.appendChild(h('button', { class: 'btn btn-ghost danger', type: 'button', text: tr('reset'), onclick: function () {
      if (!window.confirm(tr('reset_q'))) return;
      S = TPS.reset(); toast(tr('reset_done')); route();
    } }));
  };

  function start() {
    var inside = false;
    try { inside = sessionStorage.getItem('tp-admin-in') === '1'; } catch (e) {}
    if (inside) shell(); else login();
  }
  start();
})();
