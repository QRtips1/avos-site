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
  var IQ = {
    me: {
      ly_same: 'isti dani prošle godine: {v}', prev: 'godinu ranije: {v}', of_ly_month: '{p} prošlogodišnjeg mjeseca ({v})', days_left: 'još {n} {u}', first: 'prva: {w}',
      q_rides_m: 'Više vožnji nego prošle godine?', a_more: 'Da, {n} više ({p})', a_less: 'Ne, {n} manje ({p})', a_same: 'Isto kao prošle godine',
      q_rev_m: 'Jesmo li na dobrom putu?', a_ahead: 'Da, {p} ispred prošle godine', a_behind: 'Ne, {p} iza prošle godine',
      q_avg: 'Zarađujemo li više po vožnji?', a_avg_up: 'Da, {d} više po vožnji', a_avg_down: 'Ne, {d} manje po vožnji',
      q_pend: 'Treba li nešto uraditi?', a_pend: 'Da, potvrdite rezervacije: {n}', a_pend_none: 'Ne, sve je potvrđeno',
      q_year: 'Raste li prihod iz godine u godinu?', a_year_up: 'Da, {p} u odnosu na godinu ranije', a_year_down: 'Ne, {p} u odnosu na godinu ranije',
      leg_now: 'Ovaj period', leg_prev: 'Godinu ranije',
      q_an_rides: 'Raste li posao?', a_rides_up: 'Da, {n} vožnji više ({p})', a_rides_down: 'Ne, {n} vožnji manje ({p})',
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
      q_an_rides: 'Is the business growing?', a_rides_up: 'Yes, {n} more rides ({p})', a_rides_down: 'No, {n} fewer rides ({p})',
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
      q_an_rides: 'Бизнес растёт?', a_rides_up: 'Да, на {n} поездок больше ({p})', a_rides_down: 'Нет, на {n} поездок меньше ({p})',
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
  var LOC = { me: 'sr-Latn-ME', en: 'en-GB', ru: 'ru-RU' };
  var TABS = ['ov', 'bk', 'pr', 'md', 'an', 'cs', 'st'];
  var STATUSES = ['new', 'ok', 'done', 'cancel'];
  var KINDS = ['fuel', 'toll', 'service', 'wash', 'insurance', 'other'];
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
    var t0 = today(), lyT = shiftY(t0);
    var keys = anPer === '12' ? months(12) : months(new Date().getMonth() + 1), pkeys = keys.map(shiftY);
    var inC = function (x) { return keys.indexOf(ym(x.date)) >= 0 && x.date <= t0; };
    var inPv = function (x) { return pkeys.indexOf(ym(x.date)) >= 0 && x.date <= lyT; };
    var bk = S.bookings.filter(function (b) { return inC(b) && live(b); }), pb = S.bookings.filter(function (b) { return inPv(b) && live(b); });
    var cs = S.costs.filter(inC), pc = S.costs.filter(inPv);
    var rev = revOf(bk), prev = revOf(pb), com = comOf(bk), pcom = comOf(pb), cost = sumC(cs), pcost = sumC(pc);
    var prof = rev - com - cost, pprof = prev - pcom - pcost, dn = bk.length - pb.length, rr = rel(rev, prev), cr = rel(cost, pcost);
    var shC = rev ? com / rev : 0, shP = prev ? pcom / prev : 0;
    var per = sel([['12', tr('last12')], ['y', tr('year')]], anPer, { onchange: function (ev) { anPer = ev.target.value; route(); } });
    main.appendChild(h('div', { class: 'filters' }, [field(tr('period'), per)]));
    main.appendChild(kpis([
      { l: tr('rides'), v: num(bk.length), ctx: [dl(bk.length, pb.length), tf('prev', { v: num(pb.length) })], q: tr('q_an_rides'),
        a: tf(dn >= 0 ? 'a_rides_up' : 'a_rides_down', { n: num(Math.abs(dn)), p: sgn(rel(bk.length, pb.length)) }), tone: dn >= 0 ? 'good' : 'warn' },
      { l: tr('revenue'), v: eur(rev), ctx: [dl(rev, prev), tf('prev', { v: eur(prev) })], q: tr('q_an_rev'),
        a: tf(rev >= prev ? 'a_rev_up' : 'a_rev_down', { d: eur(Math.abs(rev - prev)), p: sgn(rr) }), tone: rev >= prev ? 'good' : 'warn' },
      { l: tr('commissions'), v: eur(com), ctx: [tf('share_rev', { p: pct(shC) })], q: tr('q_com'),
        a: tf('a_com', { p: pct(shC), p2: pct(shP) }), tone: shC - shP > 0.005 ? 'warn' : shP - shC > 0.005 ? 'good' : 'info' },
      { l: tr('costs'), v: eur(cost), ctx: [dl(cost, pcost, false), tf('share_rev', { p: pct(rev ? cost / rev : 0) })], q: tr('q_cost'),
        a: tf(cr <= rr ? 'a_cost_ok' : 'a_cost_bad', { c: sgn(cr), r: sgn(rr) }), tone: cr <= rr ? 'good' : 'warn' },
      { l: tr('profit'), v: eur(prof), ctx: [dl(prof, pprof), tf('margin', { p: pct(rev ? prof / rev : 0) })], q: tr('q_profit'),
        a: tf(prof >= pprof ? 'a_profit_up' : 'a_profit_down', { d: eur(Math.abs(prof - pprof)), p: sgn(rel(prof, pprof)) }), tone: prof >= pprof ? 'good' : 'warn' }
    ]));
    var mRev = function (k) { return revOf(S.bookings.filter(upto(t0, k))); }, mN = function (k) { return S.bookings.filter(upto(t0, k)).length; };
    var rs = monthSeries(keys, mRev, mRev), cs2 = monthSeries(keys, mN, mN);
    var top3 = rs.slice().sort(function (a, b) { return b.v - a.v; }).slice(0, 3).sort(function (a, b) { return a.k < b.k ? -1 : 1; });
    var full = cs2.filter(function (d) { return !d.part && d.prev; }), up = full.filter(function (d) { return d.v > d.prev; }).length;
    main.appendChild(h('div', { class: 'grid2' }, [
      card(tr('rev_months'), [keys.length >= 4 ? qa(tr('q_peak'), tf('a_peak', { m: top3.map(function (d) { return d.mname; }).join(', '), p: pct(rev ? top3.reduce(function (x, d) { return x + d.v; }, 0) / rev : 0) }), 'info', true) : null,
        vbars(rs, eur), details([tr('period'), tr('revenue'), tr('leg_prev')], rs.map(function (d) { return [d.full, eur(d.v), eur(d.prev)]; }))]),
      card(tr('rides_months'), [full.length ? qa(tr('q_rides_trend'), tf('a_rt', { n: up, t: full.length }), up * 2 >= full.length ? 'good' : 'warn', true) : null,
        vbars(cs2, num), details([tr('period'), tr('rides'), tr('leg_prev')], cs2.map(function (d) { return [d.full, num(d.v), num(d.prev)]; }))])
    ]));
    var byR = {};
    bk.forEach(function (b) { var k = routeLabel(b.from === 'TGD' || b.from === 'TIV' ? b : { from: b.to, to: b.from }); byR[k] = (byR[k] || 0) + b.price; });
    var allR = Object.keys(byR).map(function (k) { return { label: k, v: byR[k] }; }).sort(function (a, b) { return b.v - a.v; }), top = allR.slice(0, 8);
    var byA = { TGD: 0, TIV: 0, x: 0 };
    bk.forEach(function (b) { var a = b.from === 'TGD' || b.to === 'TGD' ? 'TGD' : b.from === 'TIV' || b.to === 'TIV' ? 'TIV' : 'x'; byA[a] += b.price; });
    var air = [{ label: place('TGD'), v: byA.TGD }, { label: place('TIV'), v: byA.TIV }].concat(byA.x ? [{ label: tr('no_airport'), v: byA.x }] : []);
    var bestA = air.slice().sort(function (a, b) { return b.v - a.v; })[0];
    main.appendChild(h('div', { class: 'grid2' }, [
      card(tr('top_routes'), [top.length ? qa(tr('q_routes'), tf('a_routes', { r: top[0].label, p: pct(rev ? top[0].v / rev : 0), p5: pct(rev ? allR.slice(0, 5).reduce(function (x, d) { return x + d.v; }, 0) / rev : 0) }), 'info', true) : null, hbars(top, eur)]),
      card(tr('by_airport'), [qa(tr('q_air'), tf('a_air', { a: bestA.label, p: pct(rev ? bestA.v / rev : 0) }), 'info', true), hbars(air, eur, function (d) { return ' · ' + pct(rev ? d.v / rev : 0); })])
    ]));
    var bySrc = {};
    bk.forEach(function (b) { var k = b.source || 'direct'; bySrc[k] = (bySrc[k] || 0) + 1; });
    var srcD = SRC.filter(function (k) { return bySrc[k]; }).map(function (k) { return { label: tr('src_' + k), v: bySrc[k] }; }).sort(function (a, b) { return b.v - a.v; });
    var gShare = bk.length ? ((bySrc.google || 0) + (bySrc.ads || 0) + (bySrc.maps || 0)) / bk.length : 0;
    var vis = function (ks) { return ks.reduce(function (x, k) { return x + (S.visits[k] || 0); }, 0); };
    var siteN = function (f) { return S.bookings.filter(function (b) { return f(b) && b.source !== 'partner'; }).length; };
    var tv = vis(keys), tn = siteN(inC), ptv = vis(pkeys), ptn = siteN(inPv), cv = tv ? tn / tv : 0, pcv = ptv ? ptn / ptv : 0;
    var convRows = keys.map(function (k) {
      var v = S.visits[k] || 0, n = S.bookings.filter(function (b) { return ym(b.date) === k && b.date <= t0 && b.source !== 'partner'; }).length;
      return [mlong(k), num(v), num(n), v ? pct(n / v) : '–'];
    });
    main.appendChild(h('div', { class: 'grid2' }, [
      card(tr('sources'), [srcD.length ? qa(tr('q_src'), tf('a_src', { s: srcD[0].label, p: pct(srcD[0].v / bk.length), g: pct(gShare) }), 'info', true) : null,
        hbars(srcD, num, function (d) { return ' · ' + pct(bk.length ? d.v / bk.length : 0); })]),
      card(tr('conv'), [Math.abs(cv - pcv) < 0.001 ? qa(tr('q_conv'), tf('a_conv_same', { p: pct(cv) }), 'info', true) : qa(tr('q_conv'), tf(cv > pcv ? 'a_conv_up' : 'a_conv_down', { p: pct(cv), p2: pct(pcv) }), cv > pcv ? 'good' : 'warn', true),
        kpis([{ l: tr('visitors'), v: num(tv), ctx: [dl(tv, ptv)] }, { l: tr('site_bk'), v: num(tn), ctx: [dl(tn, ptn)] }, { l: tr('rate'), v: tv ? pct(cv) : '–', ctx: [dl(cv, pcv)] }]),
        details([tr('period'), tr('visitors'), tr('site_bk'), tr('rate')], convRows)])
    ]));
    var pBk = bk.filter(function (b) { return b.partner; }), pRev = revOf(pBk), pCom = comOf(pBk);
    var pRows = S.partners.map(function (p) {
      var l = bk.filter(function (b) { return b.partner === p.id; });
      return [p.name, num(l.length), eur(revOf(l)), eur(comOf(l))];
    });
    var vData = S.vehicles.map(function (v) {
      var l = bk.filter(function (b) { return b.vehicle === v.id; }), c = sumC(cs.filter(function (x) { return x.vehicle === v.id; }));
      var r = revOf(l), cm = comOf(l), k = l.reduce(function (s, b) { return s + (b.km || 0); }, 0);
      return { v: v, n: l.length, km: k, r: r, c: c + cm, p: r - c - cm };
    });
    var bestV = vData.slice().sort(function (a, b) { return b.p - a.p; })[0];
    main.appendChild(card(tr('partners'), [pBk.length ? qa(tr('q_part'), tf('a_part', { r: eur(pRev), c: eur(pCom), p: pct(pRev ? pCom / pRev : 0) }), 'good', true) : null,
      table([tr('partner'), tr('rides'), tr('revenue'), tr('commission')], pRows)]));
    main.appendChild(card(tr('per_vehicle'), [bestV && bestV.n ? qa(tr('q_veh'), tf('a_veh', { v: bestV.v.name, d: eur(bestV.p), k: eur2(bestV.km ? bestV.p / bestV.km : 0) }), 'info', true) : null,
      table([tr('vehicle'), tr('rides'), tr('km'), tr('revenue'), tr('costs'), tr('profit')], vData.map(function (x) { return [x.v.name + ' · ' + x.v.plate, num(x.n), num(x.km), eur(x.r), eur(x.c), eur(x.p)]; }), 'tbl-m')]));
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
    var lyTot = sumC(S.costs.filter(function (c) { return ym(c.date) === shiftY(csState.m) && (!csState.v || c.vehicle === csState.v); }));
    var topK = KINDS.filter(function (k) { return byK[k]; }).sort(function (a, b) { return byK[b] - byK[a]; })[0];
    main.appendChild(h('div', { class: 'grid2' }, [
      card(tr('total') + ': ' + eur(tot), [topK ? qa(tr('q_costk'), tf('a_costk', { k: tr('c_' + topK), p: pct(byK[topK] / tot) }), 'info', true) : null,
        lyTot && csState.m !== ym(today()) ? h('p', { class: 'kpi-c' }, [dl(tot, lyTot, false), h('span', { text: tf('prev', { v: eur(lyTot) }) })]) : null, hbars(KINDS.filter(function (k) { return byK[k]; }).map(function (k) { return { label: tr('c_' + k), v: byK[k] }; }), eur)]),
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
