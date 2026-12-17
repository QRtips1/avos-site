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
      count: '{n} rezervacija · {sum}', sedan: 'Sedan', minivan: 'Minivan', bus: 'Autobus', other: 'Druga adresa', no_partner: 'Bez partnera', not_set: 'Nije dodijeljeno',
      from_site: 'Sa sajta', saved: 'Sačuvano', deleted: 'Obrisano', del_q: 'Obrisati ovu rezervaciju?',
      minibus: 'Minibus', hr: 'h', fix_h: 'Fiksne cijene od aerodroma', calc_h: 'Kalkulator cijene', calc_p: 'Izaberite relaciju i vozilo: ovo je cijena koju gost vidi na sajtu.',
      tar_h: 'Tarifa za ostale relacije', tar_p: 'Važi za svaku relaciju koje nema u listi fiksnih cijena, i za minibus i autobus. Zato sajt uvijek pokazuje cijenu, nikad „na upit“.',
      t_start: 'Polazak €', t_km: '€ po km', t_min: 'Minimum €', t_round: 'Zaokruži na', c_fixed: 'Fiksna cijena iz liste ispod.', c_tar: 'Po tarifi: {b} + {km} km × {k} = {raw}',
      c_rnd: 'zaokruženo na {p}', c_min: 'manje od minimuma, uzima se {p}', c_est: 'Razdaljina je procjena preko aerodroma.', c_add: 'Dodaj u fiksne cijene', c_same: 'Izaberite dva različita mjesta.', c_added: 'Dodato u fiksne cijene',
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
      count: '{n} bookings · {sum}', sedan: 'Sedan', minivan: 'Minivan', bus: 'Bus', other: 'Other address', no_partner: 'No partner', not_set: 'Not assigned',
      from_site: 'From the site', saved: 'Saved', deleted: 'Deleted', del_q: 'Delete this booking?',
      minibus: 'Minibus', hr: 'h', fix_h: 'Fixed airport prices', calc_h: 'Price calculator', calc_p: 'Pick a route and a car: this is the price a guest sees on the site.',
      tar_h: 'Tariff for all other routes', tar_p: 'Applies to every route that is not in the fixed price list, and to minibuses and buses. So the site always shows a price, never “on request”.',
      t_start: 'Start €', t_km: '€ per km', t_min: 'Minimum €', t_round: 'Round to', c_fixed: 'Fixed price from the list below.', c_tar: 'By tariff: {b} + {km} km × {k} = {raw}',
      c_rnd: 'rounded to {p}', c_min: 'below the minimum, so {p}', c_est: 'Distance estimated via the airport.', c_add: 'Add to fixed prices', c_same: 'Choose two different places.', c_added: 'Added to fixed prices',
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
      count: '{n} броней · {sum}', sedan: 'Седан', minivan: 'Минивэн', bus: 'Автобус', other: 'Другой адрес', no_partner: 'Без партнёра', not_set: 'Не назначено',
      from_site: 'С сайта', saved: 'Сохранено', deleted: 'Удалено', del_q: 'Удалить эту бронь?',
      minibus: 'Микроавтобус', hr: 'ч', fix_h: 'Фиксированные цены от аэропорта', calc_h: 'Калькулятор цены', calc_p: 'Выберите маршрут и машину: это цена, которую гость увидит на сайте.',
      tar_h: 'Тариф для остальных маршрутов', tar_p: 'Действует для любого маршрута, которого нет в списке фиксированных цен, а также для микроавтобуса и автобуса. Поэтому сайт всегда показывает цену, а не «по запросу».',
      t_start: 'Посадка €', t_km: '€ за км', t_min: 'Минимум €', t_round: 'Округлять до', c_fixed: 'Фиксированная цена из списка ниже.', c_tar: 'По тарифу: {b} + {km} км × {k} = {raw}',
      c_rnd: 'округлено до {p}', c_min: 'меньше минимума, берём {p}', c_est: 'Расстояние оценено через аэропорт.', c_add: 'Добавить в фиксированные цены', c_same: 'Выберите два разных места.', c_added: 'Добавлено в фиксированные цены',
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
  var IQ = {
    me: {
      ly_same: 'isti dani prošle godine: {v}', prev: 'godinu ranije: {v}', of_ly_month: '{p} prošlogodišnjeg mjeseca ({v})', days_left: 'još {n} {u}', first: 'prva: {w}',
      q_rides_m: 'Više vožnji nego prošle godine?', a_more: 'Da, {n} više ({p})', a_less: 'Ne, {n} manje ({p})', a_same: 'Isto kao prošle godine',
      q_rev_m: 'Jesmo li na dobrom putu?', a_ahead: 'Da, {p} ispred prošle godine', a_behind: 'Ne, {p} iza prošle godine',
      q_avg: 'Zarađujemo li više po vožnji?', a_avg_up: 'Da, {d} više po vožnji', a_avg_down: 'Ne, {d} manje po vožnji',
      q_pend: 'Treba li nešto uraditi?', a_pend: 'Da, potvrdite rezervacije: {n}', a_pend_none: 'Ne, sve je potvrđeno',
      q_year: 'Raste li prihod iz godine u godinu?', a_year_up: 'Da, {p} u odnosu na godinu ranije', a_year_down: 'Ne, {p} u odnosu na godinu ranije',
      leg_now: 'Ovaj period', leg_prev: 'Godinu ranije',
      q_an_rides: 'Raste li posao?', a_rides_up: 'Da, {n} {u} više ({p})', a_rides_down: 'Ne, {n} {u} manje ({p})',
      q_an_rev: 'Raste li prihod?', a_rev_up: 'Da, {d} više ({p})', a_rev_down: 'Ne, {d} manje ({p})',
      q_com: 'Koliko odlazi agencijama?', a_com: '{p} prihoda, ranije {p2}', share_rev: '{p} prihoda',
      q_cost: 'Jesu li troškovi pod kontrolom?', a_cost_ok: 'Da: troškovi {c}, prihod {r}', a_cost_bad: 'Ne: troškovi {c}, prihod {r}',
      q_profit: 'Zarađujemo li više?', a_profit_up: 'Da, {d} više ({p})', a_profit_down: 'Ne, {d} manje ({p})', margin: 'ostaje {p} prihoda',
      q_peak: 'Kada zarađujemo najviše?', a_peak: 'Tri najjača mjeseca ({m}) donose {p} prihoda',
      q_rides_trend: 'Raste li broj vožnji?', a_rt: 'U {n} od {t} mjeseci više nego godinu ranije',
      q_routes: 'Koje rute donose najviše?', a_routes: '{r}: {p} prihoda. Prvih 5 ruta: {p5}',
      q_air: 'Koji aerodrom donosi više?', a_air: '{a}: {p} prihoda',
      q_src: 'Odakle dolazi najviše klijenata?', a_src: '{s}: {p}. Google ukupno (pretraga, oglasi, mape): {g}',
      q_conv: 'Pretvara li sajt posjetioce u klijente?', a_conv_up: 'Da, rezerviše {p} posjetilaca (godinu ranije {p2})', a_conv_down: 'Slabije: rezerviše {p} posjetilaca (godinu ranije {p2})', a_conv_same: 'Isto kao godinu ranije: rezerviše {p} posjetilaca',
      q_part: 'Isplati li se raditi sa agencijama?', a_part: 'Da: {r} prihoda, provizija {c} ({p})',
      q_veh: 'Koje vozilo zarađuje najviše?', a_veh: '{v}: {d} zarade, {k} po km',
      q_costk: 'Na šta ide najviše novca?', a_costk: '{k}: {p} troškova'
    },
    en: {
      ly_same: 'same days last year: {v}', prev: 'a year earlier: {v}', of_ly_month: "{p} of last year's month ({v})", days_left: '{n} {u} to go', first: 'first: {w}',
      q_rides_m: 'More rides than last year?', a_more: 'Yes, {n} more ({p})', a_less: 'No, {n} fewer ({p})', a_same: 'Same as last year',
      q_rev_m: 'Are we on track?', a_ahead: 'Yes, {p} ahead of last year', a_behind: 'No, {p} behind last year',
      q_avg: 'Earning more per ride?', a_avg_up: 'Yes, {d} more per ride', a_avg_down: 'No, {d} less per ride',
      q_pend: 'Anything to do?', a_pend: 'Yes, confirm bookings: {n}', a_pend_none: 'No, everything is confirmed',
      q_year: 'Is revenue growing year on year?', a_year_up: 'Yes, {p} on a year earlier', a_year_down: 'No, {p} on a year earlier',
      leg_now: 'This period', leg_prev: 'A year earlier',
      q_an_rides: 'Is the business growing?', a_rides_up: 'Yes, {n} more {u} ({p})', a_rides_down: 'No, {n} fewer {u} ({p})',
      q_an_rev: 'Is revenue growing?', a_rev_up: 'Yes, {d} more ({p})', a_rev_down: 'No, {d} less ({p})',
      q_com: 'How much goes to agencies?', a_com: '{p} of revenue, before {p2}', share_rev: '{p} of revenue',
      q_cost: 'Are costs under control?', a_cost_ok: 'Yes: costs {c}, revenue {r}', a_cost_bad: 'No: costs {c}, revenue {r}',
      q_profit: 'Are we earning more?', a_profit_up: 'Yes, {d} more ({p})', a_profit_down: 'No, {d} less ({p})', margin: '{p} of revenue stays with you',
      q_peak: 'When do we earn most?', a_peak: 'The 3 best months ({m}) bring {p} of revenue',
      q_rides_trend: 'Are rides growing?', a_rt: 'Up on a year earlier in {n} of {t} months',
      q_routes: 'Which routes earn most?', a_routes: '{r}: {p} of revenue. Top 5 routes: {p5}',
      q_air: 'Which airport brings more?', a_air: '{a}: {p} of revenue',
      q_src: 'Where do most clients come from?', a_src: '{s}: {p}. Google in total (search, ads, maps): {g}',
      q_conv: 'Does the site turn visitors into clients?', a_conv_up: 'Yes, {p} of visitors book (a year earlier {p2})', a_conv_down: 'Weaker: {p} of visitors book (a year earlier {p2})', a_conv_same: 'Same as a year earlier: {p} of visitors book',
      q_part: 'Do agencies pay off?', a_part: 'Yes: {r} revenue, commission {c} ({p})',
      q_veh: 'Which car earns most?', a_veh: '{v}: {d} profit, {k} per km',
      q_costk: 'Where does most money go?', a_costk: '{k}: {p} of costs'
    },
    ru: {
      ly_same: 'те же дни прошлого года: {v}', prev: 'год назад: {v}', of_ly_month: '{p} от прошлогоднего месяца ({v})', days_left: 'ещё {n} {u}', first: 'первая: {w}',
      q_rides_m: 'Больше поездок, чем год назад?', a_more: 'Да, на {n} больше ({p})', a_less: 'Нет, на {n} меньше ({p})', a_same: 'Столько же, сколько год назад',
      q_rev_m: 'Мы на правильном пути?', a_ahead: 'Да, на {p} лучше прошлого года', a_behind: 'Нет, на {p} хуже прошлого года',
      q_avg: 'Зарабатываем больше с поездки?', a_avg_up: 'Да, на {d} больше с поездки', a_avg_down: 'Нет, на {d} меньше с поездки',
      q_pend: 'Нужно что-то сделать?', a_pend: 'Да, подтвердите брони: {n}', a_pend_none: 'Нет, всё подтверждено',
      q_year: 'Растёт ли выручка год к году?', a_year_up: 'Да, {p} к году назад', a_year_down: 'Нет, {p} к году назад',
      leg_now: 'Этот период', leg_prev: 'Год назад',
      q_an_rides: 'Бизнес растёт?', a_rides_up: 'Да, на {n} {u} больше ({p})', a_rides_down: 'Нет, на {n} {u} меньше ({p})',
      q_an_rev: 'Выручка растёт?', a_rev_up: 'Да, на {d} больше ({p})', a_rev_down: 'Нет, на {d} меньше ({p})',
      q_com: 'Сколько уходит агентствам?', a_com: '{p} выручки, раньше {p2}', share_rev: '{p} выручки',
      q_cost: 'Расходы под контролем?', a_cost_ok: 'Да: расходы {c}, выручка {r}', a_cost_bad: 'Нет: расходы {c}, выручка {r}',
      q_profit: 'Зарабатываем больше?', a_profit_up: 'Да, на {d} больше ({p})', a_profit_down: 'Нет, на {d} меньше ({p})', margin: 'вам остаётся {p} выручки',
      q_peak: 'Когда зарабатываем больше всего?', a_peak: '3 лучших месяца ({m}) дают {p} выручки',
      q_rides_trend: 'Поездок становится больше?', a_rt: 'В {n} из {t} месяцев больше, чем год назад',
      q_routes: 'Какие маршруты приносят больше всего?', a_routes: '{r}: {p} выручки. Топ-5 маршрутов: {p5}',
      q_air: 'Какой аэропорт приносит больше?', a_air: '{a}: {p} выручки',
      q_src: 'Откуда больше всего клиентов?', a_src: '{s}: {p}. Google всего (поиск, реклама, карты): {g}',
      q_conv: 'Превращает ли сайт посетителей в клиентов?', a_conv_up: 'Да, бронируют {p} посетителей (год назад {p2})', a_conv_down: 'Хуже: бронируют {p} посетителей (год назад {p2})', a_conv_same: 'Так же, как год назад: бронируют {p} посетителей',
      q_part: 'Выгодно ли работать с агентствами?', a_part: 'Да: {r} выручки, комиссия {c} ({p})',
      q_veh: 'Какая машина зарабатывает больше?', a_veh: '{v}: {d} прибыли, {k} на км',
      q_costk: 'На что уходит больше всего?', a_costk: '{k}: {p} расходов'
    }
  };
  Object.keys(IQ).forEach(function (l) { Object.keys(IQ[l]).forEach(function (k) { I[l][k] = IQ[l][k]; }); });
  var IF = {
    me: {
      p_today: 'Danas', p_month: 'Ovaj mjesec', p_prev: 'Prošli mjesec', p_season: 'Sezona: {s}', p_half: 'Pola godine', p_year: 'Godina {y}', p_all: 'Sve vrijeme', p_custom: 'Svoji datumi', p_from: 'Od', p_to: 'Do', p_label: 'Period',
      se_winter: 'zima', se_spring: 'proljeće', se_summer: 'ljeto', se_autumn: 'jesen', add_inc: 'Dodaj prihod',
      fin_lead: 'Prihod se računa iz vožnji do danas, troškove i ostale prihode unosite vi. Poređenje je sa istim danima prošle godine.',
      l12: 'zadnjih 12 mj. prema prethodnih 12', nocmp: 'nema podataka za isti period prošle godine', a_avg_m: 'U prosjeku {v} mjesečno', a_today0: 'Danas još nema vožnji ni troškova', q_today: 'Kakav je ovaj dan?', a_day: 'Prosječan dan zadnjih 30 dana: {v}',
      of_oth: 'od toga ostali prihodi {v}', planned: '+ {v} potvrđeno do kraja perioda', of_com: 'od toga provizije {v}',
      veh_h: 'Vozila: zarada i otplata', payback: 'Otplata vozila', paid_off: 'otplaćeno', months_left: 'još ~{n} mj.', pay_none: 'Upišite cijenu u Podešavanjima', pay_stuck_s: 'zarada ne pokriva otplatu',
      q_pay: 'Kada će se vozila otplatiti?', a_pay: '{v} se najduže otplaćuje: {p}, još ~{n} mj.', a_pay_stuck: '{v} trenutno ne zarađuje dovoljno za otplatu', a_pay_all: 'Sva vozila su otplaćena',
      oth_inc: 'Ostali prihodi', oth_sub: 'nisu vezani za vozilo', gen_cost: 'Opšti troškovi', gen_sub: 'knjigovođa, telefon, oglasi, garaža', rec_in: 'od toga stalna plaćanja {s} mjesečno',
      rec_h: 'Stalna plaćanja', rec_add: 'Dodaj plaćanje', rec_lead: 'Knjigovođa, telefon, oglasi, garaža. Svakog mjeseca, na svoj dan, sami se upisuju u troškove.',
      rec_day: '{d}. u mj.', rec_dayl: 'Dan u mjesecu (1–28)', rec_next: 'sljedeće {d}', rec_off: 'pauzirano', rec_tot: 'Ukupno mjesečno', rec_name: 'Naziv', rec_name_ph: 'Npr. Knjigovođa', rec_nocar: 'Nije vezano za vozilo', rec_on: 'Aktivno', rec_need: 'Upišite naziv.',
      rec_note: 'Trošak se sam upisuje na izabrani dan svakog mjeseca. Za plaćanje vezano za vozilo (npr. lizing) izaberite vozilo.', rec_del_q: 'Obrisati ovo plaćanje? Već upisani troškovi ostaju.',
      q_rec: 'Koliko košta mjesec i bez vožnji?', a_rec: '{s} stalnih troškova, to je ~{n} prosječnih vožnji',
      ch_h: 'Finansije po mjesecima', ch_show: 'Šta prikazati', ch_all: 'Sve zajedno', ch_n: 'Broj vožnji', ch_part: 'mjesec traje',
      q_ch: 'Kako idu zadnjih 6 mjeseci?', a_ch: '{s}: {v}, {p} prema istim mjesecima prošle godine', a_ch0: '{s}: {v} za 6 mjeseci',
      recent_ops: 'Posljednje stavke', photo: 'Fotografija računa', photo_v: 'Račun',
      i_tour: 'Izlet ili vožnja po satu', i_parcel: 'Dostava paketa', i_damage: 'Naknada štete', i_other: 'Ostalo', inc_nocar: 'Nije vezano za vozilo',
      c_repair: 'Popravka', c_salary: 'Plata vozača', c_acct: 'Knjigovođa', c_rent: 'Garaža i parking', c_ads: 'Oglasi', c_phone: 'Telefon i internet', c_leasing: 'Lizing', c_fees: 'Provizija banke',
      purchase: 'Cijena kupovine, €', bought: 'Datum kupovine', amount_need: 'Upišite iznos.', a_conv_now: '{p} posjetilaca rezerviše'
    },
    en: {
      p_today: 'Today', p_month: 'This month', p_prev: 'Last month', p_season: 'Season: {s}', p_half: 'Half a year', p_year: 'Year {y}', p_all: 'All time', p_custom: 'Custom dates', p_from: 'From', p_to: 'To', p_label: 'Period',
      se_winter: 'winter', se_spring: 'spring', se_summer: 'summer', se_autumn: 'autumn', add_inc: 'Add income',
      fin_lead: 'Revenue comes from rides up to today; you enter costs and other income. Compared with the same days last year.',
      l12: 'last 12 months vs the 12 before', nocmp: 'no data for the same period last year', a_avg_m: 'On average {v} a month', a_today0: 'No rides or costs yet today', q_today: 'How is today going?', a_day: 'Average day over the last 30 days: {v}',
      of_oth: 'of which other income {v}', planned: '+ {v} confirmed until the period ends', of_com: 'of which commissions {v}',
      veh_h: 'Vehicles: profit and payback', payback: 'Payback', paid_off: 'paid off', months_left: '~{n} more mo.', pay_none: 'Enter the price in Settings', pay_stuck_s: 'profit does not cover it',
      q_pay: 'When will the cars pay for themselves?', a_pay: '{v} takes longest: {p}, ~{n} more months', a_pay_stuck: '{v} is not earning enough to pay itself off right now', a_pay_all: 'All vehicles are paid off',
      oth_inc: 'Other income', oth_sub: 'not tied to a vehicle', gen_cost: 'General costs', gen_sub: 'accountant, phone, ads, garage', rec_in: 'including fixed payments {s} a month',
      rec_h: 'Fixed payments', rec_add: 'Add payment', rec_lead: 'Accountant, phone, ads, garage. Each month, on their day, they are added to costs automatically.',
      rec_day: 'day {d}', rec_dayl: 'Day of month (1–28)', rec_next: 'next {d}', rec_off: 'paused', rec_tot: 'Total per month', rec_name: 'Name', rec_name_ph: 'E.g. Accountant', rec_nocar: 'Not tied to a vehicle', rec_on: 'Active', rec_need: 'Enter a name.',
      rec_note: 'The cost is added automatically on the chosen day each month. For a payment tied to a vehicle (for example leasing), pick the vehicle.', rec_del_q: 'Delete this payment? Costs already added stay.',
      q_rec: 'What does a month cost with no rides?', a_rec: '{s} in fixed costs, about {n} average rides',
      ch_h: 'Money by month', ch_show: 'Show', ch_all: 'All together', ch_n: 'Number of rides', ch_part: 'month in progress',
      q_ch: 'How are the last 6 months going?', a_ch: '{s}: {v}, {p} on the same months last year', a_ch0: '{s}: {v} in 6 months',
      recent_ops: 'Latest entries', photo: 'Receipt photo', photo_v: 'Receipt',
      i_tour: 'Excursion or hourly hire', i_parcel: 'Parcel delivery', i_damage: 'Damage compensation', i_other: 'Other', inc_nocar: 'Not tied to a vehicle',
      c_repair: 'Repair', c_salary: 'Driver salary', c_acct: 'Accountant', c_rent: 'Garage and parking', c_ads: 'Advertising', c_phone: 'Phone and internet', c_leasing: 'Leasing', c_fees: 'Bank fees',
      purchase: 'Purchase price, €', bought: 'Purchase date', amount_need: 'Enter an amount.', a_conv_now: '{p} of visitors book'
    },
    ru: {
      p_today: 'Сегодня', p_month: 'Этот месяц', p_prev: 'Прошлый месяц', p_season: 'Сезон: {s}', p_half: 'Полгода', p_year: '{y} год', p_all: 'Всё время', p_custom: 'Свои даты', p_from: 'С', p_to: 'По', p_label: 'Период',
      se_winter: 'зима', se_spring: 'весна', se_summer: 'лето', se_autumn: 'осень', add_inc: 'Добавить доход',
      fin_lead: 'Доход считается по поездкам до сегодняшнего дня, расходы и другие доходы вносите вы. Сравнение с теми же днями прошлого года.',
      l12: 'последние 12 мес. к предыдущим 12', nocmp: 'нет данных за тот же период прошлого года', a_avg_m: 'В среднем {v} в месяц', a_today0: 'Сегодня ещё нет поездок и расходов', q_today: 'Как идёт день?', a_day: 'Средний день за последние 30 дней: {v}',
      of_oth: 'из них другие доходы {v}', planned: '+ {v} подтверждено до конца периода', of_com: 'из них комиссии {v}',
      veh_h: 'Машины: прибыль и окупаемость', payback: 'Окупаемость', paid_off: 'окупилась', months_left: 'ещё ~{n} мес.', pay_none: 'Укажите цену в настройках', pay_stuck_s: 'прибыль не покрывает',
      q_pay: 'Когда окупятся машины?', a_pay: 'Дольше всех {v}: {p}, ещё ~{n} мес.', a_pay_stuck: '{v} сейчас не зарабатывает на окупаемость', a_pay_all: 'Все машины окупились',
      oth_inc: 'Другие доходы', oth_sub: 'не привязаны к машине', gen_cost: 'Общие расходы', gen_sub: 'бухгалтер, телефон, реклама, гараж', rec_in: 'из них постоянные платежи {s} в месяц',
      rec_h: 'Постоянные платежи', rec_add: 'Добавить платёж', rec_lead: 'Бухгалтер, телефон, реклама, гараж. Каждый месяц в свой день они сами попадают в расходы.',
      rec_day: '{d} числа', rec_dayl: 'День месяца (1–28)', rec_next: 'следующий {d}', rec_off: 'на паузе', rec_tot: 'Итого в месяц', rec_name: 'Название', rec_name_ph: 'Например, бухгалтер', rec_nocar: 'Не к машине', rec_on: 'Активен', rec_need: 'Укажите название.',
      rec_note: 'Расход записывается сам в выбранный день каждого месяца. Для платежа по машине (например, лизинг) выберите машину.', rec_del_q: 'Удалить платёж? Уже записанные расходы останутся.',
      q_rec: 'Сколько стоит месяц без поездок?', a_rec: '{s} постоянных расходов, это ~{n} средних поездок',
      ch_h: 'Финансы по месяцам', ch_show: 'Что показать', ch_all: 'Всё вместе', ch_n: 'Количество поездок', ch_part: 'месяц идёт',
      q_ch: 'Как идут последние 6 месяцев?', a_ch: '{s}: {v}, {p} к тем же месяцам прошлого года', a_ch0: '{s}: {v} за 6 месяцев',
      recent_ops: 'Последние операции', photo: 'Фото чека', photo_v: 'Чек',
      i_tour: 'Экскурсия или почасовая аренда', i_parcel: 'Доставка посылки', i_damage: 'Возмещение ущерба', i_other: 'Прочее', inc_nocar: 'Не к машине',
      c_repair: 'Ремонт', c_salary: 'Зарплата водителя', c_acct: 'Бухгалтер', c_rent: 'Гараж и парковка', c_ads: 'Реклама', c_phone: 'Телефон и интернет', c_leasing: 'Лизинг', c_fees: 'Комиссия банка',
      purchase: 'Цена покупки, €', bought: 'Дата покупки', amount_need: 'Укажите сумму.', a_conv_now: 'Бронируют {p} посетителей'
    }
  };
  Object.keys(IF).forEach(function (l) { Object.keys(IF[l]).forEach(function (k) { I[l][k] = IF[l][k]; }); });
  var IV = {
    me: {
      veh: 'Vozila', r_up: 'Predstojeće', r_past: 'Prethodne', edit_v: 'Uredi podatke',
      sec_main: 'Glavno', sec_fleet: 'Vozni park', sec_site: 'Sajt', menu: 'Meni', close_menu: 'Zatvori meni', collapse: 'Skupi meni', expand: 'Proširi meni', veh_list: 'Vozila u meniju',
      search_go: 'Traži rezervaciju', acct: 'Demo nalog',
      fleet_lead: 'Otvorite vozilo da vidite njegove podatke i analitiku samo za njega.', back_veh: 'Sva vozila', v_new: 'Novo vozilo', v_edit: 'Podaci o vozilu',
      v_add_ph: 'Dodaj fotografiju', v_ch_ph: 'Promijeni fotografiju', v_rm_ph: 'Ukloni fotografiju', no_photo: 'Još nema fotografije',
      seats: 'Broj mjesta', v_year: 'Godište', fuel_t: 'Gorivo', f_diesel: 'Dizel', f_petrol: 'Benzin', f_hybrid: 'Hibrid', f_ev: 'Struja',
      reg: 'Registracija važi do', ins: 'Osiguranje važi do', svc: 'Sljedeći servis', w_reg: 'Registracija', w_ins: 'Osiguranje', w_svc: 'Servis',
      docs_h: 'Dokumenti i servis', q_docs: 'Da li je sve u roku?', a_docs_ok: 'Sve u roku. Najbliže: {w} za {n} {d}', a_docs_soon: '{w}: još {n} {d}',
      a_docs_late: '{w}: rok je prošao prije {n} {d}', a_docs_none: 'Upišite datume registracije, osiguranja i servisa', d_left: 'još {n} {d}', d_late: 'kasni {n} {d}',
      km_l: 'Pređeno', perkm: 'Zarada po km', busy: 'Dani sa vožnjama',
      q_perkm: 'Zarađuje li kao ostala vozila?', a_perkm_up: '{p} više po km od prosjeka vozila ({f})', a_perkm_down: '{p} manje po km od prosjeka vozila ({f})', a_perkm_eq: 'Kao prosjek vozila ({f})',
      q_busy: 'Koliko je vozilo zauzeto?', a_busy: 'Prosjek vozila: {f}', q_km: 'Koliko je prešlo?', a_km: '{v} km po vožnji u prosjeku',
      cost_by: 'Troškovi po vrsti', q_vck: 'Gdje odlazi novac?', a_vck: 'Najviše: {k}, {p} troškova', a_vck0: 'Nema troškova u ovom periodu',
      top_r: 'Najčešće rute', q_vr: 'Gdje najviše vozi?', a_vr: '{r}: {p} vožnji, {v}',
      pay_h: 'Otplata vozila', pay_txt: 'Kupljeno {d} za {p}. Do sada zaradilo {e}.', pay_none: 'Upišite cijenu kupovine u podacima vozila',
      q_pay1: 'Kada će se vozilo otplatiti?', a_pay1: '{p} otplaćeno, još ~{n} mj.', a_pay1_done: 'Vozilo je otplaćeno', a_pay1_stuck: 'Trenutno ne zarađuje dovoljno za otplatu',
      rides_v: 'Vožnje ovog vozila', del_veh: 'Obriši vozilo', del_veh_q: 'Obrisati ovo vozilo? Vožnje i troškovi ostaju, ali bez vozila.', v_name: 'Naziv vozila',
      fleet_q: 'Koje vozilo traži pažnju?', a_fleet_ok: 'Sva dokumenta i servisi su u roku'
    },
    en: {
      veh: 'Vehicles', r_up: 'Upcoming', r_past: 'Past', edit_v: 'Edit details',
      sec_main: 'Main', sec_fleet: 'Fleet', sec_site: 'Website', menu: 'Menu', close_menu: 'Close menu', collapse: 'Collapse menu', expand: 'Expand menu', veh_list: 'Vehicles in the menu',
      search_go: 'Find a booking', acct: 'Demo account',
      fleet_lead: 'Open a vehicle to see its details and analytics for that car only.', back_veh: 'All vehicles', v_new: 'New vehicle', v_edit: 'Vehicle details',
      v_add_ph: 'Add a photo', v_ch_ph: 'Change photo', v_rm_ph: 'Remove photo', no_photo: 'No photo yet',
      seats: 'Seats', v_year: 'Year', fuel_t: 'Fuel', f_diesel: 'Diesel', f_petrol: 'Petrol', f_hybrid: 'Hybrid', f_ev: 'Electric',
      reg: 'Registration valid until', ins: 'Insurance valid until', svc: 'Next service', w_reg: 'Registration', w_ins: 'Insurance', w_svc: 'Service',
      docs_h: 'Documents and service', q_docs: 'Is everything up to date?', a_docs_ok: 'All up to date. Next: {w} in {n} {d}', a_docs_soon: '{w}: {n} {d} left',
      a_docs_late: '{w}: overdue by {n} {d}', a_docs_none: 'Add registration, insurance and service dates', d_left: '{n} {d} left', d_late: '{n} {d} overdue',
      km_l: 'Distance', perkm: 'Profit per km', busy: 'Days with rides',
      q_perkm: 'Does it earn like the other cars?', a_perkm_up: '{p} more per km than the fleet average ({f})', a_perkm_down: '{p} less per km than the fleet average ({f})', a_perkm_eq: 'Same as the fleet average ({f})',
      q_busy: 'How busy is it?', a_busy: 'Fleet average: {f}', q_km: 'How far did it go?', a_km: '{v} km per ride on average',
      cost_by: 'Costs by type', q_vck: 'Where does the money go?', a_vck: 'Mostly {k}: {p} of costs', a_vck0: 'No costs in this period',
      top_r: 'Top routes', q_vr: 'Where does it drive most?', a_vr: '{r}: {p} of rides, {v}',
      pay_h: 'Payback', pay_txt: 'Bought {d} for {p}. Earned so far: {e}.', pay_none: 'Enter the purchase price in the vehicle details',
      q_pay1: 'When will it pay for itself?', a_pay1: '{p} paid off, ~{n} more months', a_pay1_done: 'Paid off', a_pay1_stuck: 'Not earning enough to pay itself off right now',
      rides_v: 'This vehicle’s rides', del_veh: 'Delete vehicle', del_veh_q: 'Delete this vehicle? Rides and costs stay, without a vehicle.', v_name: 'Vehicle name',
      fleet_q: 'Which car needs attention?', a_fleet_ok: 'All documents and services are up to date'
    },
    ru: {
      veh: 'Машины', r_up: 'Предстоящие', r_past: 'Прошедшие', edit_v: 'Изменить данные',
      sec_main: 'Главное', sec_fleet: 'Автопарк', sec_site: 'Сайт', menu: 'Меню', close_menu: 'Закрыть меню', collapse: 'Свернуть меню', expand: 'Развернуть меню', veh_list: 'Машины в меню',
      search_go: 'Найти бронь', acct: 'Демо-аккаунт',
      fleet_lead: 'Откройте машину, чтобы увидеть её данные и аналитику только по ней.', back_veh: 'Все машины', v_new: 'Новая машина', v_edit: 'Данные машины',
      v_add_ph: 'Добавить фото', v_ch_ph: 'Сменить фото', v_rm_ph: 'Убрать фото', no_photo: 'Фото пока нет',
      seats: 'Мест', v_year: 'Год выпуска', fuel_t: 'Топливо', f_diesel: 'Дизель', f_petrol: 'Бензин', f_hybrid: 'Гибрид', f_ev: 'Электро',
      reg: 'Регистрация до', ins: 'Страховка до', svc: 'Следующее ТО', w_reg: 'Регистрация', w_ins: 'Страховка', w_svc: 'ТО',
      docs_h: 'Документы и ТО', q_docs: 'Всё ли в сроке?', a_docs_ok: 'Всё в сроке. Ближайшее: {w} через {n} {d}', a_docs_soon: '{w}: осталось {n} {d}',
      a_docs_late: '{w}: просрочено на {n} {d}', a_docs_none: 'Укажите даты регистрации, страховки и ТО', d_left: 'осталось {n} {d}', d_late: 'просрочено на {n} {d}',
      km_l: 'Пробег', perkm: 'Прибыль на км', busy: 'Дни с поездками',
      q_perkm: 'Зарабатывает ли как остальные?', a_perkm_up: 'На {p} больше на км, чем в среднем по парку ({f})', a_perkm_down: 'На {p} меньше на км, чем в среднем по парку ({f})', a_perkm_eq: 'Как в среднем по парку ({f})',
      q_busy: 'Насколько загружена?', a_busy: 'В среднем по парку: {f}', q_km: 'Сколько проехала?', a_km: '{v} км на поездку в среднем',
      cost_by: 'Расходы по видам', q_vck: 'Куда уходят деньги?', a_vck: 'Больше всего: {k}, {p} расходов', a_vck0: 'Расходов за период нет',
      top_r: 'Частые маршруты', q_vr: 'Куда ездит чаще всего?', a_vr: '{r}: {p} поездок, {v}',
      pay_h: 'Окупаемость', pay_txt: 'Куплена {d} за {p}. Заработала на сегодня: {e}.', pay_none: 'Укажите цену покупки в данных машины',
      q_pay1: 'Когда окупится?', a_pay1: 'Окупилось {p}, ещё ~{n} мес.', a_pay1_done: 'Машина окупилась', a_pay1_stuck: 'Сейчас не зарабатывает на окупаемость',
      rides_v: 'Поездки этой машины', del_veh: 'Удалить машину', del_veh_q: 'Удалить машину? Поездки и расходы останутся, без машины.', v_name: 'Название машины',
      fleet_q: 'Какой машине нужно внимание?', a_fleet_ok: 'Все документы и ТО в сроке'
    }
  };
  Object.keys(IV).forEach(function (l) { Object.keys(IV[l]).forEach(function (k) { I[l][k] = IV[l][k]; }); });
  var LOC = { me: 'sr-Latn-ME', en: 'en-GB', ru: 'ru-RU' };
  var TABS = ['ov', 'bk', 'pr', 'an', 'veh', 'cs', 'md', 'st'];
  var STATUSES = ['new', 'ok', 'done', 'cancel'];
  var KINDS = ['fuel', 'toll', 'service', 'repair', 'wash', 'insurance', 'salary', 'acct', 'rent', 'ads', 'phone', 'leasing', 'fees', 'other'];
  var SRC = ['google', 'ads', 'maps', 'partner', 'ref', 'repeat', 'direct'];

  function tr(k) { return (I[L] && I[L][k]) || I.en[k] || k; }
  function num(v) { return Math.round(v).toLocaleString(LOC[L]); }
  function eur(v) { return L === 'en' ? '€' + num(v) : num(v) + ' €'; }
  function pct(v) { return (Math.round(v * 1000) / 10).toLocaleString(LOC[L]) + (L === 'en' ? '%' : '\u00a0%'); }
  function eur2(v) { var x = v.toLocaleString(LOC[L], { minimumFractionDigits: 2, maximumFractionDigits: 2 }); return L === 'en' ? '€' + x : x + '\u00a0€'; }
  function tf(k, o) { return tr(k).replace(/\{(\w+)\}/g, function (m, x) { return o[x] !== undefined ? o[x] : m; }); }
  function sgn(v) { var x = Math.round(v * 100); return (x > 0 ? '+' : x < 0 ? '\u2212' : '') + Math.abs(x) + (L === 'en' ? '%' : '\u00a0%'); }
  function apct(v) { return Math.abs(Math.round(v * 100)) + (L === 'en' ? '%' : '\u00a0%'); }
  function rel(c, p) { return p ? (c - p) / p : (c ? 1 : 0); }
  function shiftY(x) { return (+x.slice(0, 4) - 1) + x.slice(4); }
  function rideUnit(n) {
    var a = n % 10, b = n % 100;
    if (L === 'en') return n === 1 ? 'ride' : 'rides';
    if (L === 'ru') return a === 1 && b !== 11 ? 'поездку' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'поездки' : 'поездок';
    return a === 1 && b !== 11 ? 'vožnja' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'vožnje' : 'vožnji';
  }
  function dayUnit(n) {
    if (L === 'en') return n === 1 ? 'day' : 'days';
    if (L === 'ru') { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'день' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'дня' : 'дней'; }
    return n % 10 === 1 && n % 100 !== 11 ? 'dan' : 'dana';
  }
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
    var id = input.id || ('f' + Math.random().toString(36).slice(2, 8));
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
    var hasP = data.some(function (d) { return d.prev !== undefined; });
    var max = Math.max.apply(null, data.map(function (d) { return Math.max(d.v, d.prev || 0); }).concat([1]));
    var mi = data.reduce(function (m, d, i) { return d.v > data[m].v ? i : m; }, 0);
    var pl = function (d) { return hasP ? ' · ' + tr('leg_prev') + ': ' + fmt(d.prev || 0) : ''; };
    var wrap = h('div', { class: 'vb', role: 'img', 'aria-label': data.map(function (d) { return d.full + ': ' + fmt(d.v) + pl(d); }).join('; ') });
    data.forEach(function (d, i) {
      wrap.appendChild(h('div', { class: 'vb-c' + (i === mi ? ' max' : '') + (d.part ? ' part' : ''), tabindex: '0' }, [
        h('span', { class: 'vb-tip', text: d.full + ': ' + fmt(d.v) + pl(d) }),
        i === mi ? h('span', { class: 'vb-v', 'aria-hidden': 'true', text: fmt(d.v) }) : null,
        h('span', { class: 'vb-t' }, [h('span', { class: 'vb-b', style: 'height:' + Math.max(d.v / max * 100, d.v ? 1.5 : 0) + '%' }),
          hasP && d.prev ? h('span', { class: 'vb-p', style: 'bottom:' + (d.prev / max * 100) + '%' }) : null]),
        h('span', { class: 'vb-l', text: d.label })
      ]));
    });
    if (!hasP) return wrap;
    return h('div', null, [wrap, h('div', { class: 'lg', 'aria-hidden': 'true' }, [h('span', { class: 'lg-now', text: tr('leg_now') }), h('span', { class: 'lg-prev', text: tr('leg_prev') })])]);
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
    main = null; app.className = '';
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
    return h('span', { class: 'brand', translate: 'no' }, [h('span', { class: 'mark', 'aria-hidden': 'true' }), h('span', { class: 'bt' }, ['Taxi Podgorica', h('small', { text: tr('admin') })])]);
  }
  function langs() {
    return h('div', { class: 'langs', role: 'group', 'aria-label': tr('lang') }, ['me', 'en', 'ru'].map(function (x) {
      return h('button', { type: 'button', 'aria-pressed': x === L ? 'true' : 'false', 'data-tip': x.toUpperCase(), text: x.toUpperCase(), onclick: function () {
        L = x; pref.lang = x; savePref();
        start();
      } });
    }));
  }

  var ICO = {
    ov: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    bk: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>',
    pr: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10.5h.01M12 10.5h.01M16 10.5h.01M8 14.5h.01M12 14.5h.01M16 14.5h.01M8 18.5h.01M12 18.5h4"/>',
    an: '<path d="M3 3v18h18"/><path d="m7 15 4-5 4 3 5-7"/>',
    veh: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
    cs: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8M12 17.5v-11"/>',
    md: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
    st: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    panel: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    ext: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    cam: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>'
  };
  function ico(n) {
    var s = h('span', { class: 'ico', 'aria-hidden': 'true' });
    s.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + (ICO[n] || '') + '</svg>';
    return s;
  }
  function savePref() { try { localStorage.setItem('tp-admin', JSON.stringify(pref)); } catch (e) {} }
  function newCount() { var t = today(); return S.bookings.filter(function (b) { return b.status === 'new' && b.date >= t; }).length; }
  function vdot(v) { var i = S.vehicles.indexOf(v); return h('i', { class: 'dot cs' + ((i < 0 ? 0 : i) % 4), 'aria-hidden': 'true' }); }

  var main, navEl, sideEl, menuBtn, wrapEl, topEl, tipEl, lastFocus, VF = '';
  var NAV = [['sec_main', ['ov', 'bk', 'pr', 'an']], ['sec_fleet', ['veh', 'cs']], ['sec_site', ['md', 'st']]];
  var mq = window.matchMedia('(max-width: 899px)');
  function navItem(k) {
    var a = h('a', { class: 'nv', href: '#' + k, 'data-k': k, 'data-tip': tr(k) }, [ico(k), h('span', { class: 'nv-t', text: tr(k) })]);
    if (k === 'bk') a.appendChild(h('span', { class: 'nv-b', hidden: true }));
    if (k !== 'veh') return h('li', null, [a]);
    var open = pref.vopen !== false;
    var sub = h('ul', { class: 'nv-sub', id: 'nv-sub', hidden: !open }, S.vehicles.map(function (v) {
      return h('li', null, [h('a', { class: 'nv-s', href: '#veh/' + v.id, 'data-v': v.id }, [vdot(v), h('span', { text: v.name || tr('not_set') })])]);
    }));
    var tg = h('button', { class: 'ib nv-tg', type: 'button', 'aria-expanded': String(open), 'aria-controls': 'nv-sub', 'aria-label': tr('veh_list') }, [ico('down')]);
    tg.addEventListener('click', function () { var o = sub.hidden; sub.hidden = !o; tg.setAttribute('aria-expanded', String(o)); pref.vopen = o; savePref(); });
    return h('li', { class: 'nv-grp' }, [h('div', { class: 'nv-row' }, [a, tg]), sub]);
  }
  function paintBadge() {
    var b = navEl && navEl.querySelector('.nv-b'); if (!b) return;
    var n = newCount(); b.hidden = !n; b.textContent = '';
    if (n) { b.appendChild(document.createTextNode(String(n))); b.appendChild(h('span', { class: 'sr', text: ' ' + tr('k_new').toLowerCase() })); }
  }
  function shell() {
    document.documentElement.lang = tr('html');
    app.textContent = '';
    app.className = 'app' + (pref.mini ? ' mini' : '');
    var siteLang = L === 'en' ? 'en' : L;
    var q = h('input', { type: 'search', placeholder: tr('search_ph'), 'aria-label': tr('search_go'), enterkeyhint: 'search', value: bkState.q });
    var search = h('form', { class: 'sb-q', role: 'search', onsubmit: function (ev) {
      ev.preventDefault(); bkState.q = q.value.trim(); if (bkState.q) { bkState.per = 'all'; bkState.st = ''; }
      if (location.hash === '#bk') route(); else location.hash = '#bk';
    } }, [ico('search'), q]);
    navEl = h('nav', { class: 'sb-nav', 'aria-label': tr('admin') }, NAV.map(function (g, i) {
      return h('div', { class: 'sb-sec' }, [h('p', { class: 'sb-l', id: 'sbl' + i, text: tr(g[0]) }), h('ul', { 'aria-labelledby': 'sbl' + i }, g[1].map(navItem))]);
    }));
    var col = h('button', { class: 'ib sb-col', type: 'button' }, [ico('panel')]);
    var colTxt = function () { var t = tr(pref.mini ? 'expand' : 'collapse'); col.setAttribute('aria-label', t); col.setAttribute('data-tip', t); };
    col.addEventListener('click', function () { pref.mini = !pref.mini; savePref(); app.classList.toggle('mini', pref.mini); colTxt(); tipOff(); });
    colTxt();
    var user = h('div', { class: 'sb-user' }, [h('span', { class: 'av', 'aria-hidden': 'true', text: 'TP' }),
      h('span', { class: 'sb-u' }, [h('b', { text: tr('acct') }), h('small', { text: 'demo@taxipodgorica.me' })]),
      h('button', { class: 'ib', type: 'button', 'aria-label': tr('logout'), 'data-tip': tr('logout'), onclick: function () { try { sessionStorage.removeItem('tp-admin-in'); } catch (e) {} login(); } }, [ico('out')])]);
    sideEl = h('aside', { class: 'sb', id: 'sb', 'aria-label': tr('menu') }, [
      h('div', { class: 'sb-h' }, [h('a', { class: 'sb-brand', href: '#ov', 'data-tip': 'Taxi Podgorica' }, [brand()]), col,
        h('button', { class: 'ib sb-x', type: 'button', 'aria-label': tr('close_menu'), onclick: function () { closeNav(); } }, [ico('x')])]),
      search, navEl,
      h('div', { class: 'sb-f' }, [h('a', { class: 'nv', href: B.site[siteLang], target: '_blank', rel: 'noopener', 'data-tip': tr('site') }, [ico('ext'), h('span', { class: 'nv-t', text: tr('site') })]), langs(), user])
    ]);
    tipEl = h('div', { class: 'tip', 'aria-hidden': 'true', hidden: true });
    sideEl.addEventListener('mouseover', tipOn); sideEl.addEventListener('focusin', tipOn);
    sideEl.addEventListener('mouseout', tipOff); sideEl.addEventListener('focusout', tipOff);
    sideEl.addEventListener('scroll', tipOff, { passive: true });
    menuBtn = h('button', { class: 'ib', type: 'button', 'aria-label': tr('menu'), 'aria-controls': 'sb', 'aria-expanded': 'false', onclick: openNav }, [ico('menu')]);
    topEl = h('header', { class: 'tb' }, [menuBtn, h('a', { class: 'sb-brand', href: '#ov' }, [brand()])]);
    main = h('main', { class: 'main', id: 'main', tabindex: '-1' });
    wrapEl = h('div', { class: 'wrap' }, [h('p', { class: 'demo-note', text: tr('demo') }), main]);
    [topEl, sideEl, h('div', { class: 'scrim', onclick: function () { closeNav(); } }), wrapEl, tipEl].forEach(function (x) { app.appendChild(x); });
    route();
  }
  function tipOn(ev) {
    var t = ev.target.closest ? ev.target.closest('[data-tip]') : null;
    if (!t || !app.classList.contains('mini') || mq.matches) return;
    var r = t.getBoundingClientRect();
    tipEl.textContent = t.getAttribute('data-tip'); tipEl.style.top = Math.round(r.top + r.height / 2) + 'px'; tipEl.style.left = Math.round(r.right + 12) + 'px'; tipEl.hidden = false;
  }
  function tipOff() { if (tipEl) tipEl.hidden = true; }
  function openNav() {
    lastFocus = document.activeElement; app.classList.add('nav-open'); menuBtn.setAttribute('aria-expanded', 'true');
    wrapEl.inert = true; topEl.inert = true;
    var x = sideEl.querySelector('.sb-x'); if (x) setTimeout(function () { x.focus(); }, 30);
  }
  function closeNav(back) {
    if (!app.classList.contains('nav-open')) return;
    app.classList.remove('nav-open'); menuBtn.setAttribute('aria-expanded', 'false'); wrapEl.inert = false; topEl.inert = false;
    if (back !== false && lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && app.classList.contains('nav-open')) closeNav(); });
  var mqOff = function () { if (!mq.matches) closeNav(false); };
  if (mq.addEventListener) mq.addEventListener('change', mqOff); else if (mq.addListener) mq.addListener(mqOff);
  function route() {
    if (!main) return;
    var p = (location.hash || '#ov').slice(1).split('/'), k = p[0], sub = p[1] || '';
    if (TABS.indexOf(k) < 0) { k = 'ov'; sub = ''; }
    var v = k === 'veh' && sub ? S.vehicles.filter(function (x) { return x.id === sub; })[0] : null;
    VF = v ? v.id : '';
    [].forEach.call(navEl.querySelectorAll('a[data-k]'), function (a) {
      if (a.dataset.k === k && !v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      a.classList.toggle('in', a.dataset.k === k && !!v);
    });
    [].forEach.call(navEl.querySelectorAll('a[data-v]'), function (a) { if (v && a.dataset.v === v.id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    paintBadge(); closeNav(false); tipOff();
    main.textContent = '';
    if (!v) main.appendChild(h('h1', { class: 'pg-h', text: tr(k) }));
    VIEWS[k](v);
  }
  window.addEventListener('hashchange', function () { route(); if (main) { main.focus({ preventScroll: true }); window.scrollTo(0, 0); } });

  function dl(c, p, upGood) {
    if (!p) return null;
    var r = rel(c, p), x = Math.round(r * 100), good = x === 0 ? '' : (x > 0) === (upGood !== false) ? ' good' : ' bad';
    return h('span', { class: 'dl' + good, text: (x > 0 ? '▲ ' : x < 0 ? '▼ ' : '') + sgn(r) });
  }
  function qa(q, a, tone, lead) {
    tone = tone || 'info';
    return h('div', { class: 'qa qa-' + tone + (lead ? ' lead' : '') }, [
      h('span', { class: 'qa-q', text: q }),
      h('span', { class: 'qa-a' }, [h('span', { class: 'qa-i', 'aria-hidden': 'true', text: { good: '✓', warn: '!', bad: '!', info: '' }[tone] }), h('span', { text: a })])
    ]);
  }
  function kpis(list) {
    return h('div', { class: 'kpis' }, list.map(function (x) {
      if (Array.isArray(x)) x = { l: x[0], v: x[1] };
      return h('div', { class: 'kpi' }, [
        h('span', { class: 'kpi-l', text: x.l }), h('span', { class: 'kpi-v', text: x.v }),
        x.bar !== undefined ? h('span', { class: 'kpi-bar', 'aria-hidden': 'true' }, [h('span', { style: 'width:' + Math.min(100, Math.max(0, x.bar * 100)) + '%' })]) : null,
        x.ctx ? h('span', { class: 'kpi-c' }, x.ctx.filter(Boolean).map(function (c) { return typeof c === 'string' ? h('span', { text: c }) : c; })) : null,
        x.q ? qa(x.q, x.a, x.tone) : null
      ]);
    }));
  }
  function monthSeries(keys, fn, pfn) {
    var cur = ym(today());
    return keys.map(function (k) {
      return { k: k, label: mshort(k), full: mlong(k), mname: new Date(k + '-01T00:00').toLocaleDateString(LOC[L], { month: 'long' }), v: fn(k), prev: pfn ? pfn(shiftY(k)) : undefined, part: k === cur };
    });
  }
  function upto(t, k) { return function (b) { return live(b) && ym(b.date) === k && b.date <= t; }; }
  function comOf(list) { return list.reduce(function (s, b) { return s + (b.commission || 0); }, 0); }
  function sumC(list) { return list.reduce(function (s, c) { return s + c.amount; }, 0); }
  function dayLabel(b) { return (b.date === today() ? tr('today') : b.date === addDays(today(), 1) ? tr('tomorrow') : fdate(b.date, { weekday: 'short', day: 'numeric', month: 'short' })) + ' ' + b.time; }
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
    var t0 = today(), lyT = shiftY(t0), m = ym(t0), lm = ym(lyT);
    var mine = S.bookings.filter(upto(t0, m)), ly = S.bookings.filter(upto(lyT, lm)), lyFull = S.bookings.filter(function (b) { return live(b) && ym(b.date) === lm; });
    var rev = revOf(mine), lyRev = revOf(ly), lyFullRev = revOf(lyFull);
    var avg = mine.length ? rev / mine.length : 0, lyAvg = ly.length ? lyRev / ly.length : 0;
    var pending = S.bookings.filter(function (b) { return b.status === 'new'; }).sort(byDate), p1 = pending[0];
    var left = new Date(+t0.slice(0, 4), +t0.slice(5, 7), 0).getDate() - +t0.slice(8);
    var dn = mine.length - ly.length, rr = rel(rev, lyRev), da = Math.round(avg - lyAvg);
    main.appendChild(kpis([
      { l: tr('k_rides'), v: num(mine.length), ctx: [dl(mine.length, ly.length), tf('ly_same', { v: num(ly.length) })], q: tr('q_rides_m'),
        a: dn > 0 ? tf('a_more', { n: num(dn), p: sgn(rel(mine.length, ly.length)) }) : dn < 0 ? tf('a_less', { n: num(-dn), p: sgn(rel(mine.length, ly.length)) }) : tr('a_same'), tone: dn >= 0 ? 'good' : 'warn' },
      { l: tr('k_rev'), v: eur(rev), bar: lyFullRev ? rev / lyFullRev : undefined, ctx: [tf('of_ly_month', { p: apct(lyFullRev ? rev / lyFullRev : 0), v: eur(lyFullRev) }), left > 0 ? tf('days_left', { n: left, u: dayUnit(left) }) : null], q: tr('q_rev_m'),
        a: rr >= 0 ? tf('a_ahead', { p: apct(rr) }) : tf('a_behind', { p: apct(rr) }), tone: rr >= 0 ? 'good' : 'warn' },
      { l: tr('k_avg'), v: eur(avg), ctx: [dl(avg, lyAvg), tf('ly_same', { v: eur(lyAvg) })], q: tr('q_avg'),
        a: da > 0 ? tf('a_avg_up', { d: eur(da) }) : da < 0 ? tf('a_avg_down', { d: eur(-da) }) : tr('a_same'), tone: da >= 0 ? 'good' : 'warn' },
      { l: tr('k_new'), v: num(pending.length), ctx: p1 ? [tf('first', { w: dayLabel(p1) })] : null, q: tr('q_pend'),
        a: pending.length ? tf('a_pend', { n: num(pending.length) }) : tr('a_pend_none'), tone: pending.length ? (p1.date <= addDays(t0, 1) ? 'bad' : 'warn') : 'good' }
    ]));
    var t7 = addDays(t0, 7);
    var next = S.bookings.filter(function (b) { return b.date >= t0 && b.date <= t7 && b.status === 'ok'; }).sort(byDate);
    var grid = h('div', { class: 'grid2' }, [
      card(tr('to_confirm'), [pending.length ? h('ul', { class: 'rides' }, pending.slice(0, 8).map(rideRow)) : h('p', { class: 'muted', text: tr('none') })]),
      card(tr('next'), [next.length ? h('ul', { class: 'rides' }, next.slice(0, 10).map(rideRow)) : h('p', { class: 'muted', text: tr('none') })])
    ]);
    main.appendChild(grid);
    var keys = months(12), revM = function (k) { return revOf(S.bookings.filter(upto(t0, k))); };
    var series = monthSeries(keys, revM, revM), pk = keys.map(shiftY);
    var c12 = series.reduce(function (x, d) { return x + d.v; }, 0), p12 = revOf(S.bookings.filter(function (b) { return live(b) && pk.indexOf(ym(b.date)) >= 0 && b.date <= lyT; })), yr = rel(c12, p12);
    main.appendChild(card(tr('rev_months'), [qa(tr('q_year'), tf(yr >= 0 ? 'a_year_up' : 'a_year_down', { p: sgn(yr) }), yr >= 0 ? 'good' : 'warn', true), vbars(series, eur),
      details([tr('period'), tr('revenue'), tr('leg_prev')], series.map(function (d) { return [d.full, eur(d.v), eur(d.prev)]; }))]));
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

  var CARS = ['sedan', 'minivan', 'minibus', 'bus'], RANGE = { sedan: '1–4', minivan: '5–8', minibus: '9–19', bus: '20–52' }, AIR = B.air || ['TGD', 'TIV'];
  function durTxt(m) { var hh = Math.floor(m / 60), mm = m % 60; return (hh ? hh + ' ' + tr('hr') + (mm ? ' ' : '') : '') + (mm || !hh ? mm + ' ' + tr('min') : ''); }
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
      car: sel(CARS.map(function (c) { return [c, tr(c) + ' ' + RANGE[c]]; }), x.car), pax: h('input', { type: 'number', min: '1', max: '60', value: x.pax }),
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
    var flF;
    var autoPrice = function () {
      var q = TPS.quote(S, f.from.value, f.to.value, f.car.value);
      if (q) f.price.value = q.price * (f.ret.checked ? 2 : 1);
    };
    var airF = function () { if (flF) flF.hidden = AIR.indexOf(f.from.value) < 0 && !f.flight.value; };
    f.pax.addEventListener('change', function () { f.car.value = TPS.carOf(+f.pax.value || 1); autoPrice(); });
    ['from', 'to', 'car', 'ret'].forEach(function (k) { f[k].addEventListener('change', autoPrice); });
    f.from.addEventListener('change', airF);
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
        field(tr('car'), f.car), field(tr('pax'), f.pax), flF = field(tr('flight'), f.flight), field(tr('price') + ' €', f.price),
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
    airF();
    dlg.showModal();
    if (isNew) autoPrice();
  }

  var cq = { a: 'niksic', b: 'herceg-novi', car: 'sedan', ret: false };
  function calcCard() {
    var opts = placeOpts().filter(function (o) { return o[0] !== 'other'; });
    var A = sel(opts, cq.a), Z = sel(opts, cq.b), C = sel(CARS.map(function (c) { return [c, tr(c) + ' ' + RANGE[c]]; }), cq.car);
    var R = h('input', { type: 'checkbox', checked: cq.ret });
    var big = h('p', { class: 'calc-p' }), meta = h('p', { class: 'calc-m' }), how = h('p', { class: 'calc-how' });
    var addB = h('button', { class: 'btn btn-sm', type: 'button', text: tr('c_add') });
    var last = null;
    function upd() {
      cq = { a: A.value, b: Z.value, car: C.value, ret: R.checked };
      var q = TPS.quote(S, cq.a, cq.b, cq.car), m = cq.ret ? 2 : 1;
      last = q; addB.hidden = true;
      if (!q) { big.textContent = '–'; meta.textContent = ''; how.textContent = tr('c_same'); return; }
      big.textContent = eur(q.price * m);
      meta.textContent = '≈ ' + q.km + ' ' + tr('km') + ' · ' + durTxt(q.min) + (m > 1 ? ' · ' + tr('ret').toLowerCase() + ' ×2' : '');
      if (q.fixed) { how.textContent = tr('c_fixed'); return; }
      var rounded = Math.round(q.raw / q.round) * q.round;
      how.textContent = tr('c_tar').replace('{b}', eur(q.base)).replace('{km}', q.km).replace('{k}', eur2(q.perKm)).replace('{raw}', eur2(q.raw)) + ', ' +
        (rounded < q.minP ? tr('c_min') : tr('c_rnd')).replace('{p}', eur(q.price)) + '.' + (q.est ? ' ' + tr('c_est') : '');
      addB.hidden = !(S.routes[cq.a] || S.routes[cq.b]) || (cq.car !== 'sedan' && cq.car !== 'minivan');
    }
    addB.addEventListener('click', function () {
      if (!last) return;
      var ap = S.routes[cq.a] ? cq.a : cq.b, other = ap === cq.a ? cq.b : cq.a, list = S.routes[ap];
      var ps = TPS.quote(S, ap, other, 'sedan'), pm = TPS.quote(S, ap, other, 'minivan');
      var r = list.find(function (y) { return y[0] === other; });
      if (r) { r[1] = r[1] || ps.price; r[2] = r[2] || pm.price; r[3] = r[3] || last.km; r[4] = r[4] || last.min; r[5] = 1; }
      else list.push([other, ps.price, pm.price, last.km, last.min, 1]);
      prAir = ap; save(tr('c_added')); route();
    });
    [A, Z, C, R].forEach(function (x) { x.addEventListener('change', upd); });
    upd();
    return { upd: upd, el: card(tr('calc_h'), [
      h('p', { class: 'muted', text: tr('calc_p') }),
      h('div', { class: 'calc-f' }, [field(tr('from'), A), field(tr('to'), Z), field(tr('car'), C), h('label', { class: 'chk' }, [R, tr('ret')])]),
      h('div', { class: 'calc-r', 'aria-live': 'polite' }, [big, meta, how, addB])
    ], 'calc') };
  }
  function tarCard(onCh) {
    var T = S.tariff, timer, cols = ['t_start', 't_km', 't_min'];
    var rows = CARS.map(function (c) {
      return h('tr', null, [h('th', { scope: 'row', text: tr(c) + ' ' + RANGE[c] })].concat(cols.map(function (k, i) {
        return h('td', { 'data-l': tr(k) }, [h('input', { type: 'number', min: '0', step: i === 1 ? '0.05' : '1', inputmode: 'decimal', value: T[c][i], 'aria-label': tr(c) + ', ' + tr(k), oninput: function (ev) {
          T[c][i] = Math.max(0, +ev.target.value || 0); onCh(); clearTimeout(timer); timer = setTimeout(function () { save(); }, 400);
        } })]);
      })));
    });
    var rd = sel([['1', '1 €'], ['5', '5 €'], ['10', '10 €']], T.round);
    rd.addEventListener('change', function () { T.round = +rd.value; onCh(); save(); });
    return card(tr('tar_h'), [
      h('p', { class: 'muted', text: tr('tar_p') }),
      h('div', { class: 'tw' }, [h('table', { class: 'tbl tbl-tar' }, [
        h('thead', null, [h('tr', null, [tr('car'), tr('t_start'), tr('t_km'), tr('t_min')].map(function (x) { return h('th', { scope: 'col', text: x }); }))]),
        h('tbody', null, rows)
      ])]),
      field(tr('t_round'), rd, 'rd')
    ], 'tar');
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
    var calc = calcCard();
    main.appendChild(h('div', { class: 'pr-top' }, [calc.el, tarCard(calc.upd)]));
    main.appendChild(h('h2', { class: 'sec-h', text: tr('fix_h') }));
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

  var FP = { p: 'month', a: '', b: '', ch: 'all' };
  var INCK = ['tour', 'parcel', 'damage', 'other'];
  var RECK = ['acct', 'phone', 'ads', 'rent', 'salary', 'leasing', 'insurance', 'other'];
  var CHK = ['rev', 'cost', 'prof', 'n'];
  function ymd(y, m, d) { return TPS.iso(new Date(y, m, d || 1)); }
  function nextM(k) { var y = +k.slice(0, 4), m = +k.slice(5, 7); return ymd(y, m, 1); }
  function seasonStart(m) { return m === 11 ? 11 : (m < 2 ? -1 : Math.floor((m - 2) / 3) * 3 + 2); }
  function seasonKey(m) { var x = seasonStart(m); return x === 11 || x === -1 ? 'winter' : (x === 2 ? 'spring' : (x === 5 ? 'summer' : 'autumn')); }
  function dataStart() { var d = today(); S.bookings.forEach(function (b) { if (b.date < d) d = b.date; }); return d; }
  function period() {
    var n = new Date(), y = n.getFullYear(), m = n.getMonth(), t0 = today();
    if (FP.p === 'today') return [t0, addDays(t0, 1)];
    if (FP.p === 'prev') return [ymd(y, m - 1), ymd(y, m)];
    if (FP.p === 'season') { var s = seasonStart(m); return [ymd(y, s), ymd(y, s + 3)]; }
    if (FP.p === 'half') return [ymd(y, m - 5), ymd(y, m + 1)];
    if (FP.p === 'year') return [ymd(y, 0), ymd(y + 1, 0)];
    if (FP.p === 'all') return [dataStart(), addDays(t0, 1)];
    if (FP.p === 'custom') {
      var a = FP.a || ymd(y, m), b = FP.b || t0;
      if (b < a) { var x = a; a = b; b = x; }
      return [a, addDays(b, 1)];
    }
    return [ymd(y, m), ymd(y, m + 1)];
  }
  function perTxt(p) {
    var o = { day: 'numeric', month: 'short', year: 'numeric' }, e = addDays(p[1], -1);
    return p[0] === e ? fdate(p[0], o) : fdate(p[0], o) + ' – ' + fdate(e, o);
  }
  function agg(a, b) {
    var inR = function (x) { return x.date >= a && x.date < b; }, vOk = function (x) { return !VF || x.vehicle === VF; };
    var bk = S.bookings.filter(function (x) { return live(x) && inR(x) && vOk(x); }), inc = (S.income || []).filter(function (x) { return inR(x) && vOk(x); }), cs = S.costs.filter(function (x) { return inR(x) && vOk(x); });
    var r = revOf(bk), o = sumC(inc), c = sumC(cs), cm = comOf(bk);
    return { bk: bk, inc: inc, cs: cs, n: bk.length, ride: r, oth: o, rev: r + o, com: cm, cost: c + cm, prof: r + o - c - cm };
  }
  function aggV(id, r) { var o = VF; VF = id; var x = agg(r[0], r[1]); VF = o; return x; }
  function kcomp(v) {
    var a = Math.abs(v), s = a >= 1000 ? (Math.round(a / 100) / 10).toLocaleString(LOC[L]) + 'k' : num(a);
    return (v < 0 ? '\u2212' : '') + s;
  }
  function ecomp(v) { return L === 'en' ? (v < 0 ? '\u2212€' + kcomp(-v) : '€' + kcomp(v)) : kcomp(v) + '\u00a0€'; }
  function sgnPct(v) { return (v < 0 ? '\u2212' : '') + Math.abs(Math.round(v * 100)) + (L === 'en' ? '%' : '\u00a0%'); }
  function kindName(k, inc) { return tr((inc ? 'i_' : 'c_') + k); }
  function vehOrGen(id, inc) { return id ? vehName(id) : tr(inc ? 'oth_inc' : 'gen_cost'); }
  function headRow(title, btns) { return h('div', { class: 'card-h' }, [h('h2', { text: title }), btns ? h('div', { class: 'card-a' }, btns) : null]); }
  function avgRide() {
    var t1 = addDays(today(), 1), l = S.bookings.filter(function (b) { return live(b) && b.date < t1 && b.date >= shiftY(t1); });
    return l.length ? revOf(l) / l.length : 0;
  }
  function incBtn(vid) { return h('button', { class: 'btn btn-ghost', type: 'button', text: '+ ' + tr('add_inc'), onclick: function () { incDlg(vid); } }); }
  function costBtn(vid) { return h('button', { class: 'btn', type: 'button', text: '+ ' + tr('add_cost'), onclick: function () { costDlg(vid); } }); }

  function finBase(btns) {
    var t0 = today(), t1 = addDays(t0, 1), P = period(), end = P[1] < t1 ? P[1] : t1, ds = dataStart(), all = FP.p === 'all';
    var R = { t0: t0, t1: t1, P: P, end: end, all: all, cr: [P[0], end], xr: [P[0], end], yr: null };
    if (all) { R.xr = [shiftY(t1), t1]; if (shiftY(shiftY(t1)) >= ds) R.yr = [shiftY(shiftY(t1)), shiftY(t1)]; }
    else if (shiftY(P[0]) >= ds && P[0] < t1) R.yr = [shiftY(P[0]), shiftY(end)];
    var n = new Date(), pers = [['today', tr('p_today')], ['month', tr('p_month')], ['prev', tr('p_prev')], ['season', tf('p_season', { s: tr('se_' + seasonKey(n.getMonth())) })], ['half', tr('p_half')], ['year', tf('p_year', { y: n.getFullYear() })], ['all', tr('p_all')], ['custom', tr('p_custom')]];
    main.appendChild(h('div', { class: 'fin-top' }, [
      h('div', { class: 'seg', role: 'group', 'aria-label': tr('p_label') }, pers.map(function (x) {
        return h('button', { type: 'button', 'aria-pressed': FP.p === x[0] ? 'true' : 'false', 'data-p': x[0], text: x[1], onclick: function () { var y = window.scrollY; FP.p = x[0]; route(); window.scrollTo(0, y); var nb = main.querySelector('[data-p="' + x[0] + '"]'); if (nb) nb.focus({ preventScroll: true }); } });
      })),
      btns && btns.length ? h('div', { class: 'card-a' }, btns) : null
    ]));
    if (FP.p === 'custom') {
      var fa = h('input', { type: 'date', value: P[0], onchange: function (ev) { FP.a = ev.target.value; FP.b = FP.b || addDays(P[1], -1); route(); } });
      var fb = h('input', { type: 'date', value: addDays(P[1], -1), onchange: function (ev) { FP.b = ev.target.value; FP.a = FP.a || P[0]; route(); } });
      main.appendChild(h('div', { class: 'filters' }, [field(tr('p_from'), fa), field(tr('p_to'), fb)]));
    }
    main.appendChild(h('p', { class: 'muted fin-range', text: perTxt(P).replace(/\.$/, '') + '. ' + tr('fin_lead') }));
    return R;
  }
  function finTiles(R) {
    var t0 = R.t0, t1 = R.t1, P = R.P, end = R.end, all = R.all;
    var C = agg(R.cr[0], R.cr[1]), X = all ? agg(R.xr[0], R.xr[1]) : C, Y = R.yr ? agg(R.yr[0], R.yr[1]) : null;
    var plan = P[1] > t1 ? revOf(S.bookings.filter(function (b) { return live(b) && b.date >= t1 && b.date < P[1] && (!VF || b.vehicle === VF); })) : 0;
    var mo = Math.max(1, Math.round((new Date(end + 'T00:00') - new Date(P[0] + 'T00:00')) / 864e5 / 30.4));
    var cx = function (k, fmt, upGood) { return Y ? [dl(X[k], Y[k], upGood), all ? tr('l12') : tf('prev', { v: fmt(Y[k]) })] : []; };
    var tiles = [
      { l: tr('rides'), v: num(C.n), ctx: cx('n', num), q: tr('q_an_rides') },
      { l: tr('revenue'), v: eur(C.rev), ctx: cx('rev', eur).concat([C.oth ? tf('of_oth', { v: eur(C.oth) }) : null, plan ? tf('planned', { v: eur(plan) }) : null]), q: tr('q_an_rev') },
      { l: tr('costs'), v: eur(C.cost), ctx: cx('cost', eur, false).concat([tf('share_rev', { p: pct(C.rev ? C.cost / C.rev : 0) }), C.com ? tf('of_com', { v: eur(C.com) }) : null]), q: tr('q_cost') },
      { l: tr('profit'), v: eur(C.prof), ctx: cx('prof', eur).concat([tf('margin', { p: pct(C.rev ? C.prof / C.rev : 0) })]), q: tr('q_profit') }
    ];
    if (Y) {
      var dn = X.n - Y.n, rr = rel(X.rev, Y.rev), cr = rel(X.cost, Y.cost), pr = rel(X.prof, Y.prof);
      tiles[0].a = tf(dn >= 0 ? 'a_rides_up' : 'a_rides_down', { n: num(Math.abs(dn)), u: rideUnit(Math.abs(dn)), p: sgn(rel(X.n, Y.n)) }); tiles[0].tone = dn >= 0 ? 'good' : 'warn';
      tiles[1].a = tf(X.rev >= Y.rev ? 'a_rev_up' : 'a_rev_down', { d: eur(Math.abs(X.rev - Y.rev)), p: sgn(rr) }); tiles[1].tone = X.rev >= Y.rev ? 'good' : 'warn';
      var cOk = Math.round(cr * 100) <= Math.round(rr * 100); tiles[2].a = tf(cOk ? 'a_cost_ok' : 'a_cost_bad', { c: sgn(cr), r: sgn(rr) }); tiles[2].tone = cOk ? 'good' : 'warn';
      tiles[3].a = tf(X.prof >= Y.prof ? 'a_profit_up' : 'a_profit_down', { d: eur(Math.abs(X.prof - Y.prof)), p: Y.prof > 0 ? sgn(pr) : '–' }); tiles[3].tone = X.prof >= Y.prof ? 'good' : 'warn';
    } else {
      tiles[0].a = tf('a_avg_m', { v: num(C.n / mo) }); tiles[1].a = tf('a_avg_m', { v: eur(C.rev / mo) });
      tiles[2].a = tf('a_avg_m', { v: eur(C.cost / mo) }); tiles[3].a = tf('a_avg_m', { v: eur(C.prof / mo) });
      tiles.forEach(function (x) { x.tone = 'info'; x.ctx.unshift(tr('nocmp')); });
    }
    if (FP.p === 'today') {
      var D30 = agg(addDays(t0, -30), t0), dk = ['n', 'rev', 'cost', 'prof'];
      tiles.forEach(function (x, i) {
        x.ctx = x.ctx.filter(function (c) { return typeof c === 'string' && c.indexOf(tf('prev', { v: '' }).trim()) !== 0; });
        x.q = tr('q_today'); x.tone = 'info';
        x.a = !C.n && !C.rev && !C.cost ? tr('a_today0') : tf('a_day', { v: i ? eur(D30[dk[i]] / 30) : (Math.round(D30.n / 3) / 10).toLocaleString(LOC[L]) });
      });
    }
    main.appendChild(kpis(tiles));
    return { C: C, X: X, Y: Y };
  }

  VIEWS.an = function () {
    var R = finBase([incBtn(''), costBtn()]), T = finTiles(R);
    main.appendChild(vehCard(T.C, R.t0));
    main.appendChild(h('div', { class: 'grid2' }, [chCard(), recCard()]));
    main.appendChild(opsCard(R.t0));
    anExtra(T.C, T.Y && !R.all ? T.Y : null, R.P[0], R.end);
  };

  function life(v, t0) {
    var bk = S.bookings.filter(function (b) { return b.vehicle === v.id && live(b) && b.date <= t0; });
    var inc = sumC((S.income || []).filter(function (x) { return x.vehicle === v.id && x.date <= t0; }));
    var cs = sumC(S.costs.filter(function (x) { return x.vehicle === v.id && x.date <= t0; }));
    var net = (v.incomeBefore || 0) - (v.costsBefore || 0) + revOf(bk) + inc - cs - comOf(bk);
    var b = v.bought ? new Date(v.bought + 'T00:00') : new Date(), n = new Date();
    var mo = Math.max(1, (n.getFullYear() - b.getFullYear()) * 12 + n.getMonth() - b.getMonth());
    var pc = v.purchase ? net / v.purchase : null, perM = net / mo;
    return { net: net, pc: pc, left: v.purchase && pc < 1 && perM > 0 ? Math.ceil((v.purchase - net) / perM) : null, stuck: !!(v.purchase && pc < 1 && perM <= 0) };
  }
  function vehCard(C, t0) {
    var rows = S.vehicles.map(function (v) {
      var bk = C.bk.filter(function (b) { return b.vehicle === v.id; });
      var inc = sumC(C.inc.filter(function (x) { return x.vehicle === v.id; })), cs = sumC(C.cs.filter(function (x) { return x.vehicle === v.id; }));
      var r = revOf(bk) + inc, c = cs + comOf(bk);
      return { v: v, n: bk.length, km: bk.reduce(function (s, b) { return s + (b.km || 0); }, 0), r: r, c: c, p: r - c, lf: life(v, t0) };
    }).sort(function (a, b) { return b.p - a.p; });
    var ids = S.vehicles.map(function (v) { return v.id; });
    var un = C.bk.filter(function (b) { return ids.indexOf(b.vehicle) < 0; });
    var othV = sumC(C.inc.filter(function (x) { return ids.indexOf(x.vehicle) < 0; })), genC = sumC(C.cs.filter(function (x) { return ids.indexOf(x.vehicle) < 0; }));
    var recM = sumC((S.recurring || []).filter(function (r) { return r.on && !r.vehicle; }));
    var H = [tr('vehicle'), tr('rides'), tr('km'), tr('revenue'), tr('costs'), tr('profit'), tr('payback')];
    var payCell = function (lf) {
      if (lf.pc === null) return [h('span', { class: 'muted', text: tr('pay_none') })];
      var w = Math.max(0, Math.min(100, lf.pc * 100));
      return [h('span', { class: 'pay' }, [h('span', { class: 'pay-bar', 'aria-hidden': 'true' }, [h('span', { class: lf.pc >= 1 ? 'done' : '', style: 'width:' + w + '%' })]),
        h('span', { text: sgnPct(lf.pc) + (lf.pc >= 1 ? ', ' + tr('paid_off') : lf.left ? ', ' + tf('months_left', { n: lf.left }) : lf.stuck ? ', ' + tr('pay_stuck_s') : '') })])];
    };
    var td = function (i, kids, cls) { return h('td', { class: 'r' + (cls ? ' ' + cls : ''), 'data-l': H[i] }, typeof kids === 'string' ? (kids ? [kids] : []) : kids); };
    var body = rows.map(function (x) {
      return h('tr', null, [h('th', { scope: 'row' }, [h('a', { href: '#veh/' + x.v.id, text: x.v.name || tr('not_set') }), h('small', { text: [x.v.plate, x.v.purchase ? eur(x.v.purchase) : ''].filter(Boolean).join(' · ') })]),
        td(1, num(x.n)), td(2, num(x.km)), td(3, eur(x.r)), td(4, eur(x.c)), td(5, eur(x.p), x.p < 0 ? 'neg' : ''), td(6, payCell(x.lf), 'pay-td')]);
    });
    if (un.length) body.push(h('tr', { class: 'gen' }, [h('th', { scope: 'row' }, [tr('not_set')]), td(1, num(un.length)), td(2, ''), td(3, eur(revOf(un))), td(4, eur(comOf(un))), td(5, eur(revOf(un) - comOf(un))), td(6, '')]));
    if (othV) body.push(h('tr', { class: 'gen' }, [h('th', { scope: 'row' }, [tr('oth_inc'), h('small', { text: tr('oth_sub') })]), td(1, ''), td(2, ''), td(3, eur(othV)), td(4, ''), td(5, eur(othV)), td(6, '')]));
    if (genC) body.push(h('tr', { class: 'gen' }, [h('th', { scope: 'row' }, [tr('gen_cost'), h('small', { text: tr('gen_sub') + (recM ? ', ' + tf('rec_in', { s: eur(recM) }) : '') })]), td(1, ''), td(2, ''), td(3, ''), td(4, eur(genC)), td(5, eur(-genC), 'neg'), td(6, '')]));
    var tbl = h('div', { class: 'tw' }, [h('table', { class: 'tbl tbl-m tbl-fin' }, [
      h('thead', null, [h('tr', null, H.map(function (x, i) { return h('th', { scope: 'col', class: i && i < 6 ? 'r' : '', text: x }); }))]),
      h('tbody', null, body),
      h('tfoot', null, [h('tr', null, [h('th', { scope: 'row', text: tr('total') }), td(1, num(C.n)), td(2, ''), td(3, eur(C.rev)), td(4, eur(C.cost)), td(5, eur(C.prof), C.prof < 0 ? 'neg' : ''), td(6, '')])])
    ])]);
    var best = rows[0], qs = [];
    if (best && best.n) qs.push(qa(tr('q_veh'), tf('a_veh', { v: best.v.name, d: eur(best.p), k: eur2(best.km ? best.p / best.km : 0) }), 'info', true));
    var withP = rows.filter(function (x) { return x.lf.pc !== null; });
    if (withP.length) {
      var stuck = withP.filter(function (x) { return x.lf.stuck; })[0], open = withP.filter(function (x) { return x.lf.pc < 1 && x.lf.left; }).sort(function (a, b) { return b.lf.left - a.lf.left || a.lf.pc - b.lf.pc; })[0];
      if (stuck) qs.push(qa(tr('q_pay'), tf('a_pay_stuck', { v: stuck.v.name }), 'warn', true));
      else if (open) qs.push(qa(tr('q_pay'), tf('a_pay', { v: open.v.name, p: sgnPct(open.lf.pc), n: open.lf.left }), 'info', true));
      else qs.push(qa(tr('q_pay'), tr('a_pay_all'), 'good', true));
    }
    return h('section', { class: 'card card-flush' }, [h('div', { class: 'card-in' }, [h('h2', { text: tr('veh_h') })].concat(qs)), tbl]);
  }

  function chData() {
    var t1 = addDays(today(), 1);
    return months(6).map(function (k) {
      var a = k + '-01', b = nextM(k), e = b < t1 ? b : t1, c = agg(a, e), p = agg(shiftY(a), shiftY(e));
      return { k: k, label: mshort(k), full: mlong(k), part: e < b, rev: c.rev, cost: c.cost, prof: c.prof, n: c.n, p: { rev: p.rev, cost: p.cost, prof: p.prof, n: p.n } };
    });
  }
  function chName(k) { return tr({ rev: 'revenue', cost: 'costs', prof: 'profit', n: 'rides' }[k]); }
  function chFmt(k, v) { return k === 'n' ? num(v) : eur(v); }
  function niceStep(x) { var e = Math.pow(10, Math.floor(Math.log(x) / Math.LN10)), f = x / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * e; }
  function chPlot(d, keys, hgt, o) {
    var vals = [];
    keys.forEach(function (k) { d.forEach(function (x) { vals.push(x[k]); if (o.prev) vals.push(x.p[k]); }); });
    var lo = Math.min(0, Math.min.apply(null, vals)), hi = Math.max(1, Math.max.apply(null, vals)), tk = [];
    if (o.ticks) { var st = niceStep((hi - lo) / 4); lo = Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st; for (var x = lo; x <= hi + st / 2; x += st) tk.push(x); }
    else { hi = hi * 1.22; if (lo < 0) lo = lo * 1.3; tk = [0]; }
    var sp = hi - lo, pc = function (v) { return 100 * (v - lo) / sp; }, N = d.length, K = keys.length;
    var cols = h('div', { class: 'ch-cols' }, d.map(function (x, i) {
      var tip = h('span', { class: 'ch-tip' }, [h('b', { text: x.full + (x.part ? ' · ' + tr('ch_part') : '') })].concat(CHK.map(function (k, j) {
        return h('span', { class: 'ch-tl' }, [h('i', { class: 'sw cs' + j }), h('span', { text: chName(k) }), h('b', { text: chFmt(k, x[k]) }), h('em', { text: tf('prev', { v: chFmt(k, x.p[k]) }) })]);
      })));
      return h('div', { class: 'ch-col' + (x.part ? ' part' : ''), tabindex: o.notip ? null : '0' }, [o.notip ? null : tip, h('span', { class: 'ch-bars' }, keys.map(function (k) {
        var v = x[k], neg = v < 0, b = pc(Math.min(v, 0)), ht = Math.abs(v) / sp * 100;
        return h('span', { class: 'ch-slot' }, [
          h('i', { class: 'cs' + CHK.indexOf(k) + (neg ? ' neg' : ''), style: 'bottom:' + b.toFixed(2) + '%;height:' + ht.toFixed(2) + '%' }),
          o.prev && x.p[k] ? h('span', { class: 'ch-p', style: 'bottom:' + pc(x.p[k]).toFixed(2) + '%' }) : null,
          o.labels ? h('b', { class: 'ch-v', style: neg ? 'top:' + (100 - b).toFixed(2) + '%' : 'bottom:' + Math.max(b + ht, o.prev && x.p[k] ? pc(x.p[k]) : 0).toFixed(2) + '%', text: k === 'n' ? num(v) : ecomp(v) }) : null
        ]);
      }))]);
    }));
    if (o.trend) {
      var svg = '<svg class="ch-tr" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + keys.map(function (k, j) {
        return '<polyline class="tl' + CHK.indexOf(k) + '" vector-effect="non-scaling-stroke" points="' + d.map(function (x, i) {
          return ((i + 0.14 + 0.72 * (j + 0.5) / K) / N * 100).toFixed(2) + ',' + (100 - pc(x[k])).toFixed(2);
        }).join(' ') + '"/>';
      }).join('') + '</svg>';
      var w = document.createElement('div'); w.innerHTML = svg; cols.appendChild(w.firstChild);
      keys.forEach(function (k, j) {
        d.forEach(function (x, i) { cols.appendChild(h('span', { class: 'ch-dot tl' + CHK.indexOf(k), style: 'left:' + ((i + 0.14 + 0.72 * (j + 0.5) / K) / N * 100).toFixed(2) + '%;bottom:' + pc(x[k]).toFixed(2) + '%' })); });
      });
    }
    var grid = h('div', { class: 'ch-grid', 'aria-hidden': 'true' }, tk.map(function (x) { return h('span', { class: 'ch-tk' + (x === 0 ? ' z' : ''), style: 'bottom:' + pc(x).toFixed(2) + '%' }, [o.ticks ? h('em', { text: kcomp(x) }) : null]); }));
    return h('div', { class: 'ch-plot' + (o.gut ? ' gut' : ''), style: 'height:' + hgt + 'px', role: 'img', 'aria-label': d.map(function (x) { return x.full + ': ' + keys.map(function (k) { return chName(k) + ' ' + chFmt(k, x[k]); }).join(', '); }).join('; ') }, [grid, cols]);
  }
  function chCard() {
    var d = chData(), mode = FP.ch, allM = mode === 'all', key = allM ? 'prof' : mode;
    var c = d.reduce(function (s, x) { return s + x[key]; }, 0), p = d.reduce(function (s, x) { return s + x.p[key]; }, 0), r = rel(c, p), good = key === 'cost' ? c <= p : c >= p;
    var ans = p ? qa(tr('q_ch'), tf('a_ch', { s: chName(key), v: chFmt(key, c), p: sgn(r) }), good ? 'good' : 'warn', true) : qa(tr('q_ch'), tf('a_ch0', { s: chName(key), v: chFmt(key, c) }), 'info', true);
    var chips = h('div', { class: 'seg seg-sm', role: 'group', 'aria-label': tr('ch_show') }, ['all'].concat(CHK).map(function (k) {
      return h('button', { type: 'button', 'aria-pressed': mode === k ? 'true' : 'false', 'data-ch': k, onclick: function () { FP.ch = k; var nc = chCard(); el.replaceWith(nc); var nb = nc.querySelector('[data-ch="' + k + '"]'); if (nb) nb.focus(); } },
        [k === 'all' ? null : h('i', { class: 'sw cs' + CHK.indexOf(k) }), k === 'all' ? tr('ch_all') : chName(k)]);
    }));
    var xr = function (gut) { return h('div', { class: 'ch-x' + (gut ? ' gut' : ''), 'aria-hidden': 'true' }, d.map(function (x) { return h('span', { text: x.label }); })); };
    var body = allM ? [chPlot(d, ['rev', 'cost', 'prof'], 220, { ticks: true, gut: true, trend: true }), h('p', { class: 'ch-sub', text: tr('ch_n') }), chPlot(d, ['n'], 64, { labels: true, gut: true, notip: true }), xr(true)]
      : [chPlot(d, [mode], 220, { labels: true, prev: true, trend: true }), xr(false)];
    var lg = allM ? h('p', { class: 'lg', 'aria-hidden': 'true' }, CHK.map(function (k, j) { return h('span', { class: 'lg-s' }, [h('i', { class: 'sw cs' + j }), chName(k)]); }))
      : h('p', { class: 'lg', 'aria-hidden': 'true' }, [h('span', { class: 'lg-s' }, [h('i', { class: 'sw cs' + CHK.indexOf(mode) }), tr('leg_now')]), h('span', { class: 'lg-prev', text: tr('leg_prev') })]);
    var el = h('section', { class: 'card ch-card' }, [h('h2', { text: tr('ch_h') }), ans, chips, h('div', { class: 'ch-body' }, body), lg,
      details([tr('period'), tr('revenue'), tr('costs'), tr('profit'), tr('rides'), tr('profit') + ', ' + tr('leg_prev').toLowerCase()], d.map(function (x) { return [x.full, eur(x.rev), eur(x.cost), eur(x.prof), num(x.n), eur(x.p.prof)]; }))]);
    return el;
  }

  function recCard() {
    var rs = S.recurring || [], tot = sumC(rs.filter(function (r) { return r.on; })), ar = avgRide();
    return h('section', { class: 'card' }, [headRow(tr('rec_h'), [h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: '+ ' + tr('rec_add'), onclick: function () { recDlg(null); } })]),
      tot && ar ? qa(tr('q_rec'), tf('a_rec', { s: eur(tot), n: num(Math.ceil(tot / ar)) }), 'info', true) : null,
      h('p', { class: 'muted small', text: tr('rec_lead') }),
      rs.length ? h('ul', { class: 'ops' }, rs.map(function (r) {
        return h('li', null, [h('button', { type: 'button', class: 'op' + (r.on ? '' : ' off'), onclick: function () { recDlg(r); } }, [
          h('span', { class: 'op-d', text: tf('rec_day', { d: r.day }) }),
          h('span', { class: 'op-m' }, [h('span', { text: r.name }), h('small', { text: [kindName(r.kind) !== r.name ? kindName(r.kind) : '', r.vehicle ? vehName(r.vehicle) : '', r.on ? tf('rec_next', { d: fdate(r.next) }) : tr('rec_off')].filter(Boolean).join(' · ') })]),
          h('span', { class: 'op-v', text: eur(r.amount) })])]);
      })) : h('p', { class: 'muted', text: tr('none') }),
      rs.length ? h('p', { class: 'op-tot' }, [h('span', { text: tr('rec_tot') }), h('b', { text: eur(tot) })]) : null]);
  }
  function opsCard(t0) {
    var ops = S.costs.filter(function (k) { return k.date <= t0; }).map(function (k) { return { k: k, inc: false }; })
      .concat((S.income || []).filter(function (k) { return k.date <= t0; }).map(function (k) { return { k: k, inc: true }; }))
      .sort(function (a, b) { return a.k.date < b.k.date ? 1 : a.k.date > b.k.date ? -1 : 0; }).slice(0, 10);
    return h('section', { class: 'card' }, [h('h2', { text: tr('recent_ops') }), h('ul', { class: 'ops' }, ops.map(function (x) {
      var k = x.k;
      return h('li', { class: 'op' }, [h('span', { class: 'op-d', text: fdate(k.date) }),
        h('span', { class: 'op-m' }, [h('span', { text: vehOrGen(k.vehicle, x.inc) }), h('small', { text: kindName(k.kind, x.inc) + (k.note && k.note !== kindName(k.kind, x.inc) ? ' · ' + k.note : '') })]),
        k.photo ? h('button', { class: 'btn btn-sm btn-ghost', type: 'button', text: tr('photo_v'), onclick: function () { photoDlg(k); } }) : null,
        h('span', { class: 'op-v ' + (x.inc ? 'pos' : 'neg'), text: (x.inc ? '+' : '\u2212') + eur(k.amount) })]);
    }))]);
  }
  function anExtra(C, Yp, a, b) {
    var bk = C.bk, rev = C.ride;
    var byR = {};
    bk.forEach(function (x) { var k = routeLabel(x.from === 'TGD' || x.from === 'TIV' ? x : { from: x.to, to: x.from }); byR[k] = (byR[k] || 0) + x.price; });
    var allR = Object.keys(byR).map(function (k) { return { label: k, v: byR[k] }; }).sort(function (x, y) { return y.v - x.v; }), top = allR.slice(0, 8);
    var byA = { TGD: 0, TIV: 0, x: 0 };
    bk.forEach(function (x) { var k = x.from === 'TGD' || x.to === 'TGD' ? 'TGD' : x.from === 'TIV' || x.to === 'TIV' ? 'TIV' : 'x'; byA[k] += x.price; });
    var air = [{ label: place('TGD'), v: byA.TGD }, { label: place('TIV'), v: byA.TIV }].concat(byA.x ? [{ label: tr('no_airport'), v: byA.x }] : []);
    var bestA = air.slice().sort(function (x, y) { return y.v - x.v; })[0];
    if (!bk.length) return;
    main.appendChild(h('div', { class: 'grid2' }, [
      card(tr('top_routes'), [qa(tr('q_routes'), tf('a_routes', { r: top[0].label, p: pct(rev ? top[0].v / rev : 0), p5: pct(rev ? allR.slice(0, 5).reduce(function (x, d) { return x + d.v; }, 0) / rev : 0) }), 'info', true), hbars(top, eur)]),
      card(tr('by_airport'), [qa(tr('q_air'), tf('a_air', { a: bestA.label, p: pct(rev ? bestA.v / rev : 0) }), 'info', true), hbars(air, eur, function (d) { return ' · ' + pct(rev ? d.v / rev : 0); })])
    ]));
    var bySrc = {};
    bk.forEach(function (x) { var k = x.source || 'direct'; bySrc[k] = (bySrc[k] || 0) + 1; });
    var srcD = SRC.filter(function (k) { return bySrc[k]; }).map(function (k) { return { label: tr('src_' + k), v: bySrc[k] }; }).sort(function (x, y) { return y.v - x.v; });
    var gShare = ((bySrc.google || 0) + (bySrc.ads || 0) + (bySrc.maps || 0)) / bk.length;
    var keys = [], k0 = ym(a), kEnd = ym(addDays(b, -1));
    for (var k = k0, g = 0; k <= kEnd && g < 40; k = ym(nextM(k)), g++) keys.push(k);
    var vis = function (ks) { return ks.reduce(function (x, q) { return x + (S.visits[q] || 0); }, 0); };
    var siteN = function (ks, lim) { return S.bookings.filter(function (x) { return ks.indexOf(ym(x.date)) >= 0 && x.date <= lim && live(x) && x.source !== 'partner'; }).length; };
    var t0 = today(), pkeys = keys.map(shiftY);
    var tv = vis(keys), tn = siteN(keys, t0), ptv = vis(pkeys), ptn = siteN(pkeys, shiftY(t0)), cv = tv ? tn / tv : 0, pcv = ptv ? ptn / ptv : 0;
    var convRows = keys.map(function (q) {
      var v = S.visits[q] || 0, nn = siteN([q], t0);
      return [mlong(q), num(v), num(nn), v ? pct(nn / v) : '–'];
    });
    var convQ = !ptv ? qa(tr('q_conv'), tf('a_conv_now', { p: pct(cv) }), 'info', true) : Math.abs(cv - pcv) < 0.001 ? qa(tr('q_conv'), tf('a_conv_same', { p: pct(cv) }), 'info', true) : qa(tr('q_conv'), tf(cv > pcv ? 'a_conv_up' : 'a_conv_down', { p: pct(cv), p2: pct(pcv) }), cv > pcv ? 'good' : 'warn', true);
    main.appendChild(h('div', { class: 'grid2' }, [
      card(tr('sources'), [qa(tr('q_src'), tf('a_src', { s: srcD[0].label, p: pct(srcD[0].v / bk.length), g: pct(gShare) }), 'info', true),
        hbars(srcD, num, function (d) { return ' · ' + pct(d.v / bk.length); })]),
      card(tr('conv'), [convQ,
        kpis([{ l: tr('visitors'), v: num(tv), ctx: [dl(tv, ptv)] }, { l: tr('site_bk'), v: num(tn), ctx: [dl(tn, ptn)] }, { l: tr('rate'), v: tv ? pct(cv) : '–', ctx: [dl(cv, pcv)] }]),
        details([tr('period'), tr('visitors'), tr('site_bk'), tr('rate')], convRows)])
    ]));
    var pBk = bk.filter(function (x) { return x.partner; }), pRev = revOf(pBk), pCom = comOf(pBk);
    if (pBk.length) main.appendChild(card(tr('partners'), [qa(tr('q_part'), tf('a_part', { r: eur(pRev), c: eur(pCom), p: pct(pRev ? pCom / pRev : 0) }), 'good', true),
      table([tr('partner'), tr('rides'), tr('revenue'), tr('commission')], S.partners.map(function (p) { var l = bk.filter(function (x) { return x.partner === p.id; }); return [p.name, num(l.length), eur(revOf(l)), eur(comOf(l))]; }))]));
  }

  var DOCS = ['reg', 'ins', 'svc'], FUELS = ['diesel', 'petrol', 'hybrid', 'ev'];
  function vphoto(v) { return v.photo || (!v.nodef && B.vphotos && B.vphotos[v.id]) || ''; }
  function vimg(v, cls, alt, eager) {
    var src = vphoto(v);
    if (src) return h('img', { class: cls, src: src, alt: alt || '', width: '800', height: '500', loading: eager ? null : 'lazy', decoding: 'async' });
    return h('span', { class: cls + ' noph' }, [ico('cam'), h('span', { text: tr('no_photo') })]);
  }
  function seatTxt(n) {
    if (L === 'en') return n + (n === 1 ? ' seat' : ' seats');
    var a = n % 10, b = n % 100, one = a === 1 && b !== 11, few = a >= 2 && a <= 4 && (b < 12 || b > 14);
    if (L === 'ru') return n + (one ? ' место' : few ? ' места' : ' мест');
    return n + (one ? ' mjesto' : ' mjesta');
  }
  function metaTxt(v) { return [v.plate, tr(v.kind || 'sedan'), v.seats ? seatTxt(v.seats) : '', v.year ? String(v.year) : '', v.fuel ? tr('f_' + v.fuel) : ''].filter(Boolean).join(' · '); }
  function docSt(v, t0) {
    return DOCS.filter(function (k) { return v[k]; }).map(function (k) {
      var d = Math.round((new Date(v[k] + 'T00:00') - new Date(t0 + 'T00:00')) / 864e5);
      return { k: k, d: d, tone: d < 0 ? 'bad' : d <= 14 ? 'warn' : 'good' };
    }).sort(function (a, b) { return a.d - b.d; });
  }
  function docTxt(x) { var n = Math.abs(x.d); return tr('w_' + x.k) + ': ' + tf(x.d < 0 ? 'd_late' : 'd_left', { n: n, d: dayUnit(n) }); }
  function docAns(ds) {
    if (!ds.length) return [tr('a_docs_none'), 'info'];
    var x = ds[0], n = Math.abs(x.d), o = { w: tr('w_' + x.k), n: n, d: dayUnit(n) };
    return x.tone === 'bad' ? [tf('a_docs_late', o), 'bad'] : x.tone === 'warn' ? [tf('a_docs_soon', o), 'warn'] : [tf('a_docs_ok', o), 'good'];
  }
  function chip(x) { return h('span', { class: 'chip chip-' + x.tone }, [h('i', { 'aria-hidden': 'true' }), docTxt(x)]); }
  function payAns(lf) {
    if (lf.pc === null) return [tr('pay_none'), 'info'];
    if (lf.pc >= 1) return [tr('a_pay1_done'), 'good'];
    if (lf.stuck) return [tr('a_pay1_stuck'), 'warn'];
    return [tf('a_pay1', { p: apct(lf.pc), n: lf.left }), 'info'];
  }
  function payBar(lf) { return h('span', { class: 'pay-bar', 'aria-hidden': 'true' }, [h('span', { class: lf.pc >= 1 ? 'done' : '', style: 'width:' + Math.max(0, Math.min(100, lf.pc * 100)) + '%' })]); }
  function kmOf(list) { return list.reduce(function (s, b) { return s + (b.km || 0); }, 0); }
  function daysOf(list) { var o = {}; list.forEach(function (b) { o[b.date] = 1; }); return Object.keys(o).length; }
  function shrink(fl, mx, cb) {
    var rd = new FileReader(), img = new Image();
    rd.onload = function () {
      img.onload = function () {
        var wd = Math.min(mx, img.width), ht = Math.round(img.height * wd / img.width), cv = document.createElement('canvas');
        cv.width = wd; cv.height = ht; cv.getContext('2d').drawImage(img, 0, 0, wd, ht);
        var data = cv.toDataURL('image/jpeg', 0.7);
        cb(data.length > 400000 ? null : data, wd, ht);
      };
      img.src = rd.result;
    };
    rd.readAsDataURL(fl);
  }
  function addVeh() {
    var v = { id: 'v' + Date.now().toString(36), name: tr('v_new'), plate: '', kind: 'sedan', seats: 4, fuel: 'diesel' };
    S.vehicles.push(v); save();
    history.pushState(null, '', '#veh/' + v.id); shell();
    var f = document.getElementById('v-name'); if (f) { f.focus(); f.select(); }
  }

  VIEWS.veh = function (v) { if (v) vehPage(v); else fleetPage(); };
  function fleetPage() {
    var R = finBase([h('button', { class: 'btn', type: 'button', text: '+ ' + tr('add_vehicle'), onclick: addVeh })]), t0 = R.t0;
    var rows = S.vehicles.map(function (v) {
      var C = aggV(v.id, R.cr), X = R.all ? aggV(v.id, R.xr) : C, Y = R.yr ? aggV(v.id, R.yr) : null;
      return { v: v, C: C, X: X, Y: Y, km: kmOf(C.bk), lf: life(v, t0), ds: docSt(v, t0) };
    });
    var qs = [], best = rows.slice().sort(function (a, b) { return b.C.prof - a.C.prof; })[0];
    if (best && best.C.n) qs.push(qa(tr('q_veh'), tf('a_veh', { v: best.v.name, d: eur(best.C.prof), k: eur2(best.km ? best.C.prof / best.km : 0) }), 'info', true));
    var worst = null;
    rows.forEach(function (x) { var d = x.ds[0]; if (d && d.tone !== 'good' && (!worst || d.d < worst.d.d)) worst = { v: x.v, d: d }; });
    if (worst) qs.push(qa(tr('fleet_q'), worst.v.name + ', ' + docTxt(worst.d), worst.d.tone, true));
    else if (rows.some(function (x) { return x.ds.length; })) qs.push(qa(tr('fleet_q'), tr('a_fleet_ok'), 'good', true));
    if (qs.length) main.appendChild(h('div', { class: 'card fleet-a' }, qs));
    main.appendChild(h('p', { class: 'muted', text: tr('fleet_lead') }));
    var st = function (x, l, k, fmt) { return h('div', { class: 'vs' }, [h('span', { class: 'vs-l', text: l }), h('b', { text: fmt(x.C[k]) }), x.Y ? dl(x.X[k], x.Y[k]) : null]); };
    main.appendChild(h('ul', { class: 'vgrid' }, rows.map(function (x) {
      var v = x.v, pa = payAns(x.lf);
      return h('li', { class: 'vcard' }, [
        vimg(v, 'vc-img', ''),
        h('div', { class: 'vc-b' }, [
          h('h2', { class: 'vc-h' }, [vdot(v), h('a', { href: '#veh/' + v.id, text: v.name || tr('not_set') })]),
          h('p', { class: 'muted vc-m', text: metaTxt(v) }),
          h('div', { class: 'vs-row' }, [st(x, tr('rides'), 'n', num), st(x, tr('revenue'), 'rev', eur), st(x, tr('profit'), 'prof', eur)]),
          x.lf.pc !== null ? h('div', { class: 'pay pay-lg' }, [payBar(x.lf), h('b', { text: apct(x.lf.pc) })]) : null,
          qa(tr('q_pay1'), pa[0], pa[1]),
          x.ds.length ? h('div', { class: 'chips' }, [chip(x.ds[0])]) : null
        ])
      ]);
    }).concat([h('li', { class: 'vcard vadd' }, [h('button', { type: 'button', class: 'vadd-b', onclick: addVeh }, [ico('plus'), tr('add_vehicle')])])])));
  }

  function vehPage(v) {
    var t0 = today();
    var hh = h('h1', { text: v.name || tr('not_set') }), meta = h('p', { class: 'muted vh-m', text: metaTxt(v) }), docBox = h('div', { class: 'vh-docs' });
    var paintDocs = function () {
      var ds = docSt(v, today()), a = docAns(ds);
      docBox.textContent = '';
      docBox.appendChild(qa(tr('q_docs'), a[0], a[1]));
      if (ds.length) docBox.appendChild(h('div', { class: 'chips' }, ds.map(chip)));
    };
    paintDocs();
    main.appendChild(h('a', { class: 'back', href: '#veh' }, [ico('back'), tr('back_veh')]));
    main.appendChild(h('section', { class: 'card vh' }, [
      h('div', { class: 'vh-ph' }, [vimg(v, 'vh-img', v.name, true)]),
      h('div', { class: 'vh-b' }, [h('p', { class: 'vh-k' }, [vdot(v), tr(v.kind || 'sedan')]), hh, meta, docBox,
        h('div', { class: 'card-a' }, [h('button', { class: 'btn btn-ghost', type: 'button', onclick: function () {
          var e = document.getElementById('v-edit'); if (e) e.scrollIntoView({ block: 'start' });
          var f = document.getElementById('v-name'); if (f) f.focus({ preventScroll: true });
        } }, [ico('st'), tr('edit_v')]), incBtn(v.id), costBtn(v.id)])])
    ]));
    var R = finBase(null), T = finTiles(R), C = T.C;
    var km = kmOf(C.bk), Xkm = R.all ? kmOf(T.X.bk) : km, Ykm = T.Y ? kmOf(T.Y.bk) : 0;
    var fl = S.vehicles.map(function (x) { var c = aggV(x.id, R.cr); return { prof: c.prof, km: kmOf(c.bk), days: daysOf(c.bk) }; });
    var fk = fl.reduce(function (s, x) { return s + x.km; }, 0), fpk = fk ? fl.reduce(function (s, x) { return s + x.prof; }, 0) / fk : 0, pk = km ? C.prof / km : 0;
    var nd = Math.max(1, Math.round((new Date(R.end + 'T00:00') - new Date(R.P[0] + 'T00:00')) / 864e5));
    var days = daysOf(C.bk), fdays = fl.length ? fl.reduce(function (s, x) { return s + x.days; }, 0) / fl.length : 0;
    var r = fpk ? (pk - fpk) / Math.abs(fpk) : 0, cmp = km && fpk && Math.abs(r) > 0.05;
    main.appendChild(kpis([
      { l: tr('km_l'), v: num(km) + ' ' + tr('km'), ctx: T.Y ? [dl(Xkm, Ykm), R.all ? tr('l12') : tf('prev', { v: num(Ykm) + ' ' + tr('km') })] : [], q: tr('q_km'), a: tf('a_km', { v: num(C.n ? km / C.n : 0) }), tone: 'info' },
      { l: tr('perkm'), v: eur2(pk), ctx: [tr('profit') + ' / ' + tr('km')], q: tr('q_perkm'), a: cmp ? tf(r > 0 ? 'a_perkm_up' : 'a_perkm_down', { p: apct(r), f: eur2(fpk) }) : tf('a_perkm_eq', { f: eur2(fpk) }), tone: cmp ? (r > 0 ? 'good' : 'warn') : 'info' },
      { l: tr('busy'), v: num(days) + ' / ' + num(nd), bar: days / nd, q: tr('q_busy'), a: tf('a_busy', { f: (Math.round(fdays * 10) / 10).toLocaleString(LOC[L]) + ' / ' + num(nd) }), tone: days >= fdays ? 'good' : 'warn' }
    ]));
    main.appendChild(h('div', { class: 'grid2' }, [chCard(), payCard(v, t0)]));
    main.appendChild(h('div', { class: 'grid2' }, [costKCard(C), routesCard(C)]));
    main.appendChild(ridesCard(v, t0));
    main.appendChild(vehEdit(v, function () { hh.textContent = v.name || tr('not_set'); meta.textContent = metaTxt(v); var a = navEl.querySelector('a[data-v="' + v.id + '"] span'); if (a) a.textContent = v.name || tr('not_set'); }, paintDocs));
  }
  function payCard(v, t0) {
    var lf = life(v, t0), a = payAns(lf);
    return card(tr('pay_h'), [qa(tr('q_pay1'), a[0], a[1], true),
      lf.pc !== null ? h('div', { class: 'pay pay-lg' }, [payBar(lf), h('b', { text: apct(lf.pc) })]) : null,
      lf.pc !== null ? h('p', { class: 'muted', text: tf('pay_txt', { d: v.bought ? fdate(v.bought, { day: 'numeric', month: 'short', year: 'numeric' }) : '–', p: eur(v.purchase), e: eur(lf.net) }) }) : null]);
  }
  function costKCard(C) {
    var by = {};
    C.cs.forEach(function (c) { by[c.kind] = (by[c.kind] || 0) + c.amount; });
    var d = Object.keys(by).map(function (k) { return { label: tr('c_' + k), v: by[k] }; });
    if (C.com) d.push({ label: tr('commissions'), v: C.com });
    d.sort(function (a, b) { return b.v - a.v; });
    var tot = d.reduce(function (s, x) { return s + x.v; }, 0);
    return card(tr('cost_by'), d.length ? [qa(tr('q_vck'), tf('a_vck', { k: d[0].label, p: pct(d[0].v / tot) }), 'info', true), hbars(d.slice(0, 8), eur, function (x) { return ' · ' + pct(x.v / tot); })]
      : [qa(tr('q_vck'), tr('a_vck0'), 'info', true)]);
  }
  function routesCard(C) {
    var by = {};
    C.bk.forEach(function (x) {
      var k = routeLabel(x.from === 'TGD' || x.from === 'TIV' ? x : { from: x.to, to: x.from }), o = by[k] || (by[k] = { label: k, v: 0, r: 0 });
      o.v++; o.r += x.price || 0;
    });
    var d = Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.v - a.v || b.r - a.r; });
    return card(tr('top_r'), d.length ? [qa(tr('q_vr'), tf('a_vr', { r: d[0].label, p: pct(d[0].v / C.n), v: eur(d[0].r) }), 'info', true), hbars(d.slice(0, 6), num, function (x) { return ' · ' + eur(x.r); })]
      : [h('p', { class: 'muted', text: tr('none') })]);
  }
  function ridesCard(v, t0) {
    var mine = S.bookings.filter(function (b) { return b.vehicle === v.id; }), key = function (b) { return b.date + ' ' + b.time; };
    var up = mine.filter(function (b) { return b.date >= t0 && b.status !== 'cancel'; }).sort(function (a, b) { return key(a) < key(b) ? -1 : 1; }).slice(0, 6);
    var past = mine.filter(function (b) { return b.date < t0; }).sort(function (a, b) { return key(a) < key(b) ? 1 : -1; }).slice(0, 6);
    var list = function (l) { return l.length ? h('ul', { class: 'rides' }, l.map(rideRow)) : h('p', { class: 'muted', text: tr('none') }); };
    return card(tr('rides_v'), [h('h3', { class: 'sub-h', text: tr('r_up') }), list(up), h('h3', { class: 'sub-h', text: tr('r_past') }), list(past)]);
  }
  function vehEdit(v, paint, paintDocs) {
    var timer, deb = function () { clearTimeout(timer); timer = setTimeout(function () { save(); }, 400); };
    var txt = function (k, lab, cls, id) {
      var el = h('input', { type: 'text', value: v[k] || '', id: id || null, autocomplete: 'off' });
      el.addEventListener('input', function () { v[k] = el.value.trim(); paint(); deb(); });
      return field(lab, el, cls);
    };
    var nm = function (k, lab, mn, mx, stp) {
      var el = h('input', { type: 'number', min: mn, max: mx, step: stp || 1, inputmode: 'numeric', value: v[k] || '' });
      el.addEventListener('input', function () { var x = Math.round(+el.value || 0); if (x > 0) v[k] = x; else delete v[k]; paint(); deb(); });
      return field(lab, el);
    };
    var dt = function (k, lab) {
      var el = h('input', { type: 'date', value: v[k] || '' });
      el.addEventListener('change', function () { if (el.value) v[k] = el.value; else delete v[k]; paintDocs(); save(); });
      return field(lab, el);
    };
    var sl = function (k, lab, opts) {
      var el = sel(opts, v[k] || opts[0][0]);
      el.addEventListener('change', function () { v[k] = el.value; paint(); save(); });
      return field(lab, el);
    };
    var file = h('input', { type: 'file', accept: 'image/*', hidden: true });
    file.addEventListener('change', function () {
      var fl = file.files && file.files[0]; if (!fl) return;
      shrink(fl, 1200, function (data) {
        if (!data) { toast(tr('too_big')); return; }
        var old = v.photo, od = v.nodef; v.photo = data; delete v.nodef;
        if (save()) route(); else { if (old) v.photo = old; else delete v.photo; if (od) v.nodef = od; }
      });
    });
    var has = !!vphoto(v);
    var ph = h('div', { class: 'vph' }, [vimg(v, 'vph-img', v.name),
      h('div', { class: 'card-a' }, [h('button', { class: 'btn btn-ghost', type: 'button', onclick: function () { file.click(); } }, [ico('cam'), tr(has ? 'v_ch_ph' : 'v_add_ph')]),
        has ? h('button', { class: 'btn btn-ghost', type: 'button', text: tr('v_rm_ph'), onclick: function () { delete v.photo; v.nodef = true; save(); route(); } }) : null, file])]);
    return h('section', { class: 'card', id: 'v-edit' }, [h('h2', { text: tr('v_edit') }), ph,
      h('div', { class: 'fgrid' }, [txt('name', tr('v_name'), 'wide', 'v-name'), txt('plate', tr('plate')),
        sl('kind', tr('type'), CARS.map(function (c) { return [c, tr(c)]; })), nm('seats', tr('seats'), 1, 60), nm('year', tr('v_year'), 1990, 2035),
        sl('fuel', tr('fuel_t'), FUELS.map(function (f) { return [f, tr('f_' + f)]; })), nm('purchase', tr('purchase'), 0, 500000, 100), dt('bought', tr('bought'))]),
      h('h3', { class: 'sub-h', text: tr('docs_h') }),
      h('div', { class: 'fgrid' }, [dt('reg', tr('reg')), dt('ins', tr('ins')), dt('svc', tr('svc'))]),
      h('div', { class: 'card-a v-del' }, [h('button', { class: 'btn btn-ghost danger', type: 'button', text: tr('del_veh'), onclick: function () {
        if (!window.confirm(tr('del_veh_q'))) return;
        S.vehicles.splice(S.vehicles.indexOf(v), 1); save(tr('deleted'));
        history.replaceState(null, '', '#veh'); shell();
      } })])]);
  }

  function dlgShell(title, fields, onSave, extra) {
    var dlg = h('dialog', { class: 'dlg', 'aria-labelledby': 'dlg-h' }), warn = h('p', { class: 'warn-t', role: 'alert' });
    var form = h('form', { method: 'dialog', novalidate: true, onsubmit: function (ev) { ev.preventDefault(); if (onSave(warn) !== false) { dlg.close(); route(); } } }, [
      h('div', { class: 'dlg-h' }, [h('h2', { id: 'dlg-h', text: title })]),
      h('div', { class: 'fgrid' }, fields), extra || null, warn,
      h('div', { class: 'dlg-a' }, [h('button', { class: 'btn', type: 'submit', text: tr('save') })].concat(dlgShell.more || []).concat([h('button', { class: 'btn btn-ghost', type: 'button', text: tr('close'), onclick: function () { dlg.close(); } })]))
    ]);
    dlgShell.more = null;
    form.addEventListener('input', function () { warn.textContent = ''; });
    dlg.appendChild(form);
    dlg.addEventListener('close', function () { dlg.remove(); });
    document.body.appendChild(dlg);
    dlg.showModal();
    return dlg;
  }
  function vehOpts(none) { return [['', tr(none)]].concat(S.vehicles.map(function (v) { return [v.id, v.name + (v.plate ? ' · ' + v.plate : '')]; })); }
  function costDlg(vid) {
    var photo = '', prev = h('span', { class: 'ph-prev' });
    var f = { vehicle: sel(vehOpts('gen_cost'), vid !== undefined ? vid : (S.vehicles[0] ? S.vehicles[0].id : '')), kind: sel(KINDS.map(function (k) { return [k, tr('c_' + k)]; }), 'fuel'),
      date: h('input', { type: 'date', value: today(), required: true }), amount: h('input', { type: 'number', min: '1', step: '1', inputmode: 'numeric', required: true }), note: h('input', { type: 'text' }) };
    var file = h('input', { type: 'file', accept: 'image/*', capture: 'environment', class: 'sr', id: 'ph-in' });
    var phRow = h('div', { class: 'ph-row' }, [h('label', { class: 'btn btn-ghost', for: 'ph-in', text: tr('photo') }), file, prev]);
    var dlg = dlgShell(tr('add_cost'), [field(tr('vehicle'), f.vehicle), field(tr('kind'), f.kind), field(tr('date'), f.date), field(tr('amount') + ' €', f.amount), field(tr('notes'), f.note, 'wide')], function (w) {
      var a = Math.round(+f.amount.value || 0); if (a <= 0) { w.textContent = tr('amount_need'); f.amount.focus(); return false; }
      var rec = { id: 'c' + Date.now().toString(36), date: f.date.value || today(), vehicle: f.vehicle.value, kind: f.kind.value, amount: a, note: f.note.value.trim() };
      if (photo) rec.photo = photo;
      S.costs.push(rec);
      if (!TPS.save(S)) { S.costs.pop(); w.textContent = tr('too_big'); return false; }
      toast(tr('saved'));
    }, phRow);
    file.addEventListener('change', function () {
      var fl = file.files && file.files[0]; if (!fl) return;
      shrink(fl, 900, function (data, wd, ht) {
        if (!data) { prev.textContent = tr('too_big'); return; }
        photo = data; prev.textContent = '';
        prev.appendChild(h('img', { src: data, alt: tr('photo'), width: '64', height: String(Math.round(64 * ht / wd)) }));
      });
    });
    return dlg;
  }
  function incDlg(vid) {
    var f = { vehicle: sel(vehOpts('inc_nocar'), vid || ''), kind: sel(INCK.map(function (k) { return [k, tr('i_' + k)]; }), 'tour'),
      date: h('input', { type: 'date', value: today(), required: true }), amount: h('input', { type: 'number', min: '1', step: '1', inputmode: 'numeric', required: true }), note: h('input', { type: 'text' }) };
    dlgShell(tr('add_inc'), [field(tr('vehicle'), f.vehicle), field(tr('kind'), f.kind), field(tr('date'), f.date), field(tr('amount') + ' €', f.amount), field(tr('notes'), f.note, 'wide')], function (w) {
      var a = Math.round(+f.amount.value || 0); if (a <= 0) { w.textContent = tr('amount_need'); f.amount.focus(); return false; }
      S.income = S.income || [];
      S.income.push({ id: 'i' + Date.now().toString(36), date: f.date.value || today(), vehicle: f.vehicle.value, kind: f.kind.value, amount: a, note: f.note.value.trim() });
      save();
    });
  }
  function recDlg(r) {
    S.recurring = S.recurring || [];
    var x = r || { name: '', kind: 'acct', amount: '', day: 5, vehicle: '', on: true };
    var f = { name: h('input', { type: 'text', value: x.name, placeholder: tr('rec_name_ph'), required: true }), kind: sel(RECK.map(function (k) { return [k, tr('c_' + k)]; }), x.kind),
      amount: h('input', { type: 'number', min: '1', step: '1', inputmode: 'numeric', value: x.amount, required: true }), day: h('input', { type: 'number', min: '1', max: '28', step: '1', value: x.day }),
      vehicle: sel(vehOpts('rec_nocar'), x.vehicle), on: h('input', { type: 'checkbox', checked: x.on }) };
    if (r) dlgShell.more = [h('button', { class: 'btn btn-ghost danger', type: 'button', text: tr('del'), onclick: function () {
      if (!window.confirm(tr('rec_del_q'))) return;
      S.recurring.splice(S.recurring.indexOf(r), 1); save(tr('deleted')); var d = document.querySelector('dialog.dlg'); if (d) d.close(); route();
    } })];
    dlgShell(r ? r.name : tr('rec_add'), [field(tr('rec_name'), f.name, 'wide'), field(tr('kind'), f.kind), field(tr('amount') + ' €', f.amount), field(tr('rec_dayl'), f.day), field(tr('vehicle'), f.vehicle),
      h('label', { class: 'chk' }, [f.on, tr('rec_on')]), h('p', { class: 'muted small wide', text: tr('rec_note') })], function (w) {
      var a = Math.round(+f.amount.value || 0), d = Math.max(1, Math.min(28, Math.round(+f.day.value || 1)));
      if (!f.name.value.trim()) { w.textContent = tr('rec_need'); f.name.focus(); return false; }
      if (a <= 0) { w.textContent = tr('amount_need'); f.amount.focus(); return false; }
      var n = new Date(), td = new Date(n.getFullYear(), n.getMonth(), n.getDate()), first = new Date(td.getFullYear(), td.getMonth(), d);
      if (first < td) first = TPS.nextMonthDay(first, d);
      if (!r) { x.id = 'rp' + Date.now().toString(36); x.next = TPS.iso(first); S.recurring.push(x); }
      else if (x.day !== d || (!x.on && f.on.checked)) x.next = TPS.iso(first);
      x.name = f.name.value.trim(); x.kind = f.kind.value; x.amount = a; x.day = d; x.vehicle = f.vehicle.value; x.on = f.on.checked;
      save();
    });
  }
  function photoDlg(k) {
    var dlg = h('dialog', { class: 'dlg', 'aria-labelledby': 'dlg-h' });
    dlg.appendChild(h('div', { class: 'dlg-in' }, [h('div', { class: 'dlg-h' }, [h('h2', { id: 'dlg-h', text: tr('photo') + ', ' + fdate(k.date) })]),
      h('img', { class: 'ph-full', src: k.photo, alt: tr('photo') + ': ' + vehOrGen(k.vehicle) + ', ' + kindName(k.kind) + ', ' + eur(k.amount) }),
      h('div', { class: 'dlg-a' }, [h('button', { class: 'btn btn-ghost', type: 'button', text: tr('close'), onclick: function () { dlg.close(); } })])]));
    dlg.addEventListener('close', function () { dlg.remove(); });
    document.body.appendChild(dlg);
    dlg.showModal();
  }

  var csState = { m: '', v: '' };
  VIEWS.cs = function () {
    var ms = months(13).reverse();
    if (!csState.m) csState.m = ms[0];
    var mSel = sel(ms.map(function (k) { return [k, mlong(k)]; }), csState.m, { onchange: function (ev) { csState.m = ev.target.value; route(); } });
    var vSel = sel([['', tr('all_veh')], ['-', tr('gen_cost')]].concat(S.vehicles.map(function (v) { return [v.id, v.name]; })), csState.v, { onchange: function (ev) { csState.v = ev.target.value; route(); } });
    var vOk = function (c) { return !csState.v || (csState.v === '-' ? !c.vehicle : c.vehicle === csState.v); };
    var list = S.costs.filter(function (c) { return ym(c.date) === csState.m && vOk(c); }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var byK = {};
    list.forEach(function (c) { byK[c.kind] = (byK[c.kind] || 0) + c.amount; });
    var nf = {
      date: h('input', { type: 'date', value: today(), required: true }),
      vehicle: sel(vehOpts('gen_cost'), csState.v === '-' ? '' : (csState.v || (S.vehicles[0] ? S.vehicles[0].id : ''))),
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
    var lyTot = sumC(S.costs.filter(function (c) { return ym(c.date) === shiftY(csState.m) && vOk(c); }));
    var topK = KINDS.filter(function (k) { return byK[k]; }).sort(function (a, b) { return byK[b] - byK[a]; })[0];
    main.appendChild(h('div', { class: 'grid2' }, [
      card(tr('total') + ': ' + eur(tot), [topK ? qa(tr('q_costk'), tf('a_costk', { k: tr('c_' + topK), p: pct(byK[topK] / tot) }), 'info', true) : null,
        lyTot && csState.m !== ym(today()) ? h('p', { class: 'kpi-c' }, [dl(tot, lyTot, false), h('span', { text: tf('prev', { v: eur(lyTot) }) })]) : null, hbars(KINDS.filter(function (k) { return byK[k]; }).map(function (k) { return { label: tr('c_' + k), v: byK[k] }; }), eur)]),
      card(tr('costs'), [list.length ? h('ul', { class: 'costs' }, list.map(function (c) {
        return h('li', null, [h('span', null, [h('strong', { text: tr('c_' + c.kind) }), h('span', { class: 'muted', text: ' · ' + fdate(c.date) + ' · ' + vehOrGen(c.vehicle) + (c.note && c.note !== tr('c_' + c.kind) ? ' · ' + c.note : '') })]),
          h('span', { class: 'r' }, [c.photo ? h('button', { class: 'btn btn-sm btn-ghost', type: 'button', text: tr('photo_v'), onclick: function () { photoDlg(c); } }) : null, eur(c.amount), h('button', { class: 'btn btn-sm btn-ghost', type: 'button', 'aria-label': tr('del') + ': ' + tr('c_' + c.kind) + ' ' + eur(c.amount), text: '×', onclick: function () { S.costs.splice(S.costs.indexOf(c), 1); save(tr('deleted')); route(); } })])]);
      })) : h('p', { class: 'muted', text: tr('none') })])
    ]));
  };

  VIEWS.st = function () {
    var timer, deb = function () { clearTimeout(timer); timer = setTimeout(function () { save(); }, 400); };
    var wa = h('input', { type: 'tel', value: S.settings.wa || '', placeholder: '+382 …', oninput: function (ev) { S.settings.wa = ev.target.value.trim(); deb(); } });
    var em = h('input', { type: 'email', value: S.settings.email || '', oninput: function (ev) { S.settings.email = ev.target.value.trim(); deb(); } });
    main.appendChild(card(null, [field(tr('wa_set'), wa, 'wide'), h('p', { class: 'muted', text: tr('wa_help') }), field(tr('mail_set'), em, 'wide')]));
    main.appendChild(card(tr('vehicles'), [h('ul', { class: 'vlinks' }, S.vehicles.map(function (v) {
      return h('li', null, [h('a', { href: '#veh/' + v.id }, [vdot(v), h('span', { class: 'vl-t' }, [h('b', { text: v.name || tr('not_set') }), h('small', { text: metaTxt(v) })]), ico('right')])]);
    })), h('button', { class: 'btn btn-ghost', type: 'button', text: tr('add_vehicle'), onclick: addVeh })]));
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

  if (B.bg) document.body.style.setProperty('--bgimg', 'url("' + B.bg + '")');
  function start() {
    var inside = false;
    try { inside = sessionStorage.getItem('tp-admin-in') === '1'; } catch (e) {}
    if (inside) shell(); else login();
  }
  start();
})();
